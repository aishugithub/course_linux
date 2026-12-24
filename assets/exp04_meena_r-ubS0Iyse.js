const u=`Script started on 2026-12-23 14:55:26+05:30 [TERM="xterm-256color" TTY="/dev/pts/3" COLUMNS="60" LINES="30"]
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ whoami\r
\x1B[?2004l\rmeena_r\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ grep "^root:" /etc/pass \rwd\r
\x1B[?2004l\r\x1B[01;31m\x1B[Kroot:\x1B[m\x1B[Kx:0:0:root:/root:/bin/bash\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cut -d ':' -f 1 /etc/pa \rsswd | head -3\r
\x1B[?2004l\rroot\r
daemon\r
bin\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat /etc/shadow\r
\x1B[?2004l\rcat: /etc/shadow: Permission denied\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cd mygenome\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ls -l ward.txt \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kt\r
\x1B[?2004l\r-rw-rw-r-- 1 meena_r meena_r 46 Dec 23 14:55 ward.txt\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ echo 'echo "Va \rnakkam from Meena"' > greet.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ chmod +x greet \r.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ls -l greet.sh \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kh\r
\x1B[?2004l\r-rwxrwxr-x 1 meena_r meena_r 27 Dec 23 14:55 \x1B[0m\x1B[01;32mgreet.sh\x1B[0m\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ./greet.sh\r
\x1B[?2004l\rVanakkam from Meena\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ chmod 600 ward \r.txt\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ ls -l ward.txt \r\x1B[A\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[C\x1B[Kt\r
\x1B[?2004l\r-rw------- 1 meena_r meena_r 46 Dec 23 14:55 ward.txt\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ grep "A+" ward \r.txt\r
\x1B[?2004l\rKumar 36 \x1B[01;31m\x1B[KA+\x1B[m\x1B[K 99\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ grep -i "latha \r" ward.txt\r
\x1B[?2004l\r\x1B[01;31m\x1B[KLatha\x1B[m\x1B[K 41 O- 101\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ grep -c "A+" w \rard.txt\r
\x1B[?2004l\r1\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ sort ward.txt\r
\x1B[?2004l\rKumar 36 A+ 99\r
Latha 41 O- 101\r
Nila 29 B+ 140\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ sort -n -k 2 w \rard.txt\r
\x1B[?2004l\rNila 29 B+ 140\r
Kumar 36 A+ 99\r
Latha 41 O- 101\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ cat ward.txt | \r grep "A+"\r
\x1B[?2004l\rKumar 36 \x1B[01;31m\x1B[KA+\x1B[m\x1B[K 99\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ grep "A+" ward \r.txt | wc -l\r
\x1B[?2004l\r1\r
\x1B[?2004h\x1B]0;meena_r@cloudshell: ~/mygenome\x07\x1B[01;32mmeena_r@cloudshell\x1B[00m:\x1B[01;34m~/mygenome\x1B[00m\x1B[01;33m (bio-lab-2026)\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-23 14:56:04+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
