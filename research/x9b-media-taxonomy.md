# x9b media: taxonomy and notes (round 2, angle "media")

Method: mined `research/data/social/other.jsonl` (The Tartan 2007-2023: 582 pillbox, 438 news, 408 forum,
275 scitech, 266 sports; ~2.9k YouTube titles/descriptions from 13 CMU channels), `instagram.jsonl` (3.7k
captions from ~100 org accounts) and `linkedin.jsonl` (261 posts) bottom-up. I extracted every repeated
capitalised phrase (n >= 2-4 documents), every recurring Tartan headline/column, every "annual ..." phrase
and every pinned location (📍/Where:), then checked each against all ~50k answer strings in `prompts.js` + `research/db`.

**Main finding: the bank is close to saturated for events, venues and traditions.** Almost every recurring event,
venue, series or org tradition in this media already sits inside "Name a CMU tradition", "Something you see at
Spring Carnival", the lecture-hall, CUC-room or Tepper-Quad prompts, the org-type prompts or x9 round 1. Most of what
is left is single-org (a dance team's competitions, a department's lecture series, the Kiltie Band's concerts,
Tepper finance clubs), which the owner cuts. So the new prompts come from the few media *formats* that recur and
that every undergrad meets: the police blotter, the university's own email/alerts, COVID-era coverage, the bill,
and the campus store's feed.

Legend: **[PROMPT]** built in `research/db/x9b-media.json`; [LEAD] answers for an existing prompt;
[DROP] reason given.

## 1. Campus news and communications (The Tartan news, The Piper, official accounts)
- 1.1 Police and safety
  - 1.1.1 Tartan "Crime and Incident" blotter (51 issues 2007-2023, the most-repeated column in the corpus)
    -> **[PROMPT] Name something that has shown up in CMU's police blotter** (37 answers; gem: the stolen cardboard
    cutout of David Tepper, 2016)
  - 1.1.2 Safety services (escort, shuttle, blue lights, CMU Alert) -> [DROP] dup of the live health/safety-resource prompt
  - 1.1.3 Emergency Awareness Day, CMU EMS demos -> [DROP] too small
- 1.2 University-to-student messages
  - 1.2.1 Alerts (CMU Alert, timely warnings, weather closures, phishing)
  - 1.2.2 Academic (registration time, FCEs, mid-semester grades, Dean's List, academic action, waitlist)
  - 1.2.3 Administrative (bill, insurance waiver, immunizations, packages, room selection, surveys, training modules)
  - 1.2.4 Lifecycle (commencement, Andrew account expiry)
    -> [DROP as dup] I built "Name an email, text or alert every CMU student gets from the university" (23 answers), then found
    x9b-sidechat's "Name a kind of email every CMU student gets" and removed mine. [LEAD] answers to add to theirs:
    The Piper; Timely warning (theirs: Crime alert); Room selection; Survey / Voice to Vision; Final grades posted;
    Waitlist update; Health insurance (SHIP) waiver; Immunization requirements; Required training module (DEI / Title IX module);
    Commencement info; Library notice; **Andrew account expiration notice** (official: notices go out 30, 14 and 7 days before the
    student account expires about 90 days after graduation,
    https://www.cmu.edu/computing/services/security/identity-access/account/transition.html). That last one is a strong gem candidate.
- 1.3 Money (Tartan tuition stories every spring: "Tuition set for '07-'08", "CMU increases tuition by 3.2%",
  "Student activities fee determination needs work"; AB captions "Funded by your student activities fee!")
  -> **[PROMPT] Name a fee or charge CMU students pay** (21; gem: First-Year Experience Fee, new for 2026-27)
- 1.4 Student government coverage (Senate minutes, SBP/SBVP candidates, cabinet columns) -> [DROP] live prompt
- 1.5 Presidential messages, strategic campaigns (Make Possible, Inspire Innovation), slogans
  ("My heart is in the work", "It's Happening Here", "Where What If Becomes What's Next")
  -> [DROP] slogan list under 16 verifiable answers; "My heart is in the work" and TartanProud already in the mascot/spirit prompt
- 1.6 Campus closures (2019 cold snap, snow days, COVID) -> [DROP] under 10 answers; folded into the inbox prompt

## 2. Crisis-era coverage
- 2.1 COVID (Tartan 2020-23: 122 docs; Student Affairs YouTube; cmu.edu/coronavirus)
  - 2.1.1 Teaching (Zoom, remote, hybrid, P/NP, remote-only first two weeks)
  - 2.1.2 Health rules (masks, distancing, quarantine, isolation housing, vaccines, Tartan Testing, Daily Self-Assessment,
    A Tartan's Responsibility, dashboard, wellness kits)
  - 2.1.3 Campus life (tents, grab-and-go dining, cancelled spring break, virtual Carnival, Minecraft Carnival, virtual commencement)
    -> **[PROMPT] Name something from CMU's COVID years (2020-2022)** (22; gem: Minecraft Spring Carnival)
- 2.2 Tragedies and national events (Tree of Life, Hurricane Maria relief, DACA, travel ban) -> [DROP] not a list;
  protests already in x9-lore

## 3. Official brand and retail feeds (@carnegiemellonstores, @carnegiemellon, @lifeatcmu)
- 3.1 University Store products (apparel, regalia, tech, art supplies, gifts, collabs)
  -> **[PROMPT] Name something you can buy at The University Store** (24; gem: Scotty ornament)
- 3.2 Giving CMU Day (plush hunt, challenges) -> [DROP] already a tradition answer; too small alone
- 3.3 CMU Miami announcement (Ken Griffin, 2026) -> [DROP] the live campuses prompt covers it; minds territory
- 3.4 School renaming (Griffin School of CS) -> [LEAD] "Name a former name of CMU..." (check it lists "School of Computer Science" as Griffin's former name)

## 4. Student press columns and features (The Tartan)
- 4.1 Recurring columns: Crime and Incident, Campus News in Brief, Calendar, SciTech Briefs, Advice for Awkward People,
  Dollar Movie / Movies in McConomy, How Things Work, Tales from Abroad, Paperhouse, Everything You Need to Know,
  Did You Know?, Statistically Speaking, Bar Buddies, Brunch Buddies, Le Melon, Horoscopes, Maddy's Monthly Meme Madness
  -> [DROP] "Name a Tartan column" is single-org; only the blotter turned into a prompt
- 4.2 Pillbox reviews (Pittsburgh dining, bars, theater, museums, concerts) -> [DROP] dup of the x9-food, PGH venue and museum prompts.
  Bars ("Bar Buddies": Hidden Harbor, Church Brew Works, Bakersfield, Squirrel Hill Cafe) -> [DROP] near zero Sidechat signal; overlaps the Oakland/SqH restaurants prompt
- 4.3 Tales from Abroad (Florence, Tokyo, Buenos Aires, Karachi, Peru, Galapagos) -> [DROP] overlaps x9-academics study-abroad prompt
- 4.4 Movies in McConomy / Dollar Movie -> [DROP] open set (any film); AB Films already a live answer
- 4.5 Sports pages (athlete profiles, UAA rivals, Academic Bowl vs Case Western, IM News) -> [DROP] cut (athletics) or live (IM in x9-rec)
- 4.6 Forum op-ed topics (stress culture, activities fee, Fence speech, Title IX) -> [DROP] not a closed list

## 5. Org-run series, programs and annual happenings (Instagram, YouTube)
- 5.1 Lecture/speaker series (RI Seminar, University Lecture Series, Raj Reddy AI Lecture, Design Lecture Series,
  New Faculty Lightning Talks, Keynote Spotlight, CyLab Partners Conference, Sports Analytics Conference)
  -> [DROP] each is a single department's series; speakers already a live prompt
- 5.2 Competitions (Carnegie Classic ballroom, Pretty Good Race, Mobot, Bhangra in the Burgh, TartanHacks, HacknDesign,
  McGinnis Venture Competition, Tepper case challenges) -> [DROP] mostly already tradition/club answers; the rest single-org
- 5.3 Performances (Philharmonic, Chamber Series, Kiltie Band Mid-Winter Concert, Holiday Concert, Greek Sing, Lunar Gala,
  SPIRIT fashion show, Mayur, ASA Talent Show, AB Comedy Showcase) -> [DROP] in live tradition/performing-group prompts or single-org
- 5.4 Philanthropy (Greek philanthropy spotlights, PAAR, food bank, St. Jude, Relay for Life)
  -> [DROP] "Name a charity CMU students raise money for": weak signal (most beneficiaries in 0-3 posts) and Greek-only in practice
- 5.5 Football hype videos (opponents, Academic Bowl, "Red Dogs" jerseys, Bushnell Bowl) -> [DROP] athletics prompts were cut
- 5.6 Club recruiting posts (GBM, exec board intros, "newcie alert", interest forms) -> [DROP] dup of x9-life "way CMU clubs advertise or recruit"

## 6. Student-run social media (Stories of CMU, missed connections, dank memes, cmufunny, class-year accounts)
- 6.1 Named pages and communities -> [DROP] the live websites/systems prompt already holds Overheard, missed connections, Yik Yak, confessions
- 6.2 Meme topics -> [DROP] the live Sidechat running-jokes prompt
- 6.3 Hometowns, favourite films ("RANK THY MOVIE") -> [DROP] not CMU-specific

## 7. LinkedIn
- Mostly hackathons (TartanHacks, HackDavis, YC events), internships and VC -> [DROP] covered by x9-careers; external
  hackathons are not CMU-specific. (Much of the feed is the account owner's own network; nothing taken from it.)

## Leads for other prompts
- "Name a CMU health, wellness, safety or student-support resource": Scottie Sound Bath (Student Affairs YouTube), Teaching Kitchen, CMU Pantry (Tartan 2023).
- "Name a website or system CMU students use": Daily Self-Assessment (historical), Plaid Cash printing.
- "Name a CMU tradition": SCS Pretty Good Race (46th annual), Carnegie Classic (ballroom), Mini Carnival (Nov), AcaPittsburgh benefit concert. Several are already present.
- "Name something CMU students get for free": $40 print quota per semester; Holiday Open House freebies at The University Store.

## Dropped prompt candidates that were drafted
- Fees prompt nearly dropped: mandatory fees alone are about 10 items; it reaches 21 only with fines and incidental charges, several still `unverified` (late fee, lockout or key fee, damage charge, library fine, enrollment deposit).
- "Name a cause or charity CMU student groups raise money for": dropped (see 5.4).
- "Name a CMU slogan, motto, tagline or campaign": dropped (see 1.5).
