import { openDb } from '../src/db.js';

const db = openDb('data');

console.log('=== 团队数据 ===');
const teams = db.prepare('SELECT id, name, description FROM teams WHERE active = 1').all();
console.log(JSON.stringify(teams, null, 2));

console.log('\n=== 渠道数据 ===');
const channels = db.prepare('SELECT id, name, description FROM channels WHERE active = 1').all();
console.log(JSON.stringify(channels, null, 2));

console.log('\n=== 销售员渠道映射 ===');
const spChannels = db.prepare('SELECT s.id, s.name, json_group_array(json_object(\'channel_id\', c.id, \'channel_name\', c.name)) as channels FROM salespeople s LEFT JOIN salespeople_channels sc ON s.id = sc.salesperson_id LEFT JOIN channels c ON sc.channel_id = c.id GROUP BY s.id').all();
console.log(JSON.stringify(spChannels, null, 2));

console.log('\n=== 销售员团队映射 ===');
const spTeams = db.prepare('SELECT s.id, s.name, json_group_array(json_object(\'team_id\', t.id, \'team_name\', t.name)) as teams FROM salespeople s LEFT JOIN salespeople_teams st ON s.id = st.salesperson_id LEFT JOIN teams t ON st.team_id = t.id WHERE s.active = 1 GROUP BY s.id').all();
console.log(JSON.stringify(spTeams, null, 2));

db.close();
