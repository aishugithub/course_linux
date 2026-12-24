// ============================================================
//  ADMIN.GS — the admin console: what your students can see.
//
//  Where this goes: the SAME Apps Script project as Code.gs (the one bound to
//  the course Sheet). Add a new script file named Admin, paste this in, save,
//  then reload the Sheet. The menu  Foothold → Admin console  opens it.
//
//  Nothing here is public: the console runs only for people who can open the
//  Sheet. The course site reads the switches through the action getVisibility.
//
//  The switches live in the tab "Visibility":  Key | Class | State | ChangedAt
//    Key    M:<moduleId>   a module         (M:M4)
//           U:<unitId>     a lesson         (U:Unit4_2)
//           S:<unitId>:<n> one page (tab) of a lesson, n counted from 1 (S:Unit4_2:3)
//    Class  ALL, or a class from a roster tab (E01). A class row beats an ALL row.
//    State  on / off. With no row an item is on, except items marked
//           defaultOff in the course config (the lab), which stay off until
//           switched on.
//  The view "Lab days" sets the day each class does an experiment (LabRecords.gs):
//  a session log from another day is shown with a warning, never refused.
//  Needs Roster.gs (classes) and, for password resets, Passwords.gs.
// ============================================================

const VIS_SHEET = 'Visibility';
const VIS_HEADERS = ['Key', 'Class', 'State', 'ChangedAt'];
const VIS_KEY_RE = /^(M:[A-Za-z0-9_.-]+|U:[A-Za-z0-9_.-]+|S:[A-Za-z0-9_.-]+:\d{1,3})$/;

function visibilitySheet_() {
  return sheetWithHeader(VIS_SHEET, VIS_HEADERS);   // sheetWithHeader is in Code.gs
}

// Called from setupSheets(): the Visibility tab and the example roster tab.
function setupAdminSheets_() {
  visibilitySheet_();
  addRosterExampleTab();
}

function visibilityRows_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(VIS_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues()
    .map(function (r) {
      return { key: String(r[0]).trim(), cls: String(r[1]).trim() || 'ALL', state: String(r[2]).trim().toLowerCase(), changedAt: r[3] ? new Date(r[3]).toISOString() : '' };
    })
    .filter(function (r) { return r.key && (r.state === 'on' || r.state === 'off'); });
}

// ------------------------------------------------------------
// Site action: getVisibility (token optional).
// Returns the switches that apply to the caller: the ALL rows, then the rows
// for the caller's class on top. Items with no row are left out; the site
// fills them in from the course config (on, or off for defaultOff items).
// ------------------------------------------------------------
function handleGetVisibility(body) {
  const login = body && body.token ? sessionRollNo(body.token) : null;
  const cls = login ? classOfLogin(login) : '';
  const states = {};
  const rows = visibilityRows_();
  rows.forEach(function (r) { if (r.cls.toUpperCase() === 'ALL') states[r.key] = r.state; });
  if (cls) rows.forEach(function (r) { if (r.cls === cls) states[r.key] = r.state; });
  return { success: true, cls: cls, states: states };
}

// ------------------------------------------------------------
// The console's server calls.
// ------------------------------------------------------------
function openAdminConsole() {
  const html = HtmlService.createHtmlOutput(ADMIN_CONSOLE_HTML).setWidth(1100).setHeight(760);
  SpreadsheetApp.getUi().showModalDialog(html, 'Foothold — admin console');
}

function adminConsoleData() {
  return JSON.stringify({
    siteUrl: PropertiesService.getScriptProperties().getProperty('FOOTHOLD_SITE_URL') || '',
    classes: rosterClasses(),
    rows: visibilityRows_(),
    canReset: typeof teacherResetPassword === 'function',
    labDays: typeof labDayRows_ === 'function' ? labDayRows_() : null,
  });
}

function adminSaveSiteUrl(url) {
  url = String(url || '').trim();
  if (!/^https:\/\/.+/.test(url)) throw new Error('That does not look like a web address (it should start with https://).');
  if (url.charAt(url.length - 1) !== '/') url += '/';
  PropertiesService.getScriptProperties().setProperty('FOOTHOLD_SITE_URL', url);
  return url;
}

// changes: [{ key, cls, state }]. state 'on' or 'off' writes the row;
// state '' removes it (the item goes back to the All classes setting, or to
// its default). Returns the rows as they now stand.
function saveVisibility(changes) {
  if (!Array.isArray(changes) || !changes.length) return JSON.stringify(visibilityRows_());
  const classes = rosterClasses();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = visibilitySheet_();
    const last = sh.getLastRow();
    const data = last > 1 ? sh.getRange(2, 1, last - 1, 4).getValues() : [];
    const where = {};
    data.forEach(function (r, i) { where[String(r[0]).trim() + '|' + (String(r[1]).trim() || 'ALL')] = i; });
    const now = new Date().toISOString();
    const drop = {};
    changes.forEach(function (c) {
      const key = String(c.key || '').trim();
      const cls = String(c.cls || 'ALL').trim();
      const state = String(c.state || '').trim().toLowerCase();
      if (!VIS_KEY_RE.test(key)) throw new Error('Not a valid switch: ' + key);
      if (cls !== 'ALL' && classes.indexOf(cls) === -1) throw new Error('There is no roster tab for the class ' + cls + '.');
      if (state && state !== 'on' && state !== 'off') throw new Error('A switch is on or off, not ' + state + '.');
      const id = key + '|' + cls;
      if (where[id] !== undefined) {
        if (state) { data[where[id]][2] = state; data[where[id]][3] = now; delete drop[where[id]]; }
        else drop[where[id]] = true;
      } else if (state) {
        where[id] = data.length;
        data.push([key, cls, state, now]);
      }
    });
    const kept = data.filter(function (_, i) { return !drop[i]; });
    if (last > 1) sh.getRange(2, 1, last - 1, 4).clearContent();
    if (kept.length) sh.getRange(2, 1, kept.length, 4).setValues(kept);
  } finally {
    lock.releaseLock();
  }
  return JSON.stringify(visibilityRows_());
}

// The "Reset a student's password" box. Passwords.gs (teacherResetPassword)
// does the work; until it is in the project the box says so.
function adminResetPassword(login, temp) {
  login = String(login || '').trim();
  temp = String(temp || '').trim();
  if (!login) throw new Error('Type the roll number (or the email they sign in with).');
  if (temp.length < 6) throw new Error('The temporary password needs at least 6 characters.');
  if (typeof teacherResetPassword !== 'function') {
    throw new Error('Password reset is not installed yet. Add Passwords.gs to this Apps Script project first.');
  }
  const r = teacherResetPassword(login, temp);
  if (r && typeof r === 'object' && r.success === false) throw new Error(r.message || 'The password was not changed.');
  if (typeof r === 'string' && r) return r;
  return 'Done. ' + login + ' can now sign in with the temporary password ' + temp + ' and will be asked to choose a new one.';
}

// ------------------------------------------------------------
//  The page. Plain HTML + JavaScript, no outside libraries.
// ------------------------------------------------------------
const ADMIN_CONSOLE_HTML = String.raw`<!doctype html>
<html><head><meta charset="utf-8"><base target="_top">
<style>
  :root { --bg:#F1EEE6; --card:#FFFFFF; --border:#E7E0D2; --ink:#16294A; --soft:#40506A; --muted:#8A97AB;
          --good:#1F7A4D; --warn:#B0651F; --bad:#B0322F; --track:#D6CCB8; --accent:#16294A; --amber:#E7A13E; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:14px/1.5 system-ui,-apple-system,"Segoe UI",Arial,sans-serif; }
  .wrap { padding:18px 22px 40px; }
  h1 { font-size:19px; margin:0; } h2 { font-size:15px; margin:0 0 8px; }
  .sub { color:var(--soft); font-size:13px; }
  .tabs { display:flex; gap:6px; margin:14px 0 12px; flex-wrap:wrap; align-items:center; }
  .tab { padding:7px 14px; border-radius:999px; border:1.5px solid var(--border); background:var(--card); color:var(--soft); cursor:pointer; font:inherit; }
  .tab.on { background:var(--accent); border-color:var(--accent); color:#fff; font-weight:700; }
  .spacer { flex:1; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; }
  .pad { padding:14px 16px; }
  .note { background:var(--card); border:1px dashed var(--border); border-radius:10px; padding:12px 14px; color:var(--soft); margin:12px 0; font-size:13px; }
  .err { background:#FBEDEC; border:1px solid var(--bad); color:var(--bad); border-radius:10px; padding:12px 14px; margin:12px 0; }
  .ok { background:#EAF4EE; border:1px solid var(--good); color:var(--good); border-radius:10px; padding:12px 14px; margin:12px 0; }
  .muted { color:var(--muted); } .small { font-size:12.5px; }
  .mod { margin-bottom:8px; overflow:hidden; }
  .row { display:flex; align-items:center; gap:10px; padding:8px 14px; border-top:1px solid var(--border); }
  .mod > .row:first-child { border-top:none; padding:11px 14px; }
  .row.lesson { padding-left:40px; } .row.page { padding-left:72px; background:#FBFAF6; }
  .row .t { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .row.dim .t { color:var(--muted); }
  .chev { width:18px; text-align:center; color:var(--muted); cursor:pointer; user-select:none; font-size:12px; }
  .chev.blank { cursor:default; }
  .code { font-family:ui-monospace,Consolas,monospace; font-size:11px; color:var(--muted); letter-spacing:.04em; }
  .tag { font-size:11.5px; color:var(--muted); white-space:nowrap; }
  .tag.set { color:var(--warn); }
  .linkbtn { background:none; border:none; color:#2F5D9E; cursor:pointer; font:inherit; font-size:12px; padding:0 4px; }
  .sw { position:relative; width:42px; height:24px; border-radius:999px; border:none; cursor:pointer; background:var(--track); flex-shrink:0; padding:0; }
  .sw i { position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:left .15s; box-shadow:0 1px 2px rgba(0,0,0,.2); }
  .sw.on { background:var(--good); } .sw.on i { left:21px; }
  .sw:disabled { opacity:.45; cursor:wait; }
  .state { width:28px; font-size:12px; font-weight:700; color:var(--soft); }
  label.f { display:block; font-size:12.5px; color:var(--soft); margin:10px 0 4px; }
  input[type=text] { font:inherit; padding:8px 10px; border:1px solid var(--border); border-radius:8px; background:var(--card); color:var(--ink); min-width:280px; }
  button.act { font:inherit; padding:8px 16px; border-radius:8px; border:1px solid var(--accent); background:var(--accent); color:#fff; cursor:pointer; font-weight:600; }
  button.act.light { background:var(--card); color:var(--ink); border-color:var(--border); }
  #status { font-size:12.5px; color:var(--soft); }
</style></head>
<body><div class="wrap">
  <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
    <h1>Admin console</h1><span class="sub" id="status">Loading…</span>
  </div>
  <div id="problem"></div>
  <div id="app" style="display:none">
    <div class="tabs">
      <button class="tab on" data-view="vis">What students see</button>
      <button class="tab" data-view="days">Lab days</button>
      <button class="tab" data-view="pw">Reset a password</button>
    </div>
    <div id="view"></div>
  </div>
</div>
<script>
var S = { data:null, manifest:null, view:'vis', cls:'ALL', open:{}, busy:false };
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
function problem(html) { $('problem').innerHTML = html; }
function status(t) { $('status').textContent = t; }

function start(json) {
  S.data = JSON.parse(json);
  if (S.data.classes.indexOf(S.cls) === -1) S.cls = 'ALL';
  if (!S.data.siteUrl) return askSite('');
  loadManifest(S.data.siteUrl);
}
function askSite(why) {
  problem('<div class="err">' + (why ? esc(why) + '<br>' : '') + 'Paste the web address of your course site (for example https://yourname.github.io/course_linux/):<br><br>'
    + '<input type="text" id="site" style="min-width:420px"> <button class="act" id="saveSite">Save</button></div>');
  status('');
  $('saveSite').onclick = function () {
    google.script.run.withSuccessHandler(function (u) { problem(''); S.data.siteUrl = u; loadManifest(u); })
      .withFailureHandler(function (e) { askSite(e.message); }).adminSaveSiteUrl($('site').value);
  };
}
function loadManifest(site) {
  fetch(site + 'course-manifest.json', { cache:'no-store' }).then(function (r) { if (!r.ok) throw new Error('not found'); return r.json(); })
    .then(function (m) { S.manifest = m; $('app').style.display = ''; status('Changes reach a student the next time they open or refresh the course.'); render(); })
    .catch(function () { askSite('Could not read the course list from ' + site + ' . Is the address right, and has the site been published since this feature was added?'); });
}

// ── switches ──
function rowFor(key, cls) {
  var rows = S.data.rows;
  for (var i = 0; i < rows.length; i++) if (rows[i].key === key && rows[i].cls === cls) return rows[i];
  return null;
}
// What one item is for the class being edited, and why.
function stateOf(key, defaultOff) {
  if (S.cls !== 'ALL') { var c = rowFor(key, S.cls); if (c) return { on: c.state === 'on', why:'set', from:S.cls }; }
  var a = rowFor(key, 'ALL'); if (a) return { on: a.state === 'on', why: S.cls === 'ALL' ? 'set' : 'all', from:'ALL' };
  return { on: !defaultOff, why: defaultOff ? 'defaultOff' : 'default', from:'' };
}
function flip(key, defaultOff) {
  var now = stateOf(key, defaultOff);
  save([{ key:key, cls:S.cls, state: now.on ? 'off' : 'on' }]);
}
function clearRow(key) { save([{ key:key, cls:S.cls, state:'' }]); }
function save(changes) {
  if (S.busy) return;
  S.busy = true; status('Saving…'); render();
  google.script.run.withSuccessHandler(function (rows) { S.busy = false; S.data.rows = JSON.parse(rows); status('Saved. Students see it the next time they open or refresh the course.'); render(); })
    .withFailureHandler(function (e) { S.busy = false; status(''); problem('<div class="err">' + esc(e.message) + '</div>'); render(); })
    .saveVisibility(changes);
}

function sw(key, defaultOff, hiddenBy) {
  var st = stateOf(key, defaultOff);
  var tag = '';
  if (st.why === 'defaultOff') tag = '<span class="tag">off until you switch it on</span>';
  else if (st.why === 'all') tag = '<span class="tag">same as All classes</span>';
  else if (st.why === 'set' && S.cls !== 'ALL') tag = '<span class="tag set">set for ' + esc(S.cls) + '</span><button class="linkbtn" data-clear="' + esc(key) + '" title="Remove the setting for this class">use All classes</button>';
  if (hiddenBy) tag = '<span class="tag">hidden: ' + hiddenBy + ' is off</span> ' + tag;
  return tag + '<span class="state">' + (st.on ? 'On' : 'Off') + '</span>'
    + '<button class="sw' + (st.on ? ' on' : '') + '"' + (S.busy ? ' disabled' : '') + ' data-key="' + esc(key) + '" data-doff="' + (defaultOff ? 1 : 0) + '" title="' + (st.on ? 'Switch off' : 'Switch on') + '"><i></i></button>';
}

function modLabel(m) { return m.label || String(m.moduleId).replace(/^M(?=\d)/, 'MODULE '); }
function unitLabel(u) { var x = /^Unit(\d+)_(\d+)$/.exec(u.unitId); return x ? 'LESSON ' + x[1] + '.' + x[2] : /_C$/.test(u.unitId) ? 'CRUCIBLE' : /_T$/.test(u.unitId) ? 'THEORY' : u.unitId; }

function renderVis() {
  var m = S.manifest, classes = S.data.classes;
  var html = '<div class="tabs" style="margin-top:0"><span class="small" style="color:var(--soft);margin-right:4px">Settings for:</span>'
    + ['ALL'].concat(classes).map(function (c) { return '<button class="tab' + (S.cls === c ? ' on' : '') + '" data-cls="' + esc(c) + '">' + (c === 'ALL' ? 'All classes' : 'Class ' + esc(c)) + '</button>'; }).join('')
    + '<span class="spacer"></span><button class="act light" id="expandAll">' + (Object.keys(S.open).length ? 'Close all' : 'Open all') + '</button></div>';
  if (!classes.length) html += '<div class="note">No class roster tabs yet, so every switch applies to all classes. To set things per class, use the menu <strong>Foothold → Add a class roster tab</strong> and follow the note in that tab.</div>';
  else if (S.cls === 'ALL') html += '<div class="note">These switches apply to every class. A switch set for one class (pick it above) wins over this one. Students who are on no roster, and visitors who are not signed in, see these settings.</div>';
  else html += '<div class="note">Switches for <strong>class ' + esc(S.cls) + '</strong> only. Items marked "same as All classes" follow the All classes setting until you change them here.</div>';
  var noTabs = false;
  m.modules.forEach(function (mod) {
    var mKey = 'M:' + mod.moduleId, mOn = stateOf(mKey, mod.defaultOff).on, open = S.open[mKey];
    html += '<div class="card mod"><div class="row"><span class="chev" data-open="' + esc(mKey) + '">' + (open ? '▼' : '▶') + '</span>'
      + '<span class="code">' + esc(modLabel(mod)) + '</span><span class="t"><strong>' + esc(mod.title) + '</strong></span>' + sw(mKey, mod.defaultOff, '') + '</div>';
    if (open) mod.units.forEach(function (u) {
      var uKey = 'U:' + u.unitId, uOn = stateOf(uKey, u.defaultOff).on, uOpen = S.open[uKey];
      var tabs = u.tabs || null; if (!tabs) noTabs = true;
      html += '<div class="row lesson' + (mOn ? '' : ' dim') + '"><span class="chev' + (tabs && tabs.length ? '' : ' blank') + '" data-open="' + (tabs && tabs.length ? esc(uKey) : '') + '">' + (tabs && tabs.length ? (uOpen ? '▼' : '▶') : '') + '</span>'
        + '<span class="code">' + esc(unitLabel(u)) + '</span><span class="t">' + esc(u.title) + '</span>' + sw(uKey, u.defaultOff, mOn ? '' : 'the module') + '</div>';
      if (uOpen && tabs) tabs.forEach(function (label, i) {
        var sKey = 'S:' + u.unitId + ':' + (i + 1);
        html += '<div class="row page' + (mOn && uOn ? '' : ' dim') + '"><span class="code">PAGE ' + (i + 1) + '</span><span class="t">' + esc(label) + '</span>'
          + sw(sKey, false, !mOn ? 'the module' : !uOn ? 'the lesson' : '') + '</div>';
      });
    });
    html += '</div>';
  });
  if (noTabs) html += '<div class="note">Some lessons show no pages to switch. The list of pages comes from the published site: publish the site again and reopen this console.</div>';
  html += '<div class="note">Switching something off hides it from students. Nothing is deleted: their saved progress stays, and it counts again once you switch the item back on. '
    + 'Hidden lessons do not count towards the course percentage or the certificate. The quiz page at the end of each lesson cannot be switched off.</div>';
  $('view').innerHTML = html;
  each('[data-cls]', function (b) { b.onclick = function () { S.cls = b.getAttribute('data-cls'); problem(''); render(); }; });
  each('[data-open]', function (c) { var k = c.getAttribute('data-open'); if (!k) return; c.onclick = function () { if (S.open[k]) delete S.open[k]; else S.open[k] = 1; render(); }; });
  each('button.sw', function (b) { b.onclick = function () { problem(''); flip(b.getAttribute('data-key'), b.getAttribute('data-doff') === '1'); }; });
  each('[data-clear]', function (b) { b.onclick = function () { problem(''); clearRow(b.getAttribute('data-clear')); }; });
  $('expandAll').onclick = function () {
    if (Object.keys(S.open).length) S.open = {};
    else m.modules.forEach(function (mod) { S.open['M:' + mod.moduleId] = 1; });
    render();
  };
}

// ── lab days ──
function dayRow(unit, cls) {
  var l = S.data.labDays || [];
  for (var i = 0; i < l.length; i++) if (l[i].unitId === unit && l[i].cls === cls) return l[i].date;
  return '';
}
function renderDays() {
  if (!S.data.labDays) { $('view').innerHTML = '<div class="err">Lab days need <strong>LabRecords.gs</strong> in this Apps Script project. Add it, then reopen this console.</div>'; return; }
  var cols = ['ALL'].concat(S.data.classes), labs = [];
  S.manifest.modules.forEach(function (m) { m.units.forEach(function (u) { if (/^LabExp\d+$/.test(u.unitId)) labs.push(u); }); });
  var html = '<div class="note">The day each class does an experiment. A session log recorded on another day is shown with a warning, to the student and to you; it is never refused. A class without its own day uses the All classes day. Clear a date to remove it.</div>'
    + '<div class="card" style="overflow-x:auto"><table style="border-collapse:collapse;width:100%"><tr><th style="text-align:left;padding:8px 14px">Experiment</th>'
    + cols.map(function (c) { return '<th style="text-align:left;padding:8px 10px">' + (c === 'ALL' ? 'All classes' : 'Class ' + esc(c)) + '</th>'; }).join('') + '</tr>';
  labs.forEach(function (u) {
    html += '<tr style="border-top:1px solid var(--border)"><td style="padding:8px 14px"><span class="code">' + esc(u.unitId.replace('LabExp', 'EXP ')) + '</span> ' + esc(u.title) + '</td>'
      + cols.map(function (c) { return '<td style="padding:8px 10px"><input type="date" data-unit="' + esc(u.unitId) + '" data-daycls="' + esc(c) + '" value="' + esc(dayRow(u.unitId, c)) + '"' + (S.busy ? ' disabled' : '') + '></td>'; }).join('') + '</tr>';
  });
  $('view').innerHTML = html + '</table></div>';
  each('input[data-unit]', function (x) { x.onchange = function () {
    S.busy = true; status('Saving\u2026'); problem('');
    google.script.run.withSuccessHandler(function (rows) { S.busy = false; S.data.labDays = JSON.parse(rows); status('Lab day saved.'); render(); })
      .withFailureHandler(function (e) { S.busy = false; status(''); problem('<div class="err">' + esc(e.message) + '</div>'); render(); })
      .saveLabDay(x.getAttribute('data-unit'), x.getAttribute('data-daycls'), x.value);
  }; });
}

function suggestTemp() {
  var words = ['linux', 'shell', 'folder', 'prompt', 'script', 'sort'];
  return words[Math.floor(Math.random() * words.length)] + '-' + (1000 + Math.floor(Math.random() * 9000));
}
function renderPw() {
  var can = S.data.canReset;
  $('view').innerHTML = '<div class="card pad" style="max-width:640px"><h2>Reset a student\'s password</h2>'
    + '<div class="sub">For a student who cannot sign in. You give them a temporary password; at their next sign-in the course asks them to choose a new one, and they are signed out everywhere else.</div>'
    + (can ? '' : '<div class="err">Password reset is not installed yet. Add <strong>Passwords.gs</strong> to this Apps Script project, then reopen this console.</div>')
    + '<label class="f" for="login">Roll number (or the email they sign in with)</label><input type="text" id="login" autocomplete="off">'
    + '<label class="f" for="temp">Temporary password (at least 6 characters)</label><input type="text" id="temp" autocomplete="off" value="' + suggestTemp() + '">'
    + '<div style="margin-top:14px"><button class="act" id="doReset"' + (can ? '' : ' disabled') + '>Reset password</button></div>'
    + '<div id="pwMsg"></div></div>';
  $('doReset').onclick = function () {
    var btn = this, login = $('login').value, temp = $('temp').value;
    btn.disabled = true; btn.textContent = 'Resetting…'; $('pwMsg').innerHTML = '';
    google.script.run.withSuccessHandler(function (msg) { btn.disabled = false; btn.textContent = 'Reset password'; $('pwMsg').innerHTML = '<div class="ok">' + esc(msg) + '</div>'; $('temp').value = suggestTemp(); })
      .withFailureHandler(function (e) { btn.disabled = false; btn.textContent = 'Reset password'; $('pwMsg').innerHTML = '<div class="err">' + esc(e.message) + '</div>'; })
      .adminResetPassword(login, temp);
  };
}

function render() { if (S.view === 'vis') renderVis(); else if (S.view === 'days') renderDays(); else renderPw(); }
function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
each('.tabs .tab[data-view]', function (b) {
  b.onclick = function () { S.view = b.getAttribute('data-view'); each('.tab[data-view]', function (x) { x.className = 'tab' + (x === b ? ' on' : ''); }); problem(''); render(); };
});

google.script.run.withSuccessHandler(start).withFailureHandler(function (e) { problem('<div class="err">Could not read the Sheet: ' + esc(e.message) + '</div>'); status(''); }).adminConsoleData();
</script></body></html>`;
