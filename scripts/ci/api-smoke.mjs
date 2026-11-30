#!/usr/bin/env node
/**
 * api-smoke.mjs — 在临时目录启动真实 apps/server，验证业务 API 契约。
 * 使用临时 SQLite 数据库；不触碰线上/本地已有数据。
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join, relative, resolve, sep } from 'node:path';

const root = process.cwd();
const serverSrc = resolve(root, 'apps/server');
const runtimeRoot = resolve(root, '.ci-runtime');
const workDir = join(runtimeRoot, `api-${process.pid}`);
const serverDir = join(workDir, 'server');

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// CI 专用测试密钥(仅本地临时服务使用,非生产值):
// 配置文件中保留测试字面量 ci-only-secret;服务端要求密钥 ≥32 位,
// 启动时经 LIONCARE_AUTH_SECRET 覆盖为补齐后的同源值。
const CI_AUTH_SECRET = 'ci-only-secret'.padEnd(32, '-');

async function freePort() {
  return new Promise((resolvePort, reject) => {
    const probe = createServer();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolvePort(port));
    });
  });
}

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

let child;
try {
  mkdirSync(workDir, { recursive: true });
  cpSync(serverSrc, serverDir, {
    recursive: true,
    filter: (src) => {
      const rel = relative(serverSrc, src).split(sep).join('/');
      if (!rel) return true;
      if (rel === 'data' || rel.startsWith('data/')) return false;
      if (rel === 'node_modules' || rel.startsWith('node_modules/')) return false;
      if (/config\.json$/.test(rel) || /\.db(-wal|-shm)?$/.test(rel)) return false;
      return true;
    },
  });

  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  writeFileSync(join(serverDir, 'config.json'), JSON.stringify({
    port,
    host: '127.0.0.1',
    auth: { secret: 'ci-only-secret', tokenTtlDays: 7 },
    wecom: { enabled: false, mode: 'dev', corpId: '', agentId: '', secret: '' },
    paths: { dataDir: 'data', adminDist: '../admin-dist', siteDist: '../../dist' },
  }, null, 2) + '\n');

  let stdout = '';
  let stderr = '';
  child = spawn(process.execPath, [join(serverDir, 'server.js')], {
    cwd: serverDir,
    env: { ...process.env, NODE_NO_WARNINGS: '1', LIONCARE_AUTH_SECRET: CI_AUTH_SECRET },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (c) => { stdout += c.toString(); });
  child.stderr.on('data', (c) => { stderr += c.toString(); });

  let ready = false;
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${base}/app/api/health`);
      if (r.ok) { ready = true; break; }
    } catch { /* server not up yet */ }
    await delay(120);
  }
  assert.ok(ready, `服务未能在 15s 内启动：${stdout}\n${stderr}`);

  const post = (path, body, headers = {}) => fetch(`${base}/app${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

  console.log('API 契约校验：');
  await check('健康检查 /app/api/health', async () => {
    const r = await fetch(`${base}/app/api/health`);
    assert.equal(r.status, 200);
    const body = await r.json();
    assert.equal(body.ok, true);
    return `HTTP ${r.status}`;
  });
  await check('根路径不暴露 /api/health', async () => {
    const r = await fetch(`${base}/api/health`);
    assert.equal(r.status, 404);
    return `HTTP ${r.status}`;
  });
  await check('官网询价 POST /app/api/lead', async () => {
    const r = await post('/api/lead', { name: 'CI 校验', phone: '+65 9000 1234' });
    assert.equal(r.status, 201);
    const body = await r.json();
    assert.equal(body.ok, true);
    return `HTTP ${r.status}`;
  });
  await check('重复手机号返回 409 + submittedAt', async () => {
    const r = await post('/api/lead', { name: 'CI 校验', phone: '+65 9000 1234' });
    assert.equal(r.status, 409);
    const body = await r.json();
    assert.equal(body.error, 'conflict');
    assert.ok(body.submittedAt, '缺少 submittedAt');
    return `HTTP ${r.status}`;
  });
  await check('非法询价参数返回 400', async () => {
    const r = await post('/api/lead', { name: '', phone: 'x' });
    assert.equal(r.status, 400);
    return `HTTP ${r.status}`;
  });
  await check('未登录访问 /app/api/users 返回 401', async () => {
    const r = await fetch(`${base}/app/api/users`);
    assert.equal(r.status, 401);
    return `HTTP ${r.status}`;
  });
  await check('企微登录骨架返回 403', async () => {
    const r = await post('/api/auth/wecom/login', {});
    assert.equal(r.status, 403);
    return `HTTP ${r.status}`;
  });
  await check('seed 账号可登录并访问 /auth/me', async () => {
    const m = stdout.match(/^\s*李明:\s*(\S+)/m);
    assert.ok(m, '启动日志中没有 seed 密码');
    const r = await post('/api/auth/login', { account: '李明', password: m[1] });
    const text = await r.text();
    assert.equal(r.status, 200, `登录失败：${text}`);
    const { token } = JSON.parse(text);
    assert.ok(token, '响应中没有 token');
    const me = await fetch(`${base}/app/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(me.status, 200);
    const meBody = await me.json();
    assert.equal(meBody.name, '李明');
    return `level=${meBody.level}`;
  });

  if (errors.length) {
    console.error(`API 契约校验失败（${errors.length} 项）：`);
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exitCode = 1;
  } else {
    console.log('API 契约校验通过 ✓');
  }
} finally {
  if (child && !child.killed) child.kill('SIGTERM');
  rmSync(workDir, { recursive: true, force: true });
}
