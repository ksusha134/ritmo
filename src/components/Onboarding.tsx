import {useState} from 'react';
import {ArrowRight,Check,Plus,Sparkles,SlidersHorizontal} from 'lucide-react';
import type {HabitInput} from '../types';
import {TEMPLATES,CATEGORIES,templateInput} from '../data/catalog';
import {todayISO} from '../lib/dates';
import {completeOnboarding} from '../lib/db';
import {useApp} from './AppContext';
import {HabitIcon} from './Icon';
import {HabitEditor} from './HabitEditor';
export function Onboarding(){
  const {notify}=useApp();const [selected,setSelected]=useState<Record<string,HabitInput>>({});const [category,setCategory]=useState('Все');const [editing,setEditing]=useState<string|null>(null);const [busy,setBusy]=useState(false);
  const toggle=(id:string)=>setSelected(prev=>{const c={...prev};if(c[id])delete c[id];else{const t=TEMPLATES.find(t=>t.id===id);if(t)c[id]=templateInput(t,todayISO())}return c});
  const finish=async()=>{setBusy(true);try{await completeOnboarding(Object.values(selected));notify('Твой Ritmo готов!')}catch{notify('Не удалось сохранить выбор','error')}finally{setBusy(false)}};
  return <div className="onboarding-screen"><div className="onboarding-left"><div className="brand large"><div className="brand-mark"><span>r</span></div><span>ritmo<span className="brand-dot">.</span></span></div>
    <div className="onboarding-copy"><div className="eyebrow light"><Sparkles size={15}/> НАЧНИ С МАЛОГО</div><h1>Хорошие привычки.<br/><em>Твой ритм.</em></h1><p>Не меняй всю жизнь за один день. Выбери несколько привычек, которые важны тебе, и двигайся в своём темпе.</p></div>
    <div className="onboarding-decoration"><div className="orb-orbit orbit-1"/><div className="orb-orbit orbit-2"/><div className="orb-center"><Check size={48} strokeWidth={3}/></div><span className="orbit-label l1">маленькие шаги</span><span className="orbit-label l2">большие изменения</span></div>
    <div className="onboarding-footer">Без аккаунта. Без давления. Только твой прогресс.</div>
  </div><main className="onboarding-right"><div className="onboarding-top"><span className="step-counter">01 / 01</span><span className="eyebrow">ПЕРВЫЙ ШАГ</span></div><h2>Что хочешь улучшить?</h2><p className="muted">Выбери привычки из каталога. Позже можно будет добавить свои или изменить любые параметры.</p>
    <div className="chips onboard-chips">{['Все',...CATEGORIES].map(c=><button key={c} className={`chip ${category===c?'active':''}`} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <div className="onboard-catalog">{TEMPLATES.filter(t=>category==='Все'||t.category===category).map(t=><div key={t.id} className={`onboard-tile ${selected[t.id]?'chosen':''}`}>
      <button type="button" className="onboard-select" onClick={()=>toggle(t.id)} aria-pressed={!!selected[t.id]}><div className="catalog-icon" style={{color:t.color,background:t.color+'1e'}}><HabitIcon name={t.icon} size={21}/></div><div className="onboard-tile-text"><b>{t.name}</b><span>{selected[t.id]?selected[t.id].description:t.description}</span></div><span className="select-check">{selected[t.id]?<Check size={16}/>:<Plus size={16}/>}</span></button>
      {selected[t.id]&&<button className="edit-tile-btn" aria-label={`Настроить ${t.name}`} title="Настроить" onClick={()=>setEditing(t.id)}><SlidersHorizontal size={16}/></button>}
    </div>)}</div>
    <div className="onboard-bottom"><span><b>{Object.keys(selected).length}</b> выбрано</span><button className="btn btn-primary" disabled={busy} onClick={finish}>{Object.keys(selected).length?'Создать мой Ritmo':'Начать без привычек'}<ArrowRight size={17}/></button></div>
  </main><HabitEditor open={editing!==null} initial={editing?selected[editing]:undefined} onClose={()=>setEditing(null)} onSave={input=>{if(editing)setSelected(v=>({...v,[editing]:input}))}}/></div>;
}
