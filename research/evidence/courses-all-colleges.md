# courses-all-colleges: expanding "Name a CMU course (number or name)" to every college

Researched 2026-12-04. Database entry: `research/db/courses.json` → `courses-all-colleges`.
Full parsed catalogue: `research/data/soc-courses.json` (6,023 course numbers).

## Inclusion rule

Any undergraduate-numbered course (xx-000 to xx-599, plus a short allowlist of famous grad courses:
10-701, 10-703, 10-708, 10-715, 11-711, 11-777, 15-750, 16-833) from any CMU college that actually ran in
Pittsburgh in at least one of Fall 2025, Spring 2026, Fall 2026 or Spring 2027, excluding titles that cannot
identify one course. Only answers missing from the live prompt and from round-1 `academics-course-expansion`
are listed.

## Method

1. **Schedule of Classes (official).** `https://enr-apps.as.cmu.edu/open/SOC/SOCServlet/search` is a POST
   form (`SEMESTER`, `DEPT`, `GRAD_UNDER=All`, `PRG_LOCATION=All`, `MINI=NO`, `TITLE_ONLY=NO`, `BEG_TIME=All`).
   Queried every one of the 57 departments in the form (ARC, ART, AEM, BXA, BSC, BMD, BUS, CFA, CIT, CST, CMU,
   CHE, CMY, CEE, CB, CS, DES, HSS, DRA, ECO, ECE, EPP, ENG, ETC, H00, HC, HIS, HCI, ICT, INI, ISP, ISM, III,
   LTI, LCL, MCS, MLG, MSE, MSC, MEG, MED, MUS, NVS, NSI, PHI, PE, PHY, PSY, PMP, PPP, CMQ, ROB, SCS, SDS, S3D,
   STA, STU) for **S27, F26, S26, F25** (Summer 2026 skipped), sequentially with a 1 s pause: 228 requests,
   plus one `DEPT=All` request per semester as a completeness check (0 course numbers missing from the
   per-department pages). Parsed number, title, units, sections (cancelled sections dropped), lectures,
   teaching location and meeting times. Per-course detail URLs (`.../courseDetails?COURSE=57302&SEMESTER=S27`)
   are cited as evidence.
2. **ScottyLabs cmucourses (public API, per the user).** `course.apis.scottylabs.org/courses?courseID=...&schedules=true`
   in 121 batches of 50 (1 s apart) for every SOC number. Used for the catalogue name (cleaner than SOC, which
   appends section topics after " : "), `crosslisted`, and the popularity signal: Pittsburgh sections
   (max of lecture and section rows per term, non-Pittsburgh locations dropped) over the **7 fall/spring
   terms Spring 2024 to Spring 2027**. The `/fces` endpoint was not used. Cited as `https://cmucourses.com/course/<number>`.
3. coursecatalog.web.cmu.edu was not used (TLS certificate failure; not bypassed).

Raw responses are cached in the session scratchpad (`scratchpad/soc/`, `scratchpad/soc/scottylabs/`).

## Grouping

- **Cross-lists**: ScottyLabs `crosslisted` links accepted only if the two numbers share a building+room+time
  in some term, or have the same title: 1,049 links confirmed, 77 rejected (e.g. 36-200~36-247, 03-201~03-301).
- **Undergrad/grad twins**: same department and same normalized title are merged (10-405/10-605, 15-351/15-650).
- 769 answers carry more than one number. Every number is an alias with and without the dash, plus the
  leading-zero-dropped form for 0x departments (`6-100`). No bare three-digit aliases.

## Exclusions (course numbers)

| Rule | Count |
|---|---|
| Graduate number (600+), not allowlisted | 2,830 |
| Not offered in Pittsburgh (Qatar/Rwanda/etc. only) | 258 |
| Never ran: every section cancelled | 171 |
| Study abroad / exchange | 65 |
| Special Topics (incl. "ST:" and specific subtitles, e.g. 09-125 The Chemistry of Chocolate) | 61 |
| Research / Undergraduate Research / Reading and Research | 57 |
| StuCo 98-xxx (round-1 already has "StuCo" as a family answer) | 56 |
| Independent study | 55 |
| Already in the live prompt or round-1 expansion | 49 |
| Internship / co-op | 30 |
| Drama production-prep slots ("Production Prep: TBA 5 : Directing") | 24 |
| Thesis / senior project | 19 |
| Department or leadership seminars ("X Leadership Development Seminar", "Computational Biology Seminar") | 18 |
| Seminar-only titles ("Undergraduate Seminar I", "Senior Seminar") | 16 |
| Practicum | 15 |
| Directed reading / study | 9 |
| Production crew credit, proficiency tests, degree review, recitation-only listings, TA placeholders | 10 |
| Title repeated in 3+ departments (Fluid Mechanics 06-261/12-355/24-231) | 3 |

Result: **2,125 answers** (upper 63, grad 1,998, tenured 63, scotty 1; freshman/tryhard empty).

By college: CFA 765, Dietrich 644, Engineering 190, MCS 173, SCS 171, Tepper 74, Interdisciplinary 70
(BXA, IDeATe 99-xxx, PE, ROTC, MCS/CIT-wide), Heinz 38.

## Tiering

- **freshman / tryhard**: empty. The live prompt already has 15-112 and 15-213 there, and nothing found beats them.
- **upper (30)**: a curated first-year/core list (engineering intro courses 06-100, 12-100, 19-101, 24-101,
  27-100, 42-101; 33-121, 09-106, 21-111/112, 15-104, 15-121, 38-101 EUREKA!, 66-101, 48-100, 60-101, 82-131,
  82-141, 85-100), or ≥24 Pittsburgh sections over ≥4 of 7 terms and ≥4 per term (e.g. 76-106/107/108/270
  first-year writing, 73-103 Macro, 21-260 Diff Eq, 33-142 Physics II, 70-340/345, TechSpark shop minis,
  54-191 Acting for Non-Majors, 69-151 Intro to Yoga, 62-247 Hot Glass). Lessons, recitals, ensembles and
  studio slots never qualify: their section counts are per-student.
- **grad (60)**: everything else, including the one-section long tail.
- **tenured (80)**: 63 hand-picked rare-and-notable courses (Bagpipe History/Theory/Maintenance, Elective
  Studio (Bagpipes), Carnival Pavilion, Trial by Combat, Millinery I, Neon 101, Culinary Mechanics,
  Russian History: Game of Thrones, Coffee and Capitalism, Hack Your Life, CMUPD Community Police Academy...).
- `prevalence.official` = number of the 7 terms it ran; `sections` and `semestersOffered` added.
  All other counts are 0: no per-course web searches were run for the expansion.

## Gem

**57-302 Bagpipe Construction** (scotty). CMU founded the world's first bagpipe degree in 1991
(cmu.edu/125 McIntosh story; CFA Music 2009 "nation's only graduating bagpipe major"). The official SOC
description says the course is "an in-depth study of Piobaireachd construction ... Light Music construction
... Pipe Band Medleys": the construction of pipe *music*, not of the instrument. One section each spring
2024-2027. Verified.

## Rulings a student might dispute

- 85-102 Introduction to Psychology (live) was renumbered 85-100; 85-100 is added here by number only.
  Better fix on merge: add `85-100|85100` to the live 85-102 answer and drop this one.
- Titles dropped because live or round-1 already uses them: 15-362 Computer Graphics, 21-341 Linear Algebra,
  67-364 Practical Data Science, 14-513 Introduction to Computer Systems (numbers only).
- Shared titles dropped from both answers: Machine Learning in Practice, Numerical Methods, Behavioral
  Economics, Language and Thought, Experimental Capture.
- Courses from the round-1 ECE and math prompts can appear here (different question).
- Special Topics with a specific subtitle are out even when charming (09-125 The Chemistry of Chocolate).
- Upper/grad cut is mechanical; architecture "Advanced Options Studio" and 57-191/192 Keyboard Studies
  reach upper on section counts. A reviewer may prefer grad.
- On merge, the prompt will have three gems (live 99-101, round-1 07-128, this 57-302); pick one.

## Not done / blocked

- SOC per-course detail pages were started for cross-list confirmation and then stopped once the ScottyLabs
  API was provided (only a handful fetched); cross-lists rely on ScottyLabs plus the room/time check.
- No Reddit pages were fetched (blocked); no reddit counts for the expansion.
