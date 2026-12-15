# x9d-clubnames: taxonomy and notes

Wave d, angle "clubnames". Source pool: research/data/tartanconnect-clubs.csv (~530 TartanConnect entries),
the live student-org prompts and their sub-prompts (cultural, religious, hobby, business, service, debate,
engineering/tech, music/a cappella, dance, publications, Greek, sports, student government), Instagram captions,
r/cmu and Sidechat greps, plus cmu.edu / Tartan pages for verification. Output: research/db/x9d-clubnames.json
(19 new prompts, 0 expansions). Built with a scratch script; prevalence counts are corpus greps (reddit = r/cmu,
social = Sidechat + Instagram + LinkedIn, studentPress = Tartan/YouTube archive). Word-shaped prompts (instead-of-club,
people-words, swing-a-stick sports) carry no counts because the raw word is meaningless to grep.

Legend: **[P]** became a prompt, **[dup]** dropped as duplicate/near-duplicate, **[small]** dropped under 16,
**[single]** dropped as single-group, **[lead]** belongs to another prompt.

## 1. The shape of a club's name

- Wordplay
  - **[P] Pun or wordplay** (19; gem AC Mellon, the AC Milan pun). Includes the a cappella puns (Treblemakers, Soundbytes, C# Singers).
    Some overlap with x9b-splits "CMU pun or mash-up word"; this is groups only.
  - **[P] Alliteration** (28; gem Cine Crepes et Copains)
  - Rhymes (Bhangra in the Burgh, ...) **[small]**
  - A cappella pun names on their own **[small]** (about 5) and a near-dup of the live music prompt; folded into the pun prompt
- Length and form
  - **[P] One-word name, not an acronym** (34; gem Yarnivores). Light overlap with x9c-traits2 "everyday English word" (Fringe, Spirit, Apex, Thistle).
  - **[P] Goes by its initials** (55; gem ACDC, the An Yun Chinese Dance Club). Narrower than the live acronym prompt (groups only).
    - Acronym that spells a word (SALSA, FEMME, DART, ACDC) **[dup]** of x9b-traits "acronym that spells an actual word"; used as answers/gem instead
  - **[P] Symbols @, &, #, + in the name** (24; gem CMQ+). This is the most mechanical of the set: cut it first if the board wants fewer.
  - Starts with "The" **[dropped]**: too mechanical, and the matcher ignores a leading "the" anyway
- Words in the name
  - **[P] "Society" in the name** (31; gem Tea Appreciation Society)
  - "Collective" / "Guild" / "Association" in the name: Collective has 4, there's no Guild, and Association overlaps the cultural prompt. **[small/dup]**
    Turned into **[P] Group words used instead of "Club"** (41: Society, Crew, Company, League, Symposium...; gem Parliament)
  - **[P] Words for people in the name** (42: Engineers, Pals, Miners, Copains...; gem Robber Barons)
  - **[P] "Women" or "Girls" in the name** (25; gem Women in International Security)
  - Number in the name **[dup]** of x9b-traits "number in its name" (Hack112, Build18, 180 Degrees, WRCT 88.3)
  - Animal in the name (Mayur = peacock, Shershaah = lion, Scotty, Yarnivores) **[dup]** of x9b-traits "animal in its name"
  - Color in the name **[dup]** of x9b-traits
  - Non-English word in the name (Saans, Deewane, Raasta, Jiya, Shopno, Juntos) **[dup]** of x9b-traits
  - Space words (Lunar Gala, Moon Miners, SKY@CMU, Rocket Command) **[dup]** of x9c-traits2 "outer-space word"
  - Place in the name, but not a cultural/national association **[P]** (27; gem Historical European Martial Arts Club).
    Overlaps x9c-traits2 "named after a place" only on The Oakland Review.
  - "Tartan" or "Scotty" in the name **[dup]** of the live prompt
  - Scottish theme (Kiltie Band, Pipes and Drums, Thistle, Plaid Parliament) **[dup]** of the live Tartan/Scotty, mascot and x9 bagpipe prompts; **[small]** otherwise
  - "Tech"/"Technology", "Global"/"World"/"International", "Carnegie" outside the university name, "Project" **[small]** (8 to 14 each)
- Named after a person (Adam Smith, Hamilton, Frick, Roosevelt, Newman, Hillel, Rumi) **[small]**: 12 real cases. Adding every
  Carnegie/Mellon/Tepper/Scotty club dilutes it into the live "person something at CMU is named after" prompt.

## 2. What the club is about (answer = the thing, not the club)

- **[P] Food or drink in the name, or all about food** (16; gem Carnegie Mellon Meat Cultivation). A corpus sweep for "X club"
  with food words found no further food clubs; 16 is the floor.
- **[P] Game or franchise with its own club** (19; gem Survivor, via Scotty Survivor). Pokemon rejected: an r/cmu post says no club exists.
  Esports titles (League of Legends, Valorant, Overwatch, Rocket League) are unverified. A 2020 guide is the only source, and it may not be CMU's.
- **[P] Dance style a group performs** (20; gem Capoeira). The answers are dance styles, which makes it a different game from the live dance-group prompt.
- **[P] Music style a group performs** (18; gem Sound bath, via Scottie Sound Bath). The genres are the loosest-sourced set here.
- Martial art you can learn at a club **[dup]**: nearly every answer is already in the live sports prompt
- Language you can practise at a club / countries with an association **[dup]** of the live cultural prompt
- **[P] Swing a racket, paddle, bat, stick, club or cue** (16; gem Pool). This is a constraint slice of the sports and IM lists. Quadball and fencing are excluded.
- Sports on water, snow or ice **[small]** (about 12)
- Niche sports with only a club team, not varsity **[dropped]**: it just reshuffles the live sports list

## 3. What the club does / belongs to

- **[P] A club that sounds made up but is real** (29; gem Masters of Flying Objects, the juggling club). This is the "wait, that exists?" cut.
  It overlaps the live hobby-club prompt, but more than half the answers are new to it.
- **[P] A national or international organization with a CMU chapter** (44; gem Pugwash, whose CMU group ran a Tartan column 2014-2016 and whose parent won the 1995 Nobel Peace Prize)
- **[P] Greek letters, but not social Greek life** (21; gem Alpha Omega Campus Ministry). This partly overlaps the x9-academics honor-society prompt.
- **[P] Something students build for a club, team or competition** (25; gem ChemE Car). The MRSD autonomous Zamboni was left out
  because it is a class capstone. The live robot prompt covers named robots; here the answers are kinds of builds.
- Intercollegiate competitions CMU teams enter **[lead]** for x9d-joins ("competition a CMU team has won") and x9b "contest held at CMU"
- Annual events run by clubs **[dup]** of x9b-splits "big annual student-run show" and x9b "contest held at CMU"
- Clubs you join by auditioning **[dropped]**: not closed or checkable
- Club nicknames (Trebs, Kilties, SnS, DS) **[dup]**: the live prompts already carry them as aliases
- Major-specific clubs **[single]**, Tepper-named clubs **[single]**, grad-only clubs **[single]**

## Unsure / for the reviewer

- **Symbol prompt** (@ & # +): fun for a few seconds, but mechanical. It is the first one to cut.
- **Place-names prompt**: freshmen may struggle to give 2-3 answers in 25 s; the freshman tier is a guess (Bhangra in the Burgh, ASME, Design for America).
- **Music-styles prompt**: Hip hop (CMU Cyphers), Electronic, Rock, Chinese traditional and Vocal jazz rest on TartanConnect categories or the live list, not on a page that names the genre.
- **Franchise prompt**: the esports titles and Doctor Who (Tartan Time Travelers) are unverified.
- **Pun prompt**: Haute Glue's "hot glue" reading and Girls of Steel are single-source. Pop Si Co (PepsiCo?) was left out with no evidence.
- **Acronym prompt**: FEMME is the spelled-out initials of a TartanConnect group, but nobody was found using the acronym (unverified).
- Same answer in several prompts on purpose (Thrifty Mellon, Yarnivores, Tea Appreciation Society): each prompt is a different game.
