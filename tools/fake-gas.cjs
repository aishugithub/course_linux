// A stand-in Google (Sheet, Drive, cache, mail) that runs the real .gs files in Node.
// Used by test-lab-records.cjs and by stand-in-backend.cjs. No student data: made-up names only.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const FILES = ['Code.gs', 'Passwords.gs', 'Roster.gs', 'Admin.gs', 'CmdMark.gs', 'LabRecords.gs', 'LabDashboard.gs', 'Menu.gs'];

// Made-up questions for the tests. The real ones are never in this repo (LabAnswers.gs, private).
const MADE_UP_KEY = `const LAB_CMD_TESTS = { LabExp1: [
  { id: 'e1q1', ask: 'Made-up 1: how long has the computer been on?', accept: ['uptime', 'uptime -p'], wrong: [{ form: 'time', why: 'REASON-time' }], related: ['uptime', 'w'], answer: 'uptime  (MODEL-1)' },
  { id: 'e1q2', ask: 'Made-up 2: the calendar of 2027?', accept: ['cal 2027'], wrong: [{ form: 'cal', why: 'REASON-cal' }], related: ['cal'], answer: 'cal 2027  (MODEL-2)' },
  { id: 'e1q3', ask: 'Made-up 3: the calendar of May 2027?', accept: ['cal 5 2027'], wrong: [], related: ['cal', 'ncal'], answer: 'cal 5 2027  (MODEL-3)' },
  { id: 'e1q4', ask: 'Made-up 4: sort by size?', accept: ['du -a'], wrong: [], related: [], answer: 'du -a  (MODEL-4)' },
], LabExp2: [{ id: 'e2q1', ask: 'Made-up 5', accept: ['sync'], wrong: [], related: [], answer: 'sync' }] };`;

// Like Sheets: an apostrophe in front makes a cell plain text and is not part of the value;
// text that looks like a date turns into one; a text starting with = would become a formula.
function stored(v) {
  if (typeof v !== 'string') return v;
  if (v[0] === "'") return v.slice(1);
  if (v[0] === '=') return { formula: v };
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(v + 'T00:00:00+05:30');
  return v;
}
function makeSheet(name, rows) {
  const s = { name, rows: rows.map((r) => r.map(stored)) };
  const cell = (r, c) => (s.rows[r] && s.rows[r][c] !== undefined ? s.rows[r][c] : '');
  const put = (r, c, v) => { while (s.rows.length <= r) s.rows.push([]); const row = s.rows[r]; while (row.length <= c) row.push(''); row[c] = stored(v); };
  const range = (r1, c1, nr, nc) => {
    const me = {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cell(r1 - 1 + i, c1 - 1 + j))),
      getValue: () => cell(r1 - 1, c1 - 1),
      setValue: (v) => { put(r1 - 1, c1 - 1, v); return me; },
      setValues: (vals) => { if (vals.length !== nr || vals.some((x) => x.length !== nc)) throw new Error('setValues: size differs from the range'); vals.forEach((row, i) => row.forEach((v, j) => put(r1 - 1 + i, c1 - 1 + j, v))); return me; },
      clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (s.rows[r1 - 1 + i]) s.rows[r1 - 1 + i][c1 - 1 + j] = ''; return me; },
    };
    ['setFontWeight', 'setBackground', 'setFontColor', 'setWrap'].forEach((k) => { me[k] = () => me; });
    return me;
  };
  const empty = (v) => v === '' || v == null;
  const lastRow = () => { let n = s.rows.length; while (n > 0 && s.rows[n - 1].every(empty)) n--; return n; };
  const lastCol = () => { let w = 0; s.rows.forEach((r) => r.forEach((v, j) => { if (!empty(v)) w = Math.max(w, j + 1); })); return w; };
  return Object.assign(s, {
    getName: () => name, getDataRange: () => range(1, 1, Math.max(1, lastRow()), Math.max(1, lastCol())),
    getRange: (r, c, nr = 1, nc = 1) => range(r, c, nr, nc),
    appendRow: (row) => { s.rows.length = lastRow(); s.rows.push(row.map(stored)); },
    clearContents: () => { s.rows = []; }, getLastRow: lastRow, getLastColumn: lastCol, setFrozenRows() {}, setColumnWidth() {},
  });
}
function makeDrive() {
  const all = {}; let n = 0;
  const iter = (l) => { let i = 0; return { hasNext: () => i < l.length, next: () => l[i++] }; };
  const folder = (name) => {
    const f = { id: 'folder' + (++n), name, folders: [], files: [], trashed: false, getId: () => f.id, getName: () => name, getUrl: () => 'https://drive.test/' + f.id, isTrashed: () => f.trashed,
      createFolder: (x) => { const g = folder(x); f.folders.push(g); return g; }, getFoldersByName: (x) => iter(f.folders.filter((g) => g.name === x)),
      createFile: (blob) => { const g = { id: 'file' + (++n), name: blob.name, text: blob.text, getId: () => g.id, getUrl: () => 'https://drive.test/' + g.id, getBlob: () => blob }; f.files.push(g); all[g.id] = g; return g; } };
    all[f.id] = f; return f;
  };
  return { all, api: { createFolder: folder, getFolderById: (id) => { if (!all[id]) throw new Error('no folder'); return all[id]; }, getFileById: (id) => { if (!all[id]) throw new Error('no file'); return all[id]; } } };
}
// `key` is the text of a LabAnswers.gs: the made-up one below, or none (null) for "she forgot the file".
function makeWorld(tabs, key = MADE_UP_KEY) {
  const sheets = {}, cache = {}, props = {}, drive = makeDrive(), clock = { now: null, locked: false };
  Object.keys(tabs).forEach((n) => { sheets[n] = makeSheet(n, tabs[n]); });
  const ss = { getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => { if (sheets[n]) throw new Error('tab exists'); return (sheets[n] = makeSheet(n, [])); }, getSheets: () => Object.values(sheets), getSpreadsheetTimeZone: () => 'Asia/Kolkata' };
  class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(Clock.now()); } static now() { return clock.now || Date.now(); } }
  const signed = (buf) => Array.from(buf).map((b) => (b > 127 ? b - 256 : b));
  const ctx = {
    console: { log() {} }, Date: Clock,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    MailApp: { sendEmail() {} }, DriveApp: drive.api,
    CacheService: { getScriptCache: () => ({ get: (k) => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = v; }, removeAll: (ks) => ks.forEach((k) => delete cache[k]) }) },
    Utilities: {
      getUuid: () => crypto.randomUUID(), computeDigest: (_a, t) => signed(crypto.createHash('sha256').update(t, 'utf8').digest()),
      newBlob: (text) => { const b = { text, name: '', setName: (x) => { b.name = x; return b; }, getBytes: () => signed(Buffer.from(text, 'utf8')), getDataAsString: () => text }; return b; },
      formatDate: (d, _tz, f) => { const x = new Date(new Date(d).getTime() + 5.5 * 3600000).toISOString(); return f.replace('yyyy-MM-dd', x.slice(0, 10)).replace('HHmm', x.slice(11, 13) + x.slice(14, 16)).replace('HH.mm.ss', x.slice(11, 19).replace(/:/g, '.')); },
      DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => !clock.locked, waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: (t) => ({ setMimeType: () => t }) },
    ScriptApp: {}, UrlFetchApp: {}, HtmlService: {},
  };
  vm.createContext(ctx);
  vm.runInContext(FILES.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).concat(key || []).join('\n')
    + '\n;this.__api = { doPost, doGet, makeTeacherAccount, removeTeacherAccess, labDashboardData, exportLabTable, saveLabDay, adminConsoleData, saveVisibility, setupLab, addRosterExampleTab, rosterStudents, ADMIN_CONSOLE_HTML, LAB_DASHBOARD_HTML };', ctx, { filename: 'gs' });
  return {
    api: ctx.__api, sheets, drive, props, clock,
    raw: (text) => ctx.__api.doPost({ postData: { contents: text }, parameter: {} }),
    post: (body) => JSON.parse(ctx.__api.doPost({ postData: { contents: JSON.stringify(body) }, parameter: {} })),
    get: (params) => JSON.parse(ctx.__api.doGet({ parameter: params })),
  };
}
module.exports = { makeWorld, MADE_UP_KEY };
