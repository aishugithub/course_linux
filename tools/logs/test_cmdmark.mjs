// Checks the marking logic of the command tests with made-up questions.
//    node tools/logs/test_cmdmark.mjs
// The real questions, and the cases that go with them, are private (see CLAUDE.md): never add one here.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { markAnswer, answerKey } from "../../src/lab/cmdmark.js";
import { DEMO_QUESTIONS, DEMO_UNSURE } from "../../src/lab/demoTest.js";

const q = { id: "t1", ask: "?", accept: ["du -a -h Data", "echo $EDITOR", "tac Data | nl"], wrong: [{ form: "du Data", why: "W" }], related: ["df"], answer: "du -a -h Data" };
const cases = [
  ["du -ah Data", "correct"], ["$ du  -h -a ./Data/", "correct"], ["du -a -h \"Data\"", "correct"], ["echo \"${EDITOR}\"", "correct"], ["tac Data|nl", "correct"],
  ["DU -ah Data", "wrong"], ["du -ah data", "wrong"], ["du-ah Data", "wrong"], ["du Data", "wrong"], ["echo $editor", "wrong"], ["sync", "wrong"],
  ["du -s Data", "review"], ["df", "review"], ["  ", "blank"],
];
for (const [typed, want] of cases) assert.equal(markAnswer(q, typed).status, want, typed);
assert.equal(markAnswer(q, "du Data").why, "W");
const v = { t1: { [answerKey("du -s Data")]: true } };
assert.equal(markAnswer(q, "du  -s  Data/", v).status, "correct");
assert.notEqual(answerKey('echo "A >> b"'), answerKey("echo A >> b"));
for (const d of DEMO_QUESTIONS) {
  for (const f of [...d.accept, d.answer]) assert.equal(markAnswer(d, f).status, "correct", f);
  for (const w of d.wrong) assert.equal(markAnswer(d, w.form).status, "wrong", w.form);
}
assert.equal(markAnswer(DEMO_QUESTIONS[1], DEMO_UNSURE).status, "review");
execFileSync(process.execPath, [fileURLToPath(new URL("../build-cmdmark.mjs", import.meta.url)), "--check"], { stdio: "inherit" });
console.log(`All ${cases.length} marking cases and the example questions passed.`);
