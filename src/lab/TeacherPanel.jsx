// ── The teacher's panel on the marks page (teacher accounts only, real site) ──
// 1. Answers the site could not mark, from all students, each listed once. A decision goes
//    to the Sheet (LabVerdicts) and marks everyone who typed the same answer.
// 2. The class: test, log, draft marks. Test marks are worked out from the answers
//    themselves, with the key the server sends to a teacher account; "Check again" opens the stored log and checks it here.
// The server sends this only to a teacher account (LabRecords.gs, handleLabTeacher).
import { useEffect, useState } from "react";
import { T, MONO, tint } from "../kit/theme.js";
import { markAnswer, answerKey } from "./cmdmark.js";
import { checkLog } from "./logcheck.js";
import { DRAFT_MARKS } from "./labStore.js";
import { labTeacher, labVerdict, labLogText } from "./labRecords.js";
import { Kicker, Card, Code, Chip, Button } from "./ui.jsx";
import { Report } from "./LogUpload.jsx";
import { TeacherTag } from "../shell/TeacherBanner.jsx";

const round1 = (x) => Math.round(x * 10) / 10;
const regNo = (p) => String(p.rollNo || "").toLowerCase().split("@")[0];

// The waiting answers: one entry per question and answer key.
export function waitingAnswers(people, questions, verdicts) {
  const out = new Map();
  people.forEach((p) => p.test && questions.forEach((q) => {
    const typed = p.test.answers[q.id];
    if (markAnswer(q, typed, verdicts).status !== "review") return;
    const k = q.id + " " + answerKey(typed);
    if (!out.has(k)) out.set(k, { q, typed, who: [] });
    out.get(k).who.push(p.name || p.rollNo);
  }));
  return [...out.values()];
}

export default function TeacherPanel({ exp, unitId, token }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [cls, setCls] = useState("");
  const [open, setOpen] = useState(null);   // { p, report } | { p, loading } | { p, err }

  const load = () => labTeacher(token, unitId).then((r) => { if (r?.success) { setD(r); setErr(""); } else setErr(r?.message || "Could not read the class."); });
  useEffect(() => { load(); }, [unitId, token]); // eslint-disable-line

  if (!d) return <Card style={{ marginTop: 30 }}>{err ? <><span style={{ color: T.red }}>{err}</span> <Button kind="ghost" onClick={load}>Try again</Button></> : "Loading your class…"}</Card>;

  const questions = d.questions || [];      // with the full key: the server sends it to a teacher account only
  const decide = async (qid, key, typed, ok) => {
    setBusy(qid + key); setErr("");
    const r = await labVerdict(token, { questionId: qid, key, typed, ok });
    if (r?.success) setD((x) => ({ ...x, verdicts: r.verdicts })); else setErr(r?.message || "The decision was not saved.");
    setBusy("");
  };
  const recheck = async (p) => {
    setOpen({ p, loading: true });
    const r = await labLogText(token, unitId, p.log.login);
    setOpen(r?.success ? { p, report: checkLog(r.text, exp, { labDay: p.log.labDay }) } : { p, err: r?.message || "The log could not be opened." });
  };

  const waiting = waitingAnswers(d.people, questions, d.verdicts);
  const decided = Object.entries(d.verdicts).flatMap(([id, m]) => Object.entries(m).map(([key, ok]) => ({ id, key, ok })));
  const people = d.people.filter((p) => !cls || p.cls === cls).sort((a, b) => (!a.cls === !b.cls ? 0 : a.cls ? -1 : 1) || regNo(a).localeCompare(regNo(b), undefined, { numeric: true }));
  const th = { textAlign: "left", padding: "8px 10px", fontSize: 12.5, color: T.slate, background: T.surface, whiteSpace: "nowrap" };
  const td = { padding: "8px 10px", borderTop: `1px solid ${T.border}`, fontSize: 14, whiteSpace: "nowrap", verticalAlign: "top" };

  return (
    <div data-teacher-panel style={{ marginTop: 34 }}>
      <Kicker>YOUR CLASS · EXPERIMENT {exp.no}</Kicker>
      <div style={{ marginBottom: 12 }}><TeacherTag /></div>
      {err && <div role="alert" style={{ color: T.red, marginBottom: 10 }}>{err}</div>}

      {d.testNote && <div role="alert" data-nokey style={{ color: T.red, fontWeight: 600, margin: "0 0 14px", lineHeight: 1.6 }}>{d.testNote} The answers students have handed in are safe and will be marked then.</div>}

      <h3 style={{ margin: "0 0 4px", fontSize: 18 }}>Answers waiting for you{waiting.length ? ` (${waiting.length})` : ""}</h3>
      <div style={{ color: T.slate, fontSize: 14, marginBottom: 10 }}>Decide each one once: your decision marks every student who typed the same answer, however they spaced it.</div>
      {!waiting.length && <div style={{ color: T.muted, fontSize: 14 }}>Nothing waiting.</div>}
      {waiting.map(({ q, typed, who }) => {
        const key = answerKey(typed), wait = busy === q.id + key;
        return (
          <Card key={q.id + key} style={{ marginBottom: 10, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <div style={{ fontSize: 14, color: T.slate }}>{q.ask}</div>
              <div style={{ marginTop: 4 }}><Code>{typed}</Code> <span style={{ color: T.muted, fontSize: 12.5 }}>expected: {q.answer}</span></div>
              <div style={{ marginTop: 4, color: T.muted, fontSize: 12.5 }}>{who.length} student{who.length > 1 ? "s" : ""}: {who.slice(0, 6).join(", ")}{who.length > 6 ? "…" : ""}</div>
            </div>
            <Button kind="green" disabled={wait} onClick={() => decide(q.id, key, typed, true)}>Accept</Button>
            <Button kind="ghost" disabled={wait} onClick={() => decide(q.id, key, typed, false)}>Not right</Button>
          </Card>
        );
      })}
      {decided.length > 0 && (
        <details style={{ fontSize: 13.5, color: T.slate, marginTop: 8 }}>
          <summary style={{ cursor: "pointer" }}>Your decisions so far ({decided.length})</summary>
          {decided.map(({ id, key, ok }) => (
            <div key={id + key} style={{ padding: "4px 0" }}>
              <span style={{ fontFamily: MONO, fontSize: 12 }}>Q{id.split("q")[1]}</span> <Code>{key}</Code> {ok ? "accepted" : "not right"}{" "}
              <button disabled={busy === id + key} onClick={() => decide(id, key, key, null)} style={{ background: "none", border: "none", color: T.blue, cursor: "pointer", textDecoration: "underline", fontFamily: "inherit" }}>take back</button>
            </div>
          ))}
        </details>
      )}

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", margin: "26px 0 8px" }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>Class list</h3>
        <select aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)} style={{ fontFamily: "inherit", fontSize: 14, padding: "5px 8px", borderRadius: 7, border: `1px solid ${T.borderStrong}` }}>
          <option value="">All classes</option>
          {d.classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button kind="ghost" onClick={load} style={{ padding: "5px 12px" }}>Refresh</Button>
        <span style={{ color: T.muted, fontSize: 13 }}>Lab day: {d.days.length ? d.days.map((x) => `${x.cls === "ALL" ? "all classes" : x.cls} ${x.date}`).join(" · ") : "not set"} (set it in the Sheet: Foothold → Admin console → Lab days)</span>
      </div>
      <div style={{ overflowX: "auto", border: `1px solid ${T.border}`, borderRadius: 10, background: T.card }}>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead><tr>{["Student", "Class", `Test (draft /${DRAFT_MARKS.test})`, `Log (draft /${DRAFT_MARKS.log})`, "Effort", "Recorded on", "Cloud Shell user", "Log file"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
          <tbody>
            {people.map((p) => {
              const res = p.test && questions.length ? questions.map((q) => markAnswer(q, p.test.answers[q.id], d.verdicts).status) : null;
              const right = res && res.filter((s) => s === "correct").length, wait = res && res.filter((s) => s === "review").length;
              const l = p.log;
              return (
                <tr key={p.cls + p.rollNo}>
                  <td style={td}><strong>{p.name || p.rollNo}</strong>{p.name && <div style={{ color: T.muted, fontSize: 12.5 }}>{p.rollNo}</div>}</td>
                  <td style={td}>{p.cls || <span style={{ color: T.orange }}>no roster</span>}</td>
                  <td style={td}>{res ? <><strong>{round1((right / questions.length) * DRAFT_MARKS.test)}</strong> <span style={{ color: T.muted }}>({right} of {questions.length}{wait ? `, ${wait} waiting` : ""})</span></> : p.test ? "handed in, not marked" : "–"}</td>
                  <td style={td}>{l && l.programs ? <><strong>{round1((l.programsDone / l.programs) * DRAFT_MARKS.log)}</strong> <span style={{ color: T.muted }}>({l.programsDone} of {l.programs})</span></> : "–"}</td>
                  <td style={td}>{l ? `${l.retries} retries, ${l.corrections} fixes` : "–"}</td>
                  <td style={td}>{l ? <>{l.recordedOn}{l.labDay && l.labDay !== l.recordedOn && <div><Chip color={T.orange}>lab day was {l.labDay}</Chip></div>}</> : "–"}</td>
                  <td style={td}>{l ? <>{l.cloudUser || "?"}{l.nameCheck !== "ok" && <div><Chip color={T.orange}>{l.nameCheck}</Chip></div>}</> : p.cloudUser || "–"}</td>
                  <td style={td}>{l ? <><a href={l.url} target="_blank" rel="noopener noreferrer" style={{ color: T.blue }}>Drive</a>{" · "}<button onClick={() => recheck(p)} style={{ background: "none", border: "none", color: T.blue, cursor: "pointer", textDecoration: "underline", fontFamily: "inherit", fontSize: 14, padding: 0 }}>Check again here</button></> : "–"}</td>
                </tr>
              );
            })}
            {!people.length && <tr><td style={td} colSpan={8}>No students yet. Add a class roster tab in the Sheet.</td></tr>}
          </tbody>
        </table>
      </div>

      {open && (
        <div data-recheck style={{ marginTop: 18, border: `1.5px solid ${tint(T.navy, "44")}`, borderRadius: 12, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
            <strong>{open.p.name || open.p.rollNo}: the log, checked again on this page</strong>
            <Button kind="ghost" onClick={() => setOpen(null)} style={{ padding: "4px 12px" }}>Close</Button>
          </div>
          {open.loading && "Opening the log…"}
          {open.err && <span style={{ color: T.red }}>{open.err}</span>}
          {open.report && open.report.programsDone !== open.p.log.programsDone && (
            <div style={{ color: T.orange, fontWeight: 700, marginBottom: 10 }}>This check finds {open.report.programsDone} programs done; the student's browser reported {open.p.log.programsDone}.</div>
          )}
          {open.report && <Report r={open.report} />}
        </div>
      )}
    </div>
  );
}
