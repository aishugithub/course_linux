// ============================================================
//  LABRECORDS.GS — the lab notebook's records: command tests, session logs,
//  the teacher's decisions, lab days.
//
//  Where this goes: the SAME Apps Script project as Code.gs. Add a script file
//  named LabRecords, paste this in, save, run setupLab once (it asks for
//  permission to use your Drive), then deploy a new version of the web app.
//
//  Sheet tabs (each made on first use; rows are only added, never cleared)
//   LabTests     one row per student and experiment: the FIRST submission, the
//                one that is marked. A second submission is refused.
//   LabLogs      one row per uploaded session log; the latest one counts.
//   LabVerdicts  the teacher's decisions on answers the site could not mark.
//                The newest row for an answer counts; it marks every student.
//   LabDays      the lab day per experiment and class (set in the admin console).
//  The log file itself goes to your Drive: "Foothold Linux lab logs" → class →
//  experiment. The files are private to you; students never get a Drive link.
//
//  Who may do what (checked here, not in the browser)
//   - A student reads and writes only their own records (from the sign-in token).
//   - Only a login that is on a class roster can hand in a test or a log, so a
//     stranger who registers on the site cannot fill your Drive.
//   - labTeacher and labVerdict need a teacher account (Code.gs, withTeacher_).
//
//   - The questions and answers of the command tests are in LabAnswers.gs, which is
//     PRIVATE (never on GitHub). A student gets only the question texts, only for
//     an experiment that is switched on, and after handing in only right / not
//     right with the reason line. Accepted forms go to a teacher account only.
//
//  Marks are not stored as final marks. The test is marked here (CmdMark.gs) from
//  the answers themselves, every time they are read, so a corrected answer key
//  counts for everybody. The log's counts come from the student's browser; the
//  teacher's class list can re-check a stored log.
// ============================================================

const LAB_UNIT_RE = /^LabExp\d{1,2}$/;
const LAB_LOG_MAX = 2 * 1024 * 1024;       // same limit as the page (2 MB)
const LAB_PRACTICE_PER_HOUR = 20;           // practice checks per student and experiment
const LAB_LOGS_PER_DAY = 10;               // uploads per student, experiment and day
const LAB_FOLDER_NAME = 'Foothold Linux lab logs';

const LAB_TEST_HEAD = ['SubmittedAt', 'Login', 'Class', 'UnitId', 'Answers', 'Correct', 'Wrong', 'Review', 'Blank', 'PastesBlocked', 'Marking'];
const LAB_LOG_HEAD = ['UploadedAt', 'Login', 'Class', 'UnitId', 'CloudUser', 'NameCheck', 'RecordedOn', 'LabDay', 'ProgramsDone', 'Programs', 'Retries', 'TypingFixes', 'PastedLines', 'Minutes', 'Warnings', 'Bytes', 'Digest', 'FileId', 'File'];
const LAB_VERDICT_HEAD = ['DecidedAt', 'QuestionId', 'Typed', 'Decision', 'Key', 'By'];
const LAB_DAY_HEAD = ['UnitId', 'Class', 'Date', 'ChangedAt'];

function setupLabSheets_() {
  sheetWithHeader('LabTests', LAB_TEST_HEAD);
  sheetWithHeader('LabLogs', LAB_LOG_HEAD);
  sheetWithHeader('LabVerdicts', LAB_VERDICT_HEAD);
  sheetWithHeader('LabDays', LAB_DAY_HEAD);
}

// Run once from the editor (or the Foothold menu). Safe to run again.
function setupLab() {
  setupLabSheets_();
  const key = labKeyReady_() ? '' : 'WAIT: ' + LAB_NO_KEY_TEACHER + '\n\n';
  return key + 'The lab tabs are ready. Session logs go to the Drive folder: ' + labFolder_().getUrl();
}
function menuSetupLab() {
  const ui = SpreadsheetApp.getUi();
  ui.alert('Foothold lab', setupLab(), ui.ButtonSet.OK);
}

// ---------- small helpers ----------

function labData_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  return sh && sh.getLastRow() > 1 ? sh.getDataRange().getValues().slice(1) : [];
}
function labIso_(v) { const d = v ? new Date(v) : null; return d && !isNaN(d.getTime()) ? d.toISOString() : ''; }
// A date cell as yyyy-mm-dd (a date the teacher typed is a real date in Sheets).
function labDate_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  const m = /^'?(\d{4}-\d{2}-\d{2})/.exec(String(v));
  return m ? m[1] : '';
}
function labNum_(v, max) { const n = Math.round(Number(v)); return isFinite(n) ? Math.min(Math.max(n, 0), max) : 0; }
function labJson_(v, empty) { try { const x = JSON.parse(String(v)); return x && typeof x === 'object' ? x : empty; } catch (e) { return empty; } }
function labUnit_(body) { const u = String(body.unitId || ''); return LAB_UNIT_RE.test(u) ? u : ''; }
const LAB_BAD_UNIT = { success: false, message: 'Unknown experiment.' };
const LAB_NOT_ON_ROSTER = { success: false, code: 'ROSTER', message: 'Your sign-in is not on a class list yet, so this could not be handed in. Ask your teacher to add you, then try again. Your work is kept on this device.' };

// ---------- the command tests: questions, marking ----------

const LAB_NO_KEY_TEACHER = 'The command-test questions are missing. Add your private file LabAnswers.gs to this Apps Script project (script file name: LabAnswers), then Deploy → Manage deployments → Edit → New version.';
const LAB_NO_KEY_STUDENT = 'The command test is not ready yet. Please tell your teacher.';
const LAB_CLOSED = { success: false, code: 'CLOSED', message: 'This experiment is not open for you now. Your work is kept on this device; hand it in when your teacher opens the experiment.' };

function labKeyReady_() { return typeof LAB_CMD_TESTS !== 'undefined' && !!LAB_CMD_TESTS && typeof CmdMark !== 'undefined'; }
function labQuestions_(unitId) { return labKeyReady_() && Object.prototype.hasOwnProperty.call(LAB_CMD_TESTS, unitId) ? LAB_CMD_TESTS[unitId] : []; }

// Is the experiment switched on for this class? The same rule as the site
// (visibility.js): module and experiment are both off until switched on, and a
// class's own switch beats the one for all classes.
function labOpen_(unitId, cls) {
  const rows = visibilityRows_();   // Admin.gs
  const on = function (key) {
    let all = '', own = '';
    rows.forEach(function (r) { if (r.key !== key) return; if (r.cls.toUpperCase() === 'ALL') all = r.state; else if (cls && r.cls === cls) own = r.state; });
    return (own || all) === 'on';
  };
  return on('M:LAB') && on('U:' + unitId);
}

const labMemo_ = {};
// One answer, as CmdMark sees it, without the teacher's decisions: { status, why, key? }.
function labMarkOne_(q, typed) {
  const k = q.id + '\n' + typed;
  if (!labMemo_[k]) {
    const m = CmdMark.markAnswer(q, typed, {});
    labMemo_[k] = m.status === 'review' ? { status: 'review', why: m.why, key: CmdMark.answerKey(typed) } : { status: m.status, why: m.why };
  }
  return labMemo_[k];
}
// { questionId: { status, why, key? } } for one set of answers.
function labMark_(unitId, answers) {
  const out = {};
  labQuestions_(unitId).forEach(function (q) { out[q.id] = labMarkOne_(q, String(answers[q.id] == null ? '' : answers[q.id])); });
  return out;
}
// What the browser is told per question: right / not right / waiting / empty and
// the reason line. Never the accepted forms or the model answer.
function labResults_(unitId, answers, verdicts) {
  const marks = labMark_(unitId, answers), out = {};
  Object.keys(marks).forEach(function (q) {
    const m = marks[q], v = verdicts[q] && m.key !== undefined ? verdicts[q][m.key] : undefined;
    out[q] = v === true ? { status: 'correct', why: 'Accepted by your teacher.' }
      : v === false ? { status: 'wrong', why: 'Your teacher marked this answer as not right.' } : { status: m.status, why: m.why };
  });
  return out;
}
function labCount_(marks) {
  const c = { correct: 0, wrong: 0, review: 0, blank: 0 };
  Object.keys(marks).forEach(function (q) { c[marks[q].status] += 1; });
  return c;
}
// Only this experiment's question ids, as short texts.
function labAnswersIn_(given, unitId) {
  const prefix = labPrefix_(unitId), out = {};
  if (!given || typeof given !== 'object') return out;
  Object.keys(given).filter(function (q) { return q.indexOf(prefix) === 0 && /^e\d{1,2}q\d{1,2}$/.test(q); }).slice(0, 20)
    .forEach(function (q) { out[q] = String(given[q] == null ? '' : given[q]).slice(0, 300); });
  return out;
}
// A test as the student may see it: their own answers and how they were marked.
function labOwnTest_(t, verdicts) {
  return { at: t.at, answers: t.answers, results: labKeyReady_() ? labResults_(t.unitId, t.answers, verdicts) : null };
}

// ---------- lab days ----------

function labDayRows_() {
  return labData_('LabDays').map(function (r) { return { unitId: String(r[0]).trim(), cls: String(r[1]).trim() || 'ALL', date: labDate_(r[2]) }; })
    .filter(function (r) { return LAB_UNIT_RE.test(r.unitId) && r.date; });
}
// The class's own day, else the day set for all classes, else ''.
function labDayFor_(unitId, cls) {
  let all = '', own = '';
  labDayRows_().forEach(function (r) { if (r.unitId !== unitId) return; if (cls && r.cls === cls) own = r.date; else if (r.cls === 'ALL') all = r.date; });
  return own || all;
}
// Called by the admin console (Admin.gs). An empty date removes the setting for that class.
function saveLabDay(unitId, cls, date) {
  unitId = String(unitId || ''); cls = String(cls || 'ALL').trim(); date = String(date || '').trim();
  if (!LAB_UNIT_RE.test(unitId)) throw new Error('Not an experiment: ' + unitId);
  if (cls !== 'ALL' && rosterClasses().indexOf(cls) === -1) throw new Error('There is no roster tab for the class ' + cls + '.');
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date).getTime()))) throw new Error('Pick a date.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheetWithHeader('LabDays', LAB_DAY_HEAD);
    let at = 0;
    labData_('LabDays').forEach(function (r, i) { if (String(r[0]).trim() === unitId && (String(r[1]).trim() || 'ALL') === cls) at = i + 2; });
    const row = [unitId, cls, date ? "'" + date : '', new Date().toISOString()];
    if (at) sh.getRange(at, 1, 1, 4).setValues([row]); else if (date) sh.appendRow(row);
  } finally { lock.releaseLock(); }
  return JSON.stringify(labDayRows_());
}

// ---------- the teacher's decisions ----------

// { questionId: { key: true | false } }. The newest row for an answer counts;
// the decision "cleared" takes it back.
function labVerdicts_(prefix) {
  const out = {};
  labData_('LabVerdicts').forEach(function (r) {
    const q = String(r[1]).trim(), d = String(r[3]).trim();
    let key; try { key = JSON.parse(String(r[4])); } catch (e) { return; }
    if (!q || typeof key !== 'string' || (prefix && q.indexOf(prefix) !== 0)) return;
    if (d === 'cleared') { if (out[q]) delete out[q][key]; }
    else if (d === 'accepted' || d === 'not right') { out[q] = out[q] || {}; out[q][key] = d === 'accepted'; }
  });
  Object.keys(out).forEach(function (q) { if (!Object.keys(out[q]).length) delete out[q]; });
  return out;
}
function labPrefix_(unitId) { return 'e' + unitId.replace('LabExp', '') + 'q'; }   // question ids: e1q1, e10q6

// Action labVerdict { questionId, key, typed, ok: true | false | null } — teacher only.
function handleLabVerdict(body, login) {
  const q = String(body.questionId || ''), key = body.key;
  const word = body.ok === true ? 'accepted' : body.ok === false ? 'not right' : body.ok === null ? 'cleared' : '';
  if (!word || !/^e\d{1,2}q\d{1,2}$/.test(q) || typeof key !== 'string' || !key || key.length > 400) return { success: false, message: 'That decision could not be read.' };
  sheetWithHeader('LabVerdicts', LAB_VERDICT_HEAD).appendRow([new Date().toISOString(), q, safeText_(body.typed, 300), word, JSON.stringify(key), safeText_(login, 120)]);
  return { success: true, verdicts: labVerdicts_(q.replace(/q\d+$/, 'q')) };
}

// ---------- records ----------

// `marking` is worked out from the answers now; the stored one is used only when
// LabAnswers.gs is missing.
function labTests_(filter) {
  return labData_('LabTests').map(function (r) {
    return { at: labIso_(r[0]), login: String(r[1]).trim(), unitId: String(r[3]), answers: labJson_(r[4], {}), pastes: Number(r[9]) || 0, stored: labJson_(r[10], {}) };
  }).filter(filter).map(function (t) { t.marking = labQuestions_(t.unitId).length ? labMark_(t.unitId, t.answers) : t.stored; return t; });
}
function labLogs_(filter) {
  return labData_('LabLogs').map(function (r) {
    return { at: labIso_(r[0]), login: String(r[1]).trim(), unitId: String(r[3]), cloudUser: String(r[4]), nameCheck: String(r[5]), recordedOn: labDate_(r[6]), labDay: labDate_(r[7]),
      programsDone: Number(r[8]) || 0, programs: Number(r[9]) || 0, retries: Number(r[10]) || 0, corrections: Number(r[11]) || 0, pasted: Number(r[12]) || 0,
      minutes: r[13] === '' ? null : Number(r[13]), warnings: Number(r[14]) || 0, digest: String(r[16]), fileId: String(r[17]), url: String(r[18]) };
  }).filter(filter);
}
function labMineOf_(login, unitId) { const me = loginKey(login); return function (x) { return loginKey(x.login) === me && x.unitId === unitId; }; }
// What a student may see of their own log row: no Drive link, and no other student's name.
function labOwnLog_(x) {
  return x ? { at: x.at, cloudUser: x.cloudUser, nameCheck: x.nameCheck.indexOf('also used by') === 0 ? 'also used by another student' : x.nameCheck,
    recordedOn: x.recordedOn, programsDone: x.programsDone, programs: x.programs, retries: x.retries, corrections: x.corrections, digest: x.digest } : null;
}

// Action labMine { unitId }: the caller's own records for one experiment, and the
// test's question texts when the experiment is open to them. `testNote` says why
// there are no questions. A teacher account gets the questions with the full key.
function handleLabMine(body, login) {
  const unitId = labUnit_(body);
  if (!unitId) return LAB_BAD_UNIT;
  const s = rosterFind(login), mine = labMineOf_(login, unitId), qs = labQuestions_(unitId);
  const teacher = roleOfLogin_(login) === 'teacher';
  const test = labTests_(mine)[0] || null, logs = labLogs_(mine);
  const note = teacher ? (qs.length ? '' : LAB_NO_KEY_TEACHER)
    : !s ? LAB_NOT_ON_ROSTER.message : !labOpen_(unitId, s.cls) ? LAB_CLOSED.message : !qs.length ? LAB_NO_KEY_STUDENT : '';
  return {
    success: true, onRoster: !!s, labDay: labDayFor_(unitId, s ? s.cls : ''), cloudUser: s ? s.cloudUser : '',
    questions: note ? [] : teacher ? qs : qs.map(function (q) { return { id: q.id, ask: q.ask }; }),
    testNote: note,
    test: test ? labOwnTest_(test, labVerdicts_(labPrefix_(unitId))) : null,
    log: labOwnLog_(logs[logs.length - 1]),
  };
}

// Action labSaveTest { unitId, answers, pastes }. First submission only. It is
// marked here; any marking sent by the browser is ignored.
function handleLabSaveTest(body, login) {
  const unitId = labUnit_(body);
  if (!unitId) return LAB_BAD_UNIT;
  const answers = labAnswersIn_(body.answers, unitId), prefix = labPrefix_(unitId);
  if (roleOfLogin_(login)) {      // a teacher account's own work is marked for the page, not recorded
    return labKeyReady_() ? { success: true, teacher: true, results: labResults_(unitId, answers, labVerdicts_(prefix)) } : { success: false, code: 'NO_KEY', message: LAB_NO_KEY_TEACHER };
  }
  const s = rosterFind(login);
  if (!s) return LAB_NOT_ON_ROSTER;
  const had = labTests_(labMineOf_(login, unitId))[0];
  if (had) return { success: true, already: true, test: labOwnTest_(had, labVerdicts_(prefix)) };
  if (!labOpen_(unitId, s.cls)) return LAB_CLOSED;
  if (!Object.keys(answers).length) return { success: false, message: 'The answers could not be read.' };

  // LabAnswers.gs missing: the answers are kept all the same, and marked as soon as it is there.
  const marks = labMark_(unitId, answers), ready = Object.keys(marks).length > 0, count = labCount_(marks), stored = {};
  Object.keys(marks).forEach(function (q) { stored[q] = marks[q].key === undefined ? { status: marks[q].status } : { status: marks[q].status, key: marks[q].key.slice(0, 400) }; });
  const now = new Date().toISOString(), n = function (k) { return ready ? count[k] : ''; };
  sheetWithHeader('LabTests', LAB_TEST_HEAD).appendRow([now, safeText_(login, 120), safeText_(s.cls, 60), unitId, JSON.stringify(answers), n('correct'), n('wrong'), n('review'), n('blank'), labNum_(body.pastes, 999), JSON.stringify(stored)]);
  return { success: true, test: labOwnTest_({ at: now, unitId: unitId, answers: answers }, labVerdicts_(prefix)) };
}

// Action labPractice { unitId, answers }: marks practice answers. Only after the
// marked try has been handed in; nothing is stored.
function handleLabPractice(body, login) {
  const unitId = labUnit_(body);
  if (!unitId) return LAB_BAD_UNIT;
  const teacher = roleOfLogin_(login) === 'teacher';
  if (!teacher) {
    const s = rosterFind(login);
    if (!s) return LAB_NOT_ON_ROSTER;
    if (!labOpen_(unitId, s.cls)) return LAB_CLOSED;
    const me = labMineOf_(login, unitId);
    if (!labData_('LabTests').some(function (r) { return me({ login: String(r[1]).trim(), unitId: String(r[3]) }); })) return { success: false, code: 'FIRST', message: 'Hand in your marked test first. You can practise after that.' };
    const cache = CacheService.getScriptCache(), k = 'prac:' + loginKey(login) + ':' + unitId + ':' + Math.floor(Date.now() / 3600000);
    const n = Number(cache.get(k)) || 0;
    if (n >= LAB_PRACTICE_PER_HOUR) return { success: false, code: 'LIMIT', message: 'That is ' + LAB_PRACTICE_PER_HOUR + ' practice checks in one hour. Take a break, read your lab manual, and try again later.' };
    cache.put(k, String(n + 1), 3700);
  }
  if (!labKeyReady_()) return { success: false, code: 'NO_KEY', message: teacher ? LAB_NO_KEY_TEACHER : LAB_NO_KEY_STUDENT };
  return { success: true, results: labResults_(unitId, labAnswersIn_(body.answers, unitId), labVerdicts_(labPrefix_(unitId))) };
}

// ---------- session logs ----------

function labFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('LAB_FOLDER_ID');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* deleted: make a new one */ } }
  const folder = DriveApp.createFolder(LAB_FOLDER_NAME);
  props.setProperty('LAB_FOLDER_ID', folder.getId());
  return folder;
}
function labSubFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function labFileWord_(v) { return String(v).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 60) || 'x'; }

// Action labSaveLog { unitId, text, summary }. The file is checked here again:
// size, text only, made by script. The class, dates and file name are ours.
function handleLabSaveLog(body, login) {
  const unitId = labUnit_(body);
  if (!unitId) return LAB_BAD_UNIT;
  if (roleOfLogin_(login)) return { success: true, teacher: true };
  const s = rosterFind(login);
  if (!s) return LAB_NOT_ON_ROSTER;
  const text = body.text;
  if (typeof text !== 'string' || !text) return { success: false, code: 'NOT_A_LOG', message: 'The file is empty.' };
  const blob = text.length <= LAB_LOG_MAX ? Utilities.newBlob(text, 'text/plain') : null;
  const bytes = blob ? blob.getBytes().length : text.length;
  if (bytes > LAB_LOG_MAX) return { success: false, code: 'NOT_A_LOG', message: 'This file is too big for one lab session (over 2 MB). Is it the right file?' };
  const began = /^Script started on (\d{4}-\d{2}-\d{2})/m.exec(text);
  if (!began || text.indexOf('\u0000') !== -1) return { success: false, code: 'NOT_A_LOG', message: 'This is not a file that the command script made, so it was not handed in.' };

  const digest = hexOf(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8));
  const mine = labLogs_(labMineOf_(login, unitId)), last = mine[mine.length - 1];
  if (last && last.digest === digest) return { success: true, already: true, log: labOwnLog_(last) };
  const dayAgo = Date.now() - 24 * 3600 * 1000;
  if (mine.filter(function (x) { return new Date(x.at).getTime() > dayAgo; }).length >= LAB_LOGS_PER_DAY) {
    return { success: false, code: 'LIMIT', message: 'You have handed in ' + LAB_LOGS_PER_DAY + ' logs for this experiment in one day. Your last one counts. Try again tomorrow.' };
  }

  // The Cloud Shell name: believed only if the log itself shows it.
  const sum = body.summary && typeof body.summary === 'object' ? body.summary : {};
  const said = String(sum.user || '');
  const cloudUser = /^[a-z_][a-z0-9_.-]{0,40}$/i.test(said) && text.indexOf(said + '@') !== -1 ? said : '';
  let nameCheck = cloudUser ? 'ok' : 'no name found';
  if (cloudUser) {
    const low = cloudUser.toLowerCase();
    const twin = rosterStudents().filter(function (x) { return x.cloudUser.toLowerCase() === low && !(x.tab === s.tab && x.row === s.row); })[0];
    if (s.cloudUser && s.cloudUser.toLowerCase() !== low) nameCheck = 'expected ' + s.cloudUser;
    else if (twin) nameCheck = 'also used by ' + (twin.rollNo || twin.otherLogin);
    else if (!s.cloudUser) rosterSetCloudUser_(s, cloudUser);
  }

  const now = new Date();
  const stamp = Utilities.formatDate(now, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd_HHmm');
  const folder = labSubFolder_(labSubFolder_(labFolder_(), labFileWord_(s.cls)), unitId);
  const file = folder.createFile(blob.setName(unitId + '_' + labFileWord_(s.rollNo || login) + '_' + stamp + '.txt'));
  const day = labDayFor_(unitId, s.cls), of = labNum_(sum.of, 20);
  sheetWithHeader('LabLogs', LAB_LOG_HEAD).appendRow([
    now.toISOString(), safeText_(login, 120), safeText_(s.cls, 60), unitId, cloudUser, safeText_(nameCheck, 120), "'" + began[1], day ? "'" + day : '',
    Math.min(labNum_(sum.programsDone, 20), of), of, labNum_(sum.retries, 9999), labNum_(sum.corrections, 99999), labNum_(sum.pasted, 9999),
    sum.minutes == null ? '' : labNum_(sum.minutes, 9999), labNum_(sum.warnings, 50), bytes, digest, file.getId(), file.getUrl(),
  ]);
  const saved = labLogs_(labMineOf_(login, unitId));
  return { success: true, log: labOwnLog_(saved[saved.length - 1]) };
}

// Action labLogText { unitId, login? }: the latest log, as text. A student gets
// their own; a teacher account may name a student. Only files listed in LabLogs.
function handleLabLogText(body, login) {
  const unitId = labUnit_(body);
  if (!unitId) return LAB_BAD_UNIT;
  const who = body.login && roleOfLogin_(login) === 'teacher' ? String(body.login) : login;
  const logs = labLogs_(labMineOf_(who, unitId)), last = logs[logs.length - 1];
  if (!last) return { success: false, message: 'No log has been handed in.' };
  try { return { success: true, at: last.at, text: DriveApp.getFileById(last.fileId).getBlob().getDataAsString('UTF-8') }; }
  catch (e) { return { success: false, message: 'The log file could not be opened. It may have been removed from the Drive folder.' }; }
}

// Everyone on the rosters (teachers left out), and a finder that puts a login on its row.
function labPeople_() {
  const teachers = teacherLogins_(), roster = rosterStudents(), at = {}, people = [];
  roster.forEach(function (s) {
    if (teachers[loginKey(s.rollNo)] || teachers[loginKey(s.otherLogin)]) return;
    const p = { rollNo: s.rollNo || s.otherLogin, name: s.name, cls: s.cls, cloudUser: s.cloudUser };
    at[s.tab + '|' + s.row] = p; people.push(p);
  });
  return { teachers: teachers, people: people, of: function (login) {
    const s = rosterFind(login, roster), k = s ? s.tab + '|' + s.row : 'x|' + loginKey(login);
    if (!at[k]) { at[k] = { rollNo: String(login), name: '', cls: '', cloudUser: '' }; people.push(at[k]); }
    return at[k];
  } };
}

// Action labTeacher { unitId } — teacher only: the class list for one experiment.
function handleLabTeacher(body) {
  const unitId = labUnit_(body);
  if (!unitId) return LAB_BAD_UNIT;
  const all = labPeople_(), here = function (x) { return x.unitId === unitId && !all.teachers[loginKey(x.login)]; };
  labTests_(here).forEach(function (t) { const p = all.of(t.login); if (!p.test) p.test = { at: t.at, answers: t.answers, pastes: t.pastes, marking: t.marking }; });
  labLogs_(here).forEach(function (l) { all.of(l.login).log = l; });      // rows are in time order: the last one counts
  const qs = labQuestions_(unitId);
  return { success: true, questions: qs, testNote: qs.length ? '' : LAB_NO_KEY_TEACHER, classes: rosterClasses(), people: all.people, verdicts: labVerdicts_(labPrefix_(unitId)),
    days: labDayRows_().filter(function (r) { return r.unitId === unitId; }) };
}
