#!/bin/bash
# Makes the demo's sample session logs in WSL (run from Windows):
#   wsl.exe -u root -e bash tools/logs/make_sample_logs.sh
# Creates three throwaway Linux users (priya_s, arun_k, meena_r: made-up demo names), drives a
# real bash under `script` as each one (drive_session.py), copies the logs to src/lab/samples/,
# then deletes the users and their home folders again.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../../src/lab/samples"
mkdir -p "$out"
cp "$here/drive_session.py" /tmp/fh_drive_session.py
chmod 644 /tmp/fh_drive_session.py
for u in priya_s arun_k meena_r; do
  id "$u" >/dev/null 2>&1 || useradd -m -s /bin/bash "$u"
  su - "$u" -c "python3 /tmp/fh_drive_session.py $u /tmp/fh_$u.txt"
  cp "/tmp/fh_$u.txt" "$out/exp01_$u.txt"
  rm -f "/tmp/fh_$u.txt"
  pkill -u "$u" 2>/dev/null || true; sleep 1
  userdel -r "$u" 2>/dev/null || true
  id "$u" >/dev/null 2>&1 && echo "WARNING: user $u is still there: run  userdel -r $u  as root"
done
rm -f /tmp/fh_drive_session.py
ls -l "$out"
