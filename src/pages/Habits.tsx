import {useMemo,useState} from 'react';
import {useOutletContext} from 'react-router-dom';
import {Search,Plus,Archive,ArchiveRestore,Trash2,Pencil,CalendarDays,Layers3} from 'lucide-react';
import type {Habit,HabitInput} from '../types';
import {useApp} from '../components/AppContext';
import {HabitIcon} from '../components/Icon';
import {HabitEditor} from '../components/HabitEditor';
import {ConfirmDialog} from '../components/Modal';
import {archiveHabit,deleteHabit,editHabit} from '../lib/db';
import {todayISO} from '../lib/dates';
import {habitProgress,habitStreak} from '../lib/metrics';
export function Habits(){
  const {habits,entries,notify}=useApp();const {openEditor,openCatalog}=useOutletContext<{openEditor:()=>void;openCatalog:()=>void}>();
  const [query,setQuery]=useState(''),[category,setCategory]=useState('Все'),[tab,setTab]=useState<'active'|'archive'>('active'),[editing,setEditing]=useState<Habit|null>(null),[confirm,setConfirm]=useState<{habit:Habit;action:'delete'|'archive'}|null>(null);
  const cats=['Все',...new Set(habits.map(h=>h.category))];
  const filtered=useMemo(()=>habits.filter(h=>(tab==='archive'?!!h.archivedAt:!h.archivedAt)&&(category==='Все'||h.category===category)&&`${h.name} ${h.description}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)),[habits,tab,category,query]);
  const inputOf=(h:Habit):HabitInput=>({name:h.name,description:h.description,icon:h.icon,color:h.color,category:h.category,type:h.type,target:h.target,unit:h.unit,schedule:h.schedule,startDate:h.startDate,reminder:h.reminder});
  const perform=async()=>{if(!confirm)return;try{if(confirm.action==='delete'){await deleteHabit(confirm.habit.id);notify('Привычка и её записи удалены')}else{await archiveHabit(confirm.habit);notify('Статус привычки изменён')}}catch{notify('Не удалось выполнить действие','error')}};
  return <div><div className="section-head page-lead"><div><span className="section-kicker">ОРГАНИЗУЙ СВОЙ РИТМ</span><h3>Все твои привычки</h3><p>Управляй тем, что важно, и меняй планы без чувства вины.</p></div><button className="btn btn-primary" onClick={openEditor}><Plus size={18}/> Создать</button></div>
    <div className="surface-card habit-manager"><div className="manager-toolbar"><div className="tabs"><button className={tab==='active'?'active':''} onClick={()=>setTab('active')}>Активные <span>{habits.filter(h=>!h.archivedAt).length}</span></button><button className={tab==='archive'?'active':''} onClick={()=>setTab('archive')}>Архив <span>{habits.filter(h=>h.archivedAt).length}</span></button></div><button className="btn btn-subtle" onClick={openCatalog}><Layers3 size={17}/> Каталог</button></div>
    <div className="manager-filters"><label className="search-box"><Search size={18}/><input aria-label="Поиск привычек" placeholder="Найти привычку..." value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Фильтр по категории" value={category} onChange={e=>setCategory(e.target.value)}><option>Все</option>{cats.filter(x=>x!=='Все').map(x=><option key={x}>{x}</option>)}</select></div>
    <div className="manager-list">{filtered.length?filtered.map(h=>{const p=habitProgress(h,entries,h.startDate,todayISO());const streak=habitStreak(h,entries);return <div className="manage-row" key={h.id}>
      <div className="manage-icon" style={{color:h.color,background:h.color+'1d'}}><HabitIcon name={h.icon} size={24}/></div><div className="manage-details"><b>{h.name}</b><p>{h.category} <span className="inline-dot">·</span> {h.schedule.type==='daily'?'Ежедневно':`${h.schedule.days.length} дн./нед.`} <span className="inline-dot">·</span> {h.type==='boolean'?'Отметка':`${h.target} ${h.unit}`}</p></div>
      <div className="manage-stats"><span><b>{p.percentage}%</b><small>регулярность</small></span><span><b>{streak}</b><small>серия</small></span></div>
      <div className="manage-actions"><button className="icon-button" title="Редактировать" aria-label={`Редактировать ${h.name}`} onClick={()=>setEditing(h)}><Pencil size={17}/></button><button className="icon-button" title={h.archivedAt?'Восстановить':'В архив'} aria-label={h.archivedAt?'Восстановить':'Архивировать'} onClick={async()=>{if(h.archivedAt){try{await archiveHabit(h);notify('Привычка восстановлена')}catch{notify('Ошибка','error')}}else setConfirm({habit:h,action:'archive'})}}>{h.archivedAt?<ArchiveRestore size={17}/>:<Archive size={17}/>}</button><button className="icon-button danger" aria-label={`Удалить ${h.name}`} title="Удалить" onClick={()=>setConfirm({habit:h,action:'delete'})}><Trash2 size={17}/></button></div>
    </div>}) :<div className="list-empty"><CalendarDays size={34}/><h4>{tab==='archive'?'Архив пока пуст':'Привычки не найдены'}</h4><p>{tab==='archive'?'Архивированные привычки появятся здесь.':'Попробуй другой запрос или добавь новую привычку.'}</p><button className="btn btn-subtle" onClick={openCatalog}>Посмотреть каталог</button></div>}</div>
    </div><div className="info-footnote">Архивирование скрывает привычку из будущего расписания, сохраняя историю. Удаление необратимо удаляет её записи. Все даты считаются по местному календарю.</div>
    <HabitEditor open={!!editing} editing initial={editing?inputOf(editing):undefined} onClose={()=>setEditing(null)} onSave={async input=>{if(editing){await editHabit(editing,input);notify('Привычка обновлена')}}}/>
    <ConfirmDialog open={!!confirm} onClose={()=>setConfirm(null)} onConfirm={()=>{void perform()}} title={confirm?.action==='delete'?'Удалить привычку?':'Переместить в архив?'} description={confirm?.action==='delete'?`«${confirm.habit.name}» и все её отметки будут удалены без возможности восстановления.`:`«${confirm?.habit.name}» не будет появляться в будущем расписании. История останется доступной.`} confirmText={confirm?.action==='delete'?'Удалить навсегда':'В архив'}/>
  </div>;
}
