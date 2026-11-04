// 全部 API 端点(契约见 docs/apps-architecture.md §4)
// ctx = { req, res, query, body, params, db, config, sid }
import { Router, json, httpError } from './router.js';
import { issueToken } from './auth.js';
import { publicSalesperson, str, nullish, clamp, pathIn, dataDir, adminDistDir } from './util.js';
import { defaultPasswordFor } from './pwdefault.js';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const VALID_STATUS = ['new', 'in_service', 'completed', 'cancelled'];

export function buildApiRouter(config) {
  const r = new Router();
  const now = () => new Date().toISOString();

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

  // ---------------- 无鉴权 ----------------
  r.add('GET', '/api/health', ({ res }) => json(res, 200, { ok: true, db: 'lite' }));

  // 开发模式登录选择:活跃业务员列表(含绑定手机号,登录下拉展示)
  r.add('GET', '/api/auth/salespeople', ({ db, res }) =>
    json(res, 200, db.prepare('SELECT id, name, phone FROM salespeople WHERE active = 1 ORDER BY id').all()));

  r.add('POST', '/api/auth/login', ({ db, res, config, body }) => {
    // 一期开发模式:选择业务员 + 密码校验后签发 token。
    // 密码规则(见 pwdefault.js):姓名拼音首字母 + <REDACTED_SUFFIX>,首个字母大写(李明 → <REDACTED_PASSWORD>);
    // 旧库启动时自动初始化(见 db.js initPasswords),已存在的 password 优先。
    // TODO(企微接入): 启用 wecom 配置后,身份改由企业微信网页授权得出(见 /api/auth/wecom/login),届时关闭本端点。
    const salespersonId = Number(body?.salespersonId);
    if (!Number.isInteger(salespersonId))
      return httpError(res, 400, 'bad_request', '请选择业务员(salespersonId)');
    const sp = db.prepare('SELECT * FROM salespeople WHERE id = ? AND active = 1').get(salespersonId);
    if (!sp) return httpError(res, 404, 'not_found', '业务员不存在或已停用');
    const password = str(body?.password);
    const expected = sp.password ?? defaultPasswordFor(sp.name);
    if (!password || password !== expected)
      return httpError(res, 401, 'bad_credentials', '密码不正确');
    const token = issueToken(sp.id, config.auth.secret, config.auth.tokenTtlDays ?? 7);
    json(res, 200, { token, salesperson: publicSalesperson(sp) });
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
  r.add('POST', '/api/lead', ({ db, res, body }) => {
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
    // 邮箱存入 wecom 字段?(不)——remark 记录邮箱,保持表结构不变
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
    json(res, 200, publicSalesperson(sp));
  });

  // ---- users(用户登记)----
  r.add('GET', '/api/users', ({ db, res, query }) => {
    const limit = clamp(query.get('limit'), 1, 200, 50);
    const offset = clamp(query.get('offset'), 0, Number.MAX_SAFE_INTEGER, 0);
    const q = str(query.get('q')).trim();
    const where = q ? 'WHERE u.name LIKE ? OR u.phone LIKE ?' : '';
    const args = q ? [`%${q}%`, `%${q}%`] : [];
    const total = db.prepare(`SELECT COUNT(*) AS n FROM users u ${where}`).get(...args).n;
    const items = db.prepare(
      `SELECT u.*, s.name AS created_by_name
       FROM users u LEFT JOIN salespeople s ON s.id = u.created_by
       ${where} ORDER BY u.id DESC LIMIT ? OFFSET ?`
    ).all(...args, limit, offset);
    json(res, 200, { items, total, limit, offset });
  });

  r.add('POST', '/api/users', ({ db, res, sid, body }) => {
    const name = str(body?.name).trim();
    const phone = str(body?.phone).trim();
    if (!name) return httpError(res, 400, 'bad_request', '姓名不能为空');
    if (!phone) return httpError(res, 400, 'bad_request', '电话不能为空');
    try {
      const info = db.prepare(
        `INSERT INTO users (name, phone, wecom, address, source, remark, created_by, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?)`
      ).run(name, phone, nullish(body?.wecom), nullish(body?.address), nullish(body?.source), nullish(body?.remark), sid, now(), now());
      json(res, 201, db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid));
    } catch (e) {
      if (String(e.message).includes('UNIQUE'))
        return httpError(res, 409, 'conflict', '该手机号已登记');
      throw e;
    }
  });

  r.add('GET', '/api/users/:id', ({ db, res, params }) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(params.id);
    if (!u) return httpError(res, 404, 'not_found', '用户不存在');
    const orders = db.prepare(
      `SELECT o.*, s.name AS service_name, s.unit AS service_unit
       FROM orders o LEFT JOIN services s ON s.id = o.service_id
       WHERE o.user_id = ? ORDER BY o.id DESC`
    ).all(u.id);
    json(res, 200, { ...u, orders });
  });

  r.add('PUT', '/api/users/:id', ({ db, res, params, body }) => {
    const fields = { name: null, phone: null, wecom: null, address: null, source: null, remark: null };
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
    if (!sets.length) return httpError(res, 400, 'bad_request', '没有可更新字段');
    try {
      db.prepare(`UPDATE users SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`)
        .run(...vals, now(), params.id);
    } catch (e) {
      if (String(e.message).includes('UNIQUE'))
        return httpError(res, 409, 'conflict', '该手机号已被其他用户使用');
      throw e;
    }
    json(res, 200, db.prepare('SELECT * FROM users WHERE id = ?').get(params.id));
  });

  r.add('DELETE', '/api/users/:id', ({ db, res, params }) => {
    const ref = db.prepare('SELECT COUNT(*) AS n FROM orders WHERE user_id = ?').get(params.id).n;
    if (ref > 0) return httpError(res, 409, 'order_exists', '该用户已有订单,不能删除');
    const info = db.prepare('DELETE FROM users WHERE id = ?').run(params.id);
    if (info.changes === 0) return httpError(res, 404, 'not_found', '用户不存在');
    json(res, 200, { ok: true });
  });

  // ---- services(产品/服务项目子系统)----
  r.add('GET', '/api/services', ({ db, res }) =>
    json(res, 200, db.prepare('SELECT * FROM services ORDER BY id').all()));

  r.add('POST', '/api/services', ({ db, res, body }) => {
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

  r.add('PUT', '/api/services/:id', ({ db, res, params, body }) => {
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

  r.add('DELETE', '/api/services/:id', ({ db, res, params }) => {
    const ref = db.prepare('SELECT COUNT(*) AS n FROM orders WHERE service_id = ?').get(params.id).n;
    if (ref > 0) return httpError(res, 409, 'conflict', '该服务项已被订单引用,不能删除');
    const info = db.prepare('DELETE FROM services WHERE id = ?').run(params.id);
    if (info.changes === 0) return httpError(res, 404, 'not_found', '服务项不存在');
    json(res, 200, { ok: true });
  });

  // ---- orders(极简开单:选用户 + 选服务,金额自动带出)----
  r.add('GET', '/api/orders', ({ db, res, query }) => {
    const limit = clamp(query.get('limit'), 1, 200, 50);
    const offset = clamp(query.get('offset'), 0, Number.MAX_SAFE_INTEGER, 0);
    const status = str(query.get('status')).trim();
    const q = str(query.get('q')).trim();
    const conds = [];
    const args = [];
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

  r.add('POST', '/api/orders', ({ db, res, sid, body }) => {
    const userId = Number(body?.userId);
    const serviceId = Number(body?.serviceId);
    if (!Number.isInteger(userId) || !Number.isInteger(serviceId))
      return httpError(res, 400, 'bad_request', 'userId 与 serviceId 必填');
    if (!db.prepare('SELECT id FROM users WHERE id = ?').get(userId))
      return httpError(res, 404, 'not_found', '用户不存在');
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

  r.add('PUT', '/api/orders/:id', ({ db, res, params, body }) => {
    const cur = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id);
    if (!cur) return httpError(res, 404, 'not_found', '订单不存在');
    if (body?.status !== undefined && !VALID_STATUS.includes(body.status))
      return httpError(res, 400, 'bad_request', 'status 取值不合法');
    db.prepare('UPDATE orders SET status = ?, note = ?, updated_at = ? WHERE id = ?')
      .run(body?.status ?? cur.status, body?.note !== undefined ? nullish(body.note) : cur.note, now(), cur.id);
    json(res, 200, db.prepare('SELECT * FROM orders WHERE id = ?').get(cur.id));
  });

  // ---- 业务员企微名片二维码 ----
  r.add('GET', '/api/salespeople/:id/wecom-qr', ({ db, res, params, config }) => {
    const sp = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(params.id);
    if (!sp) return httpError(res, 404, 'not_found', '业务员不存在');
    if (!sp.wecom_qr) return httpError(res, 404, 'qr_not_set', '尚未设置企业微信名片二维码');
    if (/^https?:/i.test(sp.wecom_qr)) {
      res.writeHead(302, { Location: sp.wecom_qr });
      res.end();
      return;
    }
    const file = pathIn(dataDir(config), sp.wecom_qr); // 限定在 data/ 内
    if (!file || !existsSync(file)) return httpError(res, 404, 'qr_not_set', '二维码文件不存在');
    // MIME 以落盘相对路径(DB 值,形如 uploads/qr_<id>.png)为准,而非本地文件名
    const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[extname(sp.wecom_qr).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=3600' });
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
    const uploads = join(dataDir(config), 'uploads');
    mkdirSync(uploads, { recursive: true });
    // 统一落盘为规范路径 qr_<id>.png(客户端据此预测 /uploads 直链:qrImageUrl)
    const rel = `uploads/qr_${sp.id}.png`;
    writeFileSync(join(uploads, `qr_${sp.id}.png`), buf);
    db.prepare('UPDATE salespeople SET wecom_qr = ?, updated_at = ? WHERE id = ?')
      .run(rel, now(), sp.id);
    json(res, 200, { ok: true });
  });

  return { router: r, lastOrder };
}

// ---- 静态文件助手 ----
export function serveStatic(res, file, contentType) {
  const buf = readFileSync(file);
  res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=300' });
  res.end(buf);
}

export { adminDistDir };
