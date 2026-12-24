// Tests for the lab backend and the teacher account: LabRecords.gs, LabDashboard.gs, Code.gs,
// Passwords.gs, Roster.gs, Admin.gs, run in Node against a stand-in Sheet and Drive.
//    node tools/test-lab-records.cjs
const fs = require('fs'), path = require('path');
const { makeWorld, MADE_UP_KEY } = require('./fake-gas.cjs');
let passed = 0, failed = 0;
const check = (name, ok, extra) => { if (ok) passed++; else { failed++; console.log('  FAIL ' + name + (extra !== undefined ? '  -> ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const log1 = fs.readFileSync(path.join(__dirname, '../src/lab/samples/exp01_priya_s.txt'), 'utf8');
const log2 = fs.readFileSync(path.join(__dirname, '../src/lab/samples/exp01_arun_k.txt'), 'utf8');

const BASE = () => ({
  Students: [['RollNo', 'Password', 'Name', 'Batch', 'Email'],
    ['21a001@college.test', 'pass123', 'Priya', '', ''], ['21A002', 'pass123', 'Arun', '', ''], ['stranger@mail.test', 'pass123', 'Nobody', '', ''], ['prof@college.test', 'pass123', 'Prof', '', '']],
  Progress: [['RollNo', 'CourseId', 'UnitId', 'CompletedAt']],
  'Roster B1': [['Roll No', 'Name', 'Other login', 'Remarks'], ['21A001', 'Priya', '', 'keep me'], ['21A002', 'Arun', '', '']],
  Visibility: [['Key', 'Class', 'State', 'ChangedAt'], ['M:LAB', 'ALL', 'on', ''], ['U:LabExp1', 'B1', 'on', '']],
});
const token = (w, login) => { const r = w.post({ action: 'login', rollNo: login, password: 'pass123' }); if (!r.success) throw new Error(login); return r.student.token; };
const answers = { e1q1: 'uptime', e1q2: 'cal   2027', e1q3: 'ncal 5 2027', e1q4: '', evil: 'x', e2q1: 'no' };
const marking = Object.fromEntries(['e1q1', 'e1q2', 'e1q3', 'e1q4'].map((q) => [q, { status: 'correct' }]));   // forged by a browser: must be ignored
const sum = { user: 'priya_s', programsDone: 2, of: 2, retries: 3, corrections: 4, pasted: 0, minutes: 5, warnings: 0 };
const world = (key = MADE_UP_KEY, base = BASE()) => { const w = makeWorld(base, key); w.api.makeTeacherAccount('prof@college.test'); w.p = token(w, '21a001@college.test'); w.a = token(w, '21A002'); w.x = token(w, 'stranger@mail.test'); w.t = token(w, 'prof@college.test'); return w; };

{ // roles
  const w = world();
  check('sign-in sends the role', w.post({ action: 'login', rollNo: 'prof@college.test', password: 'pass123' }).student.role === 'teacher');
  check('student role is empty', w.post({ action: 'getProgress', token: w.p, courseId: 'linux' }).role === '');
  for (const a of ['labTeacher', 'labVerdict']) {
    check(a + ' refused for a student', w.post({ action: a, token: w.p, unitId: 'LabExp1', role: 'teacher', questionId: 'e1q3', key: 'x', ok: true }).code === 'TEACHER');
    check(a + ' refused without sign-in', w.post({ action: a, unitId: 'LabExp1' }).code === 'SESSION');
  }
  for (const a of ['labMine', 'labSaveTest', 'labPractice', 'labSaveLog', 'labLogText']) check(a + ' needs a sign-in', w.post({ action: a, unitId: 'LabExp1' }).code === 'SESSION');
  check('no lab action by GET (token in an address)', w.get({ action: 'labTeacher', token: w.t, unitId: 'LabExp1' }).success === false);
  w.post({ action: 'register', username: 'new@mail.test', password: 'secret1', name: 'N', role: 'Teacher', batch: 'Teacher' });
  check('registering cannot set a role', w.post({ action: 'login', rollNo: 'new@mail.test', password: 'secret1' }).student.role === '');
  check('a formula as a name stays text', (w.post({ action: 'register', username: 'f@mail.test', password: 'secret1', name: '=1+1' }), w.sheets.Students.rows.find((r) => r[0] === 'f@mail.test')[2] === '=1+1'));
  w.api.removeTeacherAccess('prof@college.test');
  check('role taken away works at once', w.post({ action: 'labTeacher', token: w.t, unitId: 'LabExp1' }).code === 'TEACHER');
}
{ // command test
  const w = world();
  const r = w.post({ action: 'labSaveTest', token: w.p, unitId: 'LabExp1', answers, marking, pastes: 2 });
  check('test saved', r.success && !r.already, r);
  check('only this experiment\'s questions kept', JSON.stringify(Object.keys(r.test.answers)) === '["e1q1","e1q2","e1q3","e1q4"]', r.test.answers);
  const row = w.sheets.LabTests.rows[1];
  check('counts are the server\'s, forged marking ignored', row.slice(5, 10).join() === '2,0,1,1,2' && r.test.results.e1q3.status === 'review' && r.test.results.e1q4.status === 'blank', row);
  const again = w.post({ action: 'labSaveTest', token: w.p, unitId: 'LabExp1', answers: { e1q1: 'changed' }, marking });
  check('second submission refused, first returned', again.already && again.test.answers.e1q1 === 'uptime' && w.sheets.LabTests.rows.length === 2);
  check('stranger refused', w.post({ action: 'labSaveTest', token: w.x, unitId: 'LabExp1', answers, marking }).code === 'ROSTER');
  check('teacher not recorded', w.post({ action: 'labSaveTest', token: w.t, unitId: 'LabExp1', answers, marking }).teacher === true && w.sheets.LabTests.rows.length === 2);
  check('bad experiment', w.post({ action: 'labSaveTest', token: w.p, unitId: '../x', answers, marking }).success === false);
  check('nothing readable refused', w.post({ action: 'labSaveTest', token: w.a, unitId: 'LabExp1', answers: 'x', marking: [] }).success === false);
  check('another student sees no test', w.post({ action: 'labMine', token: w.a, unitId: 'LabExp1', login: '21a001@college.test', rollNo: '21a001@college.test' }).test === null);
  // decisions
  check('no decisions before handing in', (w.post({ action: 'labVerdict', token: w.t, questionId: 'e1q3', key: 'ncal 5 2027', typed: 'ncal 5 2027', ok: true }), !/verdict|ncal/.test(JSON.stringify(w.post({ action: 'labMine', token: w.a, unitId: 'LabExp1' })))));
  check('decision reaches the student', w.post({ action: 'labMine', token: w.p, unitId: 'LabExp1' }).test.results.e1q3.status === 'correct');
  let d = JSON.parse(w.api.labDashboardData());
  const priya = () => JSON.parse(w.api.labDashboardData()).people.find((p) => p.name === 'Priya').rec.LabExp1.test;
  check('dashboard counts the accepted answer', priya().correct === 3 && priya().waiting === 0, priya());
  w.post({ action: 'labVerdict', token: w.t, questionId: 'e1q3', key: 'ncal 5 2027', typed: 'ncal 5 2027', ok: false });
  check('changed decision counts', priya().correct === 2 && priya().waiting === 0);
  const v = w.post({ action: 'labVerdict', token: w.t, questionId: 'e1q3', key: 'ncal 5 2027', typed: 'ncal 5 2027', ok: null });
  check('decision taken back, history kept', !v.verdicts.e1q3 && priya().waiting === 1 && w.sheets.LabVerdicts.rows.length === 4, v);
  check('answer starting with = is text', (w.post({ action: 'labVerdict', token: w.t, questionId: 'e1q3', key: '=x', typed: '=x', ok: true }), w.sheets.LabVerdicts.rows[4][2] === '=x'));
  check('experiment 1 decisions do not reach experiment 10', (w.post({ action: 'labVerdict', token: w.t, questionId: 'e10q1', key: 'ls', typed: 'ls', ok: true }), !('e10q1' in w.post({ action: 'labTeacher', token: w.t, unitId: 'LabExp1' }).verdicts)));
  check('bad decision refused', w.post({ action: 'labVerdict', token: w.t, questionId: 'x', key: 'ls', ok: true }).success === false);
  check('teacher not in the people list', !d.people.some((p) => /prof/.test(p.rollNo)));
}
{ // logs
  const w = world();
  w.api.saveLabDay('LabExp1', 'B1', '2026-12-16'); w.api.saveLabDay('LabExp1', 'ALL', '2026-12-01');
  check('class day wins over all classes', w.post({ action: 'labMine', token: w.p, unitId: 'LabExp1' }).labDay === '2026-12-16');
  check('stranger gets the all-classes day', w.post({ action: 'labMine', token: w.x, unitId: 'LabExp1' }).labDay === '2026-12-01');
  const send = (tk, text, s = sum) => w.post({ action: 'labSaveLog', token: tk, unitId: 'LabExp1', text, summary: s });
  const r = send(w.p, log1);
  check('log saved', r.success && r.log.programsDone === 2 && r.log.nameCheck === 'ok', r);
  check('student gets no Drive link or file id', !/drive|file\d/.test(JSON.stringify(r)), r);
  const root = w.drive.all[w.props.LAB_FOLDER_ID], file = root.folders[0].folders[0].files[0];
  check('file in class / experiment folder, our name', root.name === 'Foothold Linux lab logs' && root.folders[0].name === 'B1' && root.folders[0].folders[0].name === 'LabExp1' && /^LabExp1_21A001_\d{4}-\d\d-\d\d_\d{4}\.txt$/.test(file.name), file.name);
  check('file is whole', file.text === log1);
  check('Cloud Shell name in the roster, teacher\'s column kept', w.sheets['Roster B1'].rows[0][4] === 'Cloud Shell user' && w.sheets['Roster B1'].rows[1][4] === 'priya_s' && w.sheets['Roster B1'].rows[1][3] === 'keep me', w.sheets['Roster B1'].rows);
  check('same file again: nothing new', send(w.p, log1).already === true && w.sheets.LabLogs.rows.length === 2);
  check('another name is flagged, not refused', send(w.p, log2, { ...sum, user: 'arun_k' }).log.nameCheck === 'expected priya_s');
  const twin = send(w.a, log1 + '\n');
  check('a name used by another student is flagged without naming them', twin.log.nameCheck === 'also used by another student', twin);
  check('the teacher sees whose name it is', w.post({ action: 'labTeacher', token: w.t, unitId: 'LabExp1' }).people.find((p) => p.name === 'Arun').log.nameCheck === 'also used by 21A001');
  check('a name that is not in the log is not believed', send(w.a, log2, { ...sum, user: 'root9' }).log.nameCheck === 'no name found');
  check('numbers are capped', (send(w.a, log2 + ' ', { user: '', programsDone: 99, of: 4, retries: -5, corrections: 'x', minutes: 1e9 }), w.sheets.LabLogs.rows.slice(-1)[0].slice(8, 14).join() === '4,4,0,0,0,9999'), w.sheets.LabLogs.rows.slice(-1)[0]);
  check('not a script log refused', send(w.a, 'hello').code === 'NOT_A_LOG');
  check('binary refused', send(w.a, log1 + '\u0000').code === 'NOT_A_LOG');
  check('too big refused', send(w.a, log1 + 'x'.repeat(2 * 1024 * 1024)).success === false);
  check('too big in bytes refused', send(w.a, log1 + 'அ'.repeat(800000)).success === false);
  check('stranger refused, no file', send(w.x, log1).code === 'ROSTER');
  check('teacher not stored', send(w.t, log1).teacher === true);
  const files = () => Object.keys(w.drive.all).filter((k) => /^file/.test(k)).length;
  const before = files();
  for (let i = 0; i < 12; i++) send(w.p, log1 + '#' + i);
  check('10 uploads a day at most', files() - before === 8 && send(w.p, log1 + '#z').code === 'LIMIT', files() - before);
  // reading back
  check('own log text', w.post({ action: 'labLogText', token: w.a, unitId: 'LabExp1' }).text === log2 + ' ');
  check('a student cannot name another student', w.post({ action: 'labLogText', token: w.a, unitId: 'LabExp1', login: '21a001@college.test' }).text === log2 + ' ');
  check('a stranger gets nothing', w.post({ action: 'labLogText', token: w.x, unitId: 'LabExp1', login: '21a001@college.test' }).success === false);
  check('the teacher opens the latest', w.post({ action: 'labLogText', token: w.t, unitId: 'LabExp1', login: '21a001@college.test' }).text === log1 + '#7');
  const lt = w.post({ action: 'labTeacher', token: w.t, unitId: 'LabExp1' }), pr = lt.people.find((p) => p.name === 'Priya');
  check('class list: one line per student, class and days', lt.people.length === 2 && pr.cls === 'B1' && pr.log.recordedOn === '2026-12-16' && pr.log.labDay === '2026-12-16' && lt.days.length === 2, lt.days);
  w.drive.all[w.props.LAB_FOLDER_ID].trashed = true;
  w.clock.now = Date.now() + 2 * 86400000;
  check('a trashed folder is made again', send(w.a, log2 + 'new').success && w.drive.all[w.props.LAB_FOLDER_ID].trashed === false);
}
{ // safety of the tabs, lock, events, dashboard, console
  const w = world();
  w.post({ action: 'labSaveTest', token: w.p, unitId: 'LabExp1', answers, marking });
  const was = JSON.stringify([w.sheets.LabTests.rows, w.sheets.Students.rows, w.sheets['Roster B1'].rows]);
  w.api.setupLab(); w.api.setupLab();
  check('setupLab twice changes nothing already there', JSON.stringify([w.sheets.LabTests.rows, w.sheets.Students.rows, w.sheets['Roster B1'].rows]) === was);
  w.clock.locked = true;
  check('busy server: refused, not half-saved', w.post({ action: 'labSaveTest', token: w.a, unitId: 'LabExp1', answers, marking }).busy === true && w.sheets.LabTests.rows.length === 2);
  w.clock.locked = false;
  const ev = (o) => ({ at: new Date().toISOString(), anonId: 'z', userId: '21A002', eventType: 'lab_paste_blocked', courseId: 'linux', unitId: 'LabExp1', detail: '{}', ...o });
  w.post({ action: 'logLabEvents', events: [ev({})] });
  check('events without a sign-in name nobody', w.sheets.LabEvents.rows[1][2] === '');
  w.post({ action: 'logLabEvents', token: w.p, events: [ev({}), ev({ eventType: 'lab_code_check' }), ev({ detail: '=1' })] });
  check('events under the signed-in name; old Java types dropped', w.sheets.LabEvents.rows.length === 4 && w.sheets.LabEvents.rows[2][2] === '21a001@college.test' && w.sheets.LabEvents.rows[3][6] === '=1');
  w.post({ action: 'logLabEvents', token: w.t, events: [ev({ eventType: 'lab_open' })] });
  w.post({ action: 'saveProgress', token: w.p, courseId: 'linux', unitId: 'LabExp1' });
  const d = JSON.parse(w.api.labDashboardData());
  const rec = d.people.find((p) => p.name === 'Priya').rec.LabExp1;
  check('dashboard record', rec.pastes === 2 && rec.saved && rec.test.of === 4 && !rec.log, rec);
  check('teacher\'s events left out', d.people.length === 2, d.people);
  w.api.exportLabTable([['a', 'b'], ['=1', 2]]); const t1 = Object.keys(w.sheets).filter((n) => /^Lab export/.test(n));
  check('export to a new tab, formulas as text', t1.length === 1 && w.sheets[t1[0]].rows[1][0] === '=1');
  let bad = 0; for (const a of [['LabExp1', 'ZZ', '2026-12-16'], ['Unit1', 'ALL', '2026-12-16'], ['LabExp1', 'ALL', 'soon']]) try { w.api.saveLabDay(...a); } catch { bad++; }
  check('bad lab days refused', bad === 3);
  w.api.saveLabDay('LabExp1', 'B1', '2026-12-16'); w.api.saveLabDay('LabExp1', 'B1', '2026-12-17');
  check('a changed lab day replaces its own row', JSON.parse(w.api.adminConsoleData()).labDays.map((x) => x.date).join() === '2026-12-17');
  w.api.saveLabDay('LabExp1', 'B1', '');
  check('a cleared lab day is gone', JSON.parse(w.api.adminConsoleData()).labDays.length === 0);
}
{ // the questions and answers stay on the server
  const SECRET = /accept|related|"answer"|"wrong":\[|"form"|MODEL-|"key"|verdicts|marking/;
  const w = world(), mine = (tk, unitId = 'LabExp1') => w.post({ action: 'labMine', token: tk, unitId });
  const before = mine(w.a);
  check('open experiment: question texts only', before.questions.length === 4 && before.questions.every((q) => Object.keys(q).join() === 'id,ask') && !before.testNote, before.questions);
  check('nothing secret before the test', !SECRET.test(JSON.stringify(before)), before);
  check('an experiment that is off: no questions', mine(w.a, 'LabExp2').questions.length === 0 && /not open/.test(mine(w.a, 'LabExp2').testNote));
  check('a stranger gets no questions', mine(w.x).questions.length === 0 && /class list/.test(mine(w.x).testNote));
  check('an experiment that is off: test refused, nothing written', w.post({ action: 'labSaveTest', token: w.a, unitId: 'LabExp2', answers: { e2q1: 'sync' } }).code === 'CLOSED' && !(w.sheets.LabTests && w.sheets.LabTests.rows.length > 1));
  const prac = (tk, ans = { e1q1: 'time', e1q2: 'cal 2027' }, unitId = 'LabExp1') => w.post({ action: 'labPractice', token: tk, unitId, answers: ans });
  check('no practice before the marked try', prac(w.a).code === 'FIRST');
  const saved = w.post({ action: 'labSaveTest', token: w.a, unitId: 'LabExp1', answers: { e1q1: 'time', e1q2: 'cal', e1q3: 'ncal', e1q4: 'x' }, marking });
  check('wrong answers come back with the reason only', saved.test.results.e1q1.why === 'REASON-time' && !SECRET.test(JSON.stringify(saved)), saved);
  const p1 = prac(w.a);
  check('practice marked, nothing secret', p1.results.e1q1.status === 'wrong' && p1.results.e1q2.status === 'correct' && !SECRET.test(JSON.stringify(p1)), p1);
  check('practice does not change the mark', w.sheets.LabTests.rows.length === 2 && mine(w.a).test.results.e1q2.status === 'wrong' && JSON.parse(w.api.labDashboardData()).people.find((p) => p.name === 'Arun').rec.LabExp1.test.correct === 0);
  check('nothing secret in the student\'s record afterwards', !SECRET.test(JSON.stringify(mine(w.a))));
  for (let i = 0; i < 25; i++) prac(w.a);
  check('practice limit per hour', prac(w.a).code === 'LIMIT' && prac(w.t).success);
  w.clock.now = Date.now() + 3700000;
  check('practice again after an hour', prac(w.a).success);
  w.clock.now = null;
  check('practice in a closed experiment refused', prac(w.a, {}, 'LabExp2').code === 'CLOSED');
  const cls = (state) => w.api.saveVisibility([{ key: 'U:LabExp1', cls: 'B1', state }]);
  cls('off'); check('class switch off closes it', mine(w.a).questions.length === 0 && prac(w.a).code === 'CLOSED'); cls('on');
  w.api.saveVisibility([{ key: 'M:LAB', cls: 'ALL', state: 'off' }]);
  check('the whole lab off closes it', mine(w.a).questions.length === 0);
  const tch = mine(w.t), lt = w.post({ action: 'labTeacher', token: w.t, unitId: 'LabExp1' });
  check('a teacher account gets the full key, also when it is off', tch.questions[0].accept[0] === 'uptime' && lt.questions[0].answer.includes('MODEL-1') && lt.people.find((p) => p.name === 'Arun').test.marking.e1q1.status === 'wrong');
  const own = w.post({ action: 'labSaveTest', token: w.t, unitId: 'LabExp1', answers });
  check('a teacher account is marked, not recorded', own.results.e1q1.status === 'correct' && w.sheets.LabTests.rows.length === 2);
  w.api.removeTeacherAccess('prof@college.test');
  check('no key once the role is taken away', !SECRET.test(JSON.stringify(mine(w.t))));
}
{ // LabAnswers.gs forgotten
  const w = world(null);
  const s = w.post({ action: 'labMine', token: w.p, unitId: 'LabExp1' }), t = w.post({ action: 'labMine', token: w.t, unitId: 'LabExp1' });
  check('missing file: the teacher is told what to do, the student only that it is not ready', /LabAnswers\.gs/.test(t.testNote) && /not ready/.test(s.testNote) && !/LabAnswers/.test(JSON.stringify(s)), [s.testNote, t.testNote]);
  check('missing file: setupLab and dashboard say so', /LabAnswers\.gs/.test(w.api.setupLab()) && /LabAnswers\.gs/.test(JSON.parse(w.api.labDashboardData()).note));
  const r = w.post({ action: 'labSaveTest', token: w.p, unitId: 'LabExp1', answers });
  check('missing file: a test handed in is kept', r.success && r.test.results === null && JSON.parse(w.sheets.LabTests.rows[1][4]).e1q1 === 'uptime', r);
  const tabs = Object.fromEntries(Object.entries(w.sheets).map(([k, x]) => [k, x.rows])), w2 = world(MADE_UP_KEY, { ...BASE(), LabTests: tabs.LabTests });
  check('and is marked once the file is there', w2.post({ action: 'labMine', token: w2.p, unitId: 'LabExp1' }).test.results.e1q1.status === 'correct' && JSON.parse(w2.api.labDashboardData()).people.find((p) => p.name === 'Priya').rec.LabExp1.test.correct === 2);
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
