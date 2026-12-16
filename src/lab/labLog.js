// ── Lab analytics: their own tab, never the course's Events tab ──
// Events are queued and sent in batches to the backend action `logLabEvents`
// (LabDashboard.gs writes them to the LabEvents tab, same row shape as Events:
// Timestamp | AnonId | UserId | EventType | CourseId | UnitId | Detail).
// Names (docs/REVAMP_CONTRACT.md §3): lab_open, lab_tab_time, lab_order_try,
// lab_order_solved, lab_code_check, lab_paste_blocked, lab_complete.
// Fire and forget: a slow or failed send never touches the student's work.

import GAS_URL from "../../config/gas.config.js";
import COURSE_CONFIG from "../../config/course.config.js";

let queue = [];
let timer = null;
let student = null;

const anonId = () => { try { return localStorage.getItem("foothold_anon_id") || ""; } catch { return ""; } };

export function setLabStudent(s) { student = s || null; }

export function labLog(eventType, unitId, detail = {}) {
  queue.push({
    at: new Date().toISOString(),
    anonId: anonId(),
    userId: student?.rollNo || "",
    eventType,
    courseId: COURSE_CONFIG.courseId,
    unitId,
    detail: JSON.stringify(detail),
  });
  if (queue.length >= 20) flushLab();
  else if (!timer) timer = setTimeout(flushLab, 8000);
}

function body() {
  const events = queue;
  queue = [];
  clearTimeout(timer);
  timer = null;
  return JSON.stringify({ action: "logLabEvents", token: student?.token || "", events });
}

export function flushLab({ beacon = false } = {}) {
  if (!queue.length || !GAS_URL) { queue = []; return; }
  try {
    const b = body();
    if (beacon && navigator.sendBeacon) navigator.sendBeacon(GAS_URL, b);
    else fetch(GAS_URL, { method: "POST", body: b, keepalive: true }).catch(() => {});
  } catch { /* never let analytics break the lab */ }
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => flushLab({ beacon: true }));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushLab({ beacon: true }); });
}
