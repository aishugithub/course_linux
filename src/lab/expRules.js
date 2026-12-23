// ── What the log checker and the pages need to know per experiment, beyond the manual's programs ──
// prep   command lines that get files ready for a program. They are recognised (and teach the checker
//        the student's own file names) but not required: the same file can be made in other ways.
//        { program: index in programs.js, command }
// names  shown on the Record page: what the student may name in their own way.
// unsure an answer the command test sends to the teacher (hint on the demo's marks page).
// onTheWay a cd that is not needed when the next command reaches the same files from another folder.
// refused commands the manual runs to show that they are not allowed ("Permission denied" is the right result).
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
  3: {
    unsure: "cd ../../biolab/results",
    names: "Your own notes, sequence and file names are welcome. Keep using the same name once you have chosen it.",
    before: [
      { text: "What you type inside vi, Emacs and man is not checked, because they fill the whole screen. So always show your file with cat after you have saved it. An empty file does not count." },
      { text: "If man or whatis finds nothing, do the one-time set-up of the first lab (in your lab manual), then open a new Cloud Shell session." },
    ],
  },
  4: {
    unsure: "chmod go-r patients.txt",
    refused: ["cat /etc/shadow"],
    names: "Your own file names, your own patients and your own search words are welcome. A search that finds nothing does not count.",
    before: [
      { text: "cat /etc/shadow must answer “Permission denied”: that is the right result, because a normal user may not read it." },
    ],
  },
  5: {
    unsure: "conda activate",
    onTheWay: ["cd ~/biolab"],
    names: "The folder names may be your own.",
    before: [
      { text: "The download and the two installs take some minutes and print little or nothing. Wait until the prompt ($) is back before you type the next command." },
      { text: "After source, the prompt starts with (base): conda is on. It stays on until you close the terminal, so in Programs 2 and 3 you need source again only if (base) is gone." },
    ],
  },
};
