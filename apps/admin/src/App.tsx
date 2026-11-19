import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiClient, getToken, Salesperson, Level } from './lib';
import Login from './pages/Login';
import Layout, { NavKey } from './components/Layout';
import Users from './pages/Users';
import Orders from './pages/Orders';
import Services from './pages/Services';
import Card from './pages/Card';
import Team from './pages/Team';
import CountdownModal from './components/CountdownModal';

/* ---------------- Toast ---------------- */
type Toast = { id: number; msg: string; err?: boolean; leaving?: boolean };
const ToastCtx = createContext<(msg: string, err?: boolean) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

/* ---------------- Hash 路由: #/login #/users #/orders #/services #/card ---------------- */
export function useHashRoute(): [NavKey | 'login', (r: NavKey | 'login') => void] {
  const parse = () => {
    const h = location.hash.replace(/^#\/?/, '').split('?')[0] || 'users';
    return (['users', 'orders', 'services', 'team', 'card'].includes(h) ? h : 'login') as NavKey | 'login';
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
  const [countdownModal, setCountdownModal] = useState<{ message: string; onClose: () => void } | null>(null);

  const toast = useCallback((msg: string, err = false) => {
    if (err) {
      // 错误提示使用原来的 toast 模式
      const id = Date.now() + Math.random();
      setToasts(t => [...t, { id, msg, err }]);
      setTimeout(() => setToasts(t => t.map(x => x.id === id ? { ...x, leaving: true } : x)), 2400);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
    } else {
      // 成功提示使用倒计时弹窗
      setCountdownModal({ message: msg, onClose: () => setCountdownModal(null) });
    }
  }, []);

  // 有 token 时拉取当前登录业务员
  useEffect(() => {
    if (!getToken()) { setBooting(false); return; }
    apiClient.me()
      .then(setMe)
      .catch(() => { /* 401 已清 token */ })
      .finally(() => setBooting(false));
  }, [route === 'login']);

  // 越权路由纠正:L<3 直接访问 #/services 或 #/team 时把 hash 同步回 #/users
  useEffect(() => {
    if (!me) return;
    const lvl = (me.level ?? 0) as Level;
    if ((route === 'services' || route === 'team') && lvl < 3) go('users');
  }, [me, route, go]);

  let body: React.ReactNode;
  if (booting) {
    body = <div className="boot"><div className="boot-ring" role="status" aria-label="加载中" /></div>;
  } else if (!me || route === 'login') {
    body = <Login onLogin={sp => { setMe(sp); go('users'); }} onErr={toast} />;
  } else {
    const lvl = (me.level ?? 0) as Level;
    // 越权路由保护:L<3 访问 services/team → 跳转 #/users
    const guarded: NavKey = (route === 'services' || route === 'team') && lvl < 3
      ? 'users' : route as NavKey;
    const page = guarded === 'users' ? <Users me={me} /> :
      guarded === 'orders' ? <Orders me={me} /> :
      guarded === 'services' ? <Services me={me} /> :
      guarded === 'team' ? <Team me={me} /> :
      <Card me={me} />;
    body = <Layout me={me} active={guarded} onNavigate={go} onLogout={() => {
      sessionStorage.clear(); setMe(null); go('login');
    }}>{page}</Layout>;
  }

  return (
    <ToastCtx.Provider value={toast}>
      {body}
      {countdownModal && <CountdownModal message={countdownModal.message} onClose={countdownModal.onClose} />}
      <div className="toast-zone">
        {toasts.map(t => (
          <div key={t.id} className={`toast${t.err ? ' err' : ''}${t.leaving ? ' leaving' : ''}`}
               role="status">{t.msg}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
