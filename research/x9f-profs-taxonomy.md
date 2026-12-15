# x9f-profs: CMU faculty slices (wave f, lane 1)

DB file: `research/db/x9f-profs.json` (20 prompts, all `proposed`, no `audience` field: every slice spans several colleges).

Sources: `research/data/soc-instructors.json` (654 instructors on the Schedule of Classes, S24 to S27, with course titles)
for the course-title slices; Wikipedia, cmu.edu news and ri.cmu.edu (read with WebFetch on 2026-12-14) for the
famous-faculty slices. Tiers were set by hand for freshman/tryhard/upper/gem; the rest follow corpus mentions
(r/cmu + Sidechat full-name counts) and whether the person teaches a 100-level course.

Already covered elsewhere, so not built here: teaching-award winners, big first-year course instructors,
professor founders, CS/AI pioneers (all x9e-splits2), Turing/Nobel winners (live), books by CMU people and
major awards (x9-minds), people things at CMU are named after (live).

## Tree

- Faculty by what they teach (Schedule of Classes, title words)
  - Course-level words
    - "Introduction"/"Intro" -> PROMPT `intro-title` (104; gem Alicia Gorman, 69-154 Intro to Springboard Diving)
    - "Principles" -> PROMPT `principles-title` (26; gem Tomasz Tkocz, Principles of Real Analysis)
    - "Fundamentals"/"Foundations" -> PROMPT `fundamentals-foundations-title` (27; gem Hugh Hanson, Draping Fundamentals)
    - "Advanced" (44) -> dropped: mostly CFA studio courses, no freshman anchor
    - "Seminar" (37) -> dropped: Dietrich Grand Challenge seminars, single-college
  - Subject words
    - Computer/Computing/Computation -> PROMPT `computer-title` (72; gem Gabi Kirilloff, Predicting a Bestseller)
    - AI/ML/deep learning -> PROMPT `ai-ml-title` (35; gem Tuomas Sandholm, poker-AI creator teaching 15-281)
    - Systems -> PROMPT `systems-title` (53; gem Vivian Loftness, Environmental Systems)
    - Programming -> PROMPT `programming-title` (16; gem Andreas Pfenning, Programming for Scientists)
    - Great/Theory -> PROMPT `theory-great-title` (24; gem Phillip Compeau, Great Ideas in Computational Biology)
    - Algorithms/Data Structures -> PROMPT `algorithms-title` (17; gem James McCann, Algorithmic Textiles Design)
    - Engineering -> PROMPT `engineering-title` (29; gem Andrew Begel, Software Engineering for Startups)
    - Physics -> PROMPT `physics-title` (23; gem Markus Deserno, Physics for Future Presidents)
    - Chemistry/Chemical/Biology -> PROMPT `chem-bio-title` (42; gem Gloria Silva, The Culture of Color)
    - Data/Statistics/Probability -> PROMPT `data-stats-title` (43; gem Arthi Krishnaswami, Designing Data)
    - Security/Privacy/Cryptography -> PROMPT `security-title` (17; gem Haleigh Bartos, US National Security)
    - Software (18) -> dropped: overlaps Principles/Foundations (17-214, 17-313) and no freshman anchor
    - Philosophy/Logic/Ethics (15 after word-boundary fix) -> dropped: under 16
    - Economics (15) -> dropped: under 16
    - Film (25), History (20), Game (6), Music (6), Robot (4) -> dropped: no freshman anchor or too small
    - Math words (Concepts/Calculus/Matrices) -> folded into the department slice below
  - Departments
    - Math (21-xxx) -> PROMPT `math-dept` (31; gem Richard Statman, logician teaching first-year calculus)
    - CS (15-xxx) -> dropped: near-duplicate of live "Name a CMU professor students know from class"
    - English 76-xxx -> dropped: 76-101 instructors already in x9e big-first-year prompt
    - Modern Languages (4 in extract), Psychology (3) -> dropped: too small in the extract
    - Drama, Art, Architecture, Music -> dropped: single-college
- Famous faculty (web-verified)
  - Wrote a widely used textbook -> PROMPT `textbook-authors` (25; gem Michael Shamos, Computational Geometry)
  - Robotics Institute faculty -> PROMPT `robotics-institute` (32; gem Chris Atkeson, inspired Baymax)
  - Something named after them -> PROMPT `named-after` (21; gem Clarence Zener, Zener diode)
  - Went on to lead a lab, university or federal office -> PROMPT `went-on-to-lead` (18; gem Rick Rashid, Microsoft Research)
  - Also earned a CMU degree -> PROMPT `alum-professors` (20; gem Alan Perlis)
  - MacArthur fellows -> dropped: under 10
  - TV/film appearances (Pausch Star Trek cameo, Atkeson/Baymax) -> dropped: under 16, open-ended
  - Led a winning competition team (IMO, ICPC, DARPA, RoboCup, PPP) -> dropped: about 8
  - Founders, teaching awards, CS pioneers, Turing/Nobel -> already covered (see top)

## Notes and doubts

- The SOC extract has 654 instructors, not every CMU instructor. Slice answers are complete for the extract, not for CMU.
  Reviewers should add correct instructors who are missing rather than marking them wrong.
- Slice prompts include CMU-Qatar instructors (e.g. Hammoud, Feo Flushing) because they appear on the same SOC.
- Freshman picks for physics (David Anderson), chem/bio (Vuocolo, Sherwood), security (Brumley) and data (Freeman, Weinberg)
  are weaker than the CS ones; the corpus barely names them. A reviewer may want to cut security.
- `named-after` and `went-on-to-lead` are hard: most answers are grad/tenured. Floyd and Kolter are the freshman anchors.
- Not verified this session (marked single-source/unverified): Sweeney, Peha, Wulf, Gordon Bell, Mehrabian (lead);
  Whittaker, Khosla, Bhiksha Raj, Jim Garrett (alum degrees); Nourbakhsh, Simmons, Steinfeld, Likhachev (RI);
  Clarke, Blum, O'Donnell, Shaw, Garlan, Spirtes, Mason, Schervish, Bloch (textbooks); Kung, Mullins (named-after).
- Rejected: Clive Newstead (alum list, CMU PhD not confirmed), Geoffrey Hinton (named-after, page 404), Michael Shamos
  (named-after: Shamos-Hoey not confirmed; he is the textbook gem instead).
- Hugh D. Young is tryhard in `textbook-authors`, not the gem, because he is already the gem of the x9e teaching-award prompt.
