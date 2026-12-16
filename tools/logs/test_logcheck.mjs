// Checks the log checker on the sample logs made in WSL (make_sample_logs.sh).
//   node tools/logs/test_logcheck.mjs          (add -v to print every run)
import fs from "node:fs";
import assert from "node:assert/strict";
import { checkLog, replay, splitTypescript } from "../../src/lab/logcheck.js";
import { LAB_PROGRAMS } from "../../src/lab/programs.js";

const dir = new URL("../../src/lab/samples/", import.meta.url);
const exp1 = LAB_PROGRAMS[0];
const verbose = process.argv.includes("-v");
const read = (f) => fs.readFileSync(new URL(f, dir), "utf8");

function show(name, r) {
  console.log(`\n== ${name}: user ${r.user}@${r.host} ${r.project ? "(" + r.project + ")" : ""} on ${r.date}, ${r.minutes} min`);
  r.programs.forEach((p) => console.log(`   ${p.complete ? "DONE   " : "NOT YET"} ${p.title}  (retries ${p.retries})` +
    p.commands.filter((c) => !c.run).map((c) => `\n           missing: ${c.command}`).join("")));
  console.log(`   retries ${r.retries}, corrections ${r.corrections}, pasted ${r.pasted}, cancelled ${r.cancelled}, extras ${JSON.stringify(r.extras)}`);
  r.warnings.forEach((w) => console.log("   WARN " + w));
  if (verbose) r.runs.forEach((x) => console.log(`     [${x.status}${x.pasted ? ",pasted" : ""}] ${x.line}  ->  ${x.out.join(" / ")}`));
}

// Priya: everything done; PWD, unmae-fixed, $SHEL, expr 72+8 on the way.
let r = checkLog(read("exp01_priya_s.txt"), exp1, { labDay: "2026-12-16" });
show("priya_s", r);
assert.equal(r.user, "priya_s");
assert.equal(r.programsDone, 2);
assert.equal(r.retries, 3);                       // PWD, echo $SHEL, expr 72+8
assert.ok(r.corrections >= 5);                     // backspaces while typing
assert.equal(r.warnings.length, 0);
assert.ok(r.runs.some((x) => x.line === "uname" && x.status === "done"));      // "unmae" fixed by Backspace
assert.ok(r.runs.some((x) => x.line === "whoami" && x.status === "done"));     // completed with Tab

// Arun: Program 1 done, Program 2 missing the two expr lines; one line cancelled with Ctrl+C; clear used.
r = checkLog(read("exp01_arun_k.txt"), exp1, { labDay: "2026-12-16" });
show("arun_k", r);
assert.equal(r.programs[0].complete, true);
assert.equal(r.programs[1].complete, false);
assert.deepEqual(r.programs[1].commands.filter((c) => !c.run).map((c) => c.command), ["echo Welcome to the Linux lab", "expr 72 + 8", "expr 15 \\* 4"]);
assert.equal(r.cancelled, 1);
assert.ok(r.runs.some((x) => x.line === "ehco \"Hello, Linux!\"" && x.status === "retry"));
assert.ok(r.runs.some((x) => x.line === "expr 15 * 4" && x.status === "retry"));   // bare * is a wildcard

// Meena: narrow window (lines wrap), project in the prompt, a mid-line fix, one pasted line, an extra command.
r = checkLog(read("exp01_meena_r.txt"), exp1, { labDay: "2026-12-16" });
show("meena_r", r);
assert.equal(r.project, "bio-lab-2026");
assert.equal(r.programsDone, 2);
assert.ok(r.runs.some((x) => x.line.startsWith('echo "Hello, Linux! This is Meena') && x.line.endsWith('first year"')));
assert.ok(r.runs.some((x) => x.line === "echo $SHELL" && x.status === "done"));     // $SHLL fixed with Left arrow
assert.equal(r.pasted, 1);
assert.deepEqual(r.extras, ["date"]);

// Wrong lab day is reported, not blocked.
r = checkLog(read("exp01_meena_r.txt"), exp1, { labDay: "2026-12-17" });
assert.ok(r.warnings.some((w) => w.includes("not on the lab day")));

// A recording continued with script -a: two parts in one file, read as one session.
const two = read("exp01_arun_k.txt") + read("exp01_arun_k.txt").replace(/^.*\n/, (h) => h).replace(/12:1\d:\d\d/g, "12:40:00");
r = checkLog(two, exp1, { labDay: "2026-12-16" });
assert.equal(r.parts, 2);
assert.equal(r.programs[0].complete, true);
assert.ok(!r.runs.some((x) => x.line === "exit"));
assert.ok(r.minutes >= 29, "minutes " + r.minutes);

// Terminal replay: clear screen keeps earlier lines; a full-screen editor's screen is skipped.
const t = replay("one\r\n\x1b[H\x1b[2J\x1b[3Jtwo\r\n\x1b[?1049hVIM SCREEN\x1b[?1049lthree\r\n", 80, 24).lines.map((l) => l.text).filter(Boolean);
assert.deepEqual(t, ["one", "two", "three"]);
assert.equal(splitTypescript("x").started, null);
assert.ok(checkLog("hello", exp1).warnings.length >= 2);

console.log("\nAll log-checker tests passed.");
