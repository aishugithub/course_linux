// ── Marks one typed command against a question: logic only, no questions here ──
// THE QUESTIONS AND ANSWERS OF THE LAB ARE NOT IN THIS REPO, WHICH IS PUBLIC. They are in the
// professor's own Apps Script project (LabAnswers.gs, kept outside the repo) and Google does the
// marking, with this same code: tools/build-cmdmark.mjs turns this file and shellwords.js into CmdMark.gs.
// Run it after every change here. In the browser only the demo's example questions and the
// teacher's own panel use this file.
//
// Answers are compared after normalising (spaces, option order, quotes, ${VAR} = $VAR). A question is
//   { id, ask, accept: [forms that are right], wrong: [{ form, why }], related: [command names that,
//     used in some other way, go to the teacher], answer }
// The teacher's decisions (verdicts) are added to the accepted / wrong answers from then on.

import { parseCommand, parseWords, shellWords, splitLine, sameCommand, tidyPath } from "./shellwords.js";

// A short key for an answer, so the same answer typed differently gets the same verdict.
export function answerKey(text) {
  const { parts, joins } = splitLine(clean(text));
  return parts.map((words, i) => {
    const p = parseWords(words);
    if (!p) return "";
    const args = p.args.map((w) => (w.t === "*" && w.q ? "\\*" : w.q && /[<>|&;*?]/.test(w.t) ? `"${w.t}"` : tidyPath(w.t)));
    return [...(i ? [joins[i - 1]] : []), p.cmd, ...[...p.opts].sort().map((o) => (o.length > 1 ? o : "-" + o)), ...args].join(" ");
  }).join(" ");
}

const clean = (t) => String(t || "").trim().replace(/^\$\s+/, "");   // a copied "$ " prompt is ignored

// status: correct | wrong | review (teacher decides) | blank
export function markAnswer(q, typed, verdicts = {}) {
  const a = clean(typed);
  if (!a) return { status: "blank", why: "No answer." };
  const key = answerKey(a);
  const v = verdicts[q.id] && verdicts[q.id][key];
  if (v === true) return { status: "correct", why: "Accepted by your teacher." };
  if (v === false) return { status: "wrong", why: "Your teacher marked this answer as not right." };
  if (q.accept.some((f) => sameCommand(a, f))) return { status: "correct", why: "" };
  const known = q.wrong.find((w) => sameCommand(a, w.form));
  if (known) return { status: "wrong", why: known.why };
  const lowNames = (t) => t.replace(/^\S+/, (w) => w.toLowerCase()).replace(/\$\{?\w+/g, (w) => w.toLowerCase());
  if (q.accept.some((f) => sameCommand(lowNames(a), lowNames(f))))
    return { status: "wrong", why: "Linux is case-sensitive: commands are lower case, and variable names must match exactly." };
  const lowWords = (t) => t.replace(/(^|\s)(?!-)\S+/g, (w) => w.toLowerCase());   // options keep their case
  if (q.accept.some((f) => sameCommand(lowWords(a), lowWords(f))))
    return { status: "wrong", why: "Linux is case-sensitive, in file and folder names too: type the name exactly as the question gives it." };
  if (q.accept.some((f) => f.replace(/\s+/g, "") === a.replace(/\s+/g, "")))
    return { status: "wrong", why: shellWords(a).length > Math.min(...q.accept.map((f) => shellWords(f).length)) ? "There is an extra space inside a name or a command: Linux reads it as two separate words." : "Put a space between the command, each option and each value." };
  const head = (c) => (/^[A-Za-z_]\w*=/.exec(c) || [c])[0];                             // x=...: store in x
  const name = head((parseCommand(a) || { cmd: "" }).cmd);
  const names = new Set([...q.accept.map((f) => head(parseCommand(f).cmd)), ...(q.related || [])]);
  if (names.has(name)) return { status: "review", why: "Not one of the answers the site knows. Your teacher will decide, once, and it is marked then." };
  return { status: "wrong", why: "" };
}
