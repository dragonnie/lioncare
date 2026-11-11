// 迁移现有客户数据到新的团队/渠道系统
import { openDb } from '../src/db.js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = openDb(join(__dirname, 'data'));

console.log('=== 开始数据迁移 ===\n');

// 1. 查询所有销售员及其团队/渠道映射
console.log('1. 查询销售员团队和渠道映射...');
const spQuery = db.prepare(`
  SELECT s.id, s.name, s.level,
         json_group_array(json_object('team_id', t.id, 'team_name', t.name)) as teams,
         json_group_array(json_object('channel_id', c.id, 'channel_name', c.name)) as channels
  FROM salespeople s
  LEFT JOIN salespeople_teams st ON s.id = st.salesperson_id
  LEFT JOIN teams t ON st.team_id = t.id
  LEFT JOIN salespeople_channels sc ON s.id = sc.salesperson_id
  LEFT JOIN channels c ON sc.channel_id = c.id
  WHERE s.active = 1
  GROUP BY s.id
  ORDER BY s.id
`);
const spMapping = spQuery.all();

const spMap = {};
for (const sp of spMapping) {
  spMap[sp.id] = {
    name: sp.name,
    level: sp.level,
    teams: JSON.parse(sp.teams || '[]'),
    channels: JSON.parse(sp.channels || '[]')
  };
}

console.log(`找到 ${Object.keys(spMap).length} 个活跃销售员\n`);

// 2. 查询所有客户
console.log('2. 查询现有客户数据...');
const users = db.prepare('SELECT id, name, phone, source, created_by FROM users').all();
console.log(`找到 ${users.length} 个客户\n`);

// 3. 迁移客户数据
console.log('3. 开始迁移客户数据...\n');

let migratedCount = 0;
let skippedCount = 0;
let errorCount = 0;

for (const user of users) {
  try {
    const userId = user.id;
    const createdBy = user.created_by;
    const currentSource = user.source;

    // 如果已经有 source，跳过
    if (currentSource) {
      console.log(`[跳过] 用户 ${userId} (${user.name}) - 已有 source: ${currentSource}`);
      skippedCount++;
      continue;
    }

    // 如果没有 created_by，跳过
    if (!createdBy) {
      console.log(`[跳过] 用户 ${userId} (${user.name}) - 无创建者`);
      skippedCount++;
      continue;
    }

    // 查找该销售员的映射
    const sp = spMap[createdBy];
    if (!sp) {
      console.log(`[跳过] 用户 ${userId} (${user.name}) - 销售员 ${createdBy} 不存在`);
      skippedCount++;
      continue;
    }

    // 使用第一个渠道作为默认 source
    const defaultChannel = sp.channels[0];
    if (!defaultChannel) {
      console.log(`[跳过] 用户 ${userId} (${user.name}) - 销售员 ${sp.name} 无渠道映射`);
      skippedCount++;
      continue;
    }

    // 更新客户 source
    const update = db.prepare('UPDATE users SET source = ? WHERE id = ?');
    update.run(defaultChannel.channel_name, userId);

    console.log(`[迁移] 用户 ${userId} (${user.name}) -> source: ${defaultChannel.channel_name} (销售员: ${sp.name})`);
    migratedCount++;
  } catch (err) {
    console.error(`[错误] 用户 ${user.id} (${user.name}): ${err.message}`);
    errorCount++;
  }
}

console.log('\n=== 迁移完成 ===');
console.log(`迁移成功: ${migratedCount}`);
console.log(`跳过: ${skippedCount}`);
console.log(`错误: ${errorCount}`);

db.close();
