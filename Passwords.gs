// ============================================================
//  PASSWORDS.GS — forgot password, change password, teacher reset.
//
//  Where this goes: the SAME Apps Script project as Code.gs (the one bound to
//  the course Sheet). Add a new script file named Passwords, paste this in,
//  save, then Deploy → Manage deployments → Edit → New version.
//
//  What it adds
//  - Forgot password: the student types their login; a 6-digit code is emailed
//    to the Email column (or to the login itself when it is an email). The code
//    works for 15 minutes and for 5 tries. The reply is always the same, so
//    nobody can use this page to find out whether an account exists.
//  - Change password: a signed-in student changes their own password.
//  - Teacher reset: Foothold → Reset a student's password (Sheet menu) sets a
//    temporary password. The student must choose a new one at next sign-in.
//  - Teacher accounts (2026-12-17): Foothold → Make a teacher account… and
//    Remove teacher access… set or clear the Students tab's Role column
//    (Code.gs). A teacher account sees every gate open and every answer.
//
//  Sheet tabs it uses
//  - Students: column F "MustChange" ("yes" or empty), added on first use;
//    "Role" ("Teacher" or empty) after the other columns, added on first use.
//  - Resets:   Login | CodeHash | ExpiresAt | Tries   (created on first use).
//    One row per code sent. Only the newest row for a login counts; rows
//    older than a day are removed. The code itself is never stored, only its
//    hash (same hashing as passwords, see hashPassword in Code.gs).
//  - Sessions: a reset or a password change signs that student out everywhere.
// ============================================================

const RESET_MINUTES = 15;          // a code works this long
const RESET_TRIES = 5;             // wrong codes allowed before it stops working
const RESET_GAP_SECONDS = 60;      // one code per login per minute
const RESET_PER_DAY = 5;           // and at most this many per login per day
const MIN_PASSWORD = 6;            // same rule as registration (handleRegister)
const MUST_CHANGE_COL = 6;         // Students column F

// The only answer requestReset ever gives, whatever happened behind it.
const RESET_SENT = {
  success: true,
  message: 'If this login has an email address with us, we have sent a 6-digit code to it. '
    + 'It works for 15 minutes. Check your spam folder too. '
    + 'No email after a few minutes? Ask your teacher to reset your password.',
};
// The only answer confirmReset gives for a wrong, expired or used-up code, or
// a login with no code at all. One message for all of them, so trying a code
// cannot tell anyone whether an account exists (same as course_python).
const RESET_CODE_BAD = {
  success: false,
  message: 'That code is not right, or it has expired. Check the code, or ask for a new one.',
};

// ---------- small helpers ----------

function loginKey(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

function isMustChange(v) { return loginKey(v) === 'yes'; }

// The student's row in the Students tab: { sheet, row (1-based), values } or null.
function findStudent(login) {
  const key = loginKey(login);
  if (!key) return null;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Students');
  if (!sheet) return null;
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (loginKey(data[i][0]) === key) return { sheet: sheet, row: i + 1, values: data[i] };
  }
  return null;
}

function ensureMustChangeHeader(sheet) {
  const cell = sheet.getRange(1, MUST_CHANGE_COL);
  if (String(cell.getValue()).trim() !== 'MustChange') cell.setValue('MustChange');
}

// Writes a new password (hashed) and sets or clears MustChange.
function storePassword(found, password, mustChange) {
  found.sheet.getRange(found.row, 2).setValue(newPasswordHash(password));
  ensureMustChangeHeader(found.sheet);
  found.sheet.getRange(found.row, MUST_CHANGE_COL).setValue(mustChange ? 'yes' : '');
}

// Where a reset code goes: the Email column, else the login if it is an email.
function resetAddressOf(values) {
  const email = String(values[4] == null ? '' : values[4]).trim();
  if (email.indexOf('@') > 0) return email;
  const login = String(values[0]).trim();
  if (login.indexOf('@') > 0) return login;
  return '';
}

function studentReply(values, token) {
  return {
    rollNo: String(values[0]).trim(), name: values[2], batch: values[3], email: values[4],
    role: roleOfLogin_(values[0]),   // Code.gs: 'teacher' or ''
    token: token,
  };
}

// Signs a login out everywhere: removes its rows from the Sessions tab and
// forgets the cached tokens (sessionRollNo in Code.gs remembers a token for
// 6 hours). keepToken, if given, stays signed in. Returns how many ended.
function endSessions(login, keepToken) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sessions');
  if (!sheet) return 0;
  const key = loginKey(login);
  const data = sheet.getDataRange().getValues();
  const keep = [data[0]];
  const ended = [];
  for (let i = 1; i < data.length; i++) {
    const token = String(data[i][0]);
    if (loginKey(data[i][1]) === key && token !== String(keepToken || '')) ended.push(token);
    else keep.push(data[i]);
  }
  if (!ended.length) return 0;
  sheet.getRange(1, 1, data.length, data[0].length).clearContent();
  sheet.getRange(1, 1, keep.length, data[0].length).setValues(keep);
  CacheService.getScriptCache().removeAll(ended.map(function (t) { return 's:' + t; }));
  return ended.length;
}

function resetsSheet() {
  return sheetWithHeader('Resets', ['Login', 'CodeHash', 'ExpiresAt', 'Tries']);
}

// A random 6-digit code, from Apps Script's random UUIDs.
function newResetCode() {
  const n = parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1000000;
  return ('000000' + n).slice(-6);
}

// ---------- 1. Forgot password ----------

// Action requestReset { login }. Always answers RESET_SENT.
function requestReset(body) {
  const login = loginKey(body.login);
  const found = findStudent(login);
  if (!found) return RESET_SENT;
  const to = resetAddressOf(found.values);
  if (!to) return RESET_SENT;   // no email on file: the message tells them to ask their teacher

  const sheet = resetsSheet();
  const now = Date.now();
  const dayAgo = now - 24 * 3600 * 1000;
  const sentAt = function (row) { return new Date(row[2]).getTime() - RESET_MINUTES * 60 * 1000; };

  // Drop rows older than a day (any login), and look at this login's recent ones.
  const data = sheet.getDataRange().getValues();
  const keep = [data[0]];
  let mineToday = 0, lastSent = 0;
  for (let i = 1; i < data.length; i++) {
    const t = sentAt(data[i]);
    if (!(t >= dayAgo)) continue;
    keep.push(data[i]);
    if (loginKey(data[i][0]) === login) { mineToday++; lastSent = Math.max(lastSent, t); }
  }
  if (keep.length < data.length) {
    sheet.getRange(1, 1, data.length, 4).clearContent();
    sheet.getRange(1, 1, keep.length, 4).setValues(keep);
  }
  if (now - lastSent < RESET_GAP_SECONDS * 1000) return RESET_SENT;
  if (mineToday >= RESET_PER_DAY) return RESET_SENT;

  const code = newResetCode();
  try {
    MailApp.sendEmail({
      to: to,
      subject: 'Your Foothold password code: ' + code,
      body: 'Your code to reset your Foothold password is ' + code + '.\n\n'
        + 'Type it on the sign-in page, under "Forgot password?". It works for '
        + RESET_MINUTES + ' minutes.\n\n'
        + 'Sign-in name: ' + String(found.values[0]).trim() + '\n\n'
        + 'Did not ask for this? Ignore this email. Your password stays the same.',
    });
  } catch (e) {
    console.log('requestReset: email not sent: ' + e);
    return RESET_SENT;
  }
  sheet.appendRow([login, newPasswordHash(code), new Date(now + RESET_MINUTES * 60 * 1000).toISOString(), 0]);
  return RESET_SENT;
}

// Action confirmReset { login, code, newPassword }.
// On success the student is signed in (a fresh session), like handleLogin.
function confirmReset(body) {
  const login = loginKey(body.login);
  const code = String(body.code == null ? '' : body.code).replace(/\s/g, '');
  const password = String(body.newPassword == null ? '' : body.newPassword).trim();
  if (password.length < MIN_PASSWORD) {
    return { success: false, message: 'Please choose a password with at least 6 characters.' };
  }
  if (!login) return RESET_CODE_BAD;

  const sheet = resetsSheet();
  const data = sheet.getDataRange().getValues();
  let row = -1;
  for (let i = data.length - 1; i >= 1; i--) {
    if (loginKey(data[i][0]) === login) { row = i; break; }   // newest code only
  }
  if (row < 0) return RESET_CODE_BAD;
  const tries = Number(data[row][3]) || 0;
  if (tries >= RESET_TRIES || !(new Date(data[row][2]).getTime() > Date.now())) return RESET_CODE_BAD;

  if (!/^\d{6}$/.test(code) || !passwordMatches(data[row][1], code)) {
    sheet.getRange(row + 1, 4).setValue(tries + 1);
    return RESET_CODE_BAD;
  }

  const found = findStudent(login);
  if (!found) return RESET_CODE_BAD;
  storePassword(found, password, false);
  endSessions(login);
  // The code is spent: remove every code row for this login.
  const keep = data.filter(function (r, i) { return i === 0 || loginKey(r[0]) !== login; });
  sheet.getRange(1, 1, data.length, 4).clearContent();
  sheet.getRange(1, 1, keep.length, 4).setValues(keep);
  return {
    success: true,
    message: 'Your password has been changed.',
    student: studentReply(found.values, createSession(found.values[0])),
  };
}

// ---------- 2. Change password (signed in) ----------

// Action changePassword { token, oldPassword, newPassword }.
// Also used for the "choose a new password" step after a teacher reset.
// Other devices are signed out; this one stays signed in.
function changePassword(body) {
  if (!body.__post) return { success: false, message: 'Please refresh the page (Ctrl+F5) and try again.' };
  const login = sessionRollNo(body.token);
  if (!login) return SESSION_EXPIRED;
  const oldPassword = String(body.oldPassword == null ? '' : body.oldPassword).trim();
  const password = String(body.newPassword == null ? '' : body.newPassword).trim();
  const found = findStudent(login);
  if (!found || !passwordMatches(found.values[1], oldPassword)) {
    return { success: false, message: 'Your current password is not right.' };
  }
  if (password.length < MIN_PASSWORD) {
    return { success: false, message: 'Please choose a password with at least 6 characters.' };
  }
  if (password === oldPassword) {
    return { success: false, message: 'Please choose a new password, different from the old one.' };
  }
  storePassword(found, password, false);
  endSessions(login, body.token);
  return { success: true, message: 'Your password has been changed.' };
}

// ---------- 3. Teacher reset ----------

// Sets a temporary password, makes the student choose a new one at next
// sign-in, and signs them out everywhere. Called from the Sheet menu below
// and from the admin console (Admin.gs). Returns { success, message, name }.
function teacherResetPassword(login, tempPassword) {
  const temp = String(tempPassword == null ? '' : tempPassword).trim();
  const found = findStudent(login);
  if (!found) return { success: false, message: 'No student with the login "' + String(login).trim() + '" in the Students tab.' };
  if (temp.length < MIN_PASSWORD) return { success: false, message: 'The temporary password needs at least 6 characters.' };
  storePassword(found, temp, true);
  endSessions(found.values[0]);
  // Any reset code the student asked for is no longer needed.
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Resets');
  if (sheet) {
    const data = sheet.getDataRange().getValues();
    const keep = data.filter(function (r, i) { return i === 0 || loginKey(r[0]) !== loginKey(login); });
    if (keep.length < data.length) {
      sheet.getRange(1, 1, data.length, 4).clearContent();
      sheet.getRange(1, 1, keep.length, 4).setValues(keep);
    }
  }
  const name = String(found.values[2] || found.values[0]).trim();
  return { success: true, name: name, message: 'Password reset for ' + name + '.' };
}

// An easy temporary password to read out or write on the board: word + 4 digits.
function newTempPassword() {
  const words = ['maple', 'river', 'cloud', 'stone', 'tiger', 'mango', 'pearl', 'cedar'];
  const n = parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16);
  return words[n % words.length] + ('0000' + (Math.floor(n / words.length) % 10000)).slice(-4);
}

// Menu item: Foothold → Reset a student's password.
function menuResetPassword() {
  const ui = SpreadsheetApp.getUi();
  const who = ui.prompt("Reset a student's password",
    'Type the login the student signs in with (roll number or email):', ui.ButtonSet.OK_CANCEL);
  if (who.getSelectedButton() !== ui.Button.OK || !who.getResponseText().trim()) return;
  const login = who.getResponseText().trim();
  if (!findStudent(login)) {
    ui.alert("Reset a student's password", 'No student with the login "' + login + '" in the Students tab. Nothing was changed.', ui.ButtonSet.OK);
    return;
  }
  const pw = ui.prompt("Reset a student's password",
    'Type a temporary password (at least 6 characters), or leave this empty and press OK to get one made for you:',
    ui.ButtonSet.OK_CANCEL);
  if (pw.getSelectedButton() !== ui.Button.OK) return;
  const temp = pw.getResponseText().trim() || newTempPassword();
  const r = teacherResetPassword(login, temp);
  ui.alert("Reset a student's password",
    r.success
      ? 'Done. Tell ' + r.name + ' to sign in with:\n\n  login: ' + login + '\n  temporary password: ' + temp
        + '\n\nThey will be asked to choose their own password straight away. They have been signed out on every device.'
      : r.message + ' Nothing was changed.',
    ui.ButtonSet.OK);
}

// ---------- 4. Teacher accounts (2026-12-17) ----------
// A teacher account sees the lab with every gate open and every answer
// shown, and the site says so on screen. The mark is the Students tab's Role
// column (Code.gs: roleColumn_), set only here.

// An existing login becomes a teacher account; a new login is created with a
// temporary password that must be changed at first sign-in (like a teacher
// reset). Returns { success, message, created, name, temp }.
function makeTeacherAccount(login, name, tempPassword) {
  const key = String(login == null ? '' : login).trim();
  if (!key) return { success: false, message: 'Type a login.' };
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Students');
  if (!sheet) return { success: false, message: 'There is no Students tab in this Sheet.' };
  const col = roleColumn_(sheet, true);
  const found = findStudent(key);
  if (found) {
    sheet.getRange(found.row, col).setValue('Teacher');
    const shown = String(found.values[2] || found.values[0]).trim();
    return { success: true, created: false, name: shown, message: shown + ' is now a teacher account.' };
  }
  const temp = String(tempPassword == null ? '' : tempPassword).trim();
  if (temp.length < MIN_PASSWORD) return { success: false, message: 'The temporary password needs at least 6 characters.' };
  const shown = String(name == null ? '' : name).trim() || key;
  const row = [key, newPasswordHash(temp), shown, 'Teacher', key.indexOf('@') > 0 ? key : '', 'yes'];
  while (row.length < col) row.push('');
  row[col - 1] = 'Teacher';
  ensureMustChangeHeader(sheet);
  sheet.appendRow(row);
  return { success: true, created: true, name: shown, temp: temp, message: 'Teacher account ' + key + ' created.' };
}

// The login goes back to being a student account (the row and its progress stay).
function removeTeacherAccess(login) {
  const found = findStudent(login);
  if (!found) return { success: false, message: 'No account with the login "' + String(login).trim() + '" in the Students tab.' };
  const col = roleColumn_(found.sheet, false);
  const shown = String(found.values[2] || found.values[0]).trim();
  if (!col || !roleOf_(found.values[col - 1])) return { success: false, message: shown + ' is not a teacher account.' };
  found.sheet.getRange(found.row, col).setValue('');
  return { success: true, name: shown, message: shown + ' is a student account again.' };
}

const TEACHER_SEES = 'On the lab site a teacher account sees every experiment, also those switched off for students (tagged '
  + '"Off for students"), the answers of every command test, and your class: answers waiting for your decision, test and log records. '
  + 'A banner says this is a teacher account. Its own work is not recorded in the class lists.';

// Menu item: Foothold → Make a teacher account…
function menuMakeTeacher() {
  const ui = SpreadsheetApp.getUi();
  const T = 'Make a teacher account';
  const who = ui.prompt(T, 'Type the login for the teacher account (an existing login, or a new one such as your email):', ui.ButtonSet.OK_CANCEL);
  if (who.getSelectedButton() !== ui.Button.OK || !who.getResponseText().trim()) return;
  const login = who.getResponseText().trim();
  let name = '', temp = '';
  if (!findStudent(login)) {
    const ok = ui.alert(T, 'There is no account with the login "' + login + '" yet. Create a new teacher account with this login?', ui.ButtonSet.YES_NO);
    if (ok !== ui.Button.YES) return;
    const n = ui.prompt(T, 'Name shown on the site (leave empty to use the login):', ui.ButtonSet.OK_CANCEL);
    if (n.getSelectedButton() !== ui.Button.OK) return;
    name = n.getResponseText().trim();
    temp = newTempPassword();
  }
  const r = makeTeacherAccount(login, name, temp);
  if (!r.success) { ui.alert(T, r.message + ' Nothing was changed.', ui.ButtonSet.OK); return; }
  ui.alert(T, r.created
    ? 'Done. Sign in on the course site with:\n\n  login: ' + login + '\n  temporary password: ' + r.temp
      + '\n\nYou will be asked to choose your own password straight away.\n\n' + TEACHER_SEES
    : 'Done. ' + r.message + ' If that account is already signed in on the site, reload the page.\n\n' + TEACHER_SEES,
  ui.ButtonSet.OK);
}

// Menu item: Foothold → Remove teacher access…
function menuRemoveTeacher() {
  const ui = SpreadsheetApp.getUi();
  const T = 'Remove teacher access';
  const who = ui.prompt(T, 'Type the login of the teacher account:', ui.ButtonSet.OK_CANCEL);
  if (who.getSelectedButton() !== ui.Button.OK || !who.getResponseText().trim()) return;
  const r = removeTeacherAccess(who.getResponseText().trim());
  ui.alert(T, r.success
    ? 'Done. ' + r.message + ' The site switches back to the student view the next time that account opens or reloads the course.'
    : r.message + ' Nothing was changed.', ui.ButtonSet.OK);
}
