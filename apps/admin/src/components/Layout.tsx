import { Salesperson } from '../lib';

export type NavKey = 'users' | 'orders' | 'services' | 'card';

const NAV: { key: NavKey; label: string; ico: string; tip: string }[] = [
  { key: 'users', label: '用户登记', ico: '☺', tip: '用户登记' },
  { key: 'orders', label: '服务订单', ico: '✎', tip: '服务订单' },
  { key: 'services', label: '服务管理', ico: '▤', tip: '服务管理' },
  { key: 'card', label: '我的名片', ico: '▣', tip: '我的名片' },
];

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
            <button key={n.key} className={n.key === active ? 'on' : ''} onClick={() => onNavigate(n.key)} title={n.tip}>
              <span className="ico">{n.ico}</span><span className="label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="sub" style={{ color: '#c7d3de' }}>当前业务员</div>
          <div className="who">{me.name}</div>
          <button onClick={onLogout} title="退出登录"><span className="ico">⎋</span><span className="txt">&nbsp;退出</span></button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <h1>{current?.label}</h1>
          <div className="spacer" />
          <span className="chip">{me.name}</span>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
