// ── Tab 1: how to record today's session with `script`, and download it from Cloud Shell ──
import { T, MONO, tint } from "../kit/theme.js";
import { Kicker, Title, Lead, Card, Term, Code, ToConfirm, Button } from "./ui.jsx";

function Step({ n, title, children }) {
  return (
    <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
      <div style={{ flex: "0 0 30px", height: 30, borderRadius: 9, background: T.navy, color: "#fff", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 14 }}>{n}</div>
      <Card style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6, color: T.text }}>{title}</div>
        <div style={{ fontSize: 15, lineHeight: 1.65, color: T.slate }}>{children}</div>
      </Card>
    </div>
  );
}

export default function RecordSession({ exp, rules = {}, file, onNext }) {
  let n = 0;   // step numbers: the folder is made in Experiment 1 only
  return (
    <div style={{ maxWidth: 860 }}>
      <Kicker>EXPERIMENT {exp.no} · RECORD YOUR SESSION</Kicker>
      <Title>Record today's session</Title>
      <Lead>
        Your Cloud Shell session is your lab observation. The command <Code>script</Code> records everything you type and
        everything Linux prints into one text file. At the end of the class you upload that file here, instead of sending
        screenshots. (Screenshots still go in your record notebook.)
      </Lead>

      <Step n={++n} title="Open Cloud Shell">
        Go to <strong>shell.cloud.google.com</strong> and sign in with your college Google account.
      </Step>

      {exp.no === 1 && (
        <Step n={++n} title="First lab only: make a folder for your records">
          <Term cmd="mkdir -p ~/records" />
          Do this once. <Code>-p</Code> means: no error if the folder is already there. Your home folder is kept between
          sessions, so the folder stays.
        </Step>
      )}

      <Step n={++n} title="Start recording">
        <Term cmd={`script ~/records/${file}`} reply={`Script started, output log file is '/home/you/records/${file}'.`} />
        From now on, everything is recorded. Start it once, at the beginning of the class.
        {exp.no > 1 && <> If it says <em>No such file or directory</em>, make the folder first: <Code>mkdir -p ~/records</Code>.</>}
        <ToConfirm>that script is present in Cloud Shell (it is in Ubuntu 24.04's bsdutils)</ToConfirm>
      </Step>

      <Step n={++n} title={`Do Experiment ${exp.no} from your lab manual`}>
        These programs are checked in your log:
        <ol style={{ margin: "8px 0 8px", paddingLeft: 22 }}>
          {exp.programs.map((p, i) => <li key={i} style={{ marginBottom: 3 }}><strong style={{ color: T.text }}>{p.title}</strong> <span style={{ color: T.muted }}>({p.commands ? p.commands.length + " commands" : "script " + p.file})</span></li>)}
        </ol>
        <div style={{ background: tint(T.green, "12"), border: `1px solid ${tint(T.green, "40")}`, borderRadius: 8, padding: "8px 12px", color: T.text }}>
          Type the commands yourself. <strong>Typos, errors and second tries are fine:</strong> they show your effort and never cost marks.
          {" "}{rules.names}
        </div>
        {(rules.before || []).map((b) => (
          <div key={b.text} style={{ marginTop: 12 }}>{b.text}{b.cmd && <Term cmd={b.cmd} prompt={b.prompt} />}</div>
        ))}
      </Step>

      <Step n={++n} title="Stop recording">
        <Term cmd="exit" reply="Script done." />
        Without <Code>exit</Code> the end of your log may be missing.
      </Step>

      <Step n={++n} title="Download the file">
        In Cloud Shell, open the <strong>More</strong> menu (⋮) on the terminal's toolbar, choose <strong>Download</strong>, type the
        path <Code>records/{file}</Code> and click Download. The file lands in your computer's Downloads folder.
        <ToConfirm>the menu path and whether the path is typed from the home folder</ToConfirm>
      </Step>

      <Step n={++n} title="Upload it here">
        Open the tab <strong>Upload today's log</strong>. The site reads the file and shows which programs you ran.
      </Step>

      <Card accent={T.blue} style={{ marginTop: 6 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Cloud Shell disconnected?</div>
        <div style={{ fontSize: 14.5, lineHeight: 1.6, color: T.slate }}>
          It closes after about 40 minutes without typing. Open it again and continue the same file: <Code>-a</Code> means append.
          <Term cmd={`script -a ~/records/${file}`} />
        </div>
      </Card>

      <Button onClick={onNext} style={{ marginTop: 20 }}>Continue → Command test</Button>
    </div>
  );
}
