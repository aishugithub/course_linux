// ── The demo's command test: two made-up example questions ──
// They only show how the test works. The real questions are in none of these files: they come
// from the professor's Google side after sign-in (LabAnswers.gs, private, never in this repo).
export const DEMO_QUESTIONS = [
  { id: "x0q1", ask: "Example 1: show how long this computer has been running.",
    accept: ["uptime", "uptime -p"],
    wrong: [{ form: "time", why: "time measures how long another command takes. The computer's own running time comes from uptime." }],
    related: ["uptime", "w"],
    answer: "uptime" },
  { id: "x0q2", ask: "Example 2: show the calendar of the year 2027.",
    accept: ["cal 2027", "cal -y 2027", "ncal 2027"],
    wrong: [{ form: "cal", why: "Without a year, cal shows only this month. Add the year." },
            { form: "calendar 2027", why: "The command's name is short: cal." }],
    related: ["cal", "ncal"],
    answer: "cal 2027" },
];
// An answer the example test cannot decide, to try the teacher's decision with.
export const DEMO_UNSURE = "cal 1 2027";
