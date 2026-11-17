// 公共工具:字段助手、路径解析(相对 server 根目录)
import { fileURLToPath } from 'node:url';
import { join, resolve, normalize } from 'node:path';

// 服务端根目录(apps/server)
export const SERVER_ROOT = fileURLToPath(new URL('..', import.meta.url));

export const dataDir = config => join(SERVER_ROOT, config.paths.dataDir);
export const adminDistDir = config => join(SERVER_ROOT, config.paths.adminDist);
export const siteDistDir = config => join(SERVER_ROOT, config.paths.siteDist);

// 限定 rel 必须落在 root 内,越界返回 null(防目录穿越)
export function pathIn(root, rel) {
  if (!rel) return null;
  const t = resolve(join(root, normalize(String(rel))));
  return t.startsWith(resolve(root) + '/') ? t : null;
}

// 业务系统在官网同域下的唯一挂载前缀:业务系统所有子路径(/api、/uploads、静态资源)都在它下面,
// 官网根路径不再注册任何业务系统路由。
export const APP_BASE = '/app';
export const API_BASE = `${APP_BASE}/api`;

// 业务员对外可见字段(wecom_qr 解析为受鉴权保护的接口地址或外链;phone 为绑定手机号;level 为权限分级 L0–L4)
export function publicSalesperson(sp) {
  let wecomQr = null;
  if (sp.wecom_qr) {
    wecomQr = /^https?:/i.test(sp.wecom_qr)
      ? sp.wecom_qr
      : `${API_BASE}/salespeople/${sp.id}/wecom-qr`;
  }
  return { id: sp.id, name: sp.name, phone: sp.phone ?? null, wecom_qr: wecomQr, level: Number(sp.level ?? 1) };
}

// 权限分级常量(数值大小即权限高低):L0 开单 < L1 登记 < L2 数据管理 < L3 全权管理 < L4 系统管理员
export const LVL = { ORDER: 0, REGISTER: 1, MANAGE: 2, ADMIN: 3, SUPER: 4 };

export const str = v => (v === null || v === undefined ? '' : String(v));
export const nullish = v => (v === null || v === undefined || v === '' ? null : v);

// 解析 clamp(非法值取 def)
export function clamp(v, min, max, def) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, n));
}
