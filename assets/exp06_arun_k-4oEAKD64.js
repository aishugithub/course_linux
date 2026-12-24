const u=`Script started on 2026-12-24 13:03:48+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > hello.sh\r
\x1B[?2004l\r#!/bin/bash\r
echo "Hello! Welcome to Linux Shell Scripting."\r
echo "Today we learn output statements."\r
printf "Course : %s\\n" "CBS23SLU03"\r
printf "Credit : %d\\n" 1\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ hello.sh\r
\x1B[?2004l\rbash: hello.sh: command not found\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash hello.sh\r
\x1B[?2004l\rHello! Welcome to Linux Shell Scripting.\r
Today we learn output statements.\r
Course : CBS23SLU03\r
Credit : 1\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ./hello.sh\r
\x1B[?2004l\rbash: ./hello.sh: Permission denied\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > details.sh\r
\x1B[?2004l\r#!/bin/bash\r
course="Linux Shell Scripting"\r
read -p "Enter your name: " name\r
read -p "Enter your department: " dept\r
echo "Name       : $name"\r
echo "Department : $dept"\r
echo "Course     : $course"\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash details.sh\r
\x1B[?2004l\rEnter your name: Arun\r
Enter your department: Bioinformatics\r
Name       : Arun\r
Department : Bioinformatics\r
Course     : Linux Shell Scripting\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > arith.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter first number: " a\r
read -p "Enter second number: " b\r
echo "Addition       : $((a + b))"\r
echo "Subtraction    : $((a - b))"\r
echo "Multiplication : $((a * b))"\r
echo "Division       : $((a / b))"\r
echo "Modulus        : $((a % b))"\r
echo "Exponent       : $((a ** b))"\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash arith.sh\r
\x1B[?2004l\rEnter first number: 15\r
Enter second number: 0\r
Addition       : 15\r
Subtraction    : 15\r
Multiplication : 0\r
arith.sh: line 7: a / b: division by 0 (error token is "b")\r
arith.sh: line 8: a % b: division by 0 (error token is "b")\r
Exponent       : 1\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat wild.sh\r
\x1B[?2004l\rcat: wild.sh: No such file or directory\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:04:27+05:30 [COMMAND_EXIT_CODE="1"]
`;export{u as default};
