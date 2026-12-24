# Foothold Linux: rules for this repo

The decisions behind this site are in the course folder's CLAUDE.md, section "Foothold Linux: lab observation and
continuous-assessment tool": `C:\Users\Aishwarya\OneDrive\SRET 2026-27\EVEN SEM\course_Linux_Shell\CLAUDE.md`.
Read it first. Status and open questions: `docs/LAB_STATUS.md`. Load the skill `foothold-lesson-builder`
before shell work (the shell pages use the Foothold cream brand; lab pages use `src/kit/theme.js`).

- **The lab manual is the single source of programs.** Never hand-edit `src/lab/programs.js`; re-run
  `python tools/export_programs.py "<course folder>/_build/lab_manual"` after `content.py` changes (slim edition).
- **Per experiment:** `src/lab/LabExpN.jsx` (3 lines), a unit in `config/course.config.js`, questions in the private
  `LabAnswers.gs` (next rule), notes and special rules (`prep`, `refused`, `onTheWay`) in `expRules.js`, three scenarios in `tools/logs/drive_session.py` recorded with
  `make_sample_logs.sh expNN`, entries in `samples.js`, and cases in
  `test_logcheck.mjs` and the private `test_answers.mjs`.
- **Matching** (`src/lab/runmatch.js`): a name of the student's own stands for one manual name all through the log.
  Scripts need the run command plus at least half of the manual script's wording; a program the manual runs
  several times needs each of those results.
- **THE COMMAND TESTS' QUESTIONS AND ANSWERS NEVER GO INTO THIS REPO (professor, 2026-12-24): it is public, and so is the built
  site.** They are in `LabAnswers.gs`, kept in a private folder outside the repo with its own checks (`test_answers.mjs`), and
  pasted into her Apps Script project. No real question, accepted form or reason line in code, comments, tests, docs, commit
  messages or the demo; both file names are in `.gitignore`.
- **Google does the marking.** One source: `src/lab/shellwords.js` + `src/lab/cmdmark.js` (logic only) → `CmdMark.gs`, made by
  `node tools/build-cmdmark.mjs` after every change (then she pastes CmdMark.gs again). A student is sent the question texts of an
  open experiment, then right / not right with the reason line; only a teacher account gets the key.
- **Command tests are drafted by Claude and reviewed by the professor.** Every question lists accepted forms, known wrong forms
  with a one-line reason, and related commands that go to the teacher. For each new rule add a made-up case to
  `tools/logs/test_cmdmark.mjs` and the real one to the private test. The demo has two made-up examples (`demoTest.js`).
- **Retries are effort, never penalised.** The checker may count and show them; marks come only from programs
  that ran successfully.
- **Marks are DRAFT** (`DRAFT_MARKS` in `src/lab/labStore.js`) until the professor decides them; keep the label.
- **No student data in the repo** (it will be public). Sample logs use made-up users created and deleted by
  `tools/logs/make_sample_logs.sh` (run as root in WSL).
- **Demo mode** = no `FOOTHOLD_GAS_URL` (`config/site.js`): everything shown, nothing sent. Keep it working.
- Before every commit: `node tools/logs/test_logcheck.mjs`, `node tools/logs/test_cmdmark.mjs`, `node tools/test-lab-records.cjs`,
  the private `node test_answers.mjs <this repo>`, `npx vite build`,
  and click through the changed experiment in the preview pane.
- No Claude/AI attribution in commits or PRs.
- **Teacher account (professor, 2026-12-17):** copy it from Foothold Java once built there (design: course_java
  CLAUDE.md, "Teacher account"; Role column set only from the Sheet's Foothold menu). Linux extras: a teacher
  sees the command-test answers, the demo's accept/reject panel becomes her real panel, and log upload is
  optional for her. Build it together with the backend.
