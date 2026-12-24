const b=`Script started on 2026-12-23 14:56:15+05:30 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="80" LINES="30"]
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ wget -q https://github.com/conda-forge/miniforge/releases/l \ratest/download/Miniforge3-Linux-x86_64.sh\r
\x1B[?2004l\r\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ bash Miniforge3-Linux-x86_64.sh -b -p ~/miniforge3 > instal \rl.log\r
\x1B[?2004l\r\x1B[33m\x1B[1mwarning  libmamba\x1B[m Security Warning: This transaction includes executing package scripts (pre/post-link/unlink) if present. These scripts can contain arbitrary code. Please ensure you trust the package sources.\r
\x1B[?2004h\x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ source ~/miniforge3/bin/activate\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda --version\r
\x1B[?2004l\rconda 26.11.0\r
\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda config --add chanels bioconda\r
\x1B[?2004l\r\r
CondaValueError: Key 'chanels' is not a known sequence parameter.\r
\r
\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda config --add channels bioconda\r
\x1B[?2004l\r\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ conda install seqkit\r
\x1B[?2004l\rRetrieving notices: - \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\bdone\r
Channels:\r
 - bioconda\r
 - conda-forge\r
Platform: linux-64\r
Target prefix: /home/arun_k/miniforge3\r
Collecting package metadata (repodata.json): \\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\bdone\r
Solving environment: / \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\b- \b\b\\ \b\b| \b\b/ \b\bdone\r
\r
## Package Plan ##\r
\r
  environment location: /home/arun_k/miniforge3\r
\r
  added / updated specs:\r
    - seqkit\r
\r
\r
The following packages will be downloaded:\r
\r
    package                    |            build\r
    ---------------------------|-----------------\r
    conda-26.11.1              |  py314h9e666f3_0         1.5 MB  conda-forge\r
    seqkit-2.14.0              |       hb192632_0         6.8 MB  bioconda\r
    ------------------------------------------------------------\r
                                           Total:         8.3 MB\r
\r
The following NEW packages will be INSTALLED:\r
\r
  seqkit             bioconda/linux-64::seqkit-2.14.0-hb192632_0 \r
\r
The following packages will be UPDATED:\r
\r
  conda                             26.11.0-py314h9e666f3_0 --> 26.11.1-py314h9e666f3_0 \r
\r
\r
Proceed ([y]/n)? y\r
\r
\r
Downloading and Extracting Packages:\r
\rseqkit-2.14.0        | 6.8 MB    |                                      |   0% \r
\rconda-26.11.1        | 1.5 MB    |                                      |   0% \x1B[A\rseqkit-2.14.0        | 6.8 MB    |                                      |   0% \r
\rconda-26.11.1        | 1.5 MB    | 3                                    |   1% \x1B[A\r
\rconda-26.11.1        | 1.5 MB    | ##6                                  |   7% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | #6                                   |   5% \rseqkit-2.14.0        | 6.8 MB    | ####3                                |  12% \rseqkit-2.14.0        | 6.8 MB    | #####8                               |  16% \r
\rconda-26.11.1        | 1.5 MB    | ###7                                 |  10% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | ########                             |  22% \r
\rconda-26.11.1        | 1.5 MB    | ####5                                |  13% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | #########7                           |  27% \rseqkit-2.14.0        | 6.8 MB    | ############3                        |  34% \r
\rconda-26.11.1        | 1.5 MB    | ######4                              |  18% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | ##############3                      |  40% \r
\rconda-26.11.1        | 1.5 MB    | ###########7                         |  33% \x1B[A\r
\rconda-26.11.1        | 1.5 MB    | #############9                       |  39% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | ###############9                     |  44% \r
\rconda-26.11.1        | 1.5 MB    | ###############8                     |  44% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | ###################8                 |  55% \rseqkit-2.14.0        | 6.8 MB    | ######################3              |  62% \r
\rconda-26.11.1        | 1.5 MB    | ###################6                 |  55% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | #######################7             |  66% \rseqkit-2.14.0        | 6.8 MB    | #########################            |  70% \r
\rconda-26.11.1        | 1.5 MB    | #########################3           |  70% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | ###########################1         |  75% \r
\rconda-26.11.1        | 1.5 MB    | #############################4       |  82% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | ################################7    |  91% \r
\rconda-26.11.1        | 1.5 MB    | ################################8    |  91% \x1B[A\r
\rconda-26.11.1        | 1.5 MB    | #################################### | 100% \x1B[A\rseqkit-2.14.0        | 6.8 MB    | #################################### | 100% \rseqkit-2.14.0        | 6.8 MB    | #################################### | 100% \rseqkit-2.14.0        | 6.8 MB    | #################################### | 100% \r
\rconda-26.11.1        | 1.5 MB    | #################################### | 100% \x1B[A\r
\rconda-26.11.1        | 1.5 MB    | #################################### | 100% \x1B[A\r                                                                               \r\r
\r                                                                               \x1B[A\r\r
Preparing transaction: \\ \b\bdone\r
Verifying transaction: / \b\bdone\r
Executing transaction: \\ \b\bdone\r
\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ seqkit version\r
\x1B[?2004l\rseqkit v2.14.0\r
\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ seqkit stats dna/*.fasta\r
\x1B[?2004l\r\x1B[31m[ERRO]\x1B[0m stat dna/*.fasta: no such file or directory\r
\x1B[?2004h(base) \x1B]0;arun_k@cloudshell: ~\x07\x1B[01;32marun_k@cloudshell\x1B[00m:\x1B[01;34m~\x1B[00m\x1B[01;33m\x1B[00m$ exit\r
\x1B[?2004l\rexit\r

Script done on 2026-12-23 14:58:30+05:30 [COMMAND_EXIT_CODE="255"]
`;export{b as default};
