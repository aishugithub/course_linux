const b=`Script started on 2026-12-24 13:11:17+05:30 [TERM="xterm-256color" TTY="/dev/pts/0" COLUMNS="60" LINES="30"]
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cd mygenome\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > hi.sh\r
\x1B[?2004l\r#!/bin/bash\r
greet() {\r
echo "Welcome to the Bioinformatics Linux Lab"\r
}\r
greet\r
echo "Calling the function twice:"\r
greet\r
greet\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash hi.sh\r
\x1B[?2004l\rWelcome to the Bioinformatics Linux Lab\r
Calling the function twice:\r
Welcome to the Bioinformatics Linux Lab\r
Welcome to the Bioinformatics Linux Lab\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > card.sh\r
\x1B[?2004l\r#!/bin/bash\r
patient_card() {\r
echo "Name : $1"\r
echo "Age  : $2"\r
echo "Ward : $3"\r
}\r
patient_card Latha 41 "Maternity"\r
patient_card Nila 29 "Eye clinic"\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash card.sh\r
\x1B[?2004l\rName : Latha\r
Age  : 41\r
Ward : Maternity\r
Name : Nila\r
Age  : 29\r
Ward : Eye clinic\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > mybmi.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
\x1B[?2004l\r#!/bin/bash\r
bmi() {\r
echo "scale=2; $1 / ($2 * $2)" | bc\r
}\r
read -p "Enter weight in kg: " w\r
read -p "Enter height in metres: " h\r
result=$(bmi $w $h)\r
echo "BMI = $result"\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ bash mybmi.sh\r
\x1B[?2004l\rEnter weight in kg: 50\r
Enter height in metres: 1.55\r
BMI = 20.83\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat > titles.s \rh\r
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
banner "Gene Report"\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ chmod u+x titl \res.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ./titles.sh\r
\x1B[?2004l\r==========================\r
   Patient Report\r
==========================\r
==========================\r
   Gene Report\r
==========================\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-24 13:11:52+05:30 [COMMAND_EXIT_CODE="0"]
`;export{b as default};
