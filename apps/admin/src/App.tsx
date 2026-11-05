import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient, getToken, Salesperson } from './lib';
import Login from './pages/Login';
import Layout, { NavKey } from './components/Layout';
import Users from './pages/Users';
import Orders from './pages/Orders';
import Services from './pages/Services';
import Card from './pages/Card';

/* ---------------- Toast ---------------- */
type Toast = { id: number; msg: string; err?: boolean; leaving?: boolean };
const ToastCtx = createContext<(msg: string, err?: boolean) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

/* ---------------- Hash 路由: #/login #/users #/orders #/services #/card ---------------- */
export function useHashRoute(): [NavKey | 'login', (r: NavKey | 'login') => void] {
  const parse = () => {
    const h = location.hash.replace(/^#\/?/, '').split('?')[0] || 'users';
    return (['users', 'orders', 'services', 'card'].includes(h) ? h : 'login') as NavKey | 'login';
  };
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((r: NavKey | 'login') => { location.hash = `#/${r}`; }, []);
  return [route, go];
}

export default function App() {
  const [route, go] = useHashRoute();
  const [me, setMe] = useState<Salesperson | null>(null);
  const [booting, setBooting] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, err = false) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, err }]);
    // 2.4s 后进入退出过渡,3s 移除
    setTimeout(() => setToasts(t => t.map(x => x.id === id ? { ...x, leaving: true } : x)), 2400);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);

  // 有 token 时拉取当前登录业务员
  useEffect(() => {
    if (!getToken()) { setBooting(false); return; }
    apiClient.me()
      .then(setMe)
      .catch(() => { /* 401 已清 token */ })
      .finally(() => setBooting(false));
  }, [route === 'login']);

  let body: React.ReactNode;
  if (booting) {
    body = <div className="boot"><div className="boot-ring" role="status" aria-label="加载中" /></div>;
  } else if (!me || route === 'login') {
    body = <Login onLogin={sp => { setMe(sp); go('users'); }} onErr={toast} />;
  } else {
    const page = route === 'users' ? <Users /> : route === 'orders' ? <Orders me={me} /> :
      route === 'services' ? <Services /> : <Card me={me} />;
    body = <Layout me={me} active={route as NavKey} onNavigate={go} onLogout={() => {
      sessionStorage.clear(); setMe(null); go('login');
    }}>{page}</Layout>;
  }

  return (
    <ToastCtx.Provider value={toast}>
      {body}
      <div className="toast-zone">
        {toasts.map(t => (
          <div key={t.id} className={`toast${t.err ? ' err' : ''}${t.leaving ? ' leaving' : ''}`}
               role="status">{t.msg}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
