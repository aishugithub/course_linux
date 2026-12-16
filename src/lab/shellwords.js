// ── Split one shell command line into words, the way bash would (enough for the lab) ──
// Each word is { t: text without quotes, q: true if any part was quoted or escaped }.
// Operators (| || && ; > >> < 2>) become words of their own. An unquoted # starts a comment.
// `$` forms are kept as written (${X} becomes $X), so "$SHELL", $SHELL and ${SHELL} all read $SHELL.

const OPS = ["2>>", "2>", ">>", "&&", "||", "|", ">", "<", ";", "&"];

export function shellWords(line) {
  const out = [];
  let cur = null;
  const s = String(line || "");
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
const NO_OPTIONS = new Set(["echo", "expr", "printf"]);
const LONG = { "--all": "a", "--almost-all": "A", "--human-readable": "h", "--kernel-name": "s", "--recursive": "R", "--parents": "p", "--interactive": "i", "--verbose": "v", "--force": "f" };

// { cmd, opts: Set, args: [{t,q}] } — options bundled or apart read the same (ls -la = ls -l -a).
export function parseCommand(line) {
  const w = shellWords(line);
  if (!w.length) return null;
  const cmd = w[0].t;
  const opts = new Set();
  const args = [];
  const optionsAllowed = !NO_OPTIONS.has(cmd);
  for (const x of w.slice(1)) {
    if (optionsAllowed && !x.q && /^--[a-z]/.test(x.t)) opts.add(LONG[x.t] || x.t);
    else if (optionsAllowed && !x.q && /^-[A-Za-z]+$/.test(x.t)) [...x.t.slice(1)].forEach((f) => opts.add(f));
    else args.push(x);
  }
  return { cmd, opts, args };
}

export const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

// A bare * is a wildcard; a quoted or escaped * is the multiply sign. Everything else: text only.
export const sameWord = (a, b) => a.t === b.t && (a.t !== "*" || a.q === b.q);

// Exact equivalence of two command lines after the normalising above.
export function sameCommand(x, y) {
  const a = typeof x === "string" ? parseCommand(x) : x;
  const b = typeof y === "string" ? parseCommand(y) : y;
  if (!a || !b || a.cmd !== b.cmd || !sameSet(a.opts, b.opts)) return false;
  if (a.cmd === "echo") return a.args.map((w) => w.t).join(" ") === b.args.map((w) => w.t).join(" ");
  return a.args.length === b.args.length && a.args.every((w, i) => sameWord(w, b.args[i]));
}

export function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
