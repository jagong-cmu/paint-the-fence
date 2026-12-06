# x3 research run, 2026-12-05

**Bank:** 102 prompts / 12,001 answers before → 104 prompts (63 CMU, 41 Pittsburgh) / 12,268 answers after.
Only `verified` answers shipped. `npm test` (28) and `npm run test:e2e` (48) pass. Brief: `research/x3-brief.md`.
Merge log: `research/pipeline-report.md`; alias/removal log: `research/suggestions-applied.md`.

## New prompts (user-chosen)

| Prompt | Answers | Gem | Evidence |
|---|---|---|---|
| Name a street on or bordering CMU's Pittsburgh campus | 25 | Woodlawn Avenue (split into Frew, Tech and Margaret Morrison Streets in 1925) | x3-streets.md |
| Name a degree, department or course CMU was the first to offer | 22 | Industrial design degree (1936) | x3-firsts.md |
| Name a Turing Award or Nobel Prize winner tied to CMU | 32 | Clinton Davisson | x3-history-all.md |

The Turing/Nobel prompt **replaces** "Name a Nobel laureate tied to CMU" (saved in retired.json). The other three
history candidates (defunct units, lost traditions, demolished buildings) and the old `history-firsts` copy were marked rejected.

## Expansions to live prompts

The official sources had been exhausted on 2026-12-04, so this run mined the Tartan archives (the-tartan.org API;
thetartan.club.cc.cmu.edu for 2004–2022), abtech.org's concert archive, the CMU Architecture Archives buildings database,
cmubuggy.org and the Wayback Machine. Reddit and Instagram were blocked or empty.

- Traditions/Carnival: +89 (59 Carnival concert acts, 2000–2008 themes, lost traditions)
- Student voice: +61 (slang +14, complaints +8, websites +10, acronyms +23, housing +5, dining +1)
- History/people: +33 (former names +15, Carnegie +13, namesakes +4, Saxonburg)
- Campus places: +17, plus ~30 aliases (the Flashcube, Potato Chip, Machinery Hall, Morewood A–D Tower)
- Orgs/dining: +16 (food trucks +7)

Removed: Hunt "CNC router", study "3rd floor uc" (now an alias), Carnival "329", tradition duplicates "midnight
breakfast" and "the fair" (re-added as aliases). Boss/Donner/McGill canonical names are now "... House".

Stale x2 suggestions that would have removed six majors (Anthropology, STS, ESS, Arabic, Korean, Italian Studies) were
**not** applied; the 2026-12-04 source check re-added them from the LCAL page. Those suggestions are deleted from x2-academics.json.

## Calls a reviewer may want to revisit

- Firsts: Computational Biology Dept and MISM are qualified firsts ("first within a CS school", "first at a policy school").
- Carnival concerts: most of the 59 rest on abtech.org alone (the producing crew's own dated archive).
- Tradition prompt now includes dead traditions (Canoe Tilting, Gazorching, Campus Queen...) and the Natrat.
- Carnival sights: "Rain/Mud" rests on a joke editorial plus weather coverage.
- Single-source, not shipped: 18 pre-2000 Carnival themes (Phi Kappa Theta page only), Doctor of Arts, Skibo Drive,
  Club Hunt, Dog Hill, ScheduleMan, Yik Yak, Bushy Run, and others listed in each evidence file.
