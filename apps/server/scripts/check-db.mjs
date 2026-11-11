import { openDb } from '../src/db.js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = openDb(join(__dirname, 'data'));

console.log('=== 数据库版本 ===');
console.log(db.prepare('PRAGMA user_version').get());

console.log('\n=== 表列表 ===');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
tables.forEach(t => console.log(t.name));

console.log('\n=== 销售员数据 ===');
const salespeople = db.prepare('SELECT id, name, level FROM salespeople').all();
console.log(JSON.stringify(salespeople, null, 2));

console.log('\n=== 客户数据 ===');
const users = db.prepare('SELECT id, name, source, created_by FROM users').all();
console.log(JSON.stringify(users, null, 2));

db.close();
