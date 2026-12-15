# x9 academics: taxonomy

Domain: academic life across all colleges, without subject-specific course lists (those are paused).
Sources: r/cmu posts and comments, CMU Sidechat, the TartanConnect export, the Schedule of Classes snapshot
(`research/data/soc-courses.json`), and official cmu.edu pages (gen-ed pages, C@CM, Eberly syllabus checklist,
academic integrity policy, OURSD, FSO, study abroad, Dietrich special programs).
Db file: `research/db/x9-academics.json`.

Legend: **PROMPT** = new prompt, **EXP** = expansion of a live prompt, *dropped* = not used (reason given).

## 1. Requirements and curriculum
- 1.1 University-wide first-year requirements
  - First-Year Writing (Interp 76-101, the 76-106/107/108 minis, Advanced FYW). *Dropped as its own prompt*: assignments vary by section and can't be checked; FYW is an answer in 1.2 and on the live orientation prompt.
  - 99-101 (Computing Skills Workshop, then C@CM, then Core@CMU): units, activities, rules → **PROMPT** "Name something from 99-101 (Computing @ Carnegie Mellon / Core@CMU)" (30 answers, gem *Did I Get This?*)
- 1.2 Gen-ed categories by college → **PROMPT** "Name a gen-ed requirement or category at CMU (any college's)" (31, gem *Engage in the Arts*)
  - Dietrich: Foundations (6), Disciplinary Perspectives (5), Special Seminars (Grand Challenge, Justice and Injustice), Experiential Learning
  - CIT: PPC, SDM, I&I, W&E, EL
  - SCS: Cognition, Choice and Behavior; Economic, Political and Social Institutions; Cultural Analysis; Arts; Science and Engineering
  - MCS: Eureka, Science and Society, ENGAGE (Service / Arts / Wellness), Cultural/Global Understanding, nontechnical electives
  - Tepper and CFA: the official pages name no categories. *Gap.*
- 1.3 Required first-year courses by college (21-120, 15-112, 18-100, 70-106...). *Dropped*: it is a course list (paused), and the live orientation and course-nickname prompts already cover it.
- 1.4 Graduation requirements (360 units, minimum QPA, residency). *Dropped*: mostly duplicates the live calendar/grading prompt.

## 2. Course mechanics
- 2.1 Units
  - Unit values in the SOC → **PROMPT** "Name a number of units a CMU course can be worth" (21, gem *42*). Decimals are dropped by `norm`, so 1.5 and 15 collide; 1.5 is left out.
  - Unit jargon (overload, max units, FCE hours): already on the live calendar prompt.
- 2.2 The syllabus → **PROMPT** "Name something you'd find on a CMU course syllabus" (26, gem *Statement about units*)
- 2.3 Assessment formats (midterm, quiz, crit, jury, lab report, autograder...). Most are already on the live calendar prompt, so the missing ones → **EXP** to "Name a term from CMU's academic calendar, registration or grading" (10)
- 2.4 Grading policy terms (curve, regrade, late days, P/NP, voucher). Already live (calendar prompt). Nothing new to add.
- 2.5 Course formats (lecture, recitation, lab, studio, mini, seminar). Already live. *Dropped (duplicate).*
- 2.6 Exam rules and logistics (cheat sheet, evening exams, seating chart). Mostly live. *Dropped.*

## 3. Integrity → **PROMPT** "Name something from CMU's academic integrity rules: a violation, a penalty, or how cheaters get caught" (27, gem *Lying to get extra time*)
- 3.1 Violations: cheating, plagiarism, unauthorized assistance and the policy's examples
- 3.2 Sanctions and process: zero, failing the course, OCR, ARB, probation, suspension, expulsion
- 3.3 Detection: MOSS, proctoring, lockdown browsers, Turnitin

## 4. People who teach
- 4.1 Faculty ranks and tracks (teaching professor, adjunct, emeritus, University Professor)
- 4.2 Student course staff (TA, CA, head TA, grader, SI leader, peer tutor)
  → combined **PROMPT** "Name a job title on a CMU course's teaching staff" (22, gem *University Professor*)
- 4.3 Office-hours culture (the OH queue, frozen queues, Gates 5th floor). *Dropped*: not a closed list. The OH Queue is already on the live systems prompt.
- 4.4 Teaching awards (Doherty, Ashkin, Perlis, Elliott Dunlap Smith). *Dropped*: faculty-facing and too niche.

## 5. Tools
- 5.1 Course platforms (Canvas, Gradescope, Autolab, Piazza, Ed, Diderot). Already live (systems prompt).
- 5.2 Course software (CAD, EDA, music, stats, editors) → **EXP** to "Name a website or system CMU students use" (24, plus OLI). A standalone "software used in class" prompt would nearly duplicate the live list, which already has MATLAB, Vivado, Unity, Figma and others.
- 5.3 Textbooks (CS:APP, Infinite Descent, Matter & Interactions, DeGroot). *Dropped*: few corpus mentions (except CS:APP, Infinite Descent and Matter & Interactions), and most students could not name 2-3.

## 6. Degrees, majors and programs
- 6.1 Colleges and their abbreviations (CIT, SCS, MCS, Dietrich, CFA, Tepper, Heinz). *Dropped*: only 7 answers, and already covered by the live departments, acronyms and former-names prompts.
- 6.2 Majors with "and" in the name (joint and compound majors) → **PROMPT** "Name a CMU major with "and" in its name" (36, gem *Logic and Computation*). This is a constraint game over a subset of the live majors list; flagged as a possible near-duplicate.
- 6.3 Interdisciplinary, scholars and special programs (BXA and its four degrees, IDeATe, SHS, HSP, QSSP, IMB, WSP, Fifth-Year Scholars) → **PROMPT** "Name a CMU interdisciplinary, scholars or special undergrad program (like BXA or SHS)" (20, gem *Fifth-Year Scholars*)
- 6.4 Double-major pairings. *Dropped*: not closed.
- 6.5 Additional-major-only programs. *Dropped*: could not verify the set.
- 6.6 Degree types (BS, BFA, BArch, BHA, MS, PhD, DA). *Dropped*: overlaps the cut master's prompt, and the typical answers are generic.
- 6.7 Pre-professional tracks (pre-med/HPP, pre-law). *Dropped*: too small; HPP is an answer in 6.3.
- 6.8 Pre-College and summer programs for high schoolers (SAMS, NHSGA, PGSS). *Dropped*: an admissions/organizations topic, and not universal.

## 7. Honors and awards → **PROMPT** "Name an academic honor, honor society or prestigious scholarship a CMU undergrad can earn" (26, gem *Andrew Carnegie Society Scholar*)
- 7.1 CMU honors: Dean's List, University Honors, College Honors, honors thesis, ACS Scholar
- 7.2 Honor societies with CMU chapters: PBK, Phi Kappa Phi, Tau Beta Pi, HKN, Pi Tau Sigma, Mortar Board, Order of Omega, AED, Sigma Tau Delta
- 7.3 National fellowships (FSO): Fulbright, Goldwater, Rhodes, Marshall, Churchill, Truman, Gilman, Hertz, Schwarzman, Knight-Hennessy, NSF GRFP, Jennings
- 7.4 Latin honors. *Rejected*: no source found that CMU awards them.

## 8. Research → **PROMPT** "Name a way CMU undergrads get into research (a program, grant, course or event)" (21, gem *HURAY*)
- 8.1 OURSD grants and fellowships: SURG, ISURG, SURF, ISURF, SURA, HURAY, Presentation Awards
- 8.2 Events: Meeting of the Minds, poster sessions, proposal workshops
- 8.3 Course routes: independent study, research for credit, senior thesis
- 8.4 Informal routes: emailing a professor, research assistant jobs
- 8.5 External and departmental summer programs: REU, RISS

## 9. Study away → **PROMPT** "Name a university or program where CMU undergrads can spend a semester through CMU (exchange or CMU-run)" (18, gem *Georgia Tech-Lorraine*)
- 9.1 University-wide exchanges (9 partners, including CMU-Qatar)
- 9.2 Tepper departmental exchanges (5)
- 9.3 CIT sponsored programs (3)
- 9.4 CMU-run: Washington Semester
- 9.5 External providers (DIS, IES). *Excluded*: open-ended.

## 10. Jargon
- OH, TA, CA, FCE, QPA, units, recitation, voucher, mini: all on the live acronym, slang and calendar prompts.
- The missing academic acronyms (SHS, PBK, TBP, HKN, WSP, MOTM, DIGT, GCC) → **EXP** to "Name a CMU acronym or abbreviation" (8)
- FCE survey questions (hours per week, overall teaching rate...). *Dropped*: only about 10 items.
- Easy gen-ed courses (36-200, 82-282, 80-100...). *Dropped*: a course list, and opinion-based.
