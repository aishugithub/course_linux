const b=`Script started on 2026-12-24 13:04:51+05:30 [TERM="xterm-256color" TTY="/dev/pts/1" COLUMNS="100" LINES="30"]
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd ~/biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > pulse.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter pulse rate (beats per minute): " pulse\r
if [ $pulse -gt 100 ]\r
then\r
echo "Pulse is high - please rest and check again."\r
fi\r
echo "Thank you."\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash pulse.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): \r
pulse.sh: line 3: [: -gt: unary operator expected\r
Thank you.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash pulse.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 118\r
Pulse is high - please rest and check again.\r
Thank you.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash pulse.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 72\r
Thank you.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > bmi.sh\r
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
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bmi.sh\r
\x1B[?2004l\rEnter weight in kg: 55\r
Enter height in metres: 1.6\r
BMI = 21.48\r
Normal range\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bmi.sh\r
\x1B[?2004l\rEnter weight in kg: 82\r
Enter height in metres: 1.65\r
BMI = 30.14\r
Above the normal range\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > bp.sh\r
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
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bp.sh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 150\r
Enter diastolic pressure (mm Hg): 95\r
Blood pressure: HIGH\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bp.sh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 118\r
Enter diastolic pressure (mm Hg): 78\r
Blood pressure: NORMAL\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bp.sh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 88\r
Enter diastolic pressure (mm Hg): 55\r
Blood pressure: LOW\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > sugar.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter fasting blood sugar (mg/dL): " sugar\r
if [ $sugar -lt 70 ]\r
then\r
echo "Low sugar (hypoglycaemia)"\r
elif [ $sugar -lt 100 ]\r
then\r
echo "Normal"\r
elif [ $sugar -lt 126 ]\r
then\r
echo "Prediabetes"\r
else\r
echo "Diabetes range"\r
fi\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash sugar.sh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 62\r
Low sugar (hypoglycaemia)\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash sugar.sh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 90\r
Normal\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash sugar.sh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 110\r
Prediabetes\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash sugar.sh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 160\r
Diabetes range\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:05:55+05:30 [COMMAND_EXIT_CODE="0"]
`;export{b as default};
