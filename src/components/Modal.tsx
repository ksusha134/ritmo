import {useEffect,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';
import {motion,AnimatePresence} from 'motion/react';
export function Modal({open,onClose,title,description,children,wide=false}:{open:boolean;onClose:()=>void;title:string;description?:string;children:ReactNode;wide?:boolean}){
  useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',key);const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',key);document.body.style.overflow=previous}},[open,onClose]);
  return createPortal(<AnimatePresence>{open&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={(e)=>{if(e.target===e.currentTarget)onClose()}}>
    <motion.section role="dialog" aria-modal="true" aria-label={title} className={`modal-panel ${wide?'modal-wide':''}`} initial={{y:18,opacity:0,scale:.985}} animate={{y:0,opacity:1,scale:1}} exit={{y:14,opacity:0,scale:.985}} transition={{duration:.18}}>
      <header className="modal-header"><div><h2>{title}</h2>{description&&<p>{description}</p>}</div><button className="icon-button" type="button" aria-label="Закрыть" onClick={onClose}><X size={20}/></button></header>
      <div className="modal-body">{children}</div>
    </motion.section>
  </motion.div>}</AnimatePresence>,document.body);
}
export function ConfirmDialog({open,onClose,onConfirm,title,description,confirmText='Удалить'}:{open:boolean;onClose:()=>void;onConfirm:()=>void;title:string;description:string;confirmText?:string}){
  return <Modal open={open} onClose={onClose} title={title}><p className="muted pb-5">{description}</p><div className="modal-actions"><button className="btn btn-subtle" onClick={onClose}>Отмена</button><button className="btn btn-danger" onClick={()=>{onConfirm();onClose()}}>{confirmText}</button></div></Modal>;
}
