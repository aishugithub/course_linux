const u=`Script started on 2026-12-23 14:56:15+05:30 [TERM="xterm-256color" TTY="/dev/pts/3" COLUMNS="100" LINES="30"]
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ wegt -q https://github.com/conda-forge/miniforge/releases/latest/download/Mini \rforge3-Linux-x86_64.sh\r
\x1B[?2004l\rCommand 'wegt' not found, did you mean:\r
  command 'wget' from deb wget (1.25.0-2ubuntu4)\r
Try: apt install <deb name>\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ wget -q https://github.com/conda-forge/miniforge/releases/latest/download/Mini \rforge3-Linux-x86_64.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ bash Miniforge3-Linux-x86_64.sh  -b -p ~/miniforge3 > install.log\r
\x1B[?2004l\r\x1B[33m\x1B[1mwarning  libmamba\x1B[m Security Warning: This transaction includes executing package scripts (pre/post-link/unlink) if present. These scripts can contain arbitrary code. Please ensure you trust the package sources.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda --version\r
\x1B[?2004l\rCommand 'conda' not found, did you mean:\r
  command 'conga' from snap conga (1.5.0)\r
See 'snap info <snapname>' for additional versions.\r
\x1B[?2004h\x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ source ~/miniforge3/bin/activate\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda --version\r
\x1B[?2004l\rconda 26.11.0\r
\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ source ~/miniforge3/bin/activate\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda config --add channels bioconda\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda config --add channels conda-forge\r
\x1B[?2004l\rWarning: 'conda-forge' already in 'channels' list, moving to the top\r
\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda install -y -q seqkit > install-seqkit.log\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ seqkit version\r
\x1B[?2004l\rseqkit v2.14.0\r
\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ source ~/miniforge3/bin/activate\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ cd ~/biolab\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ seqkit stats dna/*.fasta\r
\x1B[?2004l\rprocessed files:  2 / 2 [======================================] ETA: 0s\r
\x1B[1A\x1B[Jprocessed files:  2 / 2 [======================================] ETA: 0s. done\r
file            format  type  num_seqs  sum_len  min_len  avg_len  max_len\r
dna/seq1.fasta  FASTA   DNA          1       14       14       14       14\r
dna/seq2.fasta  FASTA   DNA          1       18       18       18       18\r
\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ seqkit fx2tab -n -l -g dna/*.fasta\r
\x1B[?2004l\rseq1 sample DNA	14	50.00\r
seq2 sample DNA	18	44.44\r
\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ du -sh ~/miniforge3\r
\x1B[?2004l\r722M	/home/priya_s/miniforge3\r
\x1B[?2004h(base) \x1B]0;priya_s@cloudshell: ~/biolab\x07\x1B[01;32mpriya_s@cloudshell\x1B[00m:\x1B[01;34m~/biolab\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-23 15:00:08+05:30 [COMMAND_EXIT_CODE="0"]
`;export{u as default};
