const b=`Script started on 2026-12-23 14:55:26+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="100" LINES="30"]
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ whoami\r
\x1B[?2004l\rpriya_s\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ grep "^root:" /etc/passwd\r
\x1B[?2004l\r\x1B[01;31m\x1B[Kroot:\x1B[m\x1B[Kx:0:0:root:/root:/bin/bash\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cut -d: -f1 /etc/passwd | head -n 3\r
\x1B[?2004l\rroot\r
daemon\r
bin\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cat /etc/shadow\r
\x1B[?2004l\rcat: /etc/shadow: Permission denied\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd ~/biolab\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ls -l patients.txt\r
\x1B[?2004l\r-rw-rw-r-- 1 priya_s priya_s 90 Dec 23 14:55 patients.txt\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ echo 'echo "Hello from a script"' > hello.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ./hello.sh\r
\x1B[?2004l\rbash: ./hello.sh: Permission denied\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ chmod u+x hello.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ls -l hello.sh\r
\x1B[?2004l\r-rwxrw-r-- 1 priya_s priya_s 27 Dec 23 14:55 \x1B[0m\x1B[01;32mhello.sh\x1B[0m\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ./hello.sh\r
\x1B[?2004l\rHello from a script\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ chmod 600 patients.txt\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ ls -l patients.txt\r
\x1B[?2004l\r-rw------- 1 priya_s priya_s 90 Dec 23 14:55 patients.txt\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep "O+" patients.txt\r
\x1B[?2004l\rRavi 45 \x1B[01;31m\x1B[KO+\x1B[m\x1B[K 110\r
Sara 25 \x1B[01;31m\x1B[KO+\x1B[m\x1B[K 88\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grpe -i "ravi" patients.txt\r
\x1B[?2004l\rCommand 'grpe' not found, did you mean:\r
  command 'grape' from snap groovy (3.0.4)\r
  command 'grype' from snap grype (v0.122.1)\r
  command 'grep' from deb grep (3.12-1)\r
See 'snap info <snapname>' for additional versions.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep -i "ravi" patients.txt\r
\x1B[?2004l\r\x1B[01;31m\x1B[KRavi\x1B[m\x1B[K 45 O+ 110\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep -c "O+" patients.txt\r
\x1B[?2004l\r2\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ sort patients.txt\r
\x1B[?2004l\rArun 52 B+ 160\r
Devi 38 B+ 130\r
John 60 AB+ 210\r
Meena 30 A+ 95\r
Ravi 45 O+ 110\r
Sara 25 O+ 88\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ sort -k2 -n patients.txt\r
\x1B[?2004l\rSara 25 O+ 88\r
Meena 30 A+ 95\r
Devi 38 B+ 130\r
Ravi 45 O+ 110\r
Arun 52 B+ 160\r
John 60 AB+ 210\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ grep "O+" patients.txt | wc -l\r
\x1B[?2004l\r2\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-23 14:56:08+05:30 [COMMAND_EXIT_CODE="0"]
`;export{b as default};
