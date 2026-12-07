import {BrowserRouter,Routes,Route} from 'react-router-dom';
import {AppProvider,useApp} from './components/AppContext';
import {Onboarding} from './components/Onboarding';
import {Layout} from './components/Layout';
import {Dashboard} from './pages/Dashboard';
import {Habits} from './pages/Habits';
import {Calendar} from './pages/Calendar';
import {Statistics} from './pages/Statistics';
import {Achievements} from './pages/Achievements';
import {Settings} from './pages/Settings';
import {Navigate} from 'react-router-dom';
import {LoaderCircle} from 'lucide-react';
function AppContent(){const {ready,prefs}=useApp();if(!ready)return <div className="loading-screen"><div className="brand large"><div className="brand-mark"><span>r</span></div>ritmo<span className="brand-dot">.</span></div><LoaderCircle size={22} className="spin"/><p>Открываем твой ритм...</p></div>;
  if(!prefs.onboarded)return <Onboarding/>;
  return <BrowserRouter><Routes><Route element={<Layout/>}><Route path="/" element={<Dashboard/>}/><Route path="habits" element={<Habits/>}/><Route path="calendar" element={<Calendar/>}/><Route path="statistics" element={<Statistics/>}/><Route path="achievements" element={<Achievements/>}/><Route path="settings" element={<Settings/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes></BrowserRouter>;
}
export default function App(){return <AppProvider><AppContent/></AppProvider>}
