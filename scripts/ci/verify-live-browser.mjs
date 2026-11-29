#!/usr/bin/env node
/**
 * verify-live-browser.mjs — 部署后的真实浏览器冒烟。
 * 重点验证 /ci-test/ 页面展示的构建 SHA 与本次 workflow 一致，
 * 并检查官网/admin 关键页面在桌面与手机视口下的渲染。
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const base = (process.env.SITE_URL ?? 'https://www.bwell.com.sg').replace(/\/$/, '');
const expectedBuildId = (process.env.EXPECT_BUILD_ID ?? '').trim();
const expectApp = (process.env.EXPECT_APP ?? '1') !== '0';
const shotsDir = resolve(process.env.CI_SHOTS_DIR ?? '.ci-artifacts/live');
const nonce = Date.now();

const errors = [];
function check(ok, msg) {
  if (!ok) {
    errors.push(msg);
    console.error(`  ✗ ${msg}`);
  }
}

let browser;
try {
  mkdirSync(shotsDir, { recursive: true });
  browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const pageErrors = [];
  const badResponses = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message).slice(0, 200)));
  page.on('response', (r) => {
    if (!r.url().startsWith(base)) return;
    const path = r.url().replace(base, '');
    if (path.startsWith('/app/api/')) return; // 登录页的 401 属于预期
    if (r.status() >= 400) badResponses.push(`${r.status()} ${path}`);
  });

  console.log(`线上浏览器校验：${base}`);

  const visit = async (path, width, height = 900) => {
    await page.setViewportSize({ width, height: width < 700 ? 844 : height });
    const resp = await page.goto(`${base}${path}${path.includes('?') ? '&' : '?'}ci=${nonce}`, {
      waitUntil: 'load',
      timeout: 30_000,
    });
    return resp?.status();
  };

  for (const width of [390, 1440]) {
    const status = await visit('/ci-test/', width);
    check(status === 200, `/ci-test/ @${width} 返回 ${status}`);
    const info = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      body: document.body.innerText,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      buildId: document.getElementById('build-id')?.textContent?.trim() ?? '',
    }));
    check(/发布链路验证页/.test(info.h1), `/ci-test/ @${width} h1 异常：${info.h1}`);
    check(info.overflow <= 2, `/ci-test/ @${width} 横向溢出 ${info.overflow}px`);
    if (expectedBuildId) {
      check(info.buildId === expectedBuildId, `/ci-test/ @${width} Build SHA 不匹配：${info.buildId} != ${expectedBuildId}`);
      check(info.body.includes(expectedBuildId), `/ci-test/ @${width} 页面未展示期望 SHA`);
    }
    await page.screenshot({ path: join(shotsDir, `ci-test-${width}.png`) });
  }

  const asset = await page.request.get(`${base}/ci-test/pipeline-check.svg?ci=${nonce}`);
  check(asset.status() === 200, `/ci-test/pipeline-check.svg 返回 ${asset.status()}`);
  check(/image\/svg\+xml/.test(asset.headers()['content-type'] ?? ''), 'CI 静态资源 content-type 不是 svg');

  for (const path of ['/zh/', '/en/', '/zh/pricing/']) {
    const status = await visit(path, 1440);
    check(status === 200, `${path} 返回 ${status}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(overflow <= 2, `${path} 横向溢出 ${overflow}px`);
  }

  if (expectApp) {
    const status = await visit('/app/', 1440);
    check(status === 200, `/app/ 返回 ${status}`);
    const mounted = await page.evaluate(() => (document.querySelector('#root')?.children.length ?? 0) > 0);
    check(mounted, '/app/ 未挂载 React 应用');
  }

  check(pageErrors.length === 0, `页面 JS 异常：${pageErrors.slice(0, 5).join(' | ')}`);
  check(badResponses.length === 0, `线上资源失败：${badResponses.slice(0, 5).join(' | ')}`);

  if (errors.length) {
    console.error(`线上浏览器校验失败（${errors.length} 项）`);
    process.exitCode = 1;
  } else {
    console.log('线上浏览器校验通过 ✓');
  }
} finally {
  if (browser) await browser.close();
}
