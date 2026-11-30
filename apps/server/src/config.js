// 加载 config.json;auth.secret 只从环境变量 LIONCARE_AUTH_SECRET 或配置文件读取。
// 缺失或长度不足 32 位时直接抛错(fail-closed),绝不自动生成、绝不写回磁盘。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MIN_SECRET_LEN = 32;

export function loadConfig() {
  const cfgPath = fileURLToPath(new URL('../config.json', import.meta.url));
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  const fromEnv = process.env.LIONCARE_AUTH_SECRET;
  const secret = (fromEnv !== undefined && fromEnv !== '') ? fromEnv : (cfg.auth?.secret ?? '');
  if (typeof secret !== 'string' || secret.length < MIN_SECRET_LEN) {
    throw new Error(
      `auth.secret 缺失或长度不足 ${MIN_SECRET_LEN} 位:请设置环境变量 LIONCARE_AUTH_SECRET,`
      + `或在 apps/server/config.json 的 auth.secret 中配置(参考 config.example.json)。`
      + '为安全起见服务拒绝启动。'
    );
  }
  cfg.auth = { ...(cfg.auth ?? {}), secret };
  return cfg;
}
