import {useState} from 'react';
import {Check,Plus,SlidersHorizontal} from 'lucide-react';
import type {HabitInput} from '../types';
import {TEMPLATES,CATEGORIES,templateInput} from '../data/catalog';
import {todayISO} from '../lib/dates';
import {HabitIcon} from './Icon';
import {HabitEditor} from './HabitEditor';
import {Modal} from './Modal';
import {addHabit} from '../lib/db';
import {useApp} from './AppContext';
export function Catalog({open,onClose}:{open:boolean;onClose:()=>void}){
  const {notify}=useApp();const [category,setCategory]=useState('Все');const [customize,setCustomize]=useState<HabitInput|null>(null);
  const list=TEMPLATES.filter(t=>category==='Все'||t.category===category);
  const add=async(input:HabitInput)=>{await addHabit(input);notify('Привычка добавлена');};
  return <><Modal open={open} onClose={onClose} title="Каталог привычек" description="Готовые идеи, которые можно менять под себя" wide>
    <div className="chips mb-5">{['Все',...CATEGORIES].map(c=><button className={`chip ${category===c?'active':''}`} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <div className="catalog-grid">{list.map(t=><div className="catalog-tile" key={t.id}>
      <div className="catalog-icon" style={{background:t.color+'1e',color:t.color}}><HabitIcon name={t.icon} size={21}/></div>
      <div className="catalog-tile-body"><b>{t.name}</b><span>{t.type==='boolean'?'Отметка выполнения':t.target+' '+(t.unit==='мин'&&t.target>=60&&t.id==='sleep'?'мин':t.unit)} · {t.days?'3 раза в неделю':'каждый день'}</span></div>
      <div className="catalog-buttons"><button className="icon-button small" title="Настроить" aria-label={`Настроить ${t.name}`} onClick={()=>setCustomize(templateInput(t,todayISO()))}><SlidersHorizontal size={17}/></button><button className="icon-button small purple" title="Добавить" aria-label={`Добавить ${t.name}`} onClick={async()=>{try{await add(templateInput(t,todayISO()))}catch{notify('Не удалось добавить привычку','error')}}}><Plus size={18}/></button></div>
    </div>)}</div>
    <p className="field-hint mt-4"><Check size={14} className="inline mr-1"/> Ничего не добавляется без твоего выбора.</p>
  </Modal><HabitEditor open={!!customize} initial={customize??undefined} onClose={()=>setCustomize(null)} onSave={add}/></>;
}
