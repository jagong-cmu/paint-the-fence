# x9d-catalog: cross-department slices of CMU's course catalog

Wave d, angle "catalog". Source: `research/data/soc-courses.json` (CMU Schedule of Classes, Fall 2025 to
Spring 2027, 6,023 courses), with the live course and course-nickname prompts used for aliases. Tiers were
set from r/cmu, Sidechat and Instagram mention counts of each course number, then adjusted by hand.
StuCo (98-xxx) is excluded everywhere except where it is named as one aggregate answer.

Build script (scratchpad): `build.mjs` + `specs.js` + `patch.js`. It groups cross-listed and undergrad/grad
twins with the same title into one answer, where every number is an alias. It also pulls in the live
course-prompt aliases for each number (nicknames, bare 3-digit forms), drops aliases that two answers share,
and removes any alias that the game's own `judge` would let a one-letter typo of another answer land on.

## Taxonomy (group > subgroup > node) and outcome

1. Wordplay in the title (what a word in the title is)
   - Places
     - country or city named (incl. Pittsburgh, US/America): **PROMPT** `country-city` (69)
     - nationality or language adjective (Elementary French): dropped: "French" is not a place, and a
       language list has only 9 languages (<16)
     - region (Middle East, Appalachia): folded out by the rule
     - Pittsburgh alone: only about 10 courses, so it's folded into `country-city`
   - Things
     - food, drink, animal: **PROMPT** `food-drink-animal` (18). Food (13) and animal (8) were each too
       small, so they're merged
     - color: **PROMPT** `color` (21)
     - person's name: **PROMPT** `person-name` (26). Fictional characters (Hansel und Gretel, Wukong) are
       left out
     - number (words or digits, not I/II/III): **PROMPT** `number` (96)
     - pop-culture name (show, game, band, star, app): **PROMPT** `pop-culture` (32)
   - Shape of the title
     - one-word title: **PROMPT** `one-word` (64)
     - a question in the title: dropped as its own prompt, since only 8 real ones exist (the other "?"
       marks in SOC are encoding errors). The best ones went into `made-up`
     - "X, Y, and Z" three-item list: dropped. It's checkable (about 120) but no one would recall them
     - "and" joining unlikely things: dropped as subjective. Its best members are in `made-up`
     - sounds made up but is real: **PROMPT** `made-up` (40). The list is judged and closed
   - Keyword in the title (cross-department)
     - "Principles": **PROMPT** (30)
     - "Modern": **PROMPT** (46)
     - "Ethics/Ethical": **PROMPT** (33)
     - "Robot/Robotics", undergrad only: **PROMPT** (20)
     - "Brain/Mind/Neuro-", undergrad: **PROMPT** (30)
     - "Future/Tomorrow": **PROMPT** (29)
     - "Game/Games": **PROMPT** (37)
     - "Data", undergrad: **PROMPT** (40)
     - "Lab/Studio/Seminar/Workshop", undergrad: **PROMPT** `lab-studio` (126)
     - "Climate/Energy/Sustainable" (20 undergrad): **DROPPED**. No answer is freshman-level, and a typical
       undergrad would not get 2-3 answers
     - "Writing" (37), "History", "Design", "Introduction to": dropped. They're too generic or too close to
       the live course prompt
2. Course facts (not the title)
   - 3 units or fewer: **PROMPT** `tiny-units` (166). StuCo and P.E. are aggregate answers
   - unit counts: already exists (x9-academics "number of units")
   - required of nearly everyone in a college: **PROMPT** `required` (43)
   - a hobby or craft taught for credit (not StuCo, no TechSpark/IDeATe minis because the live maker prompt
     has them): **PROMPT** `hobby` (29)
   - cross-listed in 2+ departments: considered, not built. A lead for a later round
   - music outside the School of Music: about 12, too small. Lead only

## Prompts (20)

| id | q | answers | gem |
|---|---|---|---|
| country-city | Name a CMU course with a country or city in its title | 69 | Advanced Russian I - Berlin, Paris, New York, Harbin |
| food-drink-animal | Name a CMU course with a food, drink or animal in its title | 18 | Culinary Mechanics (24-358) |
| color | Name a CMU course with a color in its title | 21 | Black Myth: Wukong and the Journey to the West |
| person-name | Name a CMU course with a real person's name in its title | 26 | Interaction and Expression using Pausch Bridge Lighting |
| number | Name a CMU course with a number in its title (not I, II or III) | 96 | Second-Hand Lettering |
| pop-culture | ...TV show, game, band, pop star, app or other pop-culture name in its title | 32 | Juvenile Delinquency & Film: From "Boyz N the Hood" to "The Wire" |
| made-up | Name a real CMU course whose title sounds made up | 40 | Introduction to Plasma: Lightning in ANY Bottle |
| one-word | Name a CMU course whose title is just one word | 64 | Pound (69-166) |
| tiny-units | Name a CMU course worth 3 units or fewer | 166 | CMUPD Community Police Academy (99-023) |
| lab-studio | ..."Lab", "Studio", "Seminar" or "Workshop" in its title | 126 | Naval Makeup Lab (32-103) |
| required | Name a CMU course that nearly every undergrad in some college has to take | 43 | Freshmen Immigration Course (07-129) |
| principles | ..."Principles" in its title | 30 | TechSpark: Wood Shop Principles |
| modern | ..."Modern" in its title | 46 | The Rise of Modern Golf, 1860 to Present |
| ethics | ..."Ethics" or "Ethical" in its title | 33 | Ethical Penetration Testing |
| robot | ..."Robot" or "Robotics" in its title | 20 | Fantastic Robots and How to Fold Them |
| brain-mind | ..."Brain", "Mind" or "Neuro-" in its title | 30 | Infant development: Inside the Mind of Babies |
| future | ..."Future" or "Tomorrow" in its title | 29 | Film for Non-Majors: Back to the Future |
| game | ..."Game" or "Games" in its title | 37 | Security War Game Simulation |
| hobby | Name a CMU for-credit course where you learn a hobby or craft (not StuCo) | 29 | Flame 1: Borosilicate Marbles |
| data | ..."Data" in its title | 40 | Bubbles: Data Science for Human Minds |

No Pittsburgh prompts (owner rule 2026-12-14). There are no expansions.

## Things to review

- Many lists have a long tenured tail of graduate-only or one-section courses. They're correct, but almost
  nobody will say them. Tiers are mostly researcher calls, because the corpus mentions only about 1 in 10 of
  these courses.
- `made-up`, `pop-culture` and `hobby` are judged lists. A real course a player finds silly may be missing,
  which makes these the prompts most at risk of "that should count" complaints.
- In `required`, the Tepper business-core answers are marked single-source: they weren't re-checked against
  the catalog page (it would not load). The CIT and MCS first-year courses were checked against the catalog.
  The 15-xxx core and 07-128/129/131 rest on the SCS curriculum.
- `robot` and `brain-mind` lean on SCS and psychology/neuroscience. They stay cross-department through
  answers like Killer Robots?, Robots, Aliens, and Utopias, Animal Minds and Minds and Machines, but are the
  closest of these prompts to single-group.
- Title-based prompts are tied to the SOC window. Course titles change, so re-run the build from a fresh SOC
  pull before shipping.

## Leads for other prompts
- Courses cross-listed under 2+ department numbers (computable from SOC by title).
- Music courses taught outside the School of Music (15-322, 33-114, 79-345, 82-255, 16-377...).
