// HMAC-SHA256 自签发 token(payload: sid=业务员 id, iat, exp)+ 口令散列工具
import { createHmac, timingSafeEqual, pbkdf2Sync, randomBytes } from 'node:crypto';

/* ---------------- token ---------------- */

export function issueToken(salespersonId, secret, ttlDays = 7) {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + ttlDays * 86400;
  const payload = Buffer.from(JSON.stringify({ sid: salespersonId, iat, exp })).toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

// 校验通过返回 { sid },否则 null(含过期、签名不符、格式错误)
export function verifyToken(token, secret) {
  if (!token || typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expect = createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(expect);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let data;
  try { data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); } catch { return null; }
  if (typeof data.sid !== 'number' || typeof data.exp !== 'number') return null;
  if (data.exp < Math.floor(Date.now() / 1000)) return null;
  return { sid: data.sid };
}

/* ---------------- 口令散列(PBKDF2-SHA256) ---------------- */
// 存储格式:pbkdf2$<iterations>$<saltBase64>$<hashBase64>
// 旧库/旧版本写入的明文口令仍可校验,并在登录成功后自动升级为散列。

const HASH_PREFIX = 'pbkdf2';
const PBKDF2_ITER = 210000;
const KEY_LEN = 32;
const DIGEST = 'sha256';

export function isHashed(value) {
  return typeof value === 'string' && value.startsWith(`${HASH_PREFIX}$`);
}

export function hashPassword(plain) {
  const salt = randomBytes(16);
  const dk = pbkdf2Sync(String(plain), salt, PBKDF2_ITER, KEY_LEN, DIGEST);
  return `${HASH_PREFIX}$${PBKDF2_ITER}$${salt.toString('base64')}$${dk.toString('base64')}`;
}

// 定长比较,避免长度/内容时间侧信道
export function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(String(b ?? ''));
  if (x.length !== y.length) {
    // 长度不同也做一次比较,保持耗时大致稳定
    timingSafeEqual(x.length ? x : Buffer.alloc(1), x.length ? x : Buffer.alloc(1));
    return false;
  }
  if (x.length === 0) return false;
  return timingSafeEqual(x, y);
}

export function verifyPassword(input, stored) {
  if (!stored) return false;
  if (!isHashed(stored)) return safeEqual(input, stored); // 旧库明文(登录成功后由调用方升级)
  const parts = String(stored).split('$');
  if (parts.length !== 4) return false;
  const iter = Number(parts[1]);
  if (!Number.isInteger(iter) || iter <= 0) return false;
  const salt = Buffer.from(parts[2], 'base64');
  const expect = Buffer.from(parts[3], 'base64');
  if (!expect.length) return false;
  const dk = pbkdf2Sync(String(input ?? ''), salt, iter, expect.length, DIGEST);
  return dk.length === expect.length && timingSafeEqual(dk, expect);
}

// 口令强度最低要求(新设/重置口令)
export const PASSWORD_MIN_LEN = 8;

export function passwordProblem(pw) {
  const s = String(pw ?? '');
  if (s.length < PASSWORD_MIN_LEN) return `密码至少 ${PASSWORD_MIN_LEN} 位`;
  if (s.length > 128) return '密码过长';
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return '密码需同时包含字母与数字';
  return null;
}

// 随机初始口令:去掉易混淆字符,12 位,含大小写与数字
export function randomPassword(len = 12) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

// 供未知账号的登录尝试使用,保持与真实校验相近的耗时(防账号枚举)
export const DUMMY_HASH = hashPassword('lioncare-dummy-password-20167');
