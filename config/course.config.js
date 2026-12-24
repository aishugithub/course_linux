// ============================================================
//  COURSE CONFIG — Foothold Linux: the lab observation notebook of
//  CBS23SLU03 Linux Shell Scripting (B.Sc. (Hons) Bioinformatics, 2026-27).
//  Built from Foothold Java's shell and its lab machinery (2026-12-16).
//
//  `hook`  — the two attention lines at the top of the Dashboard.
//  `blurb` — one line per module and per unit on the Dashboard.
//  `label` — optional module chip text on the Dashboard.
//  `labRecord` — marks the lab module: its units are all mandatory lab work,
//            counted on their own (not in the course %).
//  `defaultOff` — on a module or a unit: hidden from students until the
//            teacher switches it on in the Sheet's admin console. (In the local
//            demo, with no backend, everything is shown: config/site.js.)
//
//  Experiment titles: the professor's 10-experiment list (course plan 2026-27).
//  Built so far: Experiments 1 to 5 (demo; 3 to 5 are waiting for her review).
// ============================================================

import SITE from "./site.js";

const COURSE_CONFIG = {

  courseId:    "course_linux",
  courseTitle: "Linux Shell Scripting Lab",
  subtitle:    "Record it, upload it, know it by heart",
  batch:       "2026-2027",

  edition:     SITE.edition,

  credit: {
    text: "Foothold Linux lab notebook by Aishwarya S.",
    url:  "",
  },

  certificate: {
    signer:     SITE.signer,
    signerRole: SITE.signerRole,
  },

  // No "for teachers" invitation on this site (see src/shell/Teachers.jsx).
  adoption: { invite: false },

  hook: {
    line1: "Every genome pipeline in the world starts at a blinking prompt.",
    line2: "Run it in Cloud Shell, upload your session, then prove you know the commands without looking.",
  },

  modules: [
    {
      moduleId:    "LAB",
      moduleTitle: "Linux Shell Scripting Laboratory",
      label:       "LAB",
      icon:        "",
      labRecord:   true,
      defaultOff:  true,
      blurb: "One page per experiment: record your Cloud Shell session, upload the log, and take the command test.",
      units: [
        { unitId: "LabExp1", title: "Getting Started with Linux: the Terminal and Basic Commands", defaultOff: true,
          blurb: "whoami, pwd, uname, ls -a, echo and expr: your first conversation with Linux." },
        { unitId: "LabExp2", title: "Directories and Files: File Management", defaultOff: true,
          blurb: "mkdir, cd, cp, mv, rm, head and wc: build the folder every later lab lives in." },
        { unitId: "LabExp3", title: "Editors (vi / vim, Emacs), the man Page, Directory Structure, Path and Environment Variables", defaultOff: true,
          blurb: "vi, Emacs, man, absolute and relative paths, $HOME and $PATH: write files and find your way around." },
        { unitId: "LabExp4", title: "Linux Users, File Permissions, Pipes and Filters (grep and sort)", defaultOff: true,
          blurb: "chmod, grep, sort and the pipe: decide who may read your data, then search it." },
        { unitId: "LabExp5", title: "Installing and Configuring Bioinformatics Software", defaultOff: true,
          blurb: "wget, conda, Bioconda and SeqKit: install a real bioinformatics tool and use it on your sequences." },
        { unitId: "LabExp6", title: "First Shell Scripts: Output Statements, Variables, Runtime Input, Operators and Wildcards", defaultOff: true,
          blurb: "echo, printf, read, $(( )) and *: put your commands in a file and run them all with one word." },
        { unitId: "LabExp7", title: "Conditional Statements: Simple if, if-else, Nested if and if-else-if Ladder", defaultOff: true,
          blurb: "if, elif, else and fi: scripts that read a pulse, a BMI or a blood sugar and decide what to say." },
        { unitId: "LabExp8", title: "Looping Statements and the Case Statement: for, while and case", defaultOff: true,
          blurb: "for, while and case: print a table, watch bacteria double, translate a codon." },
        { unitId: "LabExp9", title: "Functions: Creating, Passing Parameters, Returning Values and Nested Functions", defaultOff: true,
          blurb: "name() { }, $1 and $( ): write a step once, then call it by name for every patient." },
        { unitId: "LabExp10", title: "File Handling: Reading and Writing Sequence Files and File Test Operators", defaultOff: true,
          blurb: ">, >>, while read, tr and -f: read FASTA files, count bases, turn DNA into RNA." },
      ],
    },
  ],
};

export default COURSE_CONFIG;
