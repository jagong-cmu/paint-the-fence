# x9e-scread3: close-read of CMU Sidechat, fall 2026 semester

Wave e, angle scread3. Source: `research/data/social/sidechat.jsonl`, every post with `postedAt` from 2026-09-25 on (6,102 posts), read in order in 500-post chunks. Lists were then filled from the rest of the Sidechat corpus, r/cmu posts and comments, CMU org Instagram captions, The Tartan and cmu.edu pages. No student names, handles or quotes are kept.

Output: `research/db/x9e-scread3.json`, 7 new prompts, 0 expansions.

## Main finding: the semester is already covered

Nearly every recurring topic this semester is already an answer to the live prompt "Name a running joke, gripe or hot topic on CMU Sidechat" (Touse, the Griffin gift, Jensen Huang, the Phi Delt suspension, the Morewood pooper, the bus-pass shutdown, Krillion, the carnival artist vote and more). Many others are answers to x9 prompts: Sidechat slang, features and post types, CMU emails, parties, fall semester, dorm complaints, gym spots, inside the Highmark Center, course nicknames. So the new prompts below are new shapes found by working backward from the themes, not new topics.

## Taxonomy (group > subgroup > sub-subgroup)

Key: **PROMPT** = became a new prompt. **covered** = already live or in x9. **dropped** = reason given.

- **Campus places**
  - Tours and visiting
    - Prospective students and parents walking the campus (Family Weekend, admitted-student days) → **PROMPT** campus-tour (official self-guided tour stops)
  - Buildings as landmarks (Gates, Hunt, Doherty, Wean, Scaife): covered (live building prompt, building codes, indoor route)
  - Dining inside buildings
    - "Where's the food in this building" posts (Hunt De Fer, Scaife Redhawk, Tepper, Mellon Institute) → **PROMPT** dining-buildings
    - Coffee counters (La Prima, De Fer, Redhawk, Millie's): **dropped**, every answer is already an answer to the live "Name a CMU dining spot" prompt, so a coffee version would be a subset of it
  - Makerspaces
    - TechSpark printer and laser queues, shop training, capstone builds → **PROMPT** techspark-tools (the live maker prompt covers courses, not machines)
    - IDeATe lending desk: lead (see below)
  - Gyms
    - Crowded CUC gym, chest-fly and cable complaints, Tepper gym hours → **PROMPT** gym-equipment
    - Gym places, GroupX classes: covered (x9)
- **Academics**
  - Specific courses (122 check-ins, 210, 213, 251, Concepts, PnC, 36-200, 18-290): covered (course prompts, course nicknames)
  - Grades
    - Curves, regrades, cutoffs, FCE bonus threats, "will this round up" → **PROMPT** grade-bump
    - Vouchers, retakes, drops, academic integrity (AIV): covered by calendar and policy prompts; vouchering is a rejected answer in grade-bump
  - Registration, waitlists, unit caps: covered
  - Competitions (Putnam, hackathons): covered
- **Getting around**
  - Scooters and e-bikes on the sidewalks, the 61s and 28X, shuttles, escort, crossing Forbes → **PROMPT** wheels
  - PRT bus-pass shutdown: covered (Sidechat running-joke prompt)
  - Airport trips, Uber prices: **dropped**, Pittsburgh-specific (owner rule)
- **Social life**
  - Dating
    - "Where do people actually meet," Hinge vs class, Yak Match, missed connections → **PROMPT** meet-to-date
    - Dating apps alone: covered (x9-life apps prompt); meet-to-date is broader (places, events, groups)
  - Greek life
    - Touse rankings, Greek Sing, rush, IFC and FSL news: **dropped**, single-group and already in the Sidechat running-joke prompt
  - Parties and Halloweekend: covered (x9 parties)
  - Bars (Hofs, Mario's, Shady Grove, Cantina, Avalon): **dropped**, Pittsburgh-specific (owner rule)
  - Pitt envy (rec center, Hillman Library, Pitt parties): **dropped**, owner rule risk; Pitt kept only as one answer in meet-to-date
- **Sidechat meta**
  - Senate ban, karma, Yak games against other schools: covered (x9b-sidechat)
- **University news**
  - Griffin gift and SCS naming, CMU Miami, Obama rumor, commencement speaker: covered (running-joke prompt, eras)
- **Housing**
  - Donner, Morewood, E-Tower, Mudge, Stever, Fifth and Clyde, Beeler: covered (dorm prompts, dorm complaints)
  - First-year-only Hill dorms: **dropped**, fewer than 16 answers
- **Events and calendar**
  - Fall break, Family Weekend, Democracy Day, Diwali and Garba, Lunar Gala, Dancers' Symposium, Playground, Giving Day: covered (event prompts, calendar)
  - AB carnival artist ballot: **dropped**, the full ballot cannot be checked
  - Days off from class: **dropped**, fewer than 16 and covered by calendar prompts
- **Careers**
  - Citadel, Jane Street, HRT, Palantir, defense-company tier lists: covered (x9-careers)
- **Other dropped clusters**
  - Fashion brands (Longchamp, Margiela): not about CMU
  - Vapes and drugs: off-limits
  - Refreshing the course page or SIO: too fuzzy for a list
  - Hornbostel-designed buildings: fewer than 16

## The new prompts

| id | answers | gem | notes |
|---|---|---|---|
| campus-tour | 25 | Gesling Stadium | 23 from the official tour page; The Cut and The Mall marked unverified |
| techspark-tools | 33 | Centrifugal caster (HotMetals) | all from the five TechSpark facility pages |
| dining-buildings | 19 | Mellon Institute (Market C at Stephanie's, 4th floor) | 2026 dining list plus the 2016 directory (Baker, Purnell, SEI are past) |
| gym-equipment | 26 | Batting cages (Highmark, varsity) | CMU pages list categories only; accessories (kettlebells and others) marked unverified |
| grade-bump | 17 | Bonus for hitting an FCE response rate | Sidechat this semester; "clobber" not attested at CMU, kept as an alias |
| wheels | 24 | Mobot | many answers single-source; wheelchairs excluded |
| meet-to-date | 27 | Datamatch | The Tartan 2020 covers Datamatch and speed dating; religious, cultural and intramural answers unverified |

## Leads for other prompts

- A CMU coffee-counter list would only be a subset of the live dining-spot prompt, which already has Redhawk, Baroque, Millie's and Yella's.
- IDeATe lending desk items (cameras, VR headsets, tools) could be a list of 16+ from the IDeATe site.
- FCE: the threat of a class-wide bonus or "no curve unless X% respond" comes up every semester; could feed a prompt on end-of-semester rituals.
- Scotty Speed Dating and Datamatch could be event answers in a CMU Valentine's Day or dating prompt.
