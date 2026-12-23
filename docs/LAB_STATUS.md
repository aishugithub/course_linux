# Foothold Linux lab: status

Updated 2026-12-23. **Experiment 1: look approved by the professor (2026-12-17). Experiment 2: built, waiting for her
review.** Experiments 3-10 follow after it, in small batches. No backend yet (demo mode).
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

- `LabExp2` (2026-12-23), same page: 31 commands in 4 programs, 6 Claude-drafted questions (mkdir, cd .., >>, cp,
  mv as rename, head), 3 sample logs (all done; > typed for >>; own folder and file names).
- Page and checker made reusable (2026-12-23): `expRules.js` (per-experiment notes), `runmatch.js` (matching):
  - **own file names**: each stands for one manual name all through the log; the same file reached from another
    folder counts; `mkdir a b c` typed as three commands counts; `a && b` is read as two commands; a folder that
    already exists from an earlier session counts;
  - **scripts**: the run command plus the script's output, compared with the wording printed by the manual's tested
    script (exported to `programs.js`). Half of the wording is enough, values are free. A program the manual runs
    several times (if / case) needs every one of those results. A script that ran but printed other wording is
    shown as "differs", not done;
  - making files (`cat > file`, nano, vi, emacs) is shown as "file", not as a retry.
- Java wording replaced in Certificate, Teachers and Admin.gs. **Open: the credit line in `LICENSE.md`** still says
  "Foothold Java course by Aishwarya S." (the professor gives the wording). `Dashboard.jsx` keeps a Java hint for
  a lesson 1.6 this course does not have, so it is never shown.

## Tested (2026-12-23)

- Exp 2 logs and two script recordings (Exp 6 with nano, a syntax error and own script name; Exp 7 with both
  branches), all recorded in WSL. This found and fixed a replay bug: a command that exactly filled the window's
  width was joined to the next line.
- `test_logcheck.mjs` also runs every program of all 10 experiments against the manual's own commands and
  output wording. `test_cmdtest.mjs`: 87 cases, plus every question's own answer and known wrong forms.
- `npx vite build` clean; Experiment 2 clicked through in the preview pane (test, two sample logs, marks).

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
- Experiment 2: the 6 questions, and the matching rules above (in particular "differs" for scripts whose wording
  the student changed).
- The credit line in `LICENSE.md`.
- The 6 Exp 1 questions and their accepted / wrong answers (`src/lab/cmdtest.js`).

## Next

0. **Teacher account** (professor, 2026-12-17): copy from Foothold Java after it is built there (see
   CLAUDE.md). With it, the demo-only teacher panel becomes her real panel.
1. The backend: upload the log file to her Drive (a log can exceed a Sheet cell),
   store test answers + log summary in LabEvents / a LabMarks tab, verdict list in the Sheet, roster with each
   student's Cloud Shell user name, lab day per experiment per class in the admin console.
2. Experiments 3–10, after her approval of Experiment 2. Known gaps: Exp 4's `cat /etc/shadow` is meant to fail
   (Permission denied), so the checker needs an "error expected" rule; Exp 3's editors are full-screen, so only
   the `cat` after them can be checked; Exp 5's downloads need a WSL recording with network.
3. Known limits: a log is a text file and can be edited by hand; the checker shows what it sees (user, date,
   timing) but cannot prove it. Pasted-line detection depends on bash's highlight.
