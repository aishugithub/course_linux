# Makes a REALISTIC `script` session log by typing into a real bash, key by key, the way a
# student would: typos fixed with Backspace, the Left arrow, Up-arrow history, Tab completion,
# Ctrl+C, a pasted line, a "command not found" and a retry. Runs inside WSL as the student user.
#   python3 drive_session.py <scenario-name> <output.txt>
# Called by make_sample_logs.sh, which creates the throwaway users first.
import os, pty, sys, time, select, fcntl, termios, struct, re, shutil

KEYS = {"BS": "\x7f", "LEFT": "\x1b[D", "RIGHT": "\x1b[C", "UP": "\x1b[A", "TAB": "\t",
        "^C": "\x03", "^L": "\x0c", "ENTER": "\r", "END": "\x05", "HOME": "\x01"}

# A Cloud Shell-like prompt: user@cloudshell:~ (project)$   (to be checked against the real one)
PROMPT = r'''
__fh_proj() { [ -n "$DEVSHELL_PROJECT_ID" ] && printf ' (%s)' "$DEVSHELL_PROJECT_ID"; }
PS1='\[\e]0;\u@cloudshell: \w\a\]\[\033[01;32m\]\u@cloudshell\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\[\033[01;33m\]$(__fh_proj)\[\033[00m\]$ '
'''

# Each step is typed key by key; {KEY} is a special key, {PASTE:text} pastes text (bracketed paste).
SCENARIOS = {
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


def main(name, out_path):
    sc = SCENARIOS[name]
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
    steps = ["mkdir -p ~/records{ENTER}", "script ~/records/exp01.txt{ENTER}"] + sc["steps"] + ["exit{ENTER}", "exit{ENTER}"]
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
    shutil.copy(os.path.join(home, "records", "exp01.txt"), out_path)
    print("wrote", out_path)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
