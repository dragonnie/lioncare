#!/usr/bin/env node
/**
 * verify-live.mjs — 部署后公网冒烟校验。
 * 只读 GET，不向生产库写入任何数据；用随机 query 绕过 CDN HTML 缓存。
 */
import assert from 'node:assert/strict';

const base = (process.env.SITE_URL ?? 'https://www.bwell.com.sg').replace(/\/$/, '');
const expectApp = (process.env.EXPECT_APP ?? '1') !== '0';
const expectedBuildId = (process.env.EXPECT_BUILD_ID ?? '').trim();
const nonce = Date.now();
const routes = ['/', '/zh/', '/zh/solutions/', '/zh/network/', '/zh/pricing/', '/zh/about/', '/zh/team/',
  '/en/', '/en/solutions/', '/en/network/', '/en/pricing/', '/en/about/', '/en/team/', '/ci-test/'];

const errors = [];
async function check(name, fn) {
  try {
    const detail = await fn();
    console.log(`  ✓ ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    errors.push(`${name}: ${err.message}`);
    console.error(`  ✗ ${name}: ${err.message}`);
  }
}

async function get(path) {
  return fetch(`${base}${path}${path.includes('?') ? '&' : '?'}ci=${nonce}`, {
    headers: { 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(20_000),
  });
}

console.log(`公网校验：${base}（业务系统：${expectApp ? '是' : '否'}）`);
for (const route of routes) {
  await check(`页面 ${route}`, async () => {
    const r = await get(route);
    assert.equal(r.status, 200, `HTTP ${r.status}`);
    const html = await r.text();
    const isRedirect = /http-equiv=["']refresh["']|location\.replace\(/.test(html);
    if (!isRedirect) assert.match(html, /<h1[\s>]/, '缺少 h1');
    assert.match(html, /<title>[^<]+<\/title>/, '缺少 title');
    if (route === '/ci-test/' && expectedBuildId) {
      assert.ok(html.includes(expectedBuildId), `CI 测试页未包含期望构建 SHA ${expectedBuildId}`);
    }
    return `HTTP ${r.status}`;
  });
}

await check('CI canary 静态资源', async () => {
  const r = await get('/ci-test/pipeline-check.svg');
  assert.equal(r.status, 200, `HTTP ${r.status}`);
  assert.match(r.headers.get('content-type') ?? '', /image\/svg\+xml/);
});

if (expectApp) {
  await check('业务系统 /app/', async () => {
    const r = await get('/app/');
    assert.equal(r.status, 200, `HTTP ${r.status}`);
    const html = await r.text();
    assert.match(html, /<div id="root">/, '缺少 #root');
    assert.match(html, /\/app\/assets\//, '缺少 /app/assets/ 引用');
  });
  await check('健康检查 /app/api/health', async () => {
    const r = await get('/app/api/health');
    assert.equal(r.status, 200, `HTTP ${r.status}`);
    const body = await r.json();
    assert.equal(body.ok, true);
  });
  await check('根路径不暴露 /api/health', async () => {
    const r = await get('/api/health');
    assert.equal(r.status, 404, `HTTP ${r.status}`);
  });
  await check('线上询价脚本提交到 /app/api/lead', async () => {
    const r = await get('/zh/pricing/');
    assert.equal(r.status, 200);
    const html = await r.text();
    assert.match(html, /inquiry-toast-layer/, '缺少 toast 样式');
    const scripts = [...new Set([...html.matchAll(/src="(\/_astro\/[^"?]+\.js)"/g)].map((m) => m[1]))];
    assert.ok(scripts.length > 0, 'pricing 页没有打包脚本');

    const seen = new Set();
    let found = false;
    let rootLeak = false;
    const queue = [...scripts];
    while (queue.length && seen.size < 12) {
      const src = queue.shift();
      if (seen.has(src)) continue;
      seen.add(src);
      const res = await get(src);
      if (!res.ok) continue;
      const js = await res.text();
      if (/["'`]\/app\/api\/lead["'`]/.test(js)) found = true;
      if (/["'`]\/api\/lead["'`]/.test(js)) rootLeak = true;
      for (const m of js.matchAll(/from"(\.\/inquiry\.[A-Za-z0-9_-]+\.js)"/g)) {
        queue.push(`/_astro/${m[1].slice(2)}`);
      }
    }
    assert.ok(!rootLeak, '线上 bundle 仍有根路径 /api/lead');
    assert.ok(found, `未在 bundle 中找到 /app/api/lead（检查了 ${seen.size} 个文件）`);
    return `${seen.size} 个 bundle`;
  });
}

if (errors.length) {
  console.error(`公网校验失败（${errors.length} 项）：`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('公网校验通过 ✓');
