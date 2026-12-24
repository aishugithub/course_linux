const u=`Script started on 2026-12-24 13:11:17+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > welcome.sh\r
\x1B[?2004l\r#!/bin/bash\r
welcome() {\r
echo "Welcome to the Bioinformatics Linux Lab"\r
}\r
welcome\r
echo "Calling the function twice:"\r
welcome\r
welcome\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash welcome.sh\r
\x1B[?2004l\rWelcome to the Bioinformatics Linux Lab\r
Calling the function twice:\r
Welcome to the Bioinformatics Linux Lab\r
Welcome to the Bioinformatics Linux Lab\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > patient.sh\r
\x1B[?2004l\r#!/bin/bash\r
patient_card() {\r
echo "Name : $1"\r
echo "Age  : $2"\r
echo "Ward : $3"\r
patient_card Ravi 45 "Cardiology"\r
patient_card Meena 30 "General"\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash patient.sh\r
\x1B[?2004l\rpatient.sh: line 8: syntax error: unexpected end of file\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > patient.sh\r
\x1B[?2004l\r#!/bin/bash\r
patient_card() {\r
echo "Name : $1"\r
echo "Age  : $2"\r
echo "Ward : $3"\r
}\r
patient_card Ravi 45 "Cardiology"\r
patient_card Meena 30 "General"\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash patient.sh\r
\x1B[?2004l\rName : Ravi\r
Age  : 45\r
Ward : Cardiology\r
Name : Meena\r
Age  : 30\r
Ward : General\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > bmifunc.sh\r
\x1B[?2004l\r#!/bin/bash\r
bmi() {\r
echo "scale=2; $1 / ($2 * $2)" | bc\r
}\r
read -p "Enter weight in kg: " w\r
read -p "Enter height in metres: " h\r
result=$(bmi $w $h)\r
echo "BMI = $result"\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash bmifunc.sh\r
\x1B[?2004l\rEnter weight in kg: 70\r
Enter height in metres: 1,7\r
(standard_in) 1: syntax error\r
(standard_in) 1: syntax error\r
BMI = \r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:11:53+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
