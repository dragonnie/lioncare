// 加载 config.json;auth.secret 为空时自动生成并写回(每环境独立密钥)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export function loadConfig() {
  const cfgPath = fileURLToPath(new URL('../config.json', import.meta.url));
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  if (!cfg.auth?.secret) {
    cfg.auth.secret = randomBytes(32).toString('hex');
    writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
    console.log('[auth] 已生成新 auth.secret 并写回 config.json');
  }
  return cfg;
}
