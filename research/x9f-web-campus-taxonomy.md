# x9f web-campus taxonomy (lane 3, web research, general CMU-wide)

Legend: **[P]** became a prompt, **[D]** dropped (reason), **[L]** lead for another prompt.

Before drafting I checked all ~430 x9* prompts and the live bank. The cmu.edu list areas named in the task
(Student Affairs offices, Housing, dining, Libraries, Athletics, Orientation/Carnival, Student Government, awards,
rankings, official media, public art, shuttles, apps) are almost all taken by live or x9 prompts already, many with several
expansion files. A parallel lane-3 agent (x9f-web-history) took the "CMU-born product" family (Duolingo languages,
Mach/macOS, search engines, emoji, viruses, Adobe, Microsoft, Hamilton/Frozen/Star Trek/Cheers...). So this wave
yields only two prompts, both slices that need web facts no earlier wave had. The most useful find is the
**2022 Institutional Master Plan** (cmu.edu/cdfd, 136 MB PDF): its section 2.2.17 lists every CMU building with
completion year and architect, and section 4.2 lists CMU's stand-alone Pittsburgh sites.

## 1. Campus buildings (source: 2022 IMP building inventory)
- 1.1 By era
  - before 1930 -> live elsewhere (x9b-traits)
  - **1930-1999 [P] x9f-web-campus-built-1930-1999** (33 answers, gem: Intelligent Workplace, the 1997 rooftop lab on Margaret Morrison)
  - 2000 or later -> x9e-scread1. **[L]** The IMP dates Posner Hall to 1993 (GSIA addition), so x9e-scread1's unverified "Posner Hall" answer is probably wrong.
- 1.2 By architect (Hornbostel, Luckman, Deeter Ritchey Sippel, Bohlin Cywinski Jackson, Snøhetta, Moore Ruble Yudell...) [D] only architecture students could name 2-3; Hornbostel-only buildings are fewer than 16.
- 1.3 Bought, not built (Mellon Institute, Hamburg/Smith from the Bureau of Mines, 300 S Craig, 4616 Henry, GATF building, Residence on Fifth) [D] overlaps x9d-pairs "built for something else".
- 1.4 Stand-alone Pittsburgh sites off the main campus (NREC Lawrenceville, Mill 19 and the Robotics Innovation Center at Hazelwood Green, Pittsburgh Technology Center/ETC, 6555 Penn Ave, 477 Melwood, 6 PPG Place, the Etna warehouse, WQED) [D] about 10 sites and most students could name only 1-2.
- 1.5 Residence slices (housing page: 14 halls, 12 apartments) [D] apartments-only is 12; first-year-only is not published by building; air conditioning: only Mudge, E-Tower and Donner lack it, so neither half is a game.

## 2. Athletics and recreation
- 2.1 **Sports with a club team but no varsity team [P] x9f-web-campus-club-not-varsity** (36 answers, gem: Arm wrestling; tryhard: Baseball, since CMU's 19th varsity sport was softball, not baseball). Varsity list: 19 teams in 10 sports (admissions page, CMU News 2017 softball story). Club list: TartanConnect directory export (research/data/tartanconnect-clubs.csv).
- 2.2 UAA schools / mascots [D] cut prompt (8 answers).
- 2.3 Varsity-only sports [D] 10 sports, and they're a plain subset of the live sport prompt.
- 2.4 Club sports page (prestosports) [D] 403 to automated fetches; TartanConnect used instead.

## 3. Libraries
- 3.1 Research databases (JSTOR, IEEE, Scopus, Web of Science, ProQuest, WRDS...) [D] same at every university (x9c-official dropped it too), and corpus mentions are near zero.
- 3.2 The libraries themselves [D] under 16 (x9c-official).

## 4. Student services and money
- 4.1 Plaid Cash merchants [D] the official page lists 4 on campus and 2 off campus.
- 4.2 Official publications (The Piper, CMU News, Carnegie Mellon Today, college magazines) [D] few students could name 2-3; corpus mentions: The Piper 6, CMU Today 10.

## 5. Spring Carnival details
- 5.1 Midway rides (Ferris wheel, Zipper, Gravitron...) [D] ride names almost never appear in 570 Carnival-related corpus posts, and which rides came each year can't be checked.
- 5.2 Carnival food (funnel cake, fried Oreos, kettle corn) [D] thin corpus (most items 0-3 mentions); funnel cake and fried Oreos are already on the live Carnival prompt.

## 6. Academics on the web
- 6.1 Languages taught at CMU [D] 9 (Arabic, Chinese, French, German, Italian, Japanese, Korean, Russian, Spanish) plus Classical Chinese. Widening to Pitt cross-registration adds answers, but the corpus shows no student signal and it becomes "name a language".
- 6.2 Majors created since 2010 [D] no single source dates them; left for a future agent with catalog archives.

## 7. Amenities (corpus probe)
- 7.1 Places with a piano you can play (about 160 corpus mentions: CFA practice rooms, Kresge, Morewood, Newell-Simon) [D] no official list and pianos move; not closed.
- 7.2 Microwaves, fridges, lockers, outlets [D] not closed sets.

## Unsure / for the reviewer
- Both prompts are slices of existing pools (building-era trilogy; the live sport prompt). They are different games (dating a building; avoiding the varsity trap), but cut them if the owner wants no more slices of those pools.
- Building years are the IMP "Completed" column. Mellon Institute shows 1931 there, though it was finished in 1937; both years are in range.
- Graphic Arts Technical Foundation building: the 4615 Forbes Avenue alias is from memory, not the IMP, so it's marked single-source.
- Ballroom dance (filed by CMU under Club Sports/Recreation) and Quadball (club page seen only in search results) are single-source.
- Wushu and Grappling are filed as Martial Arts rather than Club Sports; they're kept under the lenient rule.
- x9f-remix has decade prompts ("happened at or came out of CMU in the 1990s"); a building opening such as the UC (1996) could show up there too. The games differ (events vs buildings).
