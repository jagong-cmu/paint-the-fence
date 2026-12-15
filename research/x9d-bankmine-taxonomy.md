# x9d-bankmine: hidden themes across the whole answer bank

Angle: cluster every answer already in the bank (prompts.js plus research/db, about 24.7k distinct
prompt/answer rows across 320 prompts) by themes that cut across prompts, then rebuild the good clusters
as new prompts and check every answer against the new rule.

Output: `research/db/x9d-bankmine.json` (6 prompts, ids `x9d-bankmine-*`, 2 of them `pgh`).
The reddit/social counts are regex counts over the local corpus (r/cmu, Sidechat, Instagram, LinkedIn and
the Tartan capture). Each regex is listed in the evidence note. Verification comes from the bank's existing
evidence, cmu.edu, Wikipedia, zifyoip.com/pittsburgh-streets (historic street-name sources) and news pages.

## Method (scripts in the agent scratchpad, not committed)

1. `extract.mjs`: loads prompts.js and every db file and writes one row per (prompt, canonical answer) with aliases.
2. `tag.mjs`: 35 keyword families (dog, food, Scots, money, weather, music, film, numbers, women, firsts, gone,
   basements, body, royalty, religion, space, metals, nature, fire, water, compass, family, myth, games, clothes,
   presidents, countries, colours, animals, tech, time, light, war) are run over canonicals and aliases. The script
   counts hits and distinct prompts per family, then prints the hits grouped by prompt, with the prompts that are
   already about that topic filtered out.
3. `tokens.mjs`: every token is ranked by how many different prompts it appears in. This surfaced shared names
   (Morewood 26 prompts, Hunt 33, Tepper 38, Duquesne 18, Allegheny 23, Schenley 22, Heinz 20, Forbes 27, Washington 24).
4. `overlap.mjs`: counts answers shared by each pair of prompts, to find intersections worth asking about.
   The biggest non-obvious one was famous Pittsburgher x famous CMU alum (23 shared answers).

## Clusters found, and verdicts

Legend: **PROMPT** = built. Otherwise the reason it was dropped.

### Name clusters
- One surname or street on several CMU things (Hamerschlag, Morewood, Margaret Morrison, Skibo, Hunt, Doherty, Clyde, Neville, Rohr, Scott...): **PROMPT** `shared-name` (24). Overlaps x9c-traits2 "named after a place" on about 6 answers (Morewood, Clyde, Neville, Skibo, Beeler), but the game is different (two or more things under one name).
- Pittsburgh names carried by many things (Duquesne, Allegheny, Schenley, Forbes, Pitt, Penn, Liberty, Point): these were folded into the frontier-fort prompt. Allegheny/Duquesne alone are pure Pittsburgh and the PGH quota is 2.
- People of the 1750s forts on today's streets (Forbes, Bouquet, Halket, Stanwix, Grant, Craig, Braddock, Duquesne, Pitt/Chatham, Jumonville, Devilliers, Dinwiddie, Smallman, Bedford, Montour, Aliquippa): **PROMPT** `fort-namesake` (17, pgh).
- Industrial-fortune names other than Carnegie and Mellon (Heinz, Frick, Hillman, Phipps, Schenley, Westinghouse, Hunt, Kaufmann, Scaife, Benedum, Oliver, Rangos, Posner...): **PROMPT** `tycoon-family` (19, pgh). It mixes CMU (Hunt, Posner, Rangos, Scaife, Tepper, Mudge, Donner) with Pittsburgh landmarks.
- Named after a CMU president (Hamerschlag, Baker, Doherty, Warner, Cyert, Stever, Cohon, Mehrabian): dropped. About 13 verifiable answers, and most of them are already in `shared-name` or the live namesakes prompt.
- Famous people who share a surname with a CMU building (Billy Porter/Porter Hall, Shannen Doherty, Paul Simon, Dale Carnegie): dropped as not closed (any famous Smith or Scott would count).

### People intersections
- Famous Pittsburgher AND CMU alum/professor: **PROMPT** `pittsburgh-native` (22). The rule is strict: born or raised in the area, so Romero, Chabon and Pausch are rejected. The gem is Honus Wagner, who coached at Carnegie Tech.
- Attended CMU but left without a degree (Vonnegut, Mancini, Groban, Hawke, Albert Brooks, McKean, Sutton Foster): not built here because x9d-joins built it in parallel. Vonnegut is used as the gem of `military` instead.
- Star Trek / Star Wars / Disney alumni: dropped as drama-only (single group). x9d-pop covers Disney.

### Content clusters (keyword families)
- space (162 hits / 85 prompts): **PROMPT** `outer-space` (25). Note that x9c-traits2 has "outer-space WORD in its name". Mine is about the connection, not the word (Iris, Judith Resnik, Astrobotic, Pausch's zero-g flight, Tartan Artibeus). They share about 5 answers (Astronomy Club, Rocket Command, McWilliams, MoonRanger, Moon Miners). The owner may want only one of the two.
- war/military (180 / 81): **PROMPT** `military` (22). The gem is Kurt Vonnegut, an Army ASTP trainee at Carnegie Tech.
- fire (139 / 54): mostly fire-alarm gripes. Dropped because x9d-scenes built "3 a.m. fire alarm".
- food words outside food prompts (Scotch'n'Soda, Donut Dash, Wine Wednesday, Pie-a-pledge, Almost Midnight Breakfast): the "CMU event built around food" idea was dropped. The corpus is thin (under 10 sources for most events) and the idea overlaps the live free-food and holiday prompts.
- company names on campus (Highmark, Ansys, TCS, Giant Eagle Auditorium, K&L Gates Initiative, Argo AI Center, PNC Center, Carnegie Bosch Institute, JPMorgan Chase AI Maker Space): dropped because x9d-joins built it. Lead for them: the K&L Gates Initiative (a law firm, not Bill Gates) is a good gem.
- weather / temperature (Doherty "sauna", no-AC dorms Mudge, Boss, McGill, Scobell): dropped. The no-AC dorm list is about 12 and changes with renovations, and CMU housing pages do not state AC.
- music, film: the clusters were the live Carnival-concert, media and alumni-award prompts again. Course-title slices went to x9d-catalog.
- dogs (59 / 33), royalty, myth, metals/steel, body, religion, clothes, presidents, family: under 12 CMU answers each once the topical prompts are removed, or already covered (animals, colours, numbers, women, Andrews, basements, roofs are x9b-traits; myth names are minds territory).
- firsts / gone: these duplicate the live "invented at CMU" prompt and x9b-eras.
- places where a tradition happens (Fence, Schenley Drive, Flagstaff, Gesling, Benedum for Greek Sing, Mobot sidewalk by Wean): dropped. Official pages rarely give venues, so the set could not be closed reliably.

## The 6 prompts

| id | q | answers | gem |
|---|---|---|---|
| shared-name | Name a name CMU gives to two or more different things (like Hamerschlag Hall and Hamerschlag House) | 24 | Scott (Scott Hall for Sherman Scott, Scott Institute for his father Wilton) |
| pittsburgh-native | Name a famous person from the Pittsburgh area who studied or taught at CMU (or Carnegie Tech) | 22 | Honus Wagner (coached Carnegie Tech baseball and basketball) |
| outer-space | Name something at CMU connected to outer space | 25 | Tartan Artibeus (CMU's batteryless satellite, 2022) |
| military | Name something at CMU tied to the U.S. military (any era) | 22 | Kurt Vonnegut (Army ASTP trainee at Carnegie Tech) |
| fort-namesake (pgh) | Name a Pittsburgh street or place named for someone from the Fort Duquesne and Fort Pitt days | 17 | Peter Halket (Halket Street, Oakland; killed at Braddock's defeat 1755) |
| tycoon-family (pgh) | Name a Pittsburgh family fortune (not Carnegie or Mellon) whose name is on a Pittsburgh or CMU landmark | 19 | Oliver (Henry W. Oliver's free public bath house) |

## Unsure
- `fort-namesake`: Washington is unverified (the 1876 renaming of Coal Hill does not name who it honours). Montour is single-source. The answers are people, with the places as aliases, so typing "Forbes Avenue" scores as John Forbes.
- `tycoon-family`: Rangos (CMU ballroom and Science Center cinema both being John G. Rangos's) is single-source. So are Magee, Thaw, Byham, Mudge and Donner.
- `pittsburgh-native`: Jay Apt (raised in Pittsburgh), Iris Rainer Dart, Burton Morris and Raymond Saunders are single-source. Jeff Goldblum counts only through the teenage summer program.
- `military`: SATC (1918) and the Yellow Ribbon program are unverified. The 2026 Hegseth item rests on one r/cmu thread.
- `outer-space`: Nomad, Zoë, Ambler, Sojourner and Mission Control are single-source.
