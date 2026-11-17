import { useCallback, useEffect, useState } from 'react';
import {
  apiClient, Level, LEVEL_META,
  Salesperson, SalespersonExtended, Channel,
} from '../lib';
import type { Team } from '../lib';
import { useToast } from '../App';
import Select from '../components/Select';
import { useConfirm } from '../components/Confirm';
import Icon, { IconName } from '../components/Icon';

// 业务员级别选项:按调用者级别过滤
//   L3(调用者):可指派 L0–L2
//   L4(调用者):可指派 L0–L3
const LEVEL_OPTS_BY_CALLER: Record<number, { value: string; label: string }[]> = {
  3: [
    { value: '0', label: `L0 开单 · ${LEVEL_META[0].tip}` },
    { value: '1', label: `L1 登记 · ${LEVEL_META[1].tip}` },
    { value: '2', label: `L2 管理 · ${LEVEL_META[2].tip}` },
  ],
  4: [
    { value: '0', label: `L0 开单 · ${LEVEL_META[0].tip}` },
    { value: '1', label: `L1 登记 · ${LEVEL_META[1].tip}` },
    { value: '2', label: `L2 管理 · ${LEVEL_META[2].tip}` },
    { value: '3', label: `L3 管理 · ${LEVEL_META[3].tip}` },
  ],
};

export default function Team({ me }: { me: Salesperson }) {
  const toast = useToast();
  const { ask, element } = useConfirm();
  const myLvl = (me.level ?? 0) as number;
  // 新增时可选级别:调用者 L3 → L0–L2;调用者 L4 → L0–L3
  const levelOpts = LEVEL_OPTS_BY_CALLER[myLvl] ?? LEVEL_OPTS_BY_CALLER[3];
  const [list, setList] = useState<SalespersonExtended[]>([]);
  const [busy, setBusy] = useState(false);

  // 新增表单
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [level, setLevel] = useState('1');
  const [lastCreated, setLastCreated] = useState<SalespersonExtended & { defaultPassword?: string } | null>(null);
  // 最近一次重置密码的结果(随机初始密码,只显示一次)
  const [lastReset, setLastReset] = useState<{ name: string; password: string } | null>(null);

  // 团队管理(L4)
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');
  const [teamBusy, setTeamBusy] = useState(false);

  // 渠道管理(L4)
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelModalOpen, setChannelModalOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');
  const [channelBusy, setChannelBusy] = useState(false);

  // 业务员团队/渠道维护(L4)
  const [salespersonTeamModalOpen, setSalespersonTeamModalOpen] = useState(false);
  const [salespersonChannelModalOpen, setSalespersonChannelModalOpen] = useState(false);
  const [editingSpId, setEditingSpId] = useState<number | null>(null);
  const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([]);
  const [selectedChannelIds, setSelectedChannelIds] = useState<number[]>([]);
  const [spLoading, setSpLoading] = useState(false);
  const [spBusy, setSpBusy] = useState(false);

  const load = useCallback(() => {
    apiClient.salespeople()
      .then(setList)
      .catch(e => toast(e.message, true));
  }, []);

  // 加载团队和渠道
  const loadTeamsAndChannels = useCallback(() => {
    apiClient.teams().then(setTeams).catch(e => toast(e.message, true));
    apiClient.channels().then(setChannels).catch(e => toast(e.message, true));
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadTeamsAndChannels(); }, [loadTeamsAndChannels]);

  // ---- 新增业务员(L3)----
  const submit = async () => {
    if (!name.trim()) { toast('姓名不能为空', true); return; }
    if (!phone.trim()) { toast('手机号不能为空', true); return; }
    setBusy(true);
    try {
      const created = await apiClient.createSalesperson({
        name: name.trim(),
        phone: phone.trim(),
        level: Number(level) as Level,
      });
      setLastCreated(created);
      toast(`业务员「${created.name}」已创建`);
      setName(''); setPhone(''); setLevel('1');
      load();
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  // ---- 编辑 / 停用 / 密码重置(不可改/停自己级别;L4 同级互锁;L3 只能改 L0–L2)----
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLevel, setEditLevel] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [editBusy, setEditBusy] = useState(false);

  // ---- 团队管理(L4) ----
  const openTeamModal = (team?: Team) => {
    setTeamModalOpen(true);
    if (team) {
      setEditingTeam(team);
      setTeamName(team.name);
      setTeamDesc(team.description || '');
    } else {
      setEditingTeam(null);
      setTeamName('');
      setTeamDesc('');
    }
  };

  const saveTeam = async () => {
    if (!teamName.trim()) { toast('团队名称不能为空', true); return; }
    setTeamBusy(true);
    try {
      if (editingTeam) {
        await apiClient.updateTeam(editingTeam.id, { name: teamName.trim(), description: teamDesc.trim() || undefined });
        toast('团队已更新');
      } else {
        await apiClient.createTeam({ name: teamName.trim(), description: teamDesc.trim() || undefined });
        toast('团队已创建');
      }
      setTeamModalOpen(false);
      loadTeamsAndChannels();
    } catch (e) { toast((e as Error).message, true); }
    finally { setTeamBusy(false); }
  };

  const deleteTeam = (team: Team) => {
    ask({
      title: `删除团队「${team.name}」?`,
      body: '删除后该团队下所有业务员的关联关系将失效。',
      danger: true,
      confirmLabel: '删除',
      action: async () => {
        try {
          await apiClient.deleteTeam(team.id);
          toast('团队已删除');
          loadTeamsAndChannels();
        } catch (e) { toast((e as Error).message, true); }
      },
    });
  };

  // ---- 渠道管理(L4) ----
  const openChannelModal = (channel?: Channel) => {
    setChannelModalOpen(true);
    if (channel) {
      setEditingChannel(channel);
      setChannelName(channel.name);
      setChannelDesc(channel.description || '');
    } else {
      setEditingChannel(null);
      setChannelName('');
      setChannelDesc('');
    }
  };

  const saveChannel = async () => {
    if (!channelName.trim()) { toast('渠道名称不能为空', true); return; }
    setChannelBusy(true);
    try {
      if (editingChannel) {
        await apiClient.updateChannel(editingChannel.id, { name: channelName.trim(), description: channelDesc.trim() || undefined });
        toast('渠道已更新');
      } else {
        await apiClient.createChannel({ name: channelName.trim(), description: channelDesc.trim() || undefined });
        toast('渠道已创建');
      }
      setChannelModalOpen(false);
      loadTeamsAndChannels();
    } catch (e) { toast((e as Error).message, true); }
    finally { setChannelBusy(false); }
  };

  const deleteChannel = (channel: Channel) => {
    ask({
      title: `删除渠道「${channel.name}」?`,
      body: '删除后该渠道下所有业务员的关联关系将失效。',
      danger: true,
      confirmLabel: '删除',
      action: async () => {
        try {
          await apiClient.deleteChannel(channel.id);
          toast('渠道已删除');
          loadTeamsAndChannels();
        } catch (e) { toast((e as Error).message, true); }
      },
    });
  };

  // ---- 业务员团队/渠道维护(L4,多对多:打开时回填已有映射) ----
  const openSalespersonTeamModal = (spId: number) => {
    setEditingSpId(spId);
    setSelectedTeamIds([]);
    setSalespersonTeamModalOpen(true);
    setSpLoading(true);
    apiClient.salespersonTeams(spId)
      .then(rows => setSelectedTeamIds(rows.map(t => t.id)))
      .catch(e => toast(e.message, true))
      .finally(() => setSpLoading(false));
  };

  const saveSalespersonTeams = async () => {
    setSpBusy(true);
    try {
      await apiClient.updateSalespersonTeams(editingSpId!, { teamIds: selectedTeamIds });
      toast('业务员团队已更新');
      setSalespersonTeamModalOpen(false);
      loadTeamsAndChannels();
    } catch (e) { toast((e as Error).message, true); }
    finally { setSpBusy(false); }
  };

  const openSalespersonChannelModal = (spId: number) => {
    setEditingSpId(spId);
    setSelectedChannelIds([]);
    setSalespersonChannelModalOpen(true);
    setSpLoading(true);
    apiClient.salespersonChannels(spId)
      .then(rows => setSelectedChannelIds(rows.map(c => c.id)))
      .catch(e => toast(e.message, true))
      .finally(() => setSpLoading(false));
  };

  const saveSalespersonChannels = async () => {
    setSpBusy(true);
    try {
      await apiClient.updateSalespersonChannels(editingSpId!, { channelIds: selectedChannelIds });
      toast('业务员渠道已更新');
      setSalespersonChannelModalOpen(false);
      loadTeamsAndChannels();
    } catch (e) { toast((e as Error).message, true); }
    finally { setSpBusy(false); }
  };

  const startEdit = (sp: SalespersonExtended) => {
    setEditingId(sp.id);
    setEditName(sp.name);
    setEditPhone(sp.phone || '');
    setEditLevel(String(sp.level ?? 0));
    setEditActive(sp.active === 1);
  };
  const cancelEdit = () => { setEditingId(null); setEditName(''); setEditPhone(''); setEditLevel(''); setEditActive(true); };

  // 编辑时可选级别:目标业务员级别不能高于调用者级别;L4 同级互锁
  const editLevelOpts = (sp: SalespersonExtended) => {
    const targetMax = myLvl >= 4 ? 3 : 2; // L4 可授到 L3,L3 可授到 L2
    const opts = LEVEL_OPTS_BY_CALLER[myLvl] ?? LEVEL_OPTS_BY_CALLER[3];
    return opts.filter(o => Number(o.value) <= targetMax);
  };

  const saveEdit = async (sp: SalespersonExtended) => {
    setEditBusy(true);
    try {
      await apiClient.updateSalesperson(sp.id, {
        name: editName.trim(),
        phone: editName.trim() ? editPhone.trim() : null,
        level: Number(editLevel) as Level,
        active: editActive,
      });
      toast(`业务员「${editName}」已更新`);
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

  const resetPassword = (sp: SalespersonExtended) => {
    ask({
      title: `重置「${sp.name}」的密码?`,
      body: '将生成新的随机密码，仅在重置成功后显示一次，请立即转交该业务员。',
      confirmLabel: '重置密码',
      action: async () => {
        try {
          const r = await apiClient.resetSalespersonPassword(sp.id);
          setLastReset({ name: sp.name, password: r.defaultPassword });
          toast(`业务员「${sp.name}」密码已重置`);
        } catch (e) { toast((e as Error).message, true); }
      },
    });
  };

  // L4 级(自身或同级 L4)不可编辑/停用;L3 级(自身不可改/停,同级 L3 由服务端拦截);L4 调用者只管 L0–L3
  const isSelf = (sp: SalespersonExtended) => sp.id === me.id;
  // L4 调用者:L0–L3 可编辑(不含 L4 同级);L3 调用者:L0–L2 可编辑
  const editable = (sp: SalespersonExtended) => {
    const spLvl = sp.level ?? 0;
    if (myLvl >= 4) return spLvl < 4; // L4 可编辑 L0–L3,不可编辑 L4
    if (myLvl === 3) return spLvl < 3; // L3 可编辑 L0–L2,不可编辑 L3/L4
    return spLvl < myLvl; // L2 及以下不应看到团队页,兜底
  };

  const toggleTeam = (id: number) =>
    setSelectedTeamIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));
  const toggleChannel = (id: number) =>
    setSelectedChannelIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));

  return (
    <>
      {element}
      <div className="card">
        <h2>新增业务员<span className="sub">初始密码随机生成 · 仅显示一次</span></h2>
        <div className="row">
          <div className="field"><label>姓名 <b>*</b></label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="业务员姓名" /></div>
          <div className="field"><label>手机号 <b>*</b></label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="业务员手机号" inputMode="tel" /></div>
          <div className="field" style={{ maxWidth: 220 }}><label>权限级别</label>
            <Select ariaLabel="权限级别" value={level}
                    options={levelOpts}
                    onChange={setLevel} />
          </div>
          <button className="btn" onClick={submit} disabled={busy || !name.trim()}>新增</button>
        </div>
        {lastCreated?.defaultPassword && (
          <div className="pw-reveal">
            <Icon name="shield" size={14} />
            新业务员「{lastCreated.name}」的初始密码:
            <b>{lastCreated.defaultPassword}</b>
            <span className="hint">请妥善保管,首次登录后建议提示本人修改。</span>
          </div>
        )}
        {lastReset && (
          <div className="pw-reveal">
            <Icon name="shield" size={14} />
            业务员「{lastReset.name}」的新密码:
            <b>{lastReset.password}</b>
            <span className="hint">仅显示这一次,请立即保存并转交本人。</span>
          </div>
        )}
      </div>

      <div className="card">
        <h2>业务员列表<span className="sub">共 {list.length} 位 · L{myLvl} 可管理</span></h2>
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
                    <div className="row" style={{ gap: 8, marginBottom: 8 }}>
                      <div className="field"><label>姓名</label>
                        <input value={editName} onChange={e => setEditName(e.target.value)} placeholder={sp.name} /></div>
                      <div className="field"><label>手机号</label>
                        <input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder={sp.phone || ''} inputMode="tel" /></div>
                    </div>
                    <div className="row" style={{ gap: 8, marginBottom: 8 }}>
                      <div className="field" style={{ maxWidth: 140 }}><label>级别</label>
                        <Select ariaLabel="修改级别" value={editLevel}
                                options={editLevelOpts(sp)}
                                onChange={setEditLevel} />
                      </div>
                      <button type="button"
                              className={`btn small ${editActive ? 'ghost' : 'gold'}`}
                              onClick={() => setEditActive(v => !v)}>
                        {editActive ? '停用' : '启用'}
                      </button>
                      <button className="btn small" disabled={editBusy}
                              onClick={() => saveEdit(sp)}>保存</button>
                      <button className="btn small ghost" onClick={cancelEdit}>取消</button>
                    </div>
                    <button type="button" className="btn small" onClick={() => resetPassword(sp)}>
                      <Icon name="shield" size={14} /> 重置密码
                    </button>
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
          L{myLvl} 调用者:{myLvl >= 4 ? '可管理 L0–L3(L4 同级互锁,不可在此修改其他 L4);不可停用自身。' :
                                     '可管理 L0–L2(不可修改/停用 L3+);「我」本人不可停用自身,不可修改自身级别。'}
        </p>
      </div>

      {/* 团队管理(L4) */}
      {myLvl >= 4 && (
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2>团队管理<span className="sub">L4 系统管理员</span></h2>
            <button className="btn" onClick={() => openTeamModal()}>
              <Icon name="plus" size={14} /> 新增团队
            </button>
          </div>
          <div className="list">
            {teams.length === 0 && <div style={{ color: 'var(--text-2)' }}>暂无团队</div>}
            {teams.map(team => (
              <div key={team.id} className={`row-item${team.active ? '' : ' row-inactive'}`}>
                <div className="grow">
                  <span className="name">{team.name}</span>
                  {team.description && <span className="muted"> · {team.description}</span>}
                  {team.active ? null : <span className="chip chip-off">已停用</span>}
                </div>
                <div className="actions">
                  <button className="btn small ghost" onClick={() => openTeamModal(team)}>编辑</button>
                  <button className="btn small danger" onClick={() => deleteTeam(team)}>删除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 渠道管理(L4) */}
      {myLvl >= 4 && (
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2>渠道管理<span className="sub">L4 系统管理员</span></h2>
            <button className="btn" onClick={() => openChannelModal()}>
              <Icon name="plus" size={14} /> 新增渠道
            </button>
          </div>
          <div className="list">
            {channels.length === 0 && <div style={{ color: 'var(--text-2)' }}>暂无渠道</div>}
            {channels.map(channel => (
              <div key={channel.id} className={`row-item${channel.active ? '' : ' row-inactive'}`}>
                <div className="grow">
                  <span className="name">{channel.name}</span>
                  {channel.description && <span className="muted"> · {channel.description}</span>}
                  {channel.active ? null : <span className="chip chip-off">已停用</span>}
                </div>
                <div className="actions">
                  <button className="btn small ghost" onClick={() => openChannelModal(channel)}>编辑</button>
                  <button className="btn small danger" onClick={() => deleteChannel(channel)}>删除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 业务员团队/渠道维护(L4) */}
      {myLvl >= 4 && (
        <div className="card">
          <h2>业务员团队/渠道维护<span className="sub">L4 系统管理员</span></h2>
          <div className="list">
            {list.length === 0 && <div style={{ color: 'var(--text-2)' }}>暂无业务员</div>}
            {list.map(sp => (
              <div key={sp.id} className="row-item">
                <div className="grow">
                  <span className="name">{sp.name}</span>
                  <span className={`lv-badge lv-${sp.level ?? 1}`} title={LEVEL_META[(sp.level ?? 1) as Level]?.tip}>
                    L{sp.level ?? 1}
                  </span>
                </div>
                <div className="actions">
                  <button className="btn small" onClick={() => openSalespersonTeamModal(sp.id)}>
                    <Icon name="users" size={14} /> 团队
                  </button>
                  <button className="btn small" onClick={() => openSalespersonChannelModal(sp.id)}>
                    <Icon name="tag" size={14} /> 渠道
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 团队管理模态框 */}
      {teamModalOpen && (
        <div className="modal" style={{ display: 'flex' }}>
          <div className="modal-content" style={{ maxWidth: 500 }}>
            <h3>{editingTeam ? '编辑团队' : '新增团队'}</h3>
            <div className="field"><label>团队名称 <b>*</b></label>
              <input value={teamName} onChange={e => setTeamName(e.target.value)} placeholder="团队名称" /></div>
            <div className="field"><label>描述</label>
              <textarea value={teamDesc} onChange={e => setTeamDesc(e.target.value)} placeholder="团队描述" rows={3} /></div>
            <div className="row" style={{ gap: 8, marginTop: 16 }}>
              <button className="btn" onClick={saveTeam} disabled={teamBusy || !teamName.trim()}>保存</button>
              <button className="btn small" onClick={() => setTeamModalOpen(false)}>取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 渠道管理模态框 */}
      {channelModalOpen && (
        <div className="modal" style={{ display: 'flex' }}>
          <div className="modal-content" style={{ maxWidth: 500 }}>
            <h3>{editingChannel ? '编辑渠道' : '新增渠道'}</h3>
            <div className="field"><label>渠道名称 <b>*</b></label>
              <input value={channelName} onChange={e => setChannelName(e.target.value)} placeholder="渠道名称" /></div>
            <div className="field"><label>描述</label>
              <textarea value={channelDesc} onChange={e => setChannelDesc(e.target.value)} placeholder="渠道描述" rows={3} /></div>
            <div className="row" style={{ gap: 8, marginTop: 16 }}>
              <button className="btn" onClick={saveChannel} disabled={channelBusy || !channelName.trim()}>保存</button>
              <button className="btn small" onClick={() => setChannelModalOpen(false)}>取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 业务员团队维护模态框 */}
      {salespersonTeamModalOpen && (
        <div className="modal" style={{ display: 'flex' }}>
          <div className="modal-content" style={{ maxWidth: 500 }}>
            <h3>业务员团队</h3>
            <div className="field"><label>选择团队<span className="hint">可多选,一个都不选表示不归属任何团队</span></label>
              <div role="group" aria-label="选择团队" style={{ display: 'grid', gap: 8, marginTop: 8, maxHeight: 260, overflow: 'auto' }}>
                {spLoading && <div className="muted">加载中…</div>}
                {!spLoading && teams.filter(t => t.active).length === 0 && <div className="muted">暂无团队</div>}
                {!spLoading && teams.filter(t => t.active).map(t => (
                  <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedTeamIds.includes(t.id)} onChange={() => toggleTeam(t.id)} />
                    <span>{t.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 16 }}>
              <button className="btn" onClick={saveSalespersonTeams} disabled={spBusy}>保存</button>
              <button className="btn small" onClick={() => setSalespersonTeamModalOpen(false)}>取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 业务员渠道维护模态框 */}
      {salespersonChannelModalOpen && (
        <div className="modal" style={{ display: 'flex' }}>
          <div className="modal-content" style={{ maxWidth: 500 }}>
            <h3>业务员渠道</h3>
            <div className="field"><label>选择渠道<span className="hint">可多选,一个都不选表示未分配渠道</span></label>
              <div role="group" aria-label="选择渠道" style={{ display: 'grid', gap: 8, marginTop: 8, maxHeight: 260, overflow: 'auto' }}>
                {spLoading && <div className="muted">加载中…</div>}
                {!spLoading && channels.filter(c => c.active).length === 0 && <div className="muted">暂无渠道</div>}
                {!spLoading && channels.filter(c => c.active).map(c => (
                  <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedChannelIds.includes(c.id)} onChange={() => toggleChannel(c.id)} />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 16 }}>
              <button className="btn" onClick={saveSalespersonChannels} disabled={spBusy}>保存</button>
              <button className="btn small" onClick={() => setSalespersonChannelModalOpen(false)}>取消</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}