import type {Habit,HabitVersion,Entry,Progress} from '../types';
import {todayISO,eachDay,addDays,weekRange,monthRange,fromISO} from './dates';

export function versionAt(h:Habit,date:string):HabitVersion {
  const ordered=h.versions?.filter(v=>v.from<=date).sort((a,b)=>b.from.localeCompare(a.from));
  return ordered?.[0] ?? {from:h.startDate,type:h.type,target:h.target,unit:h.unit,schedule:h.schedule};
}
export function scheduled(h:Habit,day:string):boolean {
  if(day<h.startDate || (h.archivedAt && day>=h.archivedAt) || h.archivePeriods?.some(p=>day>=p.from&&(!p.to||day<p.to)))return false;
  const schedule=versionAt(h,day).schedule;
  return schedule.type==='daily'||schedule.days.includes(fromISO(day).getDay() as 0|1|2|3|4|5|6);
}
export function entrySuccess(h:Habit,day:string,entry:Entry|undefined):boolean {
  if(!entry||!Number.isFinite(entry.value))return false;
  const {type,target}=versionAt(h,day);
  if(type==='boolean')return entry.value>=1;
  if(type==='limit')return entry.value>=0&&entry.value<=target;
  return entry.value>=target;
}
export function entryPercentage(h:Habit,day:string,entry:Entry|undefined):number {
  if(!entry)return 0;
  const {type,target}=versionAt(h,day);
  if(type==='boolean')return entry.value>=1?100:0;
  if(type==='limit')return entrySuccess(h,day,entry)?100:Math.max(0,Math.min(100,entry.value?100*target/entry.value:0));
  return Math.max(0,Math.min(100,entry.value/target*100));
}
export function byKey(entries:Entry[]):Map<string,Entry> {return new Map(entries.map(e=>[e.id,e]));}
export function entryFor(map:Map<string,Entry>,habitId:string,date:string) {return map.get(`${habitId}:${date}`);}
export function dueHabits(habits:Habit[],day:string):Habit[] {return habits.filter(h=>scheduled(h,day));}
export function dailyProgress(habits:Habit[],entries:Entry[],day:string):Progress {
  const map=byKey(entries),due=dueHabits(habits,day);
  const done=due.filter(h=>entrySuccess(h,day,entryFor(map,h.id,day))).length;
  return {done,total:due.length,percentage:due.length?Math.round(done/due.length*100):0};
}
export function rangeProgress(habits:Habit[],entries:Entry[],start:string,end:string,now=todayISO()):Progress {
  const cappedEnd=end<now?end:now;const map=byKey(entries);
  let done=0,total=0;
  for(const date of eachDay(start,cappedEnd)) for(const h of habits) if(scheduled(h,date)) {
    total++;if(entrySuccess(h,date,entryFor(map,h.id,date)))done++;
  }
  return {done,total,percentage:total?Math.round(done/total*100):0};
}
export function habitProgress(h:Habit,entries:Entry[],start:string,end:string,now=todayISO()):Progress {
  return rangeProgress([h],entries,start,end,now);
}
export function habitStreak(h:Habit,entries:Entry[],now=todayISO()):number {
  const map=byKey(entries);let count=0; let day=now;let skipCurrent=scheduled(h,now)&&!entrySuccess(h,now,entryFor(map,h.id,now));
  while(day>=h.startDate){if(scheduled(h,day)){
    if(skipCurrent && day===now){day=addDays(day,-1);continue;}
    if(!entrySuccess(h,day,entryFor(map,h.id,day)))break;
    count++;
  }day=addDays(day,-1);if(count>20000)break;}
  return count;
}
export function longestStreak(h:Habit,entries:Entry[],now=todayISO()):number {
  const map=byKey(entries);let longest=0,running=0;
  for(const day of eachDay(h.startDate,now))if(scheduled(h,day)){
    if(entrySuccess(h,day,entryFor(map,h.id,day))){running++;longest=Math.max(longest,running)}else running=0;
  }return longest;
}
export function completedCount(habits:Habit[],entries:Entry[]):number {
  const hmap=new Map(habits.map(h=>[h.id,h]));return entries.filter(e=>{const h=hmap.get(e.habitId);return h&&scheduled(h,e.date)&&entrySuccess(h,e.date,e)}).length;
}
export function weeklySeries(habits:Habit[],entries:Entry[],now=todayISO(),weeks=8){
  const first=weekRange(now)[0];return Array.from({length:weeks},(_,i)=>{
    const start=addDays(first,-7*(weeks-1-i));const end=addDays(start,6);
    const p=rangeProgress(habits,entries,start,end,now);return {label:fromISO(start).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}),...p,start};
  });
}
export function monthlySeries(habits:Habit[],entries:Entry[],now=todayISO(),months=6){
  const d=fromISO(now);return Array.from({length:months},(_,i)=>{
    const startD=new Date(d.getFullYear(),d.getMonth()-(months-1-i),1,12);
    const start=monthRange(String(startD.getFullYear())+'-'+String(startD.getMonth()+1).padStart(2,'0')+'-01')[0];
    const end=monthRange(start)[1];return {label:startD.toLocaleDateString('ru-RU',{month:'short'}),...rangeProgress(habits,entries,start,end,now),start};
  });
}
export type Achievement={id:string;title:string;detail:string;unlocked:boolean;date?:string;icon:string};
export function achievements(habits:Habit[],entries:Entry[],now=todayISO()):Achievement[]{
  const all=entries.filter(e=>{const h=habits.find(h=>h.id===e.habitId);return h&&scheduled(h,e.date)&&e.date<=now&&entrySuccess(h,e.date,e)}).sort((a,b)=>a.date.localeCompare(b.date));
  const anyStreak=(n:number)=>habits.some(h=>longestStreak(h,entries,now)>=n);
  const firstFullWeek=(()=>{if(!habits.length)return undefined;const currentWeek=weekRange(now)[0];let day=habits.map(h=>h.startDate).sort()[0]; if(!day)return undefined;
    day=weekRange(day)[0];let checked=0;
    while(day<currentWeek&&checked++<3000){const [start,end]=weekRange(day);const eligible=habits.some(h=>h.startDate<=start);const p=rangeProgress(habits,entries,start,end,now);if(eligible&&p.total>0&&p.done===p.total)return end;day=addDays(day,7);}return undefined;
  })();
  return [
    {id:'first',title:'Первый шаг',detail:'Первое выполненное действие',icon:'sparkles',unlocked:all.length>=1,date:all[0]?.date},
    {id:'three',title:'Ловишь ритм',detail:'3 выполнения подряд по расписанию',icon:'flame',unlocked:anyStreak(3)},
    {id:'seven',title:'Вошло в привычку',detail:'7 выполнений подряд по расписанию',icon:'zap',unlocked:anyStreak(7)},
    {id:'thirty',title:'Мастер ритма',detail:'30 выполнений подряд по расписанию',icon:'trophy',unlocked:anyStreak(30)},
    {id:'hundred',title:'Сотня действий',detail:'100 успешных выполнений',icon:'medal',unlocked:all.length>=100,date:all[99]?.date},
    {id:'week',title:'Идеальная неделя',detail:'Все запланированные дела за полную неделю',icon:'calendar-check',unlocked:Boolean(firstFullWeek),date:firstFullWeek}
  ];
}
