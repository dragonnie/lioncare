import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient, Order, OrderStatus, Service, STATUS_META, User, Salesperson } from '../lib';
import { useToast } from '../App';

export default function Orders({ me }: { me: Salesperson }) {
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [svcs, setSvcs] = useState<Service[]>([]);
  const [uid, setUid] = useState<number | ''>('');
  const [sid, setSid] = useState<number | ''>('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const LIMIT = 10;
  const amountTouched = useRef(false);

  useEffect(() => {
    apiClient.users({ limit: 200 }).then(r => setUsers(r.items)).catch(e => toast(e.message, true));
    apiClient.services().then(setSvcs).catch(e => toast(e.message, true));
  }, []);

  const load = useCallback(async (pageNo: number) => {
    const r = await apiClient.orders({ limit: LIMIT, offset: pageNo * LIMIT, status, q });
    setList(r.items); setTotal(r.total);
  }, [status, q]);

  useEffect(() => { load(page).catch(e => toast(e.message, true)); }, [page, status, q]);

  // 选服务后自动带出金额(首次)
  const activeSvc = svcs.find(s => s.id === Number(sid) && s.active);
  useEffect(() => {
    if (activeSvc && !amountTouched.current) setAmount(String(activeSvc.price));
  }, [activeSvc?.id]);

  // 用户页「开单」跳转预填
  useEffect(() => {
    const pre = sessionStorage.getItem('lioncare.order.uid');
    if (pre) { setUid(Number(pre)); sessionStorage.removeItem('lioncare.order.uid'); }
  }, []);

  const submit = async () => {
    if (!uid || !sid) { toast('请选择用户与服务', true); return; }
    setBusy(true);
    try {
      const o = await apiClient.createOrder({
        userId: Number(uid), serviceId: Number(sid),
        amount: amount === '' ? undefined : Number(amount),
        note: note.trim() || undefined,
      });
      toast(`订单 ${o.order_no} 已创建`);
      setSid(''); setNote(''); setAmount(''); amountTouched.current = false;
      setPage(0); await load(0);
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  const changeStatus = async (o: Order, s: OrderStatus) => {
    try { await apiClient.updateOrder(o.id, { status: s }); toast(`订单 ${o.order_no} 已更新为「${STATUS_META[s].label}」`); await load(page); }
    catch (e) { toast((e as Error).message, true); }
  };

  return (
    <>
      <div className="card">
        <h2>新建订单<span className="sub">选用户 → 选服务(金额自动带出)→ 备注 → 提交</span></h2>
        <div className="row">
          <div className="field"><label>用户 <b>*</b></label>
            <select value={uid} onChange={e => setUid(e.target.value ? Number(e.target.value) : '')}>
              <option value="">请选择用户…</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}({u.phone})</option>)}
            </select></div>
          <div className="field"><label>服务项 <b>*</b></label>
            <select value={sid} onChange={e => { setSid(e.target.value ? Number(e.target.value) : ''); amountTouched.current = false; setAmount(''); }}>
              <option value="">请选择服务…</option>
              {svcs.filter(s => s.active).map(s => <option key={s.id} value={s.id}>{s.name} — {s.price}{s.unit}</option>)}
            </select></div>
          <div className="field" style={{ maxWidth: 180 }}><label>金额</label>
            <div className="row" style={{ gap: 4 }}>
              <input inputMode="decimal" value={amount} placeholder={activeSvc ? String(activeSvc.price) : '—'}
                onChange={e => { setAmount(e.target.value); amountTouched.current = true; }} />
              <span className="chip">{activeSvc?.unit ?? ''}</span>
            </div>
            {activeSvc && amount !== String(activeSvc.price) && <span className="hint">已按「{activeSvc.name}」参考价 {activeSvc.price}{activeSvc.unit},可调整</span>}
          </div>
          <div className="field"><label>备注</label>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="可选" /></div>
          <button className="btn gold" onClick={submit} disabled={busy || !uid || !sid}>提交订单</button>
        </div>
      </div>

      <div className="card">
        <h2>订单列表<span className="sub">共 {total} 单</span></h2>
        <div className="toolbar">
          <input type="search" placeholder="搜索订单号 / 用户姓名 / 电话…" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} />
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}>
            <option value="">全部状态</option>
            {(Object.keys(STATUS_META) as OrderStatus[]).map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          </select>
        </div>
        <div className="list">
          {list.length === 0 && <div style={{ color: 'var(--text-2)' }}>暂无订单</div>}
          {list.map(o => (
            <div key={o.id} className="row-item">
              <div className="grow">
                <div><b>{o.order_no}</b> <span className="muted">· {o.user_name}({o.user_phone})</span></div>
                <div className="muted">{o.service_name} — <b style={{ color: 'var(--green-700)' }}>{o.amount} {o.service_unit}</b></div>
                {o.note && <div className="muted">备注:{o.note}</div>}
              </div>
              <span className={`badge ${STATUS_META[o.status].cls}`}>{STATUS_META[o.status].label}</span>
              <select className="sel-status" value={o.status} onChange={e => changeStatus(o, e.target.value as OrderStatus)}>
                {(Object.keys(STATUS_META) as OrderStatus[]).map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
              </select>
            </div>
          ))}
        </div>
        {total > LIMIT && (
          <div className="pager">
            <button className="btn small ghost" disabled={page === 0} onClick={() => setPage(p => p - 1)}>上一页</button>
            <span>{page + 1} / {Math.ceil(total / LIMIT)}</span>
            <div className="spacer" />
            <button className="btn small ghost" disabled={(page + 1) * LIMIT >= total} onClick={() => setPage(p => p + 1)}>下一页</button>
          </div>
        )}
      </div>
    </>
  );
}
