# x3-campus: student-voice and archive pass on 8 live campus prompts (2026-12-05)

Db file: `research/db/x3-campus.json` (ids `x3-campus-*`). Format: tier | status | canonical (aliases) | sources. Official sources were exhausted by the 2026-12-04 audit, so this pass used The Tartan (via its WordPress API, which works without a search call), the 2018/2021/2024 official campus maps, the Wayback Machine, an old admissions tour booklet and College Confidential. Reddit (old.reddit.com) is blocked to automated fetches. The live gems are unchanged (`gem: null`).

Matching was checked by simulating each prompt with all additions and aliases applied (`judge()`): every new form resolves to its own answer and no existing form changes, apart from the intended `3rd floor uc` removal.

## Name a CMU residence hall or apartment

New:
- **tenured** | verified | Doherty Apartments (Doherty Apartment Building, Doherty Apts, DOH) | 2018 official map residential list; https://www.cmu.edu/cdfd/campus-updates/index.html (demolished by Aug 2020); https://the-tartan.org/2025/12/08/the-cmu-buildings-of-yesteryear-part-3/ (2025-12, site is now Forbes Beeler). Within the ten-year rule.

Aliases:
- Stever House + New House (official: originally named New House, renamed 2008; https://www.cmu.edu/cdfd/buildings/stever/index.html).
- Donner Hall + Big Blue ("Affectionately known as Big Blue", https://www.cmu.edu/housing/our-communities/index.html).
- Morewood Gardens + Morewood A/B/C/D Tower, Morewood Gardens C/D Tower.

Concerns settled:
- **Morewood towers.** Morewood Gardens has lettered towers A to D, and E-Tower is the separate attached building. Official pages name the "1st Floor C Tower" (computing lab page) and "Outside D-Tower laundry room" (FMS restrooms page). A 2006 College Confidential post says "morewood A-D tower". The towers are wings of one hall, so they are aliases, not answers. Bare "A Tower" etc. are left out because Mudge House also has A, B and C Towers (official Mudge page). Today "Morewood C Tower" wrongly scores as E-Tower. The exact aliases fix that.
- **Boss/Donner/McGill.** The official names are Boss House, Donner House and McGill House (2021 and 2024 map legends, housing pages). These forms already score as aliases. Making them the canonical names is a manual rename that apply-suggestions cannot do. Recommended.

Rejected: bare tower letters (ambiguous with Mudge); "Morewood Towers" (no source); Solar Decathlon House (a demonstration house, now gone); Donner's "Fish Tank"/"Dungeon" (rooms inside Donner, not halls).

## Name something inside (or attached to) the Gates Hillman Center

New (all official, https://www.cmu.edu/environment/campus-green-design/green-roofs/gates-center.html unless noted):
- **tenured** | verified | Third-floor patio and volleyball court (Gates volleyball court, Sand volleyball court, Volleyball court, Third floor patio, Gates patio...). Off the 3rd floor, on the roof of the garage.
- **tenured** | verified | Sixth-floor patio (6th floor patio, ...). An accessible patio next to the green roof.
- **tenured** | verified | Gates Garage (Gates parking garage, GHC garage, Parking garage). Underground garage; listed on the 2018, 2021 and 2024 map parking legends.
- **tenured** | verified | SCS Building Facilities (GHC 4107, Gates 4107, 4107). https://building.cs.cmu.edu/policy/

Alias: SCS Help Center + Loaner laptops (the help-center page says loaner laptops are picked up there).

Rejected: Robotics Institute (it is in NSH and Smith, per the SCS space page); Planetary Robotics Building/Center (razed in 2006 for Gates, so it was a predecessor, not part of the complex; this settles the audit question); the goats on the hill (Tartan 2026-11, not a space).

## Name something inside Hunt Library

New:
- **tenured** | verified | Course reserves (Reserves, Reserve desk) | https://www.library.cmu.edu/about/news/2024-11/hunt-library (official, 2024-11).

Concerns settled, using the Libraries' "One Day at Hunt Library" article (2024-11):
- Confirmed: Sci Fi Station (2nd floor), Ideation (stairwell sculpture by Chu and Rudolph), the Fridge (4th-floor sculpture), Hunt 308, phone booths (1st and 3rd floors), the 3rd-floor quiet floor and the Hunt Library Gallery "in the Emma Sharp Alcove".
- Bloomberg Terminals: confirmed. The Libraries Bloomberg guide (https://guides.library.cmu.edu/bloomberg) lists "1 Terminal at Hunt Library (first floor)". Alias added: Bloomberg Terminal Workstation.
- Emma Sharp vs Sharpe: both spellings appear on official pages, and both already score. Whether to merge it with the Gallery is the owner's call.
- **CNC router: suggest removal.** It does not appear on the IDeATe Fabrication Lab (A5/A5B), Wood Shop (A30) or equipment-safety pages, which list only laser cutters, 3D printers and woodworking tools. The CNC machines students use are in TechSpark.

Rejected: the Mailroom (staff only); the Architecture Archives (only an exhibit title; the archive's location is unconfirmed); the Digitization Lab (location unconfirmed).

## Name a room or space inside the Cohon University Center

New:
- **tenured** | verified | Center for Student Diversity & Inclusion (CSDI, LL75) | https://www.cmu.edu/student-diversity/student-resources/frequently-asked-questions.html (LL75, across from the University Store); the GSA offices list; the 2024 map (DI, grid G5).
- **tenured** | verified | Student Involvement & Traditions office (Suite 103) | https://www.cmu.edu/stugov/gsa/Resources-for-Graduate-Students/All-Offices.html
- **tenured** | verified | Student organization offices (Student Government conference rooms CUC 306/329, GSA office CUC 304, Tartan office, Thistle office) | https://www.cmu.edu/stugov/senate/conference-room-reservations.html; the GSA offices list; the tour booklet (newspaper and yearbook offices on the UC third floor).
- **tenured** | verified | ATMs (PNC ATMs, PNC, PNC Bank, PNC office) | https://www.cmu.edu/cohon-university-center/stores-and-services/index.html (two PNC ATMs on the first floor); Tartan 2026-02 (vacant former PNC office in the basement).
- **tenured** | single-source | WRCT studio (WRCT, Radio station) | Only the c. 2008 tour booklet puts WRCT in the UC basement. It needs a current source before it ships.

Alias: Rangos Ballroom + Rangos 1, Rangos 2, Rangos 3 (the official rooms page says it divides into Rangos 1, 2 and 3).

Rejected: the Credit Union (room still unconfirmed); student org mailboxes (already covered); the IMO practice room (only proposed).

## Name an outdoor space on CMU's Pittsburgh campus

New:
- **grad** | verified | Intramural Soccer Field (Intramural field, IM field, Soccer field) | the 2018 and 2021 maps ("Intramural Soccer Field") and the 2024 map ("Soccer Field"); Tartan 2025-12 ("where the soccer field is today").
- **tenured** | verified | West Quad | the 2021 and 2024 official maps.
- **tenured** | verified | Mudge pond (Mudge koi pond, Koi pond, Fish pond) | https://the-tartan.org/2024/03/18/in-defense-of-donner/ ("If I lived in Mudge, I would have a fish pond") and https://the-tartan.org/2026/03/16/horoscopes-march-16-22/ (the koi in the Mudge pond).

Concern settled: the **tennis courts and Donner Ditch are different places**. The six courts are at Tech and Frew Streets next to Gesling Stadium (athletics listing via a search snippet; every map labels "Tennis Courts" there). Donner Ditch is the sunken green beside Donner with basketball courts (Tartan 2024-09: "the courts in the Donner Ditch"). Both stay.

Proposed alias (skipped by apply-suggestions because Donner Ditch is the gem, so it needs a human): Donner Ditch + Donner basketball courts, Ditch basketball courts.

Rejected: Margaret Morrison Plaza (on the 2018 map only, as part of a housing-complex name); Tech Field and Tech Bowl (demolished); Midway (temporary); the Wean-Doherty patio (from a satire piece).

## Name a piece of public art or a monument on CMU's Pittsburgh campus

New:
- **tenured** | verified | Hamerschlag bas-relief (Hamerschlag's nose, Hamerschlag relief, Hamerschlag plaque, Baker Hall bas-relief) | https://www.cmu.edu/enrollment/admission/walkingtours/tour_4.html (admissions walking tour, read as a search snippet because the page now redirects): "a bas-relief sculpture of Carnegie Mellon's first president, Arthur A. Hamerschlag ... students have rubbed his nose before exams for good luck"; the same text is in the tour booklet copy at andrew.cmu.edu/user/nsbe. It is not in the eMuseum catalogue, and it is distinct from Lepper's 1951 "Reliefs". It could be gem material if the live gem is ever revisited.

The official catalogue is exhausted. A Tartan and CMU-news sweep found no new 2025-26 works. The Wall of Distinction (a May 2025 donor wall) was rejected: its page returns 404, its location is unconfirmed, and it is not art.

## Name a place to study at CMU

New:
- **grad** | verified | Maggie Murph Cafe (De Fer, De Fer Hunt, Hunt cafe) | https://the-tartan.org/2026/02/02/de-fer-reopens-hunt-location/ (2026-02: reopened at four times the size; students study there); the Hunt visit page lists it. It is a separate answer from Hunt Library, matching the La Prima precedent.

Aliases: Tartan Collaborative Commons + 3rd floor UC, Third floor UC; Cathedral of Learning + Cathy (Pittsburgh Magazine on the Pitt nickname).

Re-tier: **remove `3rd floor uc`** (tenured). It duplicates Tartan Collaborative Commons, which the Senate page places on the CUC 3rd floor. The alias above keeps the form scoring.

Rejected: everything in Tartan's "Most obscure study spots" (2023-12, satire); the off-campus cafes from a content-farm list.

## Name a building on CMU's campus

New:
- **tenured** | verified | East Campus Garage (ECG) | the 2018, 2021 and 2024 maps; the GSA offices list (Parking & Transportation is in the East Campus Garage).
- **tenured** | verified | 4551 Filmore (UPD) | 2024 map ("4551 Filmore (Police)").

Aliases (former names and nicknames students and alumni use):
- Stever House + New House (CDFD).
- Hamerschlag Hall + Machinery Hall; Doherty Hall + Engineering Hall; Wean Hall + Science Hall; Baker Hall + Administration Hall (library.cmu.edu/history, CEE Porter Hall history, Tartan "buildings of yesteryear part 3" 2025-12).
- Hamburg Hall + Bureau of Mines (CDFD building list, Wikipedia).
- Hall of the Arts + GSIA, GSIA Building (the 2018 map labels the building "GSIA"; CDFD: "Hall of the Arts building (formerly GSIA)").
- Warner Hall + Flashcube (admissions map, Wayback 2025-03: "as our students refer to it, 'the flashcube'").
- Scaife Hall + Potato Chip (Piper 2020-10: "Known by many as the potato chip for its curved auditorium roof"; the tour booklet).
- Skibo Gymnasium + Old Gym (tour booklet: "better known as the 'old gym'").
- Cohon University Center + Cohon (bare "Cohon" scored 0 here, though the study prompt accepts it).
- Smith Hall + Elliott Dunlap Smith Hall (SCS space page).
- Morewood Gardens + Morewood A/B/C/D Tower.

Rejected: Industries Hall (it was Porter and Baker together, so it is ambiguous); Solar Decathlon House (gone after 2018); Osher, the Frame Gallery and the Children's School (programs, not standalone buildings); the Planetary Robotics Building (razed).

## Sources that worked or were blocked

- Worked: The Tartan WordPress REST API (`the-tartan.org/wp-json/wp/v2/posts?search=` and `?slug=`), which gives free full-text search of the current Tartan; the official map PDFs; CMU pages fetched with curl; Wayback (`web.archive.org/web/<ts>/...`); the College Confidential thread.
- Blocked: old.reddit.com (login wall); carnegiemellon.prestosports.com (403); cmu.edu/enrollment/admission/map pages (they now redirect, so Wayback was used instead).
- WebSearch calls used: 17 of 25.
