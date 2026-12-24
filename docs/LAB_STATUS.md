# Foothold Linux lab: status

Updated 2026-12-24. **Experiment 1: look approved by the professor (2026-12-17). Experiment 2: approved
(2026-12-23). Experiments 3, 4 and 5: built, waiting for her review. Experiments 6 to 10: built 2026-12-24, waiting for her
review** (she asked for them on 2026-12-24 without waiting for the review of 3 to 5). The backend and the teacher account are built but not set up on
Google yet (see their own section); until then the site runs in demo mode.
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
  2. **Command test**: 6 questions (Claude-drafted, private: see the backend section), paste/drop blocked and logged, first
     submission marked by Google, practice afterwards; unknown answers go to the teacher, whose verdict is reused for everyone.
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

- `LabExp2` (2026-12-23), same page: 31 commands in 4 programs, 6 Claude-drafted questions, 3 sample logs (all done; > typed for >>; own folder and file names).
- Page and checker made reusable (2026-12-23): `expRules.js` (per-experiment notes), `runmatch.js` (matching):
  - **own file names**: each stands for one manual name all through the log; the same file reached from another
    folder counts; `mkdir a b c` typed as three commands counts; `a && b` is read as two commands; a folder that
    already exists from an earlier session counts;
  - **scripts**: the run command plus the script's output, compared with the wording printed by the manual's tested
    script (exported to `programs.js`). Half of the wording is enough, values are free. A program the manual runs
    several times (if / case) needs every one of those results. A script that ran but printed other wording is
    shown as "differs", not done;
  - making files (`cat > file`, nano, vi, emacs) is shown as "file", not as a retry.
- `LabExp3`, `LabExp4`, `LabExp5` (2026-12-23): 6 Claude-drafted questions and 3 sample logs each. New rules:
  - Exp 3: `vi notes.txt`, `emacs -nw primer.fasta` and `man ls` are checked as commands (they stand in the manual as
    notes; `export_programs.py` now takes them). The checker skips what a full-screen program draws, so the
    file must be shown with `cat`. vim counts as vi; nano does not count for the vi or Emacs program.
  - `cat` or `grep` that shows nothing is a retry, not done.
  - Exp 4: `cat /etc/shadow` is done when it answers "Permission denied" (`refused` in `expRules.js`). `chmod +x` counts
    as `u+x`; `chmod` numbers must match. Own search words count when they find something. `./hello.sh` must be run
    directly, not with bash. `sort -k2 -n` = `-nk2` = `-k 2 -n`; `cut -d: -f1` = `cut -d ':' -f 1`.
  - Exp 5: prompts with `(base)` are read; `source .../activate` once is enough for the later programs; `-q`, `-y` and
    `> install.log` may be left out; an installer that says the folder already exists counts.
  - Typing fixes are counted on command lines only (progress bars also send backspaces).
- `LabExp6` to `LabExp10` (2026-12-24): 6 Claude-drafted questions and 3 sample logs each. All their programs are scripts:
  - A question may ask for one line or one word of a script.
    `[ ]`, `[[ ]]`, `(( ))` and `test` are all accepted, with or without `; then` / `; do`, quotes around `$name` too.
  - Sums are read without their spaces and inner `$`: `$((a + b))` = `$(( $a+$b ))`. In a test the place of `-gt` matters.
    A quoted `*` or `?` is not a wildcard.
  - The page tells the student how many times to run a script with several answers (if, case, file tests), and to keep
    the manual's wording: the checker knows a script by what it prints.
- Java wording replaced in Certificate, Teachers and Admin.gs. **Open: the credit line in `LICENSE.md`** still says
  "Foothold Java course by Aishwarya S." (the professor gives the wording). `Dashboard.jsx` keeps a Java hint for
  a lesson 1.6 this course does not have, so it is never shown.

## Tested (2026-12-24), Experiments 6-10

- Fifteen logs recorded with `make_sample_logs.sh` (a Linux container, not WSL; bash and `script` as before): missing quote,
  `./hello.sh` before chmod, division by 0, `[$x`, an endless loop stopped with Ctrl+C, a function called before it was
  made, a missing `}`, a wrong file name after `<`, own script names in a 60-column window.
- `test_logcheck.mjs` passes on them; the command-test cases: 362 cases. `npx vite build` clean.
- All five pages clicked through at desktop and phone width: every tab, all fifteen samples, one command test each, marks.

## Tested (2026-12-23), Experiments 3-5

- Nine logs recorded in WSL: vi, vim, nano, Emacs 30.2 (unpacked in /tmp for the recording, not installed) and man
  really opened; Miniforge, Bioconda and SeqKit really downloaded and installed by three throwaway users.
- `test_logcheck.mjs` passes on them; the command-test cases: 187 cases. `npx vite build` clean.
- Clicked through in the preview pane: all nine samples, one command test with a teacher decision (Exp 4), marks,
  and the log and marks pages of Experiments 1-5 at phone width (two pages were too wide: fixed).
- The signed download links wget prints are cut out of the sample logs (`drive_session.py`).
- To record Exp 3 again, Emacs must be there: as a command in WSL, or unpacked with a starter script `/tmp/fh_emacs/run`
  (WSL empties /tmp when it restarts, so unpack and record in one `wsl.exe` call).

## Tested (2026-12-23), Experiment 2

- Exp 2 logs and two script recordings (Exp 6 with nano, a syntax error and own script name; Exp 7 with both
  branches), all recorded in WSL. This found and fixed a replay bug: a command that exactly filled the window's
  width was joined to the next line.
- `test_logcheck.mjs` also runs every program of all 10 experiments against the manual's own commands and
  output wording. the command-test cases: 87 cases, plus every question's own answer and known wrong forms.
- `npx vite build` clean; Experiment 2 clicked through in the preview pane (test, two sample logs, marks).

## Tested (2026-12-16)

- Three logs recorded in WSL (util-linux 2.41.3 `script`, bash 5.3) by typing key by key into a real bash under
  a pty (`tools/logs/drive_session.py`): Backspace typos, Tab completion, Up-arrow recall, Left-arrow mid-line
  fix, bracketed paste, Ctrl+C, `clear`, 60-column window with wrapped lines, project in the prompt.
  `node tools/logs/test_logcheck.mjs`: all pass (also `script -a` two-part file, lab-day warning, replay edge cases).
- The command-test cases: 41 answer cases + teacher-verdict reuse pass.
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
- One marked attempt, then practice (at most 20 checks an hour): OK?
- Experiments 6-10: the 30 questions and their accepted / wrong answers.
- Experiments 3-5: the 18 questions, and the rules above (in particular: nano not counted for vi or Emacs).
- "differs" for scripts whose wording the student changed: matters from Experiment 6 on.
- The credit line in `LICENSE.md`.
- The 6 Exp 1 questions and their accepted / wrong answers (all questions: her private `LabAnswers.gs`).

## Next

1. The professor sets up the Sheet, the Apps Script and the site variable (steps in the backend section).
2. Her review of Experiments 3-10; a rule she changes in 3-5 is carried into 6-10.
3. Known limits: a log is a text file and can be edited by hand; the checker shows what it sees (user, date,
   timing) but cannot prove it. Pasted-line detection depends on bash's highlight.

## Backend and teacher account (built 2026-12-24, not deployed: the professor sets up the Google side)

Until `FOOTHOLD_GAS_URL` is set the site stays the demo, unchanged. Once it is set, the demo ends: every experiment is
off until she switches it on in the admin console, and only signed-in students see it.

- **Teacher account** (copied from Foothold Java): `src/shell/role.js`, `TeacherBanner.jsx`; Students tab column `Role`, set only
  from the Sheet's Foothold menu. A teacher account sees every experiment (tag "Off for students"), the command tests' answers (sent by the server),
  may paste, and need not upload a log. Its own work is not stored and is left out of the lists. Every teacher-only action
  (`labTeacher`, `labVerdict`) reads the role from the Sheet on each request (`withTeacher_`, Code.gs).
- **`LabRecords.gs`** (new): tabs `LabTests` (first submission only), `LabLogs`, `LabVerdicts` (a history, the newest row
  counts), `LabDays`; made on first use, never cleared. Log files go to her Drive, "Foothold Linux lab logs" / class /
  experiment, private to her. Server checks: sign-in, on a class roster, 2 MB, made by `script`, 10 uploads per student,
  experiment and day. Students get only their own records and no Drive link.
- **Site:** `src/lab/labRecords.js`; `TeacherPanel.jsx` on the marks page (waiting answers of all students, decisions, class list,
  "Check again here" on a stored log). Work that could not be sent stays on the device and is sent at the next visit. On the real
  site the device key carries the login, so a shared lab computer never shows the last student's work.
- **Roster:** column "Cloud Shell user", filled in from the first log; another name later, or a name two students share, is flagged,
  not refused. **Admin console:** view "Lab days", per experiment and class. **Lab dashboard:** rebuilt for tests, logs, DRAFT marks.
- **Command tests are private and marked by Google (professor, 2026-12-24).** The repo has only the marking logic; the questions,
  accepted forms, reason lines and model answers are in `LabAnswers.gs`, outside the repo. What the browser gets: a signed-in
  student on a roster, the question texts of an experiment that is switched on for their class; after handing in, right / not
  right / waiting with the reason line; never the accepted forms or the model answer. `labSaveTest` ignores any marking the browser
  sends. `labPractice` (after the marked try only, 20 an hour per experiment, nothing stored). Teacher accounts get the full key.
  Marks are worked out from the stored answers each time, so a corrected key re-marks everybody. Without `LabAnswers.gs` the
  teacher page, `setupLab` and the dashboard say so, and a test handed in is kept and marked later.
- Demo: two made-up example questions only (`demoTest.js`).
- **Still public:** older commits of this repo contain the first version of the questions for Experiments 1 to 5 (`cmdtest.js`).
- `LAB_DRAFT_MARKS` (LabDashboard.gs) and `DRAFT_MARKS` (labStore.js) must be changed together.

**Setting it up (professor):** (1) a new Google Sheet, Extensions → Apps Script; script files named Code, Passwords, Roster, Admin,
LabRecords, LabDashboard, CmdMark, Menu, each pasted from the `.gs` file of that name, and LabAnswers from her private folder. (2) Run `setupSheets` once, then `setupLab` once,
and allow the permissions (Drive, mail, this Sheet, an outside service for the weekly signal). (3) Deploy → New deployment →
Web app, Execute as Me, access Anyone; copy the address ending in `/exec`. (4) GitHub, course_linux → Settings → Secrets and
variables → Actions → Variables: `FOOTHOLD_GAS_URL` = that address; run the deploy workflow. (5) Reload the Sheet: Foothold → Make a
teacher account; make the roster tabs; Admin console: paste the site's address, switch experiments on, set lab days.

**Tests:** `node tools/test-lab-records.cjs` (91 checks: the .gs files on a stand-in Sheet and Drive), `node tools/test-passwords.cjs`.
By hand: `node tools/stand-in-backend.cjs`, then (add `LAB_ANSWERS=<private LabAnswers.gs>` for the real questions) `VITE_FH_GAS_URL=http://localhost:8787 npx vite` (made-up people, listed in the file).
Clicked through 2026-12-24 as student, teacher and demo, with the admin console and dashboard. **Not tried on real Google.**

**Known limits and open points**
- The log is checked in the student's browser; the server stores the file, and she can check it again on her panel. The test is marked by the server.
- A reason line can hint at the right command, and a student who has finished could tell another the questions.
- A roster row matches the part of a login before the @ (as in Java), so someone could register as `<roll no>@another-domain`.
  Restricting registration to the college's domain is her decision.
- Her decisions still needed: marks per experiment and the roll-up into Component 1, sign-off, mini-project / model exam.
