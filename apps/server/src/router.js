// 极简路由:支持 "GET /api/users/:id" 风格,参数提取 + JSON 响应助手
export class Router {
  routes = [];

  add(method, pattern, handler) {
    const keys = [];
    const regex = new RegExp('^' + pattern.replace(/:[^/]+/g, m => {
      keys.push(m.slice(1));
      return '([^/]+)';
    }) + '$');
    this.routes.push({ method, regex, keys, handler });
    return this;
  }

  // 返回 { params } 或 null
  match(method, path) {
    for (const r of this.routes) {
      if (r.method !== method) continue;
      const m = path.match(r.regex);
      if (!m) continue;
      const params = {};
      r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
      return { params, handler: r.handler };
    }
    return null;
  }
}

// JSON 响应助手(ctx: { res, status, body, db, config, sid })
export function json(res, code, obj) {
  const text = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(text);
}

export function httpError(res, code, error, message) {
  json(res, code, { error, message });
}
