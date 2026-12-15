# x9d-pop: pop culture with a CMU tie

Angle: pop-culture connections a student would enjoy, all CMU-centred. File: `research/db/x9d-pop.json`.
The owner's mid-run update said no Pittsburgh prompts at all, so this file has none.

Shape used most: **intersection** = (a genre or franchise everyone knows) x (CMU alum in it / CMU-born / filmed at CMU).
These are different games from the x9-minds prompts ("character played by an alum", "song/movie/show created by an alum").
The answers here are titles within one genre, not characters, and a cast credit counts, not only creating the work.
Some answers still overlap with those prompts. A reviewer should check that.

## Tree

- **Fictional CMU people**
  - Characters who studied at, taught at or got into CMU -> **PROMPT** `fictional-tartans` (17; gem Jaime Sommers, the Bionic Woman)
  - Works those characters appear in -> **EXPANSION** of live "movie, TV show... that features CMU" (+6: West Wing, NCIS, Bionic Woman, The Core, Half-Life: Decay, X-Men)
- **CMU-born things inside pop culture**
  - CAPTCHA (von Ahn, Blum et al.): image categories and task types -> **PROMPT** `captcha-asks` (24; gem: the scanned book/NYT words of reCAPTCHA v1)
  - Duolingo (von Ahn and Hacker): characters, features and stunts -> **PROMPT** `duolingo` (32; gem Duolingo Push)
  - Game-playing AI (Deep Thought, HiTech, ChipTest, Claudico, Libratus, Pluribus, BKG 9.8 at CMU) -> **PROMPT** `game-ai` (23; gem BKG 9.8)
  - Baymax / Big Hero 6 (CMU soft-robotics visit) -> folded into the Disney and superhero prompts. A Big Hero 6 character list was dropped: the CMU link is too thin.
  - Alice, ESP Game, Superliminal, World of Goo -> dropped (already on live "invented at CMU" / media prompts and x9-minds)
- **Alumni in genres (title prompts)**
  - Disney/Pixar -> **PROMPT** `disney-pixar` (19; gem Mulan (2020), with a Ming-Na Wen cameo)
  - Superhero -> **PROMPT** `superhero` (17; gem Batman '66 with Frank Gorshin's Riddler)
  - Horror -> **PROMPT** `horror` (19, mostly Romero and Patrick Wilson; gem The Amusement Park)
  - Crime/cop/legal TV -> **PROMPT** `crime-tv` (21; gem Columbo, via Bochco's "Murder by the Book")
  - Sitcom/sketch TV -> **PROMPT** `sitcoms` (18; gem The Simpsons, via Albert Brooks's Hank Scorpio)
  - Broadway shows an alum starred in -> **PROMPT** `broadway` (31; gem Hairspray, Michael McKean as Edna). **Flag:** "School of Drama alum" was cut as single-group. This prompt asks for shows instead: Hamilton, Wicked and Book of Mormon are known campus-wide. The owner should decide.
  - Sci-fi (Star Trek, Mandalorian, Halo) -> dropped: about 12 answers, and it overlaps the character prompt heavily
  - Medical drama (ER, The Pitt, Quincy) -> dropped: too small
- **Alumni bodies of work**
  - Stephen Schwartz songs -> **PROMPT** `schwartz-songs` (33; gem Butterflies Are Free, his first Broadway credit)
  - The Last of Us characters (Druckmann, ETC) -> dropped: the CMU link is too thin for the "CMU-centred" rule
  - Ted Danson / Josh Gad filmographies -> dropped (single-person lists overlap the character prompt)
- **Same-name**
  - Famous Scotty/Scottie or Scottish terriers -> **PROMPT** `famous-scotties` (21; gem Jock from Lady and the Tramp)
- **Requested but dropped**
  - Songs that mention CMU: none found. YouTube/TikTok creators from CMU: about 4 known (Lizzy Capri, Carter Sharer, Alex Su, Ali Spagnola), and students could not name them.
  - Podcasts, Jeopardy! clues about CMU, Super Bowl ads by alumni: no closed set of 16 or more. Duolingo's Super Bowl ad is an answer in the Duolingo prompt.
  - Video games with CMU in them: only Half-Life: Decay found (added to the expansion)
  - Warhol pop (live has his works; x9-minds has his circle); celebrity visitors and Carnival concerts (live) -> avoided
  - Mac Miller and Wiz Khalifa songs (Pittsburgh) -> dropped after the no-Pittsburgh update

## Sourcing notes
- Fictional alumni come from Wikipedia's "List of Carnegie Mellon University people", Fictional alumni section, plus the Smart People plot (Wetherhold, Hartigan, Missy Chin) and the Mean Girls 2 and Brian Kinney pages.
- Alumni ties and roles were checked against each person's Wikipedia wikitext: education field plus the role. Single-source: Sebastian Shaw (comics), Superman: Unbound, Annabelle Comes Home, The Lion King (Goldsberry as Nala), WALL-E (Robot Hall of Fame tie), Duolingo Chess, the Super Bowl ad, Lin, Falstaff, Friends Quest, Lingots, hearts, streak freeze, and the CAPTCHA classes taken from dataset lists (palm trees, tractors, taxis, boats, parking meters, hills).
- Corpus counts (r/cmu plus social) are low across the board because pop culture is rarely discussed in the CMU corpus. Names that collide with campus talk were not counted: West Wing (a dorm), "for good", "out there", cars and buses. Tiers are therefore judgement calls.
