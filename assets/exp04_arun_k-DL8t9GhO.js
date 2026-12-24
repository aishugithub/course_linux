const u=`Script started on 2026-12-23 14:55:26+05:30 [TERM="xterm-256color" TTY="/dev/pts/4" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ whoami\r
\x1B[?2004l\rarun_k\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ grep "^root:" /etc/passwd\r
\x1B[?2004l\r\x1B[01;31m\x1B[Kroot:\x1B[m\x1B[Kx:0:0:root:/root:/bin/bash\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cut -f1 /etc/passwd | head -n 3\r
\x1B[?2004l\rroot:x:0:0:root:/root:/bin/bash\r
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\r
bin:x:2:2:bin:/bin:/usr/sbin/nologin\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cat /etc/shadow\r
\x1B[?2004l\rcat: /etc/shadow: Permission denied\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ls -l patients.txt\r
\x1B[?2004l\r-rw-rw-r-- 1 arun_k arun_k 90 Dec 23 14:55 patients.txt\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ echo 'echo "Hello from a script"' > hello.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ chmod u+x hello.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ls -l hello.sh\r
\x1B[?2004l\r-rwxrw-r-- 1 arun_k arun_k 27 Dec 23 14:55 \x1B[0m\x1B[01;32mhello.sh\x1B[0m\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ./hello.sh\r
\x1B[?2004l\rHello from a script\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ chmod 660 patients.txt\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ls -l patients.txt\r
\x1B[?2004l\r-rw-rw---- 1 arun_k arun_k 90 Dec 23 14:55 patients.txt\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep "0+" patients.txt\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep "O+" patients.txt\r
\x1B[?2004l\rRavi 45 \x1B[01;31m\x1B[KO+\x1B[m\x1B[K 110\r
Sara 25 \x1B[01;31m\x1B[KO+\x1B[m\x1B[K 88\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep -i "ravi" patients.txt\r
\x1B[?2004l\r\x1B[01;31m\x1B[KRavi\x1B[m\x1B[K 45 O+ 110\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ sort patients.txt\r
\x1B[?2004l\rArun 52 B+ 160\r
Devi 38 B+ 130\r
John 60 AB+ 210\r
Meena 30 A+ 95\r
Ravi 45 O+ 110\r
Sara 25 O+ 88\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~/biolab\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-23 14:55:58+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
