// ── One Linux lab experiment: Record · Command test · Upload today's log · My marks ──
// The lab observation notebook (decided 2026-12-16): per experiment the student
//   A. takes a short command test, typed from memory (paste blocked), marked by the server
//      (the questions and answers are not in this site; the demo has two examples, demoTest.js);
//   B. uploads the `script` log of the day's class, checked in the browser (logcheck.js).
// Events go to the lab's own tab through labLog.js (LabEvents), never to Events.
// Marks are DRAFT until the professor decides them (labStore.js DRAFT_MARKS).

import { useEffect, useRef, useState } from "react";
import { T, FONT, MONO, tint } from "../kit/theme.js";
import { LAB_PROGRAMS } from "./programs.js";
import { markAnswer, answerKey } from "./cmdmark.js";
import { DEMO_QUESTIONS, DEMO_UNSURE } from "./demoTest.js";
import { checkLog } from "./logcheck.js";
import { SAMPLES, SAMPLE_DAYS } from "./samples.js";
import { EXP_RULES } from "./expRules.js";
import { store, pageKey, VERDICTS_KEY, LABDAY_KEY, DRAFT_MARKS, DEMO } from "./labStore.js";
import { labLog, setLabStudent, flushLab } from "./labLog.js";
import { Kicker, Title, Card, Code, Chip, DemoNote, Button } from "./ui.jsx";
import RecordSession from "./RecordSession.jsx";
import CommandTest from "./CommandTest.jsx";
import LogUpload from "./LogUpload.jsx";
import TeacherPanel from "./TeacherPanel.jsx";
import { useTeacher } from "../shell/role.js";
import { labMine, labSaveTest, labPractice, labSaveLog, labLogText, summaryOf, sendState } from "./labRecords.js";

const TABS = ["Record your session", "Command test", "Upload today's log", "My marks (draft)"];
const CSS = `
  .fh-lab { --pad: clamp(16px, 3.2vw, 44px); }
  .fh-lab .fh-tabs::-webkit-scrollbar { display: none; }
  .fh-lab button:focus-visible, .fh-lab input:focus-visible { outline: 2px solid ${T.amber}; outline-offset: 2px; }
`;
const round1 = (x) => Math.round(x * 10) / 10;

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
      <rect x="1" y="19" width="9" height="9" rx="2.5" fill={T.navy} />
      <rect x="10.5" y="10" width="9" height="9" rx="2.5" fill={T.navy} />
      <rect x="20" y="1" width="9" height="9" rx="2.5" fill={T.amber} />
    </svg>
  );
}

// ── Tab 4: draft marks, and (demo only) the teacher's decisions on unmarked answers ──
function Marks({ exp, unitId, questions, test, results: marked, verdicts, log, saved, teacher, token, onSave, onVerdict }) {
  const ids = marked ? Object.keys(marked) : [];
  const results = test.submittedAt && ids.length ? ids.map((id) => marked[id]) : null;
  const correct = results ? results.filter((r) => r.status === "correct").length : 0;
  const waiting = results ? results.filter((r) => r.status === "review").length : 0;
  const testMark = results ? round1((correct / results.length) * DRAFT_MARKS.test) : null;
  const r = log?.report;
  const logMark = r ? round1((r.programsDone / r.programs.length) * DRAFT_MARKS.log) : null;
  const total = DRAFT_MARKS.test + DRAFT_MARKS.log;
  const row = (label, detail, mark, max) => (
    <tr style={{ borderTop: `1px solid ${T.border}` }}>
      <td style={{ padding: "10px 12px", fontWeight: 700 }}>{label}</td>
      <td style={{ padding: "10px 12px", color: T.slate }}>{detail}</td>
      <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: MONO, fontWeight: 700, whiteSpace: "nowrap" }}>{mark == null ? "–" : mark} / {max}</td>
    </tr>
  );
  const pending = DEMO && results ? questions.map((q) => ({ q, r: marked[q.id], typed: test.answers[q.id] })).filter((x) => x.r?.status === "review") : [];

  return (
    <div style={{ maxWidth: 860 }}>
      <Kicker>EXPERIMENT {exp.no} · MY MARKS</Kicker>
      <Title>My marks for Experiment {exp.no}</Title>
      <div style={{ border: `2px solid ${T.amber}`, background: tint(T.amber, "16"), borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 14.5, lineHeight: 1.6 }}>
        <strong style={{ fontFamily: MONO, letterSpacing: 1.2, color: T.bronze }}>DRAFT MARKS · </strong>
        Not decided by the professor yet. This page uses command test {DRAFT_MARKS.test} + session log {DRAFT_MARKS.log} = {total} per experiment.
        How they count towards Component 1 (8 marks per CO, 40 in all) is still to be decided.
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden", fontSize: 15 }}>
        <tbody>
          {row("Command test", results ? `${correct} of ${results.length} correct${waiting ? ` · ${waiting} waiting for your teacher (counted once decided)` : ""}` : test.submittedAt ? "Taken, not marked yet" : "Not taken yet", testMark, DRAFT_MARKS.test)}
          {row("Session log", r ? `${r.programsDone} of ${r.programs.length} programs run successfully` : "Not uploaded yet", logMark, DRAFT_MARKS.log)}
          <tr style={{ borderTop: `1px solid ${T.border}`, background: T.surface }}>
            <td style={{ padding: "10px 12px", fontWeight: 700 }}>Effort</td>
            <td style={{ padding: "10px 12px", color: T.slate }}>{r ? `${r.retries} retries, ${r.corrections} typing fixes, ${r.extras.length} extra command${r.extras.length === 1 ? "" : "s"} explored` : "From your log"}</td>
            <td style={{ padding: "10px 12px", textAlign: "right", color: T.green, fontWeight: 700 }}>never marked down</td>
          </tr>
          <tr style={{ borderTop: `2px solid ${T.borderStrong}` }}>
            <td style={{ padding: "12px", fontWeight: 700 }} colSpan={2}>Total (draft)</td>
            <td style={{ padding: "12px", textAlign: "right", fontFamily: MONO, fontWeight: 700, fontSize: 17 }}>{testMark == null || logMark == null ? "–" : round1(testMark + logMark)} / {total}</td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: 18 }}>
        {saved
          ? <div style={{ fontWeight: 700, color: T.green }}>✓ Saved in your lab record.</div>
          : <Button kind="green" disabled={!teacher && (!results || !r)} onClick={() => onSave({ correct, waiting, programsDone: r?.programsDone || 0, retries: r?.retries || 0 })}>
              {teacher || (results && r) ? "Save Experiment " + exp.no + " to my lab record ✓" : "Take the test and upload your log first"}
            </Button>}
      </div>

      {teacher && !DEMO && <TeacherPanel exp={exp} unitId={unitId} token={token} />}

      {DEMO && (
        <div style={{ marginTop: 30 }}>
          <DemoNote>
            <strong>Your view, as the teacher.</strong> Answers the site could not mark come to you once. Your decision is added to the accepted (or wrong) answers,
            so it marks this student and everyone else who typed the same answer, however they spaced it. On the real site this list comes from all students, in the Sheet.
          </DemoNote>
          {pending.length === 0 && <div style={{ color: T.muted, fontSize: 14 }}>Nothing waiting. (Try answering Example 2 with <Code>{DEMO_UNSURE}</Code> in the command test.)</div>}
          {pending.map(({ q, typed }) => (
            <Card key={q.id} style={{ marginBottom: 10, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ fontSize: 14, color: T.slate }}>{q.ask}</div>
                <div style={{ marginTop: 4 }}><Code>{typed}</Code> <span style={{ color: T.muted, fontSize: 12.5 }}>expected: {q.answer}</span></div>
              </div>
              <Button kind="green" onClick={() => onVerdict(q.id, typed, true)}>Accept</Button>
              <Button kind="ghost" onClick={() => onVerdict(q.id, typed, false)}>Not right</Button>
            </Card>
          ))}
          {Object.keys(verdicts).length > 0 && (
            <div style={{ fontSize: 13, color: T.muted, marginTop: 6 }}>
              Decisions so far: {Object.entries(verdicts).flatMap(([id, m]) => Object.entries(m).map(([k, v]) => `${id} “${k}” ${v ? "accepted" : "not right"}`)).join(" · ")}
              {" "}<button onClick={() => onVerdict(null)} style={{ background: "none", border: "none", color: T.blue, cursor: "pointer", textDecoration: "underline", fontFamily: "inherit" }}>clear</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LinuxLabPage({ unitId, no, student, challengeProgress = [], onUnitComplete }) {
  const exp = LAB_PROGRAMS.find((e) => e.no === no);
  const file = `exp${String(no).padStart(2, "0")}.txt`;
  const teacher = useTeacher();
  const token = student?.token || "";
  const live = !DEMO && !!token;            // signed in on a real site: work goes to the Sheet
  const sends = live && !teacher;           // a teacher account's own work is not recorded
  const key = pageKey(unitId, student?.rollNo);
  const [st, setSt] = useState(() => ({ test: {}, log: null, pastes: 0, ...(store.get(key) || {}) }));
  const [verdicts, setVerdicts] = useState(() => (DEMO ? store.get(VERDICTS_KEY, {}) : {}));
  const [labDays, setLabDays] = useState(() => (DEMO ? { ...SAMPLE_DAYS, ...store.get(LABDAY_KEY, {}) } : {}));
  const [sendTest, setSendTest] = useState(null);   // { state: sending | sent | failed, text }
  const [sendLog, setSendLog] = useState(null);
  // The test's questions: the demo's two examples, or what the server sends to this student.
  const [quiz, setQuiz] = useState(() => (DEMO ? { list: DEMO_QUESTIONS, note: "" } : { list: null, note: "" }));
  const questions = quiz.list || [];
  const [sendPractice, setSendPractice] = useState(null);
  const logTurn = useRef(0);                         // only the newest upload may change what is shown
  const [tab, setTab] = useState(0);
  const saved = challengeProgress.includes(unitId);
  const labDay = labDays[unitId] || "";

  const update = (fn) => setSt((s) => { const n = fn(s); store.set(key, n); return n; });
  useEffect(() => { setLabStudent(student); }, [student]);
  useEffect(() => { labLog("lab_open", unitId, { saved }); }, [unitId]); // eslint-disable-line

  // ── The backend (real site, signed in; labRecords.js) ──
  const submitTest = async (answers, pastes) => {
    if (!live) return;
    setSendTest({ state: "sending", text: teacher ? "Marking…" : "Handing in your test…" });
    const r = await labSaveTest(token, unitId, { answers, pastes });
    if (r?.success && r.test) {
      // The first submission counts: if one was handed in before (on another computer), show that one.
      update((x) => ({ ...x, test: { ...x.test, answers: r.test.answers, results: r.test.results, submittedAt: Date.parse(r.test.at) || Date.now(), sent: true } }));
      const n = (s) => Object.values(r.test.results || {}).filter((m) => m.status === s).length;
      if (!r.already) labLog("lab_cmdtest_submit", unitId, { correct: n("correct"), wrong: n("wrong"), review: n("review"), blank: n("blank"), answers });
    } else if (r?.success) update((x) => ({ ...x, test: { ...x.test, results: r.results } }));      // a teacher account: marked, not recorded
    setSendTest(sendState(r, teacher ? "Marked. A teacher account's own answers are not recorded."
      : (r?.already ? "Your test was handed in before. That first submission is the one that is marked." : "Your test is handed in.")
        + (r?.test && !r.test.results ? " It will be marked later: your teacher still has to finish the set-up." : "")));
  };
  const practise = async (answers) => {
    update((x) => ({ ...x, test: { ...x.test, practice: answers, practiceResults: null } }));
    if (!live) return;
    setSendPractice({ state: "sending", text: "Checking your practice answers…" });
    const r = await labPractice(token, unitId, answers);
    if (r?.success) { update((x) => ({ ...x, test: { ...x.test, practiceResults: r.results } })); setSendPractice(null); }
    else setSendPractice({ ...sendState(r, ""), final: r?.code === "LIMIT" });
  };
  const submitLog = async (text, report) => {
    if (!sends) return;
    const turn = ++logTurn.current;
    setSendLog({ state: "sending", text: "Handing in your log…" });
    const r = await labSaveLog(token, unitId, { text, summary: summaryOf(report) });
    if (turn !== logTurn.current) return;
    if (r?.success) update((x) => ({ ...x, log: x.log && { ...x.log, sent: true } }));
    const odd = r?.log && !["ok", "no name found"].includes(r.log.nameCheck) ? ` Your teacher will see that the Cloud Shell name is different (${r.log.nameCheck}).` : "";
    setSendLog(sendState(r, "Your log is handed in. The latest one counts." + odd));
  };
  const retryTest = () => submitTest(st.test.answers, st.pastes);
  // Demo only: the two example questions are marked here, in the browser.
  const markHere = (answers) => Object.fromEntries(questions.map((q) => [q.id, markAnswer(q, answers?.[q.id], verdicts)]));
  const testResults = !st.test.submittedAt ? null : DEMO ? markHere(st.test.answers) : st.test.results || null;
  const practiceResults = !st.test.practice ? null : DEMO ? markHere(st.test.practice) : st.test.practiceResults || null;
  const retryLog = () => (st.log?.text ? submitLog(st.log.text, st.log.report) : setSendLog({ state: "failed", final: true, text: "Choose the file again to hand it in." }));

  // On opening: fetch this student's own records, then send what is still waiting here.
  useEffect(() => {
    if (!live) return undefined;
    let on = true;
    labMine(token, unitId).then(async (r) => {
      if (!on) return;
      if (!r?.success) { setQuiz({ list: [], note: r?.message || "The questions could not be fetched. Check your internet connection and open the page again." }); return; }
      setQuiz({ list: r.questions || [], note: r.testNote || "" });
      setLabDays({ [unitId]: r.labDay || "" });
      if (teacher) return;
      if (r.test) {
        update((x) => ({ ...x, test: { ...x.test, answers: r.test.answers, results: r.test.results, submittedAt: Date.parse(r.test.at) || Date.now(), sent: true } }));
        setSendTest({ state: "sent", text: "Your test is handed in." });
      } else if (st.test.submittedAt) submitTest(st.test.answers, st.pastes);
      const waiting = st.log && !st.log.sent && st.log.text;
      if (waiting) submitLog(st.log.text, st.log.report);
      else if (r.log && (!st.log || Date.parse(r.log.at) > st.log.at + 60000)) {
        // Handed in on another computer: fetch the student's own file and show its report.
        const turn = logTurn.current, f = await labLogText(token, unitId);
        if (on && f?.success && turn === logTurn.current) {
          update((x) => ({ ...x, log: { name: file, at: Date.parse(r.log.at), report: checkLog(f.text, exp, { labDay: r.labDay }), text: f.text.length < 300000 ? f.text : "", sent: true } }));
          setSendLog({ state: "sent", text: "Your log is handed in. The latest one counts." });
        }
      } else if (r.log) setSendLog({ state: "sent", text: "Your log is handed in. The latest one counts." });
    });
    return () => { on = false; };
  }, [unitId, token, teacher]); // eslint-disable-line

  const open = (i) => { setTab(i); window.scrollTo({ top: 0 }); };

  const onLog = (name, text, sample) => {
    const report = checkLog(text, exp, { labDay });
    labLog("lab_log_checked", unitId, { programsDone: report.programsDone, of: report.programs.length, retries: report.retries, corrections: report.corrections, pasted: report.pasted, user: report.user, date: report.date, warnings: report.warnings.length, sample: !!sample });
    update((x) => ({ ...x, log: { name, at: Date.now(), sample, report, text: text.length < 300000 ? text : "" } }));
    if (!sample) submitLog(text, report);      // real site: the file goes to the teacher's Drive
  };
  // A changed lab day re-checks the stored log.
  const setLabDay = (d) => {
    const next = { ...labDays, [unitId]: d };
    setLabDays(next); store.set(LABDAY_KEY, next);
    if (st.log?.text) update((x) => ({ ...x, log: { ...x.log, report: checkLog(x.log.text, exp, { labDay: d }) } }));
  };
  const onVerdict = (qid, typed, ok) => {
    const next = qid ? { ...verdicts, [qid]: { ...(verdicts[qid] || {}), [answerKey(typed)]: ok } } : {};
    setVerdicts(next); store.set(VERDICTS_KEY, next);
  };

  const doneTab = [false, !!st.test.submittedAt, !!st.log, saved];

  return (
    <div className="fh-lab" style={{ background: T.bg, minHeight: "100vh", fontFamily: FONT, color: T.text, paddingBottom: 60 }}>
      <style>{CSS}</style>
      <div style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(255,255,255,.96)", backdropFilter: "blur(6px)", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px var(--pad) 10px calc(var(--pad) + 44px)" }}>
          <Logo />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 1.4, color: T.bronze }}>LAB › EXPERIMENT {exp.no} · {exp.co}</div>
            <div style={{ fontSize: 17, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{exp.title}</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <Chip color={st.test.submittedAt ? T.green : T.muted}>{st.test.submittedAt ? "✓" : "○"} Test</Chip>
            <Chip color={st.log ? T.green : T.muted}>{st.log ? "✓" : "○"} Log</Chip>
          </div>
        </div>
        <div className="fh-tabs" style={{ display: "flex", gap: 6, overflowX: "auto", padding: "8px var(--pad)", scrollbarWidth: "none" }}>
          {TABS.map((t, i) => {
            const on = i === tab;
            return (
              <button key={t} onClick={() => open(i)}
                style={{ flex: "0 0 auto", padding: "8px 14px", borderRadius: 999, border: `1.5px solid ${on ? T.navy : T.border}`, background: on ? T.navy : T.card,
                  color: on ? "#fff" : T.slate, fontSize: 13, fontWeight: on ? 700 : 500, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>
                {doneTab[i] && <span style={{ color: on ? "#9BE3BC" : T.green, marginRight: 4 }}>✓</span>}
                <span style={{ opacity: 0.6, marginRight: 4 }}>{i + 1}</span>{t}
              </button>
            );
          })}
        </div>
        {DEMO && <div style={{ background: "#FFF3C4", borderTop: "1px solid #E7C64F", color: "#7A5A00", fontSize: 12.5, padding: "4px var(--pad)" }}>
          <strong>DEMO</strong>: no backend; everything stays in this browser. Amber <strong>TO CONFIRM</strong> tags mark facts still to check in your Cloud Shell.
        </div>}
      </div>

      <div style={{ padding: "26px var(--pad) 0" }}>
        {tab === 0 && <RecordSession exp={exp} rules={EXP_RULES[no]} file={file} onNext={() => open(1)} />}
        {tab === 1 && (
          <CommandTest key={st.test.submittedAt ? "marked" + JSON.stringify(st.test.answers) : "new"} exp={exp} questions={questions} note={quiz.note} test={st.test} results={st.test.practice ? practiceResults : testResults} demo={DEMO}
            signedIn={DEMO || live} loading={!quiz.list} teacher={teacher} send={st.test.practice ? sendPractice : sendTest} onRetry={st.test.practice ? () => practise(st.test.practice) : retryTest}
            onSubmit={(answers) => {
              if (!st.test.submittedAt) {
                update((x) => ({ ...x, test: { answers, submittedAt: Date.now() } }));
                submitTest(answers, st.pastes);
              } else practise(answers);
            }}
            onPracticeReset={() => { setSendPractice(null); update((x) => ({ ...x, test: { ...x.test, practice: {}, practiceResults: null } })); }}
            onPasteBlocked={(qid, via) => { labLog("lab_paste_blocked", unitId, { question: qid, via }); update((x) => ({ ...x, pastes: (x.pastes || 0) + 1 })); }}
            onNext={() => open(2)} />
        )}
        {tab === 2 && <LogUpload exp={exp} file={file} log={st.log} samples={SAMPLES[unitId]} demo={DEMO} teacher={teacher} send={sendLog} onRetry={retryLog} labDay={labDay} onLabDay={setLabDay} onLog={onLog} onNext={() => open(3)} />}
        {tab === 3 && (
          <Marks exp={exp} unitId={unitId} teacher={teacher} token={token} questions={questions} test={st.test} results={testResults} verdicts={verdicts} log={st.log} saved={saved} onVerdict={onVerdict}
            onSave={(summary) => { labLog("lab_complete", unitId, { ...summary, pastes: st.pastes || 0 }); flushLab(); onUnitComplete?.({ lab: true, ...summary }); }} />
        )}
      </div>
    </div>
  );
}
