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

// ── Experiment 2: files and folders, own names ──
const exp2 = LAB_PROGRAMS[1];
const line = (r, l) => r.runs.find((x) => x.line === l);
const missing = (r) => r.programs.map((p) => p.commands.filter((c) => !c.run).map((c) => c.command));

r = checkLog(read("exp02_priya_s.txt"), exp2, { labDay: "2026-12-23" });
show("exp02 priya_s", r);
assert.equal(r.programsDone, 4);
assert.equal(r.retries, 2);                                             // cd.. and rmdir protien
assert.equal(r.warnings.length, 0);
assert.equal(line(r, "cat > patients.txt").status, "prep");             // typed the file with cat
assert.deepEqual(r.ownNames, []);                                       // bioalb was a slip, put right

r = checkLog(read("exp02_arun_k.txt"), exp2);
show("exp02 arun_k", r);
assert.deepEqual(r.programs.map((p) => p.complete), [true, false, false, false]);
assert.deepEqual(missing(r)[1], ['echo "ATGCGTACGTTAGC" >> dna/seq1.fasta']);   // typed > twice: the header was lost
assert.equal(missing(r)[2].length, 4);
assert.equal(missing(r)[3].length, 5);
assert.equal(line(r, "cp dna/seq1.fasta").status, "retry");

r = checkLog(read("exp02_meena_r.txt"), exp2);
show("exp02 meena_r", r);
assert.equal(r.programsDone, 4);                                        // her own names, folders made one by one
assert.equal(r.retries, 0);
assert.equal(line(r, "mkdir proteins").status, "done");                 // prompt + command exactly fill the 60 columns
assert.equal(line(r, "cat brca1.fasta").status, "done");                // from inside genes: the same file
assert.ok(r.ownNames.some((n) => n.own === "tp53.fasta" && n.manual === "seq2.fasta"));

// Short made-up sessions for single rules (prompt and output written by hand).
const session = (rows, exp) => checkLog(`Script started on 2026-12-23 10:00:00+05:30 [COLUMNS="100" LINES="30"]\n` +
  rows.map(([dir, cmd, out = ""]) => `t@cloudshell:${dir}$ ${cmd}\r\n${out ? out.replace(/\n/g, "\r\n") + "\r\n" : ""}`).join("") +
  "\nScript done on 2026-12-23 10:30:00+05:30", exp);
const status = (rows, exp = exp2) => session(rows, exp).runs.map((x) => x.status);
assert.deepEqual(status([["~", "mkdir results protein dna"], ["~", "mkdir -p biolab"]]), ["done", "done"]);     // any order; -p is harmless
assert.deepEqual(status([["~", "mkdir biolab && cd biolab"]]), ["done"]);
assert.equal(session([["~", "mkdir biolab && cd biolab"]], exp2).programs[0].commands.filter((c) => c.run).length, 2);
assert.deepEqual(status([["~", "mkdir biolab", "mkdir: cannot create directory 'biolab': File exists"]]), ["done"]);   // from an earlier session
assert.deepEqual(status([["~/biolab", "rmdir dna", "rmdir: failed to remove 'dna': Directory not empty"]]), ["retry"]);
assert.deepEqual(status([["~/biolab", "wc -w patients.txt", "24 patients.txt"]]), ["extra"]);                    // another option: exploring
// A manual name means itself: looking at seq2 is not looking at seq1.
assert.equal(session([["~/biolab", "cat dna/seq2.fasta", ">s"]], exp2).programs[1].commands.find((c) => c.command === "cat dna/seq1.fasta").run, null);
// One own name cannot stand for two of the manual's names.
r = session([["~/w", "echo \">a\" > dna/x.fa"], ["~/w", "echo \">b\" > dna/x.fa"]], exp2);
assert.equal(r.programs[1].commands.filter((c) => c.run).length, 1);
// A name tried once and dropped does not block the real one.
r = session([["~", "mkdir try"], ["~", "mkdir lab"], ["~", "cd lab"], ["~/lab", "mkdir try prot out"], ["~/lab", "cd try"], ["~/lab/try", "cd .."], ["~/lab", "rmdir prot"]], exp2);
assert.deepEqual(missing(r)[0], ["cd ~", "pwd", "ls", "pwd", "ls"]);

// ── Experiment 3: editors, man, paths ──
const [exp3, exp4, exp5] = LAB_PROGRAMS.slice(2, 5);
r = checkLog(read("exp03_priya_s.txt"), exp3, { labDay: "2026-12-23" });
show("exp03 priya_s", r);
assert.equal(r.programsDone, 4);
assert.equal(r.retries, 2);                                             // cat primer.fatsa, whatis mkdri
assert.equal(r.warnings.length, 0);
r = checkLog(read("exp03_arun_k.txt"), exp3);
show("exp03 arun_k", r);
assert.deepEqual(missing(r), [[], ["emacs -nw primer.fasta"], ["whatis grep"], ["echo $HOME", "echo $USER", "echo $PATH"]]);
assert.deepEqual(r.runs.filter((x) => x.line === "cat notes.txt").map((x) => x.status), ["retry", "done"]);   // empty after :q!
assert.equal(line(r, "nano primer.fasta").status, "prep");
r = checkLog(read("exp03_meena_r.txt"), exp3);
show("exp03 meena_r", r);
assert.equal(r.programsDone, 4);
assert.ok(r.ownNames.some((n) => n.own === "diary.txt" && n.manual === "notes.txt"));
assert.deepEqual(status([["~", "man ls", "This system has been minimized by removing packages and content that are\nnot required on a system that users do not log into."]], exp3), ["retry"]);

// ── Experiment 4: permissions, grep, sort ──
r = checkLog(read("exp04_priya_s.txt"), exp4);
show("exp04 priya_s", r);
assert.equal(r.programsDone, 3);
assert.equal(line(r, "cat /etc/shadow").status, "done");                // refused, as the manual shows
assert.deepEqual(r.runs.filter((x) => x.line === "./hello.sh").map((x) => x.status), ["retry", "done"]);
r = checkLog(read("exp04_arun_k.txt"), exp4);
show("exp04 arun_k", r);
assert.deepEqual(missing(r), [["cut -d: -f1 /etc/passwd | head -n 3"], ["chmod 600 patients.txt"], ['grep -c "O+" patients.txt', "sort -k2 -n patients.txt", 'grep "O+" patients.txt | wc -l']]);
assert.equal(line(r, 'grep "0+" patients.txt').status, "retry");        // a zero: finds nothing
r = checkLog(read("exp04_meena_r.txt"), exp4);
show("exp04 meena_r", r);
assert.equal(r.programsDone, 3);
assert.ok(r.ownNames.some((n) => n.own === "greet.sh" && n.manual === "hello.sh"));
const one4 = (cmd, out = "x") => session([["~/biolab", cmd, out]], exp4).programs.flatMap((p) => p.commands).filter((c) => c.run).map((c) => c.command);
assert.deepEqual(one4("sort -nk2 patients.txt"), ["sort -k2 -n patients.txt"]);
assert.deepEqual(one4("sort -k3 -n patients.txt"), []);
assert.deepEqual(one4("chmod o+x hello.sh", ""), []);
assert.deepEqual(one4("bash hello.sh"), []);                            // running it with ./ is the point
assert.deepEqual(one4('grep -c "0+" patients.txt', "0"), []);
assert.deepEqual(one4("sudo cat /etc/shadow"), []);

// ── Experiment 5: conda and SeqKit, really downloaded and installed ──
r = checkLog(read("exp05_priya_s.txt"), exp5);
show("exp05 priya_s", r);
assert.equal(r.programsDone, 3);
assert.equal(r.retries, 2);                                             // wegt, conda before source
r = checkLog(read("exp05_arun_k.txt"), exp5);
show("exp05 arun_k", r);
assert.deepEqual(missing(r), [[], ["conda config --add channels conda-forge"], ["cd ~/biolab", "seqkit stats dna/*.fasta", "seqkit fx2tab -n -l -g dna/*.fasta", "du -sh ~/miniforge3"]]);
assert.ok(r.corrections < 20, "progress display counted as typing fixes: " + r.corrections);
r = checkLog(read("exp05_meena_r.txt"), exp5);
show("exp05 meena_r", r);
assert.equal(r.programsDone, 3);                                        // conda switched on once, own folder names
assert.ok(r.corrections < 20, "progress display counted as typing fixes: " + r.corrections);
assert.equal(r.project, "bio-lab-2026");
assert.deepEqual(status([["~", "bash Miniforge3-Linux-x86_64.sh -b -p ~/miniforge3 > install.log", "ERROR: File or directory already exists: '/home/t/miniforge3'"]], exp5), ["done"]);
assert.deepEqual(status([["~", "conda install -y -q seqkit", "PackagesNotFoundError: The following packages are not available from current channels:"]], exp5), ["retry"]);

// ── Script programs: test recordings (a changed wording, both branches of an if) ──
const fixture = (f) => fs.readFileSync(new URL("./fixtures/" + f, import.meta.url), "utf8");
r = checkLog(fixture("exp06t_priya_s.txt"), LAB_PROGRAMS[5]);
show("exp06 priya_s", r);
assert.deepEqual(r.programs.map((p) => p.complete), [true, true, false, false]);
assert.deepEqual(r.runs.filter((x) => x.line === "bash first.sh").map((x) => x.status), ["retry", "done"]);   // missing quote, then right
assert.deepEqual(r.runs.filter((x) => x.line === "./first.sh").map((x) => x.status), ["retry", "done"]);      // before and after chmod
assert.equal(line(r, "nano first.sh").status, "prep");
assert.equal(line(r, "bash wild.sh").status, "differs");                // ran, but not the manual's output
assert.equal(r.programs[3].differs, true);
r = checkLog(fixture("exp07t_arun_k.txt"), LAB_PROGRAMS[6]);
show("exp07 arun_k", r);
assert.equal(r.programs[0].complete, true);                             // both branches of the if reached
assert.deepEqual(r.runs.filter((x) => x.line === "bash pulse.sh").map((x) => x.status), ["retry", "done", "done"]);
assert.deepEqual(r.programs[1].commands.map((c) => !!c.run), [false, true]);   // "Above the normal range" twice, never "Normal range"

// ── Experiments 6 to 10: the page's sample logs, recorded in a real bash ──
const lab = (no, who) => { const f = `exp${String(no).padStart(2, "0")}_${who}`; const x = checkLog(read(f + ".txt"), LAB_PROGRAMS[no - 1], { labDay: "2026-12-24" }); show(f, x); assert.equal(x.user, who); assert.equal(x.warnings.length, 0); return x; };
const runsOf = (x, l) => x.runs.filter((y) => y.line === l).map((y) => y.status);
const done = (x) => x.programs.map((p) => p.complete);
// Priya finishes everything after a few slips; Meena uses her own file names, in a narrow window, without a retry.
for (const [no, retries] of [[6, 3], [7, 1], [8, 1], [9, 1], [10, 1]]) {
  const p = lab(no, "priya_s"), m = lab(no, "meena_r");
  assert.equal(p.programsDone, p.programs.length);
  assert.equal(p.retries, retries);
  assert.deepEqual(p.ownNames, []);
  assert.equal(m.programsDone, m.programs.length);
  assert.equal(m.retries, 0);
  assert.equal(m.ownNames.length, m.programs.length);
  assert.equal(m.project, "bio-lab-2026");
}
// Arun leaves some programs unfinished.
r = lab(6, "arun_k");
assert.deepEqual(done(r), [false, true, false, false]);
assert.deepEqual(missing(r)[0], ["./hello.sh"]);                        // no chmod, so permission denied
assert.deepEqual(runsOf(r, "bash arith.sh"), ["retry"]);
r = lab(7, "arun_k");
assert.deepEqual(done(r), [true, false, false, false]);
assert.deepEqual(runsOf(r, "bash pulse.sh"), ["retry", "done", "done"]);
assert.deepEqual(missing(r).map((x) => x.length), [0, 1, 1, 4]);        // one answer of the BMI and of the pressure script not reached
r = lab(8, "arun_k");
assert.deepEqual(done(r), [true, true, false]);
assert.deepEqual(runsOf(r, "bash growth.sh"), ["retry", "done"]);
r = lab(9, "arun_k");
assert.deepEqual(done(r), [true, true, false, false]);
assert.deepEqual(runsOf(r, "bash patient.sh"), ["retry", "done"]);
r = lab(10, "arun_k");
assert.deepEqual(done(r), [true, true, true, false, false]);
assert.deepEqual(runsOf(r, "bash readpat.sh"), ["retry", "done"]);
assert.ok(runsOf(checkLog(read("exp08_meena_r.txt"), LAB_PROGRAMS[7]), "bash amino.sh").includes("differs"));   // same script, a result the manual does not have

// Every script program passes on the manual's own tested wording, and every command program on its own commands.
for (const e of LAB_PROGRAMS) {
  const rows = e.programs.flatMap((p) => p.kind === "script"
    ? p.runs.map((c, i) => ["~/biolab", c, p.expect[i].map((t) => t.replace(/\*/g, "7")).join("\n")])
    : p.commands.map((c) => ["~/biolab", c, c === "cat /etc/shadow" ? "cat: /etc/shadow: Permission denied" : /^(cat|grep) /.test(c) ? "a line" : ""]));
  const rep = session(rows, e);
  assert.equal(rep.programsDone, e.programs.length, `Experiment ${e.no}: ${JSON.stringify(missing(rep))}`);
}

// Terminal replay: clear screen keeps earlier lines; a full-screen editor's screen is skipped.
const t = replay("one\r\n\x1b[H\x1b[2J\x1b[3Jtwo\r\n\x1b[?1049hVIM SCREEN\x1b[?1049lthree\r\n", 80, 24).lines.map((l) => l.text).filter(Boolean);
assert.deepEqual(t, ["one", "two", "three"]);
assert.equal(splitTypescript("x").started, null);
assert.ok(checkLog("hello", exp1).warnings.length >= 2);

console.log("\nAll log-checker tests passed.");
