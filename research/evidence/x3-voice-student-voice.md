# x3-voice: slang, complaints, housing, dining, websites, acronyms (2026-12-05)

DB file: `research/db/x3-voice.json`. Only `verified` answers ship. Per-answer quotes and URLs are in the db file;
this note gives the method, the tallies and the rulings.

## Method and sources

- **The Tartan, full text 2023-26.** the-tartan.org runs WordPress and its public REST API
  (`/wp-json/wp/v2/posts`) returned all 1,975 posts (2021-26) in 20 page requests. I grepped the full text locally for
  every candidate. That gave real counts and exact quotes without using the search budget. **Next agents should reuse this.**
- **The Tartan archive, 2005-20.** The Wayback CDX API listed 19,820 old thetartan.org URLs. I picked articles by slug
  (`room_selection`, `stress-culture`, `cmu-confessions`, `meal_plans`, `sio`, `etiquetteguide`, `traditions`...)
  and fetched them through `web.archive.org/web/<year>id_/`. This worked with 2 s spacing; bursts got throttled.
- **cmubuggy.org** also has a WordPress API (645 posts), which I mined for Buggy jargon.
- **Archived cmu.edu pages** through the Wayback Machine: dining plans from 2000-01 and 2015, the 2008 HUB registration
  page, the 2015 career site, the 2006 library page and the 2009 computing page.
- **Blocked:** reddit.com, old.reddit.com and the Redlib mirrors (JS challenge). Reddit appears only through search
  snippets. Instagram and TikTok searches found nothing usable. Her Campus and Unigo pages loaded.
- Web searches used: 18 of 25.

## Results (new answers)

| Prompt | Verified | Single-source | Alias suggestions |
|---|---|---|---|
| Slang | 14 | 6 | Sweeps on Buggy; Painting the Fence / Fence painting on The Fence |
| Complaints | 8 | 3 | Imposter syndrome on Mental health; Competitive complaining / Suffering Olympics on Competition; Chartwells / Food poisoning on Dining |
| Housing | 5 | 1 | Gender-neutral housing on All-Gender Housing; Housing license agreement on Housing Contract; Open cancellation period on Cancellation fee; Room selection number on Timeslot |
| Dining | 1 | 0 | Meal passes and Breakfast/Lunch/Dinner block on Meal blocks; Dining contract on Dining Plan Agreement; Green 1/Green 3 and Red 9 on the plan names; Fraternity house meal plan on House meal plan |
| Websites | 10 | 3 | Cameo on Library Search; Academic Audit Report on Stellic |
| Acronyms | 23 | 0 | sura and huray expansions |

**Slang (verified):** Donner Ditch, Maggie Mo, The Hill, Dear Old Tech, CFA Lawn, Steam tunnels, Guarding the Fence,
O-Week, Playfair, Raceday, Prelims, Stress culture, My heart is in the work, The Center.
Single-source: Club Hunt / Hunt Hotel, Dog Hill, Fish Tank, The Dungeon, Mini-Raceday, H&Less Stress.
Slang rises from 37 to 51 verified. I found no honest support for going past 60.

**Complaints (verified):** Gen eds, Nothing open late, School spirit, Gender ratio, Administration, Internships/recruiting,
Donner, Blackboard outages. Single-source: Nobody knows CMU (Central Michigan), Campus tours, Broken water fountains.

**Housing (verified):** Room retention, Pull-in, Block housing, Special-interest housing (all from the 2012-14 Tartan
Room Selection explainers), and The Hill. Single-source: Housing fair.

**Dining (verified):** Biweekly meals / meal plan period, the 14-day block cycle used until the 2010s. Otherwise the set
is essentially complete against current and archived official pages.

**Websites (verified):** Sidechat, r/cmu, CMU Confessions, CMU Maps, CS Academy, Computer clusters, The HUB website,
Online Registration (OLR), TartanTRAK, Shark machines. Single-source: ScheduleMan, Yik Yak, OMG CMU.

**Acronyms (verified):** CMUPD/UPD, RA, OC, HOC, FSL, JFC, UAA, PAC, WRCT, CMU EMS, SCC, CIA, ODR, FMCS, CES, ABP, AWU,
TOC, EOC, OLR, OURSD/URO, ISURG, ISURF.

## Concerns from audit-2026-12-04 that are now settled

- Slang, 'Sweeps': cmubuggy.org uses it in 27 posts ("the Sweeps chair", "Sweeps saying hi"). I added it as an alias suggestion.
- Slang, 'Blocks' may be stale: the current Dining page still says "Blocks/Meals (Meal Blocks)", and the Tartan used "meal blocks" in 2024. It is current, so no change.
- Dining, 'House meal plan' was unsourced: the archived 2001 Dining FAQ says "move into a fraternity house with a mandatory meal plan". It is now sourced.
- Acronyms, 'sura' and 'huray' had no expansions: cmu.edu/uro gives "SURA: Summer Research Apprenticeships" and "HURAY: Highway to Undergraduate Research in the Academic Year". I added both as alias suggestions. 'asa' is still open.
- Websites, 'Academic Audit' had only memory as a source: the 2008 HUB page lists "Academic Audit Report".
- Housing, 'Special interest housing' had been dropped as unconfirmed: the Tartan's official-style explainers for 2012, 2013 and 2014 all use it. It is now a separate historical answer, which a reviewer could merge into the themed-housing entry instead.

## Re-tier and remove

None. Nothing in the new data contradicted a live tier strongly enough to move it.

## Checks

I simulated merging every verified answer and every alias suggestion into the live prompts and ran judge() on the
result. There are no duplicate keys, no one-letter-typo collisions (the same test as in logic.test.js), and every new
name routes to its own answer. `node scripts/research-db.js validate` passes.

## Rejected

Each prompt's `rejected` array in the db file lists what was rejected and why. The main ones:
- 'Where fun goes to die' and 'Dramats': still no source.
- Event names such as Greek Sing and Lunar Gala: they belong to the traditions prompt.
- Duo as a complaint: no source.
- OLI and Fizz: no evidence that CMU students use them.
- KGB, GCC and CNBC: could not verify an expansion.
