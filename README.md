# Foothold Linux — lab notebook for Linux Shell Scripting (CBS23SLU03)

The lab observation notebook of the Linux Shell Scripting skill course (B.Sc. (Hons) Bioinformatics,
2026-27). Students work in Google Cloud Shell. For each experiment they:

- **record** the class session with `script ~/records/expNN.txt` and **upload** the file: the site replays it
  like a terminal and reports which programs of the lab manual ran successfully (retries count as effort,
  never against them);
- take a short **command test**, typed from memory with pasting blocked, marked automatically.

Built from Foothold Java's shell and lab machinery (`labRecord`, `defaultOff`, LabEvents, roster and
password logins). Status: **Experiment 1 demo**, no backend yet. See `docs/LAB_STATUS.md`.

| Path | What it is |
|---|---|
| `config/course.config.js` | the LAB module and its experiments |
| `src/lab/LinuxLabPage.jsx` | one experiment page: Record · Command test · Upload log · Marks |
| `src/lab/logcheck.js` | the session-log checker (terminal replay + program matching) |
| `src/lab/cmdtest.js` | command-test questions and marking |
| `src/lab/programs.js` | GENERATED from the lab manual's `content.py` (slim) by `tools/export_programs.py` |
| `src/lab/samples/` | sample logs recorded in WSL by `tools/logs/` |
| `*.gs` | Google Apps Script backend copied from Foothold Java: **not adapted yet** |

Local demo: `npx vite --port 5176`, open http://localhost:5176/course_linux/ .
Tests: `node tools/logs/test_logcheck.mjs` and `node tools/logs/test_cmdtest.mjs`.
