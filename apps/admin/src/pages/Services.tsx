import { useCallback, useEffect, useState } from 'react';
import { apiClient, Level, Salesperson, Service, LEVEL_META } from '../lib';
import { useToast } from '../App';
import Select from '../components/Select';
import { useConfirm } from '../components/Confirm';

type Form = { name: string; description: string; price: string; unit: string };
const empty: Form = { name: '', description: '', price: '', unit: '元' };
const UNITS = ['元', '元/年', '元/月', '元/次'];

export default function Services({ me }: { me: Salesperson }) {
  const toast = useToast();
  const { ask, element } = useConfirm();
  const [list, setList] = useState<Service[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const lvl = (me.level ?? 0) as Level;
  const canWrite = lvl >= 3;

  const load = useCallback(() => {
    apiClient.services().then(setList).catch(e => toast(e.message, true));
  }, []);
  useEffect(() => { load(); }, [load]);

  const startEdit = (s: Service) => {
    setEditing(s.id);
    setForm({ name: s.name, description: s.description ?? '', price: String(s.price), unit: s.unit });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async () => {
    if (!form.name.trim() || form.price === '' || !isFinite(Number(form.price))) {
      toast('请填写服务名称与有效价格', true); return;
    }
    setBusy(true);
    const body = {
      name: form.name.trim(), description: form.description || undefined,
      price: Number(form.price), unit: form.unit,
    };
    try {
      if (editing !== null) {
        await apiClient.updateService(editing, body);
        toast(`「${body.name}」已更新`);
      } else {
        await apiClient.createService(body);
        toast(`「${body.name}」已新增`);
      }
      setEditing(null); setForm(empty); load();
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  const toggle = (s: Service) => {
    doUpdate(s, { active: s.active ? 0 : 1 }, s.active ? `「${s.name}」已停用` : `「${s.name}」已启用`);
  };

  const doUpdate = (s: Service, body: { active: 0 | 1 }, okMsg: string) => {
    apiClient.updateService(s.id, body)
      .then(() => { toast(okMsg); load(); })
      .catch((e: Error) => toast(e.message, true));
  };

  const remove = (s: Service) => ask({
    title: `删除服务项「${s.name}」?`,
    body: '若已有订单引用该项目,将无法删除(提示 409),需先改为停用。',
    danger: true, confirmLabel: '删除',
    action: () => {
      apiClient.deleteService(s.id)
        .then(() => { toast('服务项已删除'); load(); })
        .catch((e: Error) => toast(e.message, true));
    },
  });

  return (
    <>
      {element}
      {canWrite ? (
        <div className="card">
          <h2>{editing !== null ? '编辑服务项' : '新增服务项'}
            {editing !== null && <button className="btn ghost small" style={{ marginLeft: 'auto' }} onClick={() => { setEditing(null); setForm(empty); }}>取消编辑</button>}
          </h2>
          <div className="row">
            <div className="field"><label>名称 <b>*</b></label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="服务名称" /></div>
            <div className="field" style={{ maxWidth: 160 }}><label>价格(数字)</label>
              <input inputMode="decimal" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0" /></div>
            <div className="field" style={{ maxWidth: 140 }}><label>计价单位</label>
              <Select ariaLabel="计价单位"
                      value={form.unit}
                      options={UNITS.map(u => ({ value: u, label: u }))}
                      onChange={v => setForm({ ...form, unit: v })} />
            </div>
            <div className="field" style={{ flex: 2 }}><label>说明</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="服务描述(可选)" /></div>
            <button className="btn" onClick={submit} disabled={busy}>{editing !== null ? '保存' : '新增'}</button>
          </div>
        </div>
      ) : (
        <div className="card">
          <h2>服务管理<span className="sub">仅 L3 可操作</span></h2>
          <p style={{ color: 'var(--text-2)', fontSize: 14, margin: 0 }}>
            {LEVEL_META[lvl]?.tip ?? '当前权限级别不够,请联系 L3 管理员。'}
          </p>
        </div>
      )}

      <div className="card">
        <h2>服务项列表<span className="sub">共 {list.length} 项</span></h2>
        <div className="list">
          <div className="table-scroll">
            {list.length === 0 && <div style={{ color: 'var(--text-2)', padding: '20px', textAlign: 'center' }}>暂无服务项</div>}
            {list.map(s => (
              <div key={s.id} className="row-item">
                <div className="grow">
                  <span className="name">{s.name}</span>
                  {s.active ? null : <span className="chip" style={{ marginLeft: 8 }}>已停用</span>}
                  {s.description && <div className="muted">{s.description}</div>}
                </div>
                <b style={{ color: 'var(--green-700)' }}>{s.price} <span style={{ fontWeight: 400 }}>{s.unit}</span></b>
                {canWrite && (
                  <>
                    <button className={`btn small ${s.active ? 'ghost' : 'gold'}`} onClick={() => toggle(s)}>
                      {s.active ? '停用' : '启用'}</button>
                    <button className="btn small ghost" onClick={() => startEdit(s)}>编辑</button>
                    <button className="btn small danger" onClick={() => remove(s)}>删除</button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
