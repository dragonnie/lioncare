// 全部 API 端点(契约见 docs/apps-architecture.md §4)
// ctx = { req, res, query, body, params, db, config, sid, sp }
//   sid:当前登录业务员 id(token 校验);sp:业务员整行(含权限级别 level),由鉴权中间件注入
import { Router, json, httpError } from './router.js';
import { issueToken, hashPassword, verifyPassword, isHashed, randomPassword, DUMMY_HASH } from './auth.js';
import { publicSalesperson, str, nullish, clamp, pathIn, dataDir, adminDistDir, LVL } from './util.js';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const VALID_STATUS = ['new', 'in_service', 'completed', 'cancelled'];

// 登录失败锁定:5 次 / 15 分钟(计数落在业务员表,进程重启后仍生效)
const LOGIN_MAX_FAILS = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;

// 官网询价表单限流:同一 IP 10 分钟最多 5 次(单进程内存计数,够挡住脚本刷单)
const LEAD_WINDOW_MS = 10 * 60 * 1000;
const LEAD_MAX_PER_WINDOW = 5;
const leadHits = new Map();
function leadRateLimited(ip) {
  const key = ip || 'unknown';
  const t = Date.now();
  const hits = (leadHits.get(key) ?? []).filter(x => t - x < LEAD_WINDOW_MS);
  // 超限时只清理过期记录,不写入被拒绝的请求 —— 否则用户每重试一次就把封禁窗口往后推,
  // 正常的「稍后再试」会变成无限期提交失败。
  if (hits.length >= LEAD_MAX_PER_WINDOW) {
    leadHits.set(key, hits);
    return true;
  }
  hits.push(t);
  leadHits.set(key, hits);
  if (leadHits.size > 5000) leadHits.clear();
  return false;
}

// 登录失败按 IP 限流:同一 IP 15 分钟内最多 20 次失败(单进程内存计数,
// 与 leadHits 相同的非延长窗口:超限后只清理过期记录、不把被拒绝的请求计入,
// 避免重试把封禁窗口无限往后推)。作为账号级锁定之外的第二道防线。
const LOGIN_IP_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_IP_MAX_FAILS = 20;
const loginIpFails = new Map();
function pruneLoginIpFails(key, t) {
  const hits = (loginIpFails.get(key) ?? []).filter(x => t - x < LOGIN_IP_WINDOW_MS);
  if (hits.length) loginIpFails.set(key, hits);
  else loginIpFails.delete(key);
  return hits;
}
function loginIpThrottled(ip) {
  const key = ip || 'unknown';
  return pruneLoginIpFails(key, Date.now()).length >= LOGIN_IP_MAX_FAILS;
}
function registerLoginIpFailure(ip) {
  const key = ip || 'unknown';
  const t = Date.now();
  const hits = pruneLoginIpFails(key, t);
  if (hits.length >= LOGIN_IP_MAX_FAILS) return;
  hits.push(t);
  loginIpFails.set(key, hits);
  if (loginIpFails.size > 5000) loginIpFails.clear();
}

// 账号不存在时用同一套散列校验消耗相近时间,避免通过响应耗时枚举账号
function registerFailure(db, sp) {
  const n = Number(sp.failed_attempts ?? 0) + 1;
  if (n >= LOGIN_MAX_FAILS) {
    const until = new Date(Date.now() + LOGIN_LOCK_MS).toISOString();
    db.prepare('UPDATE salespeople SET failed_attempts = 0, locked_until = ? WHERE id = ?').run(until, sp.id);
  } else {
    db.prepare('UPDATE salespeople SET failed_attempts = ? WHERE id = ?').run(n, sp.id);
  }
}

export function buildApiRouter(config) {
  const r = new Router();
  const now = () => new Date().toISOString();

  // ---------------- 权限分级:L0 开单 < L1 登记 < L2 数据管理 < L3 全权管理 ----------------
  const lvl = sp => Number(sp?.level ?? 1);
  const deny = (res, min, what) =>
    httpError(res, 403, 'forbidden', `该操作需要 L${min} 及以上权限${what ? `:${what}` : ''}`);

  // 订单号当日流水:LC-YYYYMMDD-XXXX
  const genOrderNo = db => {
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `LC-${d}-`;
    const row = db.prepare('SELECT order_no FROM orders WHERE order_no LIKE ? ORDER BY order_no DESC LIMIT 1').get(prefix + '%');
    return prefix + String(row ? parseInt(row.order_no.slice(-4), 10) + 1 : 1).padStart(4, '0');
  };
  const lastOrder = (db, id) => db.prepare(
    `SELECT o.*, u.name AS user_name, u.phone AS user_phone, s.name AS service_name, s.unit AS service_unit
     FROM orders o LEFT JOIN users u ON u.id = o.user_id LEFT JOIN services s ON s.id = o.service_id
     WHERE o.id = ?`).get(id);

  // 客户来源与渠道多对多表保持同步(source 存渠道名称;渠道已删除/改名时自动清理)
  const syncUserChannel = (db, userId, source, ts) => {
    db.prepare('DELETE FROM users_channels WHERE user_id = ?').run(userId);
    if (!source) return;
    const ch = db.prepare('SELECT id FROM channels WHERE name = ?').get(source);
    if (ch) db.prepare('INSERT OR IGNORE INTO users_channels (user_id, channel_id, created_at) VALUES (?,?,?)').run(userId, ch.id, ts);
  };

  // 业务员映射渠道(用于登记客户时自动带出来源),按渠道 id 稳定排序
  const mappedChannelNames = (db, salespersonId) => db.prepare(
    'SELECT c.name FROM channels c JOIN salespeople_channels sc ON c.id = sc.channel_id WHERE sc.salesperson_id = ? AND c.active = 1 ORDER BY c.id'
  ).all(salespersonId).map(r => r.name);

  // ---------------- 无鉴权 ----------------
  r.add('GET', '/api/health', ({ res }) => json(res, 200, { ok: true, db: 'lite' }));

  // 登录:账号(姓名或绑定手机号)+ 密码。
  // 已移除公开的 /api/auth/salespeople —— 它曾把全体业务员的姓名/手机号/权限等级暴露给任何访问者。
  // 失败一律返回同一文案,避免账号枚举;同一账号连续失败 5 次锁定 15 分钟,
  // 同一 IP 15 分钟内累计 20 次失败后一律 429(与账号是否存在无关)。
  r.add('POST', '/api/auth/login', ({ db, res, config, body, ip }) => {
    // TODO(企微接入): 启用 wecom 配置后,身份改由企业微信网页授权得出(见 /api/auth/wecom/login),届时关闭本端点。
    const account = str(body?.account).trim();
    const password = str(body?.password);
    if (!account || !password) return httpError(res, 400, 'bad_request', '请输入账号与密码');

    if (loginIpThrottled(ip))
      return httpError(res, 429, 'rate_limited', '尝试次数过多,请稍后再试');

    const sp = db.prepare('SELECT * FROM salespeople WHERE name = ? OR phone = ? LIMIT 1').get(account, account);

    if (sp?.locked_until) {
      const remain = Date.parse(sp.locked_until) - Date.now();
      if (remain > 0) {
        const mins = Math.max(1, Math.ceil(remain / 60000));
        return httpError(res, 429, 'account_locked', `尝试次数过多,请 ${mins} 分钟后再试`);
      }
    }

    // 账号不存在时也执行一次等价的口令校验,避免用响应耗时判断账号是否存在
    let ok;
    if (sp) ok = verifyPassword(password, sp.password);
    else { verifyPassword(password, DUMMY_HASH); ok = false; }

    if (!ok || !sp.active) {
      registerLoginIpFailure(ip); // 按 IP 计数失败(与账号是否存在无关,不改变响应文案)
      if (sp) registerFailure(db, sp);
      return httpError(res, 401, 'bad_credentials', '账号或密码不正确');
    }

    // 登录成功:清零失败计数;旧库明文口令就地升级为 PBKDF2 散列
    if (isHashed(sp.password)) {
      db.prepare('UPDATE salespeople SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(sp.id);
    } else {
      db.prepare('UPDATE salespeople SET password = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?')
        .run(hashPassword(password), sp.id);
    }

    const token = issueToken(sp.id, config.auth.secret, config.auth.tokenTtlDays ?? 7);
    json(res, 200, { token, salesperson: publicSalesperson(db.prepare('SELECT * FROM salespeople WHERE id = ?').get(sp.id)) });
  });

  r.add('POST', '/api/auth/wecom/login', ({ res, config }) => {
    // 企业微信登录骨架(一期预留,未开通)
    // TODO(企微接入): 1) 前端跳转企微网页授权获取 code
    //                  2) 用 config.wecom.corpId/agentId/secret 调企微信换 session
    //                  3) 将企微 userid 映射到 salespeople.wecom_userid 后签发 token
    if (config.wecom?.enabled)
      return httpError(res, 501, 'not_implemented', '企业微信登录正在开通中');
    httpError(res, 403, 'wecom_not_configured', '企业微信登录尚未开通');
  });

  // ---- 官网询价表单(公开端点):写入 users,渠道固定 source=官网 ----
  // 核验口径与 /api/users(业务员界面用户登记)一致:称谓/手机号必填,手机号按手机号防重;
  // 重复提交时返回该手机号首次登记的 created_at(submittedAt),供官网展示「耐心等待专员联系」
  r.add('POST', '/api/lead', ({ db, res, body, ip }) => {
    if (leadRateLimited(ip)) return httpError(res, 429, 'rate_limited', '提交过于频繁,请稍后再试');
    const name = str(body?.name).trim();
    const phone = str(body?.phone).trim();
    const email = str(body?.email).trim();
    if (!name) return httpError(res, 400, 'bad_request', '称谓不能为空');
    if (!phone) return httpError(res, 400, 'bad_request', '手机号不能为空');
    if (!/^[+\d][\d\s-]{5,20}$/.test(phone))
      return httpError(res, 400, 'bad_request', '手机号格式不正确');
    const existing = db.prepare('SELECT created_at FROM users WHERE phone = ?').get(phone);
    if (existing)
      return json(res, 409, {
        error: 'conflict',
        message: '该手机号已登记,请勿重复提交',
        submittedAt: existing.created_at,
      });
    // 邮箱存入 remark 字段
    const remark = email ? `邮箱:${email}` : null;
    try {
      const info = db.prepare(
        `INSERT INTO users (name, phone, remark, source, created_at, updated_at)
         VALUES (?,?,?,?,?,?)`
      ).run(name, phone, remark, '官网', now(), now());
      json(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
    } catch (e) {
      // 竞态兜底(并发双提交):口径与上方前置查重一致
      if (String(e.message).includes('UNIQUE')) {
        const row = db.prepare('SELECT created_at FROM users WHERE phone = ?').get(phone);
        return json(res, 409, {
          error: 'conflict',
          message: '该手机号已登记,请勿重复提交',
          submittedAt: row?.created_at ?? null,
        });
      }
      throw e;
    }
  });

  // ---------------- 需鉴权 ----------------
  r.add('GET', '/api/auth/me', ({ db, res, sid }) => {
    const sp = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(sid);
    if (!sp) return httpError(res, 404, 'not_found', '当前登录的业务员记录不存在');
    json(res, 200, publicSalesperson(sp)); // 含 level,前端据此做导航与操作显隐
  });

  // ---- users(用户登记/客户数据;L0/L1 仅见名下客户,L2+ 全量可管理)----
  r.add('GET', '/api/users', ({ db, res, sp, sid, query }) => {
    const limit = clamp(query.get('limit'), 1, 200, 50);
    const offset = clamp(query.get('offset'), 0, Number.MAX_SAFE_INTEGER, 0);
    const q = str(query.get('q')).trim();
    const conds = [];
    const args = [];
    if (lvl(sp) < LVL.MANAGE) { conds.push('u.owner_id = ?'); args.push(sid); } // 仅名下客户
    if (q) { conds.push('(u.name LIKE ? OR u.phone LIKE ?)'); args.push(`%${q}%`, `%${q}%`); }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS n FROM users u ${where}`).get(...args).n;
    const items = db.prepare(
      `SELECT u.*, s.name AS created_by_name, os.name AS owner_name,
              (SELECT GROUP_CONCAT(c.name) FROM users_channels uc LEFT JOIN channels c ON c.id = uc.channel_id WHERE uc.user_id = u.id) AS channels
       FROM users u
       LEFT JOIN salespeople s ON s.id = u.created_by
       LEFT JOIN salespeople os ON os.id = u.owner_id
       ${where} ORDER BY u.id DESC LIMIT ? OFFSET ?`
    ).all(...args, limit, offset);
    json(res, 200, { items, total, limit, offset });
  });

  r.add('POST', '/api/users', ({ db, res, sp, sid, body }) => {
    if (lvl(sp) < LVL.REGISTER) return deny(res, LVL.REGISTER, '用户登记');
    const name = str(body?.name).trim();
    const phone = str(body?.phone).trim();
    if (!name) return httpError(res, 400, 'bad_request', '姓名不能为空');
    if (!phone) return httpError(res, 400, 'bad_request', '电话不能为空');

    // 来源:自动带出业务员映射渠道;L3+ 可覆盖,L2- 只读(服务端强制,忽略请求体)
    const myLvl = lvl(sp);
    const mapped = mappedChannelNames(db, sid);
    const source = myLvl >= LVL.ADMIN
      ? (body?.source !== undefined ? (str(body.source).trim() || null) : (mapped[0] ?? null))
      : (mapped[0] ?? '官网');

    try {
      const info = db.prepare(
        `INSERT INTO users (name, phone, wecom, address, source, remark, created_by, owner_id, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?)`
      ).run(name, phone, nullish(body?.wecom), nullish(body?.address), source, nullish(body?.remark), sid, sid, now(), now());
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
      syncUserChannel(db, user.id, source, now());
      json(res, 201, user);
    } catch (e) {
      if (String(e.message).includes('UNIQUE'))
        return httpError(res, 409, 'conflict', '该手机号已登记');
      throw e;
    }
  });

  r.add('GET', '/api/users/:id', ({ db, res, sp, sid, params }) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(params.id);
    if (!u) return httpError(res, 404, 'not_found', '用户不存在');
    if (lvl(sp) < LVL.MANAGE && Number(u.owner_id ?? -1) !== sid)
      return httpError(res, 403, 'forbidden', '该用户不在您的名下');
    const orders = db.prepare(
      `SELECT o.*, s.name AS service_name, s.unit AS service_unit
       FROM orders o LEFT JOIN services s ON s.id = o.service_id
       WHERE o.user_id = ? ORDER BY o.id DESC`
    ).all(u.id);
    const channels = db.prepare(
      'SELECT c.name FROM users_channels uc LEFT JOIN channels c ON c.id = uc.channel_id WHERE uc.user_id = ? ORDER BY c.name'
    ).all(u.id);
    json(res, 200, { ...u, orders, channels: channels.map(c => c.name) });
  });

  r.add('PUT', '/api/users/:id', ({ db, res, sp, params, body }) => {
    if (lvl(sp) < LVL.MANAGE) return deny(res, LVL.MANAGE, '用户数据编辑');
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(params.id);
    if (!u) return httpError(res, 404, 'not_found', '用户不存在');
    const fields = { name: null, phone: null, wecom: null, address: null, remark: null };
    const sets = [];
    const vals = [];
    for (const key of Object.keys(fields)) {
      if (body && body[key] !== undefined) {
        let v = body[key];
        if (key === 'name' || key === 'phone') {
          v = str(v).trim();
          if (!v) return httpError(res, 400, 'bad_request', `${key === 'name' ? '姓名' : '电话'}不能为空`);
        } else {
          v = nullish(v);
        }
        sets.push(`${key} = ?`);
        vals.push(v);
      }
    }
    // 客户改派(L2+):只能转到 L0/L1 名下(L2+ 不承担客户维护)
    if (body?.ownerId !== undefined) {
      const t = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(Number(body.ownerId));
      if (!t) return httpError(res, 400, 'bad_request', '目标业务员不存在');
      if (!t.active) return httpError(res, 400, 'bad_request', '目标业务员已停用,不能改派');
      if (lvl(t) > LVL.REGISTER) return httpError(res, 400, 'bad_request', '客户只能指派给 L0/L1 级业务员');
      sets.push('owner_id = ?');
      vals.push(t.id);
    }
    // 来源字段编辑权限控制:仅 L3+ 可编辑来源,并同步 users_channels
    let nextSource;
    if (body?.source !== undefined) {
      if (lvl(sp) < LVL.ADMIN) {
        return httpError(res, 403, 'forbidden', 'L2- 级别用户不可编辑客户来源');
      }
      nextSource = str(body.source).trim() || null;
      sets.push('source = ?');
      vals.push(nextSource);
    }
    if (!sets.length) return httpError(res, 400, 'bad_request', '没有可更新字段');
    try {
      db.prepare(`UPDATE users SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`)
        .run(...vals, now(), params.id);
      if (nextSource !== undefined) syncUserChannel(db, Number(params.id), nextSource, now());
    } catch (e) {
      if (String(e.message).includes('UNIQUE'))
        return httpError(res, 409, 'conflict', '该手机号已被其他用户使用');
      throw e;
    }
    json(res, 200, db.prepare('SELECT * FROM users WHERE id = ?').get(params.id));
  });

  r.add('DELETE', '/api/users/:id', ({ db, res, sp, params }) => {
    if (lvl(sp) < LVL.MANAGE) return deny(res, LVL.MANAGE, '用户数据删除');
    const ref = db.prepare('SELECT COUNT(*) AS n FROM orders WHERE user_id = ?').get(params.id).n;
    if (ref > 0) return httpError(res, 409, 'order_exists', '该用户已有订单,不能删除');
    const info = db.prepare('DELETE FROM users WHERE id = ?').run(params.id);
    if (info.changes === 0) return httpError(res, 404, 'not_found', '用户不存在');
    json(res, 200, { ok: true });
  });

  // ---- services(产品/服务项目子系统;目录属经营配置,仅 L3 可增删改)----
  r.add('GET', '/api/services', ({ db, res }) =>
    json(res, 200, db.prepare('SELECT * FROM services ORDER BY id').all()));

  r.add('POST', '/api/services', ({ db, res, sp, body }) => {
    if (lvl(sp) < LVL.ADMIN) return deny(res, LVL.ADMIN, '服务管理');
    const name = str(body?.name).trim();
    if (!name) return httpError(res, 400, 'bad_request', '服务名称不能为空');
    const price = Number(body?.price);
    if (!Number.isFinite(price)) return httpError(res, 400, 'bad_request', 'price 必须是数字');
    const info = db.prepare(
      `INSERT INTO services (name, description, price, unit, active, created_at, updated_at)
       VALUES (?,?,?,?,1,?,?)`
    ).run(name, nullish(body?.description), price, body?.unit ? str(body.unit) : '元', now(), now());
    json(res, 201, db.prepare('SELECT * FROM services WHERE id = ?').get(info.lastInsertRowid));
  });

  r.add('PUT', '/api/services/:id', ({ db, res, sp, params, body }) => {
    if (lvl(sp) < LVL.ADMIN) return deny(res, LVL.ADMIN, '服务管理');
    const cur = db.prepare('SELECT * FROM services WHERE id = ?').get(params.id);
    if (!cur) return httpError(res, 404, 'not_found', '服务项不存在');
    const next = {
      name: body?.name !== undefined ? str(body.name).trim() : cur.name,
      description: body?.description !== undefined ? nullish(body.description) : cur.description,
      price: body?.price !== undefined ? Number(body.price) : cur.price,
      unit: body?.unit !== undefined ? str(body.unit) : cur.unit,
      active: body?.active !== undefined ? (body.active ? 1 : 0) : cur.active,
    };
    if (!next.name) return httpError(res, 400, 'bad_request', '服务名称不能为空');
    if (!Number.isFinite(next.price)) return httpError(res, 400, 'bad_request', 'price 必须是数字');
    db.prepare('UPDATE services SET name = ?, description = ?, price = ?, unit = ?, active = ?, updated_at = ? WHERE id = ?')
      .run(next.name, next.description, next.price, next.unit, next.active, now(), cur.id);
    json(res, 200, db.prepare('SELECT * FROM services WHERE id = ?').get(cur.id));
  });

  r.add('DELETE', '/api/services/:id', ({ db, res, sp, params }) => {
    if (lvl(sp) < LVL.ADMIN) return deny(res, LVL.ADMIN, '服务管理');
    const ref = db.prepare('SELECT COUNT(*) AS n FROM orders WHERE service_id = ?').get(params.id).n;
    if (ref > 0) return httpError(res, 409, 'conflict', '该服务项已被订单引用,不能删除');
    const info = db.prepare('DELETE FROM services WHERE id = ?').run(params.id);
    if (info.changes === 0) return httpError(res, 404, 'not_found', '服务项不存在');
    json(res, 200, { ok: true });
  });

  // ---- orders(极简开单;L0/L1 范围 = 名下客户全部订单 ∪ 我创建的订单)----
  r.add('GET', '/api/orders', ({ db, res, sp, sid, query }) => {
    const limit = clamp(query.get('limit'), 1, 200, 50);
    const offset = clamp(query.get('offset'), 0, Number.MAX_SAFE_INTEGER, 0);
    const status = str(query.get('status')).trim();
    const q = str(query.get('q')).trim();
    const conds = [];
    const args = [];
    if (lvl(sp) < LVL.MANAGE) { conds.push('(u.owner_id = ? OR o.created_by = ?)'); args.push(sid, sid); }
    if (VALID_STATUS.includes(status)) { conds.push('o.status = ?'); args.push(status); }
    if (q) {
      conds.push('(o.order_no LIKE ? OR u.name LIKE ? OR u.phone LIKE ?)');
      args.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const total = db.prepare(
      `SELECT COUNT(*) AS n FROM orders o LEFT JOIN users u ON u.id = o.user_id ${where}`
    ).get(...args).n;
    const items = db.prepare(
      `SELECT o.*, u.name AS user_name, u.phone AS user_phone, s.name AS service_name, s.unit AS service_unit
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       LEFT JOIN services s ON s.id = o.service_id
       ${where} ORDER BY o.id DESC LIMIT ? OFFSET ?`
    ).all(...args, limit, offset);
    json(res, 200, { items, total, limit, offset });
  });

  r.add('POST', '/api/orders', ({ db, res, sp, sid, body }) => {
    const userId = Number(body?.userId);
    const serviceId = Number(body?.serviceId);
    if (!Number.isInteger(userId) || !Number.isInteger(serviceId))
      return httpError(res, 400, 'bad_request', 'userId 与 serviceId 必填');
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) return httpError(res, 404, 'not_found', '用户不存在');
    // L0/L1:只能为名下客户开单
    if (lvl(sp) < LVL.MANAGE && Number(user.owner_id ?? -1) !== sid)
      return httpError(res, 403, 'forbidden', '只能为名下客户开单');
    const svc = db.prepare('SELECT * FROM services WHERE id = ?').get(serviceId);
    if (!svc) return httpError(res, 404, 'not_found', '服务项不存在');
    if (!svc.active) return httpError(res, 400, 'bad_request', '该服务项已停用');
    // amount 缺省取服务价;显式传入必须为合法数字
    const amount = (body?.amount === undefined || body.amount === null || body.amount === '')
      ? svc.price : Number(body.amount);
    if (!Number.isFinite(amount)) return httpError(res, 400, 'bad_request', 'amount 必须是数字');
    const t = now();
    for (let i = 0; i < 5; i++) { // order_no 唯一冲突(理论上仅并发)时重试
      try {
        const info = db.prepare(
          `INSERT INTO orders (order_no, user_id, service_id, amount, status, note, created_by, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?)`
        ).run(genOrderNo(db), userId, serviceId, amount, 'new', nullish(body?.note), sid, t, t);
        return json(res, 201, lastOrder(db, info.lastInsertRowid));
      } catch (e) {
        if (String(e.message).includes('UNIQUE')) continue;
        throw e;
      }
    }
    httpError(res, 500, 'conflict', '订单号生成失败,请重试');
  });

  r.add('PUT', '/api/orders/:id', ({ db, res, sp, sid, params, body }) => {
    const cur = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id);
    if (!cur) return httpError(res, 404, 'not_found', '订单不存在');
    if (body?.status !== undefined && !VALID_STATUS.includes(body.status))
      return httpError(res, 400, 'bad_request', 'status 取值不合法');
    if (lvl(sp) < LVL.MANAGE) {
      // L0/L1:仅可取消自己范围内的订单(名下客户的单 ∪ 自己开的单),不可改其他状态或备注
      const own = db.prepare(
        `SELECT COUNT(*) AS n FROM orders o LEFT JOIN users u ON u.id = o.user_id
         WHERE o.id = ? AND (u.owner_id = ? OR o.created_by = ?)`
      ).get(cur.id, sid, sid).n;
      if (!own) return httpError(res, 403, 'forbidden', '该订单不在您的范围内');
      if (body?.status !== 'cancelled')
        return httpError(res, 403, 'forbidden', '仅可取消订单;修改其他状态需要 L2 及以上');
      if (body?.note !== undefined && nullish(body.note) !== cur.note)
        return httpError(res, 403, 'forbidden', '修改订单备注需要 L2 及以上');
    }
    db.prepare('UPDATE orders SET status = ?, note = ?, updated_at = ? WHERE id = ?')
      .run(body?.status ?? cur.status, body?.note !== undefined ? nullish(body.note) : cur.note, now(), cur.id);
    json(res, 200, db.prepare('SELECT * FROM orders WHERE id = ?').get(cur.id));
  });

  // ---- salespeople(业务员数据管理:L3 增改/停用;L2 仅可拉取 L0/L1 列表用于客户改派)----
  r.add('GET', '/api/salespeople', ({ db, res, sp }) => {
    const myLvl = lvl(sp);
    if (myLvl < LVL.MANAGE) return deny(res, LVL.MANAGE, '业务员数据');
    // L4 可见全量(含 L3/L4);L3 可见全量 L0–L3;L2 仅可见 L0/L1(改派池)
    const rows = myLvl >= LVL.ADMIN
      ? db.prepare('SELECT id, name, phone, active, level FROM salespeople ORDER BY id').all()
      : db.prepare('SELECT id, name, phone, level FROM salespeople WHERE active = 1 AND COALESCE(level,1) <= ? ORDER BY id')
          .all(LVL.REGISTER);
    json(res, 200, rows.map(x => ({ ...x, level: Number(x.level ?? 1) })));
  });

  r.add('POST', '/api/salespeople', ({ db, res, sp, body }) => {
    if (lvl(sp) < LVL.ADMIN) return deny(res, LVL.ADMIN, '业务员管理');
    const name = str(body?.name).trim();
    if (!name) return httpError(res, 400, 'bad_request', '姓名不能为空');
    if (body?.phone !== undefined && body?.phone !== null && String(body.phone).trim() &&
        !/^[+\d][\d\s-]{5,20}$/.test(String(body.phone).trim()))
      return httpError(res, 400, 'bad_request', '手机号格式不正确');
    // 创建业务员权限上限:调用者是 L4(SUPER) → 可授 L0–L3;调用者是 L3(ADMIN) → 最高 L2
    const maxLvl = lvl(sp) >= LVL.SUPER ? LVL.ADMIN : LVL.MANAGE;
    // 请求级别超过调用者可授予上限 → 400(明确拒绝,而非静默 clamp)
    if (body?.level !== undefined && Number(body.level) > maxLvl)
      return httpError(res, 400, 'bad_request', `L${lvl(sp)} 调用者最高可授予 L${maxLvl},不可授予 L${body.level}`);
    const level = clamp(body?.level, 0, maxLvl, LVL.REGISTER);
    const pw = randomPassword();
    const info = db.prepare(
      `INSERT INTO salespeople (name, phone, active, password, level, created_at, updated_at)
       VALUES (?,?,1,?,?,?,?)`
    ).run(name, nullish(body?.phone), hashPassword(pw), level, now(), now());
    const created = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(info.lastInsertRowid);
    json(res, 201, { ...publicSalesperson(created), defaultPassword: pw });
  });

  r.add('PUT', '/api/salespeople/:id', ({ db, res, sp, sid, params, body }) => {
    const myLvl = lvl(sp);
    if (myLvl < LVL.ADMIN) return deny(res, LVL.ADMIN, '业务员管理');
    const t = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(params.id);
    if (!t) return httpError(res, 404, 'not_found', '业务员不存在');
    // 级别保护:
    //   L4(调用者)可管理 L0–L3,但不可修改/停用 L4(同级互锁)
    //   L3(调用者)可管理 L0–L2,不可操作 L3/L4(级别不低于调用者时拦截)
    if (lvl(t) > myLvl)
      return httpError(res, 403, 'forbidden', `L${lvl(t)} 级业务员不可由 L${myLvl} 管理`);
    if (lvl(t) === myLvl && myLvl >= LVL.SUPER)
      return httpError(res, 403, 'forbidden', 'L4 同级业务员不可在此修改');
    const maxAssignable = myLvl >= LVL.SUPER ? LVL.ADMIN : LVL.MANAGE;
    // 请求级别超过调用者可授予上限 → 400(明确拒绝,而非静默 clamp)
    if (body?.level !== undefined && Number(body.level) > maxAssignable)
      return httpError(res, 400, 'bad_request', `L${myLvl} 调用者最高可授予 L${maxAssignable},不可授予 L${body.level}`);
    const level = body?.level !== undefined ? clamp(body.level, 0, maxAssignable, lvl(t)) : lvl(t);
    const active = body?.active !== undefined ? (body.active ? 1 : 0) : t.active;
    if (t.id === sid && level !== lvl(t)) return httpError(res, 403, 'forbidden', '不能修改自己的级别');
    if (t.id === sid && !active) return httpError(res, 403, 'forbidden', '不能停用自己');
    db.prepare('UPDATE salespeople SET name = ?, phone = ?, active = ?, level = ?, updated_at = ? WHERE id = ?')
      .run(
        body?.name !== undefined ? (str(body.name).trim() || t.name) : t.name,
        body?.phone !== undefined ? nullish(body.phone) : t.phone,
        active, level, now(), t.id
      );
    json(res, 200, publicSalesperson(db.prepare('SELECT * FROM salespeople WHERE id = ?').get(t.id)));
  });

  // ---- 业务员企微名片二维码 ----
  r.add('GET', '/api/salespeople/:id/wecom-qr', ({ db, res, params, config, sid }) => {
    // 名片二维码属于个人资料:只能读取自己的(原先任何登录用户都能读他人二维码)
    if (Number(params.id) !== Number(sid))
      return httpError(res, 403, 'forbidden', '只能查看自己的名片二维码');
    const target = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(params.id);
    if (!target) return httpError(res, 404, 'not_found', '业务员不存在');
    if (!target.wecom_qr) return httpError(res, 404, 'qr_not_set', '尚未设置企业微信名片二维码');
    if (/^https?:/i.test(target.wecom_qr)) {
      res.writeHead(302, { Location: target.wecom_qr });
      res.end();
      return;
    }
    const file = pathIn(dataDir(config), target.wecom_qr); // 限定在 data/ 内
    if (!file || !existsSync(file)) return httpError(res, 404, 'qr_not_set', '二维码文件不存在');
    // MIME 以落盘相对路径(DB 值,形如 uploads/qr_<id>.png)为准,而非本地文件名
    const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[extname(target.wecom_qr).toLowerCase()] ?? 'application/octet-stream';
    // 个人资料不进入任何共享缓存
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'private, no-store' });
    res.end(readFileSync(file));
  });

  r.add('PUT', '/api/salespeople/:id/wecom-qr', ({ db, res, params, sid, body, config }) => {
    const sp = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(params.id);
    if (!sp) return httpError(res, 404, 'not_found', '业务员不存在');
    if (sp.id !== sid) return httpError(res, 403, 'forbidden', '只能更新自己的名片二维码');
    let b64 = str(body?.data);
    const m = b64.match(/^data:(image\/(png|jpe?g|webp));base64,(.+)$/s);
    if (m) b64 = m[3];
    const buf = Buffer.from(b64.replace(/\s/g, ''), 'base64');
    if (!buf.length) return httpError(res, 400, 'bad_request', '二维码数据无效');
    if (buf.length > 2 * 1024 * 1024) return httpError(res, 400, 'bad_request', '图片不能超过 2MB');
    // 魔数校验:只接受 PNG / JPEG / WebP,避免把任意二进制写成图片(也是 XSS 防护)
    const isPng = buf.length > 8 && buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG';
    const isJpeg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8;
    const isWebp = buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    if (!isPng && !isJpeg && !isWebp)
      return httpError(res, 400, 'bad_request', '仅支持 PNG / JPG / WebP 图片');
    const uploads = join(dataDir(config), 'uploads');
    mkdirSync(uploads, { recursive: true });
    // 统一落盘为规范路径 qr_<id>.png(客户端据此预测 /uploads 直链:qrImageUrl)
    const rel = `uploads/qr_${sp.id}.png`;
    writeFileSync(join(uploads, `qr_${sp.id}.png`), buf);
    db.prepare('UPDATE salespeople SET wecom_qr = ?, updated_at = ? WHERE id = ?')
      .run(rel, now(), sp.id);
    json(res, 200, { ok: true });
  });

  // ---- 业务员密码重置(自助可用;L3+ 可代重置下属,L4 同级互锁)----
  r.add('POST', '/api/salespeople/:id/password', ({ db, res, sp, sid, params }) => {
    const me = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(sid);
    if (!me) return httpError(res, 401, 'unauthorized', '未登录');
    const target = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(params.id);
    if (!target) return httpError(res, 404, 'not_found', '业务员不存在');
    // 自助重置任意登录用户可用;代重置需 L3+,并遵守级别保护(L4 同级互锁)
    if (sid !== Number(params.id)) {
      const myLvl = lvl(sp);
      if (myLvl < LVL.ADMIN) return deny(res, LVL.ADMIN, '业务员密码重置');
      if (lvl(target) > myLvl)
        return httpError(res, 403, 'forbidden', `L${lvl(target)} 级业务员不可由 L${myLvl} 重置密码`);
      if (lvl(target) === myLvl && myLvl >= LVL.SUPER)
        return httpError(res, 403, 'forbidden', 'L4 同级业务员不可在此重置密码');
    }
    // 代重置/自助重置都生成随机新口令(只存散列),并解除该账号的登录锁定
    const pw = randomPassword();
    db.prepare('UPDATE salespeople SET password = ?, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?')
      .run(hashPassword(pw), now(), target.id);
    json(res, 200, { defaultPassword: pw });
  });

  // ---- 团队管理(L4) ----
  r.add('GET', '/api/teams', ({ db, res }) => {
    const rows = db.prepare('SELECT * FROM teams WHERE active = 1 ORDER BY id').all();
    json(res, 200, rows);
  });

  r.add('POST', '/api/teams', ({ db, res, sp, body }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '团队管理');
    const name = str(body?.name).trim();
    if (!name) return httpError(res, 400, 'bad_request', '团队名称不能为空');
    const info = db.prepare('INSERT INTO teams (name, description, created_at, updated_at) VALUES (?,?,?,?)')
      .run(name, nullish(body?.description), now(), now());
    const created = db.prepare('SELECT * FROM teams WHERE id = ?').get(info.lastInsertRowid);
    json(res, 201, created);
  });

  r.add('PUT', '/api/teams/:id', ({ db, res, sp, params, body }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '团队管理');
    const cur = db.prepare('SELECT * FROM teams WHERE id = ?').get(params.id);
    if (!cur) return httpError(res, 404, 'not_found', '团队不存在');
    const next = {
      name: body?.name !== undefined ? str(body.name).trim() : cur.name,
      description: body?.description !== undefined ? nullish(body.description) : cur.description,
      active: body?.active !== undefined ? (body.active ? 1 : 0) : cur.active,
    };
    if (!next.name) return httpError(res, 400, 'bad_request', '团队名称不能为空');
    db.prepare('UPDATE teams SET name = ?, description = ?, active = ?, updated_at = ? WHERE id = ?')
      .run(next.name, next.description, next.active, now(), cur.id);
    json(res, 200, db.prepare('SELECT * FROM teams WHERE id = ?').get(cur.id));
  });

  r.add('DELETE', '/api/teams/:id', ({ db, res, sp, params }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '团队管理');
    const ref = db.prepare('SELECT COUNT(*) AS n FROM salespeople_teams WHERE team_id = ?').get(params.id).n;
    if (ref > 0) return httpError(res, 409, 'conflict', '该团队下有业务员关联,不能删除');
    const info = db.prepare('DELETE FROM teams WHERE id = ?').run(params.id);
    if (info.changes === 0) return httpError(res, 404, 'not_found', '团队不存在');
    json(res, 200, { ok: true });
  });

  // ---- 渠道管理(L4) ----
  r.add('GET', '/api/channels', ({ db, res }) => {
    const rows = db.prepare('SELECT * FROM channels WHERE active = 1 ORDER BY id').all();
    json(res, 200, rows);
  });

  r.add('POST', '/api/channels', ({ db, res, sp, body }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '渠道管理');
    const name = str(body?.name).trim();
    if (!name) return httpError(res, 400, 'bad_request', '渠道名称不能为空');
    const info = db.prepare('INSERT INTO channels (name, description, created_at, updated_at) VALUES (?,?,?,?)')
      .run(name, nullish(body?.description), now(), now());
    const created = db.prepare('SELECT * FROM channels WHERE id = ?').get(info.lastInsertRowid);
    json(res, 201, created);
  });

  r.add('PUT', '/api/channels/:id', ({ db, res, sp, params, body }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '渠道管理');
    const cur = db.prepare('SELECT * FROM channels WHERE id = ?').get(params.id);
    if (!cur) return httpError(res, 404, 'not_found', '渠道不存在');
    const next = {
      name: body?.name !== undefined ? str(body.name).trim() : cur.name,
      description: body?.description !== undefined ? nullish(body.description) : cur.description,
      active: body?.active !== undefined ? (body.active ? 1 : 0) : cur.active,
    };
    if (!next.name) return httpError(res, 400, 'bad_request', '渠道名称不能为空');
    db.prepare('UPDATE channels SET name = ?, description = ?, active = ?, updated_at = ? WHERE id = ?')
      .run(next.name, next.description, next.active, now(), cur.id);
    json(res, 200, db.prepare('SELECT * FROM channels WHERE id = ?').get(cur.id));
  });

  r.add('DELETE', '/api/channels/:id', ({ db, res, sp, params }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '渠道管理');
    const ref = db.prepare('SELECT COUNT(*) AS n FROM salespeople_channels WHERE channel_id = ?').get(params.id).n;
    if (ref > 0) return httpError(res, 409, 'conflict', '该渠道下有业务员关联,不能删除');
    const info = db.prepare('DELETE FROM channels WHERE id = ?').run(params.id);
    if (info.changes === 0) return httpError(res, 404, 'not_found', '渠道不存在');
    json(res, 200, { ok: true });
  });

  // ---- 业务员团队/渠道维护(L4) ----
  r.add('GET', '/api/salespeople/:id/teams', ({ db, res, sp, params }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '业务员管理');
    const rows = db.prepare(
      'SELECT t.* FROM teams t LEFT JOIN salespeople_teams st ON t.id = st.team_id WHERE st.salesperson_id = ? ORDER BY t.id'
    ).all(params.id);
    json(res, 200, rows);
  });

  r.add('PUT', '/api/salespeople/:id/teams', ({ db, res, sp, params, body }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '业务员管理');
    const spId = Number(params.id);
    const teamIds = (body?.teamIds || []).map(Number);
    if (!Array.isArray(teamIds)) return httpError(res, 400, 'bad_request', 'teamIds 必须是数组');

    // 清除旧的关联
    db.prepare('DELETE FROM salespeople_teams WHERE salesperson_id = ?').run(spId);

    // 插入新的关联
    for (const teamId of teamIds) {
      if (Number.isInteger(teamId)) {
        db.prepare('INSERT INTO salespeople_teams (salesperson_id, team_id, created_at) VALUES (?,?,?)')
          .run(spId, teamId, now());
      }
    }

    json(res, 200, { ok: true });
  });

  r.add('GET', '/api/salespeople/:id/channels', ({ db, res, sp, sid, params }) => {
    // L4 可查任意业务员;其他级别仅可查本人映射(登记页自动带出来源需要)
    if (lvl(sp) < LVL.SUPER && Number(params.id) !== sid) return deny(res, LVL.SUPER, '业务员管理');
    const rows = db.prepare(
      'SELECT c.* FROM channels c LEFT JOIN salespeople_channels sc ON c.id = sc.channel_id WHERE sc.salesperson_id = ? ORDER BY c.id'
    ).all(params.id);
    json(res, 200, rows);
  });

  r.add('PUT', '/api/salespeople/:id/channels', ({ db, res, sp, params, body }) => {
    if (lvl(sp) < LVL.SUPER) return deny(res, LVL.SUPER, '业务员管理');
    const spId = Number(params.id);
    const channelIds = (body?.channelIds || []).map(Number);
    if (!Array.isArray(channelIds)) return httpError(res, 400, 'bad_request', 'channelIds 必须是数组');

    // 清除旧的关联
    db.prepare('DELETE FROM salespeople_channels WHERE salesperson_id = ?').run(spId);

    // 插入新的关联
    for (const channelId of channelIds) {
      if (Number.isInteger(channelId)) {
        db.prepare('INSERT INTO salespeople_channels (salesperson_id, channel_id, created_at) VALUES (?,?,?)')
          .run(spId, channelId, now());
      }
    }

    json(res, 200, { ok: true });
  });

  return { router: r, lastOrder };
}

// ---- 静态文件助手 ----
// cache: 'immutable'(带哈希的构建产物)/ 'no-store'(入口 HTML)/ 默认 300s
export function serveStatic(res, file, contentType, cache) {
  const buf = readFileSync(file);
  const cc = cache === 'immutable'
    ? 'public, max-age=31536000, immutable'
    : cache === 'no-store'
      ? 'no-store'
      : 'public, max-age=300';
  res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': cc });
  res.end(buf);
}

export { adminDistDir };
