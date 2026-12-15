# x9f-depts: department and college structure (Lane 2, group-specific)

Every prompt carries `audience` and is meant for a future major/college filter, not the general daily set.
Course lists come from research/data/soc-courses.json (Schedule of Classes, Fall 2024 to Spring 2027). Tiers use
r/cmu and Sidechat mention counts of the course number, plus sections offered. Structural lists come from CMU
Admission's per-college program pages, the SCS master's page and the College of Engineering's research-centers page
(catalog.cmu.edu could not be reached from this session).

Sibling lanes: x9f-scs (SCS course content), x9f-stem (math/engineering course content) and x9f-cfa-dc-tepper
(CFA/Dietrich/Tepper course content). This file is the structural layer: which courses, programs, minors and
centers exist. 15-, 18- and 21-xxx course lists were left to those siblings. No sibling x9f file existed when
this one was written, so overlap could not be checked.

## Tree

- College of Engineering (CIT)
  - Course lists by department
    - 24 Mechanical Engineering -> PROMPT meche-courses (gem: 24-358 Culinary Mechanics)
    - 12 Civil & Environmental -> PROMPT cee-courses (gem: 12-201 Geology)
    - 06 Chemical Engineering -> PROMPT cheme-courses (gem: 06-362 Ethics and Safety for ChemE)
    - 27 Materials Science -> PROMPT mse-courses (gem: 27-505 Exploration of Everyday Materials)
    - 42 Biomedical Engineering -> DROPPED (only 14 undergrad courses, most are research/project placeholders)
    - 19 EPP, 39 CIT interdisciplinary, 49 Integrated Innovation -> DROPPED (small or mostly graduate)
    - 18 ECE -> left to x9f-stem
  - Programs -> PROMPT cit-programs (majors + additional majors + designated minors + minors; gem: Colloids, Polymers and Surfaces)
    - minors alone -> DROPPED as a separate prompt (11 unique, under 16)
  - Research -> PROMPT cit-research-centers (24; gem: Center for Iron and Steelmaking Research)
  - Gen-ed -> DROPPED (under 16 categories; the CMU-wide x9-academics gen-ed prompt covers it)
- Mellon College of Science (MCS)
  - 03 Biological Sciences -> PROMPT bio-courses (gem: 03-118 Beer: A Yeast's Perspective)
  - 09 Chemistry -> PROMPT chem-courses (gem: 09-110 Design and Making of Skin and Hair Products)
  - 33 Physics -> PROMPT physics-courses (gem: 33-120 Science and Science Fiction)
  - 21 Math -> left to x9f-stem
  - Programs -> PROMPT mcs-programs (majors, tracks, minors; gem: Biological Physics track)
- School of Computer Science (SCS)
  - 05 HCI -> PROMPT hci-courses (gem: 05-292 IDeATe: Learning in Museums)
  - 16 Robotics -> PROMPT robotics-courses (gem: 16-235 Fantastic Robots and How to Fold Them)
  - 15 CS, 10 ML, 11 LTI, 17 S3D, 02 CompBio -> left to x9f-scs (10/11/02 have few undergrad courses anyway)
  - Minors -> PROMPT scs-minors (gem: Soft Technologies)
  - Master's -> PROMPT scs-masters (gem: MS in Automated Science)
  - SCS departments -> DROPPED (7 departments, under 16; live department prompt covers it)
- Dietrich College
  - 85 Psychology -> PROMPT psych-courses (gem: 85-458 Psychology of Sleep)
  - 36 Statistics & Data Science -> PROMPT stats-courses (gem: 36-396 Tartan Athletics Analytics)
  - 73 Economics -> PROMPT econ-courses (gem: 73-369 Islamic Economics)
  - 80 Philosophy -> PROMPT philosophy-courses (gem: 80-207 Tolkien, Lewis, and the Inklings)
  - 88 Social & Decision Sciences -> PROMPT sds-courses (gem: 88-290 Confessions, Lies, and Gossip)
  - 82 Languages, Cultures & Applied Linguistics -> PROMPT languages-courses (gem: 82-439 Black Myth: Wukong)
  - 76 English, 79 History, 67 IS, 84 IST -> left to x9f-cfa-dc-tepper (and x9e-catalog2 already has Writing/History title slices)
  - Minors -> PROMPT dietrich-minors (38; gem: Rationality, Uncertainty, and Choice)
  - Majors -> PROMPT dietrich-majors (38; gem: Global Cultures and Emerging Technologies)
  - Gen-ed -> DROPPED (about 10 categories; covered by x9-academics)
- College of Fine Arts (CFA)
  - 48 Architecture -> PROMPT architecture-courses (gem: 48-516 Carnival Pavilion)
  - 51 Design -> PROMPT design-courses (gem: 51-151 Coffee Design Futures)
  - 54 Drama, 57 Music, 60 Art -> left to x9f-cfa-dc-tepper
  - Minors -> PROMPT cfa-minors (gem: Conducting)
  - Degrees and options -> PROMPT cfa-degrees (gem: Dramaturgy)
  - Schools -> DROPPED (5 schools)
- Tepper
  - 70 undergrad business -> PROMPT tepper-ug-courses (gem: 70-213 The American Railroad). Possible overlap with x9f-cfa-dc-tepper.
  - Degree programs -> DROPPED (MBA formats, MSBA, MSM, MSCF, PhD: under 16)
  - Undergrad concentrations -> DROPPED (about 10)
- Heinz College
  - 90/94/95 -> PROMPT heinz-courses (graduate-level; the audience is Heinz master's students; gem: 94-801 Acting for Leadership and Communication)
  - Degree programs -> DROPPED (11 programs on the Heinz page plus PhDs; just under 16 without padding)

## Notes and doubts

- Course-list freshman = the department's intro course(s), what a student of that group knows in week one.
- Placeholder numbers (independent study, study abroad, research credit) are excluded from every course list.
- Heinz answers take only full numbers (90-711), not bare 711, because 90-/94-/95- reuse the same three digits.
- Single-source (not on the admissions page, kept leniently): Dietrich minors Economics, Psychology, Statistics,
  Professional/Creative/Technical Writing; CFA Sonic Arts; SCS MET (Entertainment Technology); CIT Traffic21.
- SCS page lists "Information Security, Privacy and Security" (misprint of "...Privacy and Policy"); kept under the correct name.
- The SCS master's page names METALS as "MS in Learning Engineering"; METALS is kept as an alias.
