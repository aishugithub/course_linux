const b=`Script started on 2026-12-24 13:11:17+05:30 [TERM="xterm-256color" TTY="/dev/pts/1" COLUMNS="100" LINES="30"]
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd ~/biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > welcome.sh\r
\x1B[?2004l\r#!/bin/bash\r
welcome\r
welcome() {\r
echo "Welcome to the Bioinformatics Linux Lab"\r
}\r
welcome\r
echo "Calling the function twice:"\r
welcome\r
welcome\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash welcome.sh\r
\x1B[?2004l\rwelcome.sh: line 2: welcome: command not found\r
Welcome to the Bioinformatics Linux Lab\r
Calling the function twice:\r
Welcome to the Bioinformatics Linux Lab\r
Welcome to the Bioinformatics Linux Lab\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > welcome.sh\r
\x1B[?2004l\r#!/bin/bash\r
welcome() {\r
echo "Welcome to the Bioinformatics Linux Lab"\r
}\r
welcome\r
echo "Calling the function twice:"\r
welcome\r
welcome\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash welcome.sh\r
\x1B[?2004l\rWelcome to the Bioinformatics Linux Lab\r
Calling the function twice:\r
Welcome to the Bioinformatics Linux Lab\r
Welcome to the Bioinformatics Linux Lab\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > patient.sh\r
\x1B[?2004l\r#!/bin/bash\r
patient_card() {\r
echo "Name : $1"\r
echo "Age  : $2"\r
echo "Ward : $3"\r
}\r
patient_card Ravi 45 "Cardiology"\r
patient_card Meena 30 "General"\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash patient.sh\r
\x1B[?2004l\rName : Ravi\r
Age  : 45\r
Ward : Cardiology\r
Name : Meena\r
Age  : 30\r
Ward : General\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > bmifunc.sh\r
\x1B[?2004l\r#!/bin/bash\r
bmi() {\r
echo "scale=2; $1 / ($2 * $2)" | bc\r
}\r
read -p "Enter weight in kg: " w\r
read -p "Enter height in metres: " h\r
result=$(bmi $w $h)\r
echo "BMI = $result"\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bmifunc.sh\r
\x1B[?2004l\rEnter weight in kg: 55\r
Enter height in metres: 1.6\r
BMI = 21.48\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > banner.sh\r
\x1B[?2004l\r#!/bin/bash\r
line() {\r
echo "=========================="\r
}\r
banner() {\r
line\r
echo "   $1"\r
line\r
}\r
banner "Patient Report"\r
banner "DNA Sequence Report"\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash banner.sh\r
\x1B[?2004l\r==========================\r
   Patient Report\r
==========================\r
==========================\r
   DNA Sequence Report\r
==========================\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:12:00+05:30 [COMMAND_EXIT_CODE="0"]
`;export{b as default};
