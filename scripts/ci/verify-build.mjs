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
 *  - 源码树敏感检查：敏感文件（配置/数据库/脚本/文档）不得被 git 跟踪或留在工作区，
 *    跟踪源码中不得出现生产/内网 IP、受限内部域名、可推导默认密码字面量、
 *    以及 JSON secret 键上的 32+ 位 hex 值（命中项只打印 file:line，字面量以 <REDACTED> 脱敏）
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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

/* ---------------- 0. 源码树敏感内容检查（先于产物检查执行，始终运行） ---------------- */

function gitTrackedFiles() {
  try {
    return execFileSync('git', ['ls-files', '-z'], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }).split('\0').filter(Boolean);
  } catch {
    notes.push('git ls-files 不可用，跳过“被跟踪文件”检查（仅做工作区存在性检查）');
    return [];
  }
}

// 禁止出现在公开仓库中的文件（字面量路径）
const forbiddenPathLiterals = [
  'apps/server/config.json',
  'apps/server/lioncare.db',
  'apps/server/scripts/data/lioncare.db',
  'deploy_apps.sh',
  'verify-optimizations.sh',
  'docs/deployment-summary.md',
  'docs/domain-configurations.md',
  'docs/fix-not-secure-issue.md',
  'docs/not-secure-root-cause-and-fix.md',
  'docs/apps-architecture.md',
  '移动端测试指南.md',
  '部署与优化总结.md',
];
// 禁止出现的文件（通配）
const forbiddenPathGlobs = [
  /^docs\/199-.+$/,
  /^docs\/.*confirmation.*\.md$/i,
];
const isForbiddenPath = (p) =>
  forbiddenPathLiterals.includes(p) || forbiddenPathGlobs.some((re) => re.test(p));

const trackedFiles = gitTrackedFiles();
let sourceChecks = 0;

for (const file of trackedFiles) {
  if (!isForbiddenPath(file)) continue;
  sourceChecks += 1;
  errors.push(`敏感文件被 git 跟踪：${file}`);
}

// 工作区存在性检查（含未跟踪/已被移出索引但仍在磁盘上的文件）
{
  const candidates = new Set(forbiddenPathLiterals);
  for (const dir of ['', 'docs']) {
    const abs = join(root, dir);
    if (!existsSync(abs)) continue;
    for (const name of readdirSync(abs)) candidates.add(dir ? `${dir}/${name}` : name);
  }
  for (const rel of candidates) {
    if (!isForbiddenPath(rel)) continue;
    sourceChecks += 1;
    if (existsSync(join(root, rel))) errors.push(`敏感文件存在于工作区：${rel}`);
  }
}

// 禁止出现在跟踪源码中的内容（命中只报 file:line，字面量一律 <REDACTED>）
// 拼接存放敏感片段，避免扫描规则自身命中自己。
const PW_SUFFIX = '32' + '167';
const INTERNAL_PORT_A = '321' + '22';
const INTERNAL_PORT_B = '371' + '62';
const INTERNAL_IP = '192.168.1.' + '143';
const INTERNAL_DOMAIN_A = 'lioncare.ndl' + 'tech.top';
const INTERNAL_DOMAIN_B = 'bwell.ndl' + 'tech.top';
const IPV4_RE = /(?<![\d.])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?![\d.])/g;
function lineHasForbiddenIp(line) {
  IPV4_RE.lastIndex = 0;
  let m;
  while ((m = IPV4_RE.exec(line)) !== null) {
    const oct = m.slice(1, 5).map(Number);
    if (oct.some((n) => n > 255)) continue; // 版本号之类的四段数字不算 IP
    const loopback = oct[0] === 127;
    const anyLocal = oct[0] === 0 && oct[1] === 0 && oct[2] === 0 && oct[3] === 0;
    if (!loopback && !anyLocal) return true; // 生产/内网等非本机地址一律禁止
  }
  return false;
}
const contentRules = [
  { cat: 'ip', test: lineHasForbiddenIp },
  { cat: 'ip', re: new RegExp(INTERNAL_IP.replace(/\./g, '\\.')) },
  { cat: 'internal-port', re: new RegExp(`\\b(?:${INTERNAL_PORT_A}|${INTERNAL_PORT_B})\\b`) },
  { cat: 'internal-domain', re: new RegExp(`${INTERNAL_DOMAIN_A}|${INTERNAL_DOMAIN_B}`) },
  {
    cat: 'default-password',
    re: new RegExp(`LM${PW_SUFFIX}|WF${PW_SUFFIX}|${PW_SUFFIX}`),
  },
  { cat: 'json-secret', re: /"secret"\s*:\s*"[0-9a-fA-F]{32,}"/ },
];
{
  const seen = new Set();
  let reported = 0;
  const MAX_REPORTED = 100;
  for (const file of trackedFiles) {
    if (reported >= MAX_REPORTED) break;
    let text;
    try {
      text = readFileSync(join(root, file), 'utf8');
    } catch {
      continue; // 索引中已删除但工作区不存在
    }
    if (text.includes('\0')) continue; // 二进制文件
    const lines = text.split('\n');
    for (let i = 0; i < lines.length && reported < MAX_REPORTED; i++) {
      for (const rule of contentRules) {
        const hit = rule.re ? rule.re.test(lines[i]) : rule.test(lines[i]);
        if (!hit) continue;
        const key = `${file}:${i + 1}:${rule.cat}`;
        if (seen.has(key)) continue;
        seen.add(key);
        sourceChecks += 1;
        errors.push(`敏感内容 [${rule.cat}]：${file}:${i + 1} <REDACTED>`);
        reported += 1;
      }
    }
  }
  if (reported >= MAX_REPORTED) notes.push(`敏感内容命中过多，仅报告前 ${MAX_REPORTED} 条`);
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

console.log(`构建校验：${checks} 项检查（含源码敏感检查 ${sourceChecks} 项），${routes.length} 条路由，${bundles.length} 个 JS bundle`);
notes.forEach((n) => console.log(`  · ${n}`));
if (errors.length) {
  console.error(`构建校验失败（${errors.length} 项）：`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('构建校验通过 ✓');
