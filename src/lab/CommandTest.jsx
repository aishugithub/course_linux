// ── Tab 2: the command test. Typed from memory, pasting blocked, marked by the server ──
// The server sends a student the question texts only, and after handing in only right / not right
// with a reason line. The key (accept, wrong, answer) arrives for a teacher account and in the demo's examples.
// The first submission is the marked one; after that the student may practise (not marked).
import { useState } from "react";
import { T, MONO, CODE_FONT, tint } from "../kit/theme.js";
import { Kicker, Title, Lead, Code, Chip, DemoNote, Button, SendLine } from "./ui.jsx";
import { TeacherTag } from "../shell/TeacherBanner.jsx";

const PASTE_TYPES = new Set(["insertFromPaste", "insertFromPasteAsQuotation", "insertFromDrop", "insertFromYank"]);
export const RESULT = {
  correct: { label: "✓ Correct", color: T.green },
  wrong: { label: "✗ Not quite", color: T.red },
  review: { label: "⏳ Your teacher will decide", color: T.yellow },
  blank: { label: "– No answer", color: T.muted },
};

// Teacher accounts may paste, and see the answers.
function AnswerBox({ value, onChange, disabled, onBlocked, paste }) {
  const block = (e, via) => { if (paste) return; e.preventDefault(); onBlocked(via); };
  return (
    <div style={{ display: "flex", alignItems: "center", background: T.termBg, borderRadius: 9, padding: "4px 12px", opacity: disabled ? 0.85 : 1 }}>
      <span style={{ color: "#7EE2A8", fontFamily: CODE_FONT, fontSize: 15, marginRight: 8 }}>$</span>
      <input value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => block(e, "paste")} onDrop={(e) => block(e, "drop")}
        onBeforeInput={(e) => { if (PASTE_TYPES.has(e.nativeEvent?.inputType)) block(e, e.nativeEvent.inputType); }}
        autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} aria-label="Your command"
        style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.termText, fontFamily: CODE_FONT, fontSize: 15, padding: "8px 0" }} />
    </div>
  );
}

const Info = ({ children, alert }) => <div data-test-note role={alert ? "alert" : undefined} style={{ background: T.card, border: `1px solid ${alert ? T.red : T.border}`, borderRadius: 10, padding: "12px 16px", margin: "0 0 14px", fontSize: 15, lineHeight: 1.6, color: alert ? T.red : T.slate }}>{children}</div>;

export default function CommandTest({ exp, questions, note, loading, signedIn, test, results, demo, teacher, send, onRetry, onSubmit, onPracticeReset, onPasteBlocked, onNext }) {
  const [answers, setAnswers] = useState(() => test.practice || test.answers || {});
  const [checked, setChecked] = useState(!!test.submittedAt && !test.practice);
  const [pasteMsg, setPasteMsg] = useState(null);
  const marked = !!test.submittedAt;
  const score = Object.values(results || {}).filter((r) => r.status === "correct").length;

  const submit = () => {
    const empty = questions.filter((q) => !(answers[q.id] || "").trim()).length;
    if (empty && !window.confirm(`${empty} question${empty > 1 ? "s are" : " is"} empty. Submit anyway?`)) return;
    setChecked(true);
    onSubmit(answers);
  };
  const practise = () => { setAnswers({}); setChecked(false); onPracticeReset(); window.scrollTo({ top: 0 }); };

  return (
    <div style={{ maxWidth: 860 }}>
      <Kicker>EXPERIMENT {exp.no} · COMMAND TEST</Kicker>
      <Title>Write the command, from memory</Title>
      <Lead>
        {demo ? "Two example questions, to show how the test works." : questions.length ? `${questions.length} questions on today's commands.` : "Questions on today's commands."} Type each one as you would type it in the terminal; nothing is run.
        Pasting is switched off here: these are the commands you need in the semester-end practical exam, so this shows you
        whether you really know them. {marked ? "Your first try is marked; you can go on practising here." : "Your first submission is the one that is marked."}
      </Lead>
      {demo && <DemoNote>These are two made-up examples. <strong>The real tests come after sign-in:</strong> the questions and answers are kept in your own Google project, never on this public site, and Google does the marking. Answers are compared after normalising spaces, option order (<Code>ls -la</Code> = <Code>ls -al</Code> = <Code>ls -l -a</Code>), quotes and <Code>${"{SHELL}"}</Code> = <Code>$SHELL</Code>. An answer it cannot decide goes to you once; your decision then marks everyone who typed it.</DemoNote>}

      <SendLine send={send} onRetry={onRetry} />
      {!signedIn && <Info>Sign in to take the command test.</Info>}
      {signedIn && loading && <Info>Fetching the questions…</Info>}
      {note && <Info alert={teacher}>{note}</Info>}
      {teacher && !demo && questions.length > 0 && <Info>You see the accepted answers because this is a teacher account. Students get only the questions, and after handing in only right or not right with the reason.</Info>}

      {questions.map((q, i) => {
        const r = results && results[q.id];
        const show = checked && r ? RESULT[r.status] : null;
        return (
          <div key={q.id} style={{ background: T.card, border: `1px solid ${show ? tint(show.color, "66") : T.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 8 }}>
              <span style={{ fontFamily: MONO, color: T.bronze, fontWeight: 700 }}>Q{i + 1}</span>
              <span style={{ fontSize: 16, color: T.text, fontWeight: 600 }}>{q.ask}</span>
            </div>
            <AnswerBox value={answers[q.id] || ""} disabled={checked} paste={teacher}
              onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
              onBlocked={(via) => { setPasteMsg(q.id); onPasteBlocked(q.id, via); setTimeout(() => setPasteMsg(null), 2500); }} />
            {pasteMsg === q.id && <div style={{ color: T.red, fontSize: 13, marginTop: 6 }}>Pasting is off here: type the command from memory.</div>}
            {teacher && q.accept && (
              <div data-answers style={{ marginTop: 8, fontSize: 13.5, lineHeight: 1.7, color: T.slate, borderTop: `1px dashed ${T.border}`, paddingTop: 6 }}>
                <TeacherTag /><br />
                Accepted: {q.accept.map((f) => <span key={f}><Code>{f}</Code> </span>)}
                {q.wrong.map((w) => <div key={w.form}>Not accepted: <Code>{w.form}</Code> {w.why}</div>)}
                {(q.related || []).length > 0 && <div>Other uses of {q.related.map((x) => <span key={x}><Code>{x}</Code> </span>)}come to you to decide.</div>}
              </div>
            )}
            {show && (
              <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
                <Chip color={show.color}>{show.label}</Chip>
                {r.why && <span style={{ color: T.slate, marginLeft: 8 }}>{r.why}</span>}
                {q.answer && r.status !== "correct" && r.status !== "review" && <div style={{ color: T.slate, marginTop: 4 }}>Answer: <Code>{q.answer}</Code></div>}
              </div>
            )}
          </div>
        );
      })}

      {!checked && questions.length > 0 && <Button onClick={submit}>{marked ? "Check my practice answers" : "Submit my answers"}</Button>}
      {checked && (
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 4 }}>
          {results && <div style={{ fontWeight: 700, fontSize: 16 }}>{score} / {Object.keys(results).length} correct{test.practice ? " (practice, not marked)" : ""}</div>}
          {questions.length > 0 && <Button kind="ghost" onClick={practise}>Practise again</Button>}
          <Button onClick={onNext}>Continue → Upload today's log</Button>
        </div>
      )}
    </div>
  );
}
