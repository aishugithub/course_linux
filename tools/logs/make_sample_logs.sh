#!/bin/bash
# Makes the demo's sample session logs in WSL (run from Windows):
#   wsl.exe -u root -e bash tools/logs/make_sample_logs.sh exp02        one experiment
#   wsl.exe -u root -e bash tools/logs/make_sample_logs.sh exp06 exp07  test recordings
# Creates throwaway Linux users (made-up demo names), drives a real bash under `script` as each
# one (drive_session.py), copies the logs out, then deletes the users and their home folders again.
# exp06 and exp07 so far go to tools/logs/fixtures (tests only); the others to src/lab/samples.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
[ $# -gt 0 ] || { echo "Which experiment? For example: make_sample_logs.sh exp02"; exit 1; }
cp "$here/drive_session.py" /tmp/fh_drive_session.py
chmod 644 /tmp/fh_drive_session.py
for exp in "$@"; do
  case "$exp" in
    exp06) out="$here/fixtures"; users="priya_s" ;;
    exp07) out="$here/fixtures"; users="arun_k" ;;
    *)     out="$here/../../src/lab/samples"; users="priya_s arun_k meena_r" ;;
  esac
  mkdir -p "$out"
  for u in $users; do
    if id "$u" >/dev/null 2>&1; then echo "User $u already exists: not touched. Remove it first."; exit 1; fi
  done
  for u in $users; do useradd -m -s /bin/bash "$u"; done
  # The students of one experiment type at the same time, each in their own session.
  pids=""
  for u in $users; do
    su - "$u" -c "python3 /tmp/fh_drive_session.py $exp $u /tmp/fh_$u.txt" & pids="$pids $!"
  done
  ok=1; for p in $pids; do wait "$p" || ok=0; done
  for u in $users; do
    [ -f "/tmp/fh_$u.txt" ] && cp "/tmp/fh_$u.txt" "$out/${exp}_$u.txt" && rm -f "/tmp/fh_$u.txt"
    pkill -u "$u" 2>/dev/null || true
  done
  sleep 1
  for u in $users; do
    userdel -r "$u" 2>/dev/null || true
    id "$u" >/dev/null 2>&1 && echo "WARNING: user $u is still there: run  userdel -r $u  as root"
  done
  [ "$ok" = 1 ] || { echo "A recording failed for $exp."; exit 1; }
  ls -l "$out/$exp"_*
done
rm -f /tmp/fh_drive_session.py
