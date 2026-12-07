import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import type {Habit,Entry,Preferences} from '../types';
import {db,getPreferences,DEFAULT_PREFS,updatePreferences} from '../lib/db';
import {checkReminders} from '../lib/notifications';
import {todayISO} from '../lib/dates';
import {DATA_CHANGED_EVENT,DATA_CHANNEL_NAME,DATA_SENDER_ID} from '../lib/dataSync';

type Notice={id:number;text:string;kind:'success'|'error'};
type Context={habits:Habit[];entries:Entry[];prefs:Preferences;ready:boolean;day:string;refresh:()=>void;notify:(text:string,kind?:Notice['kind'])=>void;setPrefs:(p:Partial<Preferences>)=>Promise<void>};
const AppContext=createContext<Context|null>(null);
export function useApp(){const c=useContext(AppContext);if(!c)throw new Error('Missing Ritmo context');return c;}
export function AppProvider({children}:{children:ReactNode}){
  // A single live query keeps habit/entry/preference views in one shared snapshot.
  // Dexie reruns it when the observed tables change; the revision below also
  // revalidates it on navigation, local commits, and returning to a browser tab.
  const [revision,setRevision]=useState(0);
  const refresh=useCallback(()=>setRevision(value=>value+1),[]);
  const snapshot=useLiveQuery(async()=>{
    const [habits,entries,prefs]=await Promise.all([
      db.habits.toArray(), db.entries.toArray(), getPreferences()
    ]);
    return {habits,entries,prefs};
  },[revision]);
  // Keep the previous snapshot visible while a forced revalidation is in flight.
  const lastSnapshot=useRef(snapshot);
  if(snapshot!==undefined)lastSnapshot.current=snapshot;
  const data=snapshot??lastSnapshot.current;
  const [notices,setNotices]=useState<Notice[]>([]);
  const [day,setDay]=useState(todayISO());
  const habits=data?.habits??[],entries=data?.entries??[],prefs=data?.prefs??DEFAULT_PREFS;
  const ready=data!==undefined;

  useEffect(()=>{
    const onVisible=()=>{if(!document.hidden)refresh()};
    const onFocus=()=>refresh();
    const onPageShow=()=>refresh();
    window.addEventListener(DATA_CHANGED_EVENT,refresh);
    window.addEventListener('focus',onFocus);
    window.addEventListener('pageshow',onPageShow);
    document.addEventListener('visibilitychange',onVisible);

    let channel:BroadcastChannel|undefined;
    if(typeof BroadcastChannel!=='undefined'){
      try{
        channel=new BroadcastChannel(DATA_CHANNEL_NAME);
        channel.onmessage=(event:MessageEvent)=>{
          if(event.data?.type==='changed'&&event.data?.sender!==DATA_SENDER_ID)refresh();
        };
      }catch{/* Other tabs still refresh when focused. */}
    }
    return ()=>{
      window.removeEventListener(DATA_CHANGED_EVENT,refresh);
      window.removeEventListener('focus',onFocus);
      window.removeEventListener('pageshow',onPageShow);
      document.removeEventListener('visibilitychange',onVisible);
      channel?.close();
    };
  },[refresh]);
  const notify=(text:string,kind:Notice['kind']='success')=>{const id=Date.now()+Math.random();setNotices(v=>[...v.slice(-2),{id,text,kind}]);window.setTimeout(()=>setNotices(v=>v.filter(n=>n.id!==id)),4000)};
  const setPrefs=async(p:Partial<Preferences>)=>{try{await updatePreferences(p)}catch{notify('Не удалось сохранить настройки','error')}};
  useEffect(()=>{
    const checkDay=()=>setDay(previous=>{const next=todayISO();return previous===next?previous:next});
    const interval=window.setInterval(checkDay,60000);
    document.addEventListener('visibilitychange',checkDay);
    return ()=>{window.clearInterval(interval);document.removeEventListener('visibilitychange',checkDay)};
  },[]);
  useEffect(()=>{
    const m=window.matchMedia('(prefers-color-scheme: dark)');
    const apply=()=>document.documentElement.dataset.theme=prefs.theme==='system'?(m.matches?'dark':'light'):prefs.theme;
    apply();m.addEventListener('change',apply);return ()=>m.removeEventListener('change',apply);
  },[prefs.theme]);
  useEffect(()=>{
    if(!prefs.notifications)return;
    const run=()=>{if(!document.hidden)checkReminders(habits,entries)};
    run();const interval=window.setInterval(run,30000);document.addEventListener('visibilitychange',run);
    return()=>{window.clearInterval(interval);document.removeEventListener('visibilitychange',run)};
  },[habits,entries,prefs.notifications]);
  return <AppContext.Provider value={{habits,entries,prefs,ready,day,refresh,notify,setPrefs}}>
    {children}
    <div className="toast-stack" role="status" aria-live="polite">{notices.map(n=><div key={n.id} className={`toast ${n.kind}`}><span className="toast-dot"/>{n.text}</div>)}</div>
  </AppContext.Provider>;
}
