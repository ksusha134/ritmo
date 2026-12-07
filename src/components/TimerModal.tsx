import {useEffect,useState} from 'react';
import {Play,Pause,RotateCcw,Save} from 'lucide-react';
import {Modal} from './Modal';
import type {Habit} from '../types';
export function TimerModal({habit,open,onClose,onSave}:{habit:Habit;open:boolean;onClose:()=>void;onSave:(minutes:number)=>Promise<void>}){
  const [seconds,setSeconds]=useState(0);const [running,setRunning]=useState(false);const [startedAt,setStartedAt]=useState<number|null>(null);const [base,setBase]=useState(0);const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!open){setRunning(false);setStartedAt(null);setSeconds(0);setBase(0)}},[open]);
  useEffect(()=>{if(!running||startedAt===null)return;const update=()=>setSeconds(base+Math.floor((Date.now()-startedAt)/1000));update();const interval=window.setInterval(update,300);return()=>window.clearInterval(interval)},[running,startedAt,base]);
  const pause=()=>{setBase(seconds);setRunning(false);setStartedAt(null)};
  const save=async()=>{const elapsed=running&&startedAt!==null?base+Math.floor((Date.now()-startedAt)/1000):seconds;const mins=Math.round(elapsed/60*100)/100;if(mins<=0)return;setBusy(true);try{await onSave(mins);onClose()}finally{setBusy(false)}};
  const clock=`${String(Math.floor(seconds/3600)).padStart(2,'0')}:${String(Math.floor(seconds%3600/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  return <Modal open={open} onClose={onClose} title={`Таймер · ${habit.name}`} description="Время будет добавлено к выбранному дню"><div className="timer-content"><div className="timer-ring"><span>{clock}</span><small>Сфокусируйся на моменте</small></div><div className="timer-controls"><button className="btn btn-subtle" onClick={()=>{pause();setBase(0);setSeconds(0)}}><RotateCcw size={17}/> Сброс</button><button className="btn btn-primary" onClick={()=>running?pause():(setBase(seconds),setStartedAt(Date.now()),setRunning(true))}>{running?<Pause size={17}/>:<Play size={17}/>} {running?'Пауза':'Старт'}</button><button className="btn btn-subtle" disabled={seconds===0||busy} onClick={save}><Save size={17}/> Записать</button></div></div></Modal>;
}
