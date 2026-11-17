// SQLite 封装(node:sqlite)—— 建表、幂等 seed
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { defaultPasswordFor } from './pwdefault.js';
import { hashPassword, isHashed, randomPassword } from './auth.js';

export function openDb(dataDirPath) {
  mkdirSync(dataDirPath, { recursive: true });
  const db = new DatabaseSync(join(dataDirPath, 'lioncare.db'));
  db.exec('PRAGMA journal_mode = WAL;');
  migrate(db);
  seed(db);
  initPasswords(db);
  warnWeakPasswords(db);
  return db;
}

function migrate(db) {
  // 原有表（保持不变）
  db.exec(`
    CREATE TABLE IF NOT EXISTS salespeople (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      wecom_userid TEXT,
      wecom_qr TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      wecom TEXT,
      address TEXT,
      source TEXT,
      remark TEXT,
      created_by INTEGER REFERENCES salespeople(id),
      created_at TEXT,
      updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      unit TEXT NOT NULL DEFAULT '元',
      active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      order_no TEXT UNIQUE NOT NULL,
      user_id INTEGER REFERENCES users(id),
      service_id INTEGER REFERENCES services(id),
      amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      note TEXT,
      created_by INTEGER REFERENCES salespeople(id),
      created_at TEXT,
      updated_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_service ON orders(service_id);
  `);

  // 兼容旧库：业务员表补齐 phone 列
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN phone TEXT');
  } catch {
    /* 列已存在 */
  }

  // 兼容旧库：业务员表补齐 password 列
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN password TEXT');
  } catch {
    /* 列已存在 */
  }

  // 兼容旧库：登录失败计数与锁定截止时间(防口令爆破,持久化,进程重启仍生效)
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN failed_attempts INTEGER DEFAULT 0');
  } catch {
    /* 列已存在 */
  }
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN locked_until TEXT');
  } catch {
    /* 列已存在 */
  }

  // 兼容旧库：业务员表补齐 level 列
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN level INTEGER');
  } catch {
    /* 列已存在 */
  }

  // 场景 A:全新旧库(level IS NULL,旧 L3 时代迁移)→ 回填 id=1 → L4,其余 → L1
  db.prepare('UPDATE salespeople SET level = CASE WHEN id = 1 THEN 4 ELSE 1 END WHERE level IS NULL').run();

  // 场景 B:已升级过的旧库(旧 L3 时代,id=1 level=3 非 NULL,且尚未升 L4)
  //   用 user_version 标记:2 = L4 迁移已执行;幂等,重启不重复触发
  const uv = db.prepare('PRAGMA user_version').get();
  const uvNum = Number(uv?.user_version ?? 0);
  if (uvNum < 2) {
    db.prepare('UPDATE salespeople SET level = 4 WHERE id = 1 AND level = 3').run();
    db.exec('PRAGMA user_version = 2');
  }

  // 兼容旧库：用户表补齐 owner_id 列
  try {
    db.exec('ALTER TABLE users ADD COLUMN owner_id INTEGER REFERENCES salespeople(id)');
  } catch {
    /* 列已存在 */
  }
  db.prepare('UPDATE users SET owner_id = created_by WHERE owner_id IS NULL').run();
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_owner ON users(owner_id)');

  // ===== 新增：团队和渠道系统 =====

  // 1. teams 表（团队）
  db.exec(`
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );
  `);

  // 2. channels 表（渠道）
  db.exec(`
    CREATE TABLE IF NOT EXISTS channels (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );
  `);

  // 3. salespeople_teams 多对多关联表
  db.exec(`
    CREATE TABLE IF NOT EXISTS salespeople_teams (
      salesperson_id INTEGER NOT NULL,
      team_id INTEGER NOT NULL,
      created_at TEXT,
      PRIMARY KEY (salesperson_id, team_id),
      FOREIGN KEY (salesperson_id) REFERENCES salespeople(id) ON DELETE CASCADE,
      FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
    );
  `);

  // 4. salespeople_channels 多对多关联表
  db.exec(`
    CREATE TABLE IF NOT EXISTS salespeople_channels (
      salesperson_id INTEGER NOT NULL,
      channel_id INTEGER NOT NULL,
      created_at TEXT,
      PRIMARY KEY (salesperson_id, channel_id),
      FOREIGN KEY (salesperson_id) REFERENCES salespeople(id) ON DELETE CASCADE,
      FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE
    );
  `);

  // 5. users_channels 多对多关联表（记录客户已绑定的渠道）
  db.exec(`
    CREATE TABLE IF NOT EXISTS users_channels (
      user_id INTEGER NOT NULL,
      channel_id INTEGER NOT NULL,
      created_at TEXT,
      PRIMARY KEY (user_id, channel_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE
    );
  `);

  // 6. 更新 salespeople 表，添加 teams 和 channels 字段（JSON 数组）
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN teams TEXT');
  } catch {
    /* 列已存在 */
  }
  try {
    db.exec('ALTER TABLE salespeople ADD COLUMN channels TEXT');
  } catch {
    /* 列已存在 */
  }

  // 7. 更新 users 表的 source 字段为 TEXT（存储渠道名称）
  //    注意：source 字段保留，但不再作为多对多关联的主键，改为存储渠道名称字符串

  // 8. 更新 user_version 标记
  db.exec('PRAGMA user_version = 3');
}

// 幂等:为尚未设置密码的业务员生成随机初始密码(仅本次启动日志显示一次,库内只存散列)
function initPasswords(db) {
  const rows = db.prepare("SELECT id, name FROM salespeople WHERE password IS NULL OR password = ''").all();
  if (!rows.length) return;
  const set = db.prepare('UPDATE salespeople SET password = ? WHERE id = ?');
  const created = [];
  for (const row of rows) {
    const pw = randomPassword();
    set.run(hashPassword(pw), row.id);
    created.push([row, pw]);
  }
  console.log(`[auth] 为 ${created.length} 个未设置密码的业务员生成了随机初始密码(仅本次显示,请立即转交并提醒修改):`);
  for (const [row, pw] of created) console.log(`  #${row.id} ${row.name}: ${pw}`);
}

// 启动自检:仍在使用「姓名拼音首字母 + <REDACTED_SUFFIX>」这类可推导默认密码的账号
function warnWeakPasswords(db) {
  const rows = db.prepare('SELECT id, name, password FROM salespeople').all();
  const weak = rows.filter(r => r.password && !isHashed(r.password) && r.password === defaultPasswordFor(r.name));
  if (weak.length) {
    console.warn(`[auth] 警告:${weak.length} 个账号仍在使用可推导的默认密码(id: ${weak.map(r => r.id).join(', ')}),请在「团队」页逐个重置。`);
  }
}

// 幂等 seed:仅当表为空时写入
function seed(db) {
  const now = new Date().toISOString();
  const empty = q => db.prepare(q).get() === undefined;

  if (empty('SELECT 1 FROM salespeople LIMIT 1')) {
    const sp = db.prepare(`INSERT INTO salespeople (id, name, phone, wecom_userid, wecom_qr, active, password, level, created_at, updated_at)
                           VALUES (?,?,?,?,?,?,?,?,?,?)`);
    // 李明 = L4(系统管理员);王芳 = L1(登记 + 开单)
    // 初始密码随机生成并在启动日志中显示一次(不再使用可推导的默认口令)
    const seedAccounts = [
      [1, '李明', '+65 9123 4567', 'lm01', 4],
      [2, '王芳', '+65 9876 5432', 'wf02', 1],
    ];
    const shown = [];
    for (const [id, name, phone, wecom, level] of seedAccounts) {
      const pw = randomPassword();
      sp.run(id, name, phone, wecom, null, 1, hashPassword(pw), level, now, now);
      shown.push([name, pw]);
    }
    console.log('[seed] 已创建示例业务员账号,初始密码(仅本次显示):');
    for (const [name, pw] of shown) console.log(`  ${name}: ${pw}`);
  } else {
    // 旧库补齐 seed 业务员手机号
    const backfill = db.prepare('UPDATE salespeople SET phone = ? WHERE id = ? AND (phone IS NULL OR phone = ?)');
    backfill.run('+65 9123 4567', 1, '');
    backfill.run('+65 9876 5432', 2, '');
  }

  if (empty('SELECT 1 FROM teams LIMIT 1')) {
    const teams = [
      [1, '业务部', '公司核心业务部门'],
      [2, '市场部', '市场推广部门'],
      [3, '客服部', '客户服务部门'],
    ];
    const ins = db.prepare(`INSERT INTO teams (id, name, description, active, created_at, updated_at)
                            VALUES (?,?,?,?,?,?)`);
    for (const [id, name, desc] of teams) ins.run(id, name, desc, 1, now, now);
  }

  if (empty('SELECT 1 FROM channels LIMIT 1')) {
    const channels = [
      [1, '官网', '官方网站客户注册'],
      [2, '微信', '微信公众号/小程序'],
      [3, '电话', '电话咨询'],
      [4, '门店', '线下门店'],
      [5, '转介绍', '老客户推荐'],
      [6, '活动', '线下活动'],
    ];
    const ins = db.prepare(`INSERT INTO channels (id, name, description, active, created_at, updated_at)
                            VALUES (?,?,?,?,?,?)`);
    for (const [id, name, desc] of channels) ins.run(id, name, desc, 1, now, now);
  }

  if (empty('SELECT 1 FROM services LIMIT 1')) {
    const rows = [
      [1, 'LionCare 家庭健康档案 · 年度', '建立全家健康档案并年度管理', 5980, '元/年'],
      [2, '家庭健康管家 · 月度会员', '月度健康咨询与提醒服务', 199, '元/月'],
      [3, '健康咨询服务包(10 次)', '医生团队 10 次 1v1 咨询', 980, '元'],
      [4, '上门健康评估', '专业人员上门评估并出具报告', 388, '元/次'],
    ];
    const ins = db.prepare(`INSERT INTO services (id, name, description, price, unit, active, created_at, updated_at)
                            VALUES (?,?,?,?,?,1,?,?)`);
    for (const [id, name, desc, price, unit] of rows) ins.run(id, name, desc, price, unit, now, now);
  }
}
