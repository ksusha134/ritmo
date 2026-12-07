import type {Habit,Entry,Preferences,Schedule} from '../types';
import {db,DEFAULT_PREFS} from './db';
import {signalDataChanged} from './dataSync';
const ISO=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
function dateValid(v:unknown):v is string {if(typeof v!=='string'||!ISO.test(v))return false;const [y,m,d]=v.split('-').map(Number);const x=new Date(y,m-1,d);return x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d;}
function str(v:unknown,len=160):v is string{return typeof v==='string'&&v.length<=len;}
function scheduleValid(s:unknown):s is Schedule {
  if(!s||typeof s!=='object')return false;
  const a=s as Record<string,unknown>;
  return a.type==='daily'||(a.type==='weekdays'&&Array.isArray(a.days)&&a.days.length>0&&a.days.length<=7&&new Set(a.days).size===a.days.length&&a.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6));
}
function validateHabit(v:unknown):v is Habit {
  if(!v||typeof v!=='object')return false;const h=v as Partial<Habit>;
  return str(h.id,100)&&h.id.length>0&&str(h.name,100)&&h.name.trim().length>0&&str(h.description,1000)&&str(h.icon,64)&&str(h.color,32)&&str(h.category,64)&&['boolean','quantity','duration','limit'].includes(String(h.type))&&typeof h.target==='number'&&Number.isFinite(h.target)&&h.target>0&&h.target<=100000000&&str(h.unit,32)&&dateValid(h.startDate)&&(!h.archivedAt||dateValid(h.archivedAt))&&(!h.archivePeriods||(Array.isArray(h.archivePeriods)&&h.archivePeriods.length<1000&&h.archivePeriods.every(p=>dateValid(p.from)&&(!p.to||dateValid(p.to)))))&&scheduleValid(h.schedule)&&str(h.createdAt,80)&&Array.isArray(h.versions)&&h.versions.length>0&&h.versions.length<2000&&h.versions.every(x=>dateValid(x.from)&&scheduleValid(x.schedule)&&['boolean','quantity','duration','limit'].includes(x.type)&&Number.isFinite(x.target)&&x.target>0&&x.target<=100000000&&str(x.unit,32))&&(!h.reminder||/^([01]\d|2[0-3]):[0-5]\d$/.test(h.reminder));
}
function validateEntry(v:unknown,ids:Set<string>):v is Entry {
  if(!v||typeof v!=='object')return false;const e=v as Partial<Entry>;
  return str(e.id,140)&&str(e.habitId,100)&&ids.has(e.habitId)&&dateValid(e.date)&&e.id===`${e.habitId}:${e.date}`&&typeof e.value==='number'&&Number.isFinite(e.value)&&e.value>=0&&e.value<=100000000&&str(e.updatedAt,80);
}
export async function exportBackup(){
  const [habits,entries,preferences]=await Promise.all([db.habits.toArray(),db.entries.toArray(),db.preferences.get('preferences')]);
  const payload={format:'ritmo-backup',version:1,exportedAt:new Date().toISOString(),habits,entries,preferences:preferences??DEFAULT_PREFS};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`ritmo-backup-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
export async function importBackup(file:File){
  if(file.size>20*1024*1024)throw new Error('Файл слишком большой (максимум 20 МБ)');
  let obj:unknown;try{obj=JSON.parse(await file.text())}catch{throw new Error('Не удалось прочитать JSON');}
  if(!obj||typeof obj!=='object')throw new Error('Некорректный формат резервной копии');
  const o=obj as Record<string,unknown>;
  if(o.format!=='ritmo-backup'||o.version!==1||!Array.isArray(o.habits)||!Array.isArray(o.entries)||o.habits.length>10000||o.entries.length>100000)throw new Error('Неподдерживаемая резервная копия Ritmo');
  if(!o.habits.every(validateHabit))throw new Error('В файле есть некорректные привычки');
  const habits=o.habits as Habit[],ids=new Set(habits.map(h=>h.id));
  if(ids.size!==habits.length)throw new Error('В файле есть повторяющиеся привычки');
  if(!o.entries.every((e:unknown)=>validateEntry(e,ids)))throw new Error('В файле есть некорректные записи');
  const entries=o.entries as Entry[];
  if(new Set(entries.map(e=>e.id)).size!==entries.length)throw new Error('В файле есть повторяющиеся записи');
  const p=o.preferences as Partial<Preferences>|undefined;
  if(p && (typeof p!=='object'||!['light','dark','system'].includes(String(p.theme))||typeof p.notifications!=='boolean'||!Array.isArray(p.categories)||p.categories.length>100||!p.categories.every(x=>str(x,64))))throw new Error('Некорректные настройки');
  const prefs:Preferences={...DEFAULT_PREFS,...p,id:'preferences',onboarded:true};
  await db.transaction('rw',db.habits,db.entries,db.preferences,async()=>{
    await db.habits.clear();await db.entries.clear();await db.preferences.clear();
    await db.habits.bulkPut(habits);await db.entries.bulkPut(entries);await db.preferences.put(prefs);
  });
  signalDataChanged();
  return {habits:habits.length,entries:entries.length};
}
