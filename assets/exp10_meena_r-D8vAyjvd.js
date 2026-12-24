const e=`Script started on 2026-12-24 13:12:05+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="60" LINES="30"]
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cd mygenome\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > register \r.sh\r
\x1B[?2004l\r#!/bin/bash\r
echo "Patient visit log" > register.txt\r
echo "Latha 101" >> register.txt\r
echo "Kumar 99" >> register.txt\r
read -p "Enter patient name: " name\r
read -p "Enter fasting sugar: " sugar\r
echo "$name $sugar" >> register.txt\r
echo "Saved. The file now contains:"\r
cat register.txt\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash register. \rsh\r
\x1B[?2004l\rEnter patient name: Nila\r
Enter fasting sugar: 140\r
Saved. The file now contains:\r
Patient visit log\r
Latha 101\r
Kumar 99\r
Nila 140\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > ward.sh\r
\x1B[?2004l\r#!/bin/bash\r
while read name age blood sugar\r
do\r
echo "$name : fasting sugar $sugar"\r
done < ward.txt\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash ward.sh\r
\x1B[?2004l\rLatha : fasting sugar 101\r
Kumar : fasting sugar 99\r
Nila : fasting sugar 140\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > letters. \rsh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter FASTA file name: " file\r
seq=$(grep -v ">" $file | tr -d '\\n')\r
echo "Sequence : $seq"\r
echo "Length   : \${#seq}"\r
for b in A T G C\r
do\r
n=$(echo $seq | grep -o $b | wc -l)\r
echo "$b : $n"\r
done\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash letters.s \rh\r
\x1B[?2004l\rEnter FASTA file name: genes/brca1.fasta\r
Sequence : ATGGATTTATCTGCTCTTCG\r
Length   : 20\r
A : 3\r
T : 9\r
G : 4\r
C : 4\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > torna.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter FASTA file name: " file\r
title=$(grep ">" $file)\r
dna=$(grep -v ">" $file)\r
rna=$(echo $dna | tr T U)\r
echo "DNA : $dna"\r
echo "RNA : $rna"\r
echo "$title (RNA)" > output/rna.fasta\r
echo "$rna" >> output/rna.fasta\r
echo "Saved output/rna.fasta:"\r
cat output/rna.fasta\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash torna.sh\r
\x1B[?2004l\rEnter FASTA file name: genes/tp53.fasta\r
DNA : ATGGAGGAGCCGCAGTCAGA\r
RNA : AUGGAGGAGCCGCAGUCAGA\r
Saved output/rna.fasta:\r
>TP53 part of a gene (RNA)\r
AUGGAGGAGCCGCAGUCAGA\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > isit.sh\r
\x1B[?2004l\r#!/bin/bash\r
read -p "Enter a file or folder name: " name\r
if [ -f $name ]\r
then\r
echo "$name is a regular file."\r
elif [ -d $name ]\r
then\r
echo "$name is a directory."\r
else\r
echo "$name does not exist."\r
fi\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash isit.sh\r
\x1B[?2004l\rEnter a file or folder name: nothing.txt\r
nothing.txt does not exist.\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash isit.sh\r
\x1B[?2004l\rEnter a file or folder name: genes\r
genes is a directory.\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash isit.sh\r
\x1B[?2004l\rEnter a file or folder name: ward.txt\r
ward.txt is a regular file.\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:13:09+05:30 [COMMAND_EXIT_CODE="0"]
`;export{e as default};
