import { useState } from 'react';
import { apiClient, setToken, Salesperson } from '../lib';
import Icon from '../components/Icon';

// 企业微信登录占位图标(骨架期禁用,仅展示;开通后移除 disabled 并接回 doWecom)
function WeComIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 9.6C4.5 5.7 7.9 3 12 3s7.5 2.7 7.5 6.6-3.4 6.6-7.5 6.6c-.4 0-.8 0-1.1-.1-.9 1-1.8 1.6-3 2.4v-2.1c-1.8-1.1-3.4-2.8-3.4-4.8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 8.5h.01M15 8.5h.01M9.4 11.6c.5.6 1.3.9 2.6.9s2.1-.3 2.6-.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Login({ onLogin, onErr }: {
  onLogin: (sp: Salesperson) => void; onErr: (msg: string, err?: boolean) => void;
}) {
  const [account, setAccount] = useState('');
  const [pwd, setPwd] = useState('');
  const [busy, setBusy] = useState(false);

  const canSubmit = !!account.trim() && !!pwd;

  const doLogin = async () => {
    if (!account.trim()) { onErr('请输入账号', true); return; }
    if (!pwd) { onErr('请输入密码', true); return; }
    setBusy(true);
    try {
      const { token, salesperson } = await apiClient.login(account.trim(), pwd);
      setToken(token);
      onLogin(salesperson);
    } catch (e) { onErr((e as Error).message, true); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-wrap">
      {/* 左:品牌区(登录后与深色侧栏同族,保持产品连续性) */}
      <section className="login-hero" aria-hidden="true">
        <div>
          <div className="logo">LionCare<small>家庭医疗管家 · 业务系统</small></div>
        </div>
        <div className="login-feats">
          <div className="login-feat">
            <span className="fi"><Icon name="users" size={20} /></span>
            <div><b>用户登记</b><span>登记客户的联系方式与健康需求,统一沉淀跟进</span></div>
          </div>
          <div className="login-feat">
            <span className="fi"><Icon name="orders" size={20} /></span>
            <div><b>确认订单</b><span>选用户 → 选服务 → 确认,三步开出当日订单号</span></div>
          </div>
          <div className="login-feat">
            <span className="fi"><Icon name="card" size={20} /></span>
            <div><b>我的名片</b><span>企微「联系我」二维码直达,客户扫码即加好友</span></div>
          </div>
        </div>
        <div className="login-foot">
          <Icon name="shield" size={14} />
          数据仅业务员本人可见 · 登录凭证加密签发
        </div>
      </section>

      {/* 右:表单 */}
      <section className="login-side">
        <div className="login-card">
          <div className="logo">业务员登录<small style={{ color: 'var(--text-2)', fontWeight: 400 }}>LionCare 业务系统</small></div>
          <h2>输入账号与密码</h2>
          <div className="field">
            <label>账号</label>
            <input type="text" value={account} onChange={e => setAccount(e.target.value)}
                   placeholder="姓名或手机号" autoComplete="username" autoFocus
                   onKeyDown={e => { if (e.key === 'Enter') doLogin(); }} />
          </div>
          <div className="field">
            <label>密码</label>
            <input type="password" value={pwd} onChange={e => setPwd(e.target.value)}
                   placeholder="请输入密码" autoComplete="current-password"
                   onKeyDown={e => { if (e.key === 'Enter') doLogin(); }} />
          </div>
          <button className="btn" onClick={doLogin} disabled={busy || !canSubmit}>登录</button>
          <div className="divider">其他登录方式</div>
          <button className="wecom-icon" title="企业微信登录(即将开通)" aria-label="企业微信登录(即将开通)"
                  disabled onClick={() => {}}>
            <WeComIcon />
          </button>
          <div className="wecom-note">企业微信登录即将开通,敬请期待</div>
        </div>
      </section>
    </div>
  );
}
