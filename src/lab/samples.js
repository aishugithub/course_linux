// Sample session logs for the demo, recorded with `script` in a real bash (WSL Ubuntu), typed
// key by key by tools/logs/drive_session.py. The names are made up; no student data.
// Files: samples/expNN_<id>.txt, loaded only when a sample is clicked.
const FILES = import.meta.glob("./samples/*.txt", { query: "?raw", import: "default" });
const sample = (exp, id, label, note) => ({ id, label, note, load: FILES[`./samples/${exp}_${id}.txt`] });

export const SAMPLES = {
  LabExp1: [
    sample("exp01", "priya_s", "Priya", "all programs, a few typos and errors on the way"),
    sample("exp01", "arun_k", "Arun", "Program 2 not finished, a line cancelled with Ctrl+C"),
    sample("exp01", "meena_r", "Meena", "narrow window, one pasted line, an extra command"),
  ],
  LabExp2: [
    sample("exp02", "priya_s", "Priya", "all programs, a wrong folder name put right, two errors"),
    sample("exp02", "arun_k", "Arun", "typed > in place of >>, Programs 3 and 4 not finished"),
    sample("exp02", "meena_r", "Meena", "all programs with her own folder and file names"),
  ],
  LabExp3: [
    sample("exp03", "priya_s", "Priya", "all programs, a wrong file name and a wrong word on the way"),
    sample("exp03", "arun_k", "Arun", "quit vi without saving once, nano in place of Emacs, three steps missing"),
    sample("exp03", "meena_r", "Meena", "all programs with her own folder and file names, vim in place of vi"),
  ],
  LabExp4: [
    sample("exp04", "priya_s", "Priya", "all programs, ./hello.sh tried once before chmod"),
    sample("exp04", "arun_k", "Arun", "cut without -d, chmod 660 in place of 600, Program 3 not finished"),
    sample("exp04", "meena_r", "Meena", "all programs with her own files and search words"),
  ],
  LabExp5: [
    sample("exp05", "priya_s", "Priya", "all programs, conda typed once before it was switched on"),
    sample("exp05", "arun_k", "Arun", "conda-forge left out, seqkit stats typed in the wrong folder"),
    sample("exp05", "meena_r", "Meena", "all programs with her own folder names, conda switched on once"),
  ],
  LabExp6: [
    sample("exp06", "priya_s", "Priya", "all programs, a missing quote put right, ./hello.sh tried once before chmod"),
    sample("exp06", "arun_k", "Arun", "./hello.sh never allowed to run, divided by 0, no wildcard script"),
    sample("exp06", "meena_r", "Meena", "all programs with her own script names, sh in place of bash once"),
  ],
  LabExp7: [
    sample("exp07", "priya_s", "Priya", "all programs and every branch, one run with no number typed"),
    sample("exp07", "arun_k", "Arun", "no spaces inside [ ] at first, some branches never tried, no blood sugar script"),
    sample("exp07", "meena_r", "Meena", "all programs with her own script names, branches in another order"),
  ],
  LabExp8: [
    sample("exp08", "priya_s", "Priya", "all programs, done forgotten once, a codon in small letters"),
    sample("exp08", "arun_k", "Arun", "an endless loop stopped with Ctrl+C and put right, one codon result missing"),
    sample("exp08", "meena_r", "Meena", "all programs with her own script names and numbers"),
  ],
  LabExp9: [
    sample("exp09", "priya_s", "Priya", "all programs, a function called before it was made"),
    sample("exp09", "arun_k", "Arun", "a missing } put right, a comma in place of a decimal point, no banner"),
    sample("exp09", "meena_r", "Meena", "all programs with her own script names, patients and titles"),
  ],
  LabExp10: [
    sample("exp10", "priya_s", "Priya", "all programs, a wrong FASTA file name on the way"),
    sample("exp10", "arun_k", "Arun", "a wrong file name after <, no RNA script, one file test missing"),
    sample("exp10", "meena_r", "Meena", "all programs with her own files and patients"),
  ],
};

// The lab day shown in the demo: the day these samples were recorded.
export const SAMPLE_DAYS = { LabExp1: "2026-12-16", LabExp2: "2026-12-23", LabExp3: "2026-12-23", LabExp4: "2026-12-23", LabExp5: "2026-12-23",
  LabExp6: "2026-12-24", LabExp7: "2026-12-24", LabExp8: "2026-12-24", LabExp9: "2026-12-24", LabExp10: "2026-12-24" };
