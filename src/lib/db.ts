import Dexie,{type Table} from 'dexie';
import type {Habit,HabitInput,Entry,Preferences} from '../types';
import {CATEGORIES} from '../data/catalog';
import {todayISO} from './dates';
import {scheduled} from './metrics';
import {signalDataChanged} from './dataSync';

export const DEFAULT_PREFS:Preferences={id:'preferences',theme:'light',notifications:false,categories:[...CATEGORIES],onboarded:false};
class RitmoDB extends Dexie {
  habits!:Table<Habit,string>;
  entries!:Table<Entry,string>;
  preferences!:Table<Preferences,string>;
  constructor(){super('ritmo-v1');this.version(1).stores({habits:'id, category, startDate, archivedAt',entries:'id, habitId, date, [habitId+date]',preferences:'id'});}
}
export const db=new RitmoDB();
export function makeHabit(input:HabitInput):Habit {
  const now=new Date().toISOString();
  return {...input,id:crypto.randomUUID(),createdAt:now,archivePeriods:[],versions:[{from:input.startDate,type:input.type,target:input.target,unit:input.unit,schedule:input.schedule}]};
}
export async function addHabit(input:HabitInput) {const h=makeHabit(input);await db.habits.add(h);signalDataChanged();return h;}
export async function editHabit(h:Habit,input:HabitInput){
  const changed=JSON.stringify([h.type,h.target,h.unit,h.schedule])!==JSON.stringify([input.type,input.target,input.unit,input.schedule]);
  let versions=h.versions?.length?[...h.versions]:[{from:h.startDate,type:h.type,target:h.target,unit:h.unit,schedule:h.schedule}];
  if(changed){const from=todayISO();versions=versions.filter(v=>v.from!==from);versions.push({from,type:input.type,target:input.target,unit:input.unit,schedule:input.schedule});}
  await db.habits.put({...h,...input,versions});signalDataChanged();
}
export async function archiveHabit(h:Habit){
  const day=todayISO(),periods=(h.archivePeriods??[]).map(p=>({...p}));
  if(h.archivedAt){const last=periods[periods.length-1];if(last&&!last.to){if(last.from===day)periods.pop();else last.to=day;}await db.habits.update(h.id,{archivedAt:undefined,archivePeriods:periods});}
  else{periods.push({from:day});await db.habits.update(h.id,{archivedAt:day,archivePeriods:periods});}
  signalDataChanged();
}
export async function deleteHabit(id:string){await db.transaction('rw',db.habits,db.entries,async()=>{await db.entries.where('habitId').equals(id).delete();await db.habits.delete(id);});signalDataChanged();}
export async function saveEntry(habitId:string,date:string,value:number|null){
  const id=`${habitId}:${date}`;
  await db.transaction('rw',db.habits,db.entries,async()=>{
    const h=await db.habits.get(habitId);
    if(!h||date>todayISO()||!scheduled(h,date))throw new Error('Запись недоступна для выбранной даты');
    if(value===null){await db.entries.delete(id);return;}
    if(!Number.isFinite(value)||value<0||value>100000000)throw new Error('Введите корректное значение');
    await db.entries.put({id,habitId,date,value,updatedAt:new Date().toISOString()});
  });
  signalDataChanged();
}
export async function getPreferences():Promise<Preferences>{return (await db.preferences.get('preferences'))??DEFAULT_PREFS;}
export async function updatePreferences(patch:Partial<Omit<Preferences,'id'>>){const old=await getPreferences();await db.preferences.put({...old,...patch,id:'preferences'});signalDataChanged();}
export async function completeOnboarding(inputs:HabitInput[]){
  await db.transaction('rw',db.habits,db.preferences,async()=>{
    for(const input of inputs)await db.habits.add(makeHabit(input));
    const prefs=await getPreferences();await db.preferences.put({...prefs,onboarded:true});
  });
  signalDataChanged();
}
export async function resetAll(){await db.transaction('rw',db.habits,db.entries,db.preferences,async()=>{await db.habits.clear();await db.entries.clear();await db.preferences.clear();});signalDataChanged();}
