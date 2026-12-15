# x9 "city" taxonomy: the Pittsburgh a CMU student lives in

Researched 2026-12-13. Corpus: r/cmu posts and comments, CMU Sidechat, captured Instagram, LinkedIn, Tartan and YouTube text. Web sources: Visit Pittsburgh, Discover the Burgh, PRT/Wikipedia route list, City of Pittsburgh, Pittsburgh press.
Sidechat has little to say about the city: it mostly covers weather, Kennywood, Avalon parties and sledding. Reddit is the main voice for groceries, buses, weekends and winter.
Restaurants, cafes and bars belong to the food agent and are left out here.

Legend: **PROMPT** = new prompt in `research/db/x9-city.json`, **EXP** = expansion of a live prompt, **PGH** = tagged `pgh: true` (3 of the allowed 5), *dropped* = with reason.

## 1. Weather and seasons
- 1.1 Weather gripes (rain, snow, cold, gray skies, wind, slush, ice, humidity, swings, darkness, seasonal depression, flooding, pollen) -> **PROMPT** "Name something about Pittsburgh weather that CMU students complain about" (gem: Fool's Spring, from the "12 Seasons of Pittsburgh" meme)
- 1.2 Surviving winter: coats, boots, brands (Canada Goose, North Face, Sorel, Blundstone), layers, SAD lamps -> **PROMPT** "Name something CMU students buy to survive a Pittsburgh winter" (gem: waterproofing spray)
- 1.3 Snow-day activities (sledding Flagstaff, traying on dining trays, snowball fights on the Cut) -> *dropped*: the answer set is not closed. Flagstaff sledding goes into the hills prompt.
- 1.4 Holiday and winter outings (Schenley rink, PPG rink, Light Up Night, zoo lights) -> *dropped*: overlaps the live festival prompt; thin in the corpus.

## 2. Getting around and getting home
- 2.1 Modes and apps -> live prompt "Name a way CMU students get around Pittsburgh or get home" -> **EXP** (+FlixBus, OurBus, Carson Loop bus)
- 2.2 The 61 and 71 families
  - 2.2.1 Destinations and route names -> **PROMPT** "Name a neighborhood or place a 61 or 71 bus takes you to from CMU" (gem: Rankin, 61B). Dated to 2025-26 routing; BRT may rename routes.
  - 2.2.2 Bus gripes and terms (ghost bus, pass-ups, ConnectCard, Transit app) -> *dropped*: overlaps the live get-around, complaint and bus-route prompts; set not closed.
- 2.3 CMU shuttle routes and stops (A/B/AB, PTC, Bakery Square, Escort) -> *dropped*: too small in the corpus (about 15 route mentions); campus agent's ground.
- 2.4 Airport (28X, ride shares, PIT art such as the Calder mobile and the Franco Harris statue) -> *dropped*: under 16 checkable CMU-angle answers; PIT's contents are changing with the new terminal.
- 2.5 Intercity trips (NYC, DC, Philly, Cleveland, Toronto) -> *dropped*: any city qualifies, so the set is not closed.

## 3. Shopping
- 3.1 Groceries and essentials (Giant Eagle, Market District, TJ's, Aldi, Target, Whole Foods, Scotty's Market, Entropy+, Seoul Mart, Kohli's, Las Palmas, delivery apps) -> *dropped as duplicate*: the food agent already has "Name a grocery store or market CMU students shop at" (same gem, Groceria Merante). Answers it lacks, which could be added there: Entropy+, Oakland IGA (closed 2017), H Mart, farmers' markets, and on the delivery side Instacart, Amazon Fresh, DashMart and Gopuff. Non-food answers (IKEA, Home Depot, Best Buy, Dollar Tree) are too thin for a prompt of their own.
- 3.2 Walnut Street, Squirrel Hill and East Liberty shops (non-food) -> *dropped*: almost no corpus evidence (Apple Store 7 hits, the rest 0-1), so students would not get 2-3 answers. The live "Pittsburgh-based store" and "mall" prompts cover the rest.
- 3.3 Thrift and vintage (Thriftique, Goodwill, Eons) -> *dropped*: under 10 attested answers.

## 4. Going out (not food)
- 4.1 Weekend destinations: neighborhoods, museums, parks, stadiums, karaoke, kayaking -> **PROMPT** "Name a place off campus where CMU students spend a weekend (not a restaurant)" (gem: Randyland). This is a near neighbour of the live museum/attraction and neighborhood prompts, but it is a different game (where students actually go).
- 4.2 Movies (AMC Waterfront, McConomy/AB Films, Row House, the Manor, Harris, closed indies) -> **PROMPT** "Name a place CMU students go to see a movie (past or present)" (gem: Cinema in the Park on Flagstaff Hill)
- 4.3 Nightlife (frat-party venues such as "Avalon", bars, clubs) -> *dropped*: left to the life/food agents; Sidechat posts are about ticket resales, not a checkable list.
- 4.4 Date spots -> merged into 4.1.

## 5. Terrain
- 5.1 Hills and stairs on and around campus (Flagstaff, the Hill, Morewood, Doherty and Wean stairwells, the Gates Helix, Frew St, buggy hills) -> **PROMPT** "Name a hill or set of stairs CMU students climb" (gem: the stairs by WQED up from Fifth and Clyde). Lenient: several staircases are single-source.
- 5.2 Pittsburgh city steps citywide -> *dropped*: CMU students don't know them (0 corpus hits for "city steps").
- 5.3 Skyline and viewpoints -> **PROMPT, PGH** "Name a place to see the Pittsburgh skyline" (gem: Washington's Landing / Herr's Island)

## 6. Oakland neighbours
- 6.1 Pitt buildings and landmarks -> **PROMPT, PGH** "Name a University of Pittsburgh building or landmark (past or present)" (gem: Forbes Field's home plate in Posvar Hall). Corpus support is thin past the Cathedral and Hillman, so most answers sit in grad and tenured.
- 6.2 UPMC hospitals -> *dropped*: duplicates the live hospital prompt.
- 6.3 Carnegie Library and museums -> *dropped*: duplicate (live prompts exist).

## 7. City identity
- 7.1 Nicknames for Pittsburgh -> **PROMPT, PGH** "Name a nickname for Pittsburgh" (gem: Roboburgh, the CMU-robotics nickname)
- 7.2 Quirks that surprise newcomers (Pittsburgh left, parking chairs, the Pittsburgh potty, gold bridges) -> *dropped*: half the core answers are already in the live Pittsburghese and complaint prompts.
- 7.3 Pittsburghese, sports, mayors, food -> live prompts; nothing new.

## 8. CMU sites off the main campus in Pittsburgh (Mill 19, PTC, NREC, Bakery Square offices)
- *dropped*: the campus agent's ground, and too close to "Name a CMU campus or location outside Pittsburgh".

## Count
9 new prompts (6 CMU-angle, 3 PGH) and 1 expansion. That is below the brief's 18-25 target. Under the Pittsburgh cap, and with restaurants and campus places owned by other agents, the remaining city nodes were either duplicates or too thin to hold 16 checkable answers.
