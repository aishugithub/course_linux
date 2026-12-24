// ── One experiment's records and the backend (LabRecords.gs) ──
// What this page sends and fetches for a signed-in student. The demo never calls this.
// The server keeps the FIRST test submission and the LATEST log; whatever could not be
// sent stays on this device and is sent again the next time the page opens.
// The command test is marked by the server; this page never holds its accepted answers.
import * as api from "../shell/api.js";

export const summaryOf = (r) => ({ user: r.user, programsDone: r.programsDone, of: r.programs.length, retries: r.retries,
  corrections: r.corrections, pasted: r.pasted, minutes: r.minutes, warnings: r.warnings.length });

export const { labMine, labSaveTest, labPractice, labSaveLog, labLogText, labTeacher, labVerdict } = api;

// A reply as what the page shows: sent, or the reason it was not.
export const sendState = (r, sent) => (r && r.success ? { state: "sent", text: sent }
  : { state: "failed", text: (r && r.message) || "It could not be sent.", final: !!r && r.code === "NOT_A_LOG", session: !!r && r.code === "SESSION" });
