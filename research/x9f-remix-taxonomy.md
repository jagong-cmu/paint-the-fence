# x9f-remix: lane 1 slices, made by recombining the answer bank and the TartanConnect list

Wave x9f, angle "remix", lane 1. Sources: `research/data/tartanconnect-clubs.csv` and every non-rejected answer in
`prompts.js` and `research/db/*.json` (about 23k distinct answers). Each new prompt cuts across several existing
prompts (centers + offices + buildings; inventions + robots + companies + clubs; history + inventions), so no single
live prompt already plays the same game. Most answers reuse an existing db answer's evidence and prevalence (the
`tierRationale` names the source prompt); new answers cite their own URL. Output: `research/db/x9f-remix.json`
(20 prompts, all `proposed`, 487 answers). Validate: `research db OK`; within-prompt alias collision and one-letter
typo checks (logic.js `entries`/`judge`) pass for all 20.

## Tree

- Names (constraint slices of the whole bank)
  - Word in the name
    - "Center": buildings, offices, research centers -> **PROMPT** `center-names` (46; gem Center for Iron and Steelmaking Research)
    - "Institute": departments, research units, old names -> **PROMPT** `institute-names` (30; gem Hunt Institute for Botanical Documentation)
    - "Tech" / "Technology": old names, streets, clubs, majors, fees, songs -> **PROMPT** `tech-names` (25; gem Dear Old Tech)
    - "Lab" / "Labs": research labs, clubs, tools, 15-213 assignments -> **PROMPT** `lab-names` (25; gem GraphLab)
    - "Association" (TartanConnect) -> **PROMPT** `association-clubs` (48; gem Carnegie Involvement Association)
    - "Society", "Collective", "Women", symbols, puns, single words -> dropped: already x9d-clubnames
    - "Hall" -> dropped: mostly the live building prompt
    - "House" -> dropped: mostly the live residence-hall prompt
    - "Room", "Studio", "Project", "Garden", "Week" -> dropped: too few CMU answers once courses and Pittsburgh are removed, or done (x9e-scread1 Day/Week)
    - "Carnegie" (not "Carnegie Mellon"), "Mellon" -> dropped: overlaps "associated with Andrew Carnegie" / Mellon-family prompts
  - Kind of namesake
    - named after a CMU president -> dropped: 12 answers
    - named after a CMU alum -> dropped: too many namesakes whose alum status is unverified
    - named after a scientist/engineer -> dropped: thin without award names that need web checks
    - robots with human, god, poet or planet names -> **PROMPT** `robots-with-names` (19; gem Demeter)
    - woman, animal, color, number, place, outer space, Andrew, non-English -> dropped: done in x9b-traits / x9c-traits2
- Time (era slices of the history + inventions + robots bank)
  - before 1950 -> **PROMPT** `before-1950` (19; gem 1939 Sugar Bowl)
  - 1950s-1970s -> **PROMPT** `1950s-to-1970s` (23; gem BKG 9.8)
  - 1980s -> **PROMPT** `1980s` (25; gem Remote Reconnaissance Vehicle, the Three Mile Island robot)
  - 1990s -> **PROMPT** `1990s` (22; gem Dante II)
  - 2000s -> **PROMPT** `2000s` (22; gem Girl Scout negotiation badge)
  - 2010s -> **PROMPT** `2010s` (21; gem Mayhem, the DARPA Cyber Grand Challenge winner)
  - 2020-2026 -> dropped: x9b-eras, x9c-archive, x9e-rdread1 year prompts
- Topic (cross-cuts of inventions + robots + centers + companies + clubs + degrees)
  - cars, driving, racing -> **PROMPT** `cars-and-driving` (22; gem Self-driving Zamboni)
  - language, speech, translation -> **PROMPT** `language-and-speech` (18; gem CMU Pronouncing Dictionary)
  - not computers at all -> **PROMPT** `non-computer-inventions` (22; gem Silicone caulk)
  - cybersecurity, privacy, hacking -> **PROMPT** `cybersecurity` (21; gem Anti-Phishing Phil)
  - learning and teaching -> **PROMPT** `learning-tech` (20; gem RoboTutor)
  - climate, energy, environment -> **PROMPT** `environment-and-energy` (20; gem TAML catalysts)
  - medicine and health care -> **PROMPT** `health-and-medicine` (20; gem HeartLander)
  - cameras, images, vision -> **PROMPT** `vision-and-images` (19; gem GigaPan)
  - space, military, game-playing AI, companies you use -> dropped: done in x9d-bankmine, x9d-pop, x9e-splits2
  - brain and mind -> dropped: about 14 answers, mostly psychology/neuro-only knowledge
  - music and sound -> dropped: mostly the live mascot/school-spirit and music-group answers
- TartanConnect slices suggested in the task
  - animal in the name -> dropped: x9b-traits covers "animal in its name" across all of CMU
  - food in the name, dance styles, Society -> dropped: done (x9d-clubnames)
  - cultural clubs by region -> dropped: near-duplicate of the live cultural-org prompt
  - a cappella groups, club sports, Greek chapters, service clubs -> dropped: live prompts already
  - Greek letters in chapter names -> dropped: answerable by reciting the Greek alphabet
  - martial arts clubs -> dropped: about 11 answers; corpus has almost no mentions of others
  - water/ice/snow sports, "The ___" clubs, "Fellowship" groups, "Global" clubs -> dropped: 8-14 answers each

## Edge rulings worth a look

- Era prompts take years from the source answers' evidence; canonicals drop the "(1982)" year tags, and the year is in `tierRationale`.
- `before-1950` leaves out Mellon Institute inventions (separate until 1967), but `non-computer-inventions` keeps them as CMU heritage, as the live inventions prompt does.
- Frozen orange juice and razor blades: CMU credits Mellon Institute, other sources dispute it. Frozen OJ is kept as single-source in `non-computer-inventions`; razor blades are left out as too vague.
- `lab-names` counts the 15-213 assignment names; most students meet the word "Lab" there.
- `cybersecurity` overlaps x9f-courses "course about hacking, cybersecurity..." in subject only; this prompt takes no courses.
- `center-names` and `institute-names` overlap x9f-depts "research institute or center in the College of Engineering" for a few answers; these prompts are campus-wide name slices.

## Weakest sourcing (single-source or generic URL)

Robots taken only from the live robots prompt (HERB, Valerie, Hala, Hyperion, Grace, Virgil, Terregator, Nursebot Pearl,
CardioARM) cite https://www.ri.cmu.edu/ as a pointer. Lab and center names taken only from the live research-centers
prompt (AirLab, Soft Machines Lab, Human Sensing Lab, Graphics Lab, Textiles Lab, perception labs) cite the CMU
centers index. The 15-213 labs cite the course site. Anti-Phishing Phil (cybersecurity gem) has one source: the CMU SOUPS 2007 paper.
