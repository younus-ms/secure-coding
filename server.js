'use strict';
// SecureCode Studio server: zero dependencies, Node >= 18.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const HOST = process.env.HOST || '0.0.0.0';
const PORT = parseInt(process.env.PORT || '4000', 10);
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');
const SESSION_MS = 7 * 24 * 3600 * 1000;
const HTML = () => fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

let DB = { v: 1, trainer: null, users: [], sessions: {}, settings: { open: true } };
try { DB = Object.assign(DB, JSON.parse(fs.readFileSync(DATA, 'utf8'))); } catch (e) { /* first run */ }
function save() {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  const tmp = DATA + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(DB)); fs.renameSync(tmp, DATA);
}
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const mkUser = (name, username, pw) => { const salt = crypto.randomBytes(12).toString('hex'); return { id: 'u' + crypto.randomBytes(5).toString('hex'), name, username, salt, hash: hashPw(pw, salt), created: Date.now(), last: 0, progress: {}, evals: {}, overall: { score: null, comment: '' }, att: {} }; };
const newSession = id => { const t = crypto.randomBytes(24).toString('hex'); DB.sessions[t] = { id, exp: Date.now() + SESSION_MS }; return t; };
const fails = new Map();
const throttled = ip => { const f = fails.get(ip); return f && f.n >= 8 && Date.now() - f.t < 60000; };
const fail = ip => { const f = fails.get(ip) || { n: 0, t: 0 }; f.n++; f.t = Date.now(); fails.set(ip, f); };
const okLogin = ip => fails.delete(ip);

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

const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0], ip = req.socket.remoteAddress;
  try {
    if (req.method === 'GET' && (url === '/' || url === '/index.html')) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return res.end(HTML()); }
    if (!url.startsWith('/api/')) { res.writeHead(404); return res.end('Not found'); }
    const me = who(req);
    if (url === '/api/status' && req.method === 'GET') return send(res, 200, { server: true, hasTrainer: !!DB.trainer, open: DB.settings.open, me: me ? (me.role === 'trainer' ? { role: 'trainer', name: me.name } : { role: 'trainee', ...mine(me.u) }) : null });
    const b = req.method === 'POST' ? await body(req) : {};
    if (url === '/api/setup' && req.method === 'POST') {
      if (DB.trainer) return send(res, 403, { error: 'Trainer account already exists.' });
      const name = clean(b.name, 60), pw = String(b.password || '');
      if (!name || pw.length < 6) return send(res, 400, { error: 'Enter a name and a password of at least 6 characters.' });
      const salt = crypto.randomBytes(12).toString('hex'); DB.trainer = { name, username: 'trainer', salt, hash: hashPw(pw, salt) };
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
      if (throttled(ip)) return send(res, 429, { error: 'Too many attempts. Wait a minute.' });
      const username = clean(b.username, 24).toLowerCase(), pw = String(b.password || '');
      if (username === 'trainer' && DB.trainer) {
        if (safeEq(hashPw(pw, DB.trainer.salt), DB.trainer.hash)) { okLogin(ip); const token = newSession('trainer'); save(); return send(res, 200, { token }); }
      } else { const u = DB.users.find(x => x.username === username); if (u && safeEq(hashPw(pw, u.salt), u.hash)) { okLogin(ip); u.last = Date.now(); const token = newSession(u.id); save(); return send(res, 200, { token }); } }
      fail(ip); return send(res, 401, { error: 'Wrong username or password.' });
    }
    if (!me) return send(res, 401, { error: 'Please sign in.' });
    if (url === '/api/logout') { delete DB.sessions[(req.headers.authorization || '').replace(/^Bearer /, '')]; save(); return send(res, 200, { ok: 1 }); }
    if (url === '/api/progress' && req.method === 'POST') {
      if (me.role !== 'trainee') return send(res, 403, { error: 'Trainees only.' });
      if (b.progress && typeof b.progress === 'object') { me.u.progress = b.progress; me.u.last = Date.now(); save(); }
      return send(res, 200, { ok: 1 });
    }
    // ---- trainer only ----
    if (me.role !== 'trainer') return send(res, 403, { error: 'Trainer only.' });
    if (url === '/api/trainees' && req.method === 'GET') return send(res, 200, { open: DB.settings.open, users: DB.users.map(full), now: Date.now() });
    const find = () => DB.users.find(x => x.id === b.id);
    if (url === '/api/eval' && req.method === 'POST') {
      const u = find(); if (!u) return send(res, 404, { error: 'Trainee not found.' });
      const sc = b.score === null || b.score === '' ? null : Math.max(0, Math.min(100, Number(b.score)));
      if (b.ex) { u.evals[b.ex] = { score: sc, comment: clean(b.comment, 1000), at: Date.now() }; if (sc === null && !u.evals[b.ex].comment) delete u.evals[b.ex]; }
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
  } catch (e) { send(res, 400, { error: 'Bad request.' }); }
});
server.listen(PORT, HOST, () => {
  console.log('\n  SecureCode Studio server is running.');
  console.log('  This computer:  http://localhost:' + PORT);
  if (HOST === '0.0.0.0') for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === 'IPv4' && !a.internal) console.log('  Trainees (same network):  http://' + a.address + ':' + PORT);
  console.log('  Data file: ' + DATA + '\n');
});
