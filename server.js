'use strict';
// SecureCode Studio server: zero dependencies, Node >= 18.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const HOST = process.env.HOST || '0.0.0.0';
const PORT = parseInt(process.env.PORT || '4000', 10);
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');
let VERSION = '1.0.3';
try { VERSION = require('./package.json').version || VERSION; } catch (e) { /* keep the default */ }
const SESSION_MS = 7 * 24 * 3600 * 1000;
const WINDOW_MS = 60000;
const ALLOW_REMOTE_SETUP = process.env.ALLOW_REMOTE_SETUP === '1';
const HTML = () => fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

let DB = { v: 1, trainer: null, users: [], sessions: {}, settings: { open: true } };
try { DB = Object.assign(DB, JSON.parse(fs.readFileSync(DATA, 'utf8'))); } catch (e) { /* first run */ }
if (!DB.sessions) DB.sessions = {};
function pruneSessions() {
  const now = Date.now();
  for (const t of Object.keys(DB.sessions)) if (!DB.sessions[t] || !(DB.sessions[t].exp > now)) delete DB.sessions[t];
}
// The last state that actually reached the disk. If a write fails (read-only
// folder, the file open in another program, a Windows rename lock) the request
// is rolled back to this, so memory and disk never disagree.
let LAST_GOOD = JSON.stringify(DB);
function save() {
  pruneSessions();
  const json = JSON.stringify(DB);
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  const tmp = DATA + '.tmp';
  try {
    fs.writeFileSync(tmp, json); fs.renameSync(tmp, DATA);
  } catch (e1) {
    try { fs.writeFileSync(DATA, json); } // Windows can refuse the rename while the file is open
    catch (e2) {
      const err = new Error('Cannot write ' + DATA + ': ' + e2.message);
      err.save = true;
      throw err;
    }
  }
  LAST_GOOD = json;
}
function rollback() {
  try {
    const s = JSON.parse(LAST_GOOD);
    DB.trainer = s.trainer; DB.users = s.users; DB.sessions = s.sessions; DB.settings = s.settings;
  } catch (e) { /* keep memory as is */ }
}
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const mkUser = (name, username, pw) => { const salt = crypto.randomBytes(12).toString('hex'); return { id: 'u' + crypto.randomBytes(5).toString('hex'), name, username, salt, hash: hashPw(pw, salt), created: Date.now(), last: 0, progress: {}, evals: {}, overall: { score: null, comment: '' }, att: {} }; };
const newSession = id => { const t = crypto.randomBytes(24).toString('hex'); DB.sessions[t] = { id, exp: Date.now() + SESSION_MS }; return t; };
// Failed-login throttling is counted per address+username, so one person's typos
// cannot lock the trainer or the rest of a class out; a looser per-address cap
// still slows down spraying across many usernames.
const fails = new Map(), ipFails = new Map();
const pruneMap = (m, limit) => {
  const now = Date.now();
  for (const [k, f] of m) if (now - f.t > WINDOW_MS) m.delete(k);
  if (m.size > limit) m.clear();
};
const over = (m, k, max) => { const f = m.get(k); return !!(f && f.n >= max && Date.now() - f.t < WINDOW_MS); };
const bump = (m, k, limit) => {
  let f = m.get(k);
  if (!f || Date.now() - f.t > WINDOW_MS) f = { n: 0, t: Date.now() };
  f.n++; f.t = Date.now(); m.set(k, f);
  if (m.size > limit) pruneMap(m, limit);
};
const okLogin = (k, ip) => { fails.delete(k); ipFails.delete(ip); };

function who(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer /, '');
  const s = DB.sessions[t]; if (!s || s.exp < Date.now()) return null;
  if (s.id === 'trainer') return DB.trainer ? { role: 'trainer', name: DB.trainer.name, id: 'trainer' } : null;
  const u = DB.users.find(x => x.id === s.id); return u ? { role: 'trainee', name: u.name, id: u.id, u } : null;
}
const send = (res, code, obj) => { const b = JSON.stringify(obj); res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(b); };
const body = req => new Promise((ok, no) => { let d = ''; req.on('data', c => { d += c; if (d.length > 2e6) { req.destroy(); no(new Error('big')); } }); req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { no(e); } }); });
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const full = u => ({ id: u.id, name: u.name, username: u.username, created: u.created, last: u.last, progress: u.progress, evals: u.evals, overall: u.overall, att: u.att });
const mine = u => ({ id: u.id, name: u.name, progress: u.progress, evals: u.evals, overall: u.overall });
const localReq = req => /^(127\.|::1$|::ffff:127\.)/.test(req.socket.remoteAddress || '');
const tokenOf = req => (req.headers.authorization || '').replace(/^Bearer /, '');

const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0], ip = req.socket.remoteAddress;
  try {
    if (req.method === 'GET' && (url === '/' || url === '/index.html')) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return res.end(HTML()); }
    if (!url.startsWith('/api/')) { res.writeHead(404); return res.end('Not found'); }
    const me = who(req);
    if (url === '/api/status' && req.method === 'GET') {
      const out = { server: true, version: VERSION, hasTrainer: !!DB.trainer, open: DB.settings.open, me: null };
      // The data file path is shown to the signed-in trainer only: it is what a
      // support question needs, and it tells nobody else where the file lives.
      if (me) out.me = me.role === 'trainer' ? { role: 'trainer', name: me.name, version: VERSION, dataFile: DATA } : { role: 'trainee', ...mine(me.u) };
      return send(res, 200, out);
    }
    const b = req.method === 'POST' ? await body(req) : {};
    if (url === '/api/setup' && req.method === 'POST') {
      if (DB.trainer) return send(res, 403, { error: 'A trainer account already exists. If you do not know its password: stop the server, run "node reset-trainer.js", then start it again.' });
      // Only the machine running the server may create the first trainer account,
      // so a trainee on the same network cannot claim it first.
      if (!localReq(req) && !ALLOW_REMOTE_SETUP) return send(res, 403, { error: 'Create the trainer account from the computer running the server: http://localhost:' + PORT + '/ (or start the server with ALLOW_REMOTE_SETUP=1).' });
      const name = clean(b.name, 60), pw = String(b.password || '');
      if (!name || pw.length < 6) return send(res, 400, { error: 'Enter a name and a password of at least 6 characters.' });
      const salt = crypto.randomBytes(12).toString('hex'); DB.trainer = { name, username: 'trainer', salt, hash: hashPw(pw, salt) };
      DB.sessions = {}; // a new trainer account starts clean: no older session can come back
      const token = newSession('trainer'); save(); return send(res, 200, { token });
    }
    if (url === '/api/register' && req.method === 'POST') {
      if (!DB.settings.open) return send(res, 403, { error: 'Registration is closed. Ask your trainer.' });
      const name = clean(b.name, 60), username = clean(b.username, 24).toLowerCase(), pw = String(b.password || '');
      if (!name || !/^[a-z0-9._-]{3,24}$/.test(username) || pw.length < 6) return send(res, 400, { error: 'Full name, a username (3-24 letters/digits) and a password (6+ characters) are required.' });
      if (username === 'trainer' || DB.users.some(u => u.username === username)) return send(res, 409, { error: 'That username is taken.' });
      const u = mkUser(name, username, pw); u.last = Date.now(); DB.users.push(u); const token = newSession(u.id); save(); return send(res, 200, { token });
    }
    if (url === '/api/login' && req.method === 'POST') {
      const rawUser = clean(b.username, 60).toLowerCase(), pw = String(b.password || '');
      const username = rawUser.slice(0, 24);
      const key = ip + '|' + rawUser;
      if (over(fails, key, 8) || over(ipFails, ip, 40)) return send(res, 429, { error: 'Too many attempts. Wait a minute.' });
      // The trainer signs in with the username "trainer". Typing the trainer's own
      // name is accepted as well, because that is the mistake people make when they
      // come back to a server they set up once.
      const trainerName = DB.trainer ? clean(DB.trainer.name, 60).toLowerCase() : '';
      if (DB.trainer && (rawUser === 'trainer' || rawUser === trainerName) && safeEq(hashPw(pw, DB.trainer.salt), DB.trainer.hash)) {
        okLogin(key, ip); const token = newSession('trainer'); save(); return send(res, 200, { token });
      }
      const u = DB.users.find(x => x.username === username);
      if (u && safeEq(hashPw(pw, u.salt), u.hash)) { okLogin(key, ip); u.last = Date.now(); const token = newSession(u.id); save(); return send(res, 200, { token }); }
      bump(fails, key, 2000); bump(ipFails, ip, 2000);
      return send(res, 401, { error: 'Wrong username or password. The trainer signs in with the username "trainer"; trainees use the username they registered.' });
    }
    if (!me) return send(res, 401, { error: 'Please sign in.' });
    if (url === '/api/logout') { delete DB.sessions[tokenOf(req)]; save(); return send(res, 200, { ok: 1 }); }
    if (url === '/api/progress' && req.method === 'POST') {
      if (me.role !== 'trainee') return send(res, 403, { error: 'Trainees only.' });
      if (b.progress && typeof b.progress === 'object') { me.u.progress = b.progress; me.u.last = Date.now(); save(); }
      return send(res, 200, { ok: 1 });
    }
    // ---- trainer only ----
    if (me.role !== 'trainer') return send(res, 403, { error: 'Trainer only.' });
    if (url === '/api/trainer/password' && req.method === 'POST') {
      const cur = String(b.current || ''), next = String(b.password || '');
      if (!safeEq(hashPw(cur, DB.trainer.salt), DB.trainer.hash)) return send(res, 401, { error: 'The current password is wrong.' });
      if (next.length < 6) return send(res, 400, { error: 'The new password needs at least 6 characters.' });
      DB.trainer.salt = crypto.randomBytes(12).toString('hex'); DB.trainer.hash = hashPw(next, DB.trainer.salt);
      if (b.name !== undefined) { const n = clean(b.name, 60); if (n) DB.trainer.name = n; }
      const keep = tokenOf(req);
      for (const t of Object.keys(DB.sessions)) if (DB.sessions[t].id === 'trainer' && t !== keep) delete DB.sessions[t];
      save(); return send(res, 200, { ok: 1 });
    }
    if (url === '/api/trainees' && req.method === 'GET') return send(res, 200, { open: DB.settings.open, users: DB.users.map(full), now: Date.now() });
    const find = () => DB.users.find(x => x.id === b.id);
    if (url === '/api/eval' && req.method === 'POST') {
      const u = find(); if (!u) return send(res, 404, { error: 'Trainee not found.' });
      const ex = b.ex ? String(b.ex) : '';
      if (ex && !/^[A-Za-z0-9_.-]{1,24}$/.test(ex)) return send(res, 400, { error: 'Unknown exercise.' });
      let sc = null;
      if (b.score !== null && b.score !== '' && b.score !== undefined) {
        const n = Number(b.score);
        if (!Number.isFinite(n)) return send(res, 400, { error: 'Score must be a number from 0 to 100.' });
        sc = Math.max(0, Math.min(100, n));
      }
      if (ex) { u.evals[ex] = { score: sc, comment: clean(b.comment, 1000), at: Date.now() }; if (sc === null && !u.evals[ex].comment) delete u.evals[ex]; }
      else u.overall = { score: sc, comment: clean(b.comment, 2000), at: Date.now() };
      save(); return send(res, 200, { ok: 1 });
    }
    if (url === '/api/attendance' && req.method === 'POST') { const u = find(); if (!u) return send(res, 404, { error: 'Trainee not found.' }); u.att[String(b.day)] = !!b.present; save(); return send(res, 200, { ok: 1 }); }
    if (url === '/api/add' && req.method === 'POST') {
      const name = clean(b.name, 60), username = clean(b.username, 24).toLowerCase(), pw = String(b.password || '');
      if (!name || !/^[a-z0-9._-]{3,24}$/.test(username) || pw.length < 6) return send(res, 400, { error: 'Name, username (3-24 chars) and password (6+) required.' });
      if (username === 'trainer' || DB.users.some(u => u.username === username)) return send(res, 409, { error: 'That username is taken.' });
      DB.users.push(mkUser(name, username, pw)); save(); return send(res, 200, { ok: 1 });
    }
    if (url === '/api/password' && req.method === 'POST') {
      const u = find(); const pw = String(b.password || ''); if (!u || pw.length < 6) return send(res, 400, { error: 'Need a trainee and a password of 6+ characters.' });
      u.salt = crypto.randomBytes(12).toString('hex'); u.hash = hashPw(pw, u.salt);
      for (const t of Object.keys(DB.sessions)) if (DB.sessions[t].id === u.id) delete DB.sessions[t]; save(); return send(res, 200, { ok: 1 });
    }
    if (url === '/api/clear' && req.method === 'POST') { const u = find(); if (!u) return send(res, 404, { error: 'Trainee not found.' }); u.progress = {}; save(); return send(res, 200, { ok: 1 }); }
    if (url === '/api/delete' && req.method === 'POST') { const u = find(); if (!u) return send(res, 404, { error: 'Trainee not found.' }); DB.users = DB.users.filter(x => x !== u); for (const t of Object.keys(DB.sessions)) if (DB.sessions[t].id === u.id) delete DB.sessions[t]; save(); return send(res, 200, { ok: 1 }); }
    if (url === '/api/settings' && req.method === 'POST') { DB.settings.open = !!b.open; save(); return send(res, 200, { ok: 1 }); }
    send(res, 404, { error: 'Unknown request.' });
  } catch (e) {
    if (e && e.save) {
      rollback();
      console.error('  [save failed] ' + e.message);
      console.error('  Nothing was changed. Check that the data folder is writable and that db.json is not open in another program.');
      return send(res, 500, { error: 'Could not save to ' + DATA + '. Nothing was changed. Check that the folder is writable and that db.json is not open in another program. (' + e.message + ')' });
    }
    send(res, 400, { error: 'Bad request.' });
  }
});
pruneSessions();
server.listen(PORT, HOST, () => {
  console.log('\n  SecureCode Studio server ' + VERSION + ' is running.');
  console.log('  This computer:  http://localhost:' + PORT);
  if (HOST === '0.0.0.0') for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === 'IPv4' && !a.internal) console.log('  Trainees (same network):  http://' + a.address + ':' + PORT);
  console.log('  Data file: ' + DATA);
  // Say up front whether accounts can be saved here. Without this the first
  // symptom of a read-only folder is "the password does not stick".
  try {
    const dir = path.dirname(DATA);
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    console.log('  Data folder: writable');
  } catch (e) {
    console.error('  Data folder: NOT WRITABLE — ' + e.message);
    console.error('  Accounts cannot be saved there. Move the whole folder somewhere you own (for example under your user folder) and start it again.');
  }
  if (!DB.trainer) console.log('\n  No trainer account yet. Open http://localhost:' + PORT + '/ on this computer and create it.');
  else console.log('\n  Trainer account: "' + DB.trainer.name + '" (sign in with the username trainer). Forgot the password? Stop the server and run: node reset-trainer.js');
  console.log('');
});
