import { useState } from 'react';
import { Salesperson, LEVEL_META } from '../lib';
import Icon, { IconName } from './Icon';

export type NavKey = 'users' | 'orders' | 'services' | 'team' | 'card';

// 权限分级导航门槛:services/team=L3,users/orders/card=L0
const NAV: { key: NavKey; label: string; ico: IconName; minLevel: 0 | 3; tip?: string }[] = [
  { key: 'users',    label: '用户登记', ico: 'users',    minLevel: 0 },
  { key: 'orders',   label: '确认订单', ico: 'orders',   minLevel: 0 },
  { key: 'services', label: '服务管理', ico: 'services', minLevel: 3, tip: '仅 L3 可操作' },
  { key: 'team',     label: '团队管理', ico: 'shield',   minLevel: 3, tip: '仅 L3 可操作' },
  { key: 'card',     label: '我的名片', ico: 'card',     minLevel: 0 },
];

// 业务员显示名:李明(手机号)
const whoLabel = (sp: Salesperson) => sp.phone ? `${sp.name}(${sp.phone})` : sp.name;

// Level 徽章(侧栏 footer + 顶栏 chip)
export function LevelBadge({ level, size = 'md' }: { level: 0 | 1 | 2 | 3 | 4; size?: 'sm' | 'md' }) {
  const cls = `lv-badge lv-${level}${size === 'sm' ? ' sm' : ''}`;
  const meta = LEVEL_META[level];
  return <span className={cls} title={meta?.tip}>{meta?.label ?? `L${level}`}</span>;
}

export default function Layout({ me, active, onNavigate, onLogout, children }: {
  me: Salesperson; active: NavKey;
  onNavigate: (k: NavKey) => void; onLogout: () => void;
  children: React.ReactNode;
}) {
  const lvl = (me.level ?? 0) as 0 | 1 | 2 | 3 | 4;
  const visible = NAV.filter(n => lvl >= n.minLevel);
  const current = NAV.find(n => n.key === active);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // 点击导航项后自动关闭侧栏
  const handleNavigate = (k: NavKey) => {
    onNavigate(k);
    setSidebarOpen(false);
  };

  return (
    <div className="app">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="切换菜单">
            <Icon name="menu" size={20} />
          </span>
          <span className="brand-text">LionCare</span>
          <small>业务系统</small>
        </div>
        <nav className="nav">
          {visible.map(n => (
            <button key={n.key} className={n.key === active ? 'on' : ''}
                    onClick={() => handleNavigate(n.key)}
                    title={n.tip ?? n.label} aria-current={n.key === active ? 'page' : undefined}>
              <span className="ico"><Icon name={n.ico} /></span>
              <span className="label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="sub">当前业务员</div>
          <div className="who">{whoLabel(me)}{lvl > 0 && <LevelBadge level={lvl} size="sm" />}</div>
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
          <span className="chip"><span>{whoLabel(me)}</span>{lvl > 0 && <LevelBadge level={lvl} size="sm" />}</span>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}