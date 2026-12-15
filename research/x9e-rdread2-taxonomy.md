# x9e-rdread2: close read of r/cmu, Oct 2023 to Dec 2026

Wave e, angle `rdread2`. Source: every post in `research/data/reddit/cmu/posts.jsonl` with `created_utc` from
2023-10-26 onward (9,075 posts). 871 admissions "chances/decision/apply" titles and 46 spam posts were
filtered out. The remaining 8,158 titles and selftexts were read in order in eight chunks of about 1,020
posts, and comments were pulled for the threads that list things. Another agent (`rdread1`) read the
earlier half.

**Result: 5 new prompts** in `research/db/x9e-rdread2.json`. The slice is close to mined out. Nearly
every recurring theme already has a live, x9 or x9b-d prompt. Four more prompts were fully built, then
dropped because parallel wave-e agents had already written the same question (see "Collisions" below).

## Tree (group > subgroup > sub-subgroup; approximate post counts in this slice)

- **Admissions and deciding (~1,000, mostly filtered)**
  - CMU vs. another school (~250): DUP, x9-lore "CMU vs ___"
  - Rescind fear, ED, deferral, waitlist: DUP, x9-lore applying terms
  - Financial aid: appeals, CSS Profile, SAP, Pell, Tartan Summer Grant: DUP, x9c-salvage
  - Turn Tartan Day sessions (1s62u98): dropped, too small and close to the live orientation prompt
- **Master's programs (~600)**: MISM, MCDS, MSAII, MRSD, MSCV, MIIPS, MEIM, MSCF, ETC and more. CUT by the owner ("master's program": single-group)
  - Degree abbreviations (BHA, BSA, BCSA, BXA, BArch; Doctor of Arts as a historic gem): dropped, mostly master's degrees, so it would read like the cut prompt
  - Grad life (quals, RA-ship, stipend, practicum): single-group
- **Incoming first-years (~250)**
  - Pre-arrival to-dos: Andrew ID, deposit, housing form, placement tests, Discrete Math Primer, immunizations, SHIP waiver, Grand Challenge ranking: DUP, the live orientation prompt already holds them
  - Placement and outside credit (AP, IB, A-levels, CCAC, Pitt guest, waiver exams): DUP, the live orientation prompt and x9b-reddit AP exams
  - Laptops, iPads, note-taking: DUP, x9c-stuff
  - First-year schedules ("rate my schedule"): DUP, x9-lore kinds of r/cmu posts
- **Courses (~1,300)**
  - How hard is X, which professor: DUP, live courses and professors prompts plus x9e-splits2 first-year-course professors
  - Easy A, gen eds, minis: DUP, x9b-reddit
  - Title shapes: "Introduction to", "Writing", "Systems", "AI": COLLISION, x9e-catalog2 built them (my lists are below as leads)
  - PE classes, language courses: CUT (69-xxx) / too small (9 languages taught at CMU)
  - Music lessons for non-majors (1jzmopv, 1uofbq1, 1af52g1): **PROMPT** `music-lessons`
- **Registration and records (~300)**
  - SIO: waitlist, time slot, mid-semester grades, holds, verification: **PROMPT** `sio`
  - Grade letters (R, P/N, W, AU, I, X, L/M): DUP, the live academic-calendar prompt
  - Academic status (probation, suspension, AIV, voucher): DUP, the live academic-calendar prompt and x9-academics integrity
  - Student-conduct outcomes (Status Warning, No Contact Order, Revocation of a conferred degree): dropped, overlaps x9-academics integrity and x9c-official The Word
- **People students deal with (~150)**
  - Professional staff (advisor, housefellow, CaPS, HUB liaison, ombudsperson, pipe band director): **PROMPT** `staff-roles`
  - Student-staff jobs (RA, CA, OC, desk attendant): DUP, x9-careers on-campus jobs
  - Teaching staff: DUP, x9-academics
- **Housing (~900)**
  - Sublets, landlords, apartment buildings: DUP, live off-campus prompt and x9b-reddit ad selling points
  - Housing-search channels (FB groups, WhatsApp, Zillow, roomiefindr): dropped, small and close to x9-life apps
  - Dorm rankings, AC/no-AC (Mudge koi pond): DUP, x9-places and x9b-splits; a "dorm without AC" list has fewer than 16 answers
  - Pests (ants, mice, roaches, lanternflies): DUP, the live animals prompt already has them all
- **Campus facilities (~400)**
  - Study, nap and overnight spots: DUP, live study and x9-places nap
  - Cry spots (1fpdyei, 19eqxh5): **PROMPT** `cry-spots`
  - Phone-call booths and soundproof pods (1mnl6hy, 1nckbht): dropped, only about 6 buildings; folded into cry spots as "Gates pods"
  - Wi-Fi: PS5, Switch, Xbox, Hatch, HomePod on CMU-DEVICE: **PROMPT** `cmu-device`
  - Vending machines, printers: DUP, x9c-salvage and x9-places
  - Gyms and equipment: DUP, x9-rec and x9e-scread3
  - Buildings with food inside: COLLISION, x9e-scread3 and x9e-splits2
  - Pianos you can play (CFA mezzanine, Morewood, Mudge, Fifth Ave Commons): too small (about 6)
- **Dining (~250)**: spots, menus, Schatz, boba, protein: DUP, live and x9-food
- **Transport and parking (~150)**: DUP, live and x9-city / x9b-reddit
- **Money and errands (~120)**: banks, phone plans, SSN, PA license, tax forms: dropped, mostly not about CMU and overlaps x9-careers visa terms
- **Social life (~350)**: making friends, dating, parties, Greek life, pickup sports: DUP, x9-life, x9e-scread3 dating, x9-rec
  - "What do you love about CMU" (1bw7r7p, 1k2mia4, 1btgkwf, 1lq3j9c): COLLISION, x9e-rdread1
- **News and politics (~250)**: the Fence MAGA saga, Trump energy summit, Griffin gift and CMU Miami, visa revocations, NIH cuts, staff layoffs: DUP, year prompts (x9c-archive, x9b-eras, x9e-rdread1) and Fence causes
- **Lore (~60)**: SoArch Tattler series, Wean graffiti ("Sleep is for mortals", "Bob is a whale", "Eno is God"), CCon and clusters, steam tunnels, Room 100: slogans are already in the live slang prompt; old computing terms are alumni-only; steam tunnels are in x9-places hidden spots
- **Spam and scams (~120)**: test banks, homework help, WhatsApp tutoring, fake AIV-portal phishing, Facebook sublet scams, "easy $60" referrals: dropped, fewer than 16 distinct, checkable scam types in the data

## Collisions: built, then dropped (leads for the wave-e owners)

These were built to full lists. Before writing I re-checked, and other wave-e agents had them. The lists
live in the build spec in my scratchpad (`rd2/prompts-spec.js`), and the extra answers and gems are offered
here:

- **"Name something CMU students say they love about CMU"** (x9e-rdread1). Extra answers from 1btgkwf, 1bw7r7p, 1lq3j9c, 1ss6p1w and 1mpc65s: interdisciplinary freedom/BXA, collaborative culture, free bus pass, free museum entry, TechSpark, Division III sports, approachable advisors, free School of Drama shows, Pitt next door, getting the classes you want, nerd culture, the deer (1lvrfq3). Gem idea: ScottyCon (1bw7r7p lists it as reason #4).
- **"Name a CMU course whose title starts with 'Introduction to'"** (x9e-catalog2). 58 answers from soc-courses; gem idea: 53-626 Introduction to Dark Ride Design. Also 18-059 Amateur Radio, 69-154 Springboard Diving, 62-250 Beadmaking, 54-011 Alexander Technique.
- **"Name a CMU course with 'Writing' in its title"** (x9e-catalog2). Gem idea: 82-130/53-181 Story + Game Lab: Oracle Bones & China's Earliest Writing. Also 18-645 How to Write Fast Code and 54-185 Writing Stand-Up Comedy.
- **"Name a CMU building with a place inside to buy food"** (x9e-scread3, x9e-splits2). The official Dining location list (apps.studentaffairs.cmu.edu/dining/conceptinfo/) gives 16 current buildings. Gem idea: Mellon Institute (Market C at Stephanie's, 4th floor, Room 401). Also Scott Hall (Wild Blue Sushi), Hamburg Hall (Heinz Cafe), Newell-Simon (Hunan Express), Forbes-Beeler (Scotty's Market), Highmark Center (Shake Smart).

## Other leads for existing prompts

- Live "Name something CMU students get for free" or x9-life: ushering School of Drama shows (paid, free shows), free bagpipe lessons (1btgkwf).
- x9-places hidden spots: the Doherty 1302 tape body outline (1csjf4p).
- x9b-sidechat sounds: Wean "Minecraft cave noises".
- Live "website or system": CMUGPT (ScottyLabs, 1vp9snq), GetOnline (device registration).
- Live slang: "CCon" (Cluster Consultant) and "cluster" for computer lab, both historic (1tvrcco).

## Prompts (5)

| id | answers | gem | notes |
|---|---|---|---|
| x9e-rdread2-staff-roles | 23 | Pipe band director | Professional staff only. Student jobs are left to x9-careers. |
| x9e-rdread2-sio | 25 | NameCoach | Mostly verified from the HUB's SIO page. Academic audit and address update are unverified. |
| x9e-rdread2-cry-spots | 23 | Westinghouse Memorial | Tone-sensitive. Architect's Leap is excluded on purpose (suicide history). Most answers are single-source from two threads. |
| x9e-rdread2-cmu-device | 21 | Hatch alarm clock | Device categories come from the official CMU-DEVICE page. Wii, Quest, Kindle, robot vacuum and Sonos are unverified. |
| x9e-rdread2-music-lessons | 18 | Euphonium | A closed official list (Music Extension Division). Bagpipes is the tryhard. |
