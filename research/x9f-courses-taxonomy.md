# x9f-courses: new shapes of course prompts (lane 1)

Source: research/data/soc-courses.json (CMU Schedule of Classes, Fall 2024 to Spring 2027, 6,023 courses),
tiered by r/cmu and Sidechat/IG mentions of each course number (number regex, both corpora), with
Pittsburgh section counts as the tie-breaker. Built with a node script in the session scratchpad.
Output: research/db/x9f-courses.json (20 prompts, category x9f-courses).

Rule for this wave: no more "course with word X in its title" hunts (~40 exist in x9d-catalog / x9e-catalog2).
Shapes used instead: unit values, numbering, cross-listing, the university-wide 99-xxx block, part-II
sequences, an audience ("for non-majors"), and topic themes spread across departments.

## Taxonomy

- Courses by structure
  - Units
    - <= 3 units -> taken (x9d-catalog "worth 3 units or fewer")
    - 4.5 or 5 units (minis, FYW minis) -> **PROMPT mini-units**
    - exactly 6 units -> **PROMPT six-units**
    - 9 units -> dropped: 1,134 undergrad courses, no closed list
    - 10 or 11 units (calc, chem, MechE, art foundations) -> **PROMPT ten-eleven-units**
    - 12 units -> dropped: too big
    - 15+ units (15-410, 15-411, studios, BVW) -> **PROMPT fifteen-plus-units**
    - 0 units (study abroad, keyboard tests) -> dropped: about 10 distinct answers
    - numbers of units (as numbers) -> taken (x9-academics)
  - Numbering
    - xx-100 / xx-101 -> **PROMPT hundred-one**
    - department prefixes -> live prompt
    - 99-xxx University-Wide Studies -> **PROMPT university-wide**
    - same course under 2+ department numbers -> **PROMPT cross-listed**
    - undergrad / grad twins in one department (10-301 / 10-601) -> dropped: mostly CS/ECE, overlaps cross-listed
    - xx-050 study abroad -> dropped: one answer really
  - Sequences
    - part II / 2 courses -> **PROMPT part-two**
    - I/II/III titles as numbers -> the x9d "number in title" prompt excludes them, so no overlap
    - honors / accelerated versions -> dropped: only about 8 (03-151, 09-107, 21-242, 21-268, 73-104, 76-102...)
  - Size
    - most sections / most lectures -> dropped: SOC section counts mix lectures, recitations and lessons
  - Audience
    - "for Non-Majors" / "for Everyone" / "for Future Presidents" -> **PROMPT non-majors**
    - every first-year / a college's required course -> taken (x9d "nearly every undergrad in some college")
    - first-year seminars -> dropped: mostly the same answers as that x9d prompt
    - capstones -> dropped: each student knows only their own major's
- Courses by topic (themes across departments, not a single title word)
  - religion, myth, magic, supernatural -> **PROMPT religion-myth**
  - love, sex, gender, relationships -> **PROMPT love-gender**
  - climate, energy, sustainability, environment -> **PROMPT climate-environment**
  - war, terrorism, crime, violence -> **PROMPT war-crime**
  - hacking, cybersecurity, cryptography, privacy -> **PROMPT hacking-privacy**
  - race, immigration, identity -> **PROMPT race-identity**
  - sci-fi, fantasy, comics, fairy tales, mysteries -> **PROMPT genre-fiction**
  - negotiation, persuasion, argument, leadership -> **PROMPT persuasion-leadership**
  - jobs, internships, careers -> **PROMPT career-prep**
  - internet, social media, phones -> **PROMPT internet-social-media**
  - teaching, tutoring, learning -> **PROMPT teaching-learning**
  - sports -> dropped: about 10 outside P.E., and the P.E. prompt was cut
  - space and astronomy -> dropped: about 9, and the x9 "outer space" prompt already lists the astronomy courses
  - ancient and medieval world -> dropped: about 12
  - health, food, AI, music, film, games, law, money, brain -> taken (x9d / x9e catalog prompts)
  - misinformation, truth and lies -> dropped: about 10 (some went into internet-social-media)
- Other angles the task named
  - StuCo by theme -> dropped: the live StuCo prompt lists 120+ subjects; a slice would just repeat it
  - P.E. courses (69-xxx) -> dropped: "Name a CMU P.E. course" is on the cut list
  - courses known as a weed-out / easy A / by nickname -> taken (x9b-sidechat, x9b-reddit, live)
  - pop-culture titles / titles that sound made up / hobby courses -> taken (x9d-catalog)
  - languages taught for credit -> dropped: only 9 languages in 82-xxx (+ ASL and Singlish via StuCo)

## Prompts (20)

| id | answers | gem |
|---|---|---|
| x9f-courses-ten-eleven-units | 35 | 60-136 Ceramics for Non-Majors (10 units) |
| x9f-courses-mini-units | 27 | 51-151 Coffee Design Futures (5 units) |
| x9f-courses-six-units | 32 | 57-300 Advanced Bagpipe and Drum Band |
| x9f-courses-fifteen-plus-units | 26 | 53-831 Building Virtual Worlds (24 units) |
| x9f-courses-cross-listed | 38 | The American Railroad (19-213 / 66-213 / 70-213: CIT, Dietrich and Tepper) |
| x9f-courses-hundred-one | 36 | 69-101 Pickleball |
| x9f-courses-university-wide | 25 | 99-194 Intimate Relationships & Sexual Health |
| x9f-courses-part-two | 37 | 62-462 Flame 2: Botanicals |
| x9f-courses-non-majors | 18 | 60-109 Non-Major Film: Creature Features |
| x9f-courses-religion-myth | 25 | 82-439 Black Myth: Wukong and the Journey to the West |
| x9f-courses-love-gender | 26 | 82-186 Sex and Romance in Study Abroad |
| x9f-courses-climate-environment | 38 | 79-381 The Multispecies City |
| x9f-courses-war-crime | 31 | 84-200 Security War Game Simulation |
| x9f-courses-hacking-privacy | 27 | 84-363 Click. Hack. Rule |
| x9f-courses-race-identity | 31 | 82-260 Black Italy |
| x9f-courses-genre-fiction | 19 | 85-103 Possible Minds: Exploring Intelligence in Science Fiction |
| x9f-courses-persuasion-leadership | 24 | 70-350 Acting for Business |
| x9f-courses-career-prep | 26 | 57-387 Professional Essentials for the Percussionist |
| x9f-courses-internet-social-media | 19 | 88-231 Thinking in Person vs. Thinking Online |
| x9f-courses-teaching-learning | 27 | 57-447 Harp Pedagogy |

## Things a reviewer may disagree with

- Unit values come from the 2024-27 SOC. 21-127 is listed at 12 units (older catalogs: 10), so it is rejected from the 10/11 prompt.
- In cross-listed, a pair counts as verified only when the last three digits match. Pairs with different digits and the same distinctive title are single-source, and so is 15-151 / 21-128, which has two different titles; r/cmu calls them "the same class".
- In non-majors, 15-110 and 15-104 are unverified because the title does not say "non-majors".
- In hundred-one, 70-100 Global Business is not in the 2024-27 SOC. It stays in as single-source because one r/cmu comment names it.
- In part-two, "Calc 2" (21-122) is rejected because its official title has no II.
- Topic prompts are hard for a typical student under the 25-second test. Each has 2 freshman anchors (Witchcraft and Witch-Hunting, Intro to Religion; Killer Robots?, The Holocaust; and so on), but most answers are grad or tenured.
- The fifteen-plus prompt is mostly graduate studios and capstones. Undergrads will mostly say 15-410 / 15-411.
