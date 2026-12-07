import {useMemo,useState,useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
import {ChevronLeft,ChevronRight,CalendarDays,CheckCircle2} from 'lucide-react';
import {useApp} from '../components/AppContext';
import {HabitCard} from '../components/HabitCard';
import {todayISO,fromISO,toISO,formatDate,addDays,firstDayOfWeek,WEEKDAYS} from '../lib/dates';
import {byKey,dueHabits,entryFor,entrySuccess} from '../lib/metrics';
export function Calendar(){
  const {habits,entries}=useApp();const [params,setParams]=useSearchParams();const today=todayISO();
  const dateParam=params.get('date')??'';const valid=/^\d{4}-\d{2}-\d{2}$/.test(dateParam)&&Number.isFinite(fromISO(dateParam).getTime())&&toISO(fromISO(dateParam))===dateParam&&dateParam<=today;
  const date=valid?params.get('date')!:today;
  const [view,setView]=useState(()=>date.slice(0,7));
  useEffect(()=>{setView(date.slice(0,7))},[date]);
  const monthBase=fromISO(`${view}-01`);const monthStart=firstDayOfWeek(`${view}-01`);const grid=Array.from({length:42},(_,i)=>addDays(monthStart,i));
  const map=useMemo(()=>byKey(entries),[entries]);
  const select=(d:string)=>{if(d<=today){setParams({date:d})}};
  const shift=(n:number)=>{const d=new Date(monthBase.getFullYear(),monthBase.getMonth()+n,1,12);const next=toISO(d).slice(0,7);if(next<=today.slice(0,7))setView(next)};
  const selected=dueHabits(habits,date);const selectedDone=selected.filter(h=>entrySuccess(h,date,entryFor(map,h.id,date))).length;
  const covered=grid.filter(d=>d.startsWith(view)&&d<=today).length;
  const filled=grid.filter(d=>d.startsWith(view)&&d<=today&&dueHabits(habits,d).length>0).length;
  return <div className="calendar-page"><section className="surface-card calendar-main"><div className="calendar-header"><div><span className="section-kicker">ИСТОРИЯ РИТМА</span><h3>{monthBase.toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}</h3></div><div className="calendar-controls"><button className="icon-button border-button" aria-label="Предыдущий месяц" onClick={()=>shift(-1)}><ChevronLeft size={19}/></button><button className="btn btn-subtle small" onClick={()=>select(today)}>Сегодня</button><button className="icon-button border-button" aria-label="Следующий месяц" disabled={view>=today.slice(0,7)} onClick={()=>shift(1)}><ChevronRight size={19}/></button></div></div>
    <div className="calendar-week-head">{WEEKDAYS.map(w=><span key={w}>{w}</span>)}</div><div className="calendar-grid">{grid.map(d=>{
      const inMonth=d.slice(0,7)===view,future=d>today,dayHabits=dueHabits(habits,d);
      const successes=dayHabits.filter(h=>entrySuccess(h,d,entryFor(map,h.id,d)));const full=dayHabits.length>0&&successes.length===dayHabits.length;
      return <button key={d} disabled={future} onClick={()=>select(d)} className={`calendar-day ${!inMonth?'outside':''} ${future?'future':''} ${d===date?'selected':''} ${d===today?'actual-today':''}`} aria-label={`${formatDate(d)}: ${successes.length} из ${dayHabits.length}`}>
        <span className="calendar-day-number">{fromISO(d).getDate()}</span><div className="day-dots">{dayHabits.length>0&&!future?(full?<CheckCircle2 className="day-full" size={17}/>:<div className="fraction-dots">{dayHabits.slice(0,4).map(h=><span key={h.id} className={entrySuccess(h,d,entryFor(map,h.id,d))?'done':''}/>)}</div>):null}</div>
      </button>;
    })}</div>
    <div className="calendar-legend"><span><i className="legend-dot done"/> Выполнено</span><span><i className="legend-dot missing"/> В процессе</span><span><CheckCircle2 size={15}/> Полный день</span></div></section>
    <section className="calendar-detail"><div className="surface-card calendar-day-summary"><div className="summary-date-icon"><CalendarDays size={23}/></div><div><span className="section-kicker">ВЫБРАННЫЙ ДЕНЬ</span><h3>{formatDate(date,{day:'numeric',month:'long',weekday:'long'})}</h3><p>{selected.length?`${selectedDone} из ${selected.length} привычек выполнено`:'Нет запланированных привычек'}</p></div><span className="summary-pill">{selected.length?`${Math.round(selectedDone/selected.length*100)}%`:'—'}</span></div>
      <div className="section-head calendar-detail-heading"><div><h3>Записи за день</h3><p>Можно изменить отметки прошлых дней.</p></div></div><div className="calendar-habits">{selected.length?selected.map(h=><HabitCard key={h.id} habit={h} date={date} entry={entryFor(map,h.id,date)} compact/>):<div className="empty-state small-empty"><CalendarDays size={28}/><h4>Свободный день</h4><p>На эту дату ничего не запланировано.</p></div>}</div>
      <div className="soft-note"><CheckCircle2 size={18}/><p>Прошлые записи можно исправить в любой момент. Будущие дни не считаются пропусками.</p></div>
    </section>
    <div className="calendar-month-note" aria-hidden="true">{filled} из {covered} прошедших дней месяца содержат запланированные привычки.</div>
  </div>;
}
