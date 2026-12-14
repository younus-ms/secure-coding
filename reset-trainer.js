'use strict';
// Reset the trainer account when its password is lost.
//   Stop the server first (Ctrl+C), then:  node reset-trainer.js
// It removes the trainer account and every trainer session. Start the server
// again and create the account from http://localhost:PORT on this computer.
const fs = require('fs'), path = require('path');
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');

if (!fs.existsSync(DATA)) {
  console.log('No data file at ' + DATA + ' — nothing to reset. Start the server and create the trainer account.');
  process.exit(0);
}
let db;
try { db = JSON.parse(fs.readFileSync(DATA, 'utf8')); }
catch (e) { console.error('Could not read ' + DATA + ': ' + e.message); process.exit(1); }

const had = db.trainer ? db.trainer.name : null;
let killed = 0;
for (const t of Object.keys(db.sessions || {})) if (db.sessions[t] && db.sessions[t].id === 'trainer') { delete db.sessions[t]; killed++; }
db.trainer = null;

const tmp = DATA + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(db));
fs.renameSync(tmp, DATA);

console.log('Trainer account reset' + (had ? ' (was "' + had + '")' : '') + '.');
console.log('Removed ' + killed + ' trainer session(s). Trainee accounts are untouched.');
console.log('Now start the server again and create the account from http://localhost:PORT on this computer.');
console.log('Note: if the server is still running, it will overwrite this file. Stop it first.');
