const u=`Script started on 2026-12-24 13:10:29+05:30 [TERM="xterm-256color" TTY="/dev/pts/1" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > table.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a number: " n\r
for i in 1 2 3 4 5 6 7 8 9 10\r
do\r
echo "$n x $i = $((n * i))"\r
done\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash table.sh\r
\x1B[?2004l\rEnter a number: 12\r
12 x 1 = 12\r
12 x 2 = 24\r
12 x 3 = 36\r
12 x 4 = 48\r
12 x 5 = 60\r
12 x 6 = 72\r
12 x 7 = 84\r
12 x 8 = 96\r
12 x 9 = 108\r
12 x 10 = 120\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > growth.sh\r
\x1B[?2004l\r#!/bin/bash\r
cells=100\r
hour=0\r
while [ $hour -le 5 ]\r
do\r
echo "Hour $hour : $cells cells"\r
cells=$((cells * 2))\r
sleep 1\r
done\r
echo "After 6 hours the culture has $cells cells."\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash growth.sh\r
\x1B[?2004l\rHour 0 : 100 cells\r
Hour 0 : 200 cells\r
Hour 0 : 400 cells\r
^C\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > growth.sh\r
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
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash growth.sh\r
\x1B[?2004l\rHour 0 : 100 cells\r
Hour 1 : 200 cells\r
Hour 2 : 400 cells\r
Hour 3 : 800 cells\r
Hour 4 : 1600 cells\r
Hour 5 : 3200 cells\r
After 6 hours the culture has 6400 cells.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > codon.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a codon (e.g. ATG): " codon\r
case $codon in\r
ATG) echo "Methionine - the START codon" ;;\r
TTT|TTC) echo "Phenylalanine" ;;\r
TAA|TAG|TGA) echo "STOP codon" ;;\r
*) echo "Not in our small table" ;;\r
esac\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash codon.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): ATG\r
Methionine - the START codon\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash codon.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): TGA\r
STOP codon\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:11:12+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
