// 服务入口:装配 HTTP 服务(API + 静态托管 + 鉴权中间件)
import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { verifyToken } from './auth.js';
import { buildApiRouter, serveStatic } from './routes.js';
import { json, httpError } from './router.js';
import { dataDir, adminDistDir, pathIn } from './util.js';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';

export function startServer() {
  const config = loadConfig();
  const db = openDb(dataDir(config));
  const { router } = buildApiRouter(config);

  const publicPaths = new Set([
    '/api/health',
    '/api/auth/salespeople',
    '/api/auth/login',
    '/api/auth/wecom/login',
  ]);

  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
    '.map': 'application/json',
  };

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

    // ---------------- API ----------------
    if (path.startsWith('/api/')) {
      if (!['GET', 'POST', 'PUT', 'DELETE'].includes(method))
        return httpError(res, 405, 'bad_request', '不支持的请求方法');
      const m = router.match(method, path);
      if (!m) return httpError(res, 404, 'not_found', '接口不存在');

      const ctx = { req, res, params: m.params, query: url.searchParams, db, config };
      if (!publicPaths.has(path)) {
        const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
        const payload = verifyToken(token, config.auth.secret);
        if (!payload) return httpError(res, 401, 'unauthorized', '登录已失效,请重新登录');
        ctx.sid = payload.sid;
      }
      if (method === 'POST' || method === 'PUT') {
        ctx.body = await readJsonBody(req, res);
        if (req._bodyRejected) return; // readJsonBody 已应答
      }
      return m.handler(ctx);
    }

    if (method !== 'GET' && method !== 'HEAD')
      return httpError(res, 405, 'bad_request', '不支持的请求方法');

    // ---------------- /uploads(二维码等用户文件)----------------
    if (path.startsWith('/uploads/')) {
      const root = join(dataDir(config), 'uploads');
      const file = pathIn(root, path.slice('/uploads/'.length));
      if (!file || !existsSync(file)) return httpError(res, 404, 'not_found', '文件不存在');
      return serveStatic(res, file, MIME[extname(file).toLowerCase()] ?? 'application/octet-stream');
    }

    // ---------------- 静态托管 admin dist(SPA fallback)----------------
    const distRoot = adminDistDir(config);
    if (!existsSync(join(distRoot, 'index.html')))
      return httpError(res, 404, 'not_found', '业务系统前端尚未构建(apps/admin/dist 不存在)');
    const rel = path === '/' ? 'index.html' : path.slice(1);
    const file = pathIn(distRoot, rel);
    if (file && existsSync(file))
      return serveStatic(res, file, MIME[extname(file).toLowerCase()] ?? 'application/octet-stream');
    return serveStatic(res, join(distRoot, 'index.html'), MIME['.html']);
  }

  server.listen(config.port, config.host ?? '127.0.0.1', () => {
    console.log(`[lioncare-app] listening on http://${config.host ?? '127.0.0.1'}:${config.port}`);
  });
  server.on('clientError', (_err, socket) => socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'));
  return server;
}

// 读取 JSON body(限 1MB);非法/过大时在 res 上应答 400 并置 req._bodyRejected
function readJsonBody(req, res) {
  const chunks = [];
  let size = 0;
  return new Promise(resolve => {
    req.on('data', c => {
      size += c.length;
      if (size > 1024 * 1024) {
        httpError(res, 400, 'bad_request', '请求体过大(限 1MB)');
        req._bodyRejected = true;
        req.resume();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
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
