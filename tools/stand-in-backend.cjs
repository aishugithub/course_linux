// A local backend for trying the real (not demo) site: the .gs files on a stand-in Sheet and Drive,
// kept in memory, made-up people only.
//    node tools/stand-in-backend.cjs            (port 8787)
//    VITE_FH_GAS_URL=http://localhost:8787 npx vite
// Sign in as 21a001@college.test, 21a002@college.test (students) or prof@college.test (teacher);
// password pass123. /admin and /dashboard show the two Sheet windows.
const http = require('http');
const { makeWorld, MADE_UP_KEY } = require('./fake-gas.cjs');
// LAB_ANSWERS=<path to the private LabAnswers.gs> uses the real questions; LAB_ANSWERS=none, no question file.
const keyFile = process.env.LAB_ANSWERS;
const key = keyFile === 'none' ? null : keyFile ? require('fs').readFileSync(keyFile, 'utf8') : MADE_UP_KEY;
const w = makeWorld({
  Students: [['RollNo', 'Password', 'Name', 'Batch', 'Email'], ['21a001@college.test', 'pass123', 'Priya', '', ''], ['21a002@college.test', 'pass123', 'Arun', '', ''], ['prof@college.test', 'pass123', 'Prof', '', '']],
  Progress: [['RollNo', 'CourseId', 'UnitId', 'CompletedAt']],
  'Roster B1': [['Roll No', 'Name', 'Other login'], ['21A001', 'Priya', ''], ['21A002', 'Arun', ''], ['21A003', 'Meena', '']],
}, key);
w.api.makeTeacherAccount('prof@college.test');
w.props.FOOTHOLD_SITE_URL = process.env.SITE_URL || 'http://localhost:5173/course_linux/';
const shim = `<script>var google={script:{run:(function mk(ok,bad){return new Proxy({},{get:function(_,k){
  if(k==='withSuccessHandler')return function(f){return mk(f,bad)}; if(k==='withFailureHandler')return function(f){return mk(ok,f)};
  return function(){fetch('/rpc',{method:'POST',body:JSON.stringify({f:k,a:[].slice.call(arguments)})}).then(function(r){return r.json()}).then(function(r){r.err?bad&&bad({message:r.err}):ok&&ok(r.v)})}}})})()}}</script>`;
const RPC = ['labDashboardData', 'exportLabTable', 'adminConsoleData', 'saveVisibility', 'saveLabDay'];
http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; }).on('end', () => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const u = new URL(req.url, 'http://x');
    const page = { '/admin': w.api.ADMIN_CONSOLE_HTML, '/dashboard': w.api.LAB_DASHBOARD_HTML }[u.pathname];
    if (page) { res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.end(page.replace('<script>', () => shim + '<script>')); }
    if (u.pathname === '/rpc') { const { f, a } = JSON.parse(body); let out; try { if (!RPC.includes(f)) throw new Error('no ' + f); out = { v: w.api[f](...a) }; } catch (e) { out = { err: e.message }; } return res.end(JSON.stringify(out)); }
    if (u.pathname === '/state') return res.end(JSON.stringify(Object.fromEntries(Object.entries(w.sheets).map(([k, s]) => [k, s.rows]))));
    res.end(req.method === 'POST' ? w.raw(body) : JSON.stringify(w.get(Object.fromEntries(u.searchParams))));
  });
}).listen(process.env.PORT || 8787, () => console.log('stand-in backend ready'));
