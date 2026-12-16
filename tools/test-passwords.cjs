// ============================================================
//  Unit tests for Passwords.gs (forgot / change / teacher reset).
//  Runs Code.gs + Passwords.gs in Node with stand-ins for SpreadsheetApp,
//  MailApp, CacheService, Utilities and a clock we can move forward.
//
//    node tools/test-passwords.cjs
// ============================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
let failed = 0, passed = 0;
function check(name, ok, extra) {
  if (ok) { passed++; console.log('  ok   ' + name); }
  else { failed++; console.log('  FAIL ' + name + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); }
}

// ---------- stand-ins ----------
function makeSheet(name, rows) {
  const s = { name, rows: rows.map(r => r.slice()) };
  const width = () => Math.max(1, ...s.rows.map(r => r.length));
  const cell = (r, c) => (s.rows[r] && s.rows[r][c] !== undefined ? s.rows[r][c] : '');
  const put = (r, c, v) => { while (s.rows.length <= r) s.rows.push([]); const row = s.rows[r]; while (row.length <= c) row.push(''); row[c] = v; };
  const range = (r1, c1, nr, nc) => ({
    getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cell(r1 - 1 + i, c1 - 1 + j))),
    getValue: () => cell(r1 - 1, c1 - 1),
    setValue: (v) => put(r1 - 1, c1 - 1, v),
    setValues: (vals) => vals.forEach((row, i) => row.forEach((v, j) => put(r1 - 1 + i, c1 - 1 + j, v))),
    clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (s.rows[r1 - 1 + i]) s.rows[r1 - 1 + i][c1 - 1 + j] = ''; },
  });
  // Trailing all-empty rows are not part of the data range (as in Sheets).
  const lastRow = () => { let n = s.rows.length; while (n > 0 && s.rows[n - 1].every(v => v === '' || v == null)) n--; return n; };
  Object.assign(s, {
    getName: () => name,
    getDataRange: () => range(1, 1, Math.max(1, lastRow()), width()),
    getRange: (r, c, nr = 1, nc = 1) => range(r, c, nr, nc),
    appendRow: (row) => { s.rows.length = lastRow(); s.rows.push(row.slice()); },
    getLastRow: lastRow,
    getLastColumn: width,
  });
  return s;
}

function makeWorld(students) {
  const sheets = {};
  const ss = {
    getSheetByName: (n) => sheets[n] || null,
    insertSheet: (n) => (sheets[n] = makeSheet(n, [])),
  };
  sheets.Students = makeSheet('Students', [['RollNo', 'Password', 'Name', 'Batch', 'Email'], ...students]);
  const mail = [];
  const cache = {};
  let now = Date.UTC(2026, 11, 11, 9, 0, 0);
  let uuidSeed = 1;
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(now); }
    static now() { return now; }
  }
  const ctx = {
    console: { log: () => {} },
    Date: FakeDate,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    MailApp: { sendEmail: (m) => { if (world.mailFails) throw new Error('quota'); mail.push(m); } },
    CacheService: { getScriptCache: () => ({
      get: (k) => (k in cache ? cache[k] : null),
      put: (k, v) => { cache[k] = v; },
      removeAll: (ks) => ks.forEach(k => delete cache[k]),
    }) },
    Utilities: {
      getUuid: () => crypto.createHash('md5').update('u' + (uuidSeed++)).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-'),
      computeDigest: (_alg, text) => Array.from(crypto.createHash('sha256').update(text, 'utf8').digest()).map(b => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: 'SHA_256' }, Charset: { UTF_8: 'UTF_8' },
    },
    LockService: {}, ContentService: {}, PropertiesService: {}, ScriptApp: {}, UrlFetchApp: {},
  };
  vm.createContext(ctx);
  const code = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'Passwords.gs'), 'utf8')
    + '\n;this.__api = { routeAction, handleLogin, requestReset, confirmReset, changePassword, teacherResetPassword, createSession, sessionRollNo, endSessions, passwordMatches, RESET_SENT };';
  vm.runInContext(code, ctx, { filename: 'Code.gs+Passwords.gs' });
  const world = {
    api: ctx.__api, sheets, mail, cache,
    mailFails: false,
    tick: (sec) => { now += sec * 1000; },
    post: (body) => ctx.__api.routeAction(Object.assign({ __post: true }, body)),
    codeOf: (m) => /(\d{6})/.exec(m.body)[1],
    student: (login) => sheets.Students.rows.find(r => String(r[0]).toLowerCase() === login.toLowerCase()),
  };
  return world;
}

const STUDENTS = [
  ['2024CS001', 'pass123', 'Asha', 'E01', 'asha@mail.test'],        // plain text, has email
  ['2024CS002', 'secret9', 'Ravi', 'E01', ''],                      // no email at all
  ['meena@mail.test', 'hello12', 'Meena', 'Self-registered', ''],   // login is an email
];

function signIn(w, login, password) { return w.post({ action: 'login', rollNo: login, password }); }

// ---------- tests ----------
console.log('\nLogin and plain-text upgrade');
{
  const w = makeWorld(STUDENTS);
  const r = signIn(w, '2024cs001', 'pass123');
  check('plain-text password signs in', r.success === true, r);
  check('login reply carries mustChange:false', r.mustChange === false, r);
  check('plain-text cell upgraded to a hash', String(w.student('2024CS001')[1]).startsWith('sha256$'));
  check('upgraded hash still signs in', signIn(w, '2024CS001', 'pass123').success === true);
  check('wrong password refused', signIn(w, '2024CS001', 'nope').success === false);
}

console.log('\nrequestReset: generic reply, who gets mail');
{
  const w = makeWorld(STUDENTS);
  const gen = w.api.RESET_SENT;
  const replies = [
    w.post({ action: 'requestReset', login: '2024CS001' }),        // real, email column
    w.post({ action: 'requestReset', login: 'nobody' }),           // no such account
    w.post({ action: 'requestReset', login: '2024CS002' }),        // real, no email
    w.post({ action: 'requestReset', login: 'MEENA@mail.test ' }), // login is the email
  ];
  check('same reply for every case', replies.every(r => JSON.stringify(r) === JSON.stringify(gen)), replies);
  check('generic reply mentions asking the teacher', /ask your teacher/i.test(gen.message));
  check('two emails sent (Asha, Meena)', w.mail.length === 2, w.mail.map(m => m.to));
  check('Asha mailed at the Email column', w.mail[0].to === 'asha@mail.test');
  check('Meena mailed at her login', w.mail[1].to === 'meena@mail.test');
  check('email holds a 6-digit code', /\b\d{6}\b/.test(w.mail[0].body));
  check('code is not stored in plain text', !JSON.stringify(w.sheets.Resets.rows).includes(w.codeOf(w.mail[0])));
  check('Resets header as in the contract', JSON.stringify(w.sheets.Resets.rows[0]) === JSON.stringify(['Login', 'CodeHash', 'ExpiresAt', 'Tries']));
  const getReply = w.api.routeAction({ action: 'requestReset', login: '2024CS001' });
  check('GET (no __post) refused', getReply.code === 'OLD_PAGE', getReply);
  w.mailFails = true; w.tick(61);
  const r = w.post({ action: 'requestReset', login: '2024CS001' });
  check('mail failure still gives the generic reply', JSON.stringify(r) === JSON.stringify(gen));
  check('mail failure stores no code row', w.sheets.Resets.rows.filter(x => x[0] === '2024cs001').length === 1);
}

console.log('\nrequestReset: rate limit');
{
  const w = makeWorld(STUDENTS);
  w.post({ action: 'requestReset', login: '2024CS001' });
  w.tick(30); w.post({ action: 'requestReset', login: '2024CS001' });
  check('second request within 60 s sends nothing', w.mail.length === 1);
  w.tick(31); w.post({ action: 'requestReset', login: '2024CS001' });
  check('after 60 s a new code is sent', w.mail.length === 2);
  for (let i = 0; i < 5; i++) { w.tick(61); w.post({ action: 'requestReset', login: '2024CS001' }); }
  check('at most 5 a day', w.mail.length === 5, w.mail.length);
  check('other logins not affected', (w.post({ action: 'requestReset', login: 'meena@mail.test' }), w.mail.length === 6));
  w.tick(24 * 3600 + 1);
  w.post({ action: 'requestReset', login: '2024CS001' });
  check('a day later codes are sent again', w.mail.length === 7);
  check('rows older than a day are pruned', w.sheets.Resets.getLastRow() === 2, w.sheets.Resets.rows);
}

console.log('\nconfirmReset: right code, wrong code, tries, expiry');
{
  const w = makeWorld(STUDENTS);
  const t1 = signIn(w, '2024CS001', 'pass123').student.token;
  const t2 = signIn(w, '2024CS001', 'pass123').student.token;
  check('two sessions before reset', w.api.sessionRollNo(t1) === '2024CS001' && w.api.sessionRollNo(t2) === '2024CS001');
  w.post({ action: 'requestReset', login: '2024CS001' });
  const code = w.codeOf(w.mail[0]);
  const bad = String((Number(code) + 1) % 1000000).padStart(6, '0');
  let r = w.post({ action: 'confirmReset', login: '2024CS001', code, newPassword: 'abc' });
  check('new password under 6 characters refused', r.success === false && /6 characters/.test(r.message), r);
  r = w.post({ action: 'confirmReset', login: '2024CS001', code: bad, newPassword: 'newpass1' });
  check('wrong code: the one failure message', r.success === false && /not right, or it has expired/.test(r.message), r);
  check('wrong code counted in Tries', w.sheets.Resets.rows[1][3] === 1, w.sheets.Resets.rows[1]);
  r = w.post({ action: 'confirmReset', login: 'nobody', code, newPassword: 'newpass1' });
  check('unknown login: same failure message', r.success === false && /not right, or it has expired/.test(r.message), r);
  r = w.post({ action: 'confirmReset', login: ' 2024cs001 ', code: code.slice(0, 3) + ' ' + code.slice(3), newPassword: 'newpass1' });
  check('right code (spaces, any case) works', r.success === true, r);
  check('reply signs the student in', r.student && r.student.rollNo === '2024CS001' && w.api.sessionRollNo(r.student.token) === '2024CS001', r);
  check('old sessions ended (sheet + cache)', w.api.sessionRollNo(t1) === null && w.api.sessionRollNo(t2) === null);
  check('new password works', signIn(w, '2024CS001', 'newpass1').success === true);
  check('old password no longer works', signIn(w, '2024CS001', 'pass123').success === false);
  r = w.post({ action: 'confirmReset', login: '2024CS001', code, newPassword: 'another1' });
  check('code cannot be used twice', r.success === false && /not right, or it has expired/.test(r.message), r);
}
{
  const w = makeWorld(STUDENTS);
  w.post({ action: 'requestReset', login: '2024CS001' });
  const code = w.codeOf(w.mail[0]);
  const bad = code === '000000' ? '111111' : '000000';
  let r;
  for (let i = 1; i <= 5; i++) r = w.post({ action: 'confirmReset', login: '2024CS001', code: bad, newPassword: 'newpass1' });
  check('5th wrong try: same failure message', /not right, or it has expired/.test(r.message), r);
  r = w.post({ action: 'confirmReset', login: '2024CS001', code, newPassword: 'newpass1' });
  check('right code after 5 wrong tries refused', r.success === false && /not right, or it has expired/.test(r.message), r);
  check('password unchanged', signIn(w, '2024CS001', 'pass123').success === true);
}
{
  const w = makeWorld(STUDENTS);
  w.post({ action: 'requestReset', login: '2024CS001' });
  const code = w.codeOf(w.mail[0]);
  w.tick(15 * 60 + 1);
  const r = w.post({ action: 'confirmReset', login: '2024CS001', code, newPassword: 'newpass1' });
  check('code older than 15 minutes refused', r.success === false && /not right, or it has expired/.test(r.message), r);
}
{
  const w = makeWorld(STUDENTS);
  w.post({ action: 'requestReset', login: '2024CS001' });
  const first = w.codeOf(w.mail[0]);
  w.tick(61); w.post({ action: 'requestReset', login: '2024CS001' });
  const second = w.codeOf(w.mail[1]);
  let r = first === second ? { success: false } : w.post({ action: 'confirmReset', login: '2024CS001', code: first, newPassword: 'newpass1' });
  check('an older code stops working once a new one is sent', r.success === false, r);
  r = w.post({ action: 'confirmReset', login: '2024CS001', code: second, newPassword: 'newpass1' });
  check('the newest code works', r.success === true, r);
}

{
  // No account leak: a wrong code for a real login (code sent), for a real
  // login with no email, and for a login that does not exist all read the same.
  const w = makeWorld(STUDENTS);
  ['2024CS001', '2024CS002', 'nobody'].forEach(l => w.post({ action: 'requestReset', login: l }));
  const replies = ['2024CS001', '2024CS002', 'nobody'].map(l => w.post({ action: 'confirmReset', login: l, code: '000000', newPassword: 'newpass1' }));
  check('wrong-code replies identical for real, no-email and unknown logins',
    replies.every(r => JSON.stringify(r) === JSON.stringify(replies[0])) && replies[0].success === false, replies);
}

console.log('\nTeacher reset and MustChange');
{
  const w = makeWorld(STUDENTS);
  const t1 = signIn(w, '2024CS002', 'secret9').student.token;
  let r = w.api.teacherResetPassword('2024cs002', 'abc');
  check('temporary password under 6 characters refused', r.success === false, r);
  r = w.api.teacherResetPassword('nobody', 'maple1234');
  check('unknown login refused', r.success === false && /No student/.test(r.message), r);
  r = w.api.teacherResetPassword(' 2024cs002', 'maple1234');
  check('teacher reset works', r.success === true && r.name === 'Ravi', r);
  check('MustChange header in column F', w.sheets.Students.rows[0][5] === 'MustChange');
  check('MustChange = yes', w.student('2024CS002')[5] === 'yes');
  check('password stored hashed', String(w.student('2024CS002')[1]).startsWith('sha256$'));
  check('student signed out', w.api.sessionRollNo(t1) === null);
  check('other students untouched', w.student('2024CS001')[5] === undefined || w.student('2024CS001')[5] === '');
  const login = signIn(w, '2024CS002', 'maple1234');
  check('login returns mustChange:true', login.success && login.mustChange === true, login);
  const token = login.student.token;
  r = w.post({ action: 'changePassword', token, oldPassword: 'maple1234', newPassword: 'maple1234' });
  check('must choose a different password', r.success === false && /different/.test(r.message), r);
  r = w.post({ action: 'changePassword', token, oldPassword: 'maple1234', newPassword: 'ravi2026' });
  check('changePassword after teacher reset works', r.success === true, r);
  check('MustChange cleared', w.student('2024CS002')[5] === '');
  check('this session stays signed in', w.api.sessionRollNo(token) === '2024CS002');
  check('next login mustChange:false', signIn(w, '2024CS002', 'ravi2026').mustChange === false);
}
{
  // A teacher typing a plain password into the cell by hand still works (old way).
  const w = makeWorld(STUDENTS);
  w.student('2024CS002')[1] = 'typed99';
  check('hand-typed plain password signs in', signIn(w, '2024CS002', 'typed99').success === true);
  check('and is upgraded to a hash', String(w.student('2024CS002')[1]).startsWith('sha256$'));
}
{
  // MustChange is cleared by a forgot-password reset too.
  const w = makeWorld(STUDENTS);
  w.api.teacherResetPassword('2024CS001', 'cloud5555');
  w.post({ action: 'requestReset', login: '2024CS001' });
  const r = w.post({ action: 'confirmReset', login: '2024CS001', code: w.codeOf(w.mail[0]), newPassword: 'mine1234' });
  check('confirmReset clears MustChange', r.success && w.student('2024CS001')[5] === '', w.student('2024CS001'));
}
{
  // Teacher reset cancels a pending emailed code.
  const w = makeWorld(STUDENTS);
  w.post({ action: 'requestReset', login: '2024CS001' });
  const code = w.codeOf(w.mail[0]);
  w.api.teacherResetPassword('2024CS001', 'cloud5555');
  const r = w.post({ action: 'confirmReset', login: '2024CS001', code, newPassword: 'mine1234' });
  check('teacher reset cancels a pending code', r.success === false, r);
}

console.log('\nchangePassword');
{
  const w = makeWorld(STUDENTS);
  const a = signIn(w, '2024CS001', 'pass123').student.token;
  const b = signIn(w, '2024CS001', 'pass123').student.token;
  const other = signIn(w, 'meena@mail.test', 'hello12').student.token;
  let r = w.post({ action: 'changePassword', token: 'bogus', oldPassword: 'pass123', newPassword: 'newpass1' });
  check('bad token: SESSION', r.code === 'SESSION', r);
  r = w.api.routeAction({ action: 'changePassword', token: a, oldPassword: 'pass123', newPassword: 'newpass1' });
  check('GET refused', r.success === false, r);
  r = w.post({ action: 'changePassword', token: a, oldPassword: 'wrong', newPassword: 'newpass1' });
  check('wrong current password refused', r.success === false && /current password/.test(r.message), r);
  r = w.post({ action: 'changePassword', token: a, oldPassword: 'pass123', newPassword: '12345' });
  check('short new password refused', r.success === false && /6 characters/.test(r.message), r);
  r = w.post({ action: 'changePassword', token: a, oldPassword: 'pass123', newPassword: 'newpass1' });
  check('change works', r.success === true, r);
  check('this device stays signed in', w.api.sessionRollNo(a) === '2024CS001');
  check('other device signed out', w.api.sessionRollNo(b) === null);
  check("another student's session untouched", w.api.sessionRollNo(other) === 'meena@mail.test');
  check('new password signs in', signIn(w, '2024CS001', 'newpass1').success === true);
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
