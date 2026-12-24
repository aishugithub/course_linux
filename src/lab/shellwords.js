// ── Split one shell command line into words, the way bash would (enough for the lab) ──
// Each word is { t: text without quotes, q: true if any part was quoted or escaped }.
// Operators (| || && ; > >> < 2>) become words of their own. An unquoted # starts a comment.
// `$` forms are kept as written (${X} becomes $X), so "$SHELL", $SHELL and ${SHELL} all read $SHELL.

const OPS = ["2>>", "2>", ">>", "&&", "||", "|", ">", "<", ";", "&"];

export function shellWords(line) {
  const out = [];
  let cur = null;
  // Sums: $((a + b)), $(( a+b )) and $(($a + $b)) read the same.
  const s = String(line || "").replace(/\(\(([^()]*)\)\)/g, (m, x) => `((${x.replace(/\s+/g, "").replace(/\$(?=[A-Za-z_])/g, "")}))`);
  const start = () => { if (!cur) cur = { t: "", q: false }; };
  const end = () => { if (cur) { out.push(cur); cur = null; } };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === " " || c === "\t") { end(); continue; }
    if (c === "#" && !cur) break;
    const op = OPS.find((o) => s.startsWith(o, i) && !(o.startsWith("2") && cur));
    if (op) { end(); out.push({ t: op, q: false, op: true }); i += op.length - 1; continue; }
    start();
    // A $ inside single quotes or after a backslash is plain text: kept as \$ so it never equals a variable.
    if (c === "\\") { if (i + 1 < s.length) { const n = s[++i]; cur.t += n === "$" ? "\\$" : n; cur.q = true; } continue; }
    if (c === "'") { const j = s.indexOf("'", i + 1); const k = j < 0 ? s.length : j; cur.t += s.slice(i + 1, k).replace(/\$/g, "\\$"); cur.q = true; i = k; continue; }
    if (c === '"') {
      let j = i + 1;
      while (j < s.length && s[j] !== '"') { if (s[j] === "\\" && j + 1 < s.length) { cur.t += s[j + 1] === "$" ? "\\$" : s[j + 1]; j += 2; } else cur.t += s[j++]; }
      cur.q = true; i = j; continue;
    }
    cur.t += c;
  }
  end();
  return out.map((w) => ({ ...w, t: w.op ? w.t : w.t.replace(/\$\{(\w+)\}/g, "$$$1") }));
}

// Commands whose words starting with "-" are not options (echo prints them, expr does sums).
// In a test ([ $x -gt 5 ]) the place of -gt matters, so it stays among the words.
const NO_OPTIONS = new Set(["echo", "expr", "printf", "if", "elif", "while", "until", "[", "[[", "test"]);
const LONG = { "--all": "a", "--almost-all": "A", "--human-readable": "h", "--kernel-name": "s", "--recursive": "R", "--parents": "p", "--interactive": "i", "--verbose": "v", "--force": "f",
  "--ignore-case": "i", "--count": "c", "--numeric-sort": "n", "--summarize": "s", "--version": "V", "--yes": "y", "--quiet": "q" };
// Options that take a value: sort -k2 = sort -k 2 = -k "2". They are kept as "k=2".
const WITH_VALUE = { sort: "kt", cut: "dfc", conda: "c" };

// { cmd, opts: Set, args: [{t,q}] } — options bundled or apart read the same (ls -la = ls -l -a).
export function parseWords(w) {
  if (!w.length) return null;
  const cmd = w[0].t;
  const opts = new Set();
  const args = [];
  const optionsAllowed = !NO_OPTIONS.has(cmd);
  const rest = w.slice(1);
  for (let i = 0; i < rest.length; i++) {
    const x = rest[i];
    if (WITH_VALUE[cmd] && /^-[A-Za-z]/.test(x.t)) {
      for (let k = 1; k < x.t.length; k++) {
        const f = x.t[k];
        if (!WITH_VALUE[cmd].includes(f)) { opts.add(f); continue; }
        let v = x.t.slice(k + 1) || (rest[i + 1] && !rest[i + 1].op ? rest[++i].t : "");
        if (cmd === "sort" && f === "k" && /^\d+n$/.test(v)) { v = v.slice(0, -1); opts.add("n"); }   // -k2n = -k2 -n
        opts.add(`${f}=${v}`);
        break;
      }
      continue;
    }
    const lines = (cmd === "head" || cmd === "tail") && !x.q && /^-n?(\d+)$/.exec(x.t);   // head -3 = head -n3 = head -n 3
    if (lines) { opts.add("n"); args.push({ t: lines[1], q: false }); }
    else if (optionsAllowed && !x.q && /^--[a-z]/.test(x.t)) opts.add(LONG[x.t] || x.t);
    else if (optionsAllowed && !x.q && /^-[A-Za-z]+$/.test(x.t)) [...x.t.slice(1)].forEach((f) => opts.add(f));
    else args.push(x);
  }
  if (cmd === "cd" && !args.length) args.push({ t: "~", q: false });                       // cd alone = cd ~
  return { cmd, opts, args };
}
export const parseCommand = (line) => parseWords(shellWords(line));

// The commands of one line and what joins them: "a | b && c" -> parts [a, b, c], joins ["|", "&&"].
const JOINS = new Set(["|", "&&", "||", ";", "&"]);
export function splitLine(line) {
  const parts = [[]], joins = [];
  for (const w of shellWords(line)) {
    if (w.op && JOINS.has(w.t)) { joins.push(w.t); parts.push([]); } else parts[parts.length - 1].push(w);
  }
  while (joins.length && !parts[parts.length - 1].length) { parts.pop(); joins.pop(); }      // a trailing ;
  return { parts, joins };
}

export const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

// results/ and ./results name the same place as results.
export const tidyPath = (t) => (t.length > 1 ? t.replace(/(.)\/+$/, "$1") : t).replace(/^\.\/(?=.)/, "");

// A bare * or ? is a wildcard; a quoted or escaped * is only a sign. Everything else: text only.
export const sameWord = (a, b) => !!a.op === !!b.op && tidyPath(a.t) === tidyPath(b.t) && (!/^[^\s$]*[*?][^\s$]*$/.test(a.t) || a.q === b.q);

// What echo prints, with > and >> told apart from the same signs inside quotes.
const echoText = (args) => args.map((w, i) => (w.op ? "\u0001" + w.t : args[i - 1] && args[i - 1].op ? tidyPath(w.t) : w.t)).join(" ");

function samePart(a, b) {
  if (!a || !b || a.cmd !== b.cmd || !sameSet(a.opts, b.opts)) return false;
  if (a.cmd === "echo") return echoText(a.args) === echoText(b.args);
  return a.args.length === b.args.length && a.args.every((w, i) => sameWord(w, b.args[i]));
}

// Exact equivalence of two command lines after the normalising above.
export function sameCommand(x, y) {
  const a = splitLine(x), b = splitLine(y);
  return a.joins.join() === b.joins.join() && a.parts.every((p, i) => samePart(parseWords(p), parseWords(b.parts[i])));
}

export function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
