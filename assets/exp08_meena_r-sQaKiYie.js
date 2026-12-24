const u=`Script started on 2026-12-24 13:10:29+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="60" LINES="30"]
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cd mygenome\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > tables.s \rh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a number: " n\r
for i in {1..12}\r
do\r
echo "$n x $i = $((n * i))"\r
done\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash tables.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
\x1B[?2004l\rEnter a number: 16\r
16 x 1 = 16\r
16 x 2 = 32\r
16 x 3 = 48\r
16 x 4 = 64\r
16 x 5 = 80\r
16 x 6 = 96\r
16 x 7 = 112\r
16 x 8 = 128\r
16 x 9 = 144\r
16 x 10 = 160\r
16 x 11 = 176\r
16 x 12 = 192\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > bacteria \r.sh\r
\x1B[?2004l\r#!/bin/bash\r
cells=50\r
hour=0\r
while [ $hour -lt 4 ]\r
do\r
echo "Hour $hour : $cells cells"\r
cells=$((cells * 2))\r
hour=$((hour + 1))\r
done\r
echo "After 4 hours the culture has $cells cells."\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash bacteria. \rsh\r
\x1B[?2004l\rHour 0 : 50 cells\r
Hour 1 : 100 cells\r
Hour 2 : 200 cells\r
Hour 3 : 400 cells\r
After 4 hours the culture has 800 cells.\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > amino.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a codon (e.g. ATG): " codon\r
case $codon in\r
ATG) echo "Methionine - the START codon" ;;\r
TTT|TTC) echo "Phenylalanine" ;;\r
TAA|TAG|TGA) echo "STOP codon" ;;\r
*) echo "Not in our small table" ;;\r
esac\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash amino.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): GGG\r
Not in our small table\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash amino.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): TAG\r
STOP codon\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash amino.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): TTT\r
Phenylalanine\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash amino.sh\r
\x1B[?2004l\rEnter a codon (e.g. ATG): ATG\r
Methionine - the START codon\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:11:04+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
