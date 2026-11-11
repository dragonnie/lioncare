import { openDb } from '../src/db.js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { unlinkSync } from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'data', 'lioncare.db');

console.log('=== 重置数据库 ===');

try {
  // 删除现有数据库
  if (await Deno?.exists?.(dbPath) || await import('fs/promises').then(m => m.access(dbPath).then(() => true).catch(() => false))) {
    console.log(`删除现有数据库: ${dbPath}`);
    unlinkSync(dbPath);
  }
} catch (err) {
  console.log('数据库文件不存在或无法删除:', err.message);
}

// 重新打开数据库，这将触发 migrate 和 seed
const db = openDb('data');

console.log('\n=== 数据库已重置 ===');
console.log('所有表已重新创建，种子数据已重新插入');

db.close();
