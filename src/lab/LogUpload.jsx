// ── Tab 3: upload today's session log; it is checked here in the browser (logcheck.js) ──
import { useRef, useState } from "react";
import { T, MONO, CODE_FONT, tint } from "../kit/theme.js";
import { Kicker, Title, Lead, Card, Code, Chip, DemoNote, Button, SendLine } from "./ui.jsx";

const MAX_BYTES = 2 * 1024 * 1024;
const STATUS = {
  done: { label: "ran ✓", color: T.green, tip: "A command of the manual, run without an error" },
  retry: { label: "retry", color: T.yellow, tip: "A try on the way to the right command: counts as effort, never against you" },
  prep: { label: "file", color: T.blue, tip: "Made or edited a file that a program needs" },
  differs: { label: "differs", color: T.orange, tip: "The script ran, but printed something else than the manual's script" },
  extra: { label: "explored", color: T.slate, tip: "A command that is not in today's programs: fine to try things" },
};

function Tile({ label, value, sub, color = T.text }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 14px", minWidth: 130, flex: "1 1 130px" }}>
      <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1.2, color: T.bronze }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color, marginTop: 2, wordBreak: "break-word" }}>{value}</div>
      {sub && <div style={{ fontSize: 12.5, color: T.muted }}>{sub}</div>}
    </div>
  );
}

const when = (s) => {
  if (!s) return "?";
  const d = new Date(s.replace(" ", "T"));
  return Number.isNaN(+d) ? s : d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

export function Report({ r }) {
  const [all, setAll] = useState(false);
  const runs = all ? r.runs : r.runs.slice(0, 14);
  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "4px 0 14px" }}>
        <Tile label="CLOUD SHELL USER" value={r.user || "?"} sub={r.host ? `@${r.host}${r.project ? " (" + r.project + ")" : ""}` : ""} />
        <Tile label="RECORDED" value={when(r.started)} sub={r.minutes != null ? `${r.minutes < 1 ? "under 1" : r.minutes} min${r.parts > 1 ? `, in ${r.parts} parts` : ""}` : "end missing"} />
        <Tile label="PROGRAMS RUN" value={`${r.programsDone} / ${r.programs.length}`} color={r.programsDone === r.programs.length ? T.green : T.orange} />
        <Tile label="EFFORT" value={`${r.retries} ${r.retries === 1 ? "retry" : "retries"}`} sub={`${r.corrections} typing fixes · never marked down`} />
      </div>

      {r.warnings.length > 0 && (
        <Card accent={T.yellow} style={{ marginBottom: 14, background: tint(T.yellow, "0E") }}>
          {r.warnings.map((w, i) => <div key={i} style={{ fontSize: 14.5, lineHeight: 1.6 }}>⚠ {w}</div>)}
        </Card>
      )}

      {r.programs.map((p, i) => (
        <Card key={i} accent={p.complete ? T.green : T.orange} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
            <strong style={{ fontSize: 16 }}>Program {i + 1}: {p.title}</strong>
            <Chip color={p.complete ? T.green : T.orange}>{p.complete ? "✓ Done" : "Not finished"}</Chip>
            {p.differs && !p.complete && <Chip color={T.orange} title={STATUS.differs.tip}>output differs from the manual</Chip>}
            {p.retries > 0 && <Chip color={T.yellow} title={STATUS.retry.tip}>{p.retries} {p.retries === 1 ? "retry" : "retries"}</Chip>}
          </div>
          {p.commands.map((c, j) => (
            <div key={j} style={{ display: "flex", gap: 10, alignItems: "baseline", fontSize: 14, padding: "3px 0", borderTop: j ? `1px dashed ${T.border}` : "none" }}>
              <span style={{ width: 18, color: c.run ? T.green : T.red, fontWeight: 700 }}>{c.run ? "✓" : "✗"}</span>
              <code style={{ fontFamily: CODE_FONT, minWidth: "min(220px, 55%)", maxWidth: "75%", overflowWrap: "anywhere", color: T.text }}>{c.command}{c.shows && <span style={{ color: T.muted }}>{"  → " + c.shows.replace(/\*/g, "…")}</span>}</code>
              <span style={{ color: c.run ? T.slate : T.red, fontFamily: c.run ? CODE_FONT : "inherit", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>
                {c.run ? (c.run.line !== c.command ? `you typed: ${c.run.line}  →  ` : "→  ") + (c.run.out.find((o) => o.trim()) || "(no output)") : c.shows ? "this result is not in your log" : "not found in your log"}
              </span>
            </div>
          ))}
        </Card>
      ))}

      {r.ownNames?.length > 0 && (
        <div style={{ fontSize: 14, color: T.slate, lineHeight: 1.9 }}>
          Your own names were recognised:{" "}
          {r.ownNames.map((x, i) => <span key={x.own}>{i > 0 && ", "}<Code>{x.own}</Code> for {x.manual}</span>)}.
        </div>
      )}

      <Kicker><span style={{ display: "block", marginTop: 18 }}>YOUR SESSION, LINE BY LINE</span></Kicker>
      <div style={{ background: T.termBg, borderRadius: 10, padding: "10px 14px", fontFamily: CODE_FONT, fontSize: 13.5, lineHeight: 1.55, color: T.termText, overflowX: "auto" }}>
        {runs.map((x, i) => (
          <div key={i} style={{ marginBottom: 6 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", whiteSpace: "pre" }}>
              <span title={STATUS[x.status].tip} style={{ fontFamily: "inherit", fontSize: 11, padding: "0 6px", borderRadius: 4, background: tint(STATUS[x.status].color === T.slate ? "#8A97AB" : STATUS[x.status].color, "55"), color: "#fff", minWidth: 62, textAlign: "center" }}>{STATUS[x.status].label}</span>
              {x.pasted && <span title="This line was pasted, not typed" style={{ fontSize: 11, padding: "0 6px", borderRadius: 4, background: "#6B4FA855", color: "#fff" }}>pasted</span>}
              <span><span style={{ color: "#7EE2A8" }}>$</span> {x.line}</span>
            </div>
            {x.out.filter((o) => o.trim()).slice(0, 3).map((o, k) => <div key={k} style={{ color: x.ok ? "#B8C2D3" : T.termErr, paddingLeft: 78, whiteSpace: "pre" }}>{o}</div>)}
          </div>
        ))}
        {r.runs.length > 14 && <button onClick={() => setAll(!all)} style={{ background: "transparent", color: T.termIn, border: "none", cursor: "pointer", fontFamily: "inherit", padding: 0 }}>{all ? "Show less" : `Show all ${r.runs.length} commands`}</button>}
        {r.cancelled > 0 && <div style={{ color: "#8A97AB" }}># {r.cancelled} line{r.cancelled > 1 ? "s" : ""} cancelled with Ctrl+C (not run, not counted)</div>}
      </div>
    </div>
  );
}

export default function LogUpload({ exp, file, log, samples, demo, teacher, send, onRetry, labDay, onLabDay, onLog, onNext }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState("");

  const read = (f) => {
    setErr("");
    if (!f) return;
    if (f.size > MAX_BYTES) { setErr("This file is too big for one lab session (over 2 MB). Is it the right file?"); return; }
    const fr = new FileReader();
    fr.onload = () => onLog(f.name, String(fr.result), false);
    fr.onerror = () => setErr("Could not read the file. Try again.");
    fr.readAsText(f);
  };

  return (
    <div style={{ maxWidth: 940 }}>
      <Kicker>EXPERIMENT {exp.no} · UPLOAD TODAY'S LOG</Kicker>
      <Title>Upload today's log</Title>
      <Lead>
        Choose the file you downloaded from Cloud Shell (<Code>{file}</Code>). It is read here, in your browser, and shows which
        programs of Experiment {exp.no} you ran. You can upload again; the latest file counts.
      </Lead>

      {demo && (
        <DemoNote>
          Lab day for this experiment (you would set it once per class):{" "}
          <input type="date" value={labDay} onChange={(e) => onLabDay(e.target.value)} style={{ fontFamily: "inherit", fontSize: 13.5, padding: "2px 6px", border: `1px solid ${T.borderStrong}`, borderRadius: 6 }} />
          {" "}A log from another day is shown with a warning, not refused. Nothing is uploaded in the demo.
        </DemoNote>
      )}

      {teacher && (
        <Card accent={T.amber} style={{ marginBottom: 14, fontSize: 14, lineHeight: 1.6, color: T.slate }}>
          <strong>Teacher account:</strong> uploading is optional for you. A file you choose here is checked on this page only; it is not stored and not in the class list.
        </Card>
      )}
      {!demo && !teacher && labDay && <div style={{ fontSize: 14, color: T.slate, marginBottom: 12 }}>Your class's lab day for this experiment: <strong>{labDay}</strong></div>}

      <div onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); read(e.dataTransfer.files?.[0]); }}
        style={{ border: `2px dashed ${drag ? T.blue : T.borderStrong}`, background: drag ? tint(T.blue, "10") : T.surface, borderRadius: 14, padding: "26px 20px", textAlign: "center", cursor: "pointer", marginBottom: 12 }}>
        <div style={{ fontSize: 28 }} aria-hidden>📄</div>
        <div style={{ fontWeight: 700, fontSize: 16, marginTop: 4 }}>Drop {file} here, or click to choose it</div>
        <div style={{ color: T.muted, fontSize: 13.5, marginTop: 4 }}>The file script made, as downloaded from Cloud Shell</div>
        <input ref={input} type="file" accept=".txt,text/plain,.log,.typescript" style={{ display: "none" }} onChange={(e) => { read(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {err && <div style={{ color: T.red, marginBottom: 10 }}>{err}</div>}

      {(demo || teacher) && samples?.length > 0 && (
        <div style={{ marginBottom: 18, fontSize: 14, color: T.slate }}>
          <div style={{ marginBottom: 6 }}>Or try a sample log, recorded with <Code>script</Code> in a real bash, typed key by key with typos:</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {samples.map((s) => (
              <button key={s.id} onClick={() => s.load().then((text) => onLog(file, text, s.id)).catch(() => setErr("Could not load the sample. Try again."))} title={s.note}
                style={{ padding: "8px 12px", borderRadius: 9, border: `1.5px solid ${log?.sample === s.id ? T.navy : T.borderStrong}`, background: log?.sample === s.id ? tint(T.navy, "10") : T.card, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
                <strong style={{ color: T.text }}>{s.label}</strong> <span style={{ color: T.muted, fontSize: 12.5 }}>{s.note}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {log && (
        <>
          <div style={{ fontSize: 13.5, color: T.muted, marginBottom: 6 }}>
            Checked: <strong style={{ color: T.text }}>{log.name}</strong>{log.sample ? " (sample)" : ""}, {new Date(log.at).toLocaleString("en-IN")}
            {log.name && !log.name.includes(file.replace(".txt", "")) && <span style={{ color: T.orange }}> · the file name is not {file}: is it today's?</span>}
          </div>
          <SendLine send={send} onRetry={onRetry} />
          <Report r={log.report} />
          {!teacher && <Card accent={T.blue} style={{ marginTop: 14, fontSize: 14, lineHeight: 1.6, color: T.slate }}>
            Your Cloud Shell name <strong style={{ color: T.text }}>{log.report.user || "?"}</strong> is linked to your Foothold account with your
            first log. Every later log must show the same name.
          </Card>}
          <Button onClick={onNext} style={{ marginTop: 16 }}>Continue → My marks</Button>
        </>
      )}
    </div>
  );
}
