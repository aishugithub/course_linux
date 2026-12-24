const u=`Script started on 2026-12-24 13:12:05+05:30 [TERM="xterm-256color" TTY="/dev/pts/0" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > visits.sh\r
\x1B[?2004l\r#!/bin/bash\r
echo "Patient visit log" > visits.txt\r
echo "Ravi 110" >> visits.txt\r
echo "Meena 95" >> visits.txt\r
read -p "Enter patient name: " name\r
read -p "Enter fasting sugar: " sugar\r
echo "$name $sugar" >> visits.txt\r
echo "Saved. The file now contains:"\r
cat visits.txt\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash visits.sh\r
\x1B[?2004l\rEnter patient name: John\r
Enter fasting sugar: 210\r
Saved. The file now contains:\r
Patient visit log\r
Ravi 110\r
Meena 95\r
John 210\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > readpat.sh\r
\x1B[?2004l\r#!/bin/bash\r
while read name age blood sugar\r
do\r
echo "$name : fasting sugar $sugar"\r
done < patient.txt\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash readpat.sh\r
\x1B[?2004l\rreadpat.sh: line 5: patient.txt: No such file or directory\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > readpat.sh\r
\x1B[?2004l\r#!/bin/bash\r
while read name age blood sugar\r
do\r
echo "$name : fasting sugar $sugar"\r
done < patients.txt\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash readpat.sh\r
\x1B[?2004l\rRavi : fasting sugar 110\r
Meena : fasting sugar 95\r
Arun : fasting sugar 160\r
Sara : fasting sugar 88\r
John : fasting sugar 210\r
Devi : fasting sugar 130\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > basecount.sh\r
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
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash basecount.sh\r
\x1B[?2004l\rEnter FASTA file name: dna/seq2.fasta\r
Sequence : ATGAAACCCGGGTTTTAG\r
Length   : 18\r
A : 5\r
T : 5\r
G : 5\r
C : 3\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ cat > checkfile.sh\r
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
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash checkfile.sh\r
\x1B[?2004l\rEnter a file or folder name: patients.txt\r
patients.txt is a regular file.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ bash checkfile.sh\r
\x1B[?2004l\rEnter a file or folder name: results\r
results is a directory.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:12:59+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
