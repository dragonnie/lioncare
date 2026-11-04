// LionCare 业务系统 · 类型与 API 客户端(契约 docs/apps-architecture.md §4)

export type Salesperson = { id: number; name: string; phone: string | null; wecomQr: string | null };
export type User = {
  id: number; name: string; phone: string; wecom: string | null;
  address: string | null; source: string | null; remark: string | null;
  created_by: number; created_by_name?: string | null;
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

// 统一 fetch:相对路径 /api(生产同源托管;dev 走 vite proxy)
export async function api<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (method !== 'GET' && body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  if (res.status === 401) {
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
  login: (salespersonId: number) => api<{ token: string; salesperson: Salesperson }>('/api/auth/login', 'POST', { salespersonId }),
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
  updateUser: (id: number, b: Partial<User>) => api<User>(`/api/users/${id}`, 'PUT', b),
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
  updateOrder: (id: number, b: { status?: OrderStatus; note?: string }) =>
    api<Order>(`/api/orders/${id}`, 'PUT', b),

  qrImageUrl: (spId: number, ts?: number) => `/uploads/qr_${spId}.png${ts ? `?v=${ts}` : ''}`,
  uploadQr: (spId: number, data: string) => api<{ ok: boolean }>(`/api/salespeople/${spId}/wecom-qr`, 'PUT', { data }),
};

export const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: '待服务', cls: 'st-new' },
  in_service: { label: '服务中', cls: 'st-in' },
  completed: { label: '已完成', cls: 'st-done' },
  cancelled: { label: '已取消', cls: 'st-cancel' },
};

export const SOURCE_OPTIONS = ['转介绍', '企微好友', '线下活动', '其他'];
