import { useCallback, useEffect, useState } from 'react';
import {
  apiClient, defaultPasswordFor, Level, LEVEL_META,
  Salesperson, SalespersonExtended,
} from '../lib';
import { useToast } from '../App';
import Select from '../components/Select';
import { useConfirm } from '../components/Confirm';
import Icon, { IconName } from '../components/Icon';

// 业务员级别选择器:L3 仅可指派 L0–L2(级别上限 = L2)
const LEVEL_OPTS: { value: string; label: string }[] = [
  { value: '0', label: `L0 开单 · ${LEVEL_META[0].tip}` },
  { value: '1', label: `L1 登记 · ${LEVEL_META[1].tip}` },
  { value: '2', label: `L2 管理 · ${LEVEL_META[2].tip}` },
];

export default function Team({ me }: { me: Salesperson }) {
  const toast = useToast();
  const { ask, element } = useConfirm();
  const [list, setList] = useState<SalespersonExtended[]>([]);
  const [busy, setBusy] = useState(false);
  // 新增表单
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [level, setLevel] = useState('1');
  const [lastCreated, setLastCreated] = useState<SalespersonExtended & { defaultPassword?: string } | null>(null);

  const load = useCallback(() => {
    apiClient.salespeople()
      .then(setList)
      .catch(e => toast(e.message, true));
  }, []);

  useEffect(() => { load(); }, [load]);

  // ---- 新增业务员(L3)----
  const submit = async () => {
    if (!name.trim()) { toast('姓名不能为空', true); return; }
    setBusy(true);
    try {
      const created = await apiClient.createSalesperson({
        name: name.trim(),
        phone: phone.trim() || null,
        level: Number(level) as Level,
      });
      setLastCreated(created);
      toast(`业务员「${created.name}」已创建`);
      setName(''); setPhone(''); setLevel('1');
      load();
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  // ---- 编辑 / 停用(L3,不能改自己级别/停用自己;不能改 L3 级业务员)----
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLevel, setEditLevel] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [editBusy, setEditBusy] = useState(false);

  const startEdit = (sp: SalespersonExtended) => {
    setEditingId(sp.id);
    setEditLevel(String(sp.level ?? 0));
    setEditActive(sp.active === 1);
  };
  const cancelEdit = () => { setEditingId(null); setEditLevel(''); setEditActive(true); };

  const saveEdit = async (sp: SalespersonExtended) => {
    setEditBusy(true);
    try {
      await apiClient.updateSalesperson(sp.id, { level: Number(editLevel) as Level, active: editActive });
      toast(`业务员「${sp.name}」已更新`);
      cancelEdit(); load();
    } catch (e) { toast((e as Error).message, true); }
    finally { setEditBusy(false); }
  };

  const toggleActive = (sp: SalespersonExtended) => {
    ask({
      title: sp.active ? `停用业务员「${sp.name}」?` : `启用业务员「${sp.name}」?`,
      body: sp.active
        ? '停用后该业务员将无法登录;其名下客户与订单保留。'
        : '启用后该业务员可正常登录与操作。',
      danger: !!sp.active,
      confirmLabel: sp.active ? '停用' : '启用',
      action: async () => {
        try {
          await apiClient.updateSalesperson(sp.id, { active: !sp.active });
          toast(sp.active ? `业务员「${sp.name}」已停用` : `业务员「${sp.name}」已启用`);
          load();
        } catch (e) { toast((e as Error).message, true); }
      },
    });
  };

  // L3 级(自身或他人)不可再编辑/停用;不可停用自身
  const isSelf = (sp: SalespersonExtended) => sp.id === me.id;
  const editable = (sp: SalespersonExtended) => (sp.level ?? 0) < 3;

  return (
    <>
      {element}
      <div className="card">
        <h2>新增业务员<span className="sub">默认密码 = 姓名拼音首字母 + <REDACTED_SUFFIX></span></h2>
        <div className="row">
          <div className="field"><label>姓名 <b>*</b></label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="业务员姓名" /></div>
          <div className="field"><label>手机号</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="可选" inputMode="tel" /></div>
          <div className="field" style={{ maxWidth: 220 }}><label>权限级别</label>
            <Select ariaLabel="权限级别" value={level}
                    options={LEVEL_OPTS}
                    onChange={setLevel} />
          </div>
          <button className="btn" onClick={submit} disabled={busy || !name.trim()}>新增</button>
        </div>
        {lastCreated?.defaultPassword && (
          <div className="pw-reveal">
            <Icon name="shield" size={14} />
            新业务员「{lastCreated.name}」默认密码:
            <b>{lastCreated.defaultPassword}</b>
            <span className="hint">请妥善保管,首次登录后建议提示本人修改。</span>
          </div>
        )}
      </div>

      <div className="card">
        <h2>业务员列表<span className="sub">共 {list.length} 位 · 仅 L3 可管理</span></h2>
        <div className="list">
          {list.length === 0 && <div style={{ color: 'var(--text-2)' }}>暂无业务员</div>}
          {list.map(sp => (
            <div key={sp.id} className={`row-item${sp.active ? '' : ' row-inactive'}`}>
              <div className="grow">
                <span className="name">{sp.name}</span>
                {isSelf(sp) && <span className="chip chip-self">我</span>}
                {sp.phone && <span className="muted"> {sp.phone}</span>}
                <span className={`lv-badge lv-${sp.level ?? 1}`} title={LEVEL_META[(sp.level ?? 1) as Level]?.tip}>
                  L{sp.level ?? 1}
                </span>
                {sp.active ? null : <span className="chip chip-off">已停用</span>}
                {sp.id === editingId && (
                  <div className="team-edit" role="group" aria-label={`编辑 ${sp.name}`}>
                    <Select className="inline" ariaLabel={`修改 ${sp.name} 级别`} style={{ minWidth: 140 }}
                            value={editLevel}
                            options={LEVEL_OPTS}
                            onChange={setEditLevel} />
                    <button type="button"
                            className={`btn small ${editActive ? 'ghost' : 'gold'}`}
                            onClick={() => setEditActive(v => !v)}>
                      {editActive ? '停用' : '启用'}
                    </button>
                    <button className="btn small" disabled={editBusy}
                            onClick={() => saveEdit(sp)}>保存</button>
                    <button className="btn small ghost" onClick={cancelEdit}>取消</button>
                  </div>
                )}
              </div>
              {editingId === sp.id ? null : (
                <>
                  {editable(sp) && <button className="btn small ghost" onClick={() => startEdit(sp)}>编辑</button>}
                  {editable(sp) && !isSelf(sp) && (
                    <button className="btn small danger" onClick={() => toggleActive(sp)}>
                      {sp.active ? '停用' : '启用'}</button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 12, color: 'var(--text-2)', fontSize: 13 }}>
          L3 级业务员不可在此处编辑或停用;「我」本人不可停用自身,不可修改自身级别。
        </p>
      </div>
    </>
  );
}