// ============================================================
//  LABDASHBOARD.GS — the Linux lab's dashboard (Foothold → Lab dashboard) and
//  its activity log.
//
//  Where this goes: the SAME Apps Script project as Code.gs. Add a script file
//  named LabDashboard, paste this in, save, and deploy a new version of the web
//  app (Deploy → Manage deployments → edit → New version). Reload the Sheet.
//
//  What it does
//   1. logLabEvents (called by the site): the lab's events go to their own tab,
//      "LabEvents", never to "Events". Same columns as Events:
//      Timestamp | AnonId | UserId | EventType | CourseId | UnitId | Detail
//      UserId is filled in from the sign-in token only, never as sent.
//   2. Foothold → Lab dashboard: per student and experiment, the command test
//      (LabTests, with the teacher's decisions), the session log (LabLogs), DRAFT
//      marks, blocked pastes and the date saved. A class filter uses the rosters.
//      Teacher accounts are left out.
// ============================================================

const LAB_EVENT_TYPES = ['lab_open', 'lab_cmdtest_submit', 'lab_log_checked', 'lab_paste_blocked', 'lab_complete'];
// DRAFT marks per experiment, not decided yet. Same numbers as DRAFT_MARKS in
// src/lab/labStore.js: change both together.
const LAB_DRAFT_MARKS = { test: 5, log: 5 };
const LAB_EXPERIMENTS = [
  ['LabExp1', 'Getting started, basic commands'],
  ['LabExp2', 'Directories and files'],
  ['LabExp3', 'Editors, man, paths and variables'],
  ['LabExp4', 'Users, permissions, pipes and filters'],
  ['LabExp5', 'Installing bioinformatics software'],
  ['LabExp6', 'First shell scripts'],
  ['LabExp7', 'Conditional statements'],
  ['LabExp8', 'Loops and case'],
  ['LabExp9', 'Functions'],
  ['LabExp10', 'File handling'],
];

// ── 1. The site's batches of lab events ─────────────────────
// body: { token, events: [{ at, anonId, userId, eventType, courseId, unitId, detail }] }
// Who it is comes from the sign-in token (as for progress); without one, UserId stays empty.
function handleLogLabEvents(body) {
  let events = body.events;
  if (typeof events === 'string') { try { events = JSON.parse(events); } catch (e) { events = []; } }
  if (!Array.isArray(events) || !events.length) return { success: true, added: 0 };
  const who = body.token ? sessionRollNo(body.token) : null;
  const now = Date.now();
  const rows = events.slice(0, 200).filter(function (ev) {
    return ev && LAB_EVENT_TYPES.indexOf(String(ev.eventType)) !== -1 && /^LabExp\d{1,2}$/.test(String(ev.unitId || ''));
  }).map(function (ev) {
    // The browser's own time, unless it is more than a day away from the server's.
    let at = new Date(ev.at);
    if (isNaN(at.getTime()) || Math.abs(at.getTime() - now) > 86400000) at = new Date(now);
    return [
      at.toISOString(),
      safeText_(ev.anonId, 80),
      safeText_(who, 120),
      String(ev.eventType),
      safeText_(ev.courseId, 60),
      String(ev.unitId),
      safeText_(ev.detail, 4000),
    ];
  });
  if (!rows.length) return { success: true, added: 0 };
  const sheet = labEventsSheet_();
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 7).setValues(rows);
  return { success: true, added: rows.length };
}

function labEventsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('LabEvents');
  if (!sheet) {
    sheet = ss.insertSheet('LabEvents');
    sheet.appendRow(['Timestamp', 'AnonId', 'UserId', 'EventType', 'CourseId', 'UnitId', 'Detail']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// ── 2. The dashboard ─────────────────────────────────────────
function openLabDashboard() {
  const html = HtmlService.createHtmlOutput(LAB_DASHBOARD_HTML).setWidth(1280).setHeight(760);
  SpreadsheetApp.getUi().showModalDialog(html, 'Foothold — lab dashboard');
}

// Correct answers of one test, as marked from its answers (LabRecords.gs), plus the
// teacher's decisions on the answers that were waiting.
function labTestScore_(marking, verdicts) {
  const c = { of: 0, correct: 0, waiting: 0 };
  Object.keys(marking).forEach(function (q) {
    const m = marking[q]; c.of += 1;
    const v = verdicts[q] && m.key !== undefined ? verdicts[q][m.key] : undefined;
    if (m.status === 'correct' || (m.status === 'review' && v === true)) c.correct += 1;
    else if (m.status === 'review' && v === undefined) c.waiting += 1;
  });
  return c;
}

function labDashboardData() {
  const all = labPeople_(), verdicts = labVerdicts_('');      // LabRecords.gs
  const cell = function (login, unit) {
    const p = all.of(login);
    p.rec = p.rec || {};
    return p.rec[unit] || (p.rec[unit] = { test: null, log: null, pastes: 0, opened: false, saved: '', last: '' });
  };
  const ok = function (login, unit) { return login && LAB_UNIT_RE.test(unit) && !all.teachers[loginKey(login)]; };
  const seen = function (x, at) { if (at > x.last) x.last = at; };
  labTests_(function (t) { return ok(t.login, t.unitId); }).forEach(function (t) {
    const x = cell(t.login, t.unitId); if (x.test) return;    // the first submission counts
    x.test = labTestScore_(t.marking, verdicts); x.test.at = t.at; seen(x, t.at);
  });
  labLogs_(function (l) { return ok(l.login, l.unitId); }).forEach(function (l) {
    const x = cell(l.login, l.unitId);
    x.log = { at: l.at, done: l.programsDone, of: l.programs, retries: l.retries, fixes: l.corrections, pasted: l.pasted, on: l.recordedOn, day: l.labDay, user: l.cloudUser, check: l.nameCheck, url: l.url }; seen(x, l.at);
  });
  labData_('LabEvents').forEach(function (r) {
    const login = String(r[2]).trim(), unit = String(r[5]);
    if (!ok(login, unit)) return;
    const x = cell(login, unit); x.opened = true; seen(x, labIso_(r[0]));
    if (String(r[3]) === 'lab_paste_blocked') x.pastes += 1;
  });
  labData_('Progress').forEach(function (r) {
    const login = String(r[0]).trim(), unit = String(r[2]);
    if (ok(login, unit)) cell(login, unit).saved = labIso_(r[3]);
  });
  return JSON.stringify({ note: labKeyReady_() ? '' : LAB_NO_KEY_TEACHER, experiments: LAB_EXPERIMENTS, marks: LAB_DRAFT_MARKS, classes: rosterClasses(), people: all.people });
}

// Writes the table on screen to a new tab of its own, so an earlier export is never overwritten.
function exportLabTable(rows) {
  if (!Array.isArray(rows) || !rows.length) return 'Nothing to export.';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const stamp = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH.mm.ss');
  const sh = ss.insertSheet('Lab export ' + stamp);
  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows.map(function (r) { return r.map(function (c) { return typeof c === 'number' ? c : safeText_(c, 500); }); }));
  return 'Saved ' + (rows.length - 1) + ' rows to the tab "Lab export ' + stamp + '".';
}

const LAB_DASHBOARD_HTML = String.raw`<!doctype html>
<html><head><base target="_top"><meta charset="utf-8">
<style>
  :root { --ink:#16294A; --soft:#40506A; --muted:#7A879B; --line:#E7E0D2; --bg:#FBF9F4; --good:#1F7A4D; --warn:#B0651F; --bad:#B0322F; --amber:#E7A13E; }
  body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: var(--ink); margin: 0; background: var(--bg); font-size: 13.5px; }
  header { display:flex; gap:12px; align-items:center; flex-wrap:wrap; padding: 12px 16px; background:#fff; border-bottom:1px solid var(--line); position:sticky; top:0; z-index:2; }
  h1 { font-size: 17px; margin: 0 12px 0 0; }
  select, button { font: inherit; padding: 6px 10px; border-radius: 7px; border: 1px solid #D6CCB8; background: #fff; color: var(--ink); }
  button.on { background: var(--ink); color: #fff; border-color: var(--ink); }
  main { padding: 14px 16px 40px; }
  table { border-collapse: collapse; width: 100%; background: #fff; border: 1px solid var(--line); }
  th, td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; white-space: nowrap; }
  th { position: sticky; top: 57px; background: #F5F1E8; font-size: 12px; color: var(--soft); cursor: pointer; }
  td.c, th.c { text-align: center; }
  .muted { color: var(--muted); }
  .pill { display:inline-block; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .done { background:#E3F1E9; color: var(--good); } .doing { background:#FBEBD6; color: var(--warn); } .none { background:#F7E1E0; color: var(--bad); }
  .cards { display:grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; }
  .card { background:#fff; border:1px solid var(--line); border-radius: 10px; padding: 10px 12px; }
  .card h3 { margin: 0 0 6px; font-size: 14px; }
  .names { font-size: 12.5px; color: var(--soft); line-height: 1.6; white-space: normal; }
  #problem { color: var(--bad); }
  .note { color: var(--muted); font-size: 12.5px; margin: 0 0 10px; }
</style></head>
<body>
<header>
  <h1>Lab dashboard</h1>
  <label>Class <select id="cls"></select></label>
  <label>Experiment <select id="exp"></select></label>
  <button id="vStudents" class="on">Students × experiments</button>
  <button id="vDetail">One experiment in detail</button>
  <button id="vExps">Who is done</button>
  <button id="export">Export to a new tab</button>
  <span id="problem"></span><span id="msg" class="muted"></span>
</header>
<main id="main"><p class="muted">Loading the lab records…</p></main>
<script>
var D = null, view = 'students';
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
function day(iso) { return iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function recOf(p, unit) { return (p.rec || {})[unit]; }
function status(r) { return !r || !(r.opened || r.test || r.log || r.saved) ? 'none' : r.test && r.log ? 'done' : 'doing'; }
function pill(s) { return '<span class="pill ' + s + '">' + (s === 'done' ? 'Test and log in' : s === 'doing' ? 'Started' : 'Not started') + '</span>'; }
function who(p) { return esc(p.name || p.rollNo) + (p.name ? ' <span class="muted">' + esc(p.rollNo) + '</span>' : ''); }
function r1(x) { return Math.round(x * 10) / 10; }
function testMark(r) { return r && r.test && r.test.of ? r1(r.test.correct / r.test.of * D.marks.test) : null; }
function logMark(r) { return r && r.log && r.log.of ? r1(r.log.done / r.log.of * D.marks.log) : null; }
function total(r) { var t = testMark(r), l = logMark(r); return t === null || l === null ? null : r1(t + l); }
var MAX = function () { return D.marks.test + D.marks.log; };
var DRAFT = '<strong style="color:var(--warn)">DRAFT marks</strong>, not decided yet: command test ' ;
function draftNote() { return DRAFT + D.marks.test + ' + session log ' + D.marks.log + '. Retries and typing fixes show effort; they never cost marks.'; }

function shownPeople() {
  var c = $('cls').value;
  return D.people.filter(function (p) { return c === '' || (c === '-' ? !p.cls : p.cls === c); }).sort(regCmp);
}
// By register number (numbers compared as numbers); students on no roster last.
function regCmp(a, b) {
  function key(p) { var k = String(p.rollNo || '').trim().toLowerCase(), at = k.indexOf('@'); return at > 0 ? k.slice(0, at) : k; }
  if (!a.cls !== !b.cls) return a.cls ? -1 : 1;
  return key(a).localeCompare(key(b), undefined, { numeric: true, sensitivity: 'base' });
}

function start(json) {
  D = JSON.parse(json);
  var opts = '<option value="">All students</option>' + D.classes.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  if (D.people.some(function (p) { return !p.cls; }) && D.classes.length) opts += '<option value="-">Not in a roster</option>';
  $('cls').innerHTML = opts;
  $('exp').innerHTML = D.experiments.map(function (e, i) { return '<option value="' + e[0] + '">' + (i + 1) + '. ' + esc(e[1]) + '</option>'; }).join('');
  render();
}

function render() {
  $('vStudents').className = view === 'students' ? 'on' : '';
  $('vDetail').className = view === 'detail' ? 'on' : '';
  $('vExps').className = view === 'exps' ? 'on' : '';
  $('exp').disabled = view !== 'detail';
  var ppl = shownPeople();
  if (!ppl.length) { $('main').innerHTML = '<p class="muted">No students yet. Add roster tabs (Roster E01, …) or wait for students to sign in and open the lab.</p>'; return; }
  if (view === 'students') renderMatrix(ppl); else if (view === 'detail') renderDetail(ppl); else renderExps(ppl);
}

function renderMatrix(ppl) {
  var h = '<p class="note">Each cell: the draft total out of ' + MAX() + ' once both the test and the log are in. ' + draftNote() + '</p>';
  h += '<table><tr><th>Student</th><th>Class</th>' + D.experiments.map(function (e, i) { return '<th class="c" title="' + esc(e[1]) + '">Exp ' + (i + 1) + '</th>'; }).join('') + '<th class="c">Both in</th></tr>';
  ppl.forEach(function (p) {
    var n = 0;
    h += '<tr><td>' + who(p) + '</td><td>' + esc(p.cls) + '</td>' + D.experiments.map(function (e) {
      var r = recOf(p, e[0]), s = status(r);
      if (s === 'done') n++;
      return '<td class="c">' + (s === 'done' ? '<span class="pill done">' + total(r) + '</span>' + (r.test.waiting ? ' <span class="muted" title="answers waiting for your decision">⏳' + r.test.waiting + '</span>' : '') : s === 'doing' ? '<span class="pill doing">' + (r.test ? 'log?' : r.log ? 'test?' : 'opened') + '</span>' : '<span class="muted">-</span>') + '</td>';
    }).join('') + '<td class="c"><strong>' + n + '</strong> / ' + D.experiments.length + '</td></tr>';
  });
  $('main').innerHTML = h + '</table>';
}

function detailRows(ppl, unit) { return ppl.map(function (p) { var r = recOf(p, unit); return { p: p, r: r, s: status(r) }; }); }
var dash = '<span class="muted">-</span>';

function renderDetail(ppl) {
  var h = '<p class="note">' + draftNote() + ' Decide on waiting answers on the lab site, signed in with your teacher account.</p>';
  h += '<table><tr><th>Student</th><th>Class</th><th>Status</th><th class="c">Test</th><th class="c">Waiting</th><th class="c">Programs</th><th class="c">Draft total</th><th class="c">Retries</th><th class="c">Typing fixes</th><th class="c">Lines pasted in the log</th><th class="c">Pastes blocked in the test</th><th>Recorded on</th><th>Cloud Shell user</th><th>Log</th></tr>';
  detailRows(ppl, $('exp').value).forEach(function (x) {
    var r = x.r || {}, t = r.test, l = r.log, off = l && l.day && l.on !== l.day;
    h += '<tr><td>' + who(x.p) + '</td><td>' + esc(x.p.cls) + '</td><td>' + pill(x.s) + '</td>'
      + '<td class="c">' + (t ? t.correct + ' / ' + t.of : dash) + '</td><td class="c">' + (t && t.waiting ? '⏳ ' + t.waiting : dash) + '</td>'
      + '<td class="c">' + (l ? l.done + ' / ' + l.of : dash) + '</td><td class="c">' + (total(r) === null ? dash : '<strong>' + total(r) + '</strong> / ' + MAX()) + '</td>'
      + '<td class="c">' + (l ? l.retries : dash) + '</td><td class="c">' + (l ? l.fixes : dash) + '</td><td class="c">' + (l ? l.pasted : dash) + '</td><td class="c">' + (r.pastes || dash) + '</td>'
      + '<td>' + (l ? esc(l.on) + (off ? ' <strong style="color:var(--warn)">lab day was ' + esc(l.day) + '</strong>' : '') : dash) + '</td>'
      + '<td>' + (l ? esc(l.user || '?') + (l.check !== 'ok' ? ' <strong style="color:var(--warn)">' + esc(l.check) + '</strong>' : '') : dash) + '</td>'
      + '<td>' + (l && /^https:\/\//.test(l.url) ? '<a target="_blank" rel="noopener" href="' + esc(l.url) + '">open</a>' : dash) + '</td></tr>';
  });
  $('main').innerHTML = h + '</table>';
}

function renderExps(ppl) {
  var h = '<div class="cards">';
  D.experiments.forEach(function (e, i) {
    var rows = detailRows(ppl, e[0]);
    var pick = function (s) { return rows.filter(function (x) { return x.s === s; }); };
    var names = function (l) { return l.length ? l.map(function (x) { return esc(x.p.name || x.p.rollNo); }).join(', ') : '<span class="muted">nobody</span>'; };
    var done = pick('done'), doing = pick('doing'), none = pick('none');
    h += '<div class="card"><h3>' + (i + 1) + '. ' + esc(e[1]) + '</h3>'
      + '<div>' + pill('done') + ' <strong>' + done.length + '</strong> &nbsp; ' + pill('doing') + ' <strong>' + doing.length + '</strong> &nbsp; ' + pill('none') + ' <strong>' + none.length + '</strong></div>'
      + '<p class="names"><strong>Test and log in:</strong> ' + names(done) + '</p>'
      + '<p class="names"><strong>Started:</strong> ' + names(doing) + '</p>'
      + '<p class="names"><strong>Not started:</strong> ' + names(none) + '</p></div>';
  });
  $('main').innerHTML = h + '</div>';
}

function exportRows() {
  var ppl = shownPeople(), rows = [['Roll No', 'Name', 'Class', 'Experiment', 'Test correct', 'Test questions', 'Waiting for decision', 'Programs done', 'Programs', 'DRAFT test mark', 'DRAFT log mark', 'DRAFT total', 'Retries', 'Typing fixes', 'Recorded on', 'Lab day', 'Cloud Shell user', 'Name check', 'Saved on']];
  D.experiments.forEach(function (e, i) {
    detailRows(ppl, e[0]).forEach(function (x) {
      var r = x.r || {}, t = r.test || {}, l = r.log || {}, v = function (y) { return y === null || y === undefined ? '' : y; };
      rows.push([x.p.rollNo, x.p.name, x.p.cls, (i + 1) + '. ' + e[1], v(t.correct), v(t.of), v(t.waiting), v(l.done), v(l.of), v(testMark(r)), v(logMark(r)), v(total(r)), v(l.retries), v(l.fixes), v(l.on), v(l.day), v(l.user), v(l.check), day(r.saved)]);
    });
  });
  return rows;
}

$('cls').onchange = render;
$('exp').onchange = render;
$('vStudents').onclick = function () { view = 'students'; render(); };
$('vDetail').onclick = function () { view = 'detail'; render(); };
$('vExps').onclick = function () { view = 'exps'; render(); };
$('export').onclick = function () {
  if (!D) return;
  $('msg').textContent = 'Saving…';
  google.script.run.withSuccessHandler(function (m) { $('msg').textContent = m; }).withFailureHandler(function (e) { $('problem').textContent = e.message; }).exportLabTable(exportRows());
};
google.script.run.withSuccessHandler(function (t) { start(t); if (D && D.note) $('problem').textContent = D.note; }).withFailureHandler(function (e) { $('problem').textContent = 'Could not read the Sheet: ' + e.message; }).labDashboardData();
</script>
</body></html>`;
