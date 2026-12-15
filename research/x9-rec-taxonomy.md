# x9 rec: athletics, fitness, recreation, games and hobbies (taxonomy)

Researched 2026-12-13. Data: Sidechat, r/cmu posts and comments, CMU org Instagram, The Tartan archive
(including about 49 weekly "IM News" columns, 2005-2008, fetched from thetartan.org), TartanConnect club list,
cmu.edu pages (Cohon Center wellness facilities, Highmark Center opening story, School of Music, admissions).
Output: `research/db/x9-rec.json` (3 new prompts, 2 expansions).

Legend: **[PROMPT]** became a new prompt · **[EXP]** became an expansion of a live prompt ·
[drop: reason] considered and dropped.

## 1. Fitness and working out
- 1.1 Where students work out **[PROMPT] Name a place on or next to CMU's campus to work out or play sports** (24, gem: Batting cages)
  - Gyms: CUC Fitness Center ("UC gym", the main Sidechat gym topic), Tepper Fitness Center ("Tepper gym"), varsity weight room, dorm fitness rooms
  - Courts and halls: Wiegand Gym, Tepper Arena, Skibo field house, squash and racquetball courts, pickleball lines, tennis courts
  - Water: CUC pool and diving well
  - Studios: cycling studio, dance and GroupX studios
  - Fields and outdoors: Gesling Stadium and track, IM field, the Cut, Schenley Park, Schenley Oval, Flagstaff Hill, Junction Hollow Trail
  - Rejected: Pitt rec facilities (another school), Ascend (off campus), North Gym and Thistle Hall (demolished)
- 1.2 The Highmark Center (opened 2024) **[PROMPT] Name something inside CMU's Highmark Center** (25, gem: Rohr Intercollegiate Golf Training Facility)
  - Athletics: Tepper Arena, auxiliary gym, field house (old Skibo), batting cages, sprint lanes, sand pit, varsity weight room, locker rooms, sports medicine suite, Hall of Fame screens, trophy case, athletes' lounge
  - Health: UHS clinic, CaPS, pharmacy lockers
  - Wellbeing and faith: interfaith room, ablution rooms, contemplation nooks, Well-Being Lab, rooftop wellness garden
  - Other: Shake Smart, Tartan Room, bike storage, copper wall salvaged from North Gym and Thistle Hall
  - Possible overlap: the places agent owns buildings. This is in my slice because it is the athletics building; check that no other x9 file also proposes it.
- 1.3 Gym culture on Sidechat (pec deck, broken cables, gym hours, gym crushes, people not reracking) [drop: an equipment prompt ("Name a machine in the UC gym") would fit any college gym; the complaints are not a closed set]
- 1.4 GroupX classes (Zumba, kettlebell, HIIT, strength, cycling, yoga, kickboxing, dance) [drop: only about 8 sourced types; the schedule page is behind Cloudflare; too close to the cut P.E. prompt]
- 1.5 P.E. (69-xxx) courses [drop: cut prompt, do not revive]

## 2. Organized sports
- 2.1 Intramurals **[PROMPT] Name an intramural (IM) sport CMU has offered** (31, gem: Euchre)
  - Field: flag football, soccer and indoor soccer, softball, kickball, ultimate, cross country, track meet, golf
  - Court: basketball, foul shooting, 3-point shootout, volleyball (co-rec and 3-person), badminton, tennis, racquetball, squash, dodgeball, floor hockey, spikeball
  - Water: inner-tube water polo, swim meet
  - Table and card games: table tennis, pool ("team call pool"), foosball, darts, chess, spades, euchre
  - One-offs: fencing tournament, bowling, wiffle ball (GSA graduate summer league)
  - IM vocabulary (majors / intermediate / minors / women's divisions, IM Board, IM Office) [drop: too small for its own prompt]
- 2.2 Varsity and club sports [live: "Name a sport CMU has a varsity or club team in"; nothing new worth adding]
  - Club nicknames (Mr. Yuk, Money Mellons) [drop: only one team would know them]
  - Martial-arts and combat clubs (karate x3, taekwondo, wushu, MMA, grappling, HEMA, fencing, boxing) [drop: the live sport prompt already lists most of them]
- 2.3 Tartan athletics: venues, rivalries, conference [cut as broad. Narrower games tried:]
  - Venues: folded into 1.1 and 1.2 as answers
  - UAA schools [drop: cut, 8 answers]; opponents [live: "college CMU has faced"]
  - National titles, Hall of Fame athletes, coaches [drop: only athletes would know them]
  - Pro athletes from CMU [drop: too few for a list]

## 3. Outdoors, seasons, Pittsburgh recreation
- 3.1 The Cut when it's nice **[EXP] Name something you'd see on the Cut or the Mall** (+10: Frisbee, Spikeball, Picnics, People studying outside, Hammocks, Lawn games, Bagpiper, Kites, Slackline, Police dog demonstration). Fills the live prompt's empty upper tier.
- 3.2 Winter: sledding on Flagstaff and the Gates hill, snowmen on the Cut, snow days, skating at Schenley rink [drop: an open-ended set; snowmen already on the Cut prompt]
- 3.3 Skiing (Seven Springs, Hidden Valley, Laurel Mountain, Blue Knob, Wisp, Snowshoe, Boyce Park) [drop: generic Pittsburgh, weak student signal (under 5 mentions in the corpus), and a pgh slot is better spent elsewhere]
- 3.4 Hiking, trails, kayaking (Ohiopyle, Frick Park, the Heritage Trail, Venture Outdoors) [drop: overlaps the live park, Schenley and day-trip prompts; thin student signal]
- 3.5 Activity outings (climbing at Ascend and Iron City Boulders, bowling, escape rooms, arcades, Kennywood) [drop: thin student signal; Kennywood is a live prompt]
- 3.6 Pets and animals: pet therapy, therapy dogs, alpacas at de-stress events, dorm fish [drop: live "animal on campus" prompt covers it; dorm pet rules are too small a set]

## 4. Games and hobbies
- 4.1 Hobby and game clubs **[EXP] Name a CMU club for a game, hobby, craft or fandom** (+10 TartanConnect clubs missing from the live list: Social Deduction Club, Yarnivores, CMU Explorers Club, Witchcraft@CMU, Artist Alley Club, CMU Fishing Club, Carnegie Tech Radio Club, The Flying Club, Automotive Mechanic Club, Pickled Arts)
- 4.2 Video games and e-sports (League, Valorant, Overwatch, Smash, Minecraft server, osu!, rhythm games) [drop: CMU Esports' team list could not be verified (search results were Central Michigan), and the corpus has only single-digit mentions]
- 4.3 Board, card and party games (poker, mahjong, Magic, D&D, Catan, Codenames, mafia, chess, bridge, Go) [drop: generic, and the live club prompt already holds these; card games show up as answers in 2.1]
- 4.4 Puzzles: Puzzlehunt CMU, cubing, Wordle and NYT games (Wordle is mentioned a lot) [drop: Puzzlehunt is on a live prompt; NYT games are not CMU]
- 4.5 Games CMU programs or robots have played (chess HiTech and Deep Thought, backgammon BKG, poker Libratus and Pluribus, RoboCup soccer, Doom, Minecraft) [drop: about 10 answers; belongs to the research agent]

## 5. Music and arts participation
- 5.1 Instruments you can study at CMU's School of Music (faculty list: violin through tuba, harp, guitar, euphonium, saxophone, organ, voice, bagpipe) [drop: basically "name an instrument"; no gem, since bagpipe is the obvious tryhard and nothing rarer delights; leans toward the cut CFA prompts]
- 5.2 Dance styles of CMU dance groups (bhangra, raas, K-pop, salsa, tango, tap, West Coast swing, Chinese dance, ballroom) [drop: the live dance-group prompt already uses the styles as aliases, so it would be a near-duplicate]
- 5.3 Ensembles and bands (Kiltie Band, All University Orchestra, Wind Ensemble, Jazz) [live: music group prompt]
- 5.4 Crafts (knitting, crochet, origami, baking, photography) [covered by 4.1]

## Why fewer than 18 prompts
Most of this slice is not specific to CMU (gym machines, ski resorts, video games, instruments) or is already
covered by a live prompt (sports, hobby clubs, dance groups, animals, Schenley, parks). The three new prompts
are the nodes with strong CMU sourcing and a real gem. The rest are written down above so they are not
researched again.
