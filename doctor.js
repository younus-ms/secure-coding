'use strict';
// SecureCode Studio doctor — one command that says what state this copy is in.
//   node doctor.js            (works while the server runs or stopped)
// It never changes anything except a throw-away file it deletes again.
const fs = require('fs'), path = require('path'), http = require('http');
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');
const DIR = path.dirname(DATA);
const PORT = parseInt(process.env.PORT || '4000', 10);
let VERSION = '?';
try { VERSION = require('./package.json').version; } catch (e) { /* no package.json */ }
const line = (mark, en, ar) => console.log('  ' + mark.padEnd(9) + en + (ar ? '\n            ' + ar : ''));
let problems = 0;

console.log('\nSecureCode Studio doctor / فحص النسخة');
console.log('  folder    ' + __dirname);

// 1. Node
const major = parseInt(process.versions.node.split('.')[0], 10);
if (major >= 18) line('OK', 'Node.js ' + process.versions.node, 'نسخة نود مناسبة');
else { problems++; line('PROBLEM', 'Node.js ' + process.versions.node + ' is too old; install Node.js 18 or newer.', 'نسخة نود قديمة: ثبّت 18 أو أحدث'); }

// 2. Build version
line('OK', 'build version ' + VERSION + ' (this folder)', 'إصدار هذا المجلد');

// 3. Data folder
console.log('\n  Data file ' + DATA);
let folderOk = false;
try {
  fs.mkdirSync(DIR, { recursive: true });
  const probe = path.join(DIR, '.doctor-write-test');
  fs.writeFileSync(probe, 'x'); fs.unlinkSync(probe);
  folderOk = true;
  line('OK', 'the folder is writable', 'المجلد قابل للكتابة');
} catch (e) {
  problems++;
  line('PROBLEM', 'the folder is NOT writable: ' + e.message, 'المجلد غير قابل للكتابة — الحساب مش هيتحفظ');
  console.log('            Move the whole folder somewhere you own, for example under your user folder.');
}

// 4. Data file contents
let trainer = null, trainees = 0, sessions = 0;
if (!fs.existsSync(DATA)) {
  line('NOTE', 'no data file yet: it is created when you make the trainer account.', 'ملف البيانات لسه مااتعملش: بيتعمل أول ما تعمل حساب المدرب');
} else {
  const size = fs.statSync(DATA).size;
  let db = null;
  try { db = JSON.parse(fs.readFileSync(DATA, 'utf8')); }
  catch (e) {
    problems++;
    line('PROBLEM', 'data file is ' + size + ' bytes and does not read as JSON: ' + e.message, 'ملف البيانات تالف');
  }
  if (db) {
    trainer = db.trainer || null;
    trainees = (db.users || []).length;
    sessions = Object.keys(db.sessions || {}).length;
    line('OK', 'data file reads: ' + size + ' bytes', 'ملف البيانات سليم');
    if (trainer) line('OK', 'trainer account saved: "' + trainer.name + '", username ' + (trainer.username || 'trainer') + ', password hash ' + (trainer.hash ? 'present' : 'MISSING'),
      'حساب المدرب محفوظ: ' + trainer.name);
    else line('NOTE', 'no trainer account in the file yet.', 'مفيش حساب مدرب في الملف لسه');
    line('OK', trainees + ' trainee account(s), ' + sessions + ' saved session(s)', 'عدد المتدربين والجلسات');
  }
}

// 5. Is something already answering on the port, and which copy is it?
const check = (cb) => {
  const req = http.get({ host: '127.0.0.1', port: PORT, path: '/api/status', timeout: 1500 }, res => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => { try { cb(JSON.parse(d)); } catch (e) { cb(null); } });
  });
  req.on('error', () => cb(null)); req.on('timeout', () => { req.destroy(); cb(null); });
};
check(st => {
  console.log('');
  if (!st) {
    line('NOTE', 'no server is answering on http://localhost:' + PORT + ' right now.', 'مفيش سيرفر شغال على البورت ' + PORT + ' دلوقتي');
  } else if (st.version !== VERSION) {
    problems++;
    line('PROBLEM', 'a server IS running on port ' + PORT + ' but it is build ' + (st.version || 'unknown') + ', not this folder\'s ' + VERSION + '.',
      'في نسخة تانية شغالة على نفس البورت بإصدار مختلف — اقفلها وشغّل النسخة اللي انت عايزها');
    line('', 'Stop the other one (close its window or Ctrl+C), then start this folder again.', 'اقفل النسخة التانية الأول');
  } else {
    line('OK', 'server ' + st.version + ' is running on http://localhost:' + PORT + (st.hasTrainer ? ' and has a trainer account' : ' and has NO trainer account yet'),
      st.hasTrainer ? 'السيرفر شغال وفيه حساب مدرب' : 'السيرفر شغال ومفيش حساب مدرب لسه');
  }

  console.log('\n  What this means / الخلاصة');
  if (trainer) {
    console.log('  The trainer account is stored on disk. Sign in at http://localhost:' + PORT + ' with the username trainer');
    console.log('  (typing the trainer\'s name works too) and the password you chose.');
    console.log('  الحساب محفوظ فعلاً. ادخل باسم المستخدم trainer والباسورد اللي اخترته.');
    if (problems) console.log('  Still ' + problems + ' problem(s) above worth fixing.');
  } else {
    console.log('  No trainer account is saved. Open http://localhost:' + PORT + ' on this computer and create it.');
    console.log('  مفيش حساب مدرب محفوظ. افتح العنوان من نفس الجهاز واعمل الحساب.');
    if (problems) console.log('  ' + problems + ' problem(s) above must be fixed first, or the account will not stick.');
  }
  console.log('');
  process.exit(problems ? 1 : 0);
});
