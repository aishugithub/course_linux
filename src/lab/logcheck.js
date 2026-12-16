// ── Session log checker: runs in the student's browser, nothing is sent anywhere to mark it ──
// Input: the file `script ~/records/expNN.txt` wrote. It holds the raw bytes the terminal
// showed: every key echo, Backspace as \b + ESC[K, line wraps, colours, window titles,
// history redraws. replay() plays them on a small terminal model to get back the lines as
// they finally stood on screen; checkLog() then finds each prompt + command + its output
// and works out which programs of the experiment were run successfully.
// Typos and retries are effort: they are counted and shown, never taken off.

import { parseCommand, sameSet, sameWord, editDistance } from "./shellwords.js";

// ── Header and footer lines that `script` (util-linux) writes ──
// A recording continued with `script -a` (after Cloud Shell disconnects) has one
// "Script started on" / "Script done on" pair per part: all are taken out of the body.
export function splitTypescript(raw) {
  const text = String(raw || "").replace(/^\uFEFF/, "");
  const heads = [...text.matchAll(/^Script started on (\S+ \S+)(?: \[([^\]]*)\])?.*$/gm)];
  const foots = [...text.matchAll(/^Script done on (\S+ \S+)(?: \[([^\]]*)\])?.*$/gm)];
  const attrs = (s) => Object.fromEntries([...(s || "").matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const h = heads.length ? attrs(heads[0][2]) : {};
  const last = foots[foots.length - 1];
  return {
    started: heads.length ? heads[0][1] : null,
    done: last ? last[1] : null,
    parts: heads.length,
    exitCode: last ? attrs(last[2]).COMMAND_EXIT_CODE : undefined,
    cols: +h.COLUMNS || 80,
    rows: +h.LINES || 24,
    body: text.replace(/^Script (started|done) on .*$\n?/gm, ""),
  };
}

// ── A small terminal: enough of xterm for bash/readline output ──
// Keeps every line ever shown (clear-screen keeps the old lines above), remembers which
// rows were soft-wrapped so long commands join back up, and marks rows where reverse
// video was drawn (bash shows pasted text that way).
export function replay(body, cols = 80, height = 24) {
  const rows = [];
  let top = 0, y = 0, x = 0, wrapPending = false, rev = false, alt = null, saved = null, corrections = 0;
  const row = (i) => { while (rows.length <= i) rows.push({ c: [], wrapped: false, rev: false }); return rows[i]; };
  row(0);
  const lineFeed = () => { y++; row(y); if (y >= top + height) top = y - height + 1; };
  const put = (ch) => {
    if (alt) return;
    if (wrapPending) { row(y).wrapped = true; lineFeed(); x = 0; wrapPending = false; }
    const r = row(y);
    while (r.c.length < x) r.c.push(" ");
    r.c[x] = ch;
    if (rev) r.rev = true;
    if (x >= cols - 1) wrapPending = true; else x++;
  };
  const s = body;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const code = ch.charCodeAt(0);
    if (ch === "\x1b") {
      const n = s[i + 1];
      if (n === "[") {
        const m = /^\[([?>!]?)([\d;]*)([ -\/]*)([@-~])/.exec(s.slice(i + 1, i + 40));
        if (!m) { i++; continue; }
        i += m[0].length;
        const priv = m[1], ps = m[2].split(";").map((v) => (v === "" ? NaN : +v)), f = m[4];
        const p1 = Number.isNaN(ps[0]) ? 1 : ps[0] || 1;
        const r = row(y);
        if (priv === "?") {
          if (/^(1049|1047|47)$/.test(m[2])) {
            if (f === "h" && !alt) alt = { top, y, x };            // full-screen program (vim, nano, less): skip it
            else if (f === "l" && alt) { ({ top, y, x } = alt); alt = null; }
          }
          continue;
        }
        if (alt) continue;
        wrapPending = f === "m" ? wrapPending : false;
        switch (f) {
          case "A": y = Math.max(top, y - p1); break;
          case "B": y += p1; row(y); break;
          case "C": x = Math.min(cols - 1, x + p1); break;
          case "D": x = Math.max(0, x - p1); corrections++; break;
          case "G": x = Math.min(cols - 1, p1 - 1); break;
          case "d": y = top + p1 - 1; row(y); break;
          case "H": case "f": y = top + (Number.isNaN(ps[0]) ? 1 : ps[0] || 1) - 1; x = (Number.isNaN(ps[1]) ? 1 : ps[1] || 1) - 1; row(y); break;
          case "K": {
            const mode = Number.isNaN(ps[0]) ? 0 : ps[0];
            if (mode === 0) r.c.length = Math.min(r.c.length, x);
            else if (mode === 1) for (let k = 0; k <= x && k < r.c.length; k++) r.c[k] = " ";
            else r.c = [];
            break;
          }
          case "J": {
            const mode = Number.isNaN(ps[0]) ? 0 : ps[0];
            if (mode === 0) { r.c.length = Math.min(r.c.length, x); rows.length = y + 1; r.wrapped = false; }
            else if (mode >= 2) { rows.length = Math.max(rows.length, y + 1); top = rows.length; y = top; row(y); }  // old screen stays above
            break;
          }
          case "@": r.c.splice(x, 0, ...Array(p1).fill(" ")); r.c.length = Math.min(r.c.length, cols); break;
          case "P": r.c.splice(x, p1); break;
          case "X": for (let k = x; k < x + p1 && k < r.c.length; k++) r.c[k] = " "; break;
          case "m": ps.forEach((v) => { if (v === 7) rev = true; else if (v === 27 || v === 0 || Number.isNaN(v)) rev = false; }); break;
          default: break;                                             // colours, modes, scroll regions: no effect on text
        }
        continue;
      }
      if (n === "]") {                                                // OSC (window title): up to BEL or ESC \
        let j = i + 2;
        while (j < s.length && s[j] !== "\x07" && !(s[j] === "\x1b" && s[j + 1] === "\\")) j++;
        i = s[j] === "\x07" ? j : j + 1;
        continue;
      }
      if (n === "(" || n === ")") { i += 2; continue; }
      if (n === "7") { saved = { x, y: y - top }; i++; continue; }
      if (n === "8") { if (saved) { x = saved.x; y = top + saved.y; row(y); } i++; continue; }
      if (n === "M") { y = Math.max(top, y - 1); i++; continue; }
      i++;
      continue;
    }
    if (alt && ch !== "\x1b") continue;
    if (ch === "\r") { x = 0; wrapPending = false; continue; }
    if (ch === "\n") { lineFeed(); wrapPending = false; continue; }
    if (ch === "\b") { if (wrapPending) wrapPending = false; else if (x > 0) x--; corrections++; continue; }
    if (ch === "\t") { x = Math.min(cols - 1, (Math.floor(x / 8) + 1) * 8); continue; }
    if (code < 32 || code === 127) continue;                          // BEL and other controls
    put(ch);
  }
  // Join soft-wrapped rows back into whole lines.
  const lines = [];
  let cur = null;
  for (const r of rows) {
    const t = r.c.join("");
    if (!cur) cur = { text: "", rev: false };
    cur.text += r.wrapped ? t.padEnd(cols, " ") : t.replace(/\s+$/, "");
    cur.rev = cur.rev || r.rev;
    if (!r.wrapped) { lines.push(cur); cur = null; }
  }
  if (cur) lines.push(cur);
  return { lines, corrections };
}

// user@host:dir (project)$ command
const PROMPT = /^([a-z_][a-z0-9_.-]*)@([A-Za-z0-9.-]+):(.*?)( \([^)]*\))?\$ ?(.*)$/;

export function findCommands(lines) {
  const out = [];
  let cur = null;
  for (const l of lines) {
    const m = PROMPT.exec(l.text);
    if (m) {
      cur = { user: m[1], host: m[2], dir: m[3], project: (m[4] || "").trim().replace(/^\(|\)$/g, ""), line: m[5].trim(), out: [], pasted: l.rev };
      cur.cancelled = cur.line.includes("^C");
      if (cur.cancelled) cur.line = cur.line.replace(/\^C.*$/, "").trim();
      out.push(cur);
    } else if (cur) cur.out.push(l.text);
  }
  return out;
}

const ERROR = /command not found|Command '.*' not found|No such file or directory|invalid option|unrecognized option|syntax error|missing operand|Permission denied|cannot access|non-integer argument|Not a directory|Usage:|usage:|Try '.+ --help'/;

// Does a run match a command of the manual? Options in any order; numbers and the text that
// echo prints may be the student's own; operators, variables and everything else must match.
export function runMatches(expected, actualLine) {
  const e = parseCommand(expected), a = parseCommand(actualLine);
  if (!e || !a || e.cmd !== a.cmd || !sameSet(e.opts, a.opts)) return false;
  if (e.cmd === "echo") {
    const vars = (w) => w.filter((x) => x.t.includes("$")).map((x) => x.t).sort().join(" ");
    if (vars(e.args) !== vars(a.args)) return false;
    return e.args.length === 0 || a.args.length > 0;
  }
  if (e.args.length !== a.args.length) return false;
  return e.args.every((w, i) => (/^-?\d+(\.\d+)?$/.test(w.t) && /^-?\d+(\.\d+)?$/.test(a.args[i].t)) || sameWord(w, a.args[i]));
}

const ownWords = (p) => p.commands.map((c) => parseCommand(c)?.cmd).filter(Boolean);

// The report for one experiment's log.
//   experiment: one entry of LAB_PROGRAMS (programs.js);  opts.labDay: "YYYY-MM-DD" or ""
export function checkLog(raw, experiment, opts = {}) {
  const ts = splitTypescript(raw);
  const warnings = [];
  if (!ts.started) warnings.push("This file does not start with “Script started on …”. Is it the file that script made?");
  if (!ts.done) warnings.push("The log was not closed with exit, so the last part may be missing. Next time, type exit before you download.");
  const { lines, corrections } = replay(ts.body, ts.cols, ts.rows);
  const all = findCommands(lines);
  const runs = all.filter((r) => r.line && !r.cancelled && r.line !== "exit");   // exit ends a recording
  if (!all.length) warnings.push("No command prompts were found in this file.");

  // Who and when
  const users = [...new Set(all.map((r) => r.user))];
  const hosts = [...new Set(all.map((r) => r.host))];
  if (users.length > 1) warnings.push(`More than one user name appears in the prompts: ${users.join(", ")}.`);
  if (hosts.length && !hosts.includes("cloudshell")) warnings.push(`The prompt shows the computer “${hosts.join(", ")}”, not cloudshell. Was this made in Cloud Shell?`);
  const who = runs.find((r) => r.line === "whoami");
  if (who && users[0] && who.out[0] && who.out[0].trim() !== users[0]) warnings.push(`whoami printed “${who.out[0].trim()}” but the prompt says ${users[0]}.`);
  const date = ts.started ? ts.started.slice(0, 10) : "";
  if (opts.labDay && date && date !== opts.labDay) warnings.push(`This log was recorded on ${date}, not on the lab day (${opts.labDay}).`);

  // Each run: matched to a manual command, or a retry close to one, or an extra command.
  const allExpected = experiment.programs.flatMap((p, pi) => p.commands.map((c, ci) => ({ pi, ci, c, cmd: parseCommand(c).cmd })));
  const done = experiment.programs.map((p) => p.commands.map(() => null));
  const marked = runs.map((r) => {
    const ok = !r.out.some((o) => ERROR.test(o));
    const hits = allExpected.filter((x) => runMatches(x.c, r.line));
    if (ok && hits.length) {
      const free = hits.find((x) => !done[x.pi][x.ci]) || hits[0];
      if (!done[free.pi][free.ci]) done[free.pi][free.ci] = r;
      return { ...r, ok, status: "done", program: free.pi };
    }
    const name = parseCommand(r.line)?.cmd || "";
    const near = allExpected.find((x) => x.cmd === name) ||
      allExpected.find((x) => name.toLowerCase() === x.cmd.toLowerCase() || (name.length > 2 && editDistance(name, x.cmd) <= 2));
    if (near) return { ...r, ok, status: "retry", program: near.pi, why: !ok ? "error" : "not the manual's command" };
    return { ...r, ok, status: "extra" };
  });

  const programs = experiment.programs.map((p, pi) => {
    const runsHere = marked.filter((r) => r.program === pi);
    return {
      title: p.title,
      commands: p.commands.map((c, ci) => ({ command: c, run: done[pi][ci] })),
      complete: done[pi].every(Boolean),
      retries: runsHere.filter((r) => r.status === "retry").length,
    };
  });

  return {
    user: users[0] || "",
    host: hosts[0] || "",
    project: all.find((r) => r.project)?.project || "",
    started: ts.started,
    finished: ts.done,
    date,
    parts: ts.parts,
    minutes: ts.started && ts.done ? Math.max(0, Math.round((Date.parse(ts.done.replace(" ", "T")) - Date.parse(ts.started.replace(" ", "T"))) / 60000)) : null,
    programs,
    programsDone: programs.filter((p) => p.complete).length,
    runs: marked,
    cancelled: all.filter((r) => r.cancelled).length,
    pasted: runs.filter((r) => r.pasted).length,
    corrections,
    retries: marked.filter((r) => r.status === "retry").length,
    extras: marked.filter((r) => r.status === "extra").map((r) => r.line),
    warnings,
    ownCommands: [...new Set(experiment.programs.flatMap(ownWords))],
  };
}
