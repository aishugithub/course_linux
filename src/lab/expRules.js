// ── What the log checker and the pages need to know per experiment, beyond the manual's programs ──
// prep   command lines that get files ready for a program. They are recognised (and teach the checker
//        the student's own file names) but not required: the same file can be made in other ways.
//        { program: index in programs.js, command }
// names  shown on the Record page: what the student may name in their own way.
// unsure an answer the command test sends to the teacher (hint on the demo's marks page).
// before shown on the Record page: things to do before or during the programs.
export const EXP_RULES = {
  1: { unsure: "uname -a", names: "Your own text and numbers are welcome (for example in echo and expr)." },
  2: {
    unsure: "rename notes.txt lab2.txt",
    prep: [{ program: 3, command: "cat > patients.txt" }],
    names: "Your own folder and file names are welcome (for example mylab in place of biolab). Keep using the same name once you have chosen it. Your own sequences and patients are fine too.",
    before: [
      { text: "Before Program 4, type the patient file (six lines). Press Enter after the last line, then Ctrl + D to save it:", cmd: "cat > patients.txt", prompt: "you@cloudshell:~/biolab$" },
    ],
  },
};
