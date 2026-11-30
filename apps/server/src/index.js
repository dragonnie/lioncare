// 服务入口:业务系统全部收敛在 /app 前缀下(/app/api、/app/assets、/app/),
// 官网静态站只负责根路径,不再注册任何业务系统路由 ——
// 因此 /api/*、/uploads/* 等子路径不会从官网根目录直接暴露。
import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { verifyToken } from './auth.js';
import { buildApiRouter, serveStatic } from './routes.js';
import { json, httpError } from './router.js';
import { dataDir, adminDistDir, siteDistDir, pathIn, APP_BASE } from './util.js';
import { existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export function startServer() {
  const config = loadConfig();
  const db = openDb(dataDir(config));
  const { router } = buildApiRouter(config);

  // 无需 token 的接口(路由内部路径,不含 /app 前缀)
  // 注意:/api/auth/salespeople 已移除 —— 它会把全体业务员的姓名与手机号公开给任何人
  const publicPaths = new Set([
    '/api/health',
    '/api/auth/login',
    '/api/auth/wecom/login',
    '/api/lead',
  ]);

  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
    '.map': 'application/json', '.woff': 'font/woff', '.woff2': 'font/woff2',
  };
  const mimeOf = file => MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';

  const server = createServer((req, res) => {
    handle(req, res).catch(err => {
      console.error('[lioncare-app] 请求处理异常:', err);
      if (!res.headersSent) httpError(res, 500, 'bad_request', '服务器内部错误');
      else res.end();
    });
  });

  async function handle(req, res) {
    const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
    const path = decodeURIComponent(url.pathname);
    const method = req.method.toUpperCase();

    // /app → /app/(保持相对路径正确)
    if (path === APP_BASE) {
      res.writeHead(308, { Location: `${APP_BASE}/` });
      res.end();
      return;
    }
    if (path.startsWith(`${APP_BASE}/`)) {
      return handleApp(req, res, path.slice(APP_BASE.length), url, method);
    }
    return handleSite(res, path, method);
  }

  /* ---------------- 业务系统:/app/* ---------------- */
  async function handleApp(req, res, inner, url, method) {
    // ---- /app/api/* ----
    if (inner.startsWith('/api/')) {
      if (!['GET', 'POST', 'PUT', 'DELETE'].includes(method))
        return httpError(res, 405, 'bad_request', '不支持的请求方法');
      const m = router.match(method, inner);
      if (!m) return httpError(res, 404, 'not_found', '接口不存在');

      const ctx = { req, res, params: m.params, query: url.searchParams, db, config, ip: clientIp(req) };
      if (!publicPaths.has(inner)) {
        const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
        const payload = verifyToken(token, config.auth.secret);
        if (!payload) return httpError(res, 401, 'unauthorized', '登录已失效,请重新登录');
        // 注入当前业务员记录(权限分级 level 由路由使用);停用/删除的账号立即失效
        const sp = db.prepare('SELECT * FROM salespeople WHERE id = ?').get(payload.sid);
        if (!sp) return httpError(res, 401, 'unauthorized', '登录已失效,请重新登录');
        if (!sp.active) return httpError(res, 401, 'account_disabled', '账号已停用,请联系管理员');
        ctx.sid = payload.sid;
        ctx.sp = sp;
      }
      if (method === 'POST' || method === 'PUT') {
        // 二维码上传走 base64 JSON,单独放宽上限
        const limit = /^\/api\/salespeople\/[^/]+\/wecom-qr$/.test(inner) ? 4 * 1024 * 1024 : 1024 * 1024;
        ctx.body = await readJsonBody(req, res, limit);
        if (req._bodyRejected) return; // readJsonBody 已应答
      }
      return m.handler(ctx);
    }

    if (method !== 'GET' && method !== 'HEAD')
      return httpError(res, 405, 'bad_request', '不支持的请求方法');

    // ---- /app/assets/* 与 /app/ (SPA 构建产物) ----
    const distRoot = adminDistDir(config);
    if (!existsSync(join(distRoot, 'index.html')))
      return httpError(res, 404, 'not_found', '业务系统前端尚未构建(apps/admin/dist 不存在)');

    if (inner === '/' || inner === '/index.html')
      return serveStatic(res, join(distRoot, 'index.html'), MIME['.html'], 'no-store');

    // 只服务真实存在的构建产物;前端用 hash 路由,不需要 SPA fallback,
    // 因此 /app/任意路径 一律 404,不再返回应用外壳。
    const file = pathIn(distRoot, inner.slice(1));
    if (file && existsSync(file) && statSync(file).isFile()) {
      const immutable = inner.startsWith('/assets/');
      return serveStatic(res, file, mimeOf(file), immutable ? 'immutable' : undefined);
    }
    return httpError(res, 404, 'not_found', '资源不存在');
  }

  /* ---------------- 官网静态站:根路径 ---------------- */
  function handleSite(res, path, method) {
    if (method !== 'GET' && method !== 'HEAD')
      return httpError(res, 405, 'bad_request', '不支持的请求方法');

    const siteRoot = siteDistDir(config);
    if (!existsSync(join(siteRoot, 'index.html')))
      return httpError(res, 404, 'not_found', '静态资源不可用(缺少官网 dist)');

    const rel = path === '/' ? 'index.html' : path.slice(1);
    let file = pathIn(siteRoot, rel);
    // 目录路径(/、/en/、/zh/)映射到该目录的 index.html
    if (file && existsSync(file) && statSync(file).isDirectory())
      file = join(file, 'index.html');
    if (file && existsSync(file) && statSync(file).isFile())
      return serveStatic(res, file, mimeOf(file));

    // 未命中:官网范围内 404(/api、/uploads 等业务路径不会落在这里)
    return httpError(res, 404, 'not_found', '页面不存在');
  }

  server.listen(config.port, config.host ?? '127.0.0.1', () => {
    console.log(`[lioncare-app] listening on http://${config.host ?? '127.0.0.1'}:${config.port}`);
    console.log(`[lioncare-app] 业务系统统一入口 ${APP_BASE}/ (API 在 ${APP_BASE}/api, 官网根路径不含业务路由)`);
  });
  server.on('clientError', (_err, socket) => socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'));
  return server;
}

// 取客户端 IP:仅当直连对端是回环地址(本机反向代理)时才信任代理头
// (cf-connecting-ip / x-forwarded-for);来自非回环对端的这些头一律忽略,
// 由客户端直接伪造的头不能用来绕过按 IP 的限流。
function clientIp(req) {
  const remote = String(req.socket?.remoteAddress ?? '');
  const loopback = remote === '::1'
    || remote.startsWith('::ffff:127.')
    || /^127\./.test(remote);
  if (!loopback) return remote;
  const h = req.headers ?? {};
  const cf = h['cf-connecting-ip'];
  if (cf) return String(Array.isArray(cf) ? cf[0] : cf);
  const xf = h['x-forwarded-for'];
  if (xf) return String(Array.isArray(xf) ? xf[0] : xf).split(',')[0].trim();
  return remote;
}

// 读取 JSON body;非法/过大时在 res 上应答 400 并置 req._bodyRejected
function readJsonBody(req, res, limit = 1024 * 1024) {
  const chunks = [];
  let size = 0;
  return new Promise(resolve => {
    req.on('data', c => {
      if (req._bodyRejected) return; // 已应答,忽略后续数据块(避免重复写响应头)
      size += c.length;
      if (size > limit) {
        httpError(res, 400, 'bad_request', `请求体过大(限 ${Math.round(limit / 1024 / 1024)}MB)`);
        req._bodyRejected = true;
        req.resume();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (req._bodyRejected) return resolve(undefined);
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        httpError(res, 400, 'bad_request', '请求体必须是合法 JSON');
        req._bodyRejected = true;
        resolve(undefined);
      }
    });
  });
}
