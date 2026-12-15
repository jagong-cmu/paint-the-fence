# x9 heritage taxonomy (traditions, history, school identity)

Db file: `research/db/x9-heritage.json` (6 new prompts, 0 expansions). Most top-level heritage nodes are
already live (CMU tradition, Spring Carnival, Carnival and booth themes, Buggy and Booth terms, former names,
mascot/spirit, Tartan/Scotty-named things, Andrew Carnegie, namesakes, presidents), so this pass went one or
two levels below them. Legend: **PROMPT** = new db prompt; LIVE = covered by a live prompt; DROP = rejected, with reason.

## 1. Traditions
- 1.1 The Fence
  - Rules of painting and guarding (midnight to sunrise, brushes only, paint all of it, two guards, gravel area) -> **PROMPT** "Name a rule, fact or piece of lore about the Fence"
  - History facts (1923 senior fence, locust and fir, 1993 collapse, steel and concrete, Guinness) -> same PROMPT
  - Famous paintings and incidents (Nixon 1974, Lennon 1980, 9/11, Pausch 2008, Heal the Fence 2011, BLM 2020, 2025 painting-over) -> same PROMPT
  - Things painted on it (org ads, birthdays, proposals) -> DROP: open-ended, can't be closed
  - Paint colors -> DROP: no record; arbitrary
- 1.2 Spring Carnival
  - Midway rides (Ferris wheel, swings, Sizzler, Old Mill) -> DROP: already aliases of "Rides" in the live "something you see at Spring Carnival"; vendor changes yearly; about 6 names in the data
  - Carnival schedule and events -> LIVE (something you see at Spring Carnival)
  - Booth sizes and categories (blitz, small, large; Greek, independent) -> LIVE (Booth term)
  - Mobot -> DROP: under 10 checkable answers; on the live tradition and spirit lists
  - Carnival food -> DROP: belongs to the food agent
- 1.3 Kiltie Band, pipes and Scottish heritage
  - Bagpipe parts (chanter, drones, bag, blowpipe, reeds, stocks) -> **PROMPT** (merged with Highland dress)
  - Highland dress (kilt, sporran, glengarry, sgian-dubh, hose, flashes, hackle) -> **PROMPT** "Name a part of the bagpipes or a piece of Highland dress"
  - Kiltie Band repertoire and traditions (kickline, holiday concert) -> DROP: single-group, and its main items are already live
  - Scottish places tied to Carnegie (Dunfermline, Skibo Castle) -> LIVE (Andrew Carnegie)
  - Scottish customs at CMU (ceilidh, Highland Games, Tartan Day) -> DROP: thin, and overlaps the mascot/spirit prompt
- 1.4 Lunar Gala, Homecoming and fall events -> DROP: each has fewer than 10 checkable sub-items; the event names are on the live tradition prompt
- 1.5 Commencement
  - Ceremony elements, regalia, venue and roles -> **PROMPT** "Name something you'd see or hear at CMU Commencement"
  - Named speakers and honorary degrees -> DROP: cut by the owner (too niche)
- 1.6 Superstitions and campus legends -> DROP: almost no corpus support; belongs to the internet-lore agent

## 2. History
- 2.1 Dated moments (founding, renamings, merger, gifts, openings, firsts, visits, the 1926 Notre Dame upset, 1939 Sugar Bowl) -> **PROMPT** "Name a famous moment or event in CMU history"
- 2.2 Founding years and timeline as bare numbers -> DROP: years work poorly as answers; kept as aliases of their events
- 2.3 Carnegie Tech and Margaret Morrison era -> DROP as its own prompt: fails the "2-3 answers from memory" test; the main events are in 2.1
- 2.4 The Mellon family and the Mellon Institute -> **PROMPT** "Name something associated with the Mellon family" (tagged pgh, a counterpart to the live Andrew Carnegie prompt)
- 2.5 CMU in wartime (SATC, V-12, ASTP, ROTC, SEI) -> DROP: obscure and under 16 answers; military alumni are already on the politics/military prompt
- 2.6 Demolished buildings and dead traditions -> DROP: cut by the owner (Skibo razing is kept as a moment in 2.1)
- 2.7 Name changes -> LIVE (former names)
- 2.8 Presidents -> LIVE

## 3. School identity
- 3.1 Brand colors (core, tartan and campus palettes) -> **PROMPT** "Name an official color in CMU's brand palette" (17 answers, the whole official set)
- 3.2 Fight song, alma mater and cheers -> DROP: about 8 items, already on the mascot/spirit prompt
- 3.3 Mottoes, slogans and campaign taglines (My heart is in the work, Make Possible, Inspire Innovation) -> DROP: fewer than 10 checkable
- 3.4 Scotty mascot history -> DROP: small; Scotty is on the live mascot prompt
- 3.5 Seal and logo elements -> DROP: too small
- 3.6 Skibo-named things -> DROP: about 8; overlaps the Tartan/Scotty-named prompt
