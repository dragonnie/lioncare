import { defineMiddleware } from 'astro:middleware';

/**
 * 开发期专用：为 <script src="/src/styles/*.css"> 追加时间戳。
 *
 * 背景：dev 服务经 Cloudflare 隧道（lioncare-dev.ndltech.top）暴露时，Cloudflare
 * 会把 .css 静态资源按 max-age=14400 缓存（忽略来源的 Cache-Control: no-cache），
 * 于是改完样式后浏览器仍执行旧的 CSS 模块，看起来像「改动没生效」。
 * 每次 HTML 响应把样式模块 URL 换成新 key，可强制拿到最新 CSS。
 * 生产构建不经过此逻辑（仅 dev 生效）。
 */
export const onRequest = defineMiddleware(async (_context, next) => {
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
