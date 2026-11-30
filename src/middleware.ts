import { defineMiddleware } from 'astro:middleware';

/**
 * /app* 反向代理：目标后端地址在运行时从环境读取（不写死在仓库里）。
 * 优先级：context.env.APP_BACKEND（部署平台注入）→ import.meta.env.APP_BACKEND（构建期回退）。
 * 未配置时对 /app* 一律返回通用 502，不猜测、不回退到任何硬编码地址。
 */
function resolveBackend(context: unknown): string | undefined {
  const ctx = context as { env?: Record<string, unknown> } | null | undefined;
  const runtime = ctx?.env ?? {};
  const fromRuntime = typeof runtime.APP_BACKEND === 'string' ? runtime.APP_BACKEND.trim() : '';
  if (fromRuntime) return fromRuntime;
  const fromBuild = import.meta.env.APP_BACKEND;
  return typeof fromBuild === 'string' && fromBuild.trim() ? fromBuild.trim() : undefined;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request } = context;
  const url = new URL(request.url);

  // 将 /app* 代理到业务管理系统后端（/app/ 首页 + /app/* 子路径 + /app/api/* 接口）
  if (url.pathname === '/app' || url.pathname.startsWith('/app/')) {
    const backend = resolveBackend(context);
    if (!backend) {
      return new Response(
        JSON.stringify({ error: 'backend_unreachable', message: '业务系统暂时不可用，请稍后再试' }),
        { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } },
      );
    }
    const target = new URL(url.pathname + url.search, backend);
    const headers = new Headers();
    const init: RequestInit = { method: request.method, headers };
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      init.body = request.body;
    }
    // 转发请求头，剔除 hop-by-hop 与由上游自行设置的 Host / content-length
    for (const [key, value] of request.headers.entries()) {
      const lower = key.toLowerCase();
      if (lower === 'host' || lower === 'content-length') continue;
      headers.set(lower, value);
    }
    try {
      const upstream = await fetch(target.toString(), init);
      const headers = new Headers(upstream.headers);
      headers.delete('content-length');
      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers,
      });
    } catch {
      return new Response(
        JSON.stringify({ error: 'backend_unreachable', message: '业务系统暂时不可用，请稍后再试' }),
        { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } },
      );
    }
  }

  const response = await next();
  if (!import.meta.env.DEV) return response;

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('text/html')) return response;

  const html = await response.text();
  const stamp = Date.now();
  const patched = html.replace(/(src="\/src\/[^"]+\.css)"/g, `$1?t=${stamp}"`);
  if (patched === html) return new Response(html, response);

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  return new Response(patched, { status: response.status, statusText: response.statusText, headers });
});
