# x9e-catalog2: more cross-department title slices of CMU's course catalog

This is wave e, angle "catalog2", which continues round 4's `x9d-catalog` and repeats none of its 20 slices.
The source is `research/data/soc-courses.json`: CMU's Schedule of Classes, Fall 2025 to Spring 2027, with 6,023 courses.

## Build rules

The build script lives in the scratchpad: `cat2/build.mjs`, `specs.mjs`, `overrides.json` and `gems.json`.

What counts:
- Only undergraduate-numbered courses (xx-1xx to xx-5xx) are answers. A course needs Pittsburgh sections in the
  window and must not be cancelled-only.
- These never count: StuCo (98-xxx), independent studies, internships, theses, practicums and study abroad.

How answers are built:
- Courses with the same title (cross-listed, or undergraduate and graduate twins) become one answer. Every number
  becomes an alias.
- Aliases also include the live course and course-nickname prompt aliases for each number (bare 3-digit forms and
  nicknames), "Intro to" for any "Introduction to" title, the part of the title before a colon, "and" for "&", and
  "number + title".
- An alias is dropped if two answers in the same prompt would normalise to it.
- Every prompt was checked with the game's own `judge`: no answer or alias collides, and no one-letter typo of one
  answer lands on another.

How tiers were set:
- Each answer starts from how often its course numbers are mentioned on r/cmu (since 2020), Sidechat and Instagram.
- Mentions of the full title anywhere in the corpus are added, but only for titles of 3 or more words. Two-word
  titles like "Product Design" or "Environmental Engineering" are generic phrases and gave false counts.
- Hand overrides follow. These cover first-year requirements and well-known gen-eds the corpus under-counts, such
  as Global Histories, Intro to Psychology, Personal Fitness and Intro to Yoga.
- There are at most 4 freshman answers per prompt.

## Taxonomy (group > subgroup > node) and outcome

1. Keyword in the title: academic framing
   - "Introduction to" as the first words: **PROMPT** `intro-to` (134)
   - "Fundamentals / Foundations / Concepts": **PROMPT** `foundations` (56)
   - "Principles": already done in x9d (`principles`)
   - "Theory / Theoretical": dropped. All its well-known answers are math, stats and SCS courses (21-, 36-, 15-251),
     so it's close to the cut subject lists
   - "Great / Ideas / Thinking": dropped. Only about 20 courses, and the core is 15-251 and 07-131
   - "Problem / Challenge": dropped. It's mostly Dietrich Grand Challenge seminars, so only one group would know it
2. Keyword: fields of study
   - "Computer / Computing / Computation": **PROMPT** `computer` (71)
   - "Engineering": **PROMPT** `engineering` (55)
   - "Science(s)": **PROMPT** `science` (64)
   - "System(s)": **PROMPT** `systems` (76). This is the most SCS/ECE-leaning prompt here. It stays because its
     answers also come from information systems, design, drama, naval science and policy
   - "Design / Designing": **PROMPT** `design` (192). It's cross-department: SCS, ECE, Design, Drama, Architecture
   - "Programming": dropped. Only 16 courses, and almost all are SCS
   - "Physics / Chemistry / Biology / Math / Calculus / Psychology" in the title: dropped. These are subject lists,
     close to the cut 33/09/03, 21 and 85 prompts
   - "Machine Learning / Learning": dropped. Too close to the cut "AI or ML course" prompt
3. Keyword: humanities and arts
   - "Writing" (including Playwriting and Screenwriting): **PROMPT** `writing` (37). The first-year writing courses
     are the freshman answers
   - "History / Histories": **PROMPT** `history` (80)
   - "Culture(s)": **PROMPT** `culture` (54)
   - "Music / Musical / Sound": **PROMPT** `music-sound` (79)
   - "Film / Cinema / Video / Media": **PROMPT** `film-media` (67)
   - "Language / Linguistics": **PROMPT** `language` (39). Programming-language courses count
   - "Art / Arts" as a word: dropped. Only about 40 courses, with no well-known answer beyond 76-106
   - "Story / Storytelling": dropped. About 24 courses, none ever mentioned in the corpus
   - Single famous book, author or artist: already covered by x9d `person-name`
4. Keyword: society and the world
   - "Global / World / International": **PROMPT** `global-world` (61)
   - "Law / Justice / Policy / Politics / Democracy / Government": **PROMPT** `law-politics` (91). Law or Justice
     alone has only 26 courses and no well-known answer, so it was merged
   - "Society / Social": **PROMPT** `society` (52)
   - "Human / Humanity / Humanities": **PROMPT** `human` (39)
   - "America / American": dropped. Its titles are already answers to x9d `country-city`
   - "War / Revolution / Empire": dropped. It's history-department only, with no well-known answers
5. Keyword: life and money
   - "Business / Finance / Economics / Money / Entrepreneurship / Accounting / Market": **PROMPT** `money` (117)
   - Health, sleep, stress, food or fitness (keyword list, judged): **PROMPT** `health-body` (53). P.E. fitness
     courses count. Off-topic matches are excluded: Mexico: ... Drug War, Problems of Mind and Body, and BME lab
     courses
   - "Happiness" (0), "Sleep" (1), "Food" (6): each is too small, so they're folded into `health-body`
6. Keyword: technology
   - "AI" written as letters: **PROMPT** `ai` (54). This is deliberately a different game from the cut "Name a CMU AI
     or ML course". Courses that spell out "Artificial Intelligence" (15-281, 16-161) don't count, and most answers
     sit outside SCS (English, LCAL, History, Music, Tepper, Heinz, Philosophy)
7. Facts that aren't in the title
   - A language you can study as a course: **DROPPED**. The SOC has only 9 languages (Arabic, Chinese, French,
     German, Italian, Japanese, Korean, Russian, Spanish). That's under 16 and matches round 4's finding
   - Mini (half-semester) course anyone could take: **DROPPED**. The SOC data has no mini flag, and units don't
     tell minis apart, so the set can't be checked
   - A course with a funny colon subtitle: dropped. It's subjective, and x9d `made-up` already covers it
   - Climate / Energy / Sustainability / Environment (60 undergraduate courses): **DROPPED again**. Round 4 found
     the same problem: no course is one a typical student would name. The best-known (12-100 Exploring CEE) is
     known only to CEE students
   - Space / Astronomy (about 10 real ones), and Light / Water / Sound as "elements" (mostly Drama lighting
     courses): too small or single-group

## Prompts (20)

| id | q | answers | freshman | gem |
|---|---|---|---|---|
| intro-to | Name a CMU course whose title starts with "Introduction to" | 134 | Intro to Computer Systems; Intro to ML; Intro to ECE; Intro to Psychology | Introduction to Springboard Diving (69-154) |
| computer | ..."Computer", "Computing" or "Computation" in its title | 71 | 15-122; 15-112; 15-213; 15-110 | Predicting a Bestseller: Computational Approaches to Publishing Trends (76-444) |
| foundations | ..."Fundamentals", "Foundations" or "Concepts" | 56 | 15-112; 21-127; 15-151; 18-202 | Fundamentals of Marching Band (57-334) |
| engineering | ..."Engineering" | 55 | 18-100; 33-141; 33-142; 24-101 | Reverse Engineering Brains and Machines (85-426) |
| science | ..."Science" or "Sciences" | 64 | 15-112; 15-251 | Medieval Science, Magic, and Wonders of Nature (79-150) |
| writing | ..."Writing" | 37 | 76-107; 76-108; 76-106 | Writing Stand-Up Comedy (54-185) |
| history | ..."History" or "Histories" | 80 | Global Histories (79-104) | Bagpipe History (57-301) |
| culture | ..."Culture" or "Cultures" | 54 | 76-106 | Atomic Culture: From Chornobyl to Hiroshima and Fukushima (82-196) |
| music-sound | ..."Music", "Musical" or "Sound" | 79 | Survey of Western Music History; Intro to Computer Music | Yoga for Musicians (57-403) |
| film-media | ..."Film", "Cinema", "Video" or "Media" | 67 | Intro to Film Studies | Telegraphs, Tapes & TikTok (79-176) |
| design | ..."Design" or "Designing" | 192 | 15-410; 18-240; 15-451; 15-411 | The Design and Making of Skin and Hair Products (09-110) |
| language | ..."Language" or "Linguistics" | 39 | NLP (11-411); Intro to Linguistics | Intonation: The Meaning of Linguistic Tunes (80-288) |
| global-world | ..."Global", "World" or "International" | 61 | Interpreting Global Texts & Cultures; Global Histories | From Compton to Kabul: Sound, Power, and Global History (79-221) |
| law-politics | ..."Law", "Justice", "Policy" or "Politics" | 91 | Intro to EPP (19-101); Decision Processes in American Political Institutions | Hackers, the Law, & Policy Responses (84-345) |
| money | ..."Business", "Finance", "Economics", "Money" or "Entrepreneurship" | 117 | Principles of Microeconomics; Intro to Mathematical Finance; Intro to Accounting | Acting for Business (70-350) |
| health-body | Name a CMU course about health, sleep, stress, food or fitness (not StuCo) | 53 | Introduction to Yoga; Personal Fitness | Psychology of Sleep (85-458) |
| ai | ...the letters "AI" in its title | 54 | Generative AI; Web Application Development with AI | AI Literacy for Global Cultures: Prompts, Agents, Workflow and Vibe Development (82-189) |
| human | ..."Human", "Humanity" or "Humanities" | 39 | Designing Human Centered Software (tryhard: Human Intelligence and Human Stupidity) | HyperSENSE: Augmenting Human Experience in Environments (51-361) |
| society | ..."Society" or "Social" | 52 | Technology and Society (79-234) | The Surveillance Society (17-339) |
| systems | ..."System" or "Systems" | 76 | 15-213; 15-440; 15-410; 18-240 | Naval Ship Systems II-Weapons (32-312) |

There are no expansions and no Pittsburgh prompts (owner rule 2026-12-14).

## Things to review

- The arts and humanities prompts (`history`, `culture`, `music-sound`, `film-media`, `global-world`,
  `law-politics`) are thin at the top. The corpus barely mentions these courses, so their freshman answers are
  researcher calls: gen-eds and first-year requirements. Whether a typical student gets 2-3 answers in 25 s is the
  open question for these six.
- These prompts lean on SCS/ECE answers: `systems`, `design` (freshman), `computer`, `foundations` and
  `engineering`. Each still has a long non-SCS tail.
- `ai` touches the cut AI/ML prompt. It's kept because the "letters AI" rule makes it a title hunt across about 20
  departments, not a list of SCS AI courses. Cut it if the owner sees it as the same game.
- `money`: the inclusion rule also accepts Accounting, Investment and Market(ing), but the question names only five
  words. Widen the question or narrow the rule if that matters.
- `health-body` is a judged keyword list (health, medicine, sleep, stress, food, fitness, yoga, meditation,
  addiction, anatomy, body) with a few hand exclusions.
- All answers are `verified` against the SOC pull. Titles change term to term: rebuild from a fresh SOC pull before
  shipping.
- The `intro-to` (134) and `design` (192) lists are long. Most of their tail is tenured and will rarely be said.

## Leads for other prompts
- Dietrich Grand Challenge first-year seminars (66-1xx): about 20 checkable titles, but only one college.
- Courses for heritage speakers, and "for non-majors" courses (Film for Non-Majors, Chemistry for non-majors): a
  possible "courses meant for outsiders" slice.
