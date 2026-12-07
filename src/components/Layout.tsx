import {NavLink,Outlet,useLocation} from 'react-router-dom';
import {useState,useEffect} from 'react';
import {LayoutDashboard,Layers3,CalendarDays,ChartNoAxesColumnIncreasing,Award,Settings,Plus,Menu,ChevronRight,SunMoon} from 'lucide-react';
import {Catalog} from './Catalog';
import {HabitEditor} from './HabitEditor';
import {addHabit} from '../lib/db';
import {useApp} from './AppContext';
import {formatDate} from '../lib/dates';
import {dailyProgress} from '../lib/metrics';
const nav=[
  {to:'/',icon:LayoutDashboard,label:'Главная'},
  {to:'/habits',icon:Layers3,label:'Привычки'},
  {to:'/calendar',icon:CalendarDays,label:'Календарь'},
  {to:'/statistics',icon:ChartNoAxesColumnIncreasing,label:'Статистика'},
  {to:'/achievements',icon:Award,label:'Достижения'},
  {to:'/settings',icon:Settings,label:'Настройки'}
];
const titles:Record<string,{name:string,sub:string}>={
  '/':{name:'Главная',sub:'Твоё маленькое движение вперёд'},'/habits':{name:'Мои привычки',sub:'Всё, что делает тебя собой'},
  '/calendar':{name:'Календарь',sub:'Каждый день — часть твоей истории'},'/statistics':{name:'Статистика',sub:'Замечай, как далеко ты продвинулся'},
  '/achievements':{name:'Достижения',sub:'Поводы гордиться собой'},'/settings':{name:'Настройки',sub:'Ritmo под твоё настроение'}
};
export function Layout(){
  const {habits,entries,notify,refresh,day}=useApp();const {pathname,search}=useLocation();
  const [showEditor,setShowEditor]=useState(false),[showCatalog,setShowCatalog]=useState(false),[navOpen,setNavOpen]=useState(false);
  useEffect(()=>{setNavOpen(false);refresh()},[pathname,search,refresh]);
  const route=titles[pathname]??titles['/'];const progress=dailyProgress(habits,entries,day);
  return <div className="app-layout">
    <aside className={`sidebar ${navOpen?'sidebar-open':''}`}><div className="sidebar-top"><NavLink to="/" className="brand"><div className="brand-mark"><span>r</span></div><span>ritmo<span className="brand-dot">.</span></span></NavLink><span className="sidebar-caption">ТВОЁ ПРОСТРАНСТВО</span>
    <nav className="side-nav" aria-label="Основная навигация">{nav.map(({to,icon:Icon,label})=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`side-link ${isActive?'active':''}`}><Icon size={20}/><span>{label}</span><ChevronRight size={15} className="side-chevron"/></NavLink>)}</nav>
    </div><div className="sidebar-bottom"><div className="sidebar-tip"><div className="tip-visual"><SunMoon size={19}/></div><b>В своём темпе</b><p>Даже маленький шаг сегодня — это движение вперёд.</p></div><div className="sidebar-date">{formatDate(day,{weekday:'long',day:'numeric',month:'long'})}</div></div>
    </aside>
    <main className="main-content"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={()=>setNavOpen(!navOpen)} aria-label="Меню"><Menu size={21}/></button><div className="page-heading"><div className="eyebrow">RITMO / МОЙ ПРОГРЕСС</div><h1>{route.name}</h1><p>{route.sub}</p></div></div><div className="topbar-actions"><span className="top-date">{formatDate(day,{day:'numeric',month:'long'})}</span><button className="btn btn-subtle top-catalog" onClick={()=>setShowCatalog(true)}><Layers3 size={17}/> Каталог</button><button className="btn btn-primary top-create" onClick={()=>setShowEditor(true)}><Plus size={18}/> <span>Новая привычка</span></button></div></header>
    <div className="page-body"><Outlet context={{openEditor:()=>setShowEditor(true),openCatalog:()=>setShowCatalog(true)}}/></div>
    <footer className="app-footer">ritmo · немного лучше каждый день <span>Все данные на твоём устройстве</span></footer>
    </main>
    <div className="mobile-topbar"><NavLink to="/" className="brand"><div className="brand-mark"><span>r</span></div><span>ritmo<span className="brand-dot">.</span></span></NavLink><span className="mini-progress">{progress.done}/{progress.total} сегодня</span></div>
    <nav className="bottom-nav" aria-label="Мобильная навигация">{nav.map(({to,icon:Icon,label})=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`bottom-link ${isActive?'active':''}`}><Icon size={20}/><span>{label}</span></NavLink>)}</nav>
    <div className={`mobile-scrim ${navOpen?'visible':''}`} onClick={()=>setNavOpen(false)}/>
    <HabitEditor open={showEditor} onClose={()=>setShowEditor(false)} onSave={async input=>{await addHabit(input);notify('Новая привычка создана')}}/>
    <Catalog open={showCatalog} onClose={()=>setShowCatalog(false)}/>
  </div>;
}
