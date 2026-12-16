// Sample session logs for the demo, recorded with `script` in a real bash (WSL Ubuntu), typed
// key by key by tools/logs/drive_session.py. The names are made up; no student data.
import priya from "./samples/exp01_priya_s.txt?raw";
import arun from "./samples/exp01_arun_k.txt?raw";
import meena from "./samples/exp01_meena_r.txt?raw";

export const SAMPLES = {
  LabExp1: [
    { id: "priya_s", label: "Priya", note: "all programs, a few typos and errors on the way", text: priya },
    { id: "arun_k", label: "Arun", note: "Program 2 not finished, a line cancelled with Ctrl+C", text: arun },
    { id: "meena_r", label: "Meena", note: "narrow window, one pasted line, an extra command", text: meena },
  ],
};
