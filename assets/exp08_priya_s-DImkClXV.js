const b=`Script started on 2026-12-24 13:10:29+05:30 [TERM="xterm-256color" TTY="/dev/pts/0" COLUMNS="100" LINES="30"]
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd ~/biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > table.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a number: " n\r
for i in 1 2 3 4 5 6 7 8 9 10\r
do\r
echo "$n x $i = $((n * i))"\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash table.sh\r
\x1B[?2004l\rEnter a number: 7\r
table.sh: line 6: syntax error: unexpected end of file\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > table.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a number: " n\r
for i in 1 2 3 4 5 6 7 8 9 10\r
do\r
echo "$n x $i = $((n * i))"\r
done\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash table.sh\r
\x1B[?2004l\rEnter a number: 7\r
7 x 1 = 7\r
7 x 2 = 14\r
7 x 3 = 21\r
7 x 4 = 28\r
7 x 5 = 35\r
7 x 6 = 42\r
7 x 7 = 49\r
7 x 8 = 56\r
7 x 9 = 63\r
7 x 10 = 70\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > growth.sh\r
\x1B[?2004l\r#!/bin/bash\r
cells=100\r
hour=0\r
while [ $hour -le 5 ]\r
do\r
echo "Hour $hour : $cells cells"\r
cells=$((cells * 2))\r
hour=$((hour + 1))\r
done\r
echo "After 6 hours the culture has $cells cells."\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash growth.sh\r
\x1B[?2004l\rHour 0 : 100 cells\r
Hour 1 : 200 cells\r
Hour 2 : 400 cells\r
Hour 3 : 800 cells\r
Hour 4 : 1600 cells\r
Hour 5 : 3200 cells\r
After 6 hours the culture has 6400 cells.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > codon.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a codon (e.g. ATG): " codon\r
case $codon in\r
ATG) echo "Methionine - the START codon" ;;\r
TTT|TTC) echo "Phenylalanine" ;;\r
TAA|TAG|TGA) echo "STOP codon" ;;\r
*) echo "Not in our small table" ;;\r
esac\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash codon.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): ATG\r
Methionine - the START codon\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash codon.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): TAA\r
STOP codon\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash codon.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): atg\r
Not in our small table\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:11:09+05:30 [COMMAND_EXIT_CODE="0"]
`;export{b as default};
