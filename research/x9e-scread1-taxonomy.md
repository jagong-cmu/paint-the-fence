# x9e-scread1: close read of CMU Sidechat, oldest third

Source: `research/data/social/sidechat.jsonl`, the 5,832 posts dated before 2026-03-21 (3 from 2022-10, then 2025-08-30 to 2026-03-14). I read them in order in ten chunks of 600, then grouped the topics below. Sidechat is cited only by post counts, with no quotes and no student names or nicknames.

Key: **[PROMPT]** became a new prompt in `research/db/x9e-scread1.json`. **[EXPANSION]** added answers to a live prompt. **[DUP]** dropped because it is already live or already in `research/db/x9*.json`. **[DROP]** dropped for another reason, given next to it.

Overall: this third of Sidechat had mostly been mined already, by x8-sidechat, x9b-sidechat and the round-4 Sidechat readers. Almost every slang term, complaint and running joke I found was already an answer somewhere. Two of my drafts ("building without Hall in its name" and "dining spot with a food or drink in its name") turned out to be near-copies of prompts the parallel agent x9e-scread2 wrote first, so I dropped them before writing. They are marked **[DUP: scread2]** below.

## 1. Academics
- 1.1 Courses students post about
  - 15-122 (check-ins), 15-150, 15-210 (labs), 15-213 (malloc, bomb lab), 15-251; 18-100/240/290; 21-120/127/241/259; 36-225/226/235/236/402; 33-xxx physics; 09-xxx chem: **[DUP]** (course, weed-out and hardest-class prompts)
  - Experiential Learning, Core@CMU and the new gen-ed debate: **[DUP]** (calendar and grading terms, syllabus prompts)
- 1.2 Grading machinery
  - curves, drops, regrades, FCE bonus points, late-day vouchers, AIVs, mid-semester grades, the late final-exam schedule, SIO grade deadline, Dean's List, probation: **[DUP]** (calendar/grading terms; x9e-scread3 "grade bumped up")
- 1.3 Course systems
  - Canvas, Autolab, Gradescope, Piazza, Ed, OHQ, Stellic, Duo, AnyConnect, Workday, Handshake; the AWS outage that took Canvas down: **[DUP]** (website or system prompts, x9b-splits)
- 1.4 Calendar days → **[PROMPT] "Name a CMU event, tradition or calendar day with "Day," "Week" or "Weekend" in its name (past or present)"**
  - Democracy Day (6 posts), Reading Day, finals week, O-Week (about 40 posts), Bid Day, Halloweekend (32, rejected as generic slang), plus official ones: Family Weekend, Homecoming Weekend, Senior Week, Build Week, Commencement Weekend, SCS Day, Turn Tartan Day, Celebration of Diversity Weekend, Sleeping Bag Weekend, and the gem Cèilidh Weekend (2011-2015)
- 1.5 Foreign languages you can study: **[DROP]**. The Schedule of Classes has only 9 languages, plus ASL through StuCo: too few.

## 2. Campus and buildings
- 2.1 Building names
  - Buildings without "Hall" in the name: **[DUP: scread2]** (draft built and dropped)
  - Buildings by opening date → **[PROMPT] "Name a CMU building that opened in 2000 or later"** (Sidechat on the Tepper building closure, Highmark, Forbes Beeler and the new Scaife; dates from CMU Campus Design and CMU News; gem: Robotics Innovation Center, opened Feb 2026)
  - Buildings by one architect (Hornbostel): **[DROP]**: too small, and only for insiders
  - Buildings named after people: **[DUP]** ("a person something at CMU is named after")
- 2.2 Residences: room selection, fire alarms, laundry, elevators, mice: **[DUP]** (residence and complaint prompts)
  - Dorms named after people: **[DUP]**
  - Residences with "House" in the name: **[DROP]**: about 15 answers and overlaps the live residence prompt
- 2.3 Dining
  - El Gallo closing, the Exchange, Underground, Schatz, Tepper Taqueria, La Prima, ABP: **[DUP]** (the live dining list is close to complete)
  - Dining spots with a food or drink in the name: **[DUP: scread2]** (draft built and dropped)
  - Dining spots named after a person: **[DROP]**: under 16 answers, and overlaps the namesakes prompt
- 2.4 Places students go: Hunt, Gates, the Fence, the CUC, red picnic tables, the Cut: **[DUP]**

## 3. Student life
- 3.1 Greek life: the DU meme, COB, bid day, PNMs, snap bids, house rankings: **[DUP]** (Greek-life terms, frat/sorority prompts). Bid Day went into the Day/Week prompt.
- 3.2 Student government: the Senate pay scandal and the referendum: **[DUP]** (student government; x9b-eras 2025/2026)
- 3.3 Activities Board
  - Carnival concert vote (Lil Tecca, Chase Atlantic, Olivia Dean, Destroy Lonely, 2hollis) and the act that played (Fetty Wap): **[DUP]** (the live Carnival concert list already has Fetty Wap and Rebecca Black; Lil Tecca was a leak, not confirmed)
  - AB spring speaker (John Green) → **[EXPANSION]** of "Name a famous person who has come to CMU to speak or perform comedy" (unverified)
- 3.4 Events: Dietrich Ball, CIT Ball, Lunar Gala, Battle of the Beats, a TV lookalike contest: **[DROP]** (balls and formals are too few; the others are covered by traditions and events prompts)
- 3.5 Sidechat culture: missed connections, Instagram story spam, Yak Match, Sidechat games: **[DUP]** (x8/x9b Sidechat slang, dating, x9e-scread3 "meet someone to date")
  - Meme and confession Instagram accounts: **[DROP]**: unstable names, and many are run by students
- 3.6 Daily life: walking etiquette, scooters, smells, coughing, weather, packages, Wi-Fi: **[DUP]** (x9e-scread3 wheels, x9b illnesses, x9-city weather)

## 4. Politics, incidents and visitors
- 4.1 The Kirk fence painting, Dems vs. Republicans, the ICE walkout, the Palantir protest, the 3.93% tuition increase: **[DUP]** (protests, the Fence, x9b-eras 2025/2026, x9e-rdread1 Fence causes)
- 4.2 Weather and closures: the January 2026 storm and remote classes, the March 2026 tornado warning, a power outage, northern lights: **[DUP]** (x9b-sidechat snow, x9b-eras 2026)
- 4.3 Famous visitors
  - Trump at the July 2025 Energy and Innovation Summit (McConomy), Kamala Harris's September 2024 address, Sen. Dave McCormick → **[EXPANSION]** (verified on cmu.edu)
  - Sightings with no talk (Alex Karp in Ansys, Ted Cruz in Simmons; a Jensen Huang visit is already live): rejected in the expansion
  - Elon Musk rumor, Netanyahu joke: **[DROP]** (jokes)

## 5. Getting around
- 5.1 Buses 61/67/69/71, 28X, PRT: **[DUP]** (bus-route prompts, x9-city)
- 5.2 Airport → **[PROMPT] "Name something at Pittsburgh International Airport (PIT), past or present"** (`pgh: true`, under the owner rule's airport exception; 26 Sidechat posts mention the airport and 11 the 28X; the new terminal opened Nov 2025; gem: myPITpass). x9c-journey's "fly nonstop from PIT" asks about destinations, not the airport itself, so this is not a duplicate.
- 5.3 Waymo and robotaxis: **[DUP]** (x9e-scread3 wheels)

## 6. Careers
- OAs, quant firms, Palantir, LinkedIn posting, the rejection-email template: **[DUP]** (x9-careers quant, AI lab and job-hunting prompts)

## Leads for other prompts
- "Name a CMU building that opened before 1920": Baker, Porter, Doherty, Hamerschlag, Margaret Morrison, CFA, Hamburg (1915), 4721 Fifth (1918), Henderson House. About 10 answers, so it needs widening (to "before 1950", with Mellon Institute) to reach 16.
- "Name a past name of a CMU event" (Cèilidh Weekend, Parents Weekend, Sweepstakes): could fit an existing former-names expansion.
- A 2026 Carnival concert answer and the AB speaker (John Green) need an official AB or springcarnival.org check before they move past unverified.
- Posner Hall's and Fifth Neville's opening years need a CMU source (both are marked unverified in the opened-2000-or-later prompt).
- Tepper building closure (Oct 2025), El Gallo closing after 29 years and the Senate referendum belong to the x9b-eras 2025/2026 prompts if they are not there already.
