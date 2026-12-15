# x9e-scread2: close read of CMU Sidechat, 2026-03-21 to 2026-09-24

Slice: 5,650 posts (the middle third of the corpus), read in date order in nine chunks. Each theme below is mapped to the live or x9 prompt that already covers it. The slice turned out to be **saturated**: almost every named thing in it is already an answer on a live prompt. New prompts came only from constraint and intersection slices of the dining and building pools. Privacy: no student names, handles or campus-"character" nicknames, and no quotes.

Legend: **NEW** = drafted in `research/db/x9e-scread2.json`; covered = an existing prompt already has it; dropped = rejected, with the reason.

## 1. Campus places
- 1.1 Buildings
  - 1.1.1 Building names in general: covered (live "Name a building on CMU's campus")
  - 1.1.2 Buildings that aren't a "Hall": **NEW** `x9e-scread2-not-a-hall` (the brief's own example; 34 answers, gem Alumni House)
  - 1.1.3 Buildings with food inside: dropped, duplicate of x9e-scread3 "building with a dining spot inside" and x9e-splits2 "building where you can buy food or coffee" (both written in parallel; found on the re-check before writing)
  - 1.1.4 Wean ninth floor, elevators, bathrooms, fire alarms: covered (x9-places "inside Wean Hall", live complaints)
  - 1.1.5 Mall trees cut, sprinklers, lawn manure, construction: covered (live complaints; x9b-eras "new since 2020")
- 1.2 Residence halls: covered (live "residence hall or apartment"); housing-lottery complaints are single-group
- 1.3 Gym equipment petitions, Highmark Center: covered (live building prompt; x9d-actions)

## 2. Dining
- 2.1 Dining spots in general: covered (live "Name a CMU dining spot")
- 2.2 By building
  - 2.2.1 Resnik House: **NEW** `x9e-scread2-resnik-dining` (26 answers, gem Take Comfort)
  - 2.2.2 Cohon Center: dropped, duplicate of x9e-splits2 "dining spot inside the Cohon University Center"
  - 2.2.3 Tepper Building: dropped, too close to live "Name something inside the Tepper Quad" (Rohr Commons counters are already its answers), and only 16 answers
- 2.3 Names with a food or drink word: **NEW** `x9e-scread2-dining-food-name` (27 answers, gem Baroque Toast). Not a duplicate of x9d-clubnames, which covers clubs.
- 2.4 2026 churn (El Gallo closing and Yella's taking its place; Tepper Taqueria, Crisp and Crust and Ciao Bella closing; a new Peruvian counter): covered (live dining prompt; x9b-eras "closed in the last ten years")
- 2.5 Blocks, DineX, Schatz two-block swipes, market prices, Grubhub outages: covered (live complaints; x9 dining-plan items)
- 2.6 Menu items (ABP cookies, Rev Noodle bowls): covered (live "something you can order")
- 2.7 Food trucks, Kona Ice at Carnival: covered (live food-truck prompt)

## 3. Academics
- 3.1 Course numbers (112, 122, 150, 210, 213, 251, 451): covered (live course prompts); dropped as list prompts (single-group by major)
- 3.2 Professors named in complaints and praise: covered. Every professor named in the slice is already a live answer.
- 3.3 FCEs, waitlists, grade cutoffs, attendance check-ins, the Canvas hack: covered (live complaints; x9-academics)
- 3.4 Course-title slices from `soc-courses.json`: dropped (players would need to know the catalog)

## 4. Greek life
- 4.1 Weekly house rankings, rush terms (PNM, bid day, pref, COB): covered (live Greek-term and fraternity prompts)
- 4.2 Greek Sing 2026 shows, Battle of the Bands, philanthropy events: dropped (single-group; Greek Sing shows cut earlier)
- 4.3 Chapter suspensions and lost houses in 2026: dropped (news, single-group, sensitive)

## 5. Events and rituals
- 5.1 Spring Carnival 2026 (concert acts, booth, buggy, petting zoo, parties): covered (live carnival, concert and booth prompts)
- 5.2 Painting the Fence, the 2026 Fence politics saga: covered (live Fence prompts)
- 5.3 Commencement 2026 speaker: covered (live speakers)
- 5.4 Finals rituals (midnight breakfast, screaming, Hunt all-nighters): covered (live finals prompts)

## 6. Sidechat culture
- 6.1 Recurring memes and joke formats, lint-filter debate, "what's your hot take": covered (live Sidechat-joke prompt; x9b-sidechat)
- 6.2 Campus "characters" with nicknames: dropped (privacy: private people)
- 6.3 Lost-and-found posts (ID cards, AirPods, Fila jacket, watch): covered (live lost items)
- 6.4 Animals (koi, bats, cicadas, lanternflies, deer, hawks, groundhogs, a horse): covered (live animals)

## 7. Life around campus
- 7.1 Buses, weather, the airport: covered (x9-city; Pittsburgh basics only, per the owner rule)
- 7.2 Waymo and other robotaxis: covered
- 7.3 Internships, recruiting and summer plans: covered (x9-careers); company lists dropped as single-group
- 7.4 Health, CaPS and UHS complaints: covered (live complaints)
- 7.5 Pittsburgh restaurants and neighborhoods: dropped (owner rule: no Pittsburgh-specific prompts)

## Expansions
None. Named things from the slice were checked against live answer pools for buildings, residence halls, dining spots, lecture halls, orders, complaints, professors, Sidechat jokes, carnival concerts, animals, lost items, food trucks, speakers, free things, dance and finals. Already present: Sleator, Anderson, Kosbie, Shalizi, Parno, Golman, Flaherty, Pisztora, Kesden, Sutner, Krueger, Oppenheimer and others, plus Fetty Wap, Rebecca Black, Kona Ice, Auntie Anne's, Jensen Huang, John Green, the koi, bats, lanternflies, sprinklers, Waymo and the petting zoo. Not present: Hank Green, mulch and a thermos (each too thin to add), and a private nickname (excluded).

## Leads for other prompts
- Hank Green as a campus speaker or visitor (mentioned once, unverified): a lead for the live speakers prompt.
- Manna: students ask where it went (spring 2026) and mention its staff (Dec 2026). Its building is not confirmed; it's kept as unverified on the Resnik prompt.
- TCS Hall free coffee (student mentions): possible answer for x9e-splits2 "place to get coffee".
- SEIber Café (SEI, ID required; 2016 directory) and Market C at Stephanie's (Mellon Institute, 4th floor): rare answers for x9e-scread3 and x9e-splits2.
- Old dining directories: https://www.cmu.edu/piper/news/archives/2016/october/dining-directory.html and https://www.cmu.edu/piper/news/archives/2018/august/dining-news.html list many gone spots, such as the 2018 Pure stations in Tepper (Carvery, The Met, Trattoria, Sprout, RAW). Useful for "Name something inside the Tepper Quad" and x9b-eras.
- Live dining feed: https://dining.apis.scottylabs.org/v2/locations (cmu.edu dining pages redirect to a host that refuses connections).
