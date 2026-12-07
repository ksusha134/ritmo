import type {Habit,Entry} from '../types';
import {todayISO} from './dates';
import {scheduled,entrySuccess,byKey,entryFor} from './metrics';
export async function askNotifications():Promise<boolean>{
  if(!('Notification' in window))return false;
  try{return (await Notification.requestPermission())==='granted'}catch{return false;}
}
/** Best effort while the app is open; background OS scheduling needs a push backend. */
export function checkReminders(habits:Habit[],entries:Entry[]){
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const today=todayISO(),clock=new Date().toTimeString().slice(0,5),map=byKey(entries);
  for(const h of habits){
    if(!h.reminder||h.reminder>clock||!scheduled(h,today)||entrySuccess(h,today,entryFor(map,h.id,today)))continue;
    const key=`ritmo-notified:${today}:${h.id}`;
    if(sessionStorage.getItem(key))continue;
    try{new Notification(`Ritmo · ${h.name}`,{body:'Найди минуту для своей привычки',icon:'/icons/ritmo-192.png',tag:key});sessionStorage.setItem(key,'1')}catch{/* browser blocks unsupported contexts */}
  }
}
