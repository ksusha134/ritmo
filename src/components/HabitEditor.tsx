import {useEffect,useMemo,useState,type FormEvent} from 'react';
import {Check,Clock3} from 'lucide-react';
import type {HabitInput,Weekday} from '../types';
import {todayISO,WEEKDAYS,WEEK_NUMBERS} from '../lib/dates';
import {PALETTE,CATEGORIES} from '../data/catalog';
import {validateHabitInput} from '../lib/validate';
import {HabitIcon,ICON_CHOICES} from './Icon';
import {Modal} from './Modal';
import {useApp} from './AppContext';
const blank=():HabitInput=>({name:'',description:'',icon:'target',color:PALETTE[0],category:CATEGORIES[0],type:'boolean',target:1,unit:'раз',schedule:{type:'daily'},startDate:todayISO(),reminder:''});
export function HabitEditor({open,onClose,initial,onSave,editing=false}:{open:boolean;onClose:()=>void;initial?:HabitInput;onSave:(input:HabitInput)=>Promise<void>|void;editing?:boolean}){
  const {prefs,notify}=useApp();
  const [form,setForm]=useState<HabitInput>(initial??blank());const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{if(open){setForm(initial??blank());setError('')}},[open,initial]);
  const categories=useMemo(()=>[...new Set([...CATEGORIES,...prefs.categories,form.category])],[prefs.categories,form.category]);
  const patch=(p:Partial<HabitInput>)=>setForm(v=>({...v,...p}));
  const changeType=(type:HabitInput['type'])=>patch({type,target:type==='boolean'?1:type==='limit'?120:type==='quantity'?2000:30,unit:type==='boolean'?'раз':type==='limit'?'мин':type==='quantity'?'мл':'мин'});
  const submit=async(e:FormEvent)=>{e.preventDefault();const clean={...form,name:form.name.trim(),description:form.description.trim(),category:form.category.trim(),unit:form.unit.trim()};const err=validateHabitInput(clean);if(err){setError(err);return}setBusy(true);try{await onSave(clean);onClose()}catch(ex){setError(ex instanceof Error?ex.message:'Не удалось сохранить');notify('Ошибка сохранения','error')}finally{setBusy(false)}};
  return <Modal open={open} onClose={onClose} wide title={editing?'Редактировать привычку':'Новая привычка'} description="Настрой цель и ритм под себя">
    <form onSubmit={submit} className="editor-form">
      <div className="form-grid">
        <div className="field col-span-full"><label htmlFor="habit-name">Название привычки *</label><input id="habit-name" autoFocus maxLength={70} value={form.name} onChange={e=>patch({name:e.target.value})} placeholder="Например, программирование" required/></div>
        <div className="field col-span-full"><label htmlFor="habit-description">Описание</label><textarea id="habit-description" rows={2} maxLength={500} value={form.description} onChange={e=>patch({description:e.target.value})} placeholder="Почему эта привычка важна?"/></div>
        <div className="field"><label htmlFor="habit-category">Категория</label><select id="habit-category" value={form.category} onChange={e=>patch({category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="field"><label htmlFor="habit-start">Дата начала</label><input id="habit-start" type="date" value={form.startDate} max={todayISO()} onChange={e=>patch({startDate:e.target.value})} required/></div>
      </div>
      <div className="field"><label>Иконка</label><div className="icon-picker">{ICON_CHOICES.map(icon=><button type="button" title={icon} aria-label={icon} aria-pressed={form.icon===icon} key={icon} onClick={()=>patch({icon})} className={`icon-option ${form.icon===icon?'selected':''}`}><HabitIcon name={icon} size={19}/></button>)}</div></div>
      <div className="field"><label>Цвет</label><div className="colors-picker">{PALETTE.map(color=><button key={color} type="button" aria-label={`Цвет ${color}`} aria-pressed={form.color===color} onClick={()=>patch({color})} className={`color-option ${form.color===color?'selected':''}`} style={{background:color}}>{form.color===color&&<Check size={16} strokeWidth={3}/>}</button>)}</div></div>
      <div className="field"><label>Как отслеживать?</label><div className="type-options">
        {([['boolean','Готово / нет'],['quantity','Количество'],['duration','Время'],['limit','Не превышать']] as const).map(([type,label])=><button type="button" key={type} onClick={()=>changeType(type)} className={`type-option ${form.type===type?'active':''}`}>{label}</button>)}
      </div></div>
      <div className="form-grid">
        {form.type!=='boolean'&&<div className="field"><label htmlFor="habit-target">{form.type==='limit'?'Максимум за день':'Дневная цель'}</label><input id="habit-target" type="number" inputMode="decimal" min="0.01" max="100000000" step="any" value={form.target} onChange={e=>patch({target:Number(e.target.value)})} required/></div>}
        {form.type!=='boolean'&&<div className="field"><label htmlFor="habit-unit">Единица измерения</label><input id="habit-unit" maxLength={24} value={form.unit} onChange={e=>patch({unit:e.target.value})} placeholder="мин, мл, шагов..." required/></div>}
      </div>
      <div className="field"><label>Повторение</label><div className="segmented"><button className={form.schedule.type==='daily'?'active':''} type="button" onClick={()=>patch({schedule:{type:'daily'}})}>Каждый день</button><button className={form.schedule.type==='weekdays'?'active':''} type="button" onClick={()=>patch({schedule:{type:'weekdays',days:form.schedule.type==='weekdays'?form.schedule.days:[1,3,5]}})}>По дням недели</button></div></div>
      {form.schedule.type==='weekdays'&&<div className="weekdays-picker">{WEEK_NUMBERS.map((day,i)=><button key={day} type="button" aria-pressed={form.schedule.type==='weekdays'&&form.schedule.days.includes(day)} className={form.schedule.type==='weekdays'&&form.schedule.days.includes(day)?'active':''} onClick={()=>setForm(prev=>{if(prev.schedule.type!=='weekdays')return prev;const days=prev.schedule.days.includes(day)?prev.schedule.days.filter(d=>d!==day):[...prev.schedule.days,day];return {...prev,schedule:{type:'weekdays',days:days as Weekday[]}}})}>{WEEKDAYS[i]}</button>)}</div>}
      <div className="field"><label htmlFor="habit-reminder"><Clock3 size={15} className="inline mr-1"/>Напоминание (необязательно)</label><div className="reminder-inline"><input id="habit-reminder" type="time" value={form.reminder??''} onChange={e=>patch({reminder:e.target.value})}/>{form.reminder&&<button type="button" className="text-button" onClick={()=>patch({reminder:''})}>Убрать</button>}</div><p className="field-hint">Локальные уведомления работают, пока приложение открыто и разрешены уведомления.</p></div>
      {editing&&<p className="field-hint">Изменения цели и расписания действуют с сегодняшней даты. Прошлые результаты сохраняются по прежним правилам.</p>}
      {error&&<div role="alert" className="form-error">{error}</div>}
      <div className="modal-actions"><button type="button" onClick={onClose} className="btn btn-subtle">Отмена</button><button disabled={busy} type="submit" className="btn btn-primary">{busy?'Сохранение...':editing?'Сохранить':'Добавить привычку'}</button></div>
    </form>
  </Modal>;
}
