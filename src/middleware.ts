import { defineMiddleware } from 'astro:middleware';

/**
 * 业务管理系统后端地址。
 *
 * 必须使用 Cloudflare 已代理（橙云）的主机名，而非裸源站 IP。
 * Cloudflare Workers 不允许直接 fetch 裸源站 IP（会返回 1003）。
 * <REDACTED_BACKEND> 已通过 Cloudflare Tunnel 指向远程 <REDACTED_PORT>，且为橙云域名，
 * Worker 访问它完全在 Cloudflare 内部路由，不会 1003。
 * 所有 /app/* 请求（登录页、订单、团队、服务、/app/api/* 接口等）均代理至此。
 */
const APP_BACKEND = 'https://<REDACTED_BACKEND>';

export const onRequest = defineMiddleware(async (context, next) => {
  const { request } = context;
  const url = new URL(request.url);

  // 将 /app* 代理到业务管理系统后端（/app/ 首页 + /app/* 子路径 + /app/api/* 接口）
  if (url.pathname === '/app' || url.pathname.startsWith('/app/')) {
    const target = new URL(url.pathname + url.search, APP_BACKEND);
    const headers = new Headers();
    const init: RequestInit = { method: request.method, headers };
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      init.body = request.body;
    }
    // 转发请求头，剔除 hop-by-hop 与由 Cloudflare 自行设置的 Host / content-length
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
