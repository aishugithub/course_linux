// ── Tab 2: the command test. Typed from memory, pasting blocked, marked at once ──
// The first submission is the marked one; after that the student may practise (not marked).
import { useState } from "react";
import { T, MONO, CODE_FONT, tint } from "../kit/theme.js";
import { Kicker, Title, Lead, Code, Chip, DemoNote, Button } from "./ui.jsx";
import { markAnswer } from "./cmdtest.js";

const PASTE_TYPES = new Set(["insertFromPaste", "insertFromPasteAsQuotation", "insertFromDrop", "insertFromYank"]);
export const RESULT = {
  correct: { label: "✓ Correct", color: T.green },
  wrong: { label: "✗ Not quite", color: T.red },
  review: { label: "⏳ Your teacher will decide", color: T.yellow },
  blank: { label: "– No answer", color: T.muted },
};

function AnswerBox({ value, onChange, disabled, onBlocked }) {
  const block = (e, via) => { e.preventDefault(); onBlocked(via); };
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

export default function CommandTest({ exp, questions, test, verdicts, demo, onSubmit, onPracticeReset, onPasteBlocked, onNext }) {
  const [answers, setAnswers] = useState(() => test.practice || test.answers || {});
  const [checked, setChecked] = useState(!!test.submittedAt && !test.practice);
  const [pasteMsg, setPasteMsg] = useState(null);
  const marked = !!test.submittedAt;
  const results = questions.map((q) => markAnswer(q, answers[q.id], verdicts));
  const score = results.filter((r) => r.status === "correct").length;

  const submit = () => {
    const empty = questions.filter((q) => !(answers[q.id] || "").trim()).length;
    if (empty && !window.confirm(`${empty} question${empty > 1 ? "s are" : " is"} empty. Submit anyway?`)) return;
    setChecked(true);
    onSubmit(answers, results);
  };
  const practise = () => { setAnswers({}); setChecked(false); onPracticeReset(); window.scrollTo({ top: 0 }); };

  return (
    <div style={{ maxWidth: 860 }}>
      <Kicker>EXPERIMENT {exp.no} · COMMAND TEST</Kicker>
      <Title>Write the command, from memory</Title>
      <Lead>
        {questions.length} questions on today's commands. Type each one as you would type it in the terminal; nothing is run.
        Pasting is switched off here: these are the commands you need in the semester-end practical exam, so this shows you
        whether you really know them. {marked ? "Your first try is marked; you can practise again as often as you like." : "Your first submission is the one that is marked."}
      </Lead>
      {demo && <DemoNote>All {questions.length} questions, the accepted answers and the feedback lines were drafted by Claude for your review (<Code>src/lab/cmdtest.js</Code>). Answers are compared after normalising spaces, option order (<Code>ls -la</Code> = <Code>ls -al</Code> = <Code>ls -l -a</Code>), quotes and <Code>${"{SHELL}"}</Code> = <Code>$SHELL</Code>. An answer it cannot decide goes to you once; your decision then marks everyone who typed it.</DemoNote>}

      {questions.map((q, i) => {
        const r = results[i];
        const show = checked ? RESULT[r.status] : null;
        return (
          <div key={q.id} style={{ background: T.card, border: `1px solid ${show ? tint(show.color, "66") : T.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 8 }}>
              <span style={{ fontFamily: MONO, color: T.bronze, fontWeight: 700 }}>Q{i + 1}</span>
              <span style={{ fontSize: 16, color: T.text, fontWeight: 600 }}>{q.ask}</span>
            </div>
            <AnswerBox value={answers[q.id] || ""} disabled={checked}
              onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
              onBlocked={(via) => { setPasteMsg(q.id); onPasteBlocked(q.id, via); setTimeout(() => setPasteMsg(null), 2500); }} />
            {pasteMsg === q.id && <div style={{ color: T.red, fontSize: 13, marginTop: 6 }}>Pasting is off here: type the command from memory.</div>}
            {show && (
              <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
                <Chip color={show.color}>{show.label}</Chip>
                {r.why && <span style={{ color: T.slate, marginLeft: 8 }}>{r.why}</span>}
                {r.status !== "correct" && r.status !== "review" && <div style={{ color: T.slate, marginTop: 4 }}>Answer: <Code>{q.answer}</Code></div>}
              </div>
            )}
          </div>
        );
      })}

      {!checked && <Button onClick={submit}>{marked ? "Check my practice answers" : "Submit my answers"}</Button>}
      {checked && (
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 4 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{score} / {questions.length} correct{test.practice ? " (practice, not marked)" : ""}</div>
          <Button kind="ghost" onClick={practise}>Practise again</Button>
          <Button onClick={onNext}>Continue → Upload today's log</Button>
        </div>
      )}
    </div>
  );
}
