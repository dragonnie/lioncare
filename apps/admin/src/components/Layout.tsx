import { Salesperson } from '../lib';
import Icon, { IconName } from './Icon';

export type NavKey = 'users' | 'orders' | 'services' | 'card';

const NAV: { key: NavKey; label: string; ico: IconName }[] = [
  { key: 'users', label: '用户登记', ico: 'users' },
  { key: 'orders', label: '确认订单', ico: 'orders' },
  { key: 'services', label: '服务管理', ico: 'services' },
  { key: 'card', label: '我的名片', ico: 'card' },
];

// 业务员显示名:李明(手机号)
const whoLabel = (sp: Salesperson) => sp.phone ? `${sp.name}(${sp.phone})` : sp.name;

export default function Layout({ me, active, onNavigate, onLogout, children }: {
  me: Salesperson; active: NavKey;
  onNavigate: (k: NavKey) => void; onLogout: () => void;
  children: React.ReactNode;
}) {
  const current = NAV.find(n => n.key === active);
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">LionCare<small>业务系统</small></div>
        <nav className="nav">
          {NAV.map(n => (
            <button key={n.key} className={n.key === active ? 'on' : ''}
                    onClick={() => onNavigate(n.key)}
                    title={n.label} aria-current={n.key === active ? 'page' : undefined}>
              <span className="ico"><Icon name={n.ico} /></span>
              <span className="label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="sub">当前业务员</div>
          <div className="who">{whoLabel(me)}</div>
          <button onClick={onLogout} title="退出登录">
            <span className="ico"><Icon name="logout" size={16} /></span>
            <span className="txt">&nbsp;退出</span>
          </button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <h1>{current?.label}</h1>
          <div className="spacer" />
          <span className="chip"><span>{whoLabel(me)}</span></span>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
