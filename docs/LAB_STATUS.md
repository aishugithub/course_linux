# Foothold Linux lab: status

Updated 2026-12-22. **Experiment 1 demo: look approved by the professor (2026-12-17).** No backend yet (demo mode).
GitHub: `aishugithub/course_linux` (public). Every push to `main` builds and publishes the site through
`.github/workflows/deploy.yml` to https://aishugithub.github.io/course_linux/.

## Built

- Repo made from Foothold Java (git archive of its HEAD), without the Java kit, engine, lessons, Java lab pages
  and ClassDashboard.gs. Kept: shell (landing, login, dashboard, visibility switches), `labLog.js` (LabEvents),
  `Code.gs`, `Admin.gs`, `Roster.gs`, `Passwords.gs`, `LabDashboard.gs` (copied, **not adapted**), plus a
  minimal `Menu.gs`.
- Demo mode (`config/site.js`): with no backend URL, every `defaultOff` item is shown and nothing is sent.
- `LabExp1` page (`src/lab/LinuxLabPage.jsx`), four tabs:
  1. **Record your session**: `mkdir -p ~/records` (once), `script ~/records/exp01.txt`, the slim manual's
     programs, `exit`, download, upload; `script -a` after a disconnect.
  2. **Command test**: 6 questions (Claude-drafted), paste/drop blocked and logged, first submission marked,
     practice afterwards; unknown answers go to the teacher, whose verdict is reused for everyone.
  3. **Upload today's log**: file or drag-and-drop (2 MB cap); demo sample logs; report with Cloud Shell user,
     date/time, programs done, per-command output, retries, typing fixes, pasted lines, Ctrl+C lines, warnings
     (lab day, user mismatch, not Cloud Shell, log not closed).
  4. **My marks (draft)**: test 5 + log 5 = 10 (DRAFT), effort shown and never marked; "Save to my lab record"
     calls `onUnitComplete`. Demo-only teacher panel to accept or reject unmarked answers.
- Log checker (`src/lab/logcheck.js`): plays the typescript on a small xterm model (autowrap with pending-wrap,
  `\r`, `\b`, CSI A/B/C/D/G/H/J/K/@/P/X/d, SGR reverse video, OSC titles, alternate screen skipped,
  clear-screen keeps history), joins soft-wrapped rows, finds `user@host:dir (project)$ command` prompts.
  Matching: same command and option set; numbers and echo text may be the student's own; `\*` vs bare `*`
  told apart; errors detected from the output.

## Tested (2026-12-16)

- Three logs recorded in WSL (util-linux 2.41.3 `script`, bash 5.3) by typing key by key into a real bash under
  a pty (`tools/logs/drive_session.py`): Backspace typos, Tab completion, Up-arrow recall, Left-arrow mid-line
  fix, bracketed paste, Ctrl+C, `clear`, 60-column window with wrapped lines, project in the prompt.
  `node tools/logs/test_logcheck.mjs`: all pass (also `script -a` two-part file, lab-day warning, replay edge cases).
- `node tools/logs/test_cmdtest.mjs`: 41 answer cases + teacher-verdict reuse pass.
- `npx vite build` clean. Clicked through in the preview pane: test marking, paste block, sample log report,
  marks, teacher accept → re-mark.

## To confirm in the professor's Cloud Shell (amber TO CONFIRM tags on the page)

1. `script` is present (expected: Ubuntu 24.04's bsdutils) and its header has COLUMNS/LINES.
2. The real prompt: is it `user@cloudshell:~ (project)$`? What is the user name made from (the Google
   account)? The samples imitate it (`drive_session.py` PROMPT).
3. The Download path: More (⋮) → Download, and whether the path is typed from the home folder.
4. Does Cloud Shell's bash highlight pasted text (reverse video)? WSL's bash 5.3 does; Cloud Shell has 5.2.21.
5. Cloud Shell may print its welcome banner or a `gcloud` project line inside the recording: check one real log.

## Open decisions for the professor

- Marks per experiment (draft: test 5 + log 5) and how they roll into Component 1 (8 per CO, 40).
- Sign-off (suggested: a weekly class sheet per experiment that she signs).
- Whether the mini-project / model exam count.
- One marked attempt + unlimited practice for the test: OK?
- The 6 Exp 1 questions and their accepted / wrong answers (`src/lab/cmdtest.js`).

## Next

0. **Teacher account** (professor, 2026-12-17): copy from Foothold Java after it is built there (see
   CLAUDE.md). With it, the demo-only teacher panel becomes her real panel.
1. The backend: upload the log file to her Drive (a log can exceed a Sheet cell),
   store test answers + log summary in LabEvents / a LabMarks tab, verdict list in the Sheet, roster with each
   student's Cloud Shell user name, lab day per experiment per class in the admin console.
2. Experiments 2–10: questions per experiment; the matcher needs per-program rules for "own file names" and
   for script programs (`kind: "script"`: match the run command and the script's output).
3. Known limits: a log is a text file and can be edited by hand; the checker shows what it sees (user, date,
   timing) but cannot prove it. Pasted-line detection depends on bash's highlight.
