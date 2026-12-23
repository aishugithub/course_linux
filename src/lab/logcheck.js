// ── Session log checker: runs in the student's browser, nothing is sent anywhere to mark it ──
// Input: the file `script ~/records/expNN.txt` wrote. It holds the raw bytes the terminal
// showed: every key echo, Backspace as \b + ESC[K, line wraps, colours, window titles,
// history redraws. replay() plays them on a small terminal model to get back the lines as
// they finally stood on screen; checkLog() then finds each prompt + command + its output
// and works out which programs of the experiment were run successfully.
// Typos and retries are effort: they are counted and shown, never taken off.

import { parseCommand, editDistance, sameCommand } from "./shellwords.js";
import { buildSlots, assignRuns, isFileCommand, scriptRun, readLine, showsNothing } from "./runmatch.js";
import { EXP_RULES } from "./expRules.js";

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
  // Backspaces and arrows count as typing fixes on a command line only, not in a program's progress display.
  const fix = () => {
    let i = y;
    while (i > 0 && rows[i - 1].wrapped) i--;
    if (PROMPT.test(rows.slice(i, y + 1).map((r) => r.c.join("")).join(""))) corrections++;
  };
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
          case "D": x = Math.max(0, x - p1); fix(); break;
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
    if (ch === "\n") { row(y).wrapped = false; lineFeed(); wrapPending = false; continue; }   // Enter ends the row, even one that is exactly full
    if (ch === "\b") { if (wrapPending) wrapPending = false; else if (x > 0) x--; fix(); continue; }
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

// user@host:dir (project)$ command      conda puts (base) in front
const PROMPT = /^(?:\((\S+)\) )?([a-z_][a-z0-9_.-]*)@([A-Za-z0-9.-]+):(.*?)( \([^)]*\))?\$ ?(.*)$/;

export function findCommands(lines) {
  const out = [];
  let cur = null;
  for (const l of lines) {
    const m = PROMPT.exec(l.text);
    if (m) {
      cur = { env: m[1] || "", user: m[2], host: m[3], dir: m[4], project: (m[5] || "").trim().replace(/^\(|\)$/g, ""), line: m[6].trim(), out: [], pasted: l.rev };
      cur.cancelled = cur.line.includes("^C");
      if (cur.cancelled) cur.line = cur.line.replace(/\^C.*$/, "").trim();
      out.push(cur);
    } else if (cur) cur.out.push(l.text);
  }
  return out;
}

const ERROR = /command not found|Command '.*' not found|No such file or directory|invalid option|unrecognized option|syntax error|missing operand|Permission denied|cannot access|non-integer argument|Not a directory|Usage:|usage:|Try '.+ --help'|unexpected EOF|ambiguous redirect|nothing appropriate|No manual entry|system has been minimized|unable to resolve host|ERROR \d{3}:|^ERROR\b|^\w*Error: |^\[ERRO\]/;
const SCRIPT_ERROR = /^\S+: line \d+: /;                       // bmi.sh: line 7: [: too many arguments

// Did the command fail? Known messages, or a line that starts with the command's own name
// ("rmdir: failed to remove ..."), except when it only reports or asks (mkdir -v, rm -i).
export function failed(line, out) {
  const names = readLine(line).parts.map((p) => p?.cmd).filter((c) => c && c !== "echo" && c !== "printf");
  return out.some((o) => ERROR.test(o) || SCRIPT_ERROR.test(o) || /^\^C$|[^ ]\^C$/.test(o.trim()) ||
    names.some((n) => o.startsWith(n + ": ") && !/: (created|removed|renamed) |\?\s*\w*$/.test(o)));
}

const EDITORS = new Set(["nano", "vi", "vim", "emacs"]);
const LOOKING = new Set(["pwd", "clear", "history", "man", "date", "whatis"]);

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

  // Each run: matched to a manual command, a step that prepares files, a retry on the way, or an extra.
  const plan = buildSlots(experiment, EXP_RULES[experiment.no]?.prep, EXP_RULES[experiment.no]?.onTheWay);
  const refused = EXP_RULES[experiment.no]?.refused || [];              // the manual shows that these are not allowed
  runs.forEach((r) => {
    r.ok = !failed(r.line, r.out) || (refused.some((c) => sameCommand(c, r.line)) && r.out.some((o) => /Permission denied/.test(o)));
    r.nothing = r.ok && showsNothing(r);
  });
  const { filled, slotOf, map } = assignRuns(runs, plan);
  const wanted = plan.slots.filter((s) => !s.prep).map((s) => ({ pi: s.pi, cmd: s.script || scriptRun(s.text) ? "bash" : parseCommand(s.text).cmd }));
  let last = 0;
  const marked = runs.map((r) => {
    const slot = slotOf.get(r);
    if (slot) {
      if (!slot.prep) last = slot.pi;
      return { ...r, status: slot.prep ? "prep" : "done", program: slot.pi };
    }
    const name = parseCommand(r.line)?.cmd || "";
    const script = scriptRun(r.line);
    if (script && r.ok) {                                              // ran, but printed something else than the manual's script
      const own = plan.slots.find((s) => s.script && s.file === (map.get(script.file) || script.file));
      return own ? { ...r, status: "differs", program: own.pi } : { ...r, status: "extra" };
    }
    if (r.ok && (EDITORS.has(name) || /^cat\s*>/.test(r.line))) return { ...r, status: "prep" };
    if (r.ok && !r.nothing && (isFileCommand(name) || LOOKING.has(name))) return { ...r, status: "extra" };
    const close = (test) => { const c = wanted.filter(test); return c.find((x) => x.pi === last) || c.find((x) => x.pi > last) || c[0]; };
    const near = close((x) => x.cmd === (script ? "bash" : name)) ||
      close((x) => name.toLowerCase() === x.cmd.toLowerCase() || (name.length > 2 && editDistance(name, x.cmd) <= 2));
    if (near) return { ...r, status: "retry", program: near.pi };
    return { ...r, status: "extra" };
  });

  const programs = experiment.programs.map((p, pi) => {
    const slots = plan.slots.filter((s) => s.pi === pi && !s.prep);
    return {
      title: p.title,
      file: p.file,
      commands: slots.map((s) => ({ command: s.text, run: filled.get(s) || null, shows: s.script ? (s.branch.length ? s.branch : s.expect).slice(-1)[0] : undefined })),
      complete: slots.every((s) => filled.has(s)),
      retries: marked.filter((r) => r.program === pi && r.status === "retry").length,
      differs: marked.some((r) => r.program === pi && r.status === "differs"),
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
    // Names the student chose (not a wrong name that was put right to the manual's later).
    ownNames: [...map].filter(([, manual]) => !runs.some((r) => r.ok && r.line.split(/[\s/>]+/).includes(manual))).map(([own, manual]) => ({ own, manual })),
  };
}
