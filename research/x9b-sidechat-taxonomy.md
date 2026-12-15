# x9b-sidechat: bottom-up mining of the CMU Sidechat feed

Data: `research/data/social/sidechat.jsonl` (17,584 posts, Aug 2025 to Dec 2026; almost all from the New feed).
Output: `research/db/x9b-sidechat.json` (12 new prompts, no expansions).

## Method

1. A node script (kept in the session scratchpad, not committed) counted lowercase 1-, 2- and 3-grams per post,
   dropped stopwords, then dropped every n-gram that equals or contains an answer or alias already in
   `prompts.js` or any `research/db/*.json` (51k answer strings).
2. A second pass counted unmatched "the X" / "the X Y" noun phrases.
3. Then I read the leftover high-frequency terms in context, grouped them into themes and grepped each theme for
   counts (Sidechat, plus r/cmu since Dec 2023 as a cross-check).

What was left after the subtraction: about 70% was private memes (nicknames of individual students, in-jokes about
named people), Greek ranking chatter (chapter letters and rank numbers) and politics. x8-sidechat had already
taken most of the usable memes into "Name a running joke, gripe or hot topic on CMU Sidechat". The rest was general
slang, app mechanics and a handful of everyday themes (smells, theft, snow, illness, email, games). New prompts
come from those themes. Every answer count in the db is a regex count from the scripts, and no quotes are stored.

## Taxonomy (group > subgroup > sub-subgroup)

- **A. The app itself**
  - A1 Mechanics: votes, karma/Yakarma, comments, OP, polls, DMs, feeds (Hot/New/Top), groups, mods/bans, hashtags,
    notifications, reply icons, verification. **PROMPT: Sidechat or Yik Yak feature, game or term**
  - A2 Yik Yak overlay (same company since 2023): Yak Games/YakBall, Yak Pong, Yak Match, Yak Wrapped, Yak Madness,
    Ivy Plus group, herds. These are folded into A1, and Yak Games is also the gem of D2.
  - A3 Post formats: missed connections, Touse rankings, spotted, rants, "anyone know", tickets, lost and found,
    crush posts, petitions, "who's throwing", exam reactions, sublets, breaking news, Trivia Time, PSA,
    "count your days", shoutouts, hot takes, ragebait, POV, copypastas (the lion). **PROMPT: kind of post on CMU Sidechat**
  - A4 Language
    - A4a General Gen-Z slang (lowkey, cooked, lock in, chud, mog, aura, chopped, 67, crash out, clanker...).
      **PROMPT: slang word on Sidechat (not CMU-specific)**
    - A4b CMU-only slang (touse, bouse, squid, QPA): already on the live CMU slang prompt (x8 expansion). Dropped.
    - A4c Dating vocabulary (crush, situationship, simp, sneaky link, roster, ick, OC/class/gym crush). Drafted as
      "Name a dating or crush term on CMU Sidechat" and then dropped: it is not CMU-specific, overlaps A4a, and the
      app prompt already has Yak Match and Missed Connections. The strongest terms went into A4a.
- **B. People and groups**
  - B1 Groups that get roasted: majors and colleges (CS/SCS, Tepper, IS, ECE, math, architecture), class years
    (freshmen, grad students, pre-college), Greek chapters (SAE, DG, SigEp, Phi Delt, Pike), campus types (theater
    kids, quant larpers, performative males, chuds), bodies (Student Senate, AB Tech, mods), outsiders (Pitt, tour
    groups). **PROMPT: group CMU students love to roast on Sidechat**
  - B2 Individual students and TAs by nickname: the largest leftover cluster. Dropped for privacy.
  - B3 Greek rankings and chapter feuds: dropped, because they would only repeat the live fraternity/sorority, Greek-term and slang prompts.
  - B4 Public figures (president, donors, speakers, politicians): they are on the live speakers, presidents and running-joke prompts. The politics thread was dropped as divisive and quick to date.
- **C. Everyday campus life**
  - C1 Senses
    - C1a Smells: manure/fertilizer, mulch, BO, weed, smoke, vape, smelly food in Hunt, eggs in exams, bathrooms,
      frat houses, wildfire smoke, Rev Noodle. **PROMPT: smell CMU students notice on campus**
    - C1b Sounds: fire alarms, bagpipes, Kiltie Band, construction, sirens, motorcycles on Beeler, fireworks,
      coughing, singing, lawn equipment. **PROMPT: sound on or around campus** (thinnest data of the set, see doubts)
  - C2 Crime and loss
    - C2a Theft: delivery orders, mobile-order pickups, packages, bikes/e-bikes, scooters, laundry and underwear,
      umbrellas, sleds, furniture, a ping pong table, a bench. **PROMPT: something that gets stolen**
    - C2b Lost items: the live x8 "people lose" prompt. Overlapping items (AirPods, chargers) are allowed on C2a only
      when students report them as stolen.
    - C2c Police and safety alerts: left to x9b-media's police-blotter prompt.
  - C3 Weather
    - C3a Snow activities: sledding (Flagstaff, Gates hill, Schenley, trays and cardboard), snowmen, forts, igloos,
      snow-day hopes, delivery in storms. **PROMPT: something CMU students do when it snows**
    - C3b Cold, gray and dark gripes and winter gear: on the x9-city prompts. Dropped.
  - C4 Health: freshman flu, the cough, food poisoning, strep, mono, COVID, allergies, swine flu in 2009.
    **PROMPT: illness or health scare that goes around campus**
  - C5 Inbox: FCE reminders, phishing, president's messages, alerts, housing, packages, advisor and housefellow emails,
    reply-all chains. **PROMPT: kind of email every CMU student gets**
  - C6 Downtime in class: Clash Royale, NYT and LinkedIn puzzles, chess, Yak Games, poker.
    **PROMPT: game played on a phone or laptop during lecture**
  - C7 Things always broken (elevators, vending machines, gym cables, Wi-Fi, Duo, Stellic): dropped as a near-dup of
    "Name something CMU students complain about".
  - C8 Annoying habits (slow walkers, phone calls on quiet floors, eggs in exams, PDA): dropped because the x8 running-joke prompt already has them.
  - C9 Fire alarms by building (Fairfax, Resnik, Morewood, NSH, frat houses): too small to stand alone, and the answers are just buildings. Folded into C1b.
- **D. Academics in the student voice**
  - D1 Dreaded or weed-out courses: 122, 213, 251, 210, 150, Concepts, Physics I, Calc 3, 225, 10-301, 15-410.
    **PROMPT: course students call a weed-out or the hardest** (see doubts)
  - D2 Exams, curves, check-ins, FCEs, grades: the live calendar/grading, syllabus and finals prompts cover these. Dropped.
- **E. Social life**: parties, darties, Wine/Blackout Wednesday, Halloweekend, mixers and formals are on the x9-life
  party and Greek-term prompts. Tickets for the Carnival concert, First Gen and Diwali are on the live buy/sell prompt. Dropped.
- **F. Substances** (vapes, Adderall, alcohol, nicotine pouches): frequent but dropped. Not for a daily game.

## Prompts written (all `proposed`)

| id | q | answers | gem |
|---|---|---|---|
| x9b-sidechat-slang | Name a slang word or phrase you see all over CMU Sidechat (not CMU-specific) | 39 | Clanker |
| x9b-sidechat-app-terms | Name a Sidechat or Yik Yak feature, game or term | 27 | Herd |
| x9b-sidechat-post-types | Name a kind of post you always see on CMU Sidechat | 27 | The lion is starting to be concerned |
| x9b-sidechat-stolen | Name something that gets stolen on or around CMU's campus | 23 | Underwear from the laundry room |
| x9b-sidechat-smells | Name a smell CMU students notice on campus | 23 | Wildfire smoke |
| x9b-sidechat-roast | Name a group CMU students love to roast on Sidechat | 26 | AB Tech |
| x9b-sidechat-snow | Name something CMU students do when it snows | 22 | Sled on a dining-hall tray |
| x9b-sidechat-weed-out | Name a CMU course students call a weed-out or the hardest class they took | 25 | 15-410 |
| x9b-sidechat-illness | Name an illness or health scare that goes around CMU's campus | 22 | Swine flu (H1N1) |
| x9b-sidechat-emails | Name a kind of email every CMU student gets | 25 | A reply-all chain |
| x9b-sidechat-phone-games | Name a game CMU students play on their phone or laptop during lecture | 26 | Yak Games |
| x9b-sidechat-sounds | Name a sound you hear on or around CMU's campus | 24 | The Beeler Street motorcycle |

## Leads for other prompts (not built)

- Live CMU slang prompt: squid (a Greek-life insult), "Phi Delhi", "Ivy Plus group", "Browntown".
- Live running-joke prompt (x8): Ken Griffin's $3B gift is already there. Possible additions: the "mog off", Wild/Whiteout Wednesday, the Scotty's order snatcher.
- Live "something you can order at a CMU dining spot": pink and blue raspberry lemonade (Au Bon Pain), Rev Noodle bowls, Buldak.
- Live "Name a CMU course by its nickname": "Concepts" and "PnC" are already in. "ICS" (15-213) could be checked.
- x9b-media police blotter: e-bike theft and delivery theft at Fifth and Clyde / Fairfax.
