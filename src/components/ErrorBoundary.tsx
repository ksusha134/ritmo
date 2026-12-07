import {Component,type ErrorInfo,type ReactNode} from 'react';
import {AlertTriangle,RefreshCw} from 'lucide-react';
type State={error:Error|null};
export class ErrorBoundary extends Component<{children:ReactNode},State>{
  state:State={error:null};
  static getDerivedStateFromError(error:Error):State{return {error}};
  componentDidCatch(error:Error,info:ErrorInfo){console.error('Ritmo error',error,info.componentStack)}
  render(){if(!this.state.error)return this.props.children;
    return <div className="error-screen"><div className="error-screen-inner"><div className="error-icon"><AlertTriangle size={27}/></div><h1>Не удалось открыть Ritmo</h1><p>Проверьте, что в браузере разрешено локальное хранилище IndexedDB. Можно обновить страницу или попробовать другой браузер. Ваши данные не удалены.</p><button className="btn btn-primary" onClick={()=>window.location.reload()}><RefreshCw size={17}/> Повторить</button><details><summary>Техническая информация</summary><pre>{this.state.error.message}</pre></details></div></div>;
  }
}
