// ── What a student did on an experiment page, kept on this device ──
// (In the demo this is all there is. With the backend, the same facts also go to the Sheet:
// labRecords.js.) On a real site the key carries the login, so on a shared lab computer
// the next student never sees the last one's work.
import SITE from "../../config/site.js";

export const DEMO = !!SITE.demo;

export const store = {
  get(k, d = null) { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

export const pageKey = (unitId, login = "") => (DEMO ? `fh-linux:${unitId}` : `fh-linux:${String(login || "guest").trim().toLowerCase()}:${unitId}`);

// The teacher's decisions on answers the site could not mark: { questionId: { answerKey: true|false } }.
// Demo: kept in this browser. Real site: read from the Sheet, so one decision marks every student.
export const VERDICTS_KEY = "fh-linux:verdicts";
// Demo stand-in for the lab day the teacher sets per experiment.
export const LABDAY_KEY = "fh-linux:labdays";

// DRAFT marks (not decided by the professor; the same numbers are in LabDashboard.gs): command test 5 + session log 5 per experiment.
export const DRAFT_MARKS = { test: 5, log: 5 };
