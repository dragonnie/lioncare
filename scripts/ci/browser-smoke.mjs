#!/usr/bin/env node
/**
 * browser-smoke.mjs — 用 Playwright 在真实浏览器里验证构建产物。
 *
 * 本地起一个只用于测试的 HTTP 服务：官网 dist + admin dist + 询价 API stub，
 * 不接触生产数据库。覆盖中英全部路由 × 4 个视口、移动导航、询价表单成功/重复、
 * admin 登录页响应式与控制台错误，并输出关键截图供 CI artifact 查看。
 */
import { createReadStream, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const siteDist = resolve(root, process.env.SITE_DIST ?? 'dist');
const adminDist = resolve(root, process.env.ADMIN_DIST ?? 'apps/admin/dist');
const shotsDir = resolve(root, process.env.CI_SHOTS_DIR ?? '.ci-artifacts/screenshots');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff', '.woff2': 'font/woff2',
};

const routes = [];
function collectRoutes(dir, prefix = '') {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) collectRoutes(full, `${prefix}/${name}`);
    else if (name === 'index.astro') routes.push(`${prefix}/`);
  }
}
collectRoutes(resolve(root, 'src/pages'));
routes.sort();

const errors = [];
function fail(msg) {
  errors.push(msg);
  console.error(`  ✗ ${msg}`);
}
function check(ok, msg) {
  if (!ok) fail(msg);
}

function sendFile(res, file, cache = 'no-store') {
  const ext = file.slice(file.lastIndexOf('.')).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': cache,
  });
  createReadStream(file).pipe(res);
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(payload);
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { return {}; }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = decodeURIComponent(url.pathname);

    if (path === '/app/api/health') return sendJson(res, 200, { ok: true, db: 'stub' });
    if (path === '/app/api/lead' && req.method === 'POST') {
      const body = await readBody(req);
      const phone = String(body.phone ?? '').trim();
      if (!String(body.name ?? '').trim() || !/^[+\d][\d\s-]{5,20}$/.test(phone))
        return sendJson(res, 400, { error: 'bad_request' });
      if (server.leads.has(phone))
        return sendJson(res, 409, { error: 'conflict', submittedAt: new Date().toISOString() });
      server.leads.add(phone);
      return sendJson(res, 201, { ok: true, id: server.leads.size });
    }

    const rootDir = path === '/app' || path.startsWith('/app/') ? adminDist : siteDist;
    const rel = rootDir === adminDist ? (path === '/app' ? '' : path.slice('/app'.length)) : path;
    let file = join(rootDir, rel === '/' || rel === '' ? 'index.html' : rel.slice(1));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (existsSync(file) && statSync(file).isFile()) {
      return sendFile(res, file, rel.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-store');
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('not found');
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});
server.leads = new Set();

let browser;
try {
  mkdirSync(shotsDir, { recursive: true });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const pageErrors = [];
  const badResponses = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message).slice(0, 200)));
  page.on('response', (r) => {
    const path = r.url().replace(base, '');
    if (path.startsWith('/app/api/')) return; // API 状态在表单断言中单独校验
    if (r.status() >= 400 && r.url().startsWith(base)) badResponses.push(`${r.status()} ${path}`);
  });

  console.log(`浏览器校验：${routes.length} 条路由 × 4 个视口`);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    for (const route of routes) {
      const resp = await page.goto(`${base}${route}?ci=1`, { waitUntil: 'load', timeout: 30_000 });
      check(resp?.status() === 200, `${route} @${width} 返回 ${resp?.status()}`);
      const info = await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        const cs = h1 ? getComputedStyle(h1) : null;
        return {
          lang: document.documentElement.lang,
          h1Ok: !!h1 && cs.display !== 'none' && cs.visibility !== 'hidden' && h1.getBoundingClientRect().height > 0,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      check(info.h1Ok, `${route} @${width} 的 h1 不可见`);
      check(info.overflow <= 2, `${route} @${width} 横向溢出 ${info.overflow}px`);
      check(['zh', 'en'].includes(info.lang), `${route} @${width} html lang 异常：${info.lang}`);
    }
  }

  // 移动端导航
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/zh/?nav=1`, { waitUntil: 'load' });
  const toggle = page.locator('#site-nav-toggle');
  if (await toggle.count()) {
    // 真实用户点的是 label（checkbox 被 label 覆盖）
    const label = page.locator('label.nav-toggle[for="site-nav-toggle"]');
    if (await label.count()) await label.click();
    else await toggle.check({ force: true });
    await page.waitForTimeout(300);
    const links = await page.locator('.site-nav__list a:visible').count();
    check(links >= 5, `移动端导航展开后可见链接仅 ${links} 个`);
  } else {
    fail('找不到移动端导航开关 #site-nav-toggle');
  }

  // 询价表单：成功 + 重复
  await page.goto(`${base}/zh/pricing/?form=1`, { waitUntil: 'load' });
  const phone = '+65 9000 1234';
  await page.fill('#inquire-name-inline', 'CI 校验');
  await page.fill('#inquire-phone-inline', phone);
  await page.click('#inquiry-form-inline button[type="submit"]');
  await page.locator('.inquiry-toast--ok .inquiry-toast__msg').waitFor({ state: 'visible', timeout: 5_000 });
  await page.fill('#inquire-name-inline', 'CI 校验');
  await page.fill('#inquire-phone-inline', phone);
  await page.click('#inquiry-form-inline button[type="submit"]');
  await page.locator('.inquiry-toast--dup .inquiry-toast__msg').waitFor({ state: 'visible', timeout: 5_000 });

  // admin 登录页响应式
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    const resp = await page.goto(`${base}/app/?ci=1`, { waitUntil: 'load' });
    check(resp?.status() === 200, `/app/ @${width} 返回 ${resp?.status()}`);
    const admin = await page.evaluate(() => ({
      title: document.title,
      mounted: (document.querySelector('#root')?.children.length ?? 0) > 0,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    check(admin.mounted, `/app/ @${width} 未挂载 React 应用`);
    check(/lioncare/i.test(admin.title), `/app/ @${width} 标题异常：${admin.title}`);
    check(admin.overflow <= 2, `/app/ @${width} 横向溢出 ${admin.overflow}px`);
  }

  // 截图 artifact
  for (const [route, width, name] of [
    ['/zh/', 390, 'zh-home-mobile.png'],
    ['/zh/', 1440, 'zh-home-desktop.png'],
    ['/zh/pricing/', 390, 'zh-pricing-mobile.png'],
    ['/app/', 390, 'admin-login-mobile.png'],
  ]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.goto(`${base}${route}`, { waitUntil: 'load' });
    await page.screenshot({ path: join(shotsDir, name) });
  }

  check(pageErrors.length === 0, `页面 JS 异常：${pageErrors.slice(0, 5).join(' | ')}`);
  check(badResponses.length === 0, `本地资源加载失败：${badResponses.slice(0, 5).join(' | ')}`);

  if (errors.length) {
    console.error(`浏览器校验失败（${errors.length} 项）：`);
    process.exitCode = 1;
  } else {
    console.log('浏览器校验通过 ✓');
  }
} finally {
  if (browser) await browser.close();
  await new Promise((r) => server.close(r));
}
