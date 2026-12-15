# x9c-official: official CMU web sources, mined bottom-up (2026-12-14)

Angle: lists a typical undergrad meets on cmu.edu (A-Z index, Student Affairs offices, Housing, Dining,
Libraries, policies, police and safety, transportation, sustainability, IT, the campus tour).
Output: research/db/x9c-official.json (5 new prompts, 0 expansions).

Most of the official surface is already covered by live or x9/x9b prompts (website/system, health/safety
resources, acronym offices, res-life terms, academic calendar, dining, the University Store, fees, ID card, the
Highmark Center, borrowing, orientation). The new prompts are the official lists that were left over:
specific offices' menus (UHS, The HUB, Libraries), the handbook's policy titles, and the sustainability office's
building lists. The web-search budget ran out partway through this pass; the prompts below were sourced from
cmu.edu pages fetched directly.

## Tree

- **Student Affairs offices**
  - University Health Services
    - services (sick visits, sports medicine, nutrition, virtual visits) -> PROMPT "Name something you can get or have done at CMU's UHS" (gem: Earwax removal)
    - tests and vaccines (strep, TB, STI, MMR, Tdap, meningitis, HPV) -> folded into the UHS prompt
    - Wellness to Go vending machine (Narcan, test strips, condoms) -> folded into the UHS prompt
    - immunization requirements for new students -> folded (fewer than 16 on its own)
  - CaPS, Disability Resources, SASC, CSDI, Community Responsibility -> DROPPED: live "health, wellness, safety or student-support resource" and x9b "office known by its acronym"
  - Office of Wellness & Meaning-Making (Paws to Relax, sound baths) -> DROPPED: already answers on the live health prompt
  - Group X fitness class formats (yoga, Zumba, cycling, HIIT, kickboxing) -> DROPPED: generic to any college; the class list is behind a 403 page
- **Enrollment Services (The HUB)**
  - billing, aid, registrar, records, ID cards (past), 25Live -> PROMPT "Name something CMU students go to The HUB for (past or present)" (gem: Reserving a room (25Live))
- **Policies (The Word, 2025-26)**
  - Carnegie Mellon Code, academic integrity, Statement of Assurance
  - 55 Community Policies (alcohol, hazing, weapons, Fence, drones, tents, steam tunnels, keys...) -> PROMPT "Name a policy in The Word, CMU's student handbook" (gem: Steam Tunnels)
  - conduct sanctions (probation, suspension...) -> DROPPED: too small, and the academic-integrity prompt already takes penalties
- **University Libraries**
  - Services & Tools directory (52 items) -> PROMPT "Name a service CMU Libraries offers (besides lending you a book)" (gem: KiltHub)
  - the libraries themselves (Hunt, Sorrells, Mellon, Posner, archives) -> DROPPED: under 16
  - databases (JSTOR, IEEE, NYT...) -> DROPPED: generic to any college; NYT/WSJ kept as one answer in the services prompt
  - Technology lending -> lead for x9b "borrow (not a book)" (it already has these)
- **Sustainability (Campus Green Design)**
  - Green Buildings list (29 LEED certifications) + Green Roofs list (8 named) -> PROMPT "Name a CMU building that is LEED-certified or has a green roof (renovations count)" (gem: Henderson House)
  - programmes (Scotty Goes Green, Green Practices, SEED, Race to Zero Waste, robotic lawn mowers, rain gardens) -> DROPPED: not a closed list a student would know; robotic lawn mowers is a lead for a future "surprising thing at CMU"
- **Admissions campus tour** (22 stops on the self-guided tour)
  - DROPPED: nearly every stop is a building or landmark already on the live building/outdoor-space/public-art prompts
- **University Police**
  - services (bike registration, fingerprinting, RAD / Scotty Strong self-defence, Citizens Police Academy, toy drive) -> DROPPED: single-office trivia, and escort / CMU-Alert / Rave are on the live safety prompt
- **Transportation** (shuttle routes, escort) -> DROPPED: live "way to get around" already holds the shuttles and escort
- **Computing Services / ISO**
  - Wi-Fi networks, software, Duo, Andrew -> DROPPED: live website/system prompt and x9b free-software prompt
  - scams the ISO and OIE warn about (fake job offers, gift cards, "Arrival Number" calls, rental scams) -> DROPPED: generic to any college and almost absent from the corpus (no r/cmu thread uses "job scam")
- **A-Z index oddities** (Children's School, Cyert Center, Osher, Governor's School, CS Academy) -> DROPPED: overlaps x9-lore's Pre-College prompt
- **Official social accounts and campaigns** (Make Possible, CMU125, Giving CMU Day) -> DROPPED: few students could name 2-3
- **Fire alarms in dorms (what sets them off)** -> DROPPED: generic college and thin in the corpus

## Leads for other prompts
- "Name something inside CMU's Highmark Center": Wellness to Go vending machine (UHS fee page).
- "Name something you can borrow (not a book)": music foot pedals, portable DVD drives (Libraries tech lending).
- "Name a CMU building": 4721 Fifth Avenue, 300/407 South Craig, Cloud Lab (official green-buildings list).

## Notes on the five prompts
- UHS: 45 answers, nearly all verified on the Services & Fees page; the pharmacy lockers come only from the Highmark prompt's research.
- The Word: 39 answers taken from the policy titles. "Honor code" is an alias of academic integrity. The gem (Steam Tunnels) has 44 r/cmu mentions as lore, but hardly anyone knows there is a policy with that title.
- The HUB: 26 answers. 1098-T, cross-registration, SAP appeal and veterans benefits are unverified (not on the HUB home page).
- Green buildings: 26 answers from the official lists. RKM Hall is single-source because it is still under construction. Robotics Innovation Center is rejected as LEED pending. The page says 15 buildings have green roofs but names only eight.
- Libraries: 30 answers, all from the Services & Tools directory.
