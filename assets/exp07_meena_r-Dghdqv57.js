const u=`Script started on 2026-12-24 13:04:51+05:30 [TERM="xterm-256color" TTY="/dev/pts/0" COLUMNS="60" LINES="30"]
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cd mygenome\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > heart.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter pulse rate (beats per minute): " pulse\r
if [ $pulse -gt 100 ]; then\r
echo "Pulse is high - please rest and check again."\r
fi\r
echo "Thank you."\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ chmod +x heart \r.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ./heart.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 66\r
Thank you.\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ./heart.sh\r
\x1B[?2004l\rEnter pulse rate (beats per minute): 131\r
Pulse is high - please rest and check again.\r
Thank you.\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > mybmi.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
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
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash mybmi.sh\r
\x1B[?2004l\rEnter weight in kg: 88\r
Enter height in metres: 1.6\r
BMI = 34.37\r
Above the normal range\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash mybmi.sh\r
\x1B[?2004l\rEnter weight in kg: 50\r
Enter height in metres: 1.55\r
BMI = 20.83\r
Normal range\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > pressure \r.sh\r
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
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash pressure. \rsh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 90\r
Enter diastolic pressure (mm Hg): 50\r
Blood pressure: LOW\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash pressure. \rsh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 121\r
Enter diastolic pressure (mm Hg): 79\r
Blood pressure: NORMAL\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash pressure. \rsh\r
\x1B[?2004l\rEnter systolic pressure (mm Hg): 170\r
Enter diastolic pressure (mm Hg): 99\r
Blood pressure: HIGH\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > glucose. \rsh\r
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
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash glucose.s \rh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 101\r
Prediabetes\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash glucose.s \rh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 88\r
Normal\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash glucose.s \rh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 240\r
Diabetes range\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash glucose.s \rh\r
\x1B[?2004l\rEnter fasting blood sugar (mg/dL): 55\r
Low sugar (hypoglycaemia)\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:05:56+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
