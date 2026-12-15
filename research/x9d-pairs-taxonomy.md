# x9d-pairs: relationships between things (wave d, angle "pairs")

File: research/db/x9d-pairs.json (10 prompts, 2 of them pgh). Built from the live bank, the research db,
the local corpus (misspelling and name counts) and the web (cmu.edu building list, Carnival results pages,
CMU News, Wikipedia). Notes only, no private names.

## Taxonomy (group > subgroup > node) and outcome

1. Same name, different things
   - Names on 2+ CMU things (Hamerschlag Hall/House, Mellon Institute/MCS, Coulter...) -> **PROMPT shared-name** (20)
   - CMU names shared with Pitt buildings (Scaife, Hillman, Heinz, Eberly) -> dropped: ~6 answers
   - CMU names that are also brands (Heinz, Hunt's, Welch's, Scott, Kresge) -> dropped: fuzzy closure
   - CMU names that are everyday words -> dropped: duplicate of x9c-traits2 "everyday English word"
   - CMU names shared with towns/colleges/fictional characters -> dropped: every surname is some town
2. Things named after the same people / pairs of people
   - Couples and co-namesakes on one thing (Gates & Hillman, Newell & Simon, Frank-Ratchye) -> **PROMPT couples** (18)
   - Things named after CMU presidents -> dropped: ~11 answers, overlaps live namesake/president prompts
3. Before and after
   - Renamed CMU things, by CURRENT name -> **PROMPT renamed-now** (25; mirror of the live former-names prompt)
   - Buildings built for something else (mansion, apartments, hotel, mill, school) -> **PROMPT built-for-else** (19)
   - Pittsburgh places by OLD name (Heinz Field, Port Authority, Allegheny City) -> **PROMPT pgh-old-names** (24, pgh)
   - Demolished buildings -> dropped: retired prompt
4. Things that moved
   - Schools/offices/services/events that relocated -> **PROMPT moved** (18)
   - Outside companies moving between CMU buildings (Disney -> Facebook, Google) -> dropped: not CMU
5. Insider name vs outsider name
   - CMU's word for a generic college thing (QPA/GPA, units/credits, CA/RA, Housefellow) -> **PROMPT cmu-words** (20)
   - Official name of a place students nickname -> dropped: duplicate of x9b-splits place nicknames
   - Right spelling vs common misspelling (Hammerschlag, Carnegie Melon, Weigand) -> **PROMPT misspelled** (22; corpus-counted)
   - Pronunciation traps (Carnegie, Cyert, Duquesne) -> folded into misspelled where a spelling slip exists
6. Rivalries
   - Booth orgs competing on Midway -> **PROMPT booth-orgs** (25)
   - Pittsburgh team rivals (Ravens, Browns, Flyers, Penn State, City Game) -> **PROMPT pgh-rivals** (24, pgh)
   - CMU vs other universities -> dropped: x9-lore "CMU vs ___"
   - College vs college / dorm vs dorm stereotypes -> dropped: not closed; x9b-sidechat roast prompt
   - Buggy teams -> live prompt; Tartan athletics rivals -> cut
7. Pairs, sets, opposite ends
   - Twin/attached buildings (Baker-Porter, Gates-Hillman) -> dropped: too few; x9-places indoor route covers
   - Off-main-campus Pittsburgh buildings -> dropped: fuzzy campus boundary
   - Things named for companies (TCS, Ansys, Highmark, PNC center, Bosch, Intel) -> dropped: beyond 3, single-group

## Leads for other prompts
- "Something inside the Highmark Center": Coulter Sports Medicine Suite, Block-Kelley Tartan Room, Rohr golf facility (already in x9-rec).
- "Former name" live prompt: could add Entropy (-> Entropy+) and Lane Center (-> Computational Biology Department).
- Carnival booth themes: 2026 themes (Evolution of Music, Tame Impala, Taylor Swift, British Rock, Cars, Sabrina Carpenter,
  South Asian Wedding, Princess and the Frog, Wicked, Beauty and the Beast) from cmu.edu highlights page.

## Unsure / for the reviewer
- renamed-now and cmu-words share answers with live prompts (former names; slang/housing/calendar terms) by design:
  they ask the other half of the pair. Cut if the owner feels they are too close.
- misspelled: several entries rest on 1-3 corpus hits (Paush, Steever, Newel, Hilman) or none (Cyert, Mehrabian, Kiltie): marked.
- shared-name: Block (Block Center vs Block-Kelley room) may be two different Blocks, so it's marked unverified. The Neville Apartments rest on the corpus only.
- built-for-else: Webster Hall is leased, not owned, and the 317 S. Craig, 6585 Penn and Hillman residence entries each rest on one source.
- booth-orgs: Math Club, Astronomy Club and APO come from one Her Campus 2018 piece.
