# x2-cs: expansions of nine live CS and academic-systems prompts

Researched 2026-12-04 (overnight run). Database: `research/db/x2-cs.json`. Web searches used: 8 of 22. Most evidence came from direct fetches of course sites (cs.cmu.edu/~15122, ~15150, ~112, ~213, csd.cmu.edu/course/*), cmu.edu/computing, and local SOC data.

## Name a 15-213 lab: no new answers (set complete)

The F26 labs page (https://www.cs.cmu.edu/~213/labs.html) lists L0 C Programming, L1 Data, L2 Bomb, L3 Attack, L4 Cache, L5a/b Malloc, L6 Shell, L7 Proxy, L8 SFS. Every one, and every retired CS:APP lab found in round 1, is already live. Rejected: Parsons puzzle and code reviews (graded parts of labs), Malloc checkpoint/final (parts of L5). No db entry was written for this prompt.

## Name a CMU course (number or name)

id `x2-cmu-course`

**Inclusion rule:** Any CMU course that ran in Pittsburgh: the live list already holds every undergraduate-numbered course offered Fall 2025 to Spring 2027 (courses-all-colleges); this round adds high-profile graduate courses many students take or know, and retired core courses that students and alumni still name.

**Edge cases:**
- Grad twins of undergraduate courses (15-651, 15-645, 15-513, 15-640, 15-559, 17-514, 11-685, 15-605) are not new answers; they are listed as alias suggestions for the live answer.
- 16-720 and 10-701 share titles with live answers (16-385 Computer Vision, 10-301 Introduction to Machine Learning), so they get number-only aliases.
- Retired 15-211 and 15-212 count as historical courses: they were the SCS core until about 2011 and alumni still name them.

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| grad | verified | 18-613 | Foundations of Computer Systems | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=18613&SEMESTER=F26), [studentPress 2026-12](https://cmucourses.com/course/18-613) |
| grad | verified | 10-701 | 701 | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=10701&SEMESTER=F26), [studentPress 2026-12](https://cmucourses.com/course/10-701) |
| tenured | verified | 16-720 | 720 | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=16720&SEMESTER=F26), [studentPress 2026-12](https://cmucourses.com/course/16-720) |
| tenured | verified | 15-721 | 721 / Advanced Database Systems | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=15721&SEMESTER=F25), [studentPress 2026-12](https://cmucourses.com/course/15-721) |
| tenured | verified | 10-725 | 725 / Optimization for Machine Learning / Convex Optimization | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=10725&SEMESTER=F26), [studentPress 2026-12](https://cmucourses.com/course/10-725) |
| tenured | verified | 15-745 | 745 / Optimizing Compilers for Modern Architectures / Optimizing Compilers | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=15745&SEMESTER=F25), [studentPress 2026-12](https://cmucourses.com/course/15-745) |
| tenured | verified | 15-780 | 780 / Graduate Artificial Intelligence / Graduate AI | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=15780&SEMESTER=S26), [studentPress 2026-12](https://cmucourses.com/course/15-780) |
| tenured | verified | 11-667 | 667 / Large Language Models Methods and Application / Large Language Models | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=11667&SEMESTER=F25), [studentPress 2026-12](https://cmucourses.com/course/11-667) |
| tenured | verified | 16-831 | 831 / Introduction to Robot Learning / Robot Learning | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=16831&SEMESTER=F26), [studentPress 2026-12](https://cmucourses.com/course/16-831) |
| grad | verified | 76-102 | Advanced First Year Writing | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76102&SEMESTER=F26), [studentPress 2026-12](https://cmucourses.com/course/76-102) |
| tenured | verified | 15-211 | 211 / Fundamental Data Structures and Algorithms | [official undated](https://www.cs.cmu.edu/~211/info), [official 2026](https://csd.cmu.edu/academics/all-courses?page=0) |
| tenured | verified | 15-212 | 212 / Principles of Programming | [official undated](https://www.cs.cmu.edu/~me/212/), [reference 2010](https://www.cs.tufts.edu/~nr/cs257/archive/bob-harper/CMU-CS-10-140.pdf) |

**Rejected**

- **15-651, 15-645, 15-513, 15-640, 15-559, 17-514, 11-685, 15-605, 99-102**: Cross-listed or grad twin of a live answer; see aliasSuggestions.
- **85-211, 85-241, 70-100, 36-217, 16-311, 15-424**: Not in SOC F25-S27; would need a dated archive source showing they ran (not found within budget).
- **15-111, 15-100, 15-128**: Historical intro courses; no CMU page found (archive URLs 404).
- **StuCo 98-xxx individual courses**: Live list has StuCo as a family answer; kept out, as in round 1.

**Alias suggestions for live answers** (the pipeline cannot add aliases to existing answers)

- 15-451: add 15-651, 15651 (https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=15651&SEMESTER=F26)
- 15-445: add 15-645, 15645 (https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=15645&SEMESTER=F26)
- 15-213: add 15-513, 15513, 14-513, 14513 (https://www.cs.cmu.edu/~213/labs.html (page title 15-213/15-513/14-513))
- 15-440: add 15-640, 15640 (https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=15640&SEMESTER=F26)
- 15-259 Probability and Computing: add 15-559, 15559 (SOC cross-list)
- 17-214 Principles of Software Construction: add 17-514, 17514, Agentic Software Development (SOC: 17-214/17-514 now titled Agentic Software Development)
- 11-785: add 11-685, 11685, 11-485, 11485 (SOC cross-list 11-485/11-685/11-785)
- 15-410: add 15-605, 15605 (SOC cross-list)
- 99-101: add 99-102, 99102, Core@CMU, Core at CMU (SOC F26: 99-101 and 99-102 are now titled Core@CMU)

**Re-tier suggestions**

- 73-102 Principles of Microeconomics: tenured -> upper. 81 Pittsburgh sections and 8 lectures 2024-27; a gen-ed most non-CS students take.
- 09-105 Introduction to Modern Chemistry I: tenured -> upper. 41 sections, 6 lectures; its sequel 09-106 is already upper.
- 70-122 Introduction to Accounting: tenured -> grad. 59 sections, 14 lectures; Tepper core.
- 33-104 Experimental Physics: tenured -> grad. 35 sections, 18 lectures; required lab for many MCS/CIT majors.
- 18-240: tenured -> grad. ECE core, 21 sections.
- 15-411: tenured -> grad. Famous SCS systems elective (Compilers), 16 sections.
- 21-241: grad -> upper. 103 sections, 18 lectures: the largest math course after 21-127; every SCS/MCS student takes it.
- 21-122: grad -> upper. 74 sections; 21-120 is upper and 21-122 is its standard sequel.
- 21-259: grad -> upper. 68 sections, 12 lectures; engineering-core calculus.
- 15-451: grad -> upper. SCS core (Algorithms), 60 sections with its 15-651 twin; as known as 15-251.
- 33-141: grad -> upper. 59 sections; first-year engineering physics; 33-142 is already upper.
- 36-200: grad -> upper. 53 sections; Dietrich gen-ed Reasoning with Data.
- 18-100: grad -> upper. Intro ECE course every CIT first-year can take; 40 sections.
- 95-760 Decision Making Under Uncertainty: upper -> grad. Heinz graduate course; its section count reflects many small grad sections, not undergrad fame.
- 94-433 Optimization for DAS: upper -> grad. Small Heinz course; 10 sections; few undergraduates would name it.
- 48-510 Advanced Options Studio: upper -> grad. Upper-level architecture studio; only architecture majors know it.
- 48-410 Advanced Options Studio II: upper -> grad. Same as 48-510.
- 57-411 Musical Theater on Stage and Screen: upper -> grad. Music elective; section count is per-student studio sections.
- 24-204 TechSpark: Metal Jewelry: upper -> grad. Niche mini; many tiny sections inflate it.
- 24-207 TechSpark: Wood Shop CNC Router: upper -> grad. Niche mini; many tiny sections inflate it.

**Notes:** The gem 99-101 is now titled Core@CMU and is required of every first-year (51 sections); it is no longer a rare answer under that name. Only the old name C@CM / Computing @ Carnegie Mellon is a deep cut. Reviewer may want a different gem.

## Name a 15-122 topic, tool, or assignment

id `x2-15122-topic`

**Inclusion rule:** A lecture topic, programming assignment, tool or assessment format named on an official 15-122 course page (cs.cmu.edu/~15122 or its archive).

**Edge cases:**
- Assignments with the same subject as a live topic count separately only when students know them by the assignment name (Bloom Filters, Huffman); "Editor" and "Pixels" are aliases of live answers.
- Generic editors (Vim, VS Code) are excluded as not 122-specific.

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| upper | verified | Arrays | Array | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2026-12](https://www.cs.cmu.edu/~15122/schedule.shtml) |
| grad | verified | Linear search | Searching arrays / Linear search algorithm | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| grad | verified | Huffman coding | Huffman compression / Huffman / Huffman trees | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| grad | verified | Bloom filters | Bloom filter / Bloom | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | Peg Solitaire | Peg / Pegs | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | Ropes | Rope / Rope data structure | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | Speller | Spell checker / Spellcheck | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | String buffers | strbuf / String buffer | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | Text buffers | tbuf / Text buffer | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | Scavenger Hunt | Scavhunt / 122 scavenger hunt | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml), [official 2025-08](https://www.cs.cmu.edu/~15122-archive/f25/handouts.shtml) |
| tenured | verified | Check-ins | Checkin | [official 2026-12](https://www.cs.cmu.edu/~15122/schedule.shtml) |
| grad | verified | Autolab |  | [official 2026-12](https://www.cs.cmu.edu/~15122/schedule.shtml), [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml) |
| grad | verified | Linux terminal | Terminal / Command line / Unix terminal | [official 2026-12](https://www.cs.cmu.edu/~15122/handouts.shtml) |

**Rejected**

- **Honk (and Chonk)**: The 15-122 goose mascot on the staff page (https://www.cs.cmu.edu/~15122/schedule.shtml config); delightful but not a topic, tool or assignment. Reviewer may add as a tenured answer.
- **Vim / VS Code**: Course guides exist but the tools are generic.
- **Exp**: Assignment name only; unclear what students call it.
- **Generic Queues**: Covered by live "Generic data structures".

**Alias suggestions for live answers** (the pipeline cannot add aliases to existing answers)

- Gap buffers: add Editor (https://www.cs.cmu.edu/~15122/handouts.shtml (assignment "Editor"))
- Two's complement: add Ints, Integers (Lecture 2 "Ints")
- Doslingos: add Dos Lingos (Assignment "Dos Lingos")

## Name a 15-150 concept

id `x2-15150-concept`

**Inclusion rule:** A concept taught as a lecture, lab or homework topic in 15-150, per the official course pages or the course-staff SML Help reference site.

**Edge cases:**
- Library and assignment names (Polysort, Matrix) are not concepts.
- Cost analysis is kept separate from Work and span because the lectures teach it as asymptotic analysis of recurrences.

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| grad | verified | Imperative programming | References / Ref cells / ref / Mutable state / Mutation | [official 2026-12](https://www.cs.cmu.edu/~15150/lect.html), [official 2026-12](https://www.cs.cmu.edu/~15150/assign.html), [official 2026-12](https://smlhelp.github.io/book/docs/concepts/imperative/) |
| grad | verified | Cost analysis | Asymptotic analysis / Big-O | [official 2026-12](https://www.cs.cmu.edu/~15150/lect.html), [official 2026-12](https://smlhelp.github.io/book/docs/concepts/asymptotic/) |
| grad | verified | Specifications | Specs / REQUIRES / ENSURES / Requires and ensures | [official 2026-12](https://smlhelp.github.io/book/docs/concepts/recursion/) |
| grad | verified | Lists | List / Lists and structural induction | [official 2026-12](https://www.cs.cmu.edu/~15150/lect.html) |
| grad | verified | Trees | Binary trees / Tree / Tree recursion | [official 2026-12](https://smlhelp.github.io/book/docs/concepts/recursion/), [official 2026-12](https://www.cs.cmu.edu/~15150/assign.html) |
| tenured | verified | Records | Record types | [official 2026-12](https://smlhelp.github.io/book/docs/concepts/beyond/) |
| tenured | verified | Partial application | Partial evaluation | [official 2026-12](https://smlhelp.github.io/book/docs/concepts/hof/) |
| tenured | verified | Evaluation | Evaluation semantics / Stepping / Evaluation order | [official 2026-12](https://smlhelp.github.io/book/docs/concepts/basic/eval/) |

**Rejected**

- **Polysort**: Homework name, not a concept.
- **PL Theory**: Bonus lecture only.
- **Proofs / proof guidelines**: Covered by live Induction.

## Name a 15-112 topic, tool, or assignment

id `x2-15112-topic`

**Inclusion rule:** A topic, named example, tool, assignment or course event on an official 15-112 course site (cs.cmu.edu/~112*) from 2019 onward (same rule as acad2-112-topic).

**Edge cases:**
- Named homework problems count (wordSearch, Caesar cipher) because students remember them by name; tiny helper functions do not.
- Comps are now explained on the Comp1 page, which resolves the round-2 rejection.

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| grad | verified | Comps | Comp / Comp retakes / Comp Prep / Competency checks | [official 2026-12](https://www.cs.cmu.edu/~112/schedule.html), [official 2026-12](https://www.cs.cmu.edu/~112/notes/Comp1.html), [official 2026-12](https://www.cs.cmu.edu/~112/notes/Prep1.html) |
| tenured | verified | Mini-Project | Hw7 mini-project | [official 2026-12](https://www.cs.cmu.edu/~112/schedule.html), [official 2026-12](https://www.cs.cmu.edu/~112/notes/Hw7.html) |
| grad | verified | almostEqual | Float hazards / Hazards of float conditions | [official 2026-12](https://www.cs.cmu.edu/~112/notes/extra-topic-hazards-of-float-conditions.html) |
| grad | verified | Exceptions | try and except / try/except | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/notes-exceptions.html), [official 2026-12](https://www.cs.cmu.edu/~112/notes/Week2.html) |
| grad | verified | Debugging | Debugging notes | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/notes-debugging.html), [official 2022-09](https://www.cs.cmu.edu/~112-f22/schedule.html) |
| grad | verified | Caesar cipher | applyCaesarCipher / Caesar | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw3.html) |
| grad | verified | wordSearch | makeWordSearch | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw5.html), [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/2d-list-case-studies.html) |
| tenured | verified | Freddy Fractal Viewer | Freddy fractal | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw9.html) |
| tenured | verified | Knight's Tour |  | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw10.html) |
| tenured | verified | King's Tour | isKingsTour | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw5.html) |
| tenured | verified | Magic square | isMagicSquare | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw5.html) |
| tenured | verified | playPig | Pig / Pig dice game | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw2.html) |
| tenured | verified | Carryless arithmetic | carrylessAdd / carrylessMultiply | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw2.html) |
| tenured | verified | Little Alchemy |  | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw8.html) |
| tenured | verified | bestScrabbleScore | Scrabble | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw4.html) |
| tenured | verified | Mastermind | mastermindScore | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw3.html) |
| tenured | verified | Yahtzee | playThreeDiceYahtzee / Three-dice Yahtzee | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw1.html) |
| tenured | verified | Look-and-say | inverseLookAndSay | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw4.html) |
| tenured | verified | Game trees | GameTree / NimGameTree / Nim | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/hw10.html) |
| tenured | verified | String formatting | f-string formatting / Format strings | [official 2026-12](https://www.cs.cmu.edu/~112/notes/Week2.html) |
| tenured | verified | Walrus operator | Walrus | [official 2026-12](https://www.cs.cmu.edu/~112/notes/Week2.html) |
| tenured | verified | Special methods | Dunder methods / Magic methods | [official 2026-12](https://www.cs.cmu.edu/~112/notes/) |
| tenured | verified | File IO | Files / Recursion and files / Basic file IO | [official 2026-12](https://www.cs.cmu.edu/~112/notes/) |
| tenured | verified | Robotics | Robotics advanced topic | [official 2026-12](https://www.cs.cmu.edu/~112/notes/advanced-topic-robotics.html), [official 2026-12](https://www.cs.cmu.edu/~112/notes/Week7.html) |
| tenured | verified | PracticeQuizzer | 112 PracticeQuizzer | [official 2026-12](https://www.cs.cmu.edu/~112/notes/Week1.html) |
| tenured | verified | Student Contract | 112 Student Contract | [official 2026-12](https://www.cs.cmu.edu/~112/notes/Prep1.html) |
| tenured | verified | SQL advanced topic | SQL | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/notes-sql.html), [official 2022-09](https://www.cs.cmu.edu/~112-f22/schedule.html) |
| tenured | verified | C++ advanced topic | C++ | [official 2022-09](https://www.cs.cmu.edu/~112-f22/notes/notes-c-plus-plus.html), [official 2022-09](https://www.cs.cmu.edu/~112-f22/schedule.html) |

**Rejected**

- **Kiro (IDE)**: Named only in F26 Hw7; too new.
- **Snake, Pygame, VS Code**: Rejected in round 2; nothing new found.
- **Quizzes / Midterms / Labs / Preps**: Generic course structure.
- **getKthDigit, nearestOdd and other one-line helpers**: Too small to be remembered by name.

## Name a programming language taught in a CMU course

id `x2-cmu-language`

**Inclusion rule:** A programming, hardware-description, query or proof language that a CMU credit course (including StuCo) teaches or uses as its main language for assignments, per an official course page.

**Edge cases:**
- Proof assistants and verification languages (Lean, Why3) count because students write programs in them.
- Frameworks (Rails, PyTorch) are aliases of their language or excluded.

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| grad | verified | Lean | Lean 4 / Lean prover | [official 2025-01](https://www.cs.cmu.edu/~mheule/15311-s25/), [official 2024-01](https://www.cs.cmu.edu/~mheule/15311-s24/) |
| grad | verified | Ruby | Ruby on Rails / Rails | [official 2017](https://www.cmu.edu/information-systems/images/syllabi/67272-app-des-dev-s17.pdf), [studentPress undated](https://sambuz.com/doc/basic-rails-projects-ppt-presentation-1036076) |
| grad | verified | Swift |  | [official undated](https://www.andrew.cmu.edu/course/98-222) |
| grad | verified | RISC-V | RISC-V assembly | [official 2026](https://www.ece.cmu.edu/~ece447/) |
| tenured | verified | Prolog |  | [official 2023-01](https://www.cs.cmu.edu/~fp/courses/15317-s23/) |
| tenured | verified | Datalog |  | [official 2023-01](https://www.cs.cmu.edu/~fp/courses/15317-s23/) |
| tenured | verified | Why3 | WhyML | [official 2026](https://www.cs.cmu.edu/~15414/) |
| tenured | verified | Mathematica | Wolfram Language / Wolfram | [official 2026](https://www.cs.cmu.edu/~cdm/) |
| tenured | verified | Nyquist |  | [official undated](https://www.cs.cmu.edu/~music/icm/), [official undated](https://www.cs.cmu.edu/~rbd/doc/nyquist/) |
| tenured | verified | Lisp | Scheme | [official 2026-12](https://www.cs.cmu.edu/~112/notes/advanced-topic-lisp.html), [official 2026-12](https://www.cs.cmu.edu/~112/notes/Week7.html) |

**Rejected**

- **KeYmaera X**: A prover tool for 15-424, not a language; course not in SOC F25-S27.
- **Haskell**: No CMU course page found (search found none).
- **HTML/CSS**: Markup; no course page fetched within budget.
- **C#**: Unity courses not verified.

## Name a website or system CMU students use

id `x2-cmu-website`

**Inclusion rule:** A website, app, network or IT system provided by CMU (or run for CMU students) that undergraduates use, per cmu.edu Computing Services or another official page.

**Edge cases:**
- Networks count alongside CMU-SECURE (already live).
- Generic consumer apps only count when CMU provisions them (CMU Gmail, ChatGPT Edu).

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| upper | verified | Gmail | CMU Gmail / Google Workspace / Google Mail / Andrew email | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | Google Drive | Drive | [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | Microsoft 365 | Office 365 / Microsoft Office / OneDrive | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | VPN | Cisco VPN / CMU VPN / Virtual Private Network | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | eduroam |  | [official 2026-12](https://www.cmu.edu/computing/services/endpoint/network-access/wireless/) |
| tenured | verified | CMU-DEVICE |  | [official 2026-12](https://www.cmu.edu/computing/services/endpoint/network-access/wireless/) |
| tenured | verified | CMU-GUEST |  | [official 2026-12](https://www.cmu.edu/computing/services/endpoint/network-access/wireless/) |
| grad | verified | Campus printing | Print quota / Printing / Andrew printing | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | Plaid Cash |  | [official 2026-12](https://www.cmu.edu/idplus/), [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | My Plaid Student | MyPlaid | [official 2026-12](https://www.cmu.edu/computing/start/students.html) |
| grad | verified | PRT Ready2Ride | Ready2Ride | [official 2026-12](https://www.cmu.edu/computing/start/students.html) |
| grad | verified | ChatGPT Edu |  | [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | CMU Login | Entra ID / Microsoft Entra | [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | Virtual Andrew |  | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | Microsoft Teams | Teams | [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | Google Meet |  | [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | Webex | Cisco Webex | [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | LinkedIn Learning |  | [official 2026-12](https://www.cmu.edu/computing/start/students.html) |
| tenured | verified | NameCoach |  | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | Security 101 |  | [official 2026-12](https://www.cmu.edu/computing/start/students.html), [official 2026-12](https://www.cmu.edu/computing/services/) |
| tenured | verified | GitHub Enterprise | CMU GitHub | [official 2026-12](https://www.cmu.edu/computing/services/) |
| grad | verified | OH Queue | OHQ / Office hours queue | [official 2026-12](https://www.cs.cmu.edu/~15150/resources.html), [official 2026-12](https://www.cs.cmu.edu/~15122/schedule.shtml) |
| grad | verified | CMU Eats |  | [studentPress 2026-12](https://github.com/ScottyLabs/cmueats) |

**Rejected**

- **Course Catalog**: coursecatalog.web.cmu.edu failed TLS; not verified this round.
- **GET / Transloc**: Not verified on an official page.

**Alias suggestions for live answers** (the pipeline cannot add aliases to existing answers)

- unix.andrew.cmu.edu: add Timeshare Linux (https://www.cmu.edu/computing/start/students.html ("Virtual Andrew or Timeshare Linux"))

## Name a CMU professor students know from class

id `x2-cmu-professor`

**Inclusion rule:** A CMU faculty member who has taught an undergraduate course at CMU since 2018 (including emeriti), by full name or surname; teaching staff only, no students.

**Edge cases:**
- The live list is the S24-S25 SOC instructor list, so faculty who did not teach in those terms were missing.
- Surname "Pfenning" is currently an alias of Andreas Pfenning; Frank Pfenning is far better known, so the alias should move (see aliasSuggestions).

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| upper | verified | Michael Erdmann | Erdmann / Mike Erdmann | [official 2026-12](https://www.cs.cmu.edu/~15150/), [official 2026-12](https://www.cs.cmu.edu/~15150/staff.html) |
| grad | verified | Stephen Brookes | Steve Brookes / Brookes | [official 2026-12](https://www.cs.cmu.edu/~15150/), [official 2026-12](https://www.cs.cmu.edu/~15150/staff.html) |
| grad | verified | Frank Pfenning |  | [official 2024-08](https://csd.cmu.edu/course/15316/f24), [official 2023-01](https://www.cs.cmu.edu/~fp/courses/15317-s23/), [official 2026-12](https://www.cs.cmu.edu/~15150/) |
| grad | verified | Gary Miller | Gary L. Miller | [official 2026-12](https://www.cs.cmu.edu/~15451/) |
| grad | verified | Henry Chai | Chai | [official 2026-12](https://www.cs.cmu.edu/~hchai2/) |
| grad | verified | James Hoe | Hoe / James C. Hoe | [official 2026-12](https://www.ece.cmu.edu/~ece447/) |
| grad | verified | Rebecca Nugent | Nugent | [official 2026-12](https://www.stat.cmu.edu/~rnugent/PUBLIC/education.html), [official 2017](https://www.stat.cmu.edu/~rnugent/PUBLIC/teaching/200syllabus.pdf) |
| tenured | verified | Cosma Shalizi | Shalizi | [official 2026-12](https://www.stat.cmu.edu/~cshalizi/uADA/) |
| tenured | verified | Anupam Gupta | Gupta | [official 2026-12](https://www.cs.cmu.edu/~15451/) |
| tenured | verified | Carl Kingsford | Kingsford | [official 2026-12](https://www.cs.cmu.edu/~15451/) |
| tenured | single-source | Deborah Brandon |  | [official undated](https://www.cmu.edu/math/people/faculty/brandon.html) |
| tenured | single-source | Russell Walker | Russ Walker | [official undated](https://www.cmu.edu/math/people/faculty/walker.html) |

**Rejected**

- **Avrim Blum, Victor Adamchik, Jeannette Wing**: Last listed teaching here before 2018 (15-451/15-150 past-instance lists); fails the since-2018 rule.
- **Andre Platzer**: 15-424 page fetched but no dated offering; moved to KIT; recheck.
- **Brandon Wu, Harrison Grodin and other summer 15-150 instructors**: PhD students/TAs, not faculty.

**Alias suggestions for live answers** (the pipeline cannot add aliases to existing answers)

- Zeliha Dilsun Kaynar: add Dilsun Kaynar, Dilsun (https://www.cs.cmu.edu/~15150/ ("taught by Dilsun Kaynar"))
- James McCann: add Jim McCann (common usage on 15-466 pages)
- Phillip Gibbons: add Phil Gibbons (https://csd.cmu.edu/course/15213/f24)
- Rashmi Korlakai Vinayak: add Rashmi Vinayak (common short form)
- Pat Virtue: add Patrick Virtue (https://csd.cmu.edu/course/15281/f24 (instructor Patrick Virtue))
- Andreas Pfenning: remove Pfenning (Move the surname alias to Frank Pfenning, the far better-known Pfenning.) ()

**Notes:** Matching bug to check: judge("Manuel Blum") currently scores as Rachel Mandelbaum (typo tolerance against an alias). Manuel Blum is not an answer (not teaching), but the fuzzy match is a false positive.

## Name a CMU acronym or abbreviation

id `x2-cmu-acronym`

**Inclusion rule:** An acronym or abbreviation used at CMU for a CMU unit, office, program, role, building or student body, attested on an official CMU page.

**Edge cases:**
- Building codes count here (GHC and CUC are already live) as well as on the building-code prompt.
- Course-staff roles count (OH and TA are live).

**New answers**

| Tier | Status | Answer | Aliases | Sources |
|---|---|---|---|---|
| upper | verified | CA | Community Advisor | [official 2026-12](https://www.cmu.edu/housing/residential-experience/involvement-and-leadership/ra-and-ca-selection.html), [official 2022](https://www.cmu.edu/housing/residential-experience/images-and-pdfs/ca-position-description-spring-2022.pdf) |
| upper | verified | WEH | Wean Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| upper | verified | DH | Doherty Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | NSH | Newell-Simon Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | BH | Baker Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | PH | Porter Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | POS | Posner Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | HH | Hamerschlag Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | MM | Margaret Morrison | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | TEP | Tepper Quad / Tepper Building | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| tenured | verified | TCS | TCS Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| tenured | verified | CIC | Collaborative Innovation Center | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| tenured | verified | HBH | Hamburg Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| tenured | verified | MI | Mellon Institute | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| tenured | verified | CYH | Cyert Hall | [official 2026-12](https://www.cmu.edu/hub/legend.html) |
| grad | verified | MechE | Mechanical Engineering | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/search) |
| grad | verified | ChemE | Chemical Engineering | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/search) |
| grad | verified | C@CM | Computing at Carnegie Mellon / Computing @ Carnegie Mellon | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=99101&SEMESTER=F26) |
| grad | verified | I&A | Interpretation and Argument | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/courseDetails?COURSE=76101&SEMESTER=F26) |
| grad | verified | BHA | Bachelor of Humanities and Arts | [official 2026-12](https://www.cmu.edu/bxa/) |
| tenured | verified | BSA | Bachelor of Science and Arts | [official 2026-12](https://www.cmu.edu/bxa/) |
| tenured | verified | BCSA | Bachelor of Computer Science and Arts | [official 2026-12](https://www.cmu.edu/bxa/) |
| grad | verified | SASC | Student Academic Success Center | [official 2026-12](https://www.cmu.edu/student-success/) |
| grad | verified | GSA | Graduate Student Assembly | [official 2026-12](https://www.cmu.edu/stugov/gsa/), [official 2026-12](https://tartanconnect.cmu.edu/) |
| tenured | verified | SURF | Summer Undergraduate Research Fellowship | [official 2026-12](https://www.cmu.edu/uro/) |
| tenured | verified | SDC | Student Dormitory Council | [official 2026-12](https://tartanconnect.cmu.edu/) |
| tenured | verified | SIT | Student Involvement and Traditions | [official 2026-12](https://www.cmu.edu/student-affairs/sit/), [official 2026-12](https://tartanconnect.cmu.edu/) |
| tenured | verified | CSDI | Center for Student Diversity and Inclusion | [official 2026-12](https://www.cmu.edu/student-diversity/), [official 2026-12](https://www.cs.cmu.edu/~15150/) |
| tenured | verified | CBD | Computational Biology Department | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/search) |
| tenured | verified | CMIST | Institute for Strategy and Technology | [official 2026-12](https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/search) |
| tenured | verified | NREC | National Robotics Engineering Center | [official 2026-12](https://www.nrec.ri.cmu.edu/) |
| tenured | verified | CERT | CERT Division / Computer Emergency Response Team | [official 2026-12](https://www.sei.cmu.edu/about/divisions/cert/) |
| tenured | verified | GSIA | Graduate School of Industrial Administration | [reference 2026-12](https://en.wikipedia.org/wiki/Tepper_School_of_Business) |
| tenured | single-source | MMCC | Margaret Morrison Carnegie College | [reference 2026-12](https://en.wikipedia.org/wiki/Margaret_Morrison_Carnegie_College) |

**Rejected**

- **P/W**: Seen on the 15-112 schedule ("P/W Deadline") but meaning not confirmed on a registrar page.
- **SHS, GCC, OCSI, CNBC, ODR**: Fetched pages did not show the acronym; recheck.
- **PRT**: Pittsburgh transit, not a CMU acronym.

**Notes:** Live answers "asa", "sura" and "huray" are lowercase entries with no expansion; check whether they are review-board typos.

