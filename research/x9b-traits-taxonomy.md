# x9b-traits: cross-cutting attribute prompts

Angle: lists defined by an **attribute** (a word in the name, where it is, how old it is, who it is named for),
not by a topic, so one prompt draws answers from dorms, dining, clubs, robots, courses and traditions at once.
Raw material: every answer in `prompts.js` plus all `research/db` files (about 37k answer rows were dumped and
searched with regexes for animal, colour, number, "Andrew", non-English and acronym patterns), the local corpus
(r/cmu, Sidechat, Instagram, The Tartan) for counts, and cmu.edu, Wikipedia and The Tartan for verification.

Output: `research/db/x9b-traits.json` (12 prompts, ids `x9b-traits-*`). Built by a script from a terse spec;
r/cmu and social counts are regex counts over the local corpus (whole corpus, not just the last 3 years).

## Attribute brainstorm (58 ideas) and verdicts

Legend: **PROMPT** = built; DROP = rejected, with the reason.

### Naming traits (a word or symbol inside the name)
1. Named after a woman: **PROMPT** (`named-for-woman`, 19 answers)
2. Animal in the name: **PROMPT** (`animal-name`, 21). All Scotty/Scottie things fold into one answer.
3. Colour (or plaid) in the name: **PROMPT** (`color-name`, 24). "Red or plaid" alone was too small.
4. Number in the name (not course/room/floor/bus): **PROMPT** (`number-name`, 24). Unrestricted it is infinite (every course number), so the exclusions are in the question.
5. Called Andrew or Andy: **PROMPT** (`andrew`, 23). Found by mining the bank: Andrew ID, AFS, Wireless Andrew, Andy's Alcove, Andy Awards, Andy rover, Warhol.
6. Non-English word in the name: **PROMPT** (`non-english-name`, 22). Greek-letter chapters excluded so the set stays closed.
7. Acronym that spells a word: **PROMPT** (`acronym-word`, 22). Every answer is also on the live acronym prompt; this is the narrower game. Note x9b-splits has "office known by its acronym (like CaPS)": different rule (offices only, any acronym), but expect a little overlap in answers.
8. Named after a company (Highmark, Ansys, TCS, Giant Eagle Aud, PNC, Argo AI Center): DROP, only about 8 real ones and half are research-lab names nobody knows.
9. Scots/Gaelic word (Skibo, Ceilidh, Kiltie, Thistle): DROP, overlaps the live "Tartan or Scotty" and mascot prompts and x9-heritage bagpipes; Skibo kept as the gem of the non-English prompt.
10. "Carnegie" in the name: DROP, duplicate of the live Andrew Carnegie prompt and x9-lore mix-ups.
11. "Mellon" in the name: DROP, duplicate of x9-heritage Mellon family.
12. "Tech" in the name (TechSpark, Tech Street, Carnegie Tech): DROP, about 10.
13. Named after a street or address: merged into the number prompt (300 South Craig, Fifth and Clyde).
14. Named after two people (Gates Hillman, Newell-Simon, Carnegie Mellon): DROP, about 8.
15. Named after a CMU president (Hamerschlag, Baker, Doherty, Warner, Cyert, Cohon, Stever, Mehrabian): DROP, about 10; subgroup of live namesakes.
16. Named after a CMU alum: DROP, subgroup of live namesakes and hard to verify per name.
17. Named after a scientist: DROP, about 6.
18. Pun in the name: DROP, x9b-splits has puns/mash-ups.
19. Food or drink in the name (Scotch'n'Soda, Snackbot): DROP, under 10.
20. Mythological name (Dante, Hyperion, Minerva, Hydra, Sphinx): DROP, robot/system lore is the minds agent's area.
21. Named after a place (Scotland Yard, Skibo, Highlander): DROP, about 8.

### Location traits
22. Underground or in a basement: **PROMPT** (`underground`, 17). Overlaps x9-places "hidden spots" and "lettered floors" on 3-4 answers but is a different game.
23. On a roof: **PROMPT** (`rooftop`, 17). CMU's green-roof pages give a closed backbone (15 green-roof buildings); forbidden roofs and the Kohman Observatory added.
24. Forbes Ave between Morewood and Craig: DROP, few answers and overlaps live streets and x9-food Craig Street.
25. Visible from the Fence: DROP, duplicate of live "Cut or the Mall".
26. Taller than X: DROP, no reliable heights.
27. Off the main campus but in Pittsburgh (Mill 19, NREC, SEI, ETC): DROP, partly the live campus-locations prompt; niche.
28. Reachable without going outside: exists as x9-places indoor route.
29. On Craig Street: exists (x9-food).

### Time traits
30. Around since before 1930 and still exists: **PROMPT** (`before-1930`, 21). Dated so it ages well.
31. Open 24 hours: DROP, a handful of verifiable things (Gates, clusters, CMU Police, CaPS line); hours change; late-night food is x9-food.
32. Happens every fall: DROP, x9b-eras built fall and spring prompts.
33. Happens once a year: DROP, the live traditions prompt.
34. New since 2020 / closed recently: DROP, x9b-eras.
35. Only seniors do or get it: DROP, overlaps x9-heritage commencement.
36. Only first-years: DROP, live orientation prompt.

### Access and cost traits
37. Costs extra / fee on the bill: built and then **dropped** because x9b-media wrote "Name a fee or charge CMU students pay (on the bill or around campus)" in parallel. Leads for that prompt are below.
38. Need a swipe or ID to enter: DROP, x9-life "something you can do with your CMU ID card".
39. Free: DROP, live prompt.
40. Can borrow or check out (not a book): **PROMPT** (`borrow`, 24).
41. Must reserve or book ahead: DROP, fuzzy edges (is an office-hours queue a booking?).
42. Has a waitlist or lottery: DROP, under 8.
43. Shared with Pitt: **PROMPT** (`shared-with-pitt`, 16, the minimum). Formal joint programs only; Schenley Park and the buses rejected.

### Appearance and sensory traits
44. Red or plaid: folded into the colour prompt.
45. Lights up or changes colour (Pausch Bridge): DROP, about 5.
46. Has a statue or bust: DROP, overlaps live public art.
47. Brutalist building: DROP, subjective.
48. Sound you hear on campus: DROP, x9b-sidechat built it.
49. Smell: DROP, x9b-sidechat built it.
50. Has wheels (buggies, shuttles, Mobot, carts): DROP, open-ended.
51. Painted or chalked by students: DROP, about 10.

### People and status traits
52. Student-run service (EMS, WRCT, Escort): DROP, overlaps live org prompts.
53. Has a nickname: DROP, live slang and x9b-splits nicknames.
54. Has its own mascot (15-122 goose, 15-213 shark): too small alone; the course mascots went into the animal prompt.
55. Was renamed: DROP, live former-names prompt.
56. Was stolen or vandalised: DROP, x9b-sidechat stolen-things prompt.
57. A number every student knows (412, 15213, 1900, 2210): DROP, the inclusion rule could not be made closed.
58. Designed by Henry Hornbostel: DROP, single-group; its answers fed the before-1930 prompt.

## The 12 prompts (group > subgroup)

- Names
  - Honours: named after a woman (gem: Hunt Institute, founded as Rachel Hunt's botanical library); called Andrew or Andy (gem: Wireless Andrew)
  - Words in the name: animal (gem: Groundhog mine-mapping robot); colour or plaid (gem: Red Whittaker); number (gem: BKG 9.8); non-English word (gem: Skibo, from the Gaelic name of Carnegie's castle)
  - Letters: acronym that spells a word (gem: CIA, the Carnegie Involvement Association buggy team)
- Place
  - Underground or in a basement (gem: Bertucci nanofab under the Scott Hall courtyard)
  - On a roof (gem: Kohman Observatory on the old Scaife roof)
- Age: since before 1930 (gem: Hamburg Hall, built as the U.S. Bureau of Mines station)
- Access: can borrow it (gem: the Libraries' music foot pedal); shared with Pitt (gem: Center for the Neural Basis of Cognition)

## Leads for other prompts

- **x9b-media fee prompt**: answers I had sourced from the SFS cost-of-attendance page
  (https://www.cmu.edu/sfs/tuition/undergraduate/index.html): housing, food, Technology Fee $490, Student Activities
  Fee $322, Transportation Fee $302, books and course materials $1,000, estimated loan fees $100, health
  insurance $3,093 (waivable), and a gem candidate: the **First-Year Experience Fee ($748)**, charged only to
  students entering Fall 2026 or later (the 2025-and-earlier table has no such line). Also parking permit,
  lab/studio fees, library fines, ID replacement, lockout, room damage charges.
- **Live "robot built at CMU"**: Red Rover (2011) and Polaris (2012) were the lunar rovers before Andy
  (https://www.cmu.edu/news/stories/archives/2014/november/november24_lunarroverandy.html).
- **Live "Name something inside Hunt Library"**: the Libraries lend music foot pedals and portable DVD drives.

## Things I am unsure about

- `shared-with-pitt` sits at exactly 16 answers and is grad-heavy. Its campus-ministry answers (Oratory, Chabad)
  and research alliances (PHDA, LearnLab, PQI) are unverified.
- `acronym-word`: half the answers are single-source or unverified acronyms from the lenient acronym research (PACE,
  DICE, PATH, EMERGE, PASS, CREST). The owner may see this as a subset of the live acronym prompt.
- `before-1930`: the Doherty and CFA building dates come from secondary sources. Skibo Gym's date is unconfirmed.
- `andrew`: Bust of Andrew Carnegie (KGB wiki only) and Andy's Buses are weakly sourced.
- `number-name`: ten tenured answers, mostly addresses. The question's exclusions are long but necessary.
