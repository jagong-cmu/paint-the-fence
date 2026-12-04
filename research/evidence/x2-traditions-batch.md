# x2-traditions: expansion batch (2026-12-04)

DB file: `research/db/x2-traditions.json`. Each prompt object carries `existingPrompt` = the live q. Only answers missing from the live list (canonical or alias, normalised) are included. Format: tier | status | canonical (aliases) | source (type, date).

Reddit counts are 0 throughout. The tool could not read Reddit, so a 0 means no data, not no mentions. The Tartan site search started returning 429 partway through the run.

## Name a CMU tradition (x2-tradition): 15 verified, 1 single-source
Rule: a recurring, named CMU custom that CMU or students call a tradition; generic milestones excluded.
- upper | verified | Carnegie Cup (House Wars) | cmu.edu/news 2019/august/house-wars-2019 (official, 2019-08); 2026 and 2007 Orientation stories; Tartan O-week edboard (2024-03)
- grad | verified | Family Weekend | cmu.edu/student-affairs/sit/traditions (index, index-original) (official, 2026-12)
- grad | verified | Carnival Concert (AB Concert) | sit/traditions index; springcarnival.org/events.shtml (official, 2026-12)
- grad | verified | Build18 | ece.cmu.edu/student-resources/traditions.html (official, 2026-12)
- tenured | verified | Winter FAIR | sit/traditions; cmu.edu/about/traditions (official, 2026-12)
- tenured | verified | Democracy Day | sit/traditions index + student-driven (official)
- tenured | verified | Senior Leadership Recognition | sit/traditions; about/traditions (official)
- tenured | verified | ECE Day | ece traditions page (official)
- tenured | verified | Tartans Got Talent | CMU news Carnival 2018 and 2019 (official)
- tenured | verified | Sleeping Bag Weekend | CMU news 2018 Carnival story; College Confidential thread (social)
- tenured | verified | Arts Pass; Pittsburgh Connections; Emerging Leaders | about/traditions + sit index-original (official). These are programmes that CMU files under traditions. The reviewer may cut them.
- tenured | verified | Community Engagement Fair | sit index-original (official)
- tenured | verified | Do A Flip | sit/traditions/student-driven (official)
- tenured | single-source | King Arthur's Quest | Wikipedia only
Rejected: Commencement and Orientation (every university has them); Senior Engagement (an umbrella name); Polar Plunge, TartanHacks and Ceilidh Weekend (no source calls them a tradition).

## Name a CMU mascot, symbol, or school-spirit thing (x2-mascot): 5 verified, 2 single-source
These are the same verified answers as the earlier `expand-mascot-spirit` expansion, which was "cut on review". They are offered again one by one: Scotty statue (upper), Scotty Saturday (grad), Gray (grad), Bagpipe degree (moved down to tenured so the live gem stays), plus Tartan Tuba Band (tenured, CMU news 2019). King Arthur's Quest and Hail Carnegie are single-source (Wikipedia only).
Suggested change to the live list: remove the "Alma mater" alias from the fight-song answer, because the Alma Mater (1924) is a different song (Wikipedia, CMU traditions).

## Name something you see at Spring Carnival (x2-carnival-sights): 14 verified, 1 single-source
- upper: Opening ceremony (springcarnival.org events; CMU news 2008, 2014, 2019, 2026), Carnival games (springcarnival.org; Engineering 2023), Concessions (Family 2019; news 2017; Engineering 2023)
- grad: Douse-a-Dean (news 2019, 2022, 2026), Comedy show (springcarnival.org; news 2018, 2019), Fireworks (news 2012, 2013), Holi (sit/traditions)
- tenured: Archway (news 2019, 2022), Tartans Got Talent (2018, 2019), Dog costume contest (2026), Kidzone (2008, Piper 2016), Activities tent / Wellness Tent (2018, 2019), Tartan Tuba Band (2019), CMR Rollout (sit/traditions)
- single-source: T-shirt cannon (2026 only)
Suggested aliases for live answers: add "Buggy Showcase" to Buggy design competition, and "Pipes and Drums" to Bagpipers.

## Name a buggy organization (past or present) (x2-buggy-orgs): 22 verified
Source: the BAA organisation history, https://cmubuggy.org/history/org (read 2026-12). It lists 11 active and 52 past racing orgs, and every active one is already live. All 22 new answers are tenured: AKPsi, Alpha Pi, BSR, CCCP, D Phi D, Delta Mu, Delta Xi, Delta Force, DEO, DXR, GME, ISD, KDR, KSR, LSH (Le Societe Herpolhodique: raced once in 1971 with a bathtub buggy, physics majors; cmubuggy.org/history/org/lsh), PEP, Phi Sig, SigTau, TauDelt, TGPhi, XSU, ZD.
Rejected: the support orgs (EMS, Radio Club W3VC, WRCT, APhiO, cmuTV) and the joint entry KKG-ZBT.
With these, the past-org list is complete against the BAA record.

## Name a Buggy (Sweepstakes) term, role, or course feature (x2-buggy-terms): 11 verified, 7 single-source
- grad | verified | Back hills | CMU news 2026-04 "knock on wood"; cmubuggy.org/news/?p=3512; IDeATe 53-472 page
- grad | verified | Front hills | cmubuggy FAQ (Lane DQ); ?p=3512
- grad | verified | Mechanic | cmubuggy.org/reference/freerolls; Apex TartanConnect (snippet)
- tenured | verified | Rollout | cmubuggy.org/reference/course; ?p=7909
- tenured | verified | Mini-Raceday | rolls report 2009; ?p=3512
- tenured | verified | Reroll | Wikipedia traditions; 2003 Sweepstakes journal (contrib.andrew.cmu.edu)
- tenured | verified | Hall of Arts (finish) | course page; FAQ
- tenured | verified | Anne Witchner Chairman's Choice Award; T-Shirt Award | FAQ; cmubuggy.org/history/awards
- tenured | verified | Buggy Book | cmubuggy.org/history; FAQ (Essential Build Book)
- tenured | verified | Sweepstakes Committee (Sweepstakes Chairman) | springcarnival.org; cmubuggy.org/history/sweepstakes; andrew.cmu.edu/user/buggy/Chairmen
- single-source: Bump and run and Stiff arm (pushing-styles page), Rolling the plug and Porter Hall windows (course guide), Extraction kit, Reverse trike and Chairperson of the Year Award (FAQ)
Suggested aliases for the live DQ answer: Contact DQ, Lane DQ, Pushbar DQ, Transition DQ, Roster DQ, Loss of Mass DQ.

## Name a Spring Carnival theme (any year): 0 new (set complete back to 2009)
No db object was written, because the validator rejects prompts with no answers. SCC's Past Themes page (https://www.springcarnival.org/pastThemes.shtml) lists 2015-2027, and CMU news covers 2009-2014 and 2021. Every theme is already live.
Not added: the 2008 "EXTRA! EXTRA!" theme, which has no official name in any source. Sources for 2005 and earlier name no theme.

## Name a musician or band that played a CMU Spring Carnival concert (x2-concert-acts): 0 verified, 3 single-source
GRiZ and Dan Deacon (2016) and Com Truise (2018) come only from a Concert Archives search snippet; the page itself returned 403. CMU's 2016 pages name no act, and its 2018 page names only Wale and Shlohmo. Ludacris (2013) was rejected because he cancelled. Headliners for 2009-2011 and 2023 are still missing.

## Name a show Scotch'n'Soda has staged (x2-sns-shows): 1 verified, 15 single-source
- tenured | verified | The 25th Annual Putnam County Spelling Bee | cmu.edu/piper 2014/april/spring-carnival (official, 2014-04): the 100th Carnival show
- single-source:
  - Pippin, Pippin (tryhard; Wikipedia only, CMU page seen in a snippet only)
  - Into the Woods (Tartan only)
  - From the club gallery only: Rent, Little Shop of Horrors, Rocky Horror, Catch Me If You Can, Eurydice, The Bald Soprano, Beyond Us, The Summerland Project
  - The Zoo Story, Something Personal, A New Day, Lord Have Mercy (Wikipedia only)
  - No Strings (club site only)

## Name a Booth term, role, category, or award (x2-booth-terms): 1 verified, 1 single-source
- grad | verified | Midway Opening Ceremony | springcarnival.org/events.shtml; CMU news 2014 and 2016
- tenured | single-source | Sleeping Bag Weekend | CMU news 2018 lists it next to Build Week, but the name also refers to an admissions overnight, so its meaning in Booth is unclear
The set is close to complete. Suggested aliases: "Move-in" for Move On (springcarnival.org/booth.shtml) and "Assistant Head of Booth" for Head of Booth (springcarnival.org/committee.shtml).

## Name a piece of CMU slang or insider vocabulary (x2-slang): 9 verified, 2 single-source
- upper | verified | Units | cmu.edu/teaching tips; hub/legend; c-cm FAQ
- upper | verified | Minis (Mini-1 and so on) | hub/legend; CMU-Africa 2025 "minis"; StuCo FAQ
- upper | verified | CA (Community Advisor) | Housing involvement page; 2026 admissions student blog
- upper | verified | OC (Orientation Counselor) | Orientation about-us page; Tartan edboard 2024-03
- grad | verified | House Wars; DineX; Housefellow; Rolls
- tenured | verified | Freeroll
- single-source: Drop voucher, Move On
Rejected: Dramats (no Tartan hits), the Helix, Hunt basement and Doherty bridge (no source found), Flex dollars (not CMU-specific).

## Name something CMU students complain about (x2-complaints): 1 verified, 4 single-source
- grad | verified | No air conditioning | Housing policies (Mudge, E-Tower and Donner have no AC); 2024 admissions student story about a heat wave
- single-source:
  - Administration (Unigo)
  - School spirit (Pitt News editorial)
  - CaPS (CMU 2019 "doubles staff")
  - Financial aid (Unigo)
Rejected: Gender ratio (sensitive, one comment); Fall break (the article complains about something else); Accommodations (headline only).
This prompt really needs a human Reddit pass.

## Searches
17 WebSearch calls (budget 22). Pages fetched included cmubuggy.org (org list, FAQ, course, freerolls, pushing styles, awards, history), springcarnival.org (home, past themes, committee, events, booth), the CMU traditions pages, CMU news for Carnival 2008-2026, Wikipedia (traditions, Scotch'n'Soda), snstheatre.org, the Tartan site search and Unigo.
Blocked or failed:
- Tartan search after a few calls (429), and NEXTpittsburgh (429)
- concertarchives.org (403) and the Lupe Fiasco fandom wiki (402)
- the Reddit mirror (DNS failure)
- the pre-college glossary PDF and the Booth Construction Standards PDF (their text could not be extracted)
