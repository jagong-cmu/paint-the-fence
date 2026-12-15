# x9b-reddit: r/cmu bottom-up mining (round 2)

Angle: mine `research/data/reddit/cmu/posts.jsonl` (18k) and `comments.jsonl` (59k, 2023+) bottom-up,
subtract everything already an answer in `prompts.js` or `research/db/*.json`, and build prompts from what is left.
Output: `research/db/x9b-reddit.json` (4 new prompts + 1 expansion).

## Method and what it showed

Scripts (scratch, not committed): word / bigram / trigram document frequencies, capitalised-name phrases
(capitalised mid-sentence much more often than lower-case), enumerations ("A, B, C and D"), and
"where/best/recommend" title mining. The bank's 51k normalised answers and aliases were subtracted.

Main finding: **r/cmu is almost exhausted as a source of names.** After subtraction, the leftover
proper nouns are noise (months, sentence starters, politics, spam: "Test Bank", the SoArch Tattler bot),
admissions vocabulary (GRE, TOEFL, AIME, USAMO, Ivy League), master's programs (MISM, MCDS, MSE: cut
category), and generic tech (MacBook, GPU, Ubuntu). So new prompts had to come from leftover **themes**
(high-frequency phrases with no prompt behind them), not leftover names.

Leftover high-frequency themes, with r/cmu post/comment counts:
sublet / lease / utilities / furnished / in-unit laundry (305/575 sublet; 131/69 utilities) ->
AP credit (117/112; "calc bc" 100, "physics c" 68, "ap csa" 41) -> parking (138/225; permit, garage, street) ->
easy A / GPA booster / fun elective (35 threads) -> hardest / weed-out classes -> tuition, aid, loans
(255/534, 259/343) -> COVID (132 posts) -> laptops (109/167) -> health insurance waiver (84/117) ->
banking (PNC 28/83) -> pianos / microwaves / practice rooms -> scams -> incoming-student checklist.

## Taxonomy (group > subgroup > sub-subgroup)

- **Living off campus**
  - Apartment ads and sublets
    - Amenities (laundry, dishwasher, AC, furnished, Wi-Fi) -> **PROMPT: selling point in an apartment/sublet ad**
    - Lease terms (sublet, lease takeover, deposit, negotiable rent) -> folded into the same prompt
    - Location claims (walk to campus, bus line, shuttle, Escort drop-off, near Giant Eagle) -> same prompt
    - Buildings, landlords, neighborhoods -> dup of live "rent off campus" prompt (dropped)
  - Utilities and accounts (Duquesne Light, Peoples Gas, PWSA, Xfinity, renters insurance) -> too few mentions (dropped; renters insurance went to the expansion)
  - Pests (mice, roaches, stink bugs, lanternflies) -> dup of live animal prompt (dropped)
  - Cars -> **PROMPT: place to park at or near CMU** (ECG, Morewood Lot, Greek Quad Lot, Dithridge, meters, RPP, remote lots)
- **Getting into classes**
  - Credit before arriving
    - AP exams -> **PROMPT: AP exam that earns CMU credit (2026 chart)**; the trap answers (Physics 1/2, Precalculus) are rejected
    - Placement / attainment exams (math assessment, 15-112, languages, 03-121 attainment, writing placement) -> ~10 items, too small (dropped)
    - IB / Cambridge -> too niche (dropped)
  - Course reputation
    - Easy A / fun electives -> **PROMPT: course students recommend as an easy A or fun elective**
    - Hardest / weed-out -> built, then dropped: x9b-sidechat wrote "Name a CMU course students call a weed-out or the hardest class they took" first (see leads)
    - Course-help platforms (Piazza, Ed, Gradescope, Autolab, OH Queue) -> already on the website/system prompt
    - Installed software (VS Code, MATLAB, SolidWorks, Vivado, Rhino) -> already on the website/system prompt
    - Textbooks (CS:APP, CLRS, Bates guide spam) -> overlaps x9-minds books; mostly CS (dropped)
- **Money**
  - Bill lines (tuition, fees, insurance) -> built, then dropped: x9b-media "fee or charge CMU students pay" got there first
  - Aid package (Pell, CMU Grant, work-study, loans, Yeknik) -> built inside the same prompt; aid alone is ~16 answers, too thin (dropped; leads below)
  - Banking (PNC, Citizens, credit union) -> generic, low counts (dropped)
- **Arriving at CMU**
  - Summer onboarding checklist -> **EXPANSION of "Name something from CMU orientation or a first-year's first weeks"** (Safer Scotties, Security 101, Career Launch, ID photo, Ready2Ride, Summer Sendoff, ...)
  - International arrival setup (SSN, SIM card, bank, PA ID) -> fuzzy answers, overlaps the visa prompt (dropped)
  - Laptop choice (MacBook vs Windows, specs) -> generic, not a closed list (dropped)
- **COVID years** -> built (25 answers, gem NOVID), then dropped: x9b-eras and x9b-media both already have it
- **Campus amenities people hunt for** (microwaves, pianos, practice rooms, 24/7 buildings, showers) -> each under 10 answers (dropped)
- **Politics and controversies** (Fence, speakers, Griffin gift, protests) -> covered by x9-lore and x9-heritage
- **Admissions, grad programs, careers** -> skipped per brief

## Prompts built

| id | q | answers | gem |
|---|---|---|---|
| x9b-reddit-apartment-ad | Name a selling point in an off-campus apartment or sublet ad aimed at CMU students | 28 | Escort drop-off (CMU Escort / NightSafe Transit drop-off boasted in ads) |
| x9b-reddit-ap-credit | Name an AP exam that can earn you credit at CMU (2026 chart) | 37 | AP Capstone (Seminar + Research together) |
| x9b-reddit-easy-a | Name a CMU course students recommend as an easy A or a fun, light elective | 25 | 82-137 Chinese Calligraphy: Culture and Skills |
| x9b-reddit-parking | Name a place to park a car at or near CMU (a lot, garage or kind of spot) | 21 | Chatham Eastside lot (new remote student lot, 2026-27) |
| x9b-reddit-exp-onboarding | expansion of "Name something from CMU orientation or a first-year's first weeks" | 15 | (none, expansion) |

Doubts:
- Easy-A is opinion-based. Each answer has at least one r/cmu recommendation, but some (Coffee and Capitalism,
  Happy Cyborg, Intro to Religion, Arabic Calligraphy, writing minis) rest on one comment and are marked single-source.
  The owner may see it as another course list; it is cross-department and a different game from the live course prompt.
- AP credit is only partly CMU-specific (any AP student gets 3 answers), but the twist is CMU's chart.
  AP Physics 1/2 give no credit, which r/cmu threads keep running into. The chart changes, so the question is dated "2026".
- Parking: Frew Street, Craig Street, Margaret Morrison, behind Hunt, Stever lot and Webster Hall come from single r/cmu mentions.
- Reddit counts are regex counts over all of r/cmu since 2020 (posts) and 2023 (comments), with bot and spam posts
  (SoArch Tattler, test-bank ads) excluded. Broad terms (Parking, Utilities) are over-counted.

## Leads for other prompts (not built)

- **x9b-sidechat hardest-course prompt**: r/cmu also names 15-411 Compilers, 15-418, 15-440, 11-785 IDL,
  18-213, 21-128, 15-151, 21-242, 18-447, 15-445, 10-701, 21-373, 15-451 as hard. A good gem would be
  **Architecture design studio ("Architorture")**, the non-CS answer.
- **x9b-eras / x9b-media COVID prompts**: **NOVID** (Po-Shen Loh's exposure app, recommended in the Jan 2021 Piper), COVID Alert PA,
  touchdown spaces, pods (groups of up to 10 per hall in fall 2020), break days in place of spring break 2021 (provost, Oct 2020),
  contact tracing, de-densified singles, the Azova test kits.
- **x9b-media fee prompt**: aid-side items Pell Grant, Carnegie Mellon Undergraduate Grant, Federal Work-Study,
  Direct/Parent PLUS loans, outside scholarships, Pittsburgh Promise, ROTC grants, Nelnet monthly payment plan,
  Tuition Insurance Program, transportation allowance; gem candidate **Yeknik Student Loan** (CMU institutional loan, SFS aid-types page).
- **Website or system prompt**: TurtleBot (Discord bot with FCE hours; already in bank), Ready2Ride, MyOIE.
- **Getting around**: Greyhound/Megabus/Amtrak/FlixBus are already there; nothing new.
- **Placement exams** (if someone wants a small list): Calculus Assessment exams, 15-112 placement exam, language placement,
  03-121 Biology attainment exam, Writing Course Placement, 76-102 application.
