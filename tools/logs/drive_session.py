# Makes a REALISTIC `script` session log by typing into a real bash, key by key, the way a
# student would: typos fixed with Backspace, the Left arrow, Up-arrow history, Tab completion,
# Ctrl+C, a pasted line, a "command not found" and a retry. Runs inside WSL as the student user.
#   python3 drive_session.py <expNN> <user> <output.txt>
# Called by make_sample_logs.sh, which creates the throwaway users first.
import os, pty, sys, time, select, fcntl, termios, struct, re, shutil, subprocess

KEYS = {"BS": "\x7f", "LEFT": "\x1b[D", "RIGHT": "\x1b[C", "UP": "\x1b[A", "TAB": "\t",
        "^C": "\x03", "^L": "\x0c", "^D": "\x04", "^S": "\x13", "ESC": "\x1b", "^O": "\x0f", "^X": "\x18", "ENTER": "\r", "END": "\x05", "HOME": "\x01"}

# A Cloud Shell-like prompt: user@cloudshell:~ (project)$   (to be checked against the real one)
PROMPT = r'''
__fh_proj() { [ -n "$DEVSHELL_PROJECT_ID" ] && printf ' (%s)' "$DEVSHELL_PROJECT_ID"; }
PS1='\[\e]0;\u@cloudshell: \w\a\]\[\033[01;32m\]\u@cloudshell\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\[\033[01;33m\]$(__fh_proj)\[\033[00m\]$ '
'''

# What the earlier experiments left behind: the manual's folder, or Meena's own.
BIOLAB = """mkdir -p ~/biolab/dna ~/biolab/results; cd ~/biolab; touch notes.txt
printf '>seq1 sample DNA\\nATGCGTACGTTAGC\\n' > dna/seq1.fasta
printf '>seq2 sample DNA\\nATGAAACCCGGGTTTTAG\\n' > dna/seq2.fasta
printf 'Ravi 45 O+ 110\\nMeena 30 A+ 95\\nArun 52 B+ 160\\nSara 25 O+ 88\\nJohn 60 AB+ 210\\nDevi 38 B+ 130\\n' > patients.txt"""
MYGENOME = """mkdir -p ~/mygenome/genes ~/mygenome/output; cd ~/mygenome; touch diary.txt
printf '>BRCA1 part of a gene\\nATGGATTTATCTGCTCTTCG\\n' > genes/brca1.fasta
printf '>TP53 part of a gene\\nATGGAGGAGCCGCAGTCAGA\\n' > genes/tp53.fasta
printf 'Latha 41 O- 101\\nKumar 36 A+ 99\\nNila 29 B+ 140\\n' > ward.txt"""
MINIFORGE = "https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Linux-x86_64.sh"

# Each step is typed key by key; {KEY} is a special key, {WAIT} waits for the next prompt (downloads), {PASTE:text} pastes text (bracketed paste).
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
"exp03": {
    # Both editors with a few slips, the man page searched, whatis with a typo.
    "priya_s": dict(cols=100, project="", setup=BIOLAB, steps=[
        'cd ~/biolab{ENTER}',
        'vi notes.txt{ENTER}',
        'iLinux lab notse{BS}{BS}es{ENTER}vi has two modes: command and insert{ENTER}Save and quit with :wq',
        '{ESC}', ':wq{ENTER}',
        'cat notes.txt{ENTER}',
        'emacs -nw primer.fasta{ENTER}',
        '>primer1 forward primer{ENTER}ATGCGTACGT{ENTER}', '{^X}{^S}', '{^X}{^C}',
        'cat primer.fatsa{ENTER}',              # typo: no such file
        'cat primer.fasta{ENTER}',
        'man ls{ENTER}', '/sort{ENTER}', 'n', 'q',
        'whatis mkdri{ENTER}',                  # nothing appropriate
        'whatis mkdir{ENTER}',
        'whatis grep{ENTER}',
        'ls --help | grep reverse{ENTER}',
        'cd /{ENTER}',
        'pwd{ENTER}',
        'cd ~/biolab/dna{ENTER}',
        'pwd{ENTER}',
        'cd ../results{ENTER}',
        'pwd{ENTER}',
        'echo $HOME{ENTER}',
        'echo $USER{ENTER}',
        'echo $PATH{ENTER}',
    ]),
    # Partial work: typed in vi without i and quit without saving, then did it right; nano in place of
    # Emacs; whatis grep left out; the variables not finished.
    "arun_k": dict(cols=80, project="", setup=BIOLAB, steps=[
        'cd biolab{ENTER}',
        'vi notes.txt{ENTER}', 'Lnx{ESC}', ':q!{ENTER}',
        'cat notes.txt{ENTER}',                 # still empty
        'vi notes.txt{ENTER}', 'iLinux lab notes{ENTER}vi has two modes{ESC}', ':wq{ENTER}',
        'cat notes.txt{ENTER}',
        'nano primer.fasta{ENTER}', '>primer1 forward primer{ENTER}ATGCGTACGT{ENTER}', '{^O}{ENTER}', '{^X}',
        'cat primer.fasta{ENTER}',
        'man ls{ENTER}', 'q',
        'whatis mkdir{ENTER}',
        'ls --help | grep reverse{ENTER}',
        'cd /{ENTER}',
        'pwd{ENTER}',
        'cd biolab/dna{ENTER}',                 # from / : no such folder
        'cd ~/biolab/dna{ENTER}',
        'pwd{ENTER}',
        'cd ../results{ENTER}',
        'pwd{ENTER}',
        'echo HOME{ENTER}',                     # no $: prints the word
    ]),
    # Everything done with her own folder and file names; vim in place of vi; narrow window.
    "meena_r": dict(cols=60, project="bio-lab-2026", setup=MYGENOME, steps=[
        'cd mygenome{ENTER}',
        'vim diary.txt{ENTER}', 'iMeena, lab 3{ENTER}Esc then :wq saves the file{ESC}', ':wq{ENTER}',
        'cat diary.txt{ENTER}',
        'emacs brca_primer.fasta{ENTER}',
        '>BRCA1 forward primer{ENTER}ATGGATTTATCTGC{ENTER}', '{^X}{^S}', '{^X}{^C}',
        'cat brca_primer.fasta{ENTER}',
        'man ls{ENTER}', ' ', '/sort{ENTER}', 'q',
        'whatis mkdir{ENTER}',
        'whatis grep{ENTER}',
        'ls --help | grep reverse{ENTER}',
        'cd /{ENTER}',
        'pwd{ENTER}',
        'cd ~/mygenome/genes{ENTER}',
        'pwd{ENTER}',
        'cd ../output{ENTER}',
        'pwd{ENTER}',
        'echo $HOME{ENTER}',
        'echo $USER{ENTER}',
        'echo "My path: $PATH"{ENTER}',
    ]),
},
"exp04": {
    # Everything done; ./hello.sh tried before chmod, and one grep typo.
    "priya_s": dict(cols=100, project="", setup=BIOLAB, steps=[
        'whoami{ENTER}',
        'grep "^root:" /etc/passwd{ENTER}',
        'cut -d: -f1 /etc/passwd | head -n 3{ENTER}',
        'cat /etc/shadow{ENTER}',               # not allowed: that is the point
        'cd ~/biolab{ENTER}',
        'ls -l patients.txt{ENTER}',
        "echo 'echo \"Hello from a script\"' > hello.sh{ENTER}",
        './hello.sh{ENTER}',                    # permission denied: no x yet
        'chmod u+x hello.sh{ENTER}',
        'ls -l hello.sh{ENTER}',
        './hello.sh{ENTER}',
        'chmod 600 patients.txt{ENTER}',
        'ls -l patients.txt{ENTER}',
        'grep "O+" patients.txt{ENTER}',
        'grpe -i "ravi" patients.txt{ENTER}',
        'grep -i "ravi" patients.txt{ENTER}',
        'grep -c "O+" patients.txt{ENTER}',
        'sort patients.txt{ENTER}',
        'sort -k2 -n patients.txt{ENTER}',
        'grep "O+" patients.txt | wc -l{ENTER}',
    ]),
    # Partial work: cut without the separator, the wrong number for chmod, a zero typed for the letter O.
    "arun_k": dict(cols=80, project="", setup=BIOLAB, steps=[
        'whoami{ENTER}',
        'grep "^root:" /etc/passwd{ENTER}',
        'cut -f1 /etc/passwd | head -n 3{ENTER}',   # no -d: : whole lines
        'cat /etc/shadow{ENTER}',
        'cd biolab{ENTER}',
        'ls -l patients.txt{ENTER}',
        "echo 'echo \"Hello from a script\"' > hello.sh{ENTER}",
        'chmod u+x hello.sh{ENTER}',
        'ls -l hello.sh{ENTER}',
        './hello.sh{ENTER}',
        'chmod 660 patients.txt{ENTER}',        # the group can still read it
        'ls -l patients.txt{ENTER}',
        'grep "0+" patients.txt{ENTER}',        # finds nothing
        'grep "O+" patients.txt{ENTER}',
        'grep -i "ravi" patients.txt{ENTER}',
        'sort patients.txt{ENTER}',
    ]),
    # Everything done with her own files and words, options written apart or in another order.
    "meena_r": dict(cols=60, project="bio-lab-2026", setup=MYGENOME, steps=[
        'whoami{ENTER}',
        'grep "^root:" /etc/passwd{ENTER}',
        "cut -d ':' -f 1 /etc/passwd | head -3{ENTER}",
        'cat /etc/shadow{ENTER}',
        'cd mygenome{ENTER}',
        'ls -l ward.txt{ENTER}',
        "echo 'echo \"Vanakkam from Meena\"' > greet.sh{ENTER}",
        'chmod +x greet.sh{ENTER}',
        'ls -l greet.sh{ENTER}',
        './greet.sh{ENTER}',
        'chmod 600 ward.txt{ENTER}',
        'ls -l ward.txt{ENTER}',
        'grep "A+" ward.txt{ENTER}',
        'grep -i "latha" ward.txt{ENTER}',
        'grep -c "A+" ward.txt{ENTER}',
        'sort ward.txt{ENTER}',
        'sort -n -k 2 ward.txt{ENTER}',
        'cat ward.txt | grep "A+"{ENTER}',      # an extra of her own
        'grep "A+" ward.txt | wc -l{ENTER}',
    ]),
},
# Real downloads and installs (about 0.7 GB for each user, deleted with the user afterwards).
"exp05": {
    "priya_s": dict(cols=100, project="", setup=BIOLAB, steps=[
        'wegt -q ' + MINIFORGE + '{ENTER}',     # typo: command not found
        'wget -q ' + MINIFORGE + '{ENTER}{WAIT}',
        'bash Mini{TAB} -b -p ~/miniforge3 > install.log{ENTER}{WAIT}',
        'conda --version{ENTER}',               # not switched on yet
        'source ~/miniforge3/bin/activate{ENTER}{WAIT}',
        'conda --version{ENTER}{WAIT}',
        'source ~/miniforge3/bin/activate{ENTER}{WAIT}',
        'conda config --add channels bioconda{ENTER}{WAIT}',
        'conda config --add channels conda-forge{ENTER}{WAIT}',
        'conda install -y -q seqkit > install-seqkit.log{ENTER}{WAIT}',
        'seqkit version{ENTER}{WAIT}',
        'source ~/miniforge3/bin/activate{ENTER}{WAIT}',
        'cd ~/biolab{ENTER}',
        'seqkit stats dna/*.fasta{ENTER}{WAIT}',
        'seqkit fx2tab -n -l -g dna/*.fasta{ENTER}{WAIT}',
        'du -sh ~/miniforge3{ENTER}{WAIT}',
    ]),
    # Partial work: channel word misspelt, conda-forge left out, seqkit run from the wrong folder; progress on the screen.
    "arun_k": dict(cols=80, project="", setup=BIOLAB, steps=[
        'wget -q ' + MINIFORGE + '{ENTER}{WAIT}',
        'bash Miniforge3-Linux-x86_64.sh -b -p ~/miniforge3 > install.log{ENTER}{WAIT}',
        'source ~/miniforge3/bin/activate{ENTER}{WAIT}',
        'conda --version{ENTER}{WAIT}',
        'conda config --add chanels bioconda{ENTER}{WAIT}',
        'conda config --add channels bioconda{ENTER}{WAIT}',
        'conda install seqkit{ENTER}', '{ASK}y{ENTER}{WAIT}',
        'seqkit version{ENTER}{WAIT}',
        'seqkit stats dna/*.fasta{ENTER}{WAIT}',   # still in the home folder
    ]),
    # Everything done with her own names; no -q, so wget draws its progress bar; conda switched on once.
    "meena_r": dict(cols=60, project="bio-lab-2026", setup=MYGENOME, steps=[
        'wget ' + MINIFORGE + '{ENTER}{WAIT}',
        'bash Miniforge3-Linux-x86_64.sh -b -p ~/myconda > install.log{ENTER}{WAIT}',
        '. ~/myconda/bin/activate{ENTER}{WAIT}',
        'conda --version{ENTER}{WAIT}',
        'conda config --add channels bioconda{ENTER}{WAIT}',
        'conda config --add channels conda-forge{ENTER}{WAIT}',
        'conda install -y seqkit > seqkit.log{ENTER}{WAIT}',
        'seqkit version{ENTER}{WAIT}',
        'cd mygenome/genes{ENTER}',
        'seqkit stats *.fasta{ENTER}{WAIT}',
        'seqkit fx2tab -nlg *.fasta{ENTER}{WAIT}',
        'du -sh ~/myconda{ENTER}{WAIT}',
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
        elif m.group(2) in ("WAIT", "ASK"):
            out.append((m.group(2), ""))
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


# Waits until the screen ends with a prompt ("$ "), or for ASK with a question ("(y)/n)? ").
def wait_for(fd, end, limit=900):
    data, stop = b"", time.time() + limit
    while time.time() < stop:
        data = (data + drain(fd, 0.5, 5.0))[-400:]
        if re.search(end, re.sub(rb"\x1b\[[0-9;?]*[a-zA-Z]", b"", data)):
            return
    raise SystemExit("no answer from the terminal after %d s" % limit)


def main(exp, name, out_path):
    sc = SCENARIOS[exp][name]
    home = os.path.expanduser("~")
    rc = os.path.join(home, ".bashrc")
    if "__fh_proj" not in open(rc).read():
        with open(rc, "a") as f:
            f.write(PROMPT)
            if os.path.exists("/tmp/fh_emacs/run"):          # Emacs unpacked in /tmp (not installed in this WSL)
                f.write("emacs() { /tmp/fh_emacs/run \"$@\"; }\n")
    if sc.get("setup"):
        subprocess.run(["bash", "-c", sc["setup"]], check=True)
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
            if kind in ("WAIT", "ASK"):
                wait_for(fd, rb"\$ $" if kind == "WAIT" else rb"\? ?$")
                continue
            os.write(fd, k.encode())
            time.sleep(0.05 if kind == "key" else 0.15)
            if k != "\r":                    # what follows Enter is left for {WAIT} to see
                drain(fd, 0.02, 0.2)
        drain(fd, 0.5)
    try:
        os.waitpid(pid, 0)
    except ChildProcessError:
        pass
    log = open(os.path.join(home, "records", exp + ".txt"), "rb").read()
    log = re.sub(rb"(https://[^\s?]+)\?[^\s\x1b]+", rb"\1?...", log)      # wget shows signed download links: keep the keys out of the repo
    with open(out_path, "wb") as f:
        f.write(log)
    print("wrote", out_path)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
