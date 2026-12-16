// ============================================================
//  LABDASHBOARD.GS — the lab's own records and dashboard (optional).
//
//  Where this goes: the SAME Apps Script project as Code.gs. Add a script file
//  named LabDashboard, paste this in, save, and deploy a new version of the web
//  app (Deploy → Manage deployments → edit → New version). Reload the Sheet:
//  the menu  Foothold → Lab dashboard  appears.
//
//  What it does
//   1. logLabEvents (called by the site): the lab's events go to their own tab,
//      "LabEvents", never to "Events". Same columns as Events:
//      Timestamp | AnonId | UserId | EventType | CourseId | UnitId | Detail
//   2. Foothold → Lab dashboard: per student and experiment, the time spent on
//      each tab (Aim, Algorithm, Test the algorithm, Code it), ordering tries,
//      code checks, blocked pastes and the completion date; per experiment, who
//      is done and who has not started. A class filter uses the roster tabs
//      (rosterStudents() in Roster.gs).
//
//  Not using the lab? Leave this file out, and leave out the one line
//  "case 'logLabEvents'" in Code.gs. Nothing else depends on it.
// ============================================================

const LAB_EVENT_TYPES = ['lab_open', 'lab_tab_time', 'lab_order_try', 'lab_order_solved', 'lab_code_check', 'lab_paste_blocked', 'lab_complete'];
// The experiments that are live on the site (add a line when another one ships).
const LAB_EXPERIMENTS = [
  ['LabExp1', 'Decimal to Fraction'],
  ['LabExp2', 'Stack: Push and Pop'],
  ['LabExp3', 'IntegerList'],
  ['LabExp4', 'Cricket Player'],
  ['LabExp5', 'Two Threads'],
  ['LabExp6', 'Student to File'],
  ['LabExp7', 'Synchronisation'],
  ['LabExp8', 'Cloning'],
  ['LabExp9', 'Currency Converter'],
  ['LabExp10', 'Fonts and Colours'],
];

// ── 1. The site's batches of lab events ─────────────────────
// body: { token, events: [{ at, anonId, userId, eventType, courseId, unitId, detail }] }
// Who it is comes from the sign-in token when there is one (as for progress).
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
      String(ev.anonId || '').slice(0, 80),
      String(who || ev.userId || '').slice(0, 120),
      String(ev.eventType),
      String(ev.courseId || '').slice(0, 60),
      String(ev.unitId),
      String(ev.detail || '').slice(0, 2000),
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

function labRows_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  return sh && sh.getLastRow() > 1 ? sh.getDataRange().getValues().slice(1) : [];
}

// Everything the page needs, condensed per student and experiment.
function labDashboardData() {
  const idOf = function (v) { return String(v == null ? '' : v).trim().toLowerCase(); };
  const iso = function (v) { try { return v ? new Date(v).toISOString() : ''; } catch (e) { return ''; } };

  // Who: the roster (with classes) and the Students tab (names).
  const people = {};
  const roster = typeof rosterStudents === 'function' ? rosterStudents() : [];
  const alias = {};   // other login, or roll number before an @ → roll number
  const local = function (l) { const at = l.indexOf('@'); return at > 0 ? l.slice(0, at) : ''; };
  roster.forEach(function (s) {
    const id = idOf(s.rollNo) || idOf(s.otherLogin);
    if (!id || people[id]) return;   // on two rosters: the first one wins
    people[id] = { id: id, login: s.rollNo || s.otherLogin, name: s.name, cls: s.cls, inRoster: true };
    if (local(id) && !alias[local(id)]) alias[local(id)] = id;
    if (s.otherLogin) alias[idOf(s.otherLogin)] = id;
  });
  // A student who signed up as 21aiml001@college.edu.in is the roster row 21AIML001.
  const toRoster = function (id) {
    if (alias[id]) return alias[id];
    if (people[id] && people[id].inRoster) return id;
    const b = local(id);
    return b && people[b] && people[b].inRoster ? b : b && alias[b] ? alias[b] : id;
  };
  labRows_('Students').forEach(function (r) {
    let id = idOf(r[0]);
    if (!id) return;
    id = toRoster(id);
    if (!people[id]) people[id] = { id: id, login: String(r[0]).trim(), name: String(r[2] || '').trim(), cls: '', inRoster: false };
    else if (!people[id].name) people[id].name = String(r[2] || '').trim();
  });

  // What they did: one record per student and experiment.
  const rec = {};
  const get = function (user, unit) {
    const k = user + '|' + unit;
    return rec[k] || (rec[k] = { user: user, unit: unit, time: { aim: 0, algorithm: 0, order: 0, code: 0 }, opens: 0, orderTries: 0, orderSolved: '', checks: 0, checksOk: 0, pastes: 0, completed: '', saved: '', last: '' });
  };
  labRows_('LabEvents').forEach(function (r) {
    let user = idOf(r[2]);
    const type = String(r[3]), unit = String(r[5] || ''), when = iso(r[0]);
    if (!user || !/^LabExp\d+$/.test(unit)) return;
    user = toRoster(user);
    if (!people[user]) people[user] = { id: user, login: String(r[2]).trim(), name: '', cls: '', inRoster: false };
    let d = {};
    try { d = JSON.parse(String(r[6] || '{}')) || {}; } catch (e) { d = {}; }
    const x = get(user, unit);
    if (when > x.last) x.last = when;
    if (type === 'lab_open') x.opens += 1;
    else if (type === 'lab_tab_time' && x.time[d.tab] !== undefined) x.time[d.tab] += Number(d.seconds) || 0;
    else if (type === 'lab_order_try') x.orderTries += 1;
    else if (type === 'lab_order_solved' && !x.orderSolved) x.orderSolved = when;
    else if (type === 'lab_code_check') { x.checks += 1; if (d.ok) x.checksOk += 1; }
    else if (type === 'lab_paste_blocked') x.pastes += 1;
    else if (type === 'lab_complete' && (!x.completed || when < x.completed)) x.completed = when;
  });
  // "Save to my lab record" puts the experiment in Progress, like a finished lesson.
  labRows_('Progress').forEach(function (r) {
    const unit = String(r[2] || '');
    if (!/^LabExp\d+$/.test(unit)) return;
    let user = idOf(r[0]);
    user = toRoster(user);
    if (!people[user]) people[user] = { id: user, login: String(r[0]).trim(), name: '', cls: '', inRoster: false };
    const x = get(user, unit);
    x.saved = iso(r[3]);
    if (!x.completed) x.completed = x.saved;
  });

  const list = Object.keys(people).map(function (k) { return people[k]; });
  return JSON.stringify({
    experiments: LAB_EXPERIMENTS,
    classes: typeof rosterClasses === 'function' ? rosterClasses() : [],
    people: list,
    records: Object.keys(rec).map(function (k) { return rec[k]; }),
    now: new Date().toISOString(),
  });
}

// Writes the table on screen to a tab named "Lab export".
function exportLabTable(rows) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Lab export');
  if (!sh) sh = ss.insertSheet('Lab export');
  sh.clearContents();
  if (rows && rows.length) sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  return 'Saved ' + Math.max(0, rows.length - 1) + ' rows to the "Lab export" tab.';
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
  <button id="export">Export to a tab</button>
  <span id="problem"></span><span id="msg" class="muted"></span>
</header>
<main id="main"><p class="muted">Loading the LabEvents tab…</p></main>
<script>
var D = null, view = 'students';
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
function mins(sec) { if (!sec) return '<span class="muted">-</span>'; var m = Math.round(sec / 60); return m < 1 ? '<1 min' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; }
function day(iso) { return iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function recOf(user, unit) { return D.byKey[user + '|' + unit]; }
function status(r) { return !r ? 'none' : r.completed ? 'done' : 'doing'; }
function pill(s) { return '<span class="pill ' + s + '">' + (s === 'done' ? 'Done' : s === 'doing' ? 'Started' : 'Not started') + '</span>'; }
function who(p) { return esc(p.name || p.login) + (p.name ? ' <span class="muted">' + esc(p.login) + '</span>' : ''); }

function shownPeople() {
  var c = $('cls').value;
  return D.people.filter(function (p) { return c === '' || (c === '-' ? !p.cls : p.cls === c); })
    .sort(regCmp);   // attendance order
}
// By register number (numbers compared as numbers); students on no roster last.
function regCmp(a, b) {
  function key(p) { var k = String(p.login || '').trim().toLowerCase(), at = k.indexOf('@'); return at > 0 ? k.slice(0, at) : k; }
  if (!a.inRoster !== !b.inRoster) return a.inRoster ? -1 : 1;
  return key(a).localeCompare(key(b), undefined, { numeric: true, sensitivity: 'base' });
}

function start(json) {
  D = JSON.parse(json);
  D.byKey = {};
  D.records.forEach(function (r) { D.byKey[r.user + '|' + r.unit] = r; });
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
  var h = '<p class="note">Each cell: Done (date), Started, or Not started. Open "One experiment in detail" for times, tries, checks and blocked pastes.</p>';
  h += '<table><tr><th>Student</th><th>Class</th>' + D.experiments.map(function (e, i) { return '<th class="c" title="' + esc(e[1]) + '">Exp ' + (i + 1) + '</th>'; }).join('') + '<th class="c">Done</th></tr>';
  ppl.forEach(function (p) {
    var n = 0;
    h += '<tr><td>' + who(p) + '</td><td>' + esc(p.cls) + '</td>' + D.experiments.map(function (e) {
      var r = recOf(p.id, e[0]), s = status(r);
      if (s === 'done') n++;
      return '<td class="c">' + (s === 'done' ? '<span class="pill done" title="' + esc(day(r.completed)) + '">' + esc(day(r.completed)) + '</span>' : s === 'doing' ? pill('doing') : '<span class="muted">-</span>') + '</td>';
    }).join('') + '<td class="c"><strong>' + n + '</strong> / ' + D.experiments.length + '</td></tr>';
  });
  $('main').innerHTML = h + '</table>';
}

function detailRows(ppl, unit) {
  return ppl.map(function (p) {
    var r = recOf(p.id, unit);
    return { p: p, r: r, s: status(r) };
  });
}

function renderDetail(ppl) {
  var unit = $('exp').value;
  var h = '<p class="note">Time counts only while the page was open and in use (2 minutes without a key or click stops the clock). Blocked pastes: tries to paste into the code editor.</p>';
  h += '<table><tr><th>Student</th><th>Class</th><th>Status</th><th class="c">Aim</th><th class="c">Algorithm</th><th class="c">Test the algorithm</th><th class="c">Code it</th><th class="c">Ordering tries</th><th class="c">Code checks (passed)</th><th class="c">Blocked pastes</th><th>Completed on</th><th>Last seen</th></tr>';
  detailRows(ppl, unit).forEach(function (x) {
    var r = x.r || { time: {} };
    h += '<tr><td>' + who(x.p) + '</td><td>' + esc(x.p.cls) + '</td><td>' + pill(x.s) + '</td>'
      + '<td class="c">' + mins(r.time.aim) + '</td><td class="c">' + mins(r.time.algorithm) + '</td><td class="c">' + mins(r.time.order) + '</td><td class="c">' + mins(r.time.code) + '</td>'
      + '<td class="c">' + (r.orderTries || '<span class="muted">-</span>') + (r.orderSolved ? ' ✓' : '') + '</td>'
      + '<td class="c">' + (r.checks ? r.checks + ' (' + r.checksOk + ')' : '<span class="muted">-</span>') + '</td>'
      + '<td class="c">' + (r.pastes ? '<strong style="color:var(--warn)">' + r.pastes + '</strong>' : '<span class="muted">0</span>') + '</td>'
      + '<td>' + esc(day(r.completed)) + '</td><td class="muted">' + esc(day(r.last)) + '</td></tr>';
  });
  $('main').innerHTML = h + '</table>';
}

function renderExps(ppl) {
  var h = '<div class="cards">';
  D.experiments.forEach(function (e, i) {
    var rows = detailRows(ppl, e[0]);
    var done = rows.filter(function (x) { return x.s === 'done'; }), doing = rows.filter(function (x) { return x.s === 'doing'; }), none = rows.filter(function (x) { return x.s === 'none'; });
    var names = function (l, withDate) { return l.length ? l.map(function (x) { return esc(x.p.name || x.p.login) + (withDate ? ' <span class="muted">(' + esc(day(x.r.completed)) + ')</span>' : ''); }).join(', ') : '<span class="muted">nobody</span>'; };
    h += '<div class="card"><h3>' + (i + 1) + '. ' + esc(e[1]) + '</h3>'
      + '<div>' + pill('done') + ' <strong>' + done.length + '</strong> &nbsp; ' + pill('doing') + ' <strong>' + doing.length + '</strong> &nbsp; ' + pill('none') + ' <strong>' + none.length + '</strong></div>'
      + '<p class="names"><strong>Done:</strong> ' + names(done, true) + '</p>'
      + '<p class="names"><strong>Started:</strong> ' + names(doing) + '</p>'
      + '<p class="names"><strong>Not started:</strong> ' + names(none) + '</p></div>';
  });
  $('main').innerHTML = h + '</div>';
}

function exportRows() {
  var ppl = shownPeople(), rows = [['Roll No', 'Name', 'Class', 'Experiment', 'Status', 'Aim (min)', 'Algorithm (min)', 'Test the algorithm (min)', 'Code it (min)', 'Ordering tries', 'Code checks', 'Checks passed', 'Blocked pastes', 'Completed on']];
  D.experiments.forEach(function (e) {
    detailRows(ppl, e[0]).forEach(function (x) {
      var r = x.r || { time: {} }, m = function (s) { return Math.round((s || 0) / 6) / 10; };
      rows.push([x.p.login, x.p.name, x.p.cls, e[1], x.s === 'done' ? 'Done' : x.s === 'doing' ? 'Started' : 'Not started', m(r.time.aim), m(r.time.algorithm), m(r.time.order), m(r.time.code), r.orderTries || 0, r.checks || 0, r.checksOk || 0, r.pastes || 0, day(r.completed)]);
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
google.script.run.withSuccessHandler(start).withFailureHandler(function (e) { $('problem').textContent = 'Could not read the Sheet: ' + e.message; }).labDashboardData();
</script>
</body></html>`;
