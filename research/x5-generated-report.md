# x5 generated prompts, 2026-12-11

Fourteen **proposed** prompts mined from the scraped data we already hold, staged in `research/db/x5-generated.json`
(status `proposed`, nothing added to `prompts.js`). The file is x5 because `x4-voice-*` is taken on the
`jagong-cmu/answer-sourcing` branch. 12 of the 14 are CMU prompts and 2 are Pittsburgh prompts (`pgh: true`), so 86% are CMU.

## 1. What the data covers, and what it leaves unused

| Source | Size | How the live bank uses it |
|---|---|---|
| `research/db/*.json` (31 files) | 215 researched prompts: 194 shipped, 21 rejected, 0 proposed | Every proposed prompt has been shipped or cut. Cut themes not to revive: subject-specific course prompts, master's programs, Tepper/Heinz/CFA courses, drama alumni, commencement speakers, Scotch'n'Soda shows, O-week, athletics, defunct units, lost buildings, lost traditions (see `retired.json`, `pipeline-report.md`). |
| `data/soc-courses.json` | 6,023 courses, 57 department prefixes, Spring 2024 to Spring 2027 | Mined only into "Name a CMU course" (2,400 answers) and the prefix prompt. **No prompt treats a cross-major course family as a set.** P.E. (69-xxx, 36 courses), StuCo (98-xxx, 75 courses) and the TechSpark/IDeATe maker minis (about 23) are courses any student takes for fun. |
| `data/soc-instructors.json` | Instructors and the courses they taught | Fully used by "Name a CMU professor students know from class" (806 answers). Any narrower instructor prompt ("who taught 15-112") would hit the owner's "only one major would know it" cut, so none is proposed. |
| `data/tartanconnect-clubs.csv` | 529 orgs, 7 group types, 33 category tags | Used by the catch-all student-org prompt (506 answers) and by subsets for Greek life, music, dance, media and tech. **Never used as subsets:** International/Multicultural (41), Religious/Spiritual (28), Gaming (14) and hobby clubs, Professional/business (76+), Civic/Philanthropy/Sustainability (90+), Political/Advocacy (25), Student Governance and Council (15). |
| Bank cross-mining | 104 live prompts | The words "Tartan" and "Scotty" appear in about 50 verified answers spread over 25 prompts. That makes a natural CMU-only prompt that reuses existing evidence. |
| Local social corpus (gitignored, in the answer-sourcing worktree) | 18k r/cmu posts and 59k comments; 1.4k Instagram and 230 LinkedIn captures | Used here only for counts. Each answer's `prevalence.reddit` and `prevalence.social` is the number of distinct posts and comments since 2023-12-11, matched on distinctive names only. No handles or student names were copied. Reddit permalinks without usernames are cited as evidence. |

**Thin areas in the live bank.** There are 63 CMU prompts and 41 Pittsburgh prompts, so the bank is 39% Pittsburgh against a target of 10 to 20%. New prompts should therefore be CMU-first. Within CMU, student life outside class (clubs by kind, wellness and support, student government, fun courses) has only the catch-all org prompt. Academics and history are already deep.

## 2. New prompts

Answers in each tier are listed as freshman / tryhard / upper / grad / tenured / scotty. Every answer is `verified`, so `export` ships all of them.

| # | Prompt | Answers | Tiers | Gem | pgh | Main source |
|---|---|---|---|---|---|---|
| 1 | Name a CMU P.E. (physical education, 69-xxx) course | 36 | 4/1/8/10/12/1 | 69-005 Archery + Laser Pistol | no | SOC |
| 2 | Name the subject of a StuCo (student-taught, 98-xxx) course | 68 | 4/1/14/18/30/1 | Singlish (98-072 Introduction to Singlish) | no | SOC, cmu.edu/stuco |
| 3 | Name a CMU cultural, national or heritage student organization | 34 | 4/1/12/11/5/1 | CMU Europe Club | no | TartanConnect |
| 4 | Name a CMU religious, faith or spiritual student group | 27 | 3/1/7/9/6/1 | Witchcraft@CMU | no | TartanConnect |
| 5 | Name a CMU club for a game, hobby, craft or fandom | 37 | 4/1/10/13/8/1 | Scotty Survivor | no | TartanConnect |
| 6 | Name a CMU business, finance, consulting or startup club | 39 | 3/1/14/11/9/1 | Scottie Ventures | no | TartanConnect |
| 7 | Name a CMU service, volunteering or sustainability student group | 27 | 3/1/8/8/6/1 | The Thrifty Mellon | no | TartanConnect |
| 8 | Name a CMU debate, law, politics or ideas club | 21 | 3/1/6/6/4/1 | Carnegie AI Safety Initiative | no | TartanConnect |
| 9 | Name something at CMU with "Tartan" or "Scotty" in its name | 43 | 5/1/8/15/13/1 | Tartanian (CMU's poker AI, ACPC winner 2014 and 2016) | no | Bank and db evidence, TartanConnect, cs.cmu.edu |
| 10 | Name a CMU maker or shop course (TechSpark, IDeATe or a shop class) | 23 | 4/1/8/6/3/1 | 24-214 IDeATe Special Topics: Mazes | no | SOC |
| 11 | Name a CMU health, wellness, safety or student-support resource | 41 | 5/1/11/12/11/1 | UHS Wellness to Go machines | no | cmu.edu/wellbeing/resources |
| 12 | Name a CMU student government body, council or Activities Board committee (past or present) | 28 | 4/1/9/8/5/1 | AB Coffeehouse | no | TartanConnect, AB page, StuGov budget tracker FY2014, c.2007 funding page |
| 13 | Name a Carnegie Library of Pittsburgh branch (past or present) | 20 | 2/1/6/6/4/1 | Wylie Avenue (the Hill branch before 1982) | **yes** | Wikipedia |
| 14 | Name a hall, exhibit or famous piece at the Carnegie Museums of Art and Natural History in Oakland | 30 | 3/1/9/9/7/1 | Wheat Fields After the Rain (the van Gogh across Forbes) | **yes** | Wikipedia (CMNH, CMoA, Dippy) |

Each prompt's inclusion rule, edge-case rulings and rejected candidates are in the db file. The rulings a reviewer may want to revisit:

- **P.E. and maker courses are course-family prompts.** The owner paused subject course prompts such as "Name an ECE course". These two are different because any student takes them for fun. If you disagree, cut them first.
- **StuCo is limited to Spring 2024 to Spring 2027.** A classic StuCo from before then (for example Harry Potter) will score 0. Answers are subjects ("Minecraft"), and the course titles and numbers are aliases.
- **TartanConnect prompts include only orgs whose purpose is clear from the export.** Juntos, CMU Global, CMU Jiya, Tartan Cultural League, BRICK, PRISM, Haute Glue and Pickled Arts are left out until someone checks them.
- **Gems resting on the TartanConnect listing alone** (Witchcraft@CMU, Scotty Survivor, CMU Europe Club, Scottie Ventures, The Thrifty Mellon, Carnegie AI Safety Initiative) are true as registered orgs. What they do is not verified beyond their names.
- **Student government AB committees from different eras are kept separate.** FY2014 had Lectures, Special Events and Publications; 2026 has Events, Speakers and Publicity. The sources never say these are the same committee.
- **Debate and politics:** every registered partisan club is included, and tiers come from mention counts only.
- **Tiers are estimates.** For SOC prompts they come from section counts, for org prompts from corpus counts plus judgement. `report` flags about 40 two-step disagreements for x5. Most come from noisy counts on generic phrases (for example "Joyful Noise", "Be Well", StuCo topic words) or from first-guess answers that students rarely post about (Habitat, CaPS). Reviewer calls were made for TartanConnect (moved to freshman), Poker Club (freshman) and Carnegie Mellon Business Association (freshman).

## 3. Dropped ideas

| Idea | Why dropped |
|---|---|
| Name a language you can study at CMU | Only 9 languages in the 82-xxx data (French, Arabic, German, Chinese, Spanish, Korean, Italian, Japanese, Russian). Too few answers. |
| Name a CMU course about food or drink | Exactly 16 courses (Beer: A Yeast's Perspective, Chemistry of Chocolate...), but no answer every student knows, so no freshman tier. |
| Name a CMU course about games | Mostly ETC/Heinz graduate courses. Fails the "one major" rule. |
| Name a grocery store CMU students use (pgh) | r/cmu supports about 12 (Giant Eagle, Aldi, Trader Joe's, Whole Foods, Costco, Scotty's Market...). Official sources name only 4. Too thin to verify to 16 or more. |
| Name a CMU martial-arts club or class | Three separate karate clubs make "karate" ambiguous, and the set is small. |
| Name a CMU STEM identity society (SWE, NSBE, SHPE...) | Already answers on the live engineering/tech club prompt. Near-duplicate. |
| Name a CMU club sport team | Near-duplicate of "Name a sport CMU has a varsity or club team in". |
| Signature student events (Lunar Gala, Greek Sing...) | Already on "Name a CMU tradition". |
| Instructor prompts (for example "who taught 15-112") | Fails "only one major would know it". The professor prompt already uses this data. |

## 4. Checks

- `node scripts/research-db.js validate`: research db OK.
- `node scripts/research-db.js report`: regenerated `review.csv` (8,553 answers across 229 prompts).
- `node scripts/research-db.js export <id>` for all 14 produced complete entries: no TODO gems, and `pgh: true` is emitted for the two Pittsburgh prompts. `scripts/research-db.js` now prints `pgh: true` when a db prompt has `pgh: true`.
- Dry run: all 14 exports appended to `prompts.js` (118 prompts), then `npm test` ran 33 tests and all passed. That includes the well-formedness check, the one-letter-typo check (no typo of one answer lands on another), the 16-answer quality gate and one-Pittsburgh-prompt-per-day. `prompts.js` was then reverted.
- Spot-checked judging: "yoga" goes to 69-151, "laser pistol" is the gem, "tartan" goes to The Tartan, "scottys" to Scotty's Market, "oakland" to Main (Oakland), "van gogh" to the gem, and "caps" to CaPS.

To ship one after review: set its `status` to `ready`, run `node scripts/research-db.js export <id>` and paste the output into `prompts.js`. Then run `npm test`, and `npm run test:e2e` if the prompt count changes.
