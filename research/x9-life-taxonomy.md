# x9 "life" taxonomy: social and everyday student life

Sources mined: CMU Sidechat (17.6k), CMU org Instagram (3.7k), r/cmu (posts + comments, last 3 years),
The Tartan archive, plus official pages (CMU Housing policies + What to Bring, FSL recruitment, ID Card Services,
Admissions student blogs, CMU News). Generator + counts: `research/db/x9-life.json` (category `x9-life`).

Legend: **[P]** became a prompt · **[E]** expansion of a live prompt · **[x]** dropped (reason)

## 1. Dorm life
- 1.1 What you may / may not have
  - Banned and restricted items (appliances, flames, pets, weapons, pools) **[P] banned-dorm-items** (gem: Bidet)
  - Allowed-with-limits items (compact microwave, small fridge, Keurig, fish tank) → folded into banned items as "over-limit" answers
- 1.2 What to pack / bring
  - CMU Housing essentials + extras, Admissions packing blog **[P] packing-list** (gem: CD player)
  - Winter gear for Pittsburgh **[x]** generic to any cold-weather college; thin corpus (puffer 3, Canada Goose 3); its core is in packing-list
  - Dorm decor (LED lights, tapestries, posters) **[x]** generic college; best items folded into packing-list
- 1.3 What is already in the room (furniture, fixtures) **[P] in-your-room** (gem: Safety rails)
- 1.4 Shared spaces in a hall (lounge, kitchen, laundry, pianos, front desk) **[P] dorm-common-spaces** (gem: Piano)
  - Laundry room specifics (lint filter debate, washers) **[x]** too small; lint filter already on live Sidechat prompt
  - Mailroom / SMC / packages **[x]** too small (<12 answers); SMC already a live housing term
- 1.5 Rules and RA/CA enforcement
  - Housing conduct rules (quiet hours, guests, inspections, hallways) **[P] dorm-rules** (gem: No shoes in the hallway)
  - What a CA/RA does (rounds, door decs, programs) **[x]** CA job description PDF unreadable; set not checkable
  - Room draw / room selection **[x]** dup of live "housing or res-life term"
  - Fire alarms (causes) **[x]** corpus names few causes (cooking, vaping, pulled alarm); mostly complaints, already on live Sidechat/complaints prompts
- 1.6 Roommates
  - Roommate-agreement topics and grievances **[P] roommate-conflicts** (gem: Mechanical keyboard, single-source)
  - Finding a roommate (Instagram, roommate profile) **[x]** dup of live housing term / orientation
- 1.7 Sleep habits (naps, all-nighters, nap spots) **[x]** nap spots belong to places agent; all-nighters on live finals prompt

## 2. Social life
- 2.1 Greek life
  - Recruitment/membership vocabulary (PNM, PPR, COB, bid matching, intake, line) **[P] greek-life-terms** (gem: Interest group)
  - Chapter names **[x]** live prompt
  - Greek Sing shows / Greek Week events **[x]** cut as single-group
- 2.2 Parties and nights out
  - Kinds of parties (darty, func, mixer, formal, Halloweekend) **[P] party-types** (gem: Craig Street Crawl)
  - Specific frat parties / which frat throws best **[x]** single-group and dates fast; privacy risk
  - Bars (Hough's) **[x]** places/Pittsburgh agents
- 2.3 Weekend activities
  - What students do Fri/Sat night **[P] weekend-nights** (gem: Shabbat dinner). Least closed of the set; kept lenient like the live finals prompt
  - Day trips **[x]** live PGH prompt
- 2.4 Dating and relationships
  - Dating apps / Yak Match / Missed Connections → folded into **[P] social-apps**
  - Date spots **[x]** places agent
  - Marriage Pact / Datamatch **[x]** no CMU evidence (0 hits)
- 2.5 Apps for talking to each other (Sidechat, Discord, GroupMe, WeChat, Hinge, Partiful) **[P] social-apps** (gem: Beli)
- 2.6 Holidays on campus (Diwali, Lunar New Year, Holi, Chanukah menorah, Eid, Mid-Autumn) **[P] holidays-on-campus** (gem: Día de los Muertos)
  - Cultural shows (Diwali Night, One Night in Beijing, Lunar Gala) **[x]** owned by traditions agent; Diwali Night kept as an alias of Diwali
- 2.7 Campus events by AB and others
  - AB Films / concerts / comedy **[x]** dup of live AB-committee, Carnival-concert and speaker/comedian prompts
  - Activities Fair **[x]** live tradition + orientation answer

## 3. Clubs and recruiting
- 3.1 How clubs advertise and recruit (Fence, chalking, tabling on the Cut, GBMs, Linktree, interest forms) **[P] club-advertising** (gem: The Bridge, the old org portal; also on the live websites prompt)
- 3.2 Club lists by type **[x]** live student-org prompts

## 4. Stuff and money
- 4.1 Free swag (career fair, clubs, university) **[P] free-swag** (gem: "Thank You, Bill" tumbler; note: "Thank You Bill cup" is an alias on the live free-stuff prompt)
- 4.2 CMU-branded merch from the University Store **[x]** store site blocked automated reads; generic (hoodie, mug) and overlaps swag
- 4.3 ID card uses (dorm access, meal blocks, library, Plaid Cash, Arts Pass) **[P] id-card-uses** (gem: Plaid Cash; note: Plaid Cash is also on the live dining-plan prompt)
- 4.4 Delivery and shopping apps (Grubhub, DoorDash, Weee!, Fantuan) **[x]** overlaps food agent; CMU-specific apps (Fantuan, HungryPanda) have 0-1 hits
- 4.5 Buy/sell **[x]** live

## 5. Wellbeing
- 5.1 Caffeine (Celsius, Red Bull, matcha, cold brew) **[x]** generic; corpus thin (Celsius 14 Sidechat, the rest under 5); coffee shops owned by food agent
- 5.2 Stress and coping **[x]** overlaps live health-resource and finals prompts
- 5.3 Emails that flood CMU inboxes (Timely Warning, FCE reminders, CBDR studies) **[x]** corpus too thin to verify most answers; revisit with an inbox sample

## Prompts produced (14 new, 0 expansions)
banned-dorm-items, packing-list, in-your-room, dorm-rules, dorm-common-spaces, roommate-conflicts,
greek-life-terms, party-types, holidays-on-campus, club-advertising, social-apps, free-swag, weekend-nights, id-card-uses
