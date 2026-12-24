// ── Small pieces shared by the lab pages (light Foothold lesson theme) ──
import { useState } from "react";
import { T, MONO, CODE_FONT, tint } from "../kit/theme.js";

export const Kicker = ({ children }) => <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 1.6, color: T.bronze, marginBottom: 4 }}>{children}</div>;
export const Title = ({ children }) => <h2 style={{ fontSize: "clamp(22px, 2.4vw, 30px)", color: T.text, margin: "0 0 12px", fontWeight: 700, letterSpacing: -0.3 }}>{children}</h2>;
export const Lead = ({ children }) => <p style={{ fontSize: 15.5, lineHeight: 1.7, color: T.slate, margin: "0 0 18px", maxWidth: "78ch" }}>{children}</p>;

export function Card({ children, accent, style }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderLeft: accent ? `4px solid ${accent}` : `1px solid ${T.border}`, borderRadius: 12, padding: "14px 18px", ...style }}>
      {children}
    </div>
  );
}

// A command to type in Cloud Shell, on the navy terminal panel, with a copy button.
export function Term({ cmd, reply, prompt = "you@cloudshell:~$" }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(cmd).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }).catch(() => {}); };
  return (
    <div style={{ background: T.termBg, color: T.termText, borderRadius: 10, padding: "10px 14px", fontFamily: CODE_FONT, fontSize: 14, lineHeight: 1.7, margin: "8px 0" }}>
      {/* The button floats, so a long command goes under it instead of behind it, and wraps on a phone. */}
      <button onClick={copy} style={{ float: "right", margin: "0 -6px 4px 12px", background: "rgba(255,255,255,.12)", color: "#fff", border: "1px solid rgba(255,255,255,.25)", borderRadius: 6, fontSize: 11.5, padding: "3px 9px", cursor: "pointer", fontFamily: "inherit" }}>
        {copied ? "Copied" : "Copy"}
      </button>
      <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}><span style={{ color: "#7EE2A8" }}>{prompt}</span> {cmd}</div>
      {reply && <div style={{ whiteSpace: "pre-wrap", color: "#B8C2D3" }}>{reply}</div>}
    </div>
  );
}

export const Code = ({ children }) => <code style={{ fontFamily: CODE_FONT, fontSize: ".92em", background: T.deep, color: T.orange, padding: "1px 6px", borderRadius: 4 }}>{children}</code>;

export function Chip({ color, children, title }) {
  return <span title={title} style={{ display: "inline-block", fontSize: 11.5, fontWeight: 700, color, background: tint(color, "18"), border: `1px solid ${tint(color, "55")}`, borderRadius: 999, padding: "1px 9px", whiteSpace: "nowrap" }}>{children}</span>;
}

// A fact not yet checked in the professor's Cloud Shell (demo marker, amber like the course file's yellow).
export function ToConfirm({ children }) {
  return (
    <span style={{ display: "inline-block", background: "#FFF3C4", border: "1px solid #E7C64F", color: "#7A5A00", borderRadius: 6, padding: "1px 8px", fontSize: 12.5, marginLeft: 6 }}>
      <strong style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1 }}>TO CONFIRM </strong>{children}
    </span>
  );
}

// A note for the professor in the demo (not shown to students on the real site).
export function DemoNote({ children }) {
  return (
    <div style={{ border: `1.5px dashed ${T.amber}`, background: tint(T.amber, "12"), borderRadius: 10, padding: "10px 14px", fontSize: 13.5, lineHeight: 1.6, color: T.slate, margin: "0 0 16px", maxWidth: "86ch" }}>
      <strong style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1.2, color: T.bronze }}>FOR THE PROFESSOR (DEMO) · </strong>{children}
    </div>
  );
}

// "Handed in" / "not sent yet", with a way to try again (real site only).
export function SendLine({ send, onRetry }) {
  if (!send) return null;
  const c = send.state === "sent" ? T.green : send.state === "failed" ? T.red : T.slate;
  return (
    <div role="status" data-send={send.state} style={{ color: c, fontSize: 14, fontWeight: 600, margin: "10px 0", lineHeight: 1.6 }}>
      {send.state === "sent" ? "✓ " : send.state === "failed" ? "⚠ " : ""}{send.text}
      {send.state === "failed" && !send.final && onRetry && <Button kind="ghost" onClick={onRetry} style={{ marginLeft: 10, padding: "4px 12px" }}>Try again</Button>}
    </div>
  );
}

export function Button({ children, onClick, disabled, kind = "primary", style }) {
  const bg = kind === "primary" ? T.navy : kind === "green" ? T.green : T.card;
  const fg = kind === "ghost" ? T.text : "#fff";
  return (
    <button onClick={onClick} disabled={disabled} style={{ padding: "10px 18px", borderRadius: 9, border: kind === "ghost" ? `1.5px solid ${T.borderStrong}` : "none", background: bg, color: fg, fontWeight: 700, fontSize: 14, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, fontFamily: "inherit", ...style }}>
      {children}
    </button>
  );
}
