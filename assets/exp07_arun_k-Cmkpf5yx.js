const u=`Script started on 2026-12-24 13:04:51+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > pulse.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter pulse rate (beats per minute): " pulse\r
if [$pulse -gt 100]\r
then\r
echo "Pulse is high - please rest and check again."\r
fi\r
echo "Thank you."\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash pulse.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 120\r
pulse.sh: line 3: [120: command not found\r
Thank you.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > pulse.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter pulse rate (beats per minute): " pulse\r
if [ $pulse -gt 100 ]\r
then\r
echo "Pulse is high - please rest and check again."\r
fi\r
echo "Thank you."\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash pulse.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 120\r
Pulse is high - please rest and check again.\r
Thank you.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash pulse.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 70\r
Thank you.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > bmi.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter weight in kg: " w\r
read -p "Enter height in metres: " h\r
bmi=$(echo "scale=2; $w / ($h * $h)" | bc)\r
echo "BMI = $bmi"\r
if [ $(echo "$bmi < 25" | bc) -eq 1 ]\r
then\r
echo "Normal range"\r
else\r
echo "Above the normal range"\r
fi\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bmi.sh\r
\x1B[?2004l\rEnter weight in kg: 60\r
Enter height in metres: 1.7\r
BMI = 20.76\r
Normal range\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > bp.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter systolic pressure (mm Hg): " sys\r
read -p "Enter diastolic pressure (mm Hg): " dia\r
if [ $sys -ge 140 ]\r
then\r
echo "Blood pressure: HIGH"\r
else\r
if [ $dia -lt 60 ]\r
then\r
echo "Blood pressure: LOW"\r
else\r
echo "Blood pressure: NORMAL"\r
fi\r
fi\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bp.sh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 160\r
Enter diastolic pressure (mm Hg): 100\r
Blood pressure: HIGH\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bp.sh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 120\r
Enter diastolic pressure (mm Hg): 80\r
Blood pressure: NORMAL\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:05:41+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
