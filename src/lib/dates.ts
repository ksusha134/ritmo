/** Every yyyy-MM-dd is a LOCAL calendar day. Never parse dates with Date(iso). */
export function fromISO(iso:string):Date { const [y,m,d]=iso.split('-').map(Number); return new Date(y,m-1,d,12); }
export function toISO(date:Date):string { const y=date.getFullYear(); const m=String(date.getMonth()+1).padStart(2,'0'); const d=String(date.getDate()).padStart(2,'0'); return `${y}-${m}-${d}`; }
export const todayISO=()=>toISO(new Date());
export function addDays(iso:string,n:number):string {const d=fromISO(iso);d.setDate(d.getDate()+n);return toISO(d);}
export function firstDayOfWeek(iso:string):string {return addDays(iso,-(fromISO(iso).getDay()+6)%7);}
export function weekRange(iso:string):[string,string] {const first=firstDayOfWeek(iso);return [first,addDays(first,6)];}
export function monthRange(iso:string):[string,string] {const d=fromISO(iso);return [toISO(new Date(d.getFullYear(),d.getMonth(),1,12)),toISO(new Date(d.getFullYear(),d.getMonth()+1,0,12))];}
export function eachDay(start:string,end:string):string[] {const arr:string[]=[]; if(start>end) return arr; let day=start;let count=0;while(day<=end&&count++<20000){arr.push(day);day=addDays(day,1);}return arr;}
export function formatDate(iso:string, opts:Intl.DateTimeFormatOptions={day:'numeric',month:'long'}):string {return fromISO(iso).toLocaleDateString('ru-RU',opts);}
export function shortWeekday(iso:string):string {return fromISO(iso).toLocaleDateString('ru-RU',{weekday:'short'});}
export const WEEKDAYS=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
export const WEEK_NUMBERS:[1,2,3,4,5,6,0]=[1,2,3,4,5,6,0];
