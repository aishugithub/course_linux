// ============================================================
//  ROSTER.GS — which student is in which class.
//
//  Where this goes: the SAME Apps Script project as Code.gs (the one bound to
//  the course Sheet). Add a new script file named Roster, paste this in, save.
//
//  One tab per class, named  Roster E01,  Roster E02 , ... (the word Roster,
//  a space, then the class name). Row 1 holds the headers
//      Roll No | Name | Other login | Cloud Shell user
//  and the students start in row 2. "Other login" is optional: the personal
//  email a student signed up with instead of their roll number.
//  "Cloud Shell user" fills itself in from a student's first session log
//  (LabRecords.gs); correct it by hand if it is wrong. A roster tab made
//  before this column existed gets it on first use, in the first empty column.
//
//  The example tab "Roster CLASS-NAME" is made by setupSheets() or by the
//  menu  Foothold → Add a class roster tab. It is ignored while it still has
//  that name.
//
//  Other files call only these:
//    rosterClasses()       → ['E01', 'E02']
//    rosterStudents()      → [{ rollNo, name, otherLogin, cls, cloudUser, tab, row }]
//    rosterFind(login)     → that student's roster row, or null
//    classOfLogin(login)   → 'E01', or '' when the login is on no roster
//
//  A login matches a roster row when it is the roll number, the other login,
//  or the roll number followed by any @domain: a student who signed up as
//  21AIML001@college.edu.in is the roster row 21AIML001 (and the other way
//  round, when the roster holds the full email and the student types the
//  roll number alone). Capitals and spaces never matter.
// ============================================================

const ROSTER_PREFIX = 'Roster ';
const ROSTER_EXAMPLE = 'Roster CLASS-NAME';
const ROSTER_CLOUD = 'Cloud Shell user';
const ROSTER_HEADERS = ['Roll No', 'Name', 'Other login', ROSTER_CLOUD];
const ROSTER_NOTE = [
  'HOW TO USE THIS TAB',
  '',
  'Make one tab per class.',
  '',
  '1. Right-click this tab at the bottom of the screen and choose Duplicate.',
  '2. Right-click the copy, choose Rename, and call it Roster E01',
  '   (the word Roster, a space, then your class name).',
  '3. Paste roll numbers and names below the headers, one student per row.',
  '4. Other login is optional: fill it only for a student who signed up',
  '   with a personal email instead of the roll number.',
  '5. Leave Cloud Shell user empty: it fills itself in from the first session log.',
  '',
  'This example tab is ignored while it is still called Roster CLASS-NAME.',
  'The class names you choose here appear in Foothold → Admin console.',
];

function rosterSheets_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(function (sh) {
    const name = sh.getName();
    return name.indexOf(ROSTER_PREFIX) === 0 && name !== ROSTER_EXAMPLE && name.slice(ROSTER_PREFIX.length).trim();
  });
}

function rosterClasses() {
  return rosterSheets_().map(function (sh) { return sh.getName().slice(ROSTER_PREFIX.length).trim(); });
}

function rosterStudents() {
  const out = [];
  rosterSheets_().forEach(function (sh) {
    const cls = sh.getName().slice(ROSTER_PREFIX.length).trim();
    const last = sh.getLastRow();
    if (last < 2) return;
    const cloudCol = rosterCloudCol_(sh, false);
    const cloud = cloudCol ? sh.getRange(2, cloudCol, last - 1, 1).getValues() : null;
    sh.getRange(2, 1, last - 1, 3).getValues().forEach(function (r, i) {
      const rollNo = String(r[0] == null ? '' : r[0]).trim();
      const otherLogin = String(r[2] == null ? '' : r[2]).trim();
      if (!rollNo && !otherLogin) return;
      out.push({ rollNo: rollNo, name: String(r[1] == null ? '' : r[1]).trim(), otherLogin: otherLogin, cls: cls,
        cloudUser: cloud ? String(cloud[i][0] == null ? '' : cloud[i][0]).trim() : '', tab: sh.getName(), row: i + 2 });
    });
  });
  return out;
}

// 1-based "Cloud Shell user" column of a roster tab, found by its header, or 0.
// With create, the header goes into the first column after C that is completely
// empty, so nothing the teacher typed is ever overwritten.
function rosterCloudCol_(sh, create) {
  const width = Math.max(sh.getLastColumn(), 3), last = Math.max(sh.getLastRow(), 1);
  const all = sh.getRange(1, 1, last, width).getValues();
  const head = all[0].map(function (h) { return String(h == null ? '' : h).trim().toLowerCase(); });
  const at = head.indexOf(ROSTER_CLOUD.toLowerCase());
  if (at >= 0) return at + 1;
  if (!create) return 0;
  let col = 4;
  while (col <= width && all.some(function (r) { return String(r[col - 1] == null ? '' : r[col - 1]).trim() !== ''; })) col++;
  sh.getRange(1, col).setValue(ROSTER_CLOUD);
  return col;
}

// Writes a student's Cloud Shell user name into their roster row.
function rosterSetCloudUser_(student, user) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(student.tab);
  if (sh) sh.getRange(student.row, rosterCloudCol_(sh, true)).setValue(user);
}

// The forms of a login that can match a roster row: the whole login, then
// the part before the @ when it is an email.
function rosterKeys_(login) {
  const s = String(login == null ? '' : login).trim().toLowerCase();
  if (!s) return [];
  const at = s.indexOf('@');
  return at > 0 ? [s, s.slice(0, at)] : [s];
}

// The roster row for a login, or null.
function rosterFind(login, list) {
  const keys = rosterKeys_(login);
  if (!keys.length) return null;
  list = list || rosterStudents();
  for (let k = 0; k < keys.length; k++) {            // the whole login first
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      const mine = rosterKeys_(s.rollNo).concat(rosterKeys_(s.otherLogin));
      if (mine.indexOf(keys[k]) !== -1) return s;
    }
  }
  return null;
}

function classOfLogin(login) {
  const s = rosterFind(login);
  return s ? s.cls : '';
}

// Makes (or tidies) the example tab. Safe to run again: it never touches a
// real class tab, and on the example tab it rewrites only the headers and the note.
function addRosterExampleTab() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ROSTER_EXAMPLE);
  if (!sh) sh = ss.insertSheet(ROSTER_EXAMPLE);
  sh.getRange(1, 1, 1, 4).setValues([ROSTER_HEADERS]).setFontWeight('bold').setBackground('#EDE8DC');
  sh.setFrozenRows(1);
  sh.setColumnWidth(1, 140);
  sh.setColumnWidth(2, 220);
  sh.setColumnWidth(3, 220);
  sh.setColumnWidth(4, 160);
  sh.setColumnWidth(5, 520);
  sh.getRange(1, 5, ROSTER_NOTE.length, 1).setValues(ROSTER_NOTE.map(function (l) { return [l]; }))
    .setFontColor('#40506A').setWrap(false);
  sh.getRange(1, 5).setFontWeight('bold').setFontColor('#16294A');
  if (sh.getLastRow() < 2 || !String(sh.getRange(2, 1).getValue()).trim()) {
    sh.getRange(2, 1, 2, 3).setValues([['2024CS001', 'Sample Student', ''], ['2024CS002', 'Second Student', 'second.student@example.com']])
      .setFontColor('#8A97AB');
  }
  return 'The tab "' + ROSTER_EXAMPLE + '" is ready. Read the note in column E.';
}

// The menu item: make the tab and bring it to the front.
function addRosterTabFromMenu() {
  const msg = addRosterExampleTab();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setActiveSheet(ss.getSheetByName(ROSTER_EXAMPLE));
  ss.toast(msg, 'Foothold', 10);
}
