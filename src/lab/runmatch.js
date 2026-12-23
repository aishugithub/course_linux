// ── Which command of the manual does a student's command match? ──
// The student may use their own folder and file names, text and numbers. A name of their own
// stands for ONE name of the manual, all through the log: once `mkdir mylab` is read as
// `mkdir biolab`, mylab means biolab. A name the manual itself uses always means itself.
// assignRuns() gives each manual command (a "slot") the run that did it.

import { splitLine, parseWords, sameSet, sameWord, tidyPath } from "./shellwords.js";

// Commands whose words are files or folders (from word n on: chmod and grep have one other word first).
const PATHS_FROM = { mkdir: 0, rmdir: 0, cd: 0, ls: 0, touch: 0, cat: 0, cp: 0, mv: 0, rm: 0, head: 0, tail: 0, wc: 0, sort: 0, less: 0, more: 0, nano: 0, vi: 0, vim: 0, emacs: 0, source: 0, du: 0, bash: 0, chmod: 1, grep: 1, seqkit: 1 };
export const isFileCommand = (cmd) => cmd in PATHS_FROM;
const ANY_ORDER = new Set(["mkdir", "rmdir", "touch", "ls", "rm"]);          // mkdir a b = mkdir b a
const ONE_BY_ONE = new Set(["mkdir", "rmdir", "touch"]);                       // mkdir a b = mkdir a, then mkdir b
const HARMLESS = { mkdir: "pv", rmdir: "v", cp: "iv", mv: "iv", rm: "iv", conda: "c" };   // options that change nothing here
const MAY_MISS = { wget: "q", conda: "qy", emacs: "nw" };                    // options of the manual that only make it quieter or easier
const SAME_CMD = { vim: "vi", ".": "source" };                                // two names of one command
const PLUS_X = new Set(["u+x", "+x", "a+x"]);                                 // each lets the owner run the file
const REDIRECT = new Set([">", ">>", "<", "2>", "2>>"]);
const NUMBER = /^-?\d+(\.\d+)?$/;
const fixedPart = (s) => s === "" || s === "." || s === ".." || s === "~" || /[*?[$]/.test(s);

// One command with its redirections taken out: { cmd, opts, args, redirs: [{op, to}] }
function readPart(words) {
  const plain = [], redirs = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i].op && REDIRECT.has(words[i].t)) redirs.push({ op: words[i].t, to: words[++i] || { t: "" } });
    else plain.push(words[i]);
  }
  const p = parseWords(plain);
  return p && { ...p, cmd: SAME_CMD[p.cmd] || p.cmd, redirs };
}
export function readLine(line) {
  const { parts, joins } = splitLine(line);
  return { parts: parts.map(readPart), joins };
}

// ── Paths ──
function resolve(path, cwd) {
  const full = /^[~/]/.test(path) ? path : `${cwd}/${path}`;
  const out = [];
  for (const s of full.split("/").slice(full.startsWith("/") ? 1 : 0)) {
    if (s === "..") out.pop(); else if (s !== "." && s !== "") out.push(s);
  }
  return (full.startsWith("/") ? ["/"] : []).concat(out);
}

// env: { own: may names differ?, names: the manual's names, map: own name -> manual name,
//        bans: Set of "own>manual" not to use, eCwd, aCwd, user }. New pairs are added to `found`.
function sameName(e, a, env, found) {
  if (e === a) return true;
  if (!env.own || fixedPart(e) || fixedPart(a) || env.names.has(a) || env.bans.has(`${a}>${e}`)) return false;
  const known = env.map.get(a) ?? found.get(a);
  if (known !== undefined) return known === e;
  found.set(a, e);
  return true;
}
function sameSegs(e, a, env, found) {
  if (e.length !== a.length) return false;
  const mine = new Map(found);
  if (!e.every((s, i) => sameName(s, a[i], env, mine))) return false;
  mine.forEach((v, k) => found.set(k, v));
  return true;
}
function samePath(cmd, e, a, env, found) {
  let et = tidyPath(e.t), at = tidyPath(a.t);
  if (env.user) at = at.replace(new RegExp(`^(/home/${env.user}|\\$HOME)(?=/|$)`), "~");
  if (et.startsWith("/") && et !== at) return false;                              // system files keep their names
  if (sameSegs(et.split("/"), at.split("/"), env, found)) return true;
  if (cmd === "cd" && /\.\./.test(et)) return false;                            // the point of  cd ..  is the two dots
  return sameSegs(resolve(et, env.eCwd), resolve(at, env.aCwd), env, found);      // the same place, from another folder
}

function sameArg(cmd, i, e, a, env, found) {
  if (sameWord(e, a)) return true;
  if (cmd === "chmod" && i === 0) return PLUS_X.has(e.t) && PLUS_X.has(a.t);
  if (cmd !== "chmod" && NUMBER.test(e.t) && NUMBER.test(a.t)) return true;      // numbers may be the student's own
  return cmd in PATHS_FROM && i >= PATHS_FROM[cmd] && !a.op && !NUMBER.test(e.t) && samePath(cmd, e, a, env, found);
}

// grep in the student's own data may look for their own word (not in system files, not in  ls --help | grep reverse).
const ownSearch = (e, args, env) => env.own && e.cmd === "grep" && e.args.length > 1 && !e.args[1].t.startsWith("/") && !args[0].op && args[0].t !== "";

function orders(list) {
  if (list.length < 2 || list.length > 4) return [list];
  return list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [x, ...r]));
}

function samePart(e, a, env, found) {
  if (!e || !a) return false;
  if (e.cmd !== a.cmd && !(e.cmd.startsWith("./") && a.cmd.includes("/") && samePath("", { t: e.cmd }, { t: a.cmd }, env, found))) return false;
  const opts = new Set([...a.opts].filter((o) => e.opts.has(o) || !(HARMLESS[e.cmd] || "").includes(o[0])));
  const wanted = new Set([...e.opts].filter((o) => opts.has(o) || !(MAY_MISS[e.cmd] || "").includes(o)));
  if (!sameSet(wanted, opts)) return false;
  const redirs = a.redirs.length ? e.redirs : e.redirs.filter((r) => !r.to.t.endsWith(".log"));   // > install.log only hides the messages
  if (redirs.length !== a.redirs.length) return false;
  if (!redirs.every((r, i) => r.op === a.redirs[i].op && samePath("", r.to, a.redirs[i].to, env, found))) return false;
  if (e.cmd === "echo") {                                                         // own text is fine; variables must match
    const vars = (w) => w.flatMap((x) => x.t.match(/(?<!\\)\$(\w+|\(.*)/g) || []).sort().join(" ");
    return vars(e.args) === vars(a.args) && (e.args.length === 0 || a.args.length > 0);
  }
  if (e.args.length !== a.args.length) return false;
  for (const args of ANY_ORDER.has(e.cmd) ? orders(a.args) : [a.args]) {
    const mine = new Map(found);
    if (e.args.every((w, i) => sameArg(e.cmd, i, w, args[i], env, mine) || (i === 0 && ownSearch(e, args, env)))) { mine.forEach((v, k) => found.set(k, v)); return true; }
  }
  return false;
}

const NO_ENV = { own: false, names: new Set(), map: new Map(), bans: new Set(), eCwd: "~", aCwd: "~" };

// Same command line, part by part (a | b)? Used directly by the tests; the checker goes through assignRuns.
export function lineMatches(e, a, env = NO_ENV, found = new Map()) {
  return e.joins.join() === a.joins.join() && e.parts.every((p, i) => samePart(p, a.parts[i], env, found));
}

// ── Scripts: bash x.sh, sh x.sh, ./x.sh ──
export function scriptRun(line) {
  const { parts } = readLine(line);
  const p = parts.length === 1 && parts[0];
  if (!p) return null;
  const base = (t) => t.split("/").pop();
  if ((p.cmd === "bash" || p.cmd === "sh") && p.args.length >= 1 && !p.args[0].op) return { how: "bash", file: base(p.args[0].t) };
  if (/^(\.{1,2}|~)?\/.*[^/]$/.test(p.cmd) && !p.cmd.startsWith("/")) return { how: "direct", file: base(p.cmd) };
  return null;
}

const squash = (s) => s.toLowerCase().replace(/\s+/g, " ");
// Is this wording of the script ("BMI = *") on the screen, at the start of a line?
// ("Above the normal range" does not show "Normal range".)
function onScreen(text, out) {
  const re = new RegExp("^[^a-z0-9]*" + squash(text).split("*").map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*"));
  return out.some((l) => re.test(squash(l)));
}
const share = (texts, out) => (texts.length ? texts.filter((t) => onScreen(t, out)).length / texts.length : 1);

// cat and grep that show nothing (an empty file, no line found) have not done their step.
export function showsNothing(run) {
  const { parts } = readLine(run.line);
  const p = parts.length === 1 && parts[0];
  if (!p || p.redirs.some((r) => r.op !== "<") || (p.cmd !== "cat" && p.cmd !== "grep")) return false;
  return !run.out.some((o) => o.trim() && !(p.cmd === "grep" && p.opts.has("c") && o.trim() === "0"));
}

// Did this run print what the manual's run prints? At least half of the wording, and, when the
// manual runs the script several times to reach different branches, the wording of that branch.
function sameOutput(slot, out) {
  if (!out.some((l) => l.trim())) return false;
  return share(slot.expect, out) >= 0.5 && share(slot.branch, out) >= 0.5 && !slot.others.some((t) => onScreen(t, out));
}

// ── The manual's commands of one experiment, as slots ──
export function buildSlots(experiment, prep = [], onTheWay = []) {
  const slots = [];
  const names = new Set();
  const addNames = (parts) => parts.forEach((p) => {
    if (!p) return;
    const paths = p.redirs.map((r) => r.to.t);
    if (p.cmd in PATHS_FROM) paths.push(...p.args.slice(PATHS_FROM[p.cmd]).filter((w) => !NUMBER.test(w.t)).map((w) => w.t));
    paths.filter((t) => !t.startsWith("/")).forEach((t) => t.split("/").forEach((s) => { if (!fixedPart(s)) names.add(s); }));
  });
  experiment.programs.forEach((p, pi) => {
    if (p.kind === "script") {
      names.add(p.file);
      const bothWays = new Set(p.runs.map((c) => scriptRun(c)?.how)).size > 1;
      p.runs.forEach((c, ci) => {
        const inAll = (t) => p.expect.every((x) => x.includes(t));
        const branch = p.expect[ci].filter((t) => !inAll(t));
        const others = [...new Set(p.expect.flat())].filter((t) => !p.expect[ci].includes(t));
        slots.push({ pi, ci, text: c, script: true, file: p.file, how: bothWays ? scriptRun(c).how : null, expect: p.expect[ci], branch, others });
      });
      return;
    }
    let cwd = p.cwd || "~";
    p.commands.forEach((c, ci) => {
      const line = readLine(c);
      addNames(line.parts);
      slots.push({ pi, ci, text: c, line, cwd, onTheWay: onTheWay.includes(c) });
      if (line.parts.length === 1 && line.parts[0]?.cmd === "cd") cwd = resolve(line.parts[0].args[0].t, cwd).join("/").replace(/^\/\//, "/");
    });
  });
  for (const x of prep) {
    const line = readLine(x.command);
    addNames(line.parts);
    slots.push({ pi: x.program, ci: -1, text: x.command, prep: true, line, cwd: experiment.programs[x.program].cwd || "~" });
  }
  return { slots, names };
}

// Pieces of a run that can each match a slot: the whole line, or its commands when joined with && or ;
function pieces(run) {
  const line = readLine(run.line);
  const whole = [{ run, line }];
  if (!line.joins.length || line.joins.some((j) => j !== "&&" && j !== ";")) return whole;
  return line.parts.map((p) => ({ run, line: { parts: [p], joins: [] }, partOf: line.parts.length }));
}

// Of the slots a run fits, take the one that comes next in the order the student is working.
function pick(free, last) {
  return free.find((s) => s.pi === last.pi && s.ci > last.ci) || free.find((s) => s.pi === last.pi) ||
    free.find((s) => s.pi > last.pi) || free[0];
}

// runs: [{ line, out, ok, dir, user }] in the order typed. Returns
//   filled: Map slot -> run,  slotOf: Map run -> first slot it matched,  map: own name -> manual name
export function assignRuns(runs, { slots, names }) {
  const items = runs.filter((r) => r.ok && !r.nothing).flatMap(pieces).map((x) => ({ ...x, script: x.partOf ? null : scriptRun(x.run.line) }));
  const already = runs.filter((r) => !r.ok && r.out.some((o) => /^mkdir: .*File exists|^ERROR: File or directory already exists/.test(o))).flatMap(pieces);

  const attempt = (bans) => {
    const filled = new Map(), slotOf = new Map(), itemSlot = new Map(), map = new Map();
    const fits = (slot, item, own, found) => {
      const env = { own, names, map, bans, eCwd: slot.cwd, aCwd: item.run.dir || "~", user: item.run.user };
      if (slot.script) {
        const s = item.script;
        return !!s && (!slot.how || s.how === slot.how) && sameName(slot.file, s.file, env, found) && sameOutput(slot, item.run.out);
      }
      return lineMatches(slot.line, item.line, env, found);
    };
    const give = (item, slot, found) => {
      found.forEach((v, k) => map.set(k, v));
      if (!filled.has(slot)) filled.set(slot, item.run);
      itemSlot.set(item, slot);
      if (!slotOf.has(item.run)) slotOf.set(item.run, slot);
    };
    // First the runs that use the manual's own names, then those with the student's names.
    for (const own of [false, true]) {
      let last = { pi: 0, ci: -1 };
      for (const item of items) {
        if (!itemSlot.has(item)) {
          const hits = [];
          for (const slot of slots) { const found = new Map(); if (fits(slot, item, own, found)) hits.push({ slot, found }); }
          if (hits.length) {
            const free = hits.filter((h) => !filled.has(h.slot));
            const slot = free.length ? pick(free.map((h) => h.slot), last) : hits[0].slot;
            give(item, slot, hits.find((h) => h.slot === slot).found);
          }
        }
        const s = itemSlot.get(item);
        if (s && !s.prep) last = s;
      }
    }
    // mkdir a b c, done as mkdir a, mkdir b, mkdir c
    for (const slot of slots) {
      const e = slot.line?.parts.length === 1 && slot.line.parts[0];
      if (!e || filled.has(slot) || !ONE_BY_ONE.has(e.cmd) || e.args.length < 2) continue;
      const found = new Map(), used = [];
      const all = e.args.every((w) => items.some((item) => {
        const a = item.line.parts[0];
        const taken = itemSlot.get(item);
        if (used.includes(item) || (taken && taken !== slot) || !a || a.cmd !== e.cmd || a.redirs.length || a.args.length !== 1) return false;
        const env = { own: true, names, map, bans, eCwd: slot.cwd, aCwd: item.run.dir || "~", user: item.run.user };
        if (!samePath(e.cmd, w, a.args[0], env, found)) return false;
        used.push(item);
        return true;
      }));
      if (all) used.forEach((item) => give(item, slot, found));
    }
    // The folder was already there (made in an earlier session): the step counts.
    for (const item of already) {
      for (const slot of slots) {
        const found = new Map();
        if (!slot.script && !filled.has(slot) && fits(slot, item, true, found)) { give(item, slot, found); break; }
      }
    }
    // A cd that only gets the student to the work folder (onTheWay in expRules.js) is not missed when the
    // next command was done on the right files from somewhere else.
    for (const slot of slots) {
      if (!slot.onTheWay || filled.has(slot)) continue;
      const next = slots.find((s) => s.pi === slot.pi && s.ci === slot.ci + 1);
      if (filled.has(next)) filled.set(slot, filled.get(next));
    }
    // source ~/miniforge3/bin/activate lasts until the terminal closes: once is enough for the later
    // programs too, and it is not needed when the prompt already shows (base).
    for (const slot of slots) {
      if (slot.script || filled.has(slot) || slot.line.parts[0]?.cmd !== "source") continue;
      const other = [...filled.keys()].find((s) => s.text === slot.text);
      const run = other ? filled.get(other) : runs.find((r) => r.env);
      if (run) filled.set(slot, run);
    }
    return { filled, slotOf, map };
  };

  // A name tried once and dropped (mkdir test) can take the place of the real one. If commands are
  // still missing, see whether reading one of the student's names differently finds more of them.
  const score = (r) => [...r.filled.keys()].filter((s) => !s.prep).length;
  const total = slots.filter((s) => !s.prep).length;
  let bans = new Set(), best = attempt(bans);
  for (let round = 0; round < 6 && score(best) < total && best.map.size; round++) {
    let better = null;
    for (const [a, e] of best.map) {
      const b = new Set(bans).add(`${a}>${e}`);
      const r = attempt(b);
      if (score(r) > score(better?.r || best)) better = { r, b };
    }
    if (!better) break;
    best = better.r; bans = better.b;
  }
  return best;
}
