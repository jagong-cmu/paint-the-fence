# x9 lore: online and conversational student culture (taxonomy)

Sources mined: r/cmu posts (18k) and comments (59k), CMU Sidechat (17.6k), captured Instagram captions,
The Tartan archive and CMU YouTube text (other.jsonl), plus cmu.edu admission/pre-college pages, Wikipedia and news.
Legend: **PROMPT** = new prompt in `research/db/x9-lore.json`; **DUP** = covered by a live prompt or another x9 file;
**DROP** = not a closed list, too small, or single-group.

## 1. Rivalries and comparisons
- 1.1 Schools weighed against CMU ("CMU vs X", "X reject") — **PROMPT** `x9-lore-cmu-vs-school` (41 answers, gem Case Western)
  - 1.1.1 Big-four CS peers (MIT, Stanford, Berkeley) — freshman tier
  - 1.1.2 Engineering publics (Georgia Tech, UIUC, Michigan, UT Austin, Purdue, UW, UCSD, Maryland)
  - 1.1.3 Ivies and private peers (Cornell, Penn, Columbia, Harvard, Princeton, Yale, Brown, Duke, JHU, Northwestern)
  - 1.1.4 Arts-school rivals (RISD, Juilliard, NYU Tisch, USC)
  - 1.1.5 International (Waterloo, Toronto, Imperial)
- 1.2 Pitt rivalry ("UPitt", "Pitt kids", sleep-is-for-Pitt jokes) — folded into 1.1 as tryhard answer; Pitt slang already in live slang prompt (DUP)
- 1.3 What students call other schools (UPitt, Duq, "Berkeley rejects") — **DROP**: fewer than 10 distinct names; used as aliases instead
- 1.4 Ranking talk
  - 1.4.1 Rankings, lists and labels (US News, T20, QS, CSRankings, New Ivies, R1) — **PROMPT** `x9-lore-rankings` (19, gem R1)
  - 1.4.2 Fields CMU is #1 in — DUP of live "field CMU is ranked at or near the top in"

## 2. Admissions and applicant discourse (the biggest r/cmu cluster: about 1,300 titles)
- 2.1 Plans, steps, outcomes, documents — **PROMPT** `x9-lore-admissions-term` (38, gem Early Admission)
  - 2.1.1 Plans: ED, ED II (historic), RD, transfer, Early Admission
  - 2.1.2 Outcomes: waitlist, deferral, LOCI, rescinded, decision day, May 1
  - 2.1.3 Pieces: Common App, short answers, portfolio, audition, prescreen, SlideRoom, Acceptd, AP, SAT, test-optional, superscore
  - 2.1.4 Money: CSS Profile, FAFSA, net price calculator
  - 2.1.5 Visits and admit events: tours, Celebration of Admission, Sleeping Bag Weekend
- 2.2 Pre-College and summer programs (SAMS, AI Scholars, NHSGA, PGSS) — **PROMPT** `x9-lore-precollege` (21, gem PGSS).
  Borderline single-group, but many CMU students did one; flag for the owner.
- 2.3 "Chances" post anatomy (stats, ECs, hooks) — **DROP**: not a closed set
- 2.4 Admissions acronyms (ED2, RD, LOCI, WL) — DUP of live acronym/slang prompts (already listed there)

## 3. Online genres
- 3.1 r/cmu post types — **PROMPT** `x9-lore-rcmu-post-type` (26, gem bot spam ads), counted from post titles only
- 3.2 Sidechat post types (polls, hashtags, rankings, missed connections, "pick ur fighter") — DUP of the live Sidechat prompt
- 3.3 Meme pages and anonymous accounts (Overheard, Missed Connections, Confessions, Zoom Memes) — DUP of live "website or system"
- 3.4 Social and dating apps (Sidechat, Yik Yak, Fizz, GroupMe, Discord, Hinge) — DUP: live "website or system" plus x9-life's
  "Name an app CMU students use to message, post or meet people". A small expansion (Hinge, Bumble, Signal, iMessage, Messenger, Twitch,
  Strava, Beli) was drafted and withdrawn to avoid clashing with x9-life. Fizz: 0 mentions in any corpus, so not added.
- 3.5 Emojis and reaction culture — **DROP**: not checkable
- 3.6 Joke names for CMU ("Citadel Mellon University", "Cranberry Melon") — **DROP**: under 5 variants; Cranberry Melon is live slang

## 4. Identity and confusion
- 4.1 Things mixed up with CMU — **PROMPT** `x9-lore-cmu-mixups` (26, gem concrete masonry unit)
  - 4.1.1 Other "CMU"s (Central Michigan, Colorado Mesa, Chiang Mai...) from Wikipedia's disambiguation page
  - 4.1.2 Other Carnegies (Hall, Library, Museums, Institution, Dale Carnegie, Carnegie PA)
  - 4.1.3 Other Mellons (BNY Mellon, Mellon Foundation). Overlaps a little with x9-heritage's Mellon-family prompt, but it is a different game.
  - 4.1.4 Misspellings ("Carnegie Melon")
- 4.2 "Nobody has heard of CMU" — DUP of the live complaints prompt

## 5. Stereotypes
- 5.1 By college or major (CS kids 270+ r/cmu mentions, MCS, ECE, art kids, Tepper bros, archies, drama kids) — **DROP**: the groups
  are just the live major/college lists, and the stereotypes themselves are free text that can't be judged.
  Nicknames (Archie, Dramat, Tepper kid) are already live slang.
- 5.2 By dorm (Stever, Mudge, Donner, Morewood) — **DROP**: few posts (under 10), and the answers would just repeat the live residence-hall list
- 5.3 Fashion and merch (Jane Street merch, Fila jacket, suits) — **DROP**: open set; merch is live slang or Sidechat

## 6. Phrases and sayings
- "CMU is a happy place", "where fun goes to die", "my heart is in the work", "sleep is for Pitt students" — DUP: the live slang
  prompt already holds the sayings that recur; the rest appear 3 times or fewer in the corpus

## 7. Events, news and activism
- 7.1 Times CMU made national news or went viral — drafted (21 answers, gem No Hands Across America), then **withdrawn** as a near-duplicate
  of x9-heritage's "famous moment or event in CMU history" (about 60% answer overlap, same gem). Answers heritage lacks
  that it could take: Trump energy summit (2025), Uber poaching NREC (2015), Iris lunar rover (2024), Uju Anya tweet (2022),
  Grenell appointment (2020), "New Ivy" (2024), 1994 newsgroup ban, Dark Knight Rises filming (2011).
- 7.2 Protests and rallies — **PROMPT** `x9-lore-protests` (20, gem 1994 Protest for Freedom in Cyberspace). Political; flagged for the owner.
- 7.3 Presidential/politician visits — **DROP**: about 5 answers; folded into 7.1/7.2
- 7.4 Campus legends and ghost stories (Baker Hall factory floors, Wean bottle caps, Roy Hunt's ghost) — **DROP** here: under 10 posts
  in the corpus, and it belongs to heritage/places
