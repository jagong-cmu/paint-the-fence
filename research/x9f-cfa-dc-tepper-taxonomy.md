# x9f-cfa-dc-tepper: CFA, Dietrich and Tepper (Lane 2, group-specific)

Wave x9f, lane 2. Every prompt carries an `audience` field and is meant for a future major/college filter,
not the general daily set. File: `research/db/x9f-cfa-dc-tepper.json` (20 prompts, all `proposed`).

## Sources
- CMU Schedule of Classes, Fall 2024 to Spring 2027 (`research/data/soc-courses.json`): every course-list answer.
- 2026-27 Undergraduate Catalog (coursecatalog.web.cmu.edu): degree requirement tables (BA, Econ BS, Psychology,
  Cognitive Science, Statistics & Data Science, B.Arch, BDes, Music Performance BFA), Tepper concentrations, minors by college.
- drama.cmu.edu performance calendar (WordPress events API, Sept 2024 to Apr 2027): Drama productions.
- cmu.edu/cfa/music ensemble, chorus and chamber-music pages: School of Music ensembles.
- Tiering: corpus mentions of course numbers/titles in r/cmu, Sidechat, Instagram and Tartan captures, section counts,
  course level, then a researcher call for freshman/tryhard/gem.

## Taxonomy (group > subgroup > node) and what became a prompt
- **Tepper**
  - Undergrad BA degree: requirement list -> PROMPT ba-requirements; concentrations + Tepper minors -> PROMPT tepper-concentrations-minors
  - 70-xxx electives -> DROPPED (duplicate of parallel x9f-depts "Name a Tepper undergraduate business course (70-xxx)")
  - Economics (joint Tepper/Dietrich): BS requirement list -> PROMPT econ-bs-requirements; 73-xxx course list -> DROPPED (dup of x9f-depts)
  - Tepper Quad spaces -> live prompt "Name something inside the Tepper Quad"; business clubs -> live prompt (no new prompt)
  - Finance/accounting topic vocab (70-122, 70-391) -> DROPPED: not a closed, checkable set
- **Dietrich**
  - English: 76-xxx courses -> PROMPT english-courses; 76-101 section topics -> DROPPED (no public list of section topics reachable)
  - History 79-xxx -> PROMPT history-courses
  - Information Systems 67-xxx -> PROMPT is-courses (IS BS requirement list dropped: mostly elective menus)
  - CMIST 84-xxx -> PROMPT cmist-courses
  - First-year: Grand Challenge seminars (66-1xx) -> PROMPT grand-challenge
  - Psychology: requirement list -> PROMPT psych-requirements; 85-xxx course list -> DROPPED (dup of x9f-depts)
  - Cognitive Science BS requirement list -> PROMPT cogsci-requirements
  - Statistics & Data Science: BS requirement list -> PROMPT stats-bs-requirements; 36-xxx list -> DROPPED (dup of x9f-depts)
  - Philosophy 80-xxx, SDS 88-xxx course lists -> DROPPED (dup of x9f-depts); Behavioral Econ / Decision Science BS lists -> DROPPED (mostly the 88-xxx elective menu)
  - Modern Languages: "language you can study" -> DROPPED (only ~10 languages: French, Spanish, German, Italian, Arabic, Chinese, Japanese, Korean, Russian, Latin; < 16)
  - Dietrich minors, Dietrich majors -> DROPPED (built, then found duplicated by parallel x9f-depts)
  - Dietrich gen-ed categories -> existing x9-academics prompt
- **CFA**
  - Architecture: B.Arch curriculum -> PROMPT barch-curriculum; 48-xxx list -> DROPPED (dup of x9f-depts)
  - Design: BDes curriculum -> PROMPT bdes-curriculum; 51-xxx list -> DROPPED (dup of x9f-depts)
  - Art 60-xxx -> PROMPT art-courses; Art BFA curriculum -> DROPPED (page is prose + a cultural-elective menu)
  - CFA interdisciplinary 62-xxx (glass, photo, IDeATe portals) -> PROMPT cfa-62-courses
  - Drama: 54-xxx courses -> PROMPT drama-courses; productions 2024-27 -> PROMPT drama-productions;
    Drama BFA curriculum -> DROPPED (244 numbers across options, too sprawling); theaters/spaces -> DROPPED (< 16)
  - Music: 57-xxx non-ensemble courses -> PROMPT music-courses; ensembles -> PROMPT music-ensembles;
    Music Performance BFA curriculum -> PROMPT music-performance-curriculum; Music & Technology BS page -> no parseable table
  - CFA minors -> DROPPED (dup of x9f-depts); IDeATe minors -> DROPPED (10, < 16); BXA programs -> too few (4), already in x9-academics
  - Miller ICA exhibitions -> DROPPED (no reachable closed list)
- **MCS minors** -> left to x9f-depts ("Name a Mellon College of Science major, track or minor")

## Prompts
- `x9f-cfa-dc-tepper-ba-requirements` Name a course on the Tepper Business Administration (BS) major's requirement list (35 answers; audience major: Business Administration, Tepper; freshman: Differential and Integral Calculus; Principles of Microeconomics; Introduction to Accounting; gem: Management Game)
- `x9f-cfa-dc-tepper-tepper-concentrations-minors` Name a Tepper undergraduate business concentration, or a minor the Tepper School offers (17 answers; audience college: Tepper, Business Administration; freshman: Finance; Business Administration minor; Marketing Management; gem: Islamic Business Management)
- `x9f-cfa-dc-tepper-econ-bs-requirements` Name a course on the Economics (BS) major's requirement list (24 answers; audience major: Economics, Tepper, Dietrich; freshman: Differential and Integral Calculus; Principles of Microeconomics; Principles of Macroeconomics; gem: Forecasting for Economics and Business)
- `x9f-cfa-dc-tepper-english-courses` Name a CMU English department course (76-xxx) (127 answers; audience college: Dietrich, English; freshman: Interpretation and Argument; Writing about Data; Writing for the Professions; gem: Role Playing Game Writing Workshop)
- `x9f-cfa-dc-tepper-history-courses` Name a CMU History department course (79-xxx) (137 answers; audience college: Dietrich, History; freshman: Technology and Society; Genocide and Weapons of Mass Destruction; Global Histories; gem: Russian History: Game of Thrones)
- `x9f-cfa-dc-tepper-is-courses` Name a CMU Information Systems course (67-xxx) (42 answers; audience major: Information Systems, Dietrich; freshman: Application Design and Development; The Information Systems Milieux; Information Systems First Year Colloquium; gem: Black Mirror - Cultural Representations of Technology)
- `x9f-cfa-dc-tepper-cmist-courses` Name a CMU political science / strategy and technology course (84-xxx, CMIST) (68 answers; audience major: International Relations and Political Science, Political Science Security and Technology, CMIST, Dietrich; freshman: Decision Processes in American Political Institutions; Introduction to Political Science; International Relations; gem: Security War Game Simulation)
- `x9f-cfa-dc-tepper-grand-challenge` Name a Dietrich College Grand Challenge first-year seminar (18 answers; audience college: Dietrich; freshman: Becoming Resilient in Challenging Times; We're Not Beyond Race: Race and Identity in America; gem: Sports Betting, Highs and Lows: Your Brain on Stats)
- `x9f-cfa-dc-tepper-psych-requirements` Name a course on the Psychology (BA/BS) major's requirement list (27 answers; audience major: Psychology, Dietrich; freshman: Introduction to Psychology; Cognitive Psychology; Social Psychology; gem: Animal Minds)
- `x9f-cfa-dc-tepper-cogsci-requirements` Name a course on the Cognitive Science (BS) major's requirement list (26 answers; audience major: Cognitive Science, Psychology, Dietrich; freshman: Fundamentals of Programming and Computer Science; Foundations of Brain and Behavior; Cognitive Psychology; gem: Reverse Engineering Brains and Machines)
- `x9f-cfa-dc-tepper-stats-bs-requirements` Name a course on the Statistics & Data Science (BS) major's requirement list (45 answers; audience major: Statistics and Data Science, Dietrich; freshman: Reasoning with Data; Methods for Statistics & Data Science; Probability and Statistical Inference I; gem: Tartan Athletics Analytics)
- `x9f-cfa-dc-tepper-barch-curriculum` Name a course in the CMU Bachelor of Architecture (B.Arch) curriculum (37 answers; audience major: Architecture, CFA; freshman: Architecture Design Studio: Core 1 - Foundations; Shop Skills; Drawing I; gem: Constructing Value(s): Economies of Design)
- `x9f-cfa-dc-tepper-bdes-curriculum` Name a course in the CMU School of Design (BDes) curriculum (40 answers; audience major: Design, CFA; freshman: Studio: Survey of Design; Visualizing; Design Lab; gem: How Things Work: Mechanics and Electronics)
- `x9f-cfa-dc-tepper-art-courses` Name a CMU School of Art course (60-xxx) (124 answers; audience major: Art, BFA, CFA; freshman: Drawing for Non-Majors; Foundations: Risk, Agency, Failure; Foundations: Drawing; gem: Photography as Meditation: A Walking Photographic Practice)
- `x9f-cfa-dc-tepper-cfa-62-courses` Name a CFA interdisciplinary course numbered 62-xxx (glass, photography, IDeATe and more) (63 answers; audience college: CFA, IDeATe; freshman: Black and White Photography I; Digital Photography I; Introduction to Hot Glass I; gem: Introduction to Plasma: Lightning in ANY Bottle)
- `x9f-cfa-dc-tepper-drama-courses` Name a CMU School of Drama course (54-xxx) (234 answers; audience major: Drama, CFA; freshman: Acting for Non-Majors; Acting I; Foundations of Drama I; gem: Puppetry: Design & Performance)
- `x9f-cfa-dc-tepper-drama-productions` Name a CMU School of Drama production from fall 2024 through spring 2027 (43 answers; audience major: Drama, CFA; freshman: Jagged Little Pill; Big Fish; Julius Caesar; gem: Mr. Burns, A Post-Electric Play)
- `x9f-cfa-dc-tepper-music-performance-curriculum` Name a course in the School of Music's BFA in Music Performance curriculum (65 answers; audience major: Music, Music Performance, CFA; freshman: Harmony I; Eurhythmics I; Solfege I; gem: Fall Production Crew)
- `x9f-cfa-dc-tepper-music-courses` Name a CMU School of Music course (57-xxx) that is not an ensemble or private lesson (164 answers; audience major: Music, CFA; freshman: Eurhythmics I; Harmony I; Solfege I; gem: Bagpipe Construction)
- `x9f-cfa-dc-tepper-music-ensembles` Name a CMU School of Music ensemble (one you can join for 57-xxx credit) (18 answers; audience major: Music, CFA; freshman: Carnegie Mellon Philharmonic; Carnegie Mellon Wind Ensemble; Carnegie Mellon Chorus; gem: Exploded Ensemble)

## Notes and judgement calls
- Course lists include every undergrad-numbered (x-100 to x-599) course with a Pittsburgh section from Fall 2024 to Spring 2027;
  study abroad, research training, independent study, internship, thesis, TA and practicum placeholders are excluded.
  Same-title courses (cross-listed or renumbered) merge into one answer with all numbers as aliases.
- Requirement-list prompts take every course named by number in the catalog table, including "or" alternatives;
  21-111 + 21-112 merge into 21-120. Bare three-digit aliases are stripped where a prompt mixes department prefixes.
- The drama list is dated (fall 2024 to spring 2027) so it ages cleanly; the old "any year" drama prompt stays cut.
  New-work festival pieces (Impulse, Momentum) are tenured. "X" (Alistair McDowall) is a one-letter title.
- Big lists (Drama 234, Music 164, History 137, English 127, Art 124) are long but complete; the review board may want to cap them.
- One gem is reused from a cut prompt on purpose (79-265 Russian History: Game of Thrones), because the course is still on the 2024-27 schedule.
