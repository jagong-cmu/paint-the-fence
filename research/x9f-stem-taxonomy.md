# x9f "stem": group-specific prompts for MCS and CIT (Round 6, Lane 2)

Angle: course-topic and requirement lists that only a given course, major or college would know. Every prompt carries
an `audience` field (`kind` course | major | college) and is meant for the future major/college filter, not the general
daily set. Output: `research/db/x9f-stem.json`, 26 prompts, no expansions.

Sources. The backbone is the official undergraduate catalog (coursecatalog.web.cmu.edu: department course-description
pages and B.S. requirement pages, fetched 2026-12-14; catalog.cmu.edu would not resolve). Also used: the 03-121
transfer-topic list (cmu.edu/bio), the 09-105 syllabus page, the 36-226 syllabus (stat.cmu.edu, Nugent), the 15-259 text
(Harchol-Balter) and the 21-127 text (Newstead), plus an 18-100 Lab 0 handout. Verification marks:
- `verified`: named in an official description, syllabus or requirement list.
- `single-source`: implied by the official wording, or found in one course document.
- `unverified`: a standard topic for that course that the official description doesn't name. These are kept under the lenient rule and ship one tier rarer.

24 of the 26 gems are `verified` against an official page. The two `single-source` gems (21-228 and 21-260) are listed under "Unsure" below. Corpus counts: for topic prompts, r/cmu and Sidechat posts that
mention the answer *and* the course number. These are small, because students name course numbers, not topics. For
course-list prompts, mentions of the course number. Tiers are mostly judgement: what a student in that group says first.

Legend: **[PROMPT]** built · [DROP] reason given · [DUP] covered elsewhere.

## 1. Mathematics (MCS, 21-xxx)
- First-year sequence
  - **[PROMPT] 21-127 topics and proof techniques** (29). Gem: Supremum and infimum (the last item in the catalog description).
  - **[PROMPT] 21-122 techniques and topics** (23). Convergence tests are merged into one answer. Gem: Newton's method.
  - **[PROMPT] 21-241 topics** (27). Includes the 21-242 honors extras. Gem: Complex numbers.
  - **[PROMPT] 21-259 topics** (26). Gem: Quadric surfaces.
  - 21-120 topics [DROP]: they overlap heavily with 21-122 and high-school calculus, so it doesn't play as a CMU game.
  - Named theorems across the first-year sequence [DROP]: about 70% of the answers already appear in the four prompts above.
- Major core
  - **[PROMPT] 21-228 topics** (25). Gem: Derangements (`single-source`: inclusion-exclusion's classic application).
  - **[PROMPT] 21-260/261 methods** (25). Gem: the existence and uniqueness theorem (`single-source`; see "Unsure" below).
  - **[PROMPT] 21-355 theorems and ideas** (25). Gem: interchanging the order of limits.
  - **[PROMPT] 21-373 concepts** (28). Gem: Eisenstein's criterion.
  - 21-325 Probability topics [DUP]: these are folded into the probability-distribution prompt (section 2).
  - 21-301 Combinatorics [DROP]: an elective, and its description overlaps 21-228.
- Requirements
  - **[PROMPT] Courses required for the Mathematical Sciences B.S., with printed substitutes** (31). Gem: 33-231 Physical Analysis, a physics course that counts for the math ODE requirement.
  - Math concentrations (Operations Research and Statistics, Discrete Math and Logic, Computational and Applied Math) [DROP]: four small lists, and their courses overlap.
  - "Name a CMU math course (21-xxx)" [DROP]: the brief lists it as cut, and the course-level prompts above play better.

## 2. Statistics and data science (36-xxx)
- **[PROMPT] Probability distributions in CMU probability courses** (20; 36-225/235/218, 21-325, 15-259). Gem: Pareto/Bounded-Pareto (Harchol-Balter's "distributions of computing").
- **[PROMPT] 36-226 inference concepts** (27, from the official syllabus schedule). Gem: Exponential family.
- **[PROMPT] 36-401/402 methods** (24). Gem: Factor analysis (named in the 36-402 description).
- 36-200 Reasoning with Data topics [DROP]: the catalog names only generic headings (EDA, significance tests). Any list would be generic intro stats that isn't checkable as CMU.
- Statistics and Data Science B.S. requirements [DUP]: they nearly duplicate x9f-cfa-dc-tepper's "Statistics & Data Science course (36-xxx)" and x9f-depts' 36-xxx prompt.

## 3. Physics (33-xxx)
- **[PROMPT] 33-141 topics** (29). Gem: Refrigerators (the course includes thermodynamics).
- **[PROMPT] 33-142 topics** (25). Gem: Beats.
- 33-151/152 Matter and Interactions [DROP]: honors-only and small. Their named laws are folded into 33-142.
- Named physics laws [DROP]: they overlap the two prompts above.

## 4. Chemistry (09-xxx)
- **[PROMPT] Modern Chemistry 09-105/106 topics** (26). Gem: Amino acids and proteins (the last 09-105 syllabus unit).
- **[PROMPT] Organic chemistry 09-217/218/219/220** (28). Gem: Petroleum cracking (09-219).
- Lab techniques from 09-101/09-221/09-222 [DROP]: the descriptions name only "spectrophotometry, chromatography", so there aren't 16 checkable answers.

## 5. Biology (03-xxx)
- **[PROMPT] 03-121 Modern Biology topics** (27). Gem: Antibodies (from the catalog's biotechnology topics). Note: the catalog text for 03-121 reads like biochemistry, but the bio department's topic list covers the cell and molecular side.
- Organelles, Genetics (03-220), Cell Biology (03-320) [DROP]: the course descriptions are themes, not lists.

## 6. Engineering (CIT)
- ECE (18-xxx)
  - **[PROMPT] 18-100 topics and lab tools** (25). Gem: Data centers.
  - **[PROMPT] 18-220 topics** (23). Gem: Semiconductor technology.
  - **[PROMPT] 18-240 topics** (24). Gem: Register-transfer design.
  - **[PROMPT] 18-290/18-202 topics** (23). Gem: the Cauchy-Riemann equations.
  - **[PROMPT] Courses required for the ECE B.S.** (24). Gem: 18-200 ECE Sophomore Seminar (1 unit).
  - "Name an ECE area of concentration" [DROP]: there are only 5 areas (Device Science and Nanofabrication, Signals and Systems, Circuits, Hardware Systems, Software Systems).
  - 18-213 topics [DUP]: x9f-scs has 15-213 lecture topics.
- Mechanical (24-xxx)
  - **[PROMPT] MechE core concepts** (30; 24-221/231/261/262/351/352). Gem: Availability (exergy).
  - MechE curriculum course list [DUP]: x9f-depts has "Name a course in CMU's Mechanical Engineering department (24-xxx)". 24-358 Culinary Mechanics is a lead for that prompt.
- Chemical (06-xxx)
  - **[PROMPT] ChemE core concepts** (30). Gem: Self-assembly (06-310).
  - ChemE curriculum course list [DUP]: x9f-depts has a 06-xxx prompt.
- Civil and Environmental (12-xxx), Materials (27-xxx), BME (42-xxx), EPP (19-xxx)
  - Curriculum course lists [DUP]: x9f-depts has 12-xxx and 27-xxx. Leads for those prompts: 12-600 AutoCAD (3 units) and 42-667 Biofabrication and Bioprinting (an MSE elective).
  - 12-100 / 27-100 / 42-101 / 19-101 topics [DROP]: their descriptions are themes, not lists (fewer than 16 checkable topics).
- College level
  - **[PROMPT] Courses a CIT first-year takes or picks from** (20). Gem: 39-109 Grand Challenge Freshman Seminar: Climate Change.
  - CIT majors and their nicknames [DUP + DROP]: there are only 9 majors and additional majors, and x9f-depts has "Name a major, additional major or minor offered by CMU's College of Engineering".
  - The EDIE intro engineering course: the catalog lists it by department only, with no number, so it was left out.

## 7. MCS college level
- **[PROMPT] Courses that fill an MCS core non-technical requirement** (29). Gem: 57-209 The Beatles (one of the five most popular Cultural/Global courses).
- MCS majors and tracks [DUP]: x9f-depts has "Name a Mellon College of Science major, track or minor".

## Collision handling
Answers that would sit one typo apart were merged or re-aliased, and every alias was checked against `judge` in logic.js (0 mismatches):
- Type I/Type II errors are one answer.
- The DNA/RNA bare forms were dropped.
- The F distribution was dropped because it collides with the t distribution.
- The GAMs/GLMs, B field/E field and DC/AC aliases were removed.
- Roman-numeral titles are aliased only with digits (Physics 1/2, Experiential Learning 1/2/3).

## Unsure
- **21-260 gem.** The existence and uniqueness theorem is standard in 21-261 but not printed in the catalog, so it is `single-source`. A reviewer may prefer a `verified` gem, such as Nonlinear systems.
- **21-228 gem.** Derangements is in the same position: `single-source`.
- **36-226 source date.** The syllabus is from Spring 2015. Its topics match the current catalog description.
- **Topic tiers.** Corpus co-mentions of topics are near zero, so tiers for the topic prompts are judgement calls.
