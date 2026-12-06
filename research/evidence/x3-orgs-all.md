# x3 orgs batch (2026-12-05)

DB file: `research/db/x3-orgs.json`. Old Tartan = `https://thetartan.club.cc.cmu.edu` (2004–2023 archive, reachable with an
insecure-cert fetch). Its search is Google CSE (unusable), so I crawled the issue index pages and the per-issue
news/pillbox/sports section pages (about 7,900 article titles) and read the relevant articles. The new Tartan
(the-tartan.org) exposes a WordPress REST API (`/wp-json/wp/v2/posts?per_page=100&page=N`). I dumped all 1,975 posts
(2023–2026) and grepped them locally. Reddit was not tried. Instagram returned nothing via `site:` searches.

Evidence rule used: a Tartan news or feature article written about the subject counts as a named news article,
so it verifies that a named group or vendor existed. A passing mention or an editorial counts as single-source.

## Dance: Name a CMU student dance group (past or present)
- En Pointe | tenured | verified | DS site enpointe.html (2024) + Tartan 2025-12-08 editor bio "En Pointe (ballet)". This upgrades x2's single-source.
- Rejected: Ballroom Demo Team (part of the Ballroom club), PittStop Lindy Hop (city group), Dance Marathon (an event), Haute Glue (a fashion show).
- Still single-source: Barkada, Lindy Hop Club. The Tartan dump has no hits for either.
- The set looks complete. Every Dance-focused TartanConnect group is already listed.

## Media: Name a CMU student-run publication or media outlet
- CMU Booked (podcast) | tenured | verified | the-tartan.org 2025-04-20 feature.
- Breakdown Music Press | tenured | single-source | old Tartan 2012-10-01. Founded by CMU students, but the article says it ran independently of CMU.
- Alias: The Weekly Slant + "The Slant" / "Slant" (old Tartan 2009-02-02 editorial).
- Rejected: YesPGH newsletter, Pittsburgh Interdisciplinary Mathematics Review (status unclear), Haute Glue (a show), Belt / PRoB (faculty-edited).
- Concerns: Dossier and Re:Verb are still unconfirmed. Haute Glue is settled: it is not a publication.

## Performing: Name a CMU music, a cappella, theater, or comedy group (not dance)
- D Flat Singers | tenured | verified | TartanConnect C# mission ("the D Flat Singers, our serious choir group") + Harker news (2020) + the-tartan.org 2025-12-08.
- YinzerStar (SCS grad musical troupe) | tenured | verified | old Tartan 2012-01-30 review of "Greeze".
- Aliases: Scotch'n'Soda + "Scotch" (Tartan 2026-02-09 quotes "a Scotch ['n' Soda] show"). Jazz Club + "Carnegie Mellon Jazz Club" / "CMU Jazz Club". Independent Musicians Organization + "IMO". All three come from the same 2026-02-09 article.
- Rejected: Detour (on the S'n'S board list but unexplained), C Street Brass (ensemble-in-residence), IMO Jam Band, C++ (C#'s outreach branch; norm() would collide with C#).
- Concerns settled:
  - Tartan Wind Ensemble is a separate student org. TartanConnect lists "Tartan Wind Ensemble" as an SG-recognized org, and the Tartan 2026-02-09 article names it as a backer. It is distinct from the School of Music Wind Ensemble. Keep both.
  - Scottie Sound Bath, ReFlexion, Independent Musicians Organization, Jazz Club and CMU Cyphers all appear in the local TartanConnect CSV, so they exist. Cameron Choir, Glee Club and Mandolin Club were verified in x2 from CFA music history.
  - Not settled: whether Jazz Choir and Jive are the same group.

## Sport: Name a sport CMU has a varsity or club team in
- No new answers. The set is complete against the TartanConnect Club Sports list, the Tartan 2018-08-20 club-sports guide and the Presto club-sports snippet.
- Concern settled: every flagged deep cut exists as a TartanConnect org:
  - Arm Wrestling Club, CMU Pickleball, Spikeball Club, CMU Pool Club
  - Slackline Club, CMU Surf Club, CMU Skateclub
  - Carnegie Mellon Running Club and CMU Marathon Club
  - CMU Esports, Triathlon Club, CMU Table Tennis Club, CMU Sport Taekwondo Club
  - Carnegie Mellon Mixed Martial Arts, Grappling Club, CMU Wushu Club, Historical European Martial Arts Club, Carnegie Mellon Tricking Club
  - Recreational Wallyball Club
  - Cheerleading (Presto athletics page) and Carnegie Mellon Dance Team (tagged Club Sports)
- Ultimate nicknames confirmed: "Mr. Yuk" (men) and "Money Mellons" (women), Tartan 2010-11-08 and 2015-03-30.
- Rejected: kickball and flag football (intramural only), juggling (Masters of Flying Objects), archery, bowling, judo, equestrian and disc golf (nothing found).

## Food trucks: Name a food truck that has served CMU's campus
- Thai Kitchen | tenured | verified | old Tartan 2005-08-29 news: one of six Tech Street trucks moved to Margaret Morrison.
- Camión Mexicana Universidad | tenured | verified | old Tartan 2014-11-24.
- India on Wheels | tenured | verified | old Tartan 2015-03-30 ("old Carnegie Mellon favorites like Joe's Doghouse, Tartans' Express, and India on Wheels") + Wanderlog.
- Franktuary, Mac and Gold, Bella Christie and Lil Z's Sweet Boutique, Taco Cho's | tenured | verified | old Tartan 2015-03-30, the Margaret Morrison Food Truck Block Party held on campus.
- Concern settled: Tahini did run as a truck. The 2020-09-21 Tartan dining review lists "Tartan Express/Tahini", and the 2019-09-09 Tartan says Tartan Express reopened with Mediterranean, Va'ad-kosher food. Keep it. Taste of India as a truck is still unsourced.

## Dining: Name a CMU dining spot (past or present)
- Sushi Too | tenured | verified | old Tartan 2009-08-24 (Resnik Café).
- Totally Juiced | tenured | verified | old Tartan 2009-08-24 (UC juice bar).
- Cohon Center Marketplace | tenured | verified | old Tartan 2019-09-09.
- Worlds of Flavor | tenured | single-source | old Tartan 2013-01-21 editorial.
- Aliases:
  - El Gallo de Oro + Si Señor / Si Senor. Tartan 2026-02-16 says it opened in 1997 "originally under the name Si Señor". Tartan 2005 and 2008 also name Sí Señor in the UC.
  - Downtown Deli + East Street Deli; Stir Crazy + Bento Bowl. Tartan 2009-08-24 gives both as former names.
  - The Exchange + Ginger's Deli. Tartan 2011-08-21: "The Exchange (formerly known as Ginger's)". Tartan 2005 and 2008 place Ginger's Deli in Posner. Ginger's Express in Baker stays its own answer.
  - Tazza D'Oro + R-Bar / R-Bar Café. Tartan 2011: "Tazza D'Oro at the R-Bar Café".
  - Mitchell's + Mitchell's Main Street Market (Tartan 2008-04-07).
  - Revolution Noodle + Rev Noodle (Tartan 2024-09-29). This is a single student usage.
- Rejected: Kiltie Café (no source), Student Affairs Dining (an office), Carved + Crafted (catering), Polyglot Café (an event).
- Note: Skibo Café was a separate vendor run by Student Affairs Dining before 2016 (Tartan 2008). Au Bon Pain replaced it in 2016, so the existing alias on ABP is fine.

## Searches used: 12 of 25.
