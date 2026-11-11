import { useCallback, useEffect, useState } from 'react';
import { apiClient, Level, Salesperson, SalespersonExtended, User, SOURCE_OPTIONS, LEVEL_META, Channel } from '../lib';
import { useToast } from '../App';
import Select from '../components/Select';
import { useConfirm } from '../components/Confirm';

type Form = { name: string; phone: string; wecom: string; address: string; source: string; remark: string };
const empty: Form = { name: '', phone: '', wecom: '', address: '', source: '', remark: '' };

export default function Users({ me }: { me: Salesperson }) {
  const toast = useToast();
  const { ask, element } = useConfirm();
  const [form, setForm] = useState<Form>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const LIMIT = 10;
  const lvl = (me.level ?? 0) as Level;
  const canRegister = lvl >= 1;
  const canManage = lvl >= 2;
  const canEditSource = lvl >= 3; // L3+ 可编辑来源

  // 渠道相关
  const [channels, setChannels] = useState<Channel[]>([]);
  const [mappedChannels, setMappedChannels] = useState<Channel[]>([]);
  const [defaultSource, setDefaultSource] = useState<string | null>(null);

  useEffect(() => {
    // 加载渠道列表
    apiClient.channels().then(setChannels).catch(e => toast(e.message, true));

    // L3+ 加载业务员映射的渠道
    if (canEditSource) {
      apiClient.salespersonChannels(me.id).then(setMappedChannels).catch(e => toast(e.message, true));
    }
  }, []);

  const sourceDisplay = (u: User) => {
    return u.source || '官网';
  };

  const load = useCallback(async (pageNo: number, keyword: string) => {
    const r = await apiClient.users({ limit: LIMIT, offset: pageNo * LIMIT, q: keyword });
    setList(r.items); setTotal(r.total);
  }, []);

  useEffect(() => {
    load(page, q).catch(e => toast(e.message, true));
  }, [page, q]);

  const submit = async () => {
    setBusy(true);
    const body = {
      name: form.name, phone: form.phone,
      wecom: form.wecom || undefined, address: form.address || undefined,
      source: form.source || undefined, remark: form.remark || undefined,
    };
    try {
      if (editing !== null) {
        await apiClient.updateUser(editing, body);
        toast(`已更新用户「${form.name}」`);
      } else {
        // 根据 L3+ 业务员级别设置默认来源
        if (canEditSource) {
          // L3+ 可选择来源
          body.source = form.source || undefined;
        } else {
          // L2- 只读，使用业务员映射的默认渠道
          if (form.source) {
            body.source = form.source;
          } else if (mappedChannels.length > 0) {
            body.source = mappedChannels[0].name; // 使用第一个映射的渠道
          } else {
            body.source = '官网'; // 默认渠道
          }
        }
        await apiClient.createUser(body);
        toast(`已登记用户「${form.name}」`);
      }
      setForm(empty); setEditing(null); setPage(0); await load(0, q);
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  const startEdit = (u: User) => {
    setEditing(u.id);
    setForm({
      name: u.name, phone: u.phone,
      wecom: u.wecom ?? '', address: u.address ?? '',
      source: u.source ?? '', remark: u.remark ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = (u: User) => ask({
    title: `删除用户「${u.name}」?`,
    body: `手机号 ${u.phone}。删除后不可恢复,已有订单仍会保留用户姓名快照。`,
    danger: true, confirmLabel: '删除',
    action: async () => {
      try {
        await apiClient.deleteUser(u.id);
        toast('用户已删除');
        await load(page, q);
      } catch (e) { toast((e as Error).message, true); }
    },
  });

  // ---- L2+:改派客户归属(L0/L1 业务员)----
  const [spList, setSpList] = useState<SalespersonExtended[]>([]);
  useEffect(() => {
    if (!canManage) return;
    apiClient.salespeople()
      .then(rows => setSpList(rows.filter(s => (s.level ?? 0) <= 1)))
      .catch(e => toast(e.message, true));
  }, [canManage]);

  const reassign = (u: User, targetId: string) => {
    const target = targetId ? Number(targetId) : null;
    apiClient.updateUser(u.id, { ownerId: target })
      .then(() => {
        const name = target ? spList.find(s => s.id === target)?.name : null;
        toast(target ? `已将「${u.name}」改派给 ${name}` : `已将「${u.name}」归属重置为官网(待改派)`);
        load(page, q);
      })
      .catch((e: Error) => toast(e.message, true));
  };

  const openOrder = (u: User) => {
    sessionStorage.setItem('lioncare.order.uid', String(u.id));
    location.hash = '#/orders';
  };

  const ownerLabel = (u: User) => {
    if (u.owner_id === null) return '官网(待改派)';
    return u.owner_name || `#${u.owner_id}`;
  };

  return (
    <>
      {element}
      {canRegister ? (
        <div className="card">
          <h2>{editing !== null ? '编辑用户' : '登记新用户'}
            {editing !== null && <button className="btn ghost small" style={{ marginLeft: 'auto' }} onClick={() => { setEditing(null); setForm(empty); }}>取消编辑</button>}
          </h2>
          <div className="grid-2">
            <div className="field"><label>姓名 <b>*</b></label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="用户姓名" /></div>
            <div className="field"><label>电话 <b>*</b></label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="手机号" inputMode="tel" /></div>
            <div className="field"><label>企微号</label>
              <input value={form.wecom} onChange={e => setForm({ ...form, wecom: e.target.value })} placeholder="企业微信账号(可选)" /></div>
            {canEditSource ? (
              <div className="field"><label>来源</label>
                <Select ariaLabel="来源"
                        value={form.source}
                        options={[{ value: '', label: '未指定' }, ...SOURCE_OPTIONS.map(s => ({ value: s, label: s }))]}
                        onChange={v => setForm({ ...form, source: v })} />
              </div>
            ) : (
              <div className="field">
                <label>来源</label>
                <input value={form.source || (mappedChannels.length > 0 ? mappedChannels[0].name : '官网')}
                       disabled style={{ color: 'var(--text-2)', background: 'var(--bg-3)' }} />
                {mappedChannels.length > 0 && <div className="hint">默认来源: {mappedChannels[0].name}</div>}
              </div>
            )}
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>地址</label>
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="居住城市 / 区域" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>备注</label>
              <textarea rows={2} value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} placeholder="健康状况、需求等(可选)" /></div>
          </div>
          <button className="btn" onClick={submit} disabled={busy}>{editing !== null ? '保存修改' : '登记用户'}</button>
        </div>
      ) : (
        <div className="card">
          <h2>登记新用户<span className="sub">需要 L1 及以上权限</span></h2>
          <p style={{ color: 'var(--text-2)', fontSize: 14, margin: 0 }}>
            {LEVEL_META[0]?.tip ?? 'L0 仅可见名下客户与订单'}
          </p>
        </div>
      )}

      <div className="card">
        <h2>用户列表<span className="sub">共 {total} 位 · L{lvl}</span></h2>
        <div className="toolbar">
          <input type="search" placeholder="搜索姓名 / 电话…" value={q}
            onChange={e => { setQ(e.target.value); setPage(0); }} />
        </div>
        <div className="list">
          {list.length === 0 && <div style={{ color: 'var(--text-2)' }}>暂无数据</div>}
          {list.map(u => (
            <div key={u.id} className="row-item">
              <div className="grow">
                <span className="name">{u.name}</span>
                <span className="muted"> {u.phone}</span>
                <span className="chip">{sourceDisplay(u)}</span>
                <span className="chip chip-owner" style={{ marginLeft: 8 }}>
                  {canManage ? `归属:${ownerLabel(u)}` : '名下客户'}
                </span>
                {u.address && <div className="muted">{u.address}</div>}
              </div>
              {canManage && (
                <Select className="sel-owner" ariaLabel={`改派用户 ${u.name} 归属`}
                        style={{ minWidth: 120 }}
                        value={u.owner_id ? String(u.owner_id) : ''}
                        options={[
                          { value: '', label: '官网(待改派)' },
                          ...spList.map(s => ({ value: String(s.id), label: `${s.name}(L${s.level})` })),
                        ]}
                        onChange={v => reassign(u, v)}
                        placeholder="改派…" />
              )}
              <button className="btn small gold" onClick={() => openOrder(u)}>开单</button>
              {canManage && <button className="btn small ghost" onClick={() => startEdit(u)}>编辑</button>}
              {canManage && <button className="btn small danger" onClick={() => remove(u)}>删除</button>}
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