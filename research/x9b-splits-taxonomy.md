# x9b "splits": carving the biggest live grab-bag prompts into sub-games

Angle: read the answer lists of the 12 largest live prompts, cluster them (plus corpus evidence from
Sidechat, r/cmu, Instagram and The Tartan archive), and keep clusters that make a *different*, fun game
that any undergrad can still score 2-3 on. Output: `research/db/x9b-splits.json` (12 new prompts, no expansions).
Counts in the db are regex text counts over the local corpus (since 2020 for r/cmu); "verified" answers with
fewer than 2 hits and no official page were downgraded to `single-source` automatically.

Legend: **[PROMPT]** built · [LEAD] belongs to another prompt · [DROP] reason given.

## 1. Something CMU students complain about (751 answers)
- Living
  - **[PROMPT] Dorm gripes**: AC, fire alarms, roommates, communal bathrooms, laundry, mice, roaches, small rooms, Wi-Fi, radiators, thin walls, mold, mailroom, lofted beds, room selection, rice-cooker ban. Gem: the dryer lint-filter war (Sidechat).
  - Off-campus (landlords, leases, 12-month leases) [DROP] covered by live off-campus housing prompt and x9b-reddit apartment ads.
- Things that break
  - **[PROMPT] Always broken / down / out of order**: elevators, Wi-Fi, printers, laundry machines, Canvas, Autolab, Grubhub, vending machines, card readers, Duo, SIO, ghost buses, power outages. Gem: the Stack'd pink lemonade machine.
- Dining
  - **[PROMPT] Dining gripes**: prices, portions, blocks, flex, meal-plan requirement, lines, Grubhub waits, hours, food poisoning, Schatz costing two blocks, closures, ABP mouse. Gem: Pepsi instead of Coke.
- Other people
  - **[PROMPT] Pet peeves about other students**: coughing, talking on the quiet floor, hygiene, slow walkers, chewing, smelly food, PDA, elevator-one-floor (gem), seat hogging, group-project freeloaders, scooters.
- Places
  - **[PROMPT] Hunt Library gripes**: no seats, quiet-floor noise, hours, cold, depressing, Hunt 1 bathrooms, table hogging, De Fer, construction. Gem: low sinks (single-source, see "unsure").
  - Gates/Wean/Tepper gripes [DROP] too few distinct answers each.
- Academics (courses, grade deflation, gen eds, registration) [DROP] subject-course lists are cut; registration covered by live calendar prompt.
- Administration, money, politics (tuition, president's salary, Palantir recruiting) [DROP] too dated and not closed.
- Weather / Pittsburgh [DROP] x9-city has it.
- Buses and shuttles (late 61s, 67/69 cuts, ghost buses, full buses) [LEAD] candidate PGH prompt; ~16 answers, thin evidence.

## 2. CMU slang or insider vocabulary (480)
- Places
  - **[PROMPT] Place nicknames**: Maggie Mo, ABP, E-Tower, Schlag, Prima, Gallo, Rev, Tepper Taq, Gardens, the Sky, Rez, ResFi, Clyde, the UG, Wesnik, Donner Dungeon/Ditch/Fishbowl, Club Hunt, Black Chairs, Geagle. Gem: Schitz (Schatz).
  - Floor names (Hunt 3, Hunt 4, Wean 5, Gates 4) [DROP] about 12 answers with evidence; too thin.
- Word play
  - **[PROMPT] Puns and mash-ups**: Touse, Bouse, Darty, Halloweekend, Architorture, Scotch'n'Soda, Mobot, TartanHacks, Phi2k, Soundbytes, C# Singers, Treblemakers, Infinite Descent, PPP, SIGBOVIK, Tepperoni. Gem: The Natrat.
- People
  - Student labels (SCS kid, Tepper kid, Dramat, Archie, Pitt kid, quant larper, Tepperoni) [DROP] built (23 answers) but near-duplicate of x9b-sidechat "Name a group CMU students love to roast on Sidechat", written in parallel.
- Sayings and mottos (My heart is in the work, "the odds are good but the goods are odd", "sex kills, come to CMU and live forever", Bob is a whale, Sleep is for mortals) [DROP] only about 12 with evidence. [LEAD] old graffiti slogans could become a lore item.
- Greek-life words (Touse, PNM, Bid Day, COB) [DROP] x9-life Greek prompt.
- Stress words (cooked, locked in, crashout, week 11) [DROP] general internet slang; x9b-sidechat covers it.
- Beep-boop (old Morewood crosswalk signal) [LEAD] slang/lore gem; also fits the x9b-sidechat sounds prompt.

## 3. CMU acronym or abbreviation (520)
- Offices and services
  - **[PROMPT] Office acronyms**: CaPS, UHS, CMUPD, CPDC, OIE, SLICE→SIT, OCSI→OCR, FSL, ODR, SASC, CSDI, URO, GCC, ICC, FMCS, EHS, CMU EMS, SDC, ISO, SHIP, PTS. Gem: OURSD. Renames checked live: /student-affairs/slice redirects to SIT, /ocsi to OCR.
- Colleges, departments and programs (SCS, CIT, MLD, LTI, HCII) [DROP] duplicate of the live department prompt.
- Buildings (GHC, WEH, DH) [DROP] live building-code prompt.
- Master's programs (MISM, MSCF...) [DROP] cut as single-group.
- Course or grading terms (QPA, FCE, OH, P/F, W, R) [DROP] live calendar prompt; x9-academics syllabus prompt.
- Greek chapters (AEPi, DU, DG, KKG) [DROP] live fraternity prompt.
- Acronyms that spell words (CaPS, SLICE, SHIP, CERT, DICE, PATH) [DROP] most players would score 0-1.
- Two-letter abbreviations (CA, TA, RA, OH, MM) [DROP] gimmick, not fun on its own.

## 4. CMU tradition (378)
- Competitions
  - **[PROMPT] Contests, races and competitions**: Buggy, Booth, Mobot, Greek Sing, TartanHacks, HackCMU, IMs, Carnegie Cup, House Wars, Chili Cook-Off, McGinnis, Battle of the Beats, Putnam, picoCTF, Assassin, ICCA, Quiz Bowl. Gem: Donut Dash.
- Shows
  - **[PROMPT] Annual student-run shows**: Lunar Gala, Greek Sing, Dancers' Symposium, Scotch'n'Soda Carnival musical, Diwali, Carnival concert, SPIRIT Fashion Show, Bhangra in the Burgh, Garba, Lunar New Year gala, Night Market, Playground, CMIFF. Gem: No Instruments Aloud.
- Food traditions (Almost Midnight Breakfast, Soup Crawl, Schatzgiving) [DROP] too few, and the free-food corpus signal is noisy.
- Seasonal events (Halloweekend, first snow, finals) [DROP] x9b-eras fall/spring/seasonal prompts.
- Dead traditions (canoe tilting, plank jousting, Campus Queen) [DROP] the "died out" prompt was cut.

## 5. Student organization (566)
- Already split by the live prompts (cultural, religious, hobby, business, service, debate, music, dance, tech, Greek, publications). The only new cut was annual shows (above).
- Clubs with pun names [folded into puns prompt].

## 6. Website or system (345)
- Course tools
  - **[PROMPT] Course websites and apps**: Canvas, Gradescope, Piazza, Autolab, Ed, Panopto, Zoom, OH Queue, CS Academy, Diderot, Overleaf, Colab, Top Hat, Perusall, WebAssign, Honorlock, GitHub Classroom, Blackboard. Gem: Open Learning Initiative.
- Student-built apps (CMU Courses, CMU Eats, CMU Maps, CMUGPT, CMUsed, CourseScope, CMUnits, cmucoursereviews) [DROP] about 10 confirmed. Aphrodite Project was rejected: Waterloo-made. Krillion and Murmur origins unknown.
- Wi-Fi and accounts (CMU-SECURE, eduroam, AFS, Duo, WebISO) [DROP] about 12.
- Social apps [DROP] x9-life app prompt.

## 7. Running joke, gripe or hot topic on CMU Sidechat (530)
- Gripes [folded into the complaint splits above: pink lemonade, Pepsi, La Prima lids, lint filter, elevator one floor].
- Post types, games, slang, stolen things, smells, sounds, roast targets [DROP] all covered by x9b-sidechat.
- Celebrities and donors (Jensen Huang, Ken Griffin's gift, Farnam) [DROP] not closed; risks dating fast.

## 8. Housing or res-life term (246)
- Room selection process, room types, landlords [DROP] near-duplicates of the live housing prompt, or too small (room types about 14).
- Complaints [moved to dorm gripes].

## 9. Academic calendar, registration or grading (266)
- Breaks and days off (about 14), deadlines and forms (about 16) [DROP] too close to the live prompt or too small. Letter grades (about 12) [DROP] too small.

## 10. Something CMU students get for free (166)
- Software and subscriptions
  - **[PROMPT] Free subscriptions and software**: Microsoft Office, NYT, Zoom, Google Workspace, WSJ, Headspace, MATLAB, TimelyCare, LinkedIn Learning, FT, HBO Max (Xfinity On Campus), Mathematica, Gemini, SolidWorks. Gem: Kanopy (CMU Libraries pages).
- Museums and attractions [DROP] about 10, overlaps x9-life ID card.
- Free food [DROP] corpus can't separate free from paid food; x9-life swag covers items.

## 11. Dining spot (148)
- Coffee on campus [DROP] needs location facts I could not verify quickly; mostly a subset of the live list.
- Closed spots [DROP] the "things that went away" style was cut; x9b-eras covers closures.
- Nicknames [folded into place nicknames].

## 12. Research center, lab or institute (222)
- [DROP] All sub-splits are single-group (robotics labs, HCI labs) or in the `minds` agent's area.

## Leads for other prompts
- Inbox emails: built (22 answers) then dropped as a duplicate of x9b-sidechat "Name a kind of email every CMU student gets". Answers that list lacks: Giving Day emails, senior portrait emails, Handshake/CPDC blasts, food-drive emails, library notices, commencement emails, and The Piper (cmu.edu/piper) as a gem.
- "Wean 2 hamburger vending machine" (r/cmu 4 posts): gem for "something inside Wean Hall".
- "Geagle" (Giant Eagle): an r/cmu comment says only CMU students shorten it; slang expansion.
- "Sex kills. Come to CMU and live forever" T-shirt (r/cmu): lore or merch item.
- NYT Cooking and Games are not included in the Libraries' NYT access (Senate/GSA separately offered NYT Games).

## Unsure / flagged
- Hunt gripes is the thinnest list (18 answers, many single-source) and its gem (low sinks) has one Sidechat post plus the live complaints entry "Low sinks in Hunt".
- Course tools: Blackboard (retired around 2020) and the publisher sites are kept as past/present.
- Free subscriptions: Adobe CC, antivirus and Grammarly are `unverified`. Students complain Adobe is *not* free for everyone.
- Place nicknames: "Murder Hallway" (one Sidechat post citing a campus map) and "Morbid Gardens" (one alum) are single-source.
- Contests: "Celebrity lookalike contest", "Mr. Fraternity" and "Highland Games" are single-source.
