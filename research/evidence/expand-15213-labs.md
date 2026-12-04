# expand-15213-labs

**Prompt:** Name a 15-213 lab

**Expands existing prompt:** Name a 15-213 lab

**Inclusion rule:** A graded lab assignment that has been handed out in 15-213 (or its 18-213/15-513 cross-lists) in any semester, per an official course page; homeworks, exams and checkpoints of an existing lab do not count.

**Answer count:** 10 live + 4 new = 14

**Closed-set note:** The set is nearly closed: CS:APP publishes 11 labs and the live list has all 10 distinct ones. Final count 14; it cannot honestly reach 20 without inventing labs.

## Edge-case rulings

- Malloc checkpoint/final (L5a/L5b) are parts of Malloc Lab, not separate answers.
- The 1998-99 matrix-transpose/cache-simulator labs are ancestors of Cache Lab; "Transpose" is better as a Cache Lab alias than a new answer.
- Fall 2002 "Beat the Prof" was a contest inside Lab 1 (Data Lab), not its own lab.
- The live list already holds every CS:APP lab, current and retired; new answers come only from CMU-specific labs (C Programming Lab, SFS Lab) and 1990s course pages.

## Answers (gem: Cookie Monster Lab)

- **C Programming Lab** [C Programming | cprogramminglab | C Lab | C Programming Lab 0 | L0]: upper, verified. L0, the first lab every current 213 student does; less storied than Bomb/Malloc so upper, not freshman. Sources: https://www.cs.cmu.edu/~213/labs.html (official, 2026-12); https://www.cs.cmu.edu/~213/schedule.html (official, 2026-12); https://www.cs.cmu.edu/afs/cs/academic/class/15213-s25/www/labs.html (official, 2025); https://www.cs.cmu.edu/afs/cs/academic/class/15213-f24/www/schedule.html (official, 2024)
- **SFS Lab** [sfslab | Shark File System | Shark File System Lab | File system lab | Filesystem lab]: grad, verified. L8, the newest and last lab (late April, 4%); students remember it less than Proxy. Sources: https://www.cs.cmu.edu/~213/labs.html (official, 2026-12); https://www.cs.cmu.edu/~213/schedule.html (official, 2026-12); https://www.cs.cmu.edu/afs/cs/academic/class/15213-s25/www/labs.html (official, 2025); https://www.cs.cmu.edu/afs/cs.cmu.edu/academic/class/15213-m25/www/lectures/48-file_systems.pdf (official, 2025-07)
- **Chat Client Lab** [Chat Client | Chat lab | Designing a Chat Client]: tenured, verified. Fall 1999 Lab 5 only; only alumni of that era would know it. Sources: https://www.cs.cmu.edu/afs/cs/academic/class/15213-f99/www/assigns.html (archive, 1999)
- **Cookie Monster Lab** [Cookie Monster | Cookienet | Cookie lab | Cookie Monster server]: scotty, verified. Gem candidate: Fall 1998 L4 had students read packets from a "cookie monster server over the cookienet". On merge keep Performance Lab as the live gem and drop this to tenured, or swap: both are true and obscure, this one is funnier. Sources: https://www.cs.cmu.edu/afs/cs/academic/class/15213-f98/www/assigns.html (archive, 1998)

## Rejected

- **Malloc checkpoint / Malloc final**: Parts of Malloc Lab (L5a/L5b).
- **Beat the Prof**: A Data Lab contest (F02), not a lab.
- **Matrix transpose lab / Optimizing Matrix Transpose (F98-F99)**: Precursor of Cache Lab; recommend "Transpose" as a Cache Lab alias instead.
- **Homeworks H1-H4 (decompiling, floating point, address translation, concurrency)**: Homework assignments, not labs.
- **Tiny web server**: Part of Proxy Lab material, not its own lab.

## Missing aliases on live answers (recommend adding on merge)

- Buffer Lab: add "Bufbomb" (the binary is called bufbomb in CS:APP2e).
- Cache Lab: consider "Transpose" / "Matrix transpose".

## Queries run (round 2, Dec 2026)

- WebSearch: 15-213 sfslab "file system" lab CMU
- WebSearch: reddit cmu 15-213 sfslab OR "c programming lab" (no Reddit threads returned)
- WebFetch: csapp.cs.cmu.edu/3e/labs.html; ~213/labs.html; ~213/schedule.html; 15213-f02, f98, f99, f00, f11 course pages; 15213-m25 file systems lecture PDF (F17 page needed CMU login)
- Reddit: plain "reddit cmu ..." queries returned no Reddit URLs, so reddit counts are 0 (needs a human pass).

## Round 4 (Dec 2026)

Live 10 + round-2 4 = 14; two verified additions bring the merged prompt to 16.

- **Cord Lab** [Cordlab | Cord | Cord Lab 0]: tenured, verified. The 15-513 version of L0 in summer terms (the inclusion rule covers the 15-513 cross-list). Sources: https://www.cs.cmu.edu/afs/cs/academic/class/15213-m22/www/labs.html (official, Summer 2022: "C Programming Lab (213) / Cord Lab (513)"); https://www.cs.cmu.edu/afs/cs.cmu.edu/academic/class/15213-m25/www/labs.html (official, Summer 2025: "C Programming / Cord Lab").
- **Garbage Collector Lab** [Garbage Collection Lab | Garbage Collector | Conservative Garbage Collector | GC]: tenured, verified. Spring 2000 and Spring 2001 L3. Sources: https://www.cs.cmu.edu/afs/cs/academic/class/15213-s00/L3/L3.ps (official handout, 2000-03: "Lab Assignment L3: Implementing a Conservative Garbage Collector", a mark-and-sweep collector for C); https://www.cs.cmu.edu/afs/cs/academic/class/15213-s00/www/L3.html (official, 2000: "Garbage Collection Statistics"); https://www.cs.cmu.edu/afs/cs/academic/class/15213-s01/www/L3.html (official, 2001: "garbage collection stats", "The lab that gives 213 its zip").
- "GC Lab" was left out as an alias because it is one typo from the existing "C Lab" alias of C Programming Lab.

Rejected this round: S00 L5 chat server (same lab as Chat Client Lab); S01 L4 heat-diffusion optimisation (a Performance Lab variant).

Pages checked: 15213-s00, f00, s01 assigns pages and their L1-L5 pages; f01, f02, s03 labs pages (all labs already listed); m22 and m25 labs pages. F16-F24 and S18-M24 pages redirect to CMU login, so they were not read.
