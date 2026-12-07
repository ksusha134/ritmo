import {useMemo,useState,type FormEvent,type CSSProperties} from 'react';
import {Check,Plus,Minus,Timer,ArrowUpRight,Undo2} from 'lucide-react';
import {motion} from 'motion/react';
import type {Habit,Entry} from '../types';
import {HabitIcon} from './Icon';
import {TimerModal} from './TimerModal';
import {entryPercentage,entrySuccess,versionAt} from '../lib/metrics';
import {saveEntry} from '../lib/db';
import {useApp} from './AppContext';
import {todayISO} from '../lib/dates';
export function HabitCard({habit,date,entry,compact=false}:{habit:Habit;date:string;entry?:Entry;compact?:boolean}){
  const {notify}=useApp();const [editing,setEditing]=useState(false),[text,setText]=useState(''),[timer,setTimer]=useState(false),[busy,setBusy]=useState(false);
  const current=useMemo(()=>versionAt(habit,date),[habit,date]);
  const completed=entrySuccess(habit,date,entry),percent=entryPercentage(habit,date,entry);
  const active=date<=todayISO();const isBool=current.type==='boolean';const isLimit=current.type==='limit';
  const save=async(value:number|null)=>{setBusy(true);try{await saveEntry(habit.id,date,value);if(value===null)notify('Отметка отменена');else notify('Прогресс сохранён');setEditing(false)}catch(ex){notify(ex instanceof Error?ex.message:'Ошибка сохранения','error')}finally{setBusy(false)}};
  const quickAdd=()=>save(Math.max(0,(entry?.value??0)+(current.type==='duration'?Math.max(1,Math.round(current.target/4)):Math.max(1,Math.round(current.target/4)))));
  const beginEdit=()=>{setText(entry?String(entry.value):'');setEditing(!editing)};
  const submit=(e:FormEvent)=>{e.preventDefault();if(text.trim()===''){notify('Введите значение','error');return}const value=Number(text.replace(',','.'));if(!Number.isFinite(value)||value<0||value>100000000){notify('Введите число от 0 до 100 000 000','error');return}void save(value)};
  return <motion.article layout className={`habit-card ${completed?'is-complete':''} ${compact?'compact':''}`} style={{'--habit-color':habit.color} as CSSProperties}>
    <div className="habit-card-main"><div className="habit-card-icon" style={{color:habit.color,background:habit.color+'1d'}}><HabitIcon name={habit.icon} size={23}/></div>
      <div className="habit-card-meta"><div className="habit-category">{habit.category}</div><h3>{habit.name}</h3><p>{isBool?'Одна отметка':isLimit?`Не более ${current.target.toLocaleString('ru-RU')} ${current.unit}`:`Цель: ${current.target.toLocaleString('ru-RU')} ${current.unit}`}</p></div>
      {isBool?<button type="button" aria-label={completed?`Отменить ${habit.name}`:`Выполнить ${habit.name}`} disabled={!active||busy} onClick={()=>save(completed?null:1)} className={`habit-check ${completed?'checked':''}`}><Check size={23} strokeWidth={2.5}/></button>:
      <div className="habit-card-value"><strong>{entry?entry.value.toLocaleString('ru-RU',{maximumFractionDigits:2}):'0'}</strong><small>{current.unit}</small></div>}
    </div>
    {!isBool&&<><div className="habit-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><motion.div initial={false} animate={{width:`${percent}%`}} transition={{duration:.35}} className="habit-progress-fill"/></div><div className="habit-progress-caption"><span>{completed?'Цель достигнута':entry?isLimit?'Превышено ограничение':`Выполнено ${Math.round(percent)}%`:'Пока нет записи'}</span><span>{isLimit?'Лимит':`${Math.round(percent)}%`}</span></div></>}
    {!isBool&&active&&<><div className="habit-card-actions"><button className="mini-action primary" disabled={busy} onClick={beginEdit}><ArrowUpRight size={15}/>{entry?'Изменить':'Записать'}</button>{!isLimit&&<button className="mini-action" disabled={busy} onClick={quickAdd}><Plus size={15}/> Добавить</button>}{current.type==='duration'&&<button className="mini-action icon-only" title="Таймер" aria-label={`Таймер для ${habit.name}`} onClick={()=>setTimer(true)}><Timer size={17}/></button>}{entry&&<button className="mini-action icon-only" title="Сбросить запись" aria-label="Сбросить запись" disabled={busy} onClick={()=>save(null)}><Undo2 size={16}/></button>}</div>
      {editing&&<form onSubmit={submit} className="inline-entry-form"><input autoFocus type="number" step="any" min="0" max="100000000" aria-label={`Значение ${habit.name}`} placeholder={`Значение в ${current.unit}`} value={text} onChange={e=>setText(e.target.value)}/><button type="submit" className="btn btn-primary small" disabled={busy}>Сохранить</button><button type="button" className="icon-button" onClick={()=>setEditing(false)}><Minus size={16}/></button></form>}</>}
    {!isBool&&<TimerModal habit={habit} open={timer} onClose={()=>setTimer(false)} onSave={async minutes=>{await save((entry?.value??0)+minutes)}}/>}
  </motion.article>;
}
