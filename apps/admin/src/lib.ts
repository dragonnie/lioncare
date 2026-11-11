// LionCare 业务系统 · 类型与 API 客户端(契约 docs/apps-architecture.md §4)

// 权限分级:L0 开单 < L1 登记 < L2 数据管理 < L3 全权管理 < L4 系统管理员(服务端强制,前端做导航/操作显隐)
export type Level = 0 | 1 | 2 | 3 | 4;
export const LEVEL_META: Record<Level, { label: string; tip: string }> = {
  0: { label: 'L0 开单', tip: '仅为名下客户开单 / 取消订单' },
  1: { label: 'L1 登记', tip: 'L0 + 注册用户(注册即绑定本人名下)' },
  2: { label: 'L2 管理', tip: 'L1 + 用户/订单数据管理(改派仅到 L0/L1)' },
  3: { label: 'L3 管理', tip: 'L2 + 业务员管理(创建/停用/指派 L0–L2)' },
  4: { label: 'L4 系统', tip: 'L3 + 系统管理员(可管理 L3 业务员,最高权限)' },
};

export type Salesperson = {
  id: number; name: string; phone: string | null; wecom_qr: string | null;
  level: Level;
};
export type SalespersonExtended = {
  id: number; name: string; phone: string | null; active: number; level: Level;
};
export type Team = {
  id: number; name: string; description: string | null; active: number;
};
export type Channel = {
  id: number; name: string; description: string | null; active: number;
};
export type User = {
  id: number; name: string; phone: string; wecom: string | null;
  address: string | null; source: string | null; remark: string | null;
  created_by: number | null; created_by_name?: string | null;
  owner_id: number | null; owner_name?: string | null;
  created_at: string; updated_at: string;
};
export type Service = {
  id: number; name: string; description: string | null;
  price: number; unit: string; active: number;
};
export type OrderStatus = 'new' | 'in_service' | 'completed' | 'cancelled';
export type Order = {
  id: number; order_no: string; user_id: number; service_id: number;
  amount: number; status: OrderStatus; note: string | null;
  user_name?: string | null; user_phone?: string | null;
  service_name?: string | null; service_unit?: string | null;
  created_at: string; updated_at: string;
};
export type Page<T> = { items: T[]; total: number; limit: number; offset: number };

const TOKEN_KEY = 'lioncare.token';
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (t: string) => sessionStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

// 默认密码规则(与 apps/server/src/pwdefault.js 镜像,字表需保持一致):
// 姓名拼音首字母 + <REDACTED_SUFFIX>,首个字母大写(李明 → <REDACTED_PASSWORD>)
const PINYIN_INITIAL: Record<string, string> = {
  李: 'L', 王: 'W', 张: 'Z', 刘: 'L', 陈: 'C', 杨: 'Y', 黄: 'H', 周: 'Z', 吴: 'W', 徐: 'X',
  孙: 'S', 马: 'M', 朱: 'Z', 胡: 'H', 郭: 'G', 何: 'H', 林: 'L', 罗: 'L', 郑: 'Z', 宋: 'S',
  唐: 'T', 冯: 'F', 董: 'D', 萧: 'X', 程: 'C', 曹: 'C', 袁: 'Y', 邓: 'D', 许: 'X', 傅: 'F',
  沈: 'S', 曾: 'Z', 彭: 'P', 吕: 'L', 苏: 'S', 卢: 'L', 蒋: 'J', 蔡: 'C', 贾: 'J', 丁: 'D',
  魏: 'W', 薛: 'X', 叶: 'Y', 阎: 'Y', 潘: 'P', 戴: 'D', 夏: 'X', 钟: 'Z', 汪: 'W', 范: 'F',
  明: 'M', 芳: 'F', 强: 'Q', 伟: 'W', 娜: 'N', 秀: 'X', 丽: 'L', 敏: 'M', 静: 'J', 磊: 'L',
  洋: 'Y', 勇: 'Y', 军: 'J', 杰: 'J', 涛: 'T', 超: 'C', 刚: 'G', 平: 'P', 辉: 'H', 浩: 'H',
  成: 'C', 博: 'B', 文: 'W', 慧: 'H', 琳: 'L', 婷: 'T', 雪: 'X', 梅: 'M', 凤: 'F', 云: 'Y',
  霞: 'X', 燕: 'Y', 欣: 'X', 雨: 'Y', 佳: 'J', 琪: 'Q', 蕾: 'L', 洁: 'J', 晶: 'J', 玉: 'Y',
};
export function defaultPasswordFor(name: string): string {
  const raw = String(name ?? '').trim();
  let initials = '';
  for (const ch of raw) {
    if (PINYIN_INITIAL[ch]) initials += PINYIN_INITIAL[ch];
    else if (/[a-z]/i.test(ch)) initials += ch.toUpperCase();
  }
  const base = (initials || raw.slice(0, 1)).toUpperCase() || 'U';
  return base + '<REDACTED_SUFFIX>';
}

// 统一 fetch:相对路径 /api(生产同源托管;dev 走 vite proxy)
export async function api<T = unknown>(
  path: string, method = 'GET', body?: unknown,
  opts: { keep401?: boolean } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (method !== 'GET' && body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  if (res.status === 401 && !opts.keep401) {
    clearToken();
    if (location.hash !== '#/login') location.hash = '#/login';
    throw new ApiError('unauthorized', '登录已失效,请重新登录', 401);
  }
  if (!res.ok) {
    let err: { error?: string; message?: string } = {};
    try { err = await res.json(); } catch { /* 非 JSON */ }
    throw new ApiError(err.error ?? 'http_error', err.message ?? `请求失败(${res.status})`, res.status);
  }
  const ct = res.headers.get('content-type') ?? '';
  return ct.includes('application/json') ? (res.status === 204 ? ({} as T) : res.json() as Promise<T>) : (res as unknown as T);
}

export const apiClient = {
  health: () => api<{ ok: boolean }>('/api/health'),
  salespeopleList: () => api<Pick<Salesperson, 'id' | 'name' | 'phone'>[]>('/api/auth/salespeople'),
  login: (salespersonId: number, password: string) =>
    api<{ token: string; salesperson: Salesperson }>('/api/auth/login', 'POST', { salespersonId, password }, { keep401: true }),
  wecomLogin: () => api<unknown>('/api/auth/wecom/login', 'POST'),
  me: () => api<Salesperson>('/api/auth/me'),

  users: (params: { limit?: number; offset?: number; q?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.offset) qs.set('offset', String(params.offset));
    if (params.q) qs.set('q', params.q);
    const s = qs.toString();
    return api<Page<User>>(`/api/users${s ? `?${s}` : ''}`);
  },
  user: (id: number) => api<User & { orders: Order[] }>(`/api/users/${id}`),
  createUser: (b: Partial<User>) => api<User>('/api/users', 'POST', b),
  // L2+:编辑用户 + 改派归属(ownerId 仅 L0/L1 级业务员)
  updateUser: (id: number, b: Partial<User> & { ownerId?: number | null }) => api<User>(`/api/users/${id}`, 'PUT', b),
  deleteUser: (id: number) => api<{ ok: boolean }>(`/api/users/${id}`, 'DELETE'),

  services: () => api<Service[]>('/api/services'),
  createService: (b: Partial<Service>) => api<Service>('/api/services', 'POST', b),
  updateService: (id: number, b: Partial<Service>) => api<Service>(`/api/services/${id}`, 'PUT', b),
  deleteService: (id: number) => api<{ ok: boolean }>(`/api/services/${id}`, 'DELETE'),

  orders: (params: { limit?: number; offset?: number; status?: string; q?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.offset) qs.set('offset', String(params.offset));
    if (params.status) qs.set('status', params.status);
    if (params.q) qs.set('q', params.q);
    const s = qs.toString();
    return api<Page<Order>>(`/api/orders${s ? `?${s}` : ''}`);
  },
  createOrder: (b: { userId: number; serviceId: number; amount?: number; note?: string }) =>
    api<Order>('/api/orders', 'POST', b),
  // L0/L1:仅取消自己范围内订单;L2+:改状态/备注
  cancelOrder: (id: number) => api<Order>(`/api/orders/${id}`, 'PUT', { status: 'cancelled' }),
  updateOrder: (id: number, b: { status?: OrderStatus; note?: string }) =>
    api<Order>(`/api/orders/${id}`, 'PUT', b),

  // ---- 业务员管理(L2 拉改派池 L0/L1;L3 全量 + 增改/停用 L0–L2;L4 全量 + 增改/停用 L0–L3)----
  salespeople: () => api<SalespersonExtended[]>('/api/salespeople'),
  createSalesperson: (b: { name: string; phone: string; level?: Level }) =>
    api<SalespersonExtended & { defaultPassword?: string }>('/api/salespeople', 'POST', b),
  updateSalesperson: (id: number, b: { name?: string; phone?: string | null; active?: boolean; level?: Level }) =>
    api<SalespersonExtended>(`/api/salespeople/${id}`, 'PUT', b),
  resetSalespersonPassword: (id: number) => api<{ defaultPassword: string }>(`/api/salespeople/${id}/password`, 'POST'),

  // ---- 团队管理(L4) ----
  teams: () => api<Team[]>('/api/teams'),
  createTeam: (b: { name: string; description?: string }) => api<Team>('/api/teams', 'POST', b),
  updateTeam: (id: number, b: { name?: string; description?: string; active?: boolean }) =>
    api<Team>(`/api/teams/${id}`, 'PUT', b),
  deleteTeam: (id: number) => api<{ ok: boolean }>(`/api/teams/${id}`, 'DELETE'),

  // ---- 渠道管理(L4) ----
  channels: () => api<Channel[]>('/api/channels'),
  createChannel: (b: { name: string; description?: string }) => api<Channel>('/api/channels', 'POST', b),
  updateChannel: (id: number, b: { name?: string; description?: string; active?: boolean }) =>
    api<Channel>(`/api/channels/${id}`, 'PUT', b),
  deleteChannel: (id: number) => api<{ ok: boolean }>(`/api/channels/${id}`, 'DELETE'),

  // ---- 业务员团队/渠道维护(L4) ----
  salespersonTeams: (id: number) => api<Team[]>(`/api/salespeople/${id}/teams`),
  updateSalespersonTeams: (id: number, b: { teamIds: number[] }) =>
    api<{ ok: boolean }>(`/api/salespeople/${id}/teams`, 'PUT', b),
  salespersonChannels: (id: number) => api<Channel[]>(`/api/salespeople/${id}/channels`),
  updateSalespersonChannels: (id: number, b: { channelIds: number[] }) =>
    api<{ ok: boolean }>(`/api/salespeople/${id}/channels`, 'PUT', b),

  qrImageUrl: (spId: number, ts?: number) => `/uploads/qr_${spId}.png${ts ? `?v=${ts}` : ''}`,
  uploadQr: (spId: number, data: string) => api<{ ok: boolean }>(`/api/salespeople/${spId}/wecom-qr`, 'PUT', { data }),
};

export const STATUS_META: Record<OrderStatus, { label: string; cls: string; hint?: string }> = {
  new: { label: '待服务', cls: 'st-new' },
  in_service: { label: '服务中', cls: 'st-in' },
  completed: { label: '已完成', cls: 'st-done' },
  cancelled: { label: '已取消', cls: 'st-cancel' },
};
export const ORDER_STATUS_HINTS: Record<Level, string> = {
  0: 'L0 仅可取消自己范围内的订单',
  1: 'L1 仅可取消自己范围内的订单',
  2: 'L2 可修改订单状态与备注',
  3: 'L3 可修改订单状态与备注',
  4: 'L4 系统管理员,可修改订单状态与备注',
};

export const SOURCE_OPTIONS = ['转介绍', '企微好友', '线下活动', '其他'];
