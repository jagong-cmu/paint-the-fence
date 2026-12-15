# x9c salvage: reviving dropped nodes from rounds 1-2

Angle: read all 16 x9/x9b taxonomy files, collect every node dropped as too small, too thinly sourced or a
near-miss (plus the "leads" sections), and try to revive it with harder web research, a merge, or a reframe.
Nothing dropped as single-group, duplicate or political was revived.
Output: `research/db/x9c-salvage.json` (7 prompts, all `proposed`). Corpus counts come from regex counts over
r/cmu, Sidechat, Instagram/LinkedIn and the Tartan/YouTube corpus. Web research was done 2026-12-14.

Legend: **[REVIVED]** built; [FAILED] researched again and still too thin; [DROPPED] dropped for another reason; [LEAD] answers for another prompt.

## Revived

| id | q | answers | gem | came from |
|---|---|---|---|---|
| x9c-salvage-south-asian-food | Name an Indian or other South Asian restaurant near CMU (past or present) | 24 | Star of India | x9-food 5 (Indian, ~12): Pitt News 2003-2006 dining guides and the cs.cmu.edu cuisine guide added the closed places |
| x9c-salvage-mm-posner-purnell | Name something inside Margaret Morrison Hall, Posner Hall or the Purnell Center for the Arts | 26 | Children's School | x9-places 1: three "too small" buildings merged into one prompt |
| x9c-salvage-vending | Name something you can get from a vending machine on CMU's campus | 27 | A short story (Short Edition dispenser) | x9-places 7 vending: reframed from locations to items; the UHS Wellness to Go machines (2024) give the backbone |
| x9c-salvage-shuttle | Name a CMU shuttle route, shuttle stop or NightSafe/Escort zone (past or present) | 23 | Yellow Zone | x9-city 2.3 (~15): official shuttle and NightSafe pages (Sept 2026 stop changes) |
| x9c-salvage-financial-aid | Name a kind of financial aid CMU students get, or a form you file to get it | 31 | Yeknik Student Loan | x9b-reddit aid package (~16, thin): SFS types-of-aid and forms pages |
| x9c-salvage-groupx | Name a GroupX fitness class CMU has offered | 34 | Scottie Sound Bath | x9-rec 1.4 (~8, page behind Cloudflare): Wayback snapshot (2024-05-21) of the Group X class-descriptions page |
| x9c-salvage-competitions | Name a game or competition that CMU's AI programs, robots or student teams have competed in | 19 | Doom (Visual Doom AI Competition, 2016) | x9-minds 2.6 game-playing AI (~8) + 2.7 DARPA challenges (~8) + x9-rec 4.5, merged and reframed to "the game or contest" |

## Tried and not revived

- **Something that happened at CMU in 2024** (x9b-eras 1.2): built (27 verified answers, gem MoonArk), then dropped: x9c-archive
  wrote the same prompt in parallel. [LEAD] answers it lacks: MoonArk launched on Peregrine with Iris (official, Jan 2024;
  gem candidate), PPP's third straight DEF CON CTF win (Aug), Forbes "New Ivy" (May), Democracy Day on Election Day,
  Renée Elise Goldsberry honorary degree, Dean Bill Sanders won Douse-a-Dean, Robotics Innovation Center topped off (July),
  US-Japan AI partnership with Keio, Barbara Shinn-Cunningham named MCS dean, first Rales Fellows, the 1944 "Secret Game"
  tribute, 30th Mobot races. Note theirs says Ruel "headlined"; no source found that calls him the headliner.
- **Store CMU students shop at in Pittsburgh** (merged x9-city 3.2 Walnut St + 3.3 thrift): researched (33 answers, gem
  Phantom of the Attic, sourced by a 1994 andrew.cmu.edu page), then dropped on the owner's "no Pittsburgh-specific prompts" update.
- **Video games / e-sports**: [FAILED] only League of Legends, Overwatch and Rainbow Six Siege verified (cmuesports.com via Wayback);
  most search hits are Central Michigan.
- **Reason CMU cancelled classes or closed** (x9b-media 1.6): 19 found, but 11 are breaks and holidays already on the live
  academic-calendar prompt. Without them about 9 (Carnival, Democracy Day, 9/11, COVID, 2019 polar vortex, 2004 power outage,
  2009 G-20 summit, 2021 break days, 1918 flu). [FAILED]
- **Renamed things** as an expansion of the live former-names prompt: every rename found since 2010 (Cohon Center, Dietrich, Modern
  Languages, SCS -> Griffin, Lane Center, Science Futures Building, Heinz School) is already on the live list. [DROPPED, nothing to add]
- **Campus legends and myths** (x9-lore 7.4, x9-heritage 1.6): about 15 sourced, but a third are Fence lore (x9-heritage Fence prompt)
  and others are on invented-at-CMU (smiley, Coke machine). No CMU ghost story found in any reachable source. [FAILED]
  [LEAD] for the Fence/heritage prompts: Hornbostel's pet monkey funeral (University Archivist "Ask the Archivist", 2017),
  skinless hot dog invented at the Mellon Institute (same page), tanks and soldiers on campus in WWI.
- **Apps built by CMU students** (x9b-splits 6): 21 found (ScottyLabs GitHub, Tartan), but most are already on the live website/system
  prompt, so it would be a near-subset. [DROPPED] [LEAD] for that prompt: CollegeCart, CMUCal, scotty.lol, CMU Purity Test, O-Quest.
- **Caffeine** (x9-life 5.1) and **merch** (x9-life 4.2): x9c-stuff ("coffee, tea or energy drink") and x9b-media (University Store) cover them.
- **Places to cry, views** (x9-places 6): no sources beyond single posts; sensitive. Not attempted.
- **Nepali/momo**: no momo place exists in the East End (all in the South Hills or North Side), so the food prompt is Indian/South Asian.

## Doubts

- Vending shares about six answers with x9c-official's UHS prompt (condoms, emergency contraception, pregnancy test, Narcan,
  test strips, COVID test), since the Wellness to Go machines are run by UHS. The game is different (what a machine gives you).
  Snack-machine basics (chips, candy, water) are lightly sourced.
- GroupX is the least CMU-specific: the common answers (yoga, Zumba, spin) fit any college gym. The gem and "412 HIIT Cardio" are CMU-only.
- Competitions leans CS/robotics; chess, poker and the DARPA races are the answers most students would know.
- Margaret Morrison/Posner/Purnell leans on Drama's facilities page (several answers inferred to be in Purnell). The rotunda inscription,
  portrait, stairwell quotes, IPS and the Posner mural are single-source.
- South Asian food: about half the answers are closed 2000s places from Pitt News roundups (single-source, tenured). Tandoor is unverified.
- Shuttle: the A, B, AB and C routes are one answer, because one-letter names would collide in judging.
