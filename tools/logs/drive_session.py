# Makes a REALISTIC `script` session log by typing into a real bash, key by key, the way a
# student would: typos fixed with Backspace, the Left arrow, Up-arrow history, Tab completion,
# Ctrl+C, a pasted line, a "command not found" and a retry. Runs inside WSL as the student user.
#   python3 drive_session.py <expNN> <user> <output.txt>
# Called by make_sample_logs.sh, which creates the throwaway users first.
import os, pty, sys, time, select, fcntl, termios, struct, re, shutil

KEYS = {"BS": "\x7f", "LEFT": "\x1b[D", "RIGHT": "\x1b[C", "UP": "\x1b[A", "TAB": "\t",
        "^C": "\x03", "^L": "\x0c", "^D": "\x04", "^O": "\x0f", "^X": "\x18", "ENTER": "\r", "END": "\x05", "HOME": "\x01"}

# A Cloud Shell-like prompt: user@cloudshell:~ (project)$   (to be checked against the real one)
PROMPT = r'''
__fh_proj() { [ -n "$DEVSHELL_PROJECT_ID" ] && printf ' (%s)' "$DEVSHELL_PROJECT_ID"; }
PS1='\[\e]0;\u@cloudshell: \w\a\]\[\033[01;32m\]\u@cloudshell\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\[\033[01;33m\]$(__fh_proj)\[\033[00m\]$ '
'''

# Each step is typed key by key; {KEY} is a special key, {PASTE:text} pastes text (bracketed paste).
SCENARIOS = {"exp01": {
    # Careful student: every program of Exp 1, with typos fixed on the way and one error + retry.
    "priya_s": dict(cols=100, project="", steps=[
        'echo "Hello, Lni{BS}{BS}inux!"{ENTER}',
        'whoam{TAB}{ENTER}',
        'PWD{ENTER}',                          # Linux is case-sensitive: command not found
        'pwd{ENTER}',
        'unmae{BS}{BS}{BS}ame{ENTER}',
        'echo $SHEL{ENTER}',                   # wrong variable: prints an empty line
        '{UP}L{ENTER}',                        # Up arrow brings it back; add the missing L
        'ls{ENTER}',
        'ls -a{ENTER}',
        'echo Welcome to the Linux lab{ENTER}',
        'expr 72+8{ENTER}',                    # no spaces: expr just prints 72+8
        'expr 72 + 8{ENTER}',
        'expr 15 \\* 4{ENTER}',
    ]),
    # Partial work: Program 1 done, Program 2 started but expr never right; Ctrl+C and clear used.
    "arun_k": dict(cols=80, project="", steps=[
        'ehco "Hello, Linux!"{ENTER}',         # typo: command not found
        'echo "Hello, Linux!"{ENTER}',
        'whoami{ENTER}',
        'pwd{ENTER}',
        'uname{ENTER}',
        'echo $SHELL{ENTER}',
        'clear{ENTER}',
        'ls -l -{^C}',                          # gave up on this line: not run
        'ls{ENTER}',
        'ls -a{ENTER}',
        'expr 72 +8{ENTER}',                   # error: syntax error
        'expr 15 * 4{ENTER}',                  # unescaped * : a wildcard, not multiply
    ]),
    # Narrow window and a Cloud Shell project in the prompt: long lines wrap. Edits in the
    # middle of a line with the Left arrow, and one command pasted instead of typed.
    "meena_r": dict(cols=60, project="bio-lab-2026", steps=[
        'echo "Hello, Linux! This is Meena from B.Sc. Bioinformatics, first year"{ENTER}',
        'whoami{ENTER}',
        'pwd{ENTER}',
        'uname{ENTER}',
        'echo $SHLL{LEFT}{LEFT}E{ENTER}',     # fixes the missing E in the middle of the line
        'ls{ENTER}',
        'ls -a{ENTER}',
        '{PASTE:echo Welcome to the Linux lab}{ENTER}',
        'expr 72 + 8{ENTER}',
        'expr 15 \\* 4{ENTER}',
        'date{ENTER}',                         # an extra command, not in the manual
    ]),
},
"exp02": {
    # Everything done with the manual's names: a wrong folder name removed and made again, a typo in
    # rmdir, Tab completion, and the patient file typed with cat > and Ctrl+D.
    "priya_s": dict(cols=100, project="", steps=[
        'cd ~{ENTER}',
        'mkdir bioalb{ENTER}',                 # wrong name: remove it and make the right one
        'rmdir bioalb{ENTER}',
        'mkdir biolab{ENTER}',
        'cd bio{TAB}{ENTER}',
        'pwd{ENTER}',
        'mkdir dna protein results{ENTER}',
        'ls{ENTER}',
        'cd dna{ENTER}',
        'pwd{ENTER}',
        'cd..{ENTER}',                         # no space: command not found
        'cd ..{ENTER}',
        'rmdir protien{ENTER}',                # typo: no such directory
        'rmdir protein{ENTER}',
        'ls{ENTER}',
        'touch notes.txt{ENTER}',
        'ls{ENTER}',
        'echo ">seq1 sample DNA" > dna/seq1.fasta{ENTER}',
        'echo "ATGCGTACGTTAGC" >> dna/seq1.fasta{ENTER}',
        'echo ">seq2 sample DNA" > dna/seq2.fasta{ENTER}',
        'echo "ATGAAACCCGGGTTTTAG" >> dna/seq2.fasta{ENTER}',
        'cat dna/seq1.fasta{ENTER}',
        'ls dna{ENTER}',
        'cp dna/seq1.fasta results/{ENTER}',
        'cp dna/seq1.fasta dna/seq1_copy.fasta{ENTER}',
        'ls dna{ENTER}',
        'mv dna/seq1_copy.fasta results/backup.fasta{ENTER}',
        'ls dna results{ENTER}',
        'rm results/backup.fasta{ENTER}',
        'ls results{ENTER}',
        'cat > patients.txt{ENTER}Ravi 45 O+ 110{ENTER}Meena 30 A+ 95{ENTER}Arun 52 B+ 160{ENTER}Sara 25 O+ 88{ENTER}John 60 AB+ 210{ENTER}Devi 38 B+ 130{ENTER}{^D}',
        'cat patients.txt{ENTER}',
        'head -n 3 patients.txt{ENTER}',
        'tail -n 2 patients.txt{ENTER}',
        'wc -l patients.txt{ENTER}',
        'wc patients.txt{ENTER}',
    ]),
    # Partial work: > used twice, so the header of seq1 was lost and >> never typed for it; the backup
    # is not moved or deleted; the patient file is not made.
    "arun_k": dict(cols=80, project="", steps=[
        'cd ~{ENTER}',
        'mkdir biolab{ENTER}',
        'pwd{ENTER}',
        'cd biolab{ENTER}',
        'mkdir dna protein results{ENTER}',
        'ls{ENTER}',
        'cd dna{ENTER}',
        'pwd{ENTER}',
        'cd ..{ENTER}',
        'rmdir protein{ENTER}',
        'ls{ENTER}',
        'touch notes.txt{ENTER}',
        'ls{ENTER}',
        'echo ">seq1 sample DNA" > dna/seq1.fasta{ENTER}',
        'echo "ATGCGTACGTTAGC" > dna/seq1.fasta{ENTER}',      # > again: the header is overwritten
        'echo ">seq2 sample DNA" > dna/seq2.fasta{ENTER}',
        'echo "ATGAAACCCGGGTTTTAG" >> dna/seq2.fasta{ENTER}',
        'cat dna/seq1.fasta{ENTER}',
        'ls dna{ENTER}',
        'cp dna/seq1.fasta{ENTER}',                           # where to? missing destination
        'cp dna/seq1.fasta results/{ENTER}',
        'cp dna/seq1.fasta dna/seq1_copy.fasta{ENTER}',
        'ls dna{ENTER}',
        'cat patients.txt{ENTER}',                            # not made yet: no such file
    ]),
    # Everything done with her own folder and file names, folders made one by one, some commands
    # given from inside another folder, a narrow window and a project in the prompt.
    "meena_r": dict(cols=60, project="bio-lab-2026", steps=[
        'cd{ENTER}',
        'mkdir mygenome{ENTER}',
        'cd mygenome{ENTER}',
        'pwd{ENTER}',
        'mkdir genes{ENTER}',
        'mkdir proteins{ENTER}',
        'mkdir output{ENTER}',
        'ls{ENTER}',
        'cd genes{ENTER}',
        'pwd{ENTER}',
        'cd ..{ENTER}',
        'rmdir proteins{ENTER}',
        'ls{ENTER}',
        'touch diary.txt{ENTER}',
        'ls{ENTER}',
        'echo ">BRCA1 part of a gene, typed by Meena" > genes/brca1.fasta{ENTER}',
        'echo "ATGGATTTATCTGCTCTTCG" >> genes/brca1.fasta{ENTER}',
        'cd genes{ENTER}',
        'echo ">TP53 part of a gene" > tp53.fasta{ENTER}',      # same file, from inside the folder
        'echo "ATGGAGGAGCCGCAGTCAGA" >> tp53.fasta{ENTER}',
        'cat brca1.fasta{ENTER}',
        'cd ..{ENTER}',
        'ls genes{ENTER}',
        'cp genes/brca1.fasta output{ENTER}',
        'cp genes/brca1.fasta genes/copy.fasta{ENTER}',
        'ls genes{ENTER}',
        'mv genes/copy.fasta output/old.fasta{ENTER}',
        'ls genes output{ENTER}',
        'rm output/old.fasta{ENTER}',
        'ls output{ENTER}',
        'cat > ward.txt{ENTER}Latha 41 O- 101{ENTER}Kumar 36 A+ 99{ENTER}Nila 29 B+ 140{ENTER}{^D}',
        'cat ward.txt{ENTER}',
        'head -2 ward.txt{ENTER}',
        'tail -n 1 ward.txt{ENTER}',
        'wc -l ward.txt{ENTER}',
        'wc ward.txt{ENTER}',
    ]),
},
# Test recordings only (tools/logs/fixtures), for the script programs of Experiments 6 and 7.
"exp06": {
    "priya_s": dict(cols=100, project="", steps=[
        'mkdir -p ~/biolab/dna; cd ~/biolab{ENTER}',
        'touch dna/seq1.fasta dna/seq2.fasta{ENTER}',
        'nano first.sh{ENTER}',                               # her own file name, typed in nano
        '#!/bin/bash{ENTER}echo "Hello! Welcome to Linux Shell Scripting."{ENTER}echo "Today we learn output statements{ENTER}printf "Course : %s\\n" "CBS23SLU03"{ENTER}printf "Credit : %d\\n" 1{ENTER}{^O}{ENTER}{^X}',
        'bash first.sh{ENTER}',                               # a quote is missing: syntax error
        'cat > first.sh{ENTER}#!/bin/bash{ENTER}echo "Hello! Welcome to Linux Shell Scripting."{ENTER}echo "Today we learn output statements."{ENTER}printf "Course : %s\\n" "CBS23SLU03"{ENTER}printf "Credit : %d\\n" 1{ENTER}{^D}',
        'bash first.sh{ENTER}',
        './first.sh{ENTER}',                                  # not executable yet: permission denied
        'chmod +x first.sh{ENTER}',
        './first.sh{ENTER}',
        'cat > details.sh{ENTER}course="Linux Shell Scripting"{ENTER}read -p "Enter your name: " name{ENTER}read -p "Enter your department: " dept{ENTER}echo "Name       : $name"{ENTER}echo "Department : $dept"{ENTER}echo "Course     : $course"{ENTER}{^D}',
        'bash details.sh{ENTER}', 'Priya{ENTER}', 'Bioinformatics{ENTER}',
        'cat > wild.sh{ENTER}echo "nothing like the manual"{ENTER}{^D}',
        'bash wild.sh{ENTER}',                                # runs, but prints something else
    ]),
},
"exp07": {
    "arun_k": dict(cols=80, project="", steps=[
        'cat > pulse.sh{ENTER}read -p "Enter pulse rate (beats per minute): " pulse{ENTER}if [ $pulse -gt 100 ]{ENTER}then{ENTER}echo "Pulse is high - please rest and check again."{ENTER}fi{ENTER}echo "Thank you."{ENTER}{^D}',
        'bash pulse.sh{ENTER}', '{ENTER}',                    # nothing typed: [: -gt: unary operator expected
        'bash pulse.sh{ENTER}', '64{ENTER}',
        'bash pulse.sh{ENTER}', '130{ENTER}',
        'cat > bmi.sh{ENTER}read -p "Enter weight in kg: " w{ENTER}read -p "Enter height in metres: " h{ENTER}bmi=$(echo "scale=2; $w / ($h * $h)" | bc){ENTER}echo "BMI = $bmi"{ENTER}if [ $(echo "$bmi < 25" | bc) -eq 1 ]{ENTER}then{ENTER}echo "Normal range"{ENTER}else{ENTER}echo "Above the normal range"{ENTER}fi{ENTER}{^D}',
        'bash bmi.sh{ENTER}', '90{ENTER}', '1.6{ENTER}',      # only the branch above normal is tried
        'bash bmi.sh{ENTER}', '95{ENTER}', '1.7{ENTER}',
    ]),
},
}


def keys_of(step):
    out = []
    for m in re.finditer(r"\{PASTE:([^}]*)\}|\{([A-Z^]+)\}|(.)", step, re.S):
        if m.group(1) is not None:
            out.append(("paste", "\x1b[200~" + m.group(1) + "\x1b[201~"))
        elif m.group(2):
            out.append(("key", KEYS[m.group(2)]))
        else:
            out.append(("key", m.group(3)))
    return out


def drain(fd, quiet=0.35, limit=8.0):
    data, end = b"", time.time() + limit
    while time.time() < end:
        r, _, _ = select.select([fd], [], [], quiet)
        if not r:
            break
        try:
            chunk = os.read(fd, 65536)
        except OSError:
            break
        if not chunk:
            break
        data += chunk
    return data


def main(exp, name, out_path):
    sc = SCENARIOS[exp][name]
    home = os.path.expanduser("~")
    rc = os.path.join(home, ".bashrc")
    if "__fh_proj" not in open(rc).read():
        with open(rc, "a") as f:
            f.write(PROMPT)
    shutil.rmtree(os.path.join(home, "records"), ignore_errors=True)
    env = {"HOME": home, "USER": name, "LOGNAME": name, "SHELL": "/bin/bash", "TERM": "xterm-256color",
           "LANG": "C.UTF-8", "PATH": "/usr/local/bin:/usr/bin:/bin", "TZ": "Asia/Kolkata"}
    if sc["project"]:
        env["DEVSHELL_PROJECT_ID"] = sc["project"]
    pid, fd = pty.fork()
    if pid == 0:
        os.chdir(home)
        os.execve("/bin/bash", ["bash", "-i"], env)
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", 30, sc["cols"], 0, 0))
    drain(fd, 0.8)
    steps = ["mkdir -p ~/records{ENTER}", f"script ~/records/{exp}.txt{{ENTER}}"] + sc["steps"] + ["exit{ENTER}", "exit{ENTER}"]
    for step in steps:
        for kind, k in keys_of(step):
            os.write(fd, k.encode())
            time.sleep(0.05 if kind == "key" else 0.15)
            drain(fd, 0.02, 0.2)
        drain(fd, 0.5)
    try:
        os.waitpid(pid, 0)
    except ChildProcessError:
        pass
    shutil.copy(os.path.join(home, "records", exp + ".txt"), out_path)
    print("wrote", out_path)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
