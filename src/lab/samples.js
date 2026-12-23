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
};

// The lab day shown in the demo: the day these samples were recorded.
export const SAMPLE_DAYS = { LabExp1: "2026-12-16", LabExp2: "2026-12-23" };
