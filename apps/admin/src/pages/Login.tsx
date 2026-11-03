import { useEffect, useState } from 'react';
import { apiClient, setToken, Salesperson } from '../lib';

export default function Login({ onLogin, onErr }: {
  onLogin: (sp: Salesperson) => void; onErr: (msg: string, err?: boolean) => void;
}) {
  const [list, setList] = useState<{ id: number; name: string }[]>([]);
  const [pick, setPick] = useState<number | ''>('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiClient.salespeopleList().then(l => { setList(l); if (l.length === 1) setPick(l[0].id); })
      .catch(e => onErr(e.message, true));
  }, []);

  const doLogin = async () => {
    if (!pick) { onErr('请选择业务员', true); return; }
    setBusy(true);
    try {
      const { token, salesperson } = await apiClient.login(Number(pick));
      setToken(token);
      onLogin(salesperson);
    } catch (e) { onErr((e as Error).message, true); }
    finally { setBusy(false); }
  };

  // 企业微信登录(一期为预留骨架:后端返回 403 wecom_not_configured,前端 toast 展示后端 message)
  const doWecom = async () => {
    try { await apiClient.wecomLogin(); }
    catch (e) { onErr((e as Error).message, true); }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo">LionCare<small>家庭医疗管家 · 业务系统</small></div>
        <h2>业务员登录</h2>
        <div className="field">
          <label>选择业务员</label>
          <select value={pick} onChange={e => setPick(e.target.value ? Number(e.target.value) : '')} disabled={!list.length}>
            <option value="" disabled>请选择…</option>
            {list.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <button className="btn" onClick={doLogin} disabled={busy || !list.length}>登录</button>
        <div className="divider">其他登录方式</div>
        <button className="btn ghost" onClick={doWecom}>企业微信登录</button>
        <div className="wecom-note">企业微信登录开通后,可扫码或免密进入</div>
      </div>
    </div>
  );
}
