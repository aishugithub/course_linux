// ── What the log checker and the pages need to know per experiment, beyond the manual's programs ──
// prep   command lines that get files ready for a program. They are recognised (and teach the checker
//        the student's own file names) but not required: the same file can be made in other ways.
//        { program: index in programs.js, command }
// names  shown on the Record page: what the student may name in their own way.
// onTheWay a cd that is not needed when the next command reaches the same files from another folder.
// refused commands the manual runs to show that they are not allowed ("Permission denied" is the right result).
// before shown on the Record page: things to do before or during the programs.
const SCRIPT_NAMES = "Your own script names, values and patients are welcome. Keep using the same script name once you have chosen it. Keep the wording of the manual's messages: the checker knows a script by what it prints.";
const SCRIPT_CHECK = { text: "A script counts when it runs without an error and prints its result. Write it in any editor, or with cat > name.sh; how you typed it is not checked." };

export const EXP_RULES = {
  1: { names: "Your own text and numbers are welcome (for example in echo and expr)." },
  2: {
    prep: [{ program: 3, command: "cat > patients.txt" }],
    names: "Your own folder and file names are welcome (for example mylab in place of biolab). Keep using the same name once you have chosen it. Your own sequences and patients are fine too.",
    before: [
      { text: "Before Program 4, type the patient file (six lines). Press Enter after the last line, then Ctrl + D to save it:", cmd: "cat > patients.txt", prompt: "you@cloudshell:~/biolab$" },
    ],
  },
  3: {
    names: "Your own notes, sequence and file names are welcome. Keep using the same name once you have chosen it.",
    before: [
      { text: "What you type inside vi, Emacs and man is not checked, because they fill the whole screen. So always show your file with cat after you have saved it. An empty file does not count." },
      { text: "If man or whatis finds nothing, do the one-time set-up of the first lab (in your lab manual), then open a new Cloud Shell session." },
    ],
  },
  4: {
    refused: ["cat /etc/shadow"],
    names: "Your own file names, your own patients and your own search words are welcome. A search that finds nothing does not count.",
    before: [
      { text: "cat /etc/shadow must answer “Permission denied”: that is the right result, because a normal user may not read it." },
    ],
  },
  5: {
    onTheWay: ["cd ~/biolab"],
    names: "The folder names may be your own.",
    before: [
      { text: "The download and the two installs take some minutes and print little or nothing. Wait until the prompt ($) is back before you type the next command." },
      { text: "After source, the prompt starts with (base): conda is on. It stays on until you close the terminal, so in Programs 2 and 3 you need source again only if (base) is gone." },
    ],
  },
  6: {
    names: SCRIPT_NAMES,
    before: [
      SCRIPT_CHECK,
      { text: "./hello.sh works only after you have given yourself permission to run it:", cmd: "chmod u+x hello.sh", prompt: "you@cloudshell:~/biolab$" },
      { text: "Run the wildcard script from the folder that holds your dna folder." },
    ],
  },
  7: {
    names: SCRIPT_NAMES,
    before: [
      SCRIPT_CHECK,
      { text: "Run each script once for every answer it can give, with a different value each time: the pulse and BMI scripts twice, the blood pressure script three times, the blood sugar script four times. The order does not matter." },
      { text: "The BMI script needs the calculator bc. If Linux says “bc: command not found”, do the one-time set-up of the first lab (in your lab manual)." },
    ],
  },
  8: {
    names: SCRIPT_NAMES,
    before: [
      SCRIPT_CHECK,
      { text: "Run the codon script three times: once with the START codon, once with a STOP codon, and once with a codon that is not in your table." },
      { text: "If a while loop never ends, press Ctrl + C to stop it, put the script right and run it again." },
    ],
  },
  9: {
    names: SCRIPT_NAMES,
    before: [
      SCRIPT_CHECK,
      { text: "The BMI function needs the calculator bc. If Linux says “bc: command not found”, do the one-time set-up of the first lab (in your lab manual)." },
    ],
  },
  10: {
    names: SCRIPT_NAMES,
    before: [
      SCRIPT_CHECK,
      { text: "These scripts use the patient file and the FASTA files you made in Experiment 2. Go to the folder that holds them first." },
      { text: "Run the file test script three times: with the name of a file, the name of a folder, and a name that does not exist." },
    ],
  },
};
