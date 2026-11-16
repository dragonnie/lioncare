import { useCallback, useEffect, useState } from 'react';
import { apiClient, Level, Order, OrderStatus, Salesperson, Service, STATUS_META, User } from '../lib';
import { useToast } from '../App';
import Select from '../components/Select';
import { useConfirm } from '../components/Confirm';

export default function Orders({ me }: { me: Salesperson }) {
  const toast = useToast();
  const { ask, element } = useConfirm();
  const [users, setUsers] = useState<User[]>([]);
  const [svcs, setSvcs] = useState<Service[]>([]);
  const [uid, setUid] = useState<number | ''>('');
  const [sid, setSid] = useState<number | ''>('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const LIMIT = 10;
  const lvl = (me.level ?? 0) as Level;
  const canManage = lvl >= 2;

  useEffect(() => {
    apiClient.users({ limit: 200 }).then(r => setUsers(r.items)).catch(e => toast(e.message, true));
    apiClient.services().then(setSvcs).catch(e => toast(e.message, true));
  }, []);

  const load = useCallback(async (pageNo: number) => {
    const r = await apiClient.orders({ limit: LIMIT, offset: pageNo * LIMIT, status, q });
    setList(r.items); setTotal(r.total);
  }, [status, q]);

  useEffect(() => { load(page).catch(e => toast(e.message, true)); }, [page, status, q]);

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
        note: note.trim() || undefined,
      });
      toast(`订单 ${o.order_no} 已创建`);
      setUid(''); setSid(''); setNote('');
      setPage(0); await load(0);
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  const changeStatus = (o: Order, s: OrderStatus) => {
    apiClient.updateOrder(o.id, { status: s })
      .then(() => { toast(`订单 ${o.order_no} 已更新为「${STATUS_META[s].label}」`); return load(page); })
      .catch((e: Error) => toast(e.message, true));
  };

  const cancelOrder = (o: Order) => ask({
    title: `取消订单 ${o.order_no}?`,
    body: `${o.user_name}(${o.user_phone}) · ${o.service_name}`,
    danger: true, confirmLabel: '取消订单',
    action: async () => {
      try {
        await apiClient.cancelOrder(o.id);
        toast(`订单 ${o.order_no} 已取消`);
        await load(page);
      } catch (e) { toast((e as Error).message, true); }
    },
  });

  const STATUS_OPTS = (Object.keys(STATUS_META) as OrderStatus[]).map(s => ({ value: s, label: STATUS_META[s].label }));

  return (
    <>
      {element}
      <div className="card">
        <h2>新建订单<span className="sub">选用户 → 选服务 → 备注 → 确认</span></h2>
        <div className="row">
          <div className="field"><label>用户 <b>*</b></label>
            <Select ariaLabel="用户" searchable
                    value={uid === '' ? '' : String(uid)}
                    options={users.map(u => ({ value: String(u.id), label: `${u.name}(${u.phone})` }))}
                    onChange={v => setUid(v ? Number(v) : '')}
                    placeholder="请选择用户…" />
          </div>
          <div className="field"><label>服务项 <b>*</b></label>
            <Select ariaLabel="服务项"
                    value={sid === '' ? '' : String(sid)}
                    options={svcs.filter(s => s.active).map(s => ({ value: String(s.id), label: s.name }))}
                    onChange={v => setSid(v ? Number(v) : '')}
                    placeholder="请选择服务…" />
          </div>
          <div className="field"><label>备注</label>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="可选" /></div>
          <button className="btn gold" onClick={submit} disabled={busy || !uid || !sid}>确认</button>
        </div>
        {!canManage && <p className="hint" style={{ marginTop: 10, color: 'var(--text-2)', fontSize: 13 }}>
          L{lvl} 范围:仅可见名下客户全部订单 ∪ 我创建的订单;创建订单仅可为名下客户开单。
        </p>}
      </div>

      <div className="card">
        <h2>订单列表<span className="sub">共 {total} 单</span></h2>
        <div className="toolbar">
          <input type="search" placeholder="搜索订单号 / 用户姓名 / 电话…" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} />
          <Select className="toolbar-status" ariaLabel="状态筛选" inline
                  value={status}
                  options={[{ value: '', label: '全部状态' }, ...STATUS_OPTS]}
                  onChange={v => { setStatus(v); setPage(0); }} />
        </div>
        <div className="list">
          <div className="table-scroll">
            {list.length === 0 && <div style={{ color: 'var(--text-2)', padding: '20px', textAlign: 'center' }}>暂无订单</div>}
            {list.map(o => (
              <div key={o.id} className="row-item">
                <div className="grow">
                  <div><b>{o.order_no}</b> <span className="muted">· {o.user_name}({o.user_phone})</span></div>
                  <div className="muted">{o.service_name}</div>
                  {o.note && <div className="muted">备注:{o.note}</div>}
                </div>
                <span className={`badge ${STATUS_META[o.status].cls}`}>{STATUS_META[o.status].label}</span>
                {canManage ? (
                  <Select className="inline sel-status" ariaLabel={`修改订单 ${o.order_no} 状态`}
                          style={{ minWidth: 108 }}
                          value={o.status}
                          options={STATUS_OPTS}
                          onChange={v => changeStatus(o, v as OrderStatus)} />
                ) : o.status !== 'cancelled' ? (
                  <button className="btn small danger" onClick={() => cancelOrder(o)}>取消</button>
                ) : (
                  <span className="muted" style={{ fontSize: 13 }}>已取消</span>
                )}
              </div>
            ))}
          </div>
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