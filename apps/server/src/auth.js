// HMAC-SHA256 自签发 token(payload: sid=业务员 id, iat, exp)
import { createHmac, timingSafeEqual } from 'node:crypto';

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
