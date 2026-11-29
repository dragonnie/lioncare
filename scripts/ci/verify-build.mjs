#!/usr/bin/env node
/**
 * verify-build.mjs — 构建产物静态契约校验（不依赖网络/浏览器）
 *
 * 校验：
 *  - 中英路由一一对应，且每个路由都有 dist 产物
 *  - HTML 基本结构（lang/title/h1）与站内链接/本地资源均可在 dist 中解析
 *  - 询价表单打包后确实提交到 /app/api/lead，且没有退回根路径 /api/lead
 *  - admin SPA 构建产物以 /app/ 为 base，资源引用可解析
 *  - dist 中没有环境变量/密钥/服务端配置等敏感文件
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const root = process.cwd();
const siteDist = resolve(root, process.env.SITE_DIST ?? 'dist');
const adminDist = resolve(root, process.env.ADMIN_DIST ?? 'apps/admin/dist');
const pagesDir = resolve(root, process.env.PAGES_DIR ?? 'src/pages');

const errors = [];
const notes = [];
let checks = 0;

function read(file) {
  return readFileSync(file, 'utf8');
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function check(condition, message) {
  checks += 1;
  if (!condition) errors.push(message);
}

function routeToHtml(route) {
  if (route === '/') return join(siteDist, 'index.html');
  return join(siteDist, route.slice(1), 'index.html');
}

function localTarget(ref) {
  if (!ref.startsWith('/')) return null;
  const path = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (!path.startsWith('/')) return null;
  if (path === '/app' || path.startsWith('/app/')) return null; // admin 单独校验
  if (path.startsWith('/api/') || path.startsWith('/uploads/')) return null;
  const rel = path === '/' ? 'index.html' : path.slice(1);
  const direct = join(siteDist, rel);
  if (/\.[a-z0-9]+$/i.test(rel)) return direct;
  return [join(direct, 'index.html'), `${direct}.html`];
}

function refsFromHtml(html) {
  const refs = new Set();
  for (const m of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) refs.add(m[1]);
  return refs;
}

// 1. 必要产物
for (const [label, file] of [
  ['站点根页面', join(siteDist, 'index.html')],
  ['中文首页', join(siteDist, 'zh/index.html')],
  ['英文首页', join(siteDist, 'en/index.html')],
  ['Worker 入口', join(siteDist, '_worker.js/index.js')],
  ['路由清单', join(siteDist, '_routes.json')],
  ['admin 入口', join(adminDist, 'index.html')],
]) {
  check(existsSync(file), `缺少构建产物：${label} (${relative(root, file)})`);
}
if (errors.length) {
  console.error('构建产物不完整，无法继续校验：');
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}

// 2. 路由与 HTML 契约
const pageFiles = walk(pagesDir).filter((f) => f.endsWith('.astro'));
const routes = pageFiles.map((f) => {
  const rel = relative(pagesDir, f).split(sep).join('/');
  const clean = rel.replace(/\/index\.astro$/, '').replace(/\.astro$/, '');
  return clean === 'index' ? '/' : `/${clean}/`;
}).sort();
check(routes.includes('/zh/') && routes.includes('/en/'), '缺少 zh/en 首页路由');

const zhRoutes = routes.filter((r) => r.startsWith('/zh/')).map((r) => r.slice(4));
const enRoutes = routes.filter((r) => r.startsWith('/en/')).map((r) => r.slice(4));
check(
  JSON.stringify(zhRoutes) === JSON.stringify(enRoutes),
  `中英路由不匹配：zh=${zhRoutes.join(',')} en=${enRoutes.join(',')}`,
);

const missingAssets = new Set();
for (const route of routes) {
  const htmlFile = routeToHtml(route);
  if (!existsSync(htmlFile)) {
    errors.push(`路由 ${route} 没有构建产物 ${relative(root, htmlFile)}`);
    continue;
  }
  const html = read(htmlFile);
  check(/<html[^>]+lang=["'](zh|en)/.test(html), `${route} 缺少 <html lang="zh|en">`);
  check(/<title>[^<]+<\/title>/.test(html), `${route} 缺少 <title>`);
  const isRedirect = /http-equiv=["']refresh["']|location\.replace\(/.test(html);
  if (isRedirect) notes.push(`${route} 是重定向页，跳过 h1 检查`);
  else check(/<h1[\s>]/.test(html), `${route} 缺少 <h1>`);

  for (const ref of refsFromHtml(html)) {
    const target = localTarget(ref);
    if (!target) continue;
    const candidates = Array.isArray(target) ? target : [target];
    if (!candidates.some(existsSync)) missingAssets.add(`${route} -> ${ref}`);
  }
}
for (const miss of missingAssets) errors.push(`站内引用无法在 dist 中解析：${miss}`);

// 3. 询价表单提交路径（按构建后的 bundle 校验，而不是只看源码）
const bundles = walk(siteDist).filter((f) => f.endsWith('.js') && f.split(sep).includes('_astro'));
check(bundles.length > 0, 'dist/_astro 下没有找到 JS bundle');
const leadPath = /["'`]\/app\/api\/lead["'`]/;
const rootLeadPath = /["'`]\/api\/lead["'`]/;
check(
  bundles.some((f) => leadPath.test(read(f))),
  '构建后的 JS 中没有 /app/api/lead（询价表单可能没有打包）',
);
const leaked = bundles.filter((f) => rootLeadPath.test(read(f)));
check(leaked.length === 0, `发现旧的根路径 /api/lead：${leaked.map((f) => relative(root, f)).join(', ')}`);

// 4. admin SPA base
const adminHtml = read(join(adminDist, 'index.html'));
check(/["']\/app\/assets\//.test(adminHtml), 'admin index.html 没有引用 /app/assets/ 资源');
check(/<div id="root">/.test(adminHtml), 'admin index.html 缺少 #root 挂载点');
for (const ref of refsFromHtml(adminHtml)) {
  if (!ref.startsWith('/app/')) continue;
  const file = join(adminDist, ref.slice('/app/'.length));
  check(existsSync(file), `admin 资源不存在：${ref}`);
}

// 5. CI canary 页面与静态资源
const ciTestFile = join(siteDist, 'ci-test/index.html');
check(existsSync(ciTestFile), '缺少 /ci-test/ 构建产物');
if (existsSync(ciTestFile)) {
  const html = read(ciTestFile);
  check(/Build SHA/.test(html), '/ci-test/ 缺少 Build SHA 信息');
  check(/\/ci-test\/pipeline-check\.svg/.test(html), '/ci-test/ 未引用 pipeline-check.svg');
  check(existsSync(join(siteDist, 'ci-test/pipeline-check.svg')), '缺少 /ci-test/pipeline-check.svg');
}

// 6. 敏感文件不进产物
const forbidden = [/(^|\/)\.env(\.|$)/, /(^|\/)config\.json$/, /\.key$/, /auth\.secret/, /(^|\/)node_modules\//];
const allFiles = [...walk(siteDist), ...walk(adminDist)];
for (const file of allFiles) {
  const rel = relative(root, file).split(sep).join('/');
  check(!forbidden.some((re) => re.test(rel)), `构建产物包含敏感文件：${rel}`);
}

console.log(`构建校验：${checks} 项检查，${routes.length} 条路由，${bundles.length} 个 JS bundle`);
notes.forEach((n) => console.log(`  · ${n}`));
if (errors.length) {
  console.error(`构建校验失败（${errors.length} 项）：`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('构建校验通过 ✓');
