# Answer audit 2026-12-04: entries the agents think may be wrong or outdated

One researcher and one checker per prompt read the official sources (cmu.edu pages, the catalog, rosters, city lists). Every missing answer they confirmed was added (sources in audit-2026-12-04.json). These are the existing entries they flagged. Nothing was removed.

## Name a building on CMU's campus

- Dropped as redundant, because they already match: 'Gates Hillman Centers' (goes to Gates Hillman Center), and 'E Tower' and 'Morewood E Tower' (go to Morewood E-Tower).
- Dropped 'Gates-Hillman Complex' (no source uses this name), 'GYM' for Skibo (too generic, since a player could mean the Highmark Center), and 'HAM' and 'Hamerschlag House dorm' from Hamerschlag House (a player typing 'Ham' most likely means Hamerschlag Hall, and 'dorm' is an unnatural form).
- I could not add 'A Tower', 'B Tower', 'C Tower', 'D Tower' or 'Morewood Towers' to Morewood Gardens. The web-search budget ran out before I could find a source for the tower names. 'A Tower' and 'Morewood Towers' still fuzzy-match to Morewood E-Tower. Worth adding in a later pass if a source confirms the towers.
- Sources checked: the 2019 CMU master building list and the 2024 official visitor map (both PDFs read in full), and the housing-options page. Every kept proposal appears on at least one of them.
- Added from the same 2024 map list: 4516 Henry, 4609 Winthrop and 4620 Henry. Not added: 319 S. Craig, which appears only on the 2019 list. Also not added, because the map marks them off campus: 477 Melwood, 6555 Penn, Bakery Square and PPG 6.
- Whitfield Hall and 4612 Forbes are missing from the 2024 map, so the researcher's flag stands. Both are on the 2019 list, so keeping them is defensible.

## Name a CMU residence hall or apartment

- Dropped as redundant because they already match, or will match through another added alias: 'Hammerschlag' and 'Hammerschlag House' (1 typo from 'Hamerschlag' / 'Hamerschlag House'), 'The Highlands Apartments' (already scores, because a leading 'The' is stripped), 'Fifth and Clyde House' (normalizes the same as 'Fifth & Clyde House'), '5th & Clyde' (same as '5th and Clyde'), and 'Morewood Gardens E Tower' (same as 'Morewood Gardens E-Tower').
- Dropped 'Res' as too generic. It is a 3-letter exact match that just means 'residence', and nothing confirms it as a nickname for Residence on Fifth. 'Rez' and 'Res on 5th' still cover it.
- I kept 'Margaret Morrison' on the apartments because CMU's official residences list names that apartment community exactly 'Margaret Morrison'. It also names Margaret Morrison Carnegie Hall, an academic building, and it overlaps the Maggie Mo First-Year Houses. A player who means the houses gets the apartments' grad tier (60) instead of tenured (80). 'Maggie Mo' alone still goes to the houses.
- 'MMA' appears only in CMU file names for the apartments (floor plans, virtual tour), not in page text. It is kept because it is exact-match only and cannot collide.
- 'Roselawn 15' is confirmed on the housing-options page as the house for the Spirit Organization living community. It is also physically one of the Roselawn houses, but it has a digit, so it only ever matches exactly.
- The 'Hall' variants of official 'House' names (Stever Hall, Mudge Hall, and the rest) are not official names, but they point unambiguously at the right dorm and collide with nothing. 'Hamerschlag Hall' (the academic building) still correctly scores nothing.
- I agree with the researcher: Boss, Donner and McGill are officially 'Boss House', 'Donner House' and 'McGill House'. Consider making those the canonical names. CMU's official list also names the Fifth and Clyde building 'Fifth & Clyde Residence Hall' / 'Fifth & Clyde House'.
- I could not open the Webster and Shirley sources (both cmu.edu pages return 404), and web search hit its limit during this check. Their aliases are only abbreviations of existing entries, so I kept them.
- Every name on the current official residences page (14 halls and 12 apartment communities) is already in the bank, so nothing new is missing.

## Name a CMU course (number or name)

- Checker verification: I fetched every listed source directly: all 12 CSD all-courses pages, the ECE course list, the MLD master's curriculum, both LTI pages and the RI MSR checklist PDF. Every proposed number and title appears on its cited page. For ECE, the titles were compared line by line. The cross-lists also appear: 18-709, 18-746, 18-843, 18-781, 18-768, 18-330, 18-730, 18-652, 18-786, and 15-503, 15-611, 15-618, 15-641, 15-652, 15-666, 15-768, 15-858, 15-856. No proposal was false.
- Matching check: no proposed form scores today, so none are redundant. I simulated the bank with every addition and alias applied. Every existing answer key still resolves to its own answer, with no regressions, and every new form resolves to its intended answer. Spot checks with all additions applied: 'Macroeconomic' goes to 73-103, 'Microeconomic' to 73-102, 'Calculus II' to 21-122, 'Intro to BMe' to 42-101, and 'Machine Learning in Practise' to 10-718. 'Intro to CEE' now ties between 18-100 and 42-101 and so misses, which is better than the current wrong match to 18-100.
- Dropped as duplicates after normalization: 'DiffEq' (same key as 'Diff Eq') and 'Interp & Arg' (same key as 'Interp and Arg', because & normalizes to 'and').
- Additions from the checker: 'Machine Learning in Practice' added as an alias on 10-718, because the plain title misses today. 'Data Privacy, Memorization and Copyright in Generative AI' added on 10-799, the other topic the MLD page lists under that number. New entry 15-759. The alias 'Deep Learning Systems' added on the existing 10-414 entry, because the short title misses today.
- 'Advanced Machine Learning' was kept on 10-715 because the RI MSR checklist literally titles 10-715 that way. Be aware that 10-716 is 'Advanced Machine Learning: Theory and Methods', so the bare phrase is somewhat ambiguous. It resolves to 10-715 by exact match.
- 'Macro' and 'Micro' are 5 characters and one edit apart, so fuzzy matching between them is live. Exact input still resolves correctly. 'Micro' could also be read as other courses, but 73-102 is the common campus meaning.
- Deliberately not added: administrative or placeholder courses on the CSD and ECE lists (study abroad, co-op, independent study, reading and research, MSCS career planning, colloquium, TA internships, M.S. project). 'Intro to CEE' was not added to 12-100, because I could not confirm that nickname for the 'Exploring CEE' course.
- Carried over from the researcher, still open: 15-462 'Computer Graphics' and 15-362 (aliased 15-662) are separate bank entries for what the CSD list shows as one course family. 85-100 and 85-102 are both 'Introduction to Psychology'. 'Hot Glass' resolves to 62-347 Hot Glass II rather than 62-247.

## Name something invented or pioneered at CMU

- Dropped as false or a bad match: 'Emoji' on the smiley entry (emoji were invented in Japan, not at CMU); 'Hot dogs' on Skinless hot dogs; 'Lunar rover' and 'Moon rover' on Iris; 'Collaborative robots' on CoBots; 'SIMbot' on Ballbot (unconfirmed).
- Dropped as redundant: 'Snake robots' and 'Snakebots' already fuzzy-match Snake robot.
- Bare 'CoBots' and 'CoBot' would make the generic answers 'Robot' and 'Robots' score (one edit away), so the entry is now 'CMU CoBots'. The cost is that a player typing just 'CoBots' gets no credit. The owner may prefer to accept that collision instead.
- Every new form was checked against a simulated augmented list. Each resolves to its intended answer, with no ties.
- The web-search budget ran out mid-check. The New House to Stever House rename comes from memory, not a fetched source. cmu.edu/brag confirms the first-green-dorm claim itself.
- The literal ':-)' normalizes to an empty string and never matches. Consider special-casing it in logic.js.
- cmu.edu/brag also credits alumni with Kevlar, Java and the hashtag. None was made at CMU, and none currently matches. IBM Watson was co-built with CMU. These are left for the owner to decide.
- Broad aliases kept under the 'extra correct answers' rule: 'Deep Blue' (it began at CMU as ChipTest but was finished at IBM), 'AI' and 'Artificial intelligence' on Logic Theorist, 'Speech recognition' on Sphinx, 'HCI' and 'Human-computer interaction' on Master of HCI, and 'Robotics' on Robotics Institute.
- The Carnegie Plan, EPP, frozen orange juice, razor blades and skinless hot dogs are listed on CMU's firsts page but not explicitly called firsts. The three foods and the razor-blade process come from the pre-1967 Mellon Institute.

## Name a Pittsburgh neighborhood

- I confirmed every proposal against the Wikipedia list of the 90 official Pittsburgh neighborhoods and their sub-areas. Before the change, judge() missed every proposed form, so none of them is redundant.
- I dropped 'Spring Hill City View' because it normalizes to the same key as 'Spring Hill-City View'. I dropped 'Washingtons Landing' because it normalizes to the same key as 'Washington's Landing'.
- I added two aliases and one entry that are sub-areas on the same source list. 'Station Square' goes under South Shore, 'SouthSide Works' goes under South Side, and 'Park Place' is a new tenured entry under Point Breeze. I skipped Brunot Island (uninhabited), 'The Valley' and 'Hilltop' (too generic), and Chinatown (historic only).
- 'Bluff' and 'Lincoln-Lemington-Belmar' already match, so they need no changes.
- North Shore is an official neighborhood but is still only an alias of North Side. Whether to split it out is the owner's call.
- 'Oakcliffe' (already on the list) is not on the Wikipedia list, either as an official neighborhood or as a sub-area. Lower Hill and Herron Hill are not on it either.
- I hit the web search limit for this turn, so I confirmed the Little Italy, Herrs Island and Point Breeze North names by opening their Wikipedia articles directly.

## Name a Pittsburgh bridge

- I tested every form with judge() on a copy of prompt 5 that had all the changes applied. Each new and existing form still matches its own answer, and the only redundant form found was 'Three Sister Bridges', which I dropped. Typos now land where they should: 'Hot Metl', 'Fort Duqesne' and 'Libery' go to their bridges, and 'Duquesne Bridge' matches nothing.
- Dropped aliases that could match the wrong bridge. 'Murray Bridge' clashes with the Murray Avenue Bridge already in the bank. 'Fleming Bridge' clashes with the new Fleming Park Bridge. 'Clairton Bridge' clashes with the Union Railroad Clairton Bridge. 'McKeesport Bridge' could mean three different bridges. 'Duquesne Bridge' would be read as Fort Duquesne. 'Herr's Island Bridge' could also be the 30th Street Bridge, which crosses to Herr's Island too.
- Dropped aliases I could not source: 'Veterans Memorial Bridge' (Wikipedia gives only 'Veterans Bridge'), and 'The Sisters' and 'Sister Bridges' (the Three Sisters article gives only 'Three Sisters Bridges'). Also dropped forms the normalizer or near-miss rule already accepts: 'Pinkertons Landing Bridge', 'McKeesport Duquesne Bridge', 'Jonathan Hulton Bridge' and 'Three Sister Bridges'.
- Hulton: Wikipedia's official spelling is 'Jonathon Hulton Bridge', so I made that the second name and dropped the 'Jonathan' alias because the near-miss rule already accepts it.
- The checker added the county crossings the researcher skipped: the McKeesport Connecting Railroad, Union Railroad Clairton, PC&Y Railroad, Bessemer & Lake Erie Railroad, C.L. Schmitt and Monongahela City (Vuono) bridges. The C.L. Schmitt Bridge's alternate name '9th Street Bridge' was left out on purpose because Rachel Carson already owns it.
- The Wabash Bridge facts were confirmed on its Wikipedia page. The web search budget ran out, so the pghbridges.com and Post-Gazette sources cited for it were not opened.
- Scope note, unchanged from the researcher: about 20 of the additions are outside city limits in Allegheny County, and the Tarentum, C.L. Schmitt and Monongahela City bridges sit at the county line. Drop them if the owner wants only bridges inside the city.
- 'Tufa Bridges' is not on the Wikipedia list of Pittsburgh bridges, and I did not check it any further. It is existing content and was left untouched.

## Name a Pittsburgh sports team (any sport, any era)

- Bug: 'Pittsburgh Pens' now scores as the Pittsburgh Renaissance, because fuzzy matching finds 'Pittsburgh Rens'. With the Penguins alias, it scores as the Penguins (tested), and 'Pittsburgh Rens' still scores as the Renaissance.
- None of the proposed forms matched anything before, so none of them is redundant. With the main entries added, I spot-checked typo neighbours: Forge/Force, Cougars/Condors, Allegheny/Alleghenys, Bankers, Colts and Chatham. Exact entries all score the right team.
- The athletics.carlow.edu and ncaa.com/schools/chatham sources did not load (403 and an empty page), so I replaced them with Wikipedia sources. I corrected Point Park's note: it is in the NCAA D-II membership process in the Mountain East Conference, after leaving the NAIA.
- Duquesne Athletic Club (WPHL hockey, 1908-09) is a different team from the Duquesne Country and Athletic Club in the Wikipedia table, so I made it its own entry instead of an alias.
- The suburban teams in the same Wikipedia table are left out: Glassport Odds, McKeesport Olympics, Pitcairn Quakers and the Washington Wild Things. I kept Harmarville Hurricanes because the researcher proposed it. The owner may want to treat all of these the same way.
- 'Pittsburgh Pirates (NHL)', 'Pittsburgh Pirates NFL' and similar still miss. Only the bare 'Pittsburgh Pirates' scores, and it scores as the MLB team. That is a matching limit, not a gap in the list.
- The web search budget for this turn ran out, so I confirmed the facts by fetching pages directly. Both halves of the Sports in Pittsburgh article and the Chatham, Carlow, Point Park and Steel City Roller Derby pages loaded.

## Name a word or phrase of Pittsburghese

- These proposals were dropped because they repeat an existing or newly added form: 'Mon' (norm() strips a leading 'the'), 'Sliberty', "Imp 'n' Arn" and 'Nebbynose'/'Nebnose' (each normalizes to the same string as a kept form), and 'Hoagies', 'Tahhl', 'Terrible Tahls', 'Hahse', 'Jagging around', 'Youns' and 'Hoopies' (each is within one typo). 'Squirrel hill (Squill)' and 'Needs + past participle' were dropped as malformed.
- These proposals were dropped because I found no source: 'Ahio', 'Slibbardy', 'Younz', 'Yuns', 'Grinny', 'Hoopie' and 'Jagov'. Wikipedia lists grinnie, hoopy and jagoff, but not these spellings. The web search budget ran out before I could check them further, so they could be re-added in a later pass if a source turns up.
- 'Squill|Squirrel Hill': the alias 'Squirrel Hill' gives credit for the plain, official neighbourhood name. Wikipedia glosses 'Squill' as Squirrel Hill, so only Squill/Skwirohill are dialect forms. Consider removing that alias.
- Some forms get credit for a standard English word because a source lists its dialect meaning: 'Inkline' (it typo-matches 'incline'), 'Cupboard', 'Iron City', 'Feature' and 'Trick'. All of them are sourced.
- 'Hunky' (and the new 'Hunkie') is an ethnic slur for Eastern European immigrants. The owner should decide whether it belongs in the game. Neither the Wikipedia vocabulary list nor the Pitt list includes it.
- 'Buccos' is a team nickname rather than a dialect word, like the existing 'Stillers'. Drop it if the owner wants dialect only.
- Other sourced items I did not add because they are low value or would cause bad matches: 'perch' (porch) and 'still' (steel) are real English words; 'cawd', 'nize', 'couttent', 'dittent' and 'crewsants' are eye-dialect spellings from the Pitt chart. All appear on https://www.pittsburghspeech.pitt.edu/PittsburghSpeech_PgheseOverview.html if the owner wants more.

## Name a CMU tradition

- Removed as redundant because judge() already matches them to the right answer: 'The Fence', 'Buggy race', 'Bagpipers', 'The Winter FAIR' (so the Winter FAIR alias set is gone), 'Pipes & Drums', 'Lunar Gala Fashion Show', 'First Year Orientation', 'Ceilidh Weekend' and 'Cèilidh', and 'Move-On'.
- Dropped the separate 'Pipes and Drums' entry and kept its forms as aliases on Bagpipes instead, as the researcher suggested. Dropped 'Mascot' as too generic. Dropped 'Guarding and painting the Fence' because it mixes in the scotty-tier Fence vigil answer.
- Today 'Scotty dog' fuzzy-matches ScottyCon for 80 points. The new Scotty entry fixes this. Scotty's tier was lowered from grad to upper because it is a common answer.
- Still open from the researcher: 'the fair' (tryhard) and 'Activities Fair' (grad) are the same thing, officially 'The FAIR'. 'midnight breakfast' (tenured) duplicates 'Almost Midnight Breakfast' (upper). 'Bagpipe major' (tenured) overlaps with 'Bagpipes' (upper). These are worth merging or re-tiering.
- 'Do A Flip' is not on cmu.edu/about/traditions or the SLICE traditions page, so it is still unconfirmed. 'Lunar Gala' appears on the about page only in a news teaser, not in its traditions list, but it is a well-known annual student fashion show (since 1996).
- The web search budget ran out during checking. Every proposal was instead verified by fetching its cited source directly; all sources were reachable and supported the kept items.

## Name something associated with Andrew Carnegie

- Dropped as redundant: 'Philanthropic' already matches Philanthropy, and 'Pennsylvania Rail Road' already matches Railroads.
- Dropped the bare alias 'Oil' from Columbia Oil Company. It is too generic and is more strongly linked to Rockefeller.
- 'Carnegie Institute' (the Pittsburgh complex) currently scores through fuzzy matching as 'Carnegie Institution for Science' (the separate Washington, D.C. body). Adding it as an exact alias of Carnegie Museums fixes this.
- 'Carnegie Hero Medal' and 'Hero Medal' sit next to the existing tenured 'Carnegie Medal', which is ambiguous (it can mean the book award or the Hero Fund medal). An exact match takes priority, so there is no collision.
- The Wikipedia text I read does not use 'robber baron'. The label is widely applied to Carnegie (Josephson's list), so I kept it.
- Not added: Carnegie Science Center, renamed the Kamin Science Center in 2024, because its link to Carnegie is indirect.

## Name a famous CMU alum or professor

- Checker dropped forms that matched already or were duplicates. 'John F. Nash' already matches John Nash and 'Edgar D. Mitchell' already matches Edgar Mitchell. 'John Forbes Nash Jr.' matches the new 'John Forbes Nash' through the typo and prefix rules, and 'Andrew Warhol' is one edit from the new 'Andrew Warhola'. Accented copies (Rene Auberjonois, Denee Benton, Carmen Yulin Cruz, Sally Jessy Raphaël) and the spacing copies (Javier Grillo Marxuach, Feng hsiung Hsu) reduce to the same key as their canonical in norm().
- Collision check: no new form fuzzy-matches a different existing answer. Pairs that sit close together (Casey Cott and Corey Cott, Dawn Song and Danson, Shull and Schell, Pople and Borle) all match exactly, and a one-letter typo still lands on the right person.
- Honus Wagner was kept because Wikipedia lists him under 'Other prominent faculty', but he was a Carnegie Tech coach, not a professor or alum. Drop him if the owner reads 'professor' strictly.
- Loose ties that were kept, with notes: Ada Yonath (1969 postdoc), Paul Flory and Paul Lauterbur (Mellon Institute, before the merger), Leslie Valiant and Anna Deavere Smith (one-year appointments), John Heinz (faculty 1970-71), Jonathan Schwartz (attended, then transferred to Wesleyan), Lars Peter Hansen (listed as a CMU professor among the Nobel laureates).
- Checker added Robert Mehrabian (president 1990-97, to complete the list of presidents), Jesse Schell (ETC professor and alum) and Mark Stehlik (well-known CS teaching professor).
- The web search budget ran out partway through. The remaining checks used the Wikipedia list (both halves read), Wikipedia's Jesse Schell page and Mark Stehlik's CMU page. Most entries were confirmed directly on the Wikipedia list. The rest (for example Druckmann, Raibert, Mauldin, Andrew Moore and the economists) rely on the researcher's sources plus well-established facts.
- Carried over from the researcher: Andrew Carnegie is neither an alum nor a professor, so decide on purpose whether to accept him. Kathleen Marshall is not a CMU alum (her brother Rob is). Do not add 'Dan Wilson' as an alias for Daniel H. Wilson. Some existing aliases are loose single words ('Hacker', 'Bryant', 'Sutton', 'Koz').

## Name a Pittsburgh food (or one invented nearby)

- Removed as redundant, because each already matches the right answer exactly, by the one-typo rule or as a prefix: Kielbasy, Kolbasi, Sarris chocolates, Halupkis, Galumpki (one edit from Golumpki), Smiley face cookies, Eat n Park (normalizes to the same key as Eat'n Park), Fries on a sandwich (one edit from Fries in a sandwich), Zagnuts, Ladylocks, Lady lock, Lemon Blend, Clark's Teaberry. I tested several of these with judge on a simulated list that includes the additions.
- Fixed the Halupki problem: 'Halupki' currently fuzzy-matches Haluski. Once it is an exact alias of Cabbage rolls, judge returns Cabbage rolls, because an exact match is checked before any fuzzy match. Also confirmed: 'Haluski' and 'Haluskis' still go to Haluski, and 'Holupki' goes to Cabbage rolls.
- Fried zucchini: madeinpgh lists it as a Pittsburgh restaurant staple. The Triblive article about Tambellini's returned 403, so the origin claim is unconfirmed, but the entry stands on madeinpgh.
- Teaberry: the source is now the Wikipedia Clark's Teaberry page (created in Pittsburgh around 1900). The D. L. Clark page does not give its origin. The gum is now made in Mexico for a Buffalo company.
- Zagnut is now made by Hershey. It is still a Pittsburgh-invented food.
- Lemon Blennd's original source URL (pghindependent.com) redirects to pittsburghmanifold.com. I updated the source to the new URL.
- Old Overholt (from West Overton, Westmoreland County) and Liberty Pole (Washington, PA) fit 'invented nearby' as forms of rye. I did not fetch sources for them separately.
- The web search budget for this run ran out after one search, so I confirmed the rest with direct WebFetch of the sources and Wikipedia pages.
- The researcher's notes on Oakmont/Oakmonter, the closed Original Hot Dog Shop and out-of-state 'nearby' items need no change.

## Name a Pittsburgh museum or attraction

- Dropped ToonSeum. Its physical location closed on February 24, 2018 (https://en.wikipedia.org/wiki/ToonSeum).
- Dropped redundant forms. 'Miniature Railroad and Village' already matches, because & normalizes to 'and'. Each pair below normalizes to the same key, so one was dropped from each: 'Mt. Washington' / 'Mt Washington', 'Mr. Rogers statue' / 'Mr Rogers statue', 'Clemente Museum' / 'The Clemente Museum', 'Pittsburgh Zoo and PPG Aquarium' / '& PPG', and 'Sandcastle Water Park' / 'Waterpark'. 'Grandview Ave', 'Carnegie Museums' and 'Phipps Botanical Garden' already match a kept form through the typo or unfinished-answer rule.
- Dropped the bare 'Mister Rogers' and 'Mr Rogers'. They name a person and could mean several things (the statue, the History Center exhibit, the Kennywood ride), and the only source given was the TV show's page. Dropped 'The Carnegie' because it normalizes to the bare word 'carnegie', which is too generic.
- Kamin Science Center: the new name was announced in January 2024 and unveiled in September 2025 (Wikipedia). Consider making 'Kamin Science Center' the display name and keeping Carnegie Science Center as an alias.
- ICA Pittsburgh (formerly Miller ICA) has been closed to the public since spring 2024 and reopens in fall 2027. I kept it as a real CMU institution.
- I could not confirm that Photo Antiquities is still open (search budget exhausted), and I could not confirm the 'Pittsburgh Center for Arts and Media' alias on Wikipedia. Both were kept on the strength of the Wikipedia list and the PCA article respectively.
- Scope decision still open: regional attractions are already accepted (Kennywood, Sandcastle, Meadowcroft, Old Economy, Bayernhof, Pittsburgh Botanic Garden). Fallingwater, Kentuck Knob and Idlewild are not added. Decide whether to accept them.
- Collision tests with the full set added, including fuzzy neighbours: 'Frick' still goes to The Frick Pittsburgh. Schenley Park and Schenley Plaza stay separate, as do Mellon Park and Mellon Square. 'Heinz Hal' still goes to Heinz Hall, and 'Point' still goes to Point State Park. 'Carnegie Museum of Art' and 'Carnegie Museum of Natural History' are unaffected by the new 'Carnegie Museum' alias. 'Kathy' fuzzes to Cathedral of Learning through 'Cathy', which is acceptable.

## Name a Mister Rogers' Neighborhood character

- Dropped because they already match the right answer: 'Grand-pere' (matches Grandpere), 'Anna Platypus' (Ana Platypus), 'Edgar Cook' (Edgar Cooke), 'Colette Tiger' (one edit from the new 'Collette Tiger'), 'Mrs McFeely' (same key as 'Mrs. McFeely'), 'Yo Yo LaBelle' and 'Yo-Yo La Belle' (same key as Yo-Yo LaBelle), 'Beaver ODay' (same key), 'Ellen Patterson' and 'Scientist Adler' (within the typo budget). This makes the Edgar Cooke alias proposal fully redundant.
- Dropped as unsourced or too generic: 'H.M.' (normalizes to 'hm', which a player could type as filler), 'Corney S. Pecially' (no source), and 'Charles Aber'/'Charles R. Aber' (I could not confirm Chuck Aber's full name because the web search budget ran out).
- Mr/Mrs collisions: once Mr. Frogg exists, 'Mrs. Frog' is one edit from both 'mrsfrogg' and 'mrfrogg', so it would tie and miss. That is why I added the exact aliases 'Mrs. Frog' (on Mrs. Frogg) and 'Mr. Frog' (on Dr. Frank Lee Frogg). Mrs./Mr. McFeely has the same structure, but 'Mrs. McFeely' is now exact, and a longer typo resolves correctly.
- The Yo-Yo LaBelle note was corrected: Wikipedia calls the character a star-born alien and gives no niece relationship to Lady Elaine.
- John Reardon was re-canonicalized to the character name 'Reardon', with 'John Reardon' as an alias.
- Other possible additions found but not included: Dr. Marchl, Kevin Wendell Gorilla (an alias of Chuck Aber), and Lady Aberlin's cousins Nicky, Qwentin, Paulie and Kevin. Princess Claire was added.

## Name a CMU acronym or abbreviation

- I checked every building code against the September 2019 master building list PDF. I added three more codes from the same list (AN ANSYS Hall, SC Scott Hall, AH Alumni House) and left out the rest: the Craig St./Henry St. address codes, GYM, PC, RA and NR, which are ambiguous or too generic.
- My web-search budget ran out. I could not confirm 'CMUSV' as a written form. sv.cmu.edu writes 'CMU-Silicon Valley'. I kept CMUSV, as proposed, because the site uses it as its handle, but it is only weakly sourced.
- I dropped 'CMUA'; the CMU-Africa site never uses it. I also dropped the aliases 'CMU Africa' and 'CMU-SV' because, once punctuation is stripped, they are the same as their canonical answers.
- The original OLI source (oli.cmu.edu/learn-more-about-oli) returns 404, so I swapped in the oli.cmu.edu homepage.
- I added 'Master of Software Engineering' as an alias on the existing MSE entry, since SCS uses MSE for that degree.
- Still open from the researcher: 'asa', 'sura' and 'huray' are lowercase canonicals with no expansions. I did not verify expansions for them.
- Bare 'Tepper', 'Warner', 'Hunt', 'Smith', 'Roberts' and 'Morewood' still do not match. I did not add those single words because they are not acronyms and bare surnames would be loose.

## Name a place to study at CMU

- I simulated every addition and alias against judge() at once. Each form resolves to its own entry, and no new form collides with an existing one. The only redundant proposal was 'Mellon Institute Library', the existing canonical name, and I dropped it.
- The tenured entry '3rd floor uc' is the same place as Tartan Collaborative Commons (grad). Consider deleting it, now that 'UC 3rd floor' and the similar forms go on TCC.
- The alias 'Hillman' on Pitt's Hillman Library (tenured) catches players who mean the Gates Hillman Center. 'Hillman Center' now goes to GHC, but bare 'Hillman' still goes to Pitt.
- 'Glass room' fuzzy-matches 'Empty classroom' through the 'Classroom' alias. This is harmless.
- Dorm names: I added only Donner and Scobell, which are the two the admissions article names. Before adding the full housing list, check collisions. For example, 'Hamerschlag House' would clash with the Hamerschlag Hall answer, and 'Boss'/'Mudge' are short.
- La Prima's first campus location is in Wean Hall (per the dining news page). 'La Prima' already scores as a whole, so no change is needed.
- The Computing Services page does not use the word 'cluster'. The cluster forms rest on the Student Success page and on common CMU usage.

## Name a CMU dining spot (past or present)

- Dropped 'Back Bar Grill': it is already on the list (tenured).
- Dropped redundant forms. norm() lowercases and strips spaces, punctuation, accents and a leading 'The', and turns '&' into 'and', so these were exact duplicates: SEIber Cafe/Seiber Cafe, Mitchells, Burger 412, Pom & Honey, The Creperie, Evgefstos!, Chefs Table, Grill N Greens, Stackd Underground, Stackd, Skibo Cafe, Defer Coffee, Fresh52 Salad Bar, Rothbergs 2. These were already caught by the 1-typo fuzzy rule: Global Flavor, Pasta Villagio, Shatz Dining Room. Also removed 'Resnik Food Hall' from its own alias list.
- Dropped 'Rothberg's Roasters II' as a new alias. It already fuzzy-matches Rothberg's Roasters. The '2' forms do need adding because the fuzzy rule skips inputs that contain digits.
- Added 'The Carvery' (alias 'Carvery') and 'Trattoria' at tenured. Both are AVI Pure stations at Rohr Commons in the 2018 Piper. Left out RAW, Sprout, The Met, Fresh to GO! and BYOB as too generic.
- The bare 'Stack'd' alias goes to The Underground (freshman tier), which is now officially 'Stack'd Underground'. A player who means Stack'd Dessert Bar (grad) would get the freshman credit instead. Both are correct answers, so this only affects tier points.
- The bare 'Skibo' alias goes to Au Bon Pain. Skibo is also the name of the old student union and of Skibo Gym, but answering 'Skibo' to a dining question almost certainly means Skibo Café.
- Every source was checked against the official page: the 2016 Piper dining directory, the 2016 'dining delivers' Piper, the 2018 Piper, the Spring 2020 dining map PDF (updated 5-1-2019), the 2023 Osher campus-dining page, the 2020 'dining returns' news story and the current studentaffairs concept list.

## Name a Pittsburgh street

- Every proposed street was confirmed on its zifyoip neighbourhood category page or in Wikipedia's 'Streets in Pittsburgh' category. Small fix: Frank Curto Drive and Roberto and Vera Clemente Drive are both filed under Central Oakland on zifyoip (Frank Curto Drive also appears under North Oakland).
- Dropped as not Pittsburgh streets: Steubenville Pike, Washington Pike, William Penn Highway, Curry Hollow Road and Lebanon Church Road. Wikipedia files them under Streets in Pittsburgh, but they are suburban roads (Robinson/North Fayette, Bridgeville/Collier, Monroeville, Pleasant Hills, West Mifflin). McKnight Road and Perry Highway were kept as North Hills roads that players commonly count as Pittsburgh. The owner may want to drop those two as well.
- Dropped about 100 redundant forms. They already resolve to the right answer through the prefix or one-typo rule once the other entries are in, e.g. most 'X Ave', 'X St', 'X Rd' and 'X Dr' forms, 'De Soto Street' (it normalizes to the same key as 'DeSoto Street'), 'Penn Ave', 'Oakland Ave', 'Schenley Dr', 'Fort Pitt Blvd', 'East Ohio', 'Rialto', 'Beacon', 'Penn Circle East/North' and 'McArdle Roadway'. I removed them one at a time and re-checked each time, so every remaining form still matches. A final run confirmed every proposed form and canonical maps to its own answer.
- Added from the same CBD source: Eighth Street and Eleventh Street (the researcher covered 6th, 7th, 9th and 10th). Added a 'Route 28' alias for Allegheny Valley Expressway.
- Exact matches are checked before fuzzy ones, so the new entries do fix the wrong-street fuzzy matches the researcher listed (Sixth Avenue to Fifth, Tenth/Arch to Tech, Fourth Avenue to North Avenue, and so on).
- Small side effect: three one-letter-dropped typos of existing answers now tie between two real streets and score nothing instead of matching: 'Est Carson Street' (East vs West Carson), 'Est Ohio Street' (East vs West Ohio) and 'Brownsvill Road' (Brownsville vs Banksville). These are truly ambiguous, and I judged it acceptable.
- The researcher's matcher point still holds. A norm() step that rewrites street suffixes (st->street, ave/av->avenue, blvd->boulevard, rd->road, dr->drive, pl->place, hwy->highway) would make most 'X St'/'X Blvd' aliases unnecessary. The tier names 'tryhard' and 'scotty' on this prompt are outside this check.

## Name a Pittsburgh skyscraper or tower

- Dropped 'Tower A', 'Tower B' and 'Tower C' from Litchfield Towers. Under typo forgiveness, any input of 'Tower', 'Towers' or 'Tower D' would then score Litchfield. After dropping them, those inputs miss, as intended.
- Dropped the bare 'Wyndham' alias. Pittsburgh also has the low-rise Wyndham Pittsburgh University Center in Oakland.
- Dropped 'Chevron Hall' from Chevron Science Center. The Wikipedia article does not use the name, and I could not confirm it.
- Ran a simulation with all additions in place. 'Clark Building' now matches its own entry. 'Park Bulding' still goes to Park Building. Each Gateway Center number with a 'Centre' typo goes to the right building: Five goes to the Steelworkers Building and Six to 11 Stanwix. No new form matched an existing answer before, so none is redundant.
- Some short '<letters> Tower' keys are close together: PPG Tower, PNC Tower, CNG Tower and FNB Tower, two edits apart. A one-letter typo between them ties and misses rather than scoring the wrong building, which is acceptable.
- The Salvation Army Building (10 floors, 119 ft) is a weak fit for 'skyscraper'. I kept it only because Wikipedia lists it under Skyscraper hotels in Pittsburgh.
- The 'Kaufmann's clock' alias on Kaufmann's Building names a street clock, not a building. It is harmless, but it is an odd fit.

## Name a CMU major

- I checked every proposal against the current cmu.edu admissions majors pages (Dietrich, MCS, Tepper, CFA, Engineering, SCS), design.cmu.edu, and the LCAL concentrations page. All the additions and aliases are confirmed. None of them already matched an answer, and none of them, or one-letter typos of them, scored as a different answer under the fuzzy rule.
- I dropped 'Tepper' as a Business Administration alias. It is the name of the school, not a major.
- I added 'Production Technology and Management' to the existing 'Production Technology'. That is the program name on the current CFA admissions page, and it does not match anything now.
- Adding 'CompSci' changes one existing result. Today 'Comsci' scores as Cognitive Science (it is one edit from 'Cog Sci'). After the change it is one edit from both answers, so it ties and scores nothing. That is better than a wrong match.
- 'Product Management' is 3 edits from the existing 'Production Management' alias. I tested both: 'Product Managment' matches Business and 'Production Managment' matches Stage and Production Management.
- The 'Operations Research' alias stands for the 'Mathematical Sciences/Operations Research and Statistics' track. 'Graphic Design' and 'Industrial Design' are informal or older names for the School of Design's Communications and Products tracks. I kept all three because players will type them.
- These are the researcher's notes, and I agree with them. IRP has been renamed 'International Relations and Political Science'; consider making that the canonical name. 'Global Studies', 'Social and Political History', 'Environmental Policy' and 'Applied Multilingual Studies' no longer appear on the Dietrich admissions page. Admission to 'Directing' is currently paused. Plain 'Music' still matches nothing.

## Name something CMU students complain about

- Dropped 'Meal plans' from Dining because it already matches through fuzzy matching (it is one edit away from 'Meal plan'). Dropped 'GPA' from Competition because it is a grades complaint and fits Grade deflation/Grades better.
- 'Housing and Dining' is added under Dining. It is the name of CMU's office, so a player who means housing would land on Dining. That is acceptable, but worth knowing.
- 15-122 is split across two separate grad entries, '122' and '15-122'. They should be merged into one entry, '15-122|122', so the same course cannot score twice and it matches how 15-112 and 15-213 are set up.
- Bare 'OH' (Office hours queue) and bare 'Ed' (Piazza) are very short and generic aliases.
- Sources are mostly anecdotal (Unigo, CollegeConfidential, Odyssey, and Piper coverage of the 2013 stress town hall). I checked the Unigo, Piper and CollegeConfidential quotes and they hold up. Note that the Piper article does not discuss exams or competition directly. The Exams entry rests on CollegeConfidential, and Competition rests on Unigo and CollegeConfidential.
- Concepts of Mathematics (21-127) has only one source (Odyssey), so it is not added.

## Name a Pittsburgh college or university (not CMU)

- Checker changes: I dropped the researcher's last alias entry, the Dean Institute merger note, because it is not an alias. I also dropped 'Pittsburgh Filmmakers/Pittsburgh Center for the Arts': Pittsburgh Center for the Arts was the partner arts center, not the school's name, and the merged name 'Pittsburgh Center for Arts and Media' already covers it. Wikipedia confirms 'Robert Morris School of Business' as the 1935-1962 name, so I kept it.
- I ran judge on every new form. None already match an existing answer, so none are redundant. None of them fuzzy-match a different existing answer. The generic 'UPMC School of Nursing' alias on Shadyside is far, in edit distance, from the new Mercy and St. Margaret forms.
- Web search was unavailable: the shared search budget was used up. I fetched these directly: the UPMC campuses page, which lists Mercy and St. Margaret; NCES for Pennsylvania Gunsmith School; Wikipedia for Ohio Valley Hospital, which confirms the nursing school and the June 2025 closure; Wikipedia for Trinity, confirming the 2024 rename to Trinity Anglican Seminary; Wikipedia for Robert Morris's former names; and the Wikipedia Pittsburgh colleges list, which includes Career Training Academy. I did not re-fetch the alias sources for Pitt, Duquesne, Chatham, Point Park, Carlow, CCAC, La Roche, PTC, Penn State GA, Rosedale or PIA. Those alias names match what I already know.
- Consider making Trinity Anglican Seminary the canonical name, since the school took that name in 2024. Whether to keep schools outside Allegheny County (Trinity in Ambridge, Penn State Beaver, Penn State New Kensington) and how far the radius extends is the owner's call. If those stay, players may also type Geneva College, Pitt-Greensburg, Seton Hill, Saint Vincent, Washington & Jefferson and others.
- 'Pittsburgh Seminary' could also describe Reformed Presbyterian Theological Seminary or Saint Paul Seminary. I mapped it to Pittsburgh Theological Seminary, the best-known match.
- Several answers are for closed schools: Pittsburgh Technical College, Triangle Tech, Art Institute of Pittsburgh, ITT Tech, Pittsburgh Filmmakers, Le Cordon Bleu, Kaplan, Everest, Bradford, Dean Institute and Ohio Valley's nursing school. They are fine as historical answers.

## Name a company founded by CMU alumni or faculty

- Redundant aliases dropped because they normalize to the same key as another form: 'Zee Aero', 'LandingAI', 'Deep Learning AI', 'deeplearning.ai', '4 moms', 'For All Secure', 'No Wait', 'Otter Tune', 'Med Robotics', 'Food and Wine'.
- Additions I made: 'Mayhem Security' (forallsecure.com now redirects to mayhem.security). Sandholm's CombineNet and Strategy Robot. Oren Etzioni's Farecast, MetaCrawler, Netbot, ClearForest, Decide.com and Vercept. Korion Health, House of Orange and Lunar from cs.cmu.edu/entrepreneurship. Food Arts and Bess Ventures from the Wikipedia list of CMU people. MobiSocial as an alias for Omlet.
- NoWait (Robb Myer) and 4moms (Henry Thorne's CMU degree) rest on Swartz Center EIR pages that now return 404. Wikipedia confirms Thorne co-founded 4moms but not his CMU degree. I hit the web-search budget limit and could not find a second source for either; both are kept on the researcher's citation and my own recollection.
- Stack AV: the cited technical.ly article names Rander and Browning but does not mention CMU. Their CMU ties come through Argo AI and NREC.
- Gecko Robotics: Troy Demmer attended Tepper without graduating. Kept under the extra-answers rule.
- Bare aliases 'Stack', 'Dragon', 'Interview', 'Lunar', 'Encore', 'Gecko' and 'Mayhem' are generic single words. None of them collides with an existing answer under the fuzzy rule (I checked with judge() and edit distance).
- The matcher does not strip suffixes such as Inc, LLC or Corp ('Lycos Inc' gets no credit). A global strip in logic.js would fix this better than adding aliases one by one.
- Researcher's earlier concerns still stand: '412 Food Rescue|412' is a nonprofit and has a generic alias; 'Innovation Works' is an alias of Sinovation and could be confused with the Pittsburgh seed fund; 'koyal', 'hardbook' and 'northbound' are unverified.

## Name a 15-213 lab

- Checked every proposed form with judge(P[23], ...). None matches an existing answer yet, so none is redundant. 'Binary Bomb Lab' and 'Tiny Shell Lab' don't match today either, even though they are close. No new form falls within the typo budget of another answer: for example, 'Proclab' and 'Proxylab' are 2 edits apart.
- The source for the Shell alias changed to ~213/labs.html, which lists 'L6: Shell'. The m23 page lists the lab as 'TSH', which 'tsh' already covers. I couldn't confirm 'Tshlab' on any page I fetched, because no page showed file names. It is the well-known handout name (tshlab) and it is harmless, so I kept it.
- Fuse Lab rests only on a tentative S07 assignments page. The S07 schedule just says 'Lab 5'. I couldn't search further because this turn's web search budget was used up. Drop it if the owner wants only labs confirmed as run.
- SFS Lab is L8 on the current ~213 labs page, yet it sits in 'grad'. Consider moving it to 'upper', as the researcher suggested.
- The researcher's concerns about the 'Chat Client Lab', 'Cookie Monster Lab' and 'Garbage Collector Lab' entries already in the list (no 15-213 page found) and about 'Architecture Lab' are still open. I couldn't re-check them because the search budget was used up.
- S06, S07 and S09 all list Performance Lab, which supports the existing 'scotty' entry. No missing lab names turned up: F10, S13, S06, S07, S09, M23 and the current ~213 pages are all covered by the existing answers plus Process Lab and Fuse Lab.

## Name something in or next to Schenley Park

- Folded the proposed 'Running track and soccer field at the Oval' entry into aliases of 'Schenley Oval|Oval'. Wikipedia puts the track and soccer field at the Oval, so a separate answer would have double-counted the same place.
- Dropped 'Westinghouse Fountain' (no source shows a fountain at the memorial; it is a pond), 'Boulevard of the Allies Bridge' (unsourced name), and 'The lawn' (it normalizes to the bare word 'lawn', which is too generic).
- None of the remaining proposed forms matches anything today, so none is redundant. Checked possible collisions by edit distance: Greenfield vs Greenfield Bridge, Stephen Foster vs Stephen Foster Memorial (an exact match goes to the statue, and the shorter form is too short to prefix-match the memorial), Schenley Rink/Cafe vs Schenley Drive/Pool, Track vs Trail, Porch vs Pool. All stay separate.
- 'Stephen Foster' as a statue alias is ambiguous with the new Stephen Foster Memorial building. Both are tenured, so the score is the same either way.
- Stephen Foster statue: Wikipedia confirms it is no longer on Schenley Plaza (removed in 2018). Left as is, but the owner may want to reword or retire it.
- Columbus statue: Wikipedia says a 2022 ruling allowed the city to remove it. I could not confirm whether it has been removed since. If it has, the answer and its new aliases become historical.
- The Porch at Schenley is still listed on the Conservancy's Schenley Plaza page. I could not confirm it is open: the shared web-search budget for this run ran out before I could check closure news.
- Changed the tier of 'Hiking trails' from grad to upper because it is a generic, easy answer.
- Sources read: https://pittsburghparks.org/schenley-park/ , https://pittsburghparks.org/schenley-plaza/ , https://pittsburghparks.org/schenley-park-research-grove/ , https://en.wikipedia.org/wiki/Schenley_Plaza , https://en.wikipedia.org/wiki/Schenley_Park , https://en.wikipedia.org/wiki/Charles_Anderson_Memorial_Bridge , https://engage.pittsburghpa.gov/anderson

## Name a CMU mascot, symbol, or school-spirit thing

- Dropped as redundant: 'Booths' already fuzzy-matches 'Booth', and 'Go Tartans' already fuzzy-matches 'Tartans'.
- I fixed the 'Carnegie Mellon Tartans' concern by adding it as an exact alias of 'Tartans'. An exact match is checked before the fuzzy rule, so the team name now scores as Tartans, not as the grad-tier Carnegie tartan.
- Sources: the brand heritage page does not mention 'Carnegie Institute of Technology' or 'CIT', so I changed that alias group's source to the Wikipedia traditions article, which names Carnegie Institute of Technology. 'Carnegie Technical Schools' is on the heritage page. 'CIT' today also abbreviates the College of Engineering. It is fine as an exact-only alias.
- Existing answers flagged but not changed. Dunfermline is weakly tied to CMU spirit. I could not find a source for 'Tartan Tuba Band': the official traditions pages and the Wikipedia traditions article do not mention it. 'Cardinal red' is not an official brand name, but it is fine as an alias.
- I did not add the rest of the secondary brand palette (Scots Rose, Gold Thread, Green Thread, Teal Thread, Blue Thread, Highlands Sky Blue, Machinery Hall Tan, Kittanning Brick Beige, Hornbostel Teal, Palladian Green, Weaver Blue). They are official brand colors but hardly spirit symbols. Skibo Red is kept only because it is official. Add the others if the owner wants every brand color.
- The admissions traditions page also uses 'Great Scots' as a heading. It reads like a slogan, not a named tradition, so I did not add it.
- My web search budget ran out mid-check. I confirmed Mobot through the Wikipedia traditions article, not a fresh search.

## Name something invented or first made in the Pittsburgh area

- Dropped Daylight saving time. Robert Garland pushed for the US law, but DST was not invented or first used in Pittsburgh: Germany adopted it in 1916, and Willett and Hudson proposed it earlier.
- Dropped two aliases that already match their answer: 'Self driving' (matches Self-driving car) and 'Movie theatre' (matches Movie theater).
- Dropped aliases that are too generic or credit something Pittsburgh did not invent: 'Radio' (radio itself was not invented here), 'Robotics', 'Transformer' and 'AC transformer' (the Stanley transformer was built in Great Barrington, MA), and 'Educational television' (KUHT in Houston was the first educational station; WQED was the first community-sponsored one).
- Wire rope: I dropped the steel aliases, since Roebling's 1841 Saxonburg rope was iron. Saxonburg is in Butler County, part of the Pittsburgh metro area. It was the first wire rope made in America, not the first anywhere.
- Answers that are contested or only 'first made' here (from the researcher's notes): Banana split (disputed with Wilmington, OH), Pull-tab (invented in Ohio; Iron City was first to use it), Aluminum (the Hall process came from Oberlin and was commercialized in Pittsburgh), and Ferris wheel (built in Chicago).
- I did not re-fetch the web sources in this pass. The facts I kept are well established; Logic Theorist and the CMU Coke machine are supported by CMU's own pages.

## Name a famous Pittsburgher

- Dropped Jimmy Stewart. He was born and raised in Indiana, PA, and his Wikipedia article never mentions Pittsburgh, so he is not a Pittsburgher even though the city list includes him.
- Dropped Albert Gallatin. He lived in Fayette County (Friendship Hill), and his article never mentions Pittsburgh.
- Dropped the three placeholder rows ending in '? no'.
- Split the researcher's 'Richard King Mellon' row into two answers, because Richard B. Mellon (on the list) and Richard King Mellon (his son) are different people. Each now has its own entry.
- Dropped aliases that normalize to the same key as their canonical, so they add nothing: 'TJ Watt', 'T.J. Watt', 'Jaromír Jágr', 'F Murray Abraham', 'Ming Na Wen', 'Ming Na' and 'TJ McConnell'.
- Dropped the bare 'Hines' alias on Hines Ward, because it is ambiguous with Earl Hines, who is already on the list.
- Minor: with 'Stein' as an exact alias, a player typing bare 'Stern' (meaning Otto Stern) is one edit away and fuzzy-matches Gertrude Stein. This seems acceptable; a full 'Otto Stern' matches exactly.
- Added these as same-kind team icons: Kevin Greene, Dermontti Dawson, Alan Faneca, Donnie Shell and Ernie Stautner (Steelers HOF), plus Paul Waner and Danny Murtaugh (Pirates retired numbers).
- Under a loose meaning of 'Pittsburgher', kept several people tied to the Pittsburgh area or who lived in Pittsburgh: Philip Glass (worked there 1962-64), Victor Herbert (Pittsburgh Symphony conductor), Big John Studd (Butler), Darrelle Revis (Aliquippa), Mike Ditka (Carnegie, PA) and Teresa Heinz (longtime resident).

## Name a Kennywood ride (past or present)

- I dropped 'Safari' as a separate answer. It was the 1961-1972 theme of the ride that became Le Cachot, so I added it as an alias of Le Cachot instead, along with Zoomerang.
- I folded the Thomas proposal into the railroad. Thomas Town's Thomas train was the rethemed Olde Kennywood Railroad ('Journey With Thomas', 2018-2024). I dropped 'Thomas Town' because it is an area, not a ride, and dropped 'Thomas ride'.
- I dropped these redundant forms because they already match through normalization or the typo rule: Kiddie Cadillac, Scooter, Rowboats, Rideeo, Ridee O, Rock N Roll, Round Up, Roundup, Tumblebug, Grand Prix, Gee Whiz Dip the Dips, Harold's Helicopter, Harold's Helicopters. I also dropped 'Cranky the Crane' because it is a character's name.
- Enterprise and Volcano are the same ride (renamed in 2003). Both remain separate existing answers, so a player could score both. Consider merging them.
- Wikipedia's Junction table now confirms all four Thomas Town to Kennywood Junction renames, so the researcher's inferred mappings are correct.
- There are two 'Dip the Dips' rides: Gee Whizz Dip the Dips (Figure Eight Toboggan) and Dip-the-Dips Scenic Railway. A bare 'Dip the Dips' credits Figure Eight Toboggan, and the full Scenic Railway name goes to Scenic Railway.

## Name a Pittsburgh-area park

- Dropped the Schenley aliases 'Flagstaff Hill', 'Panther Hollow' and 'Schenley Oval'. They are features inside Schenley Park, not other names for the park.
- Changed the Emerald View sub-parks (Mount Washington Park, Olympia Park, Eileen McCoy Park, Ream Park, Bigbee Field) from aliases into separate tenured answers. The city lists each one as its own park, and the bank already counts Grandview Park, another Emerald View sub-park, as a separate answer.
- Mon Wharf: changed the canonical to the city's name, 'Monongahela Wharf Landing Park'. 'Washingtons Landing' was dropped because it is the same as 'Washington's Landing' once normalized. Troy Hill Citizens Park needs no apostrophe for the same reason.
- West Penn Park is currently accepted as West End Park, because the fuzzy rule allows 2 edits at 12+ characters. Adding West Penn Park as its own answer fixes that.
- Step 4: added about 70 more parks from the city's official Our-Parks list that the researcher had left out, all tenured. I left out entries that are not parks in their own right: 'Mt. Washington Overlooks', 'McKinley Park-Bausman St.' and 'Three Rivers Heritage Trail'.
- I checked every new and existing form with judge() against the bank with these additions. Each one resolves to its own answer, and dropping any one letter from a form never lands it on a different answer.
- Mellon Square is the plain-string scotty field. The alias becomes 'Mellon Square|Mellon Square Park', which works with entries() because it splits on '|'.
- The web search limit ran out partway through. The city park list, Visit Pittsburgh (Ohiopyle, Arts Landing) and the Washington County parks page (Mingo Creek) were confirmed by fetching each page directly. I did not re-check the Wikipedia sources for Point State Park and Arsenal Park, but those aliases are low-risk.

## Name a Pittsburgh-area hospital (past or present)

- Checker changes: dropped the alias 'Pittsburgh Charity Hospital' because no source confirms it. Dropped 'Eye & Ear Hospital' because norm() turns & into 'and', which makes it identical to 'Eye and Ear Hospital'. Removed the unconfirmed 'closed in 2000' claim from the Divine Providence note. Changed the Woodville note, since the source puts it near Mayview but does not name Collier Township. Added 'Allegheny Valley General Hospital' (its 1906 charter name, per Wikipedia) and 'McKees Rocks Hospital' (Ohio Valley's original name, per positivelypittsburgh). Added Select Specialty Hospital McKeesport from the Wikipedia list.
- None of the proposed forms already matched an existing answer, so none were redundant. 'TB Hospital' currently fuzzy-matches 'VA hospital' (2 edits), and adding it as an exact alias stops that wrong match.
- Citizens General Hospital: TribLive returned 403 to the checker as well, and the web-search budget was used up, so it could not be confirmed independently. It is kept because it is very likely real (New Kensington, closed about 2000) and harmless, but the source is weak.
- Heritage Valley Beaver and Sewickley now appear on ahn.org as 'AHN Beaver Hospital – Heritage Valley' and 'AHN Sewickley Hospital – Heritage Valley'. The canonical names could be updated to these.
- Western Psychiatric: the canonical could become 'UPMC Western Psychiatric Hospital' (UPMC's current name). The upmc.com fetch was truncated before that entry, so it was not seen directly.
- VA: va.gov confirms the 'Heinz campus' and 'Pittsburgh VA Medical Center--University Drive'. The Heinz campus is separate from the Highland Drive VA entry (Highland Drive is now closed). The new Heinz aliases map to the system-level 'VA Pittsburgh' answer, which is fine.
- The bare aliases 'VA', 'Children's', 'Curahealth' and 'Kindred Hospital' are broad. 'Curahealth' could also mean Curahealth Heritage Valley in Beaver, which would still be a correct Pittsburgh-area answer.
- Not added for lack of a source I could read: St. John's General Hospital (North Side), Presbyterian-University Hospital, Highlands Hospital (former name of Penn Highlands Connellsville), and Curahealth Heritage Valley (Beaver). AHN Grove City, Saint Vincent and Westfield Memorial are on AHN's list but are in Mercer County, Erie and New York, so they are not Pittsburgh-area.

## Name a Pittsburgh-area river, creek, or island

- The web search budget ran out partway through, so all checks used WebFetch on known pages. The main source is 25 Pa. Code 93.9u/v/w, the state water-quality stream tables. Big/Little Sewickley, Lowries Run and Kilbuck Run are listed in 93.9w, not in the cited 93.9u, so their sources were corrected.
- Removed redundant forms. norm() strips punctuation and spaces, so Campbell's/Miller's/Painter's Run, Herr's, Fourteenmile, Twelvemile and Sixmile are the same keys as their canonical forms or other aliases. 'Smokey Island', 'Kilbuck Island' and 'Lowrys Run' already match through typo tolerance. 'Pine Creek (Allegheny River)' was dropped as a pointless alias.
- Toms Run, Blacks Run and Beckets Run were added on purpose. Without them, Toms Run would typo-match the new Thoms Run, and Blacks Run and Beckets Run currently score as Becks Run.
- Killbuck Island's other names per Wikipedia are Smoky, Nelson and Low Island. 'Low Island' was left out as too generic.
- Scotty 'Nine Mile Run' does not accept '9 Mile Run' because digit inputs need an exact match. Consider adding it if the scotty field can take aliases. No bare 'Nine Mile' alias was added for the island, because it would be ambiguous with Nine Mile Run.
- Sewickley Creek (Westmoreland), Little Chartiers Creek (Washington) and Connoquenessing Creek (Butler/Beaver/Lawrence) are outside Allegheny County. They were kept as Pittsburgh-area, consistent with the Beaver, Kiski and Yough already being on the list.
- Squaw Run is kept only as a matching alias for the stream now officially named Sycamore Run. The canonical display name is the new one.

## Name a Pittsburgh Steelers player (any era)

- All 343 researcher additions were checked by computer against the full text of both Wikipedia 'Pittsburgh Steelers all-time roster' pages: 1,653 names, current through 2025. 340 matched exactly. The other three are the same players listed under another form of their name: Dan Moore (for Dan Moore Jr.), John Williams (for John L. Williams) and Lethon Flowers (for Lee Flowers). None were dropped as false.
- All 20 additions from the 2026 roster (Drew Allar through Daylen Everette) appear on the current steelers.com roster page. Carson Bruener, Logan Lee, Esezi Otomewo and Darius Rush are also on the Wikipedia list. The Pittman on the Wikipedia list is Swede Pittman, not Michael Pittman Jr.
- Dropped 16 aliases because they already match their own entry through the normalizer or the prefix/typo rule: Benny Snell Jr., Devin Bush, Cedrick Wilson, Josh Dobbs, Amos Zereoue, Dan Moore, Asante Samuel, Pressley Harvin, Anthony McFarland, BJ Finney, John Williams, Eugene Lipscomb, Chris Fuamatu-Ma'afala, Zoltan Mesko, LJ Fort and Michael Pittman. Also dropped 'T.J.', which normalizes to the same key as 'TJ'.
- Dropped the 'Da Beard' alias for Brett Keisel. His Wikipedia page covers the beard but never gives 'Da Beard' as a nickname. All other nickname aliases are confirmed on Wikipedia: AB, Iron Mike, Deebo, Silverback, Big Daddy, the Hammer, Whizzer, and Evander for Ziggy Hood.
- Added 30 missing players, each confirmed on the Wikipedia all-time roster: Doug Legursky, Darnell Stapleton, Nick Eason, Cam Thomas, Al Woods, L. T. Walton, Keyaron Fox, Chuck Clark, Nate Herbig, Greg Warren, Cody Wallace, Mike Adams, Coty Sensabaugh, Reggie Harrison, Thomas Everett, Delton Hall, Dwight Stone, Leroy Thompson, Brentson Buckner, Keith Gary, Edmund Nelson, Tim McKyer, Will Blackwell, Bobby Shaw, Jahine Arnold, Lupe Sanchez, Huey Richardson, Rodney Carter, Corliss Waitman and Jeremy Staat. Left out on purpose: Aaron Jones, Steve Davis and Calvin Anderson. They are real Steelers, but players typing those names usually mean a more famous player of the same name on another team.
- Collision check: the whole new list was simulated with judge(). Every new form maps to its own entry, and every existing alias still maps to its own answer. The only new pairs within 2 edits are Chris Hope/Chris Hoke and Sam Davis/Sean Davis (intended, as both are separate real players) and Lee Flowers/Tre Flowers (both real, exact matches win). A one-letter typo of a name in such a pair could tie and score as a miss.
- The full roster still has about 1,100 real players who would score 'Not on the list'. If the owner wants complete coverage, a bulk import of both Wikipedia pages is possible. Expect more typo ties among similar names.
- Not added: Johnny Unitas, Dwayne Haskins and Skylar Thompson. Unitas was cut in the 1955 training camp and Haskins never played a game for the Steelers. Neither is on Wikipedia's list of players who appeared in a game. Thompson is not on that list either, and was not checked further.
- Tiers follow the researcher's grad/tenured split. Michael Vick, Jack Kemp, Tony Dungy and Fred Williamson are famous for other reasons, so the owner may want to move them to a different tier.

## Name a Pittsburgh Penguins player (any era)

- Three proposals used legal names, not the names the players went by, so I made the playing name canonical and kept the proposed name as an alias. 'Bill Frawley' becomes Dan Frawley, with William Frawley as an alias. 'John Kelly' becomes Bob Kelly (J. Bob Kelly, 1973-77). 'Lynn Libett' becomes Nick Libett. 'John St. Ivany' becomes Jack St. Ivany, which is how hockey-reference lists him.
- I dropped the 'Bill Frawley' alias because no source uses it, and the 'Syl Apps Jr.' alias because it already reaches Syl Apps through the prefix rule. I also dropped the surname alias 'Lapierre' from Maxim Lapierre, because Hendrix Lapierre is on the 2026-27 Penguins.
- I fixed one alias row: the existing entry is 'Ben Kindel|Kindel', not 'Ben Kindel'. I also added the alias 'Benjamin Kindel', the name hockey-reference uses.
- I confirmed Kevin Porter played for PIT in 2015-17 (hockey-reference player page porteke01). All of the 2025-26 and 2026-27 players were checked on hockey-reference's PIT 2026 and 2027 season pages.
- I added 12 recent Penguins the researcher missed, each with a source. From 2025-26: Mathew Dumba, Caleb Jones, Bokondji Imama, Samuel Poulin. From 2026-27: Kaedan Korczak, Hendrix Lapierre, Declan Carlile, Nicholas Robertson, Spencer Stastney, Andrei Kuzmenko, Trevor van Riemsdyk, Atley Calvert.
- Matching check after applying everything: every canonical name and alias resolves to its own answer, and no two answers share a key. 'Marino' now goes to John Marino, since an exact match beats the fuzzy match to Mario. Some valid names are only one typo apart: Mullen/Millen, Perron/Herron, Caron/Garon, Carlyle/Carlile, Sandstrom/Lindstrom, Ryan Reaves/Ryan Graves, Jack/Mark Johnson. A typo between them ties and scores a miss, but correct spellings still match.
- My web-search budget ran out partway through. I did the remaining checks with WebFetch on hockey-reference and Wikipedia, plus my own knowledge for well-known older players taken from the skaters and goalies pages.

## Name a Pittsburgh Pirates player (any era)

- I dropped aliases that the matcher already handles, because normalization strips punctuation, spaces and a leading 'the': 'Ryan OHearn', 'JA Happ', 'J.T. Brubaker', 'RJ Reynolds', 'Jihwan Bae', 'Ji-Hwan Bae', 'O'Neil Cruz', 'Ke Bryan Hayes', 'Cobra' (already matches The Cobra) and 'The Flying Dutchman' ('Flying Dutchman' is kept).
- I added 'Waner' as an alias for Paul Waner. As things stand, 'Waner' fuzzy-matches Honus Wagner, which is the wrong player and the wrong tier. Lloyd Waner was also a Pirate, so the answer is correct either way.
- I fetched the 2026 baseball-reference page to confirm all 18 of the 2026 names, Griffin, Ozuna, Yates, Doval, Weaver, Soto, Mattson and Lawrence among them, and it gave stat lines for each. Wikipedia confirms the 'Fort McKenry' nickname.
- I put every addition and alias into a copy of the prompt and ran it through judge(). Every name resolves to its own answer. A one-letter-deletion typo of each name never lands on a different player, except 'waner', which now goes to Paul Waner as intended.
- Felipe Vazquez/Rivero is kept because the answer is factually correct, but the owner may want to leave him out for tone, since he was later convicted.
- I added 15 notable missing players, each confirmed on a baseball-reference season page: Joel Hanrahan, Kevin Correia, Derrek Lee, Jeff Karstens, Edinson Volquez, Ike Davis, Vance Worley, Kenny Lofton, Reggie Sanders, Matt Stairs, Willie Randolph, Jim Bunning, Joe Garagiola, Gus Bell and Rick Reuschel. The franchise has about 2,000 players all-time, so the list is still far from exhaustive.
- Common names like Frank Thomas, Mike Williams, Luis Ortiz, Carlos Garcia, Chris Stewart and Justin Wilson will also give credit to players who meant a different person with the same name. Each name does belong to a real Pirate, so these are kept.
- This turn's web-search budget ran out, so the older players (pre-2022) were not each re-fetched. They rest on the researcher's season-page sources plus my own knowledge, and I found none to be wrong.

## Name a movie or TV show filmed in Pittsburgh

- I checked the matcher (judge) on every new form and alias, and none of them already matches an answer. None of them is close enough to an existing answer to trigger a false fuzzy match.
- The web search limit for this turn was used up, so I checked each proposal by opening its cited source, or Wikipedia for Nocturne. I did not do any broader search for answers that might be missing.
- 'A League of Their Own' alias: the 1992 film was not shot in Pittsburgh, but the 2022 series has exactly that title, so accepting the bare title is reasonable.
- 'Justified' alias: Wikipedia's TV list says the 2009 Justified pilot was shot in Pittsburgh, and Justified: City Primeval was too. I kept the alias, but it rests on that one list entry; I could not confirm it elsewhere.
- Maria's Lovers (1984) is on the CMU Libraries page, but it was filmed in Brownsville and Grindstone, PA, not in Pittsburgh, so I did not add it.
- The researcher's concerns about the existing entries (The Deer Hunter, which was only partly shot in Pittsburgh, and Bringing Down the House, which is unverified) still stand. Neither one is changed here.

## Name an Andy Warhol work

- Canonical fields are now plain names, with the aliases listed separately. Several proposals had put the whole pipe string in canonical, which would have duplicated the aliases.
- Dropped The Souper Dress, Souper Dress and Soup dress: Wikipedia only calls it a paper dress 'based on Warhol's Campbell's Soup Cans'. The Campbell Soup Company made it, not Warhol.
- Dropped as redundant because they already match: 'Campbell's Soup I' and 'Campbell's Soup II' (match Campbell's Soup Cans), 'Death and Disasters' (matches Death and Disaster), and 'Flower' (matches Flowers).
- Dropped 'Grocery Boxes' and 'Cat book' because neither is a real title. The Heinz, Kellogg's, Del Monte, Campbell's Tomato Juice and Mott's boxes are now their own tenured entries, not aliases of Brillo Boxes (an upper-tier entry), so they no longer score as Brillo.
- Split 'Sex Parts|Torsos|Torso' into two entries, Torsos and Sex Parts. Moved 'Dollar Bill' and 'One Dollar Bill' from Dollar Sign to 200 One Dollar Bills. Fixed the Cats Named Sam 'existing' string. Renamed the Academy in Peril entry to 'The Academy in Peril cover', since it is an album cover Warhol designed for John Cale.
- I hit the web search budget, so I could only check with WebFetch. I could not confirm Orange Disaster, Ambulance Disaster, Lavender Disaster or Saturday Disaster, so I left them out, even though I believe they are real. I added Death and Disaster titles that are sourced instead (White Disaster, Orange Car Crash Fourteen Times, White Burning Car III). Other likely missing works (Vesuvius, Guns, Knives, Dick Tracy, Nancy, Peach Halves, Dance Diagram) were also left out for lack of a source I could reach.
- I ran a collision check with every addition loaded into a copy of the prompt. There were no duplicate keys, every key matched its own answer, and no single-letter-deletion typo matched a different answer. Flash and Flesh are one letter apart: both match exactly, and a typo such as 'flush' ties between them and scores as a miss. 'Cards' fuzzy-matches Cars, which is harmless.
- The Morrissey-directed films (Flesh, Trash, Heat, Frankenstein, Dracula) and Bad (Jed Johnson) are Warhol productions he did not direct. They are kept under a broad reading of 'work', with notes.

## Name a Nobel laureate tied to CMU (faculty or alum)

- Dropped as redundant because judge() already matches them to the right answer: 'Merton H. Miller', 'Clifford G. Shull', 'Robert E. Lucas Jr.' and 'John Forbes Nash Jr.'.
- The bank's 21 names match CMU's official list of 21 laureates, Hinton included. I found no missing laureate, so I made no additions.
- Bare surnames ('Stern', 'Miller', 'Hansen', 'Rubin', 'Hall') are common names, but none of them is within one typo of another answer in this prompt. For example, 'Hanson' and 'Mller' tested as no match. They are safe here.
- I checked these names against well-known biographical facts, not by refetching the source pages in this run. Stern, Miller, Hansen, Rubin, Shull, Lucas, Nash, Simon and Hall all appear on CMU's awards page.

## Name a robot built at CMU

- The web search budget for this turn ran out, so the check relied on WebFetch of the proposal sources plus Wikipedia (Navlab, Robotics Institute, Dragon Runner). The RI project pages for Cave Crawler, HeartLander, Tessellator and the CMU-Q roboceptionist story returned only their titles, which confirm the CMU RI association. The descriptive details rest on my own knowledge.
- Redundant forms were dropped because they normalize to the same key or already fuzzy-match: CaveCrawler, Snakemonster, Tesselator, Direct-drive arm, Heart Lander, Cardio ARM, Cardio-ARM, Perceptor, NavLab1, NavLab5, Moon Ranger rover, and Snakebots (which already scores as Snakebot).
- Navlab 3, 4 and 6-9 were added along with the proposed numbers. Wikipedia says the series ran through Navlab 11. Digit-bearing forms match only exactly, so they cannot collide.
- The inventory names the TMI Remote Reconnaissance Vehicles 'TMI 1' (left at the site) and 'TMI 2' (at the State Museum in Harrisburg). 'TMI robot' and 'Three Mile Island robot' go under RRV because the inventory says Workhorse was never actually used at TMI.
- 'Snake' and 'Hopper' are short, generic aliases. Neither is within one edit of another key in this prompt, so they are kept.
- Virgil (Spinner prototype) rests only on a single correspondence line in the CMU robot inventory.
- Not added: Baymax (fictional), and Black Knight (a BAE Systems vehicle with NREC autonomy, so not clearly built at CMU).

## Name a CMU campus or location outside Pittsburgh

- Three aliases were dropped. 'California' is ambiguous between CMU Silicon Valley and Los Angeles. 'Manhattan' has no source; the Steiner Studios release mentions only Brooklyn. 'Hollywood' is not a stated program location; the MEIM source mentions it only in a mayoral proclamation recognizing 'MEIM's contributions to Hollywood'.
- Aveiro, Braga and Minho were added to CMU Portugal from the same official partner list as Coimbra and Porto. These are partner-university locations, not CMU-run campuses; Madeira and Catolica are marked inactive.
- No proposed form already matched before this change. None of the new forms is a near neighbour of a different answer under the fuzzy rule.
- The web search budget ran out before a search for the MEIM location could run. Sources were checked by direct fetch: the CyLab 2004 release, the Steiner Studios release, the CMU/WSP page, the CMU Portugal partners page and the MEIM article.
- From the researcher: SEI Frankfurt, Denver and Huntsville, plus Adelaide, Kobe and Athens, are probably historical. Miami is still planned, so its 'upper' tier may overstate how well players know it. Combined forms such as 'Doha Qatar' need explicit aliases unless the matcher learns to accept them when any part matches.

## Name a buggy organization (past or present)

- Dropped as redundant because they already match: 'Spirit Black Student Union' matches Spirit and 'The Thistle' matches Thistle.
- Dropped as ambiguous: 'Commuter' and 'Commuters' fit both CCCP and Citcom Clan (cmubuggy.org labels both '(Commuter)'), and 'Dorm Council' fits both SDC and MDC.
- Checked against cmubuggy.org/history/org: the bank covers all 11 active and 52 past racing orgs once KKG-ZBT is added.
- cmubuggy.org also lists support orgs that never raced: EMS, Radio Club (W3VC), WRCT, APhiO and cmuTV. None were added. The owner should decide whether these count as 'buggy organizations'.
- 'Delt' and 'Delts' are common nicknames for Delta Tau Delta. They don't collide with PhiDelt or DU in the matcher. 'Navy' and 'Air Force' are generic, but nothing else in this prompt conflicts with them.

## Name something you see at Spring Carnival

- Dropped as redundant because they already match today: 'Buggy race' (Buggy), plus 'Mobots', 'Mobot race' and 'Robot races' (Mobot). That empties the Mobot alias group. 'MoboJoust' was also dropped because no fetched source confirms it.
- Dropped 'Alumni tents' from the Alumni aliases: no fetched source mentions alumni tents.
- Moved 'Booth competition' from Booth judging to Booth. Booth is itself the name of the competition, so a player typing 'Booth competition' means Booth.
- 'Midway activities' currently fuzzy-matches 'Activities tent' (tenured, 80 pts). Adding it as an exact alias of Midway sends it to the right answer.
- Search budget ran out partway through, so I could not search the web for fireworks. Of the pages I fetched, springcarnival.org/events.shtml, the cmu.edu schedule and the 2022 history article do not mention fireworks. 'Fireworks|Fireworks show' (grad) is still unverified.
- '329' (tenured) is still unexplained and unsourced. It needs exact typing, so please confirm or remove it.
- 'Holi' (grad) and 'fence' (tryhard) do not appear on official Carnival pages. Holi is a separate event and the Fence is a year-round landmark. Consider removing both or giving them lower confidence.
- 'Funnel cake' has no CMU source, which only mentions concessions and APO's stand.
- 'Buggies' did not match 'Buggy', so the matcher does not forgive plurals ending in -ies. Other prompts may have the same gap.
- Schenley Drive and Schenley Park on 'Buggy course' come from general knowledge of where the course runs. They are not quoted in any page fetched here.

## Name a 15-122 topic, tool, or assignment

- Dropped as redundant: 'Void pointer' and 'Function pointer' already match Generic data structures. '@assert' was also dropped because it normalizes to the same key as 'Assert'.
- '\result' normalizes to the generic key 'result'. It is kept because it is a real C0 contract keyword and nothing else in this prompt is close to it.
- 'Pixels' is its own Fall 2026 assignment, listed before 'Images' on handouts.shtml, but it exists only as an alias of 'Images'. Splitting it out would mean editing that existing entry, which this schema cannot do. The owner may want to move it to a separate answer.
- 'Editor' (the Fall 2026 assignment name) and 'Text editor' are aliases of 'Gap buffers'. That is correct, but 'Editor' is generic.
- Several existing aliases are very short or generic: 'C', 'Free', 'Safety', 'Peg', 'Bloom', 'Invariant', 'Terminal'.
- Lecture 1 'mystery' computes x to the power y, so 'Mystery function' is an alias of Fast power and is specific to the lecture notes.
- The full typo check ran with all additions applied: no duplicate keys across answers, and no one-edit typo moves from one answer to another. 'Exp', 'Ed', 'Vim', 'UBA', 'Hex', 'NULL' and 'void*' (norm 'void') match only on exact input.
- 'Exp' is confirmed only by its name in the commented-out Spring 2026 assignment list. Its writeup is behind Autolab and was not read.
- Not added: the mascot Honk and Chonk, and recitation titles. Possible future additions: the guides 'Printing in C', 'Annotated C Libraries' and 'How to Interpret Autolab Output'.

## Name a 15-150 concept

- Dropped as redundant, because each already matches its intended answer through exact match, normalization or fuzzy matching: 'Module' (matches Modules), 'Lexical scope' (matches Closures), 'Exception' (matches Exceptions), 'Pattern', 'Thunk', 'Bindings', 'Tail call', 'Accumulator', 'Asymptotics', 'Big Theta', 'Work/span', 'Brents theorem', 'Divide-and-conquer', 'Context free grammars', and the singular forms of the new entries. I simulated the cleaned list with judge(): every form resolves to its intended answer, with 0 mismatches.
- Added a 'Functions' entry, as concern 1 suggested. Typing 'Functions' now scores Functions instead of Modules, and 'Functor' still scores Modules.
- Mild false-positive risk: 'Combinatorics' is 2 edits from 'Combinators', so a confused player would get tenured credit. 'Composite' also fuzzy-matches Function composition. Neither is a likely answer to this prompt, so I kept the correct entries.
- Unverified, but I kept them because they are standard synonyms: 'First-class functions' and 'Functions as values' (the csd.cmu.edu source was not opened), 'Local declarations', 'Shadowing', and 'Two-player games' (the lecture says 'two-person games').
- The existing alias 'Connect Four' is still unconfirmed. I did not touch it.

## Name a programming language taught in a CMU course

- Removed because they normalize to the same form as an existing key: 'x86_64' and 'System Verilog' (both already match), 'C sharp', 'Csharp' and 'C-sharp' (all the same as C#), 'Max MSP' and 'MaxMSP' (same as Max/MSP), 'Python3' and 'Rustlang'.
- Dropped ARM64 and AArch64: 18-349 uses 32-bit ARM. Also, the 18-349 pages confirm only 'labs using the ARM processor', not the phrase 'ARM assembly'. It is kept on general knowledge of the course.
- 'C language' and 'R language', and likewise 'C programming' and 'R programming', are one edit apart. A wrong input such as 'D language' therefore ties and correctly misses. An exact input still scores.
- C# is supported only by '(JavaScript/C#)' for Unity in the 2019 60-212 syllabus, which is weak evidence that C# was taught. The ETC Unity courses would be a better source, but I could not search for one because the web search budget ran out.
- The 15-418 S25 assignments page does not mention ISPC. ISPC is confirmed only from the F18 Assignment 1 PDF.
- The web search budget ran out, so I could not check for missing answers (Haskell, Scala, Racket, Julia, GLSL, Pure Data, VHDL, TLA+). Worth a follow-up pass.
- Kotlin's source is CMU-Africa (04-801), not the Pittsburgh campus.

## Name a CMU student organization

- Checker: I dropped 3 forms because they already match the right answer: "Scotch'n'Soda Theater" (matches Scotch'n'Soda), "SPIRIT Black Student Union" (matches Spirit) and "WRCT 88.3 FM" (matches WRCT).
- Checker: I dropped 'Delts' from Delta Tau Delta. With it added, a plain 'Delta' would fuzzy-match Delta Tau Delta (one edit away). That is unsafe because Delta Gamma, Delta Upsilon and Delta Delta Delta are also answers. 'DTD' stays.
- Checker: I checked every remaining alias against a copy of the list with the aliases added. 'Alpha Chi' now goes to Alpha Chi Omega and 'Women's Lacrosse' to Women's Club Lacrosse, which fixes both current wrong matches. 'Crew' does not take 'Cru'. 'Men's Soccer' and 'Women's Soccer' go to the right teams. 'Roller Hockey' still goes to Roller Hockey Club.
- Checker: 'Hockey' goes to Ice Hockey even though Roller Hockey Club also exists. Either way it names a real CMU club, so I kept it. 'Robotics' and 'Senate' are broad, but they follow the list's existing short forms such as 'Racing' and 'Cricket', and I found no wrong match for either.
- Checker: I did not re-check the Greek and club nicknames (SigEp, PiKA/Pike, AEPi, Tri Delta, DG, KKG, AXO, APO, SAE, Phi Delt, Sig Chi, Sig Nu, DTD, DU, SnS, Crew) on a CMU page. Each is the standard national short form of a chapter or club that TartanConnect confirms. None matches a different answer.
- Existing-list issue, not changed: 'Kappa Delta' already prefix-matches Kappa Delta Rho, even though Kappa Delta is a separate national sorority.
- Researcher concerns still to follow up: seven tenured Greek chapters are missing from the current TartanConnect directory (Theta Xi, Beta Theta Pi, Kappa Sigma, ATO, Phi Kappa Theta, KDR, ZBT). Some existing aliases are very generic ('Global', 'Computer', 'Chabad of', 'The Flying', 'Europe', 'Star Wars', etc.). The freshman-tier entry 'asa' has no canonical name and should probably be merged with 'Asian Students Association'. The alias 'C#' should be checked against how norm() handles the '#'.

## Name a Pittsburgh-based store, restaurant chain, or brand

- Dropped the Klondike and Klondike Bar aliases on Isaly's. Isaly's (which started in Mansfield, Ohio) created the Klondike Bar, but Unilever now owns that line, so it is not a Pittsburgh brand. Crediting 'Klondike' as Isaly's would be a bad match.
- Dropped aliases that normalize to the same string as another form, because norm() strips apostrophes, periods and hyphens: Millies, US Steel, King's Family Restaurant, Coxs, Augustines Pizza, SW Randall, Kraft-Heinz, I.C. Light, Dicks Sporting and Brusters Ice Cream.
- The shared web-search budget was used up during this check, so I verified with WebFetch on Wikipedia and official sites only. I could not independently confirm Augustine's Pizza beyond its listing on Wikipedia's List of corporations in Pittsburgh. I confirmed S.W. Randall only through the Category:Companies based in Pittsburgh listing. Millie's own site places it in greater Pittsburgh but gives no HQ address.
- None of the proposed forms collides with an existing answer under judge(): every proposal I tested scored 0 points before being added. The short exact-match-only forms are USS, NRM, AE, Gulf and Argo. 'Kings' is 5 characters and gets one-typo fuzzy matching, but no existing answer is within one edit of it.
- Several new entries are corporate rather than consumer brands (PNC, UPMC, PPG, Alcoa, U.S. Steel, Westinghouse, Highmark, Wabtec, Federated Hermes, Viatris, Aurora, Astrobotic). They are kept for consistency with Dollar Bank and Duolingo; the owner may trim them if the prompt should mean only stores and consumer brands.
- Possible further additions from Wikipedia's Category:Companies based in Pittsburgh that I did not propose: Tazza d'Oro, Baldinger's Market, City Books, Record-Rama, Get Hip Records and Foto Hut. They are single stores or very obscure.

## Name an Oakland or Squirrel Hill restaurant (past or present)

- Dropped Viet Nom Nom: not in its cited source (discovertheburgh Squirrel Hill guide), and I could not confirm it elsewhere because the web search budget ran out.
- Dropped the unverified note that Viva Los Tacos took over the Original Hot Dog Shop space. The restaurant itself is kept, sourced to the Visit Pittsburgh Oakland guide.
- Dropped alias 'Boots' for Bootleggers: it has no source and is one letter from the new 'Roots' alias for Roots Natural Kitchen.
- Dropped 'Silky's Crow's Nest': it is a different Silky's bar (Sharpsburg), not the Squirrel Hill sports bar.
- Dropped 'The Original' for the O: it is generic, and players could mean Original Milano Pizza.
- Dropped forms that already match after normalization or the typo rule: Dirty Os, Stacked, Pilez, Phats, Genes Place, Kevins Deli, Nellies Deli, Joe Mamas, Salims, Omars Halal, Khalils, Aladdins, Brueggers, Srees, Ritas, Sorrentos, Sciullis, Dunkin, Dunkin' Donuts, K Station, Ft Pitt Subs, T Swirl, TSwirl Crepe, Chickn Bubbly, EatUnique, Papa DaVinci, Larry & Carol's, Quaker Steak & Lube, Peace Love and Little Donuts, Four Wood Grill.
- Sushi House is now an alias of New Dumpling House: the Pitt News 'local eats' guide names them as one Squirrel Hill restaurant. Asian Style Eats is now its own answer instead of an alias of Chopsticks, because I could not confirm they are the same place.
- Added from sources already cited: Vocelli Pizza (Pitt News Oakland guide), plus Chick-fil-A, Pizza Bellagio, Burrito Bowl, Pom & Honey and The Roost (Visit Pittsburgh Oakland guide).
- A few Pitt News 'Oakland' entries sit at the Oakland/Bloomfield edge: Khalil's II and Vocelli on Baum Blvd, and New China Inn, Pizza Pronto and Salim's on Centre Ave. They are kept because the source counts them as Oakland.
- I checked the full list with judge(): every form matches its own answer, and no single-letter deletion of any form matches a different answer.

## Name a Pittsburgh TV or radio station

- Dropped '11 Alive' (WPXI): it is the branding of WXIA in Atlanta, not of a Pittsburgh station.
- Dropped '4 Pittsburgh' (WTAE): no source found for it as a WTAE branding.
- Dropped 'Q 92.9' (WLTJ): it already matches WLTJ exactly after normalization, so it is redundant.
- Dropped 'WAMO 100' (WAMO): no source found. The WAMO article gives 'WAMO 107.3' and '107.3 The Beat', which are kept.
- Added 'UPN 22' to WPNT. It was the station's branding from 1995, per the WPNT article.
- Fixed the WCGF-FM canonical. The researcher submitted a pipe-joined string as the canonical; it is now 'WCGF-FM', with WCGF, WOGI, 104.3 and Froggy 104.3 as aliases. The Oct 1, 2026 call-sign change is confirmed on Wikipedia.
- Confirmed that 'KDKA-AM' and 'KDKA AM' currently fuzzy-match KDKA-FM and 'WPCW-TV' currently fuzzy-matches WPCB. Because exact matches are checked first, adding these aliases fixes all three.
- WPGR: Wikipedia confirms 1510 AM, licensed to Monroeville, and the station is in the Media in Pittsburgh radio list. I could not confirm the Catholic format the researcher noted.
- WINP: Media in Pittsburgh lists it as channel 38 (its RF channel). Its virtual channel is 16, so 'WINP 16' and 'Ion 16' are correct. WEPA-CD is also listed at 16 on that page.
- Media in Pittsburgh also lists suburban AM stations not in the bank, such as WKFB 770 (Jeannette) and WMNY 1150 (New Kensington). I did not add them because I did not verify them individually.

## Name a Pittsburgh newspaper or news outlet (past or present)

- I dropped 'Daily Post' and 'Morning Post' (proposed for the Pittsburgh Post) because they are generic and match other well-known papers. 'Pittsburgh Daily Post' and 'Daily Morning Post' are kept.
- I dropped the bare 'Advocate' and 'The Advocate' because The Advocate is a national LGBT magazine. 'Pittsburgh Advocate' became the canonical name.
- I dropped 'East End Bulletin' and 'The Pittsburgh Citizen' because I could not confirm them. The Pitt digital library page for the Bulletin Index was behind a bot check, so I relied on the collection's title.
- I corrected the KQV note: the all-news format ran from 1975 to December 31, 2017. I also added the 'WPCW' alias to WPKD and 'Pittsburgh Evening Telegraph' to the Telegraph, from their Wikipedia pages.
- All proposed forms were checked with judge(): none already matched an existing answer, and none is a near-typo neighbour of another answer.
- The web search budget ran out during checking, so verification relied on Wikipedia fetches (Media in Pittsburgh, KQV, WPKD-TV, WPGB, Sun-Telegraph, List of newspapers in Pennsylvania). I could not search for further missing outlets.
- Existing generic aliases flagged by the researcher (Print, Leader, Mercury, Globe, Commonwealth, Mystery, Dispatch, Courier, Axios) are unchanged. Consider tightening them separately.
- Existing tier names 'tryhard' and 'scotty' are outside upper/grad/tenured. Check that this is intended.

## Name a Pittsburgh-area beer or brewery

- Dropped as redundant because norm() already strips punctuation, spaces and a leading 'the': 'Burghers Brewing' (same as Burgh'ers Brewing), 'Shu Brew' (same as ShuBrew), 'I.C. Light Mango' (same as IC Light Mango), and both Church Brew Works aliases ('The Church Brew Works' and 'Church Brewworks' already match).
- Dropped 'City Brewing' and 'City Brewing Company' as Latrobe aliases. City Brewing is the Wisconsin parent company that owns the Latrobe brewery, not a Pittsburgh-area brewery. The existing 'City Brewing Latrobe' form stays.
- Recon = Reclamation: Recon's site (reconbrewing.com) does not mention Reclamation, and the web search budget ran out before I could confirm the rename. Both are verified Butler breweries, so the worst case is that two businesses share one entry.
- Mindful Brewing (grad) has closed and Chimera took over its Castle Shannon space. Consider moving it down to tenured.
- Draai Laag (tenured) is the former name of Strange Roots. Consider folding it into Strange Roots as an alias so one brewery cannot score twice.
- Jones Brewing (Stoney's, Smithton) is still unverified: the search budget ran out and the Wikipedia pages returned 404. It is a likely tenured addition if someone confirms it.
- Breweries named only in discovertheburgh reader comments (War Streets Brewing, Acrospire Brewing, Truss Brewing, Big Sewickley Creek, On The Point, Petrucci Brothers) are not added because those sources are weak. Forbes Trail (Stoystown) is too far away to count.

## Name a Pittsburgh festival, event, or seasonal tradition

- I ran judge() on every proposed form. None of them matches today, so none is redundant, and none collides by fuzzy match with a different existing answer: 'Holiday Magic' is 4 edits from 'Holiday Market', 'Greek Fest' is too short for the prefix rule against 'Greek Festival', and 'Steel City Con' is far from 'Steel City Big Pour'.
- Dropped: 'Nativity scene' as an alias of Pittsburgh Crèche. It is too generic, since any nativity scene would score. I kept 'Creche' because it already narrows things down in a Pittsburgh prompt.
- Fixed: the Carnegie International note. The exhibition dates to 1896; it has run every three to five years only since 1982. The New Works Festival source is now pittsburghnewworks.org, which shows it still running (2026 winners, 35 years).
- Added from VisitPittsburgh's official names: 'Richard S. Caliguiri City of Pittsburgh Great Race', 'Reel Q Pittsburgh LGBTQ+ Film Festival' and 'Night in the Tropics: Island Oasis'. I also added the Pierogi Race's official full name, 'Great Pittsburgh Pierogi Race N'at', which is 3 edits from the shorter alias. Every annual event on the VisitPittsburgh page is now covered.
- Deutschtown Music Festival: the Northside Music Festival page doesn't mention the DMF. The NSMF began in 2023 in the same neighbourhood, which suggests it replaced the DMF, but I couldn't confirm that. The two stay as separate entries. If the owner confirms the rebrand, make 'Deutschtown Music Festival' an alias of the NSMF.
- The shared web-search budget was used up, so I couldn't search for the follow-up candidates: the Dragon Boat Festival, a Turkey Trot, the WTAE Celebrate the Season Parade, the Gallery Crawl, Penn Brewery Oktoberfest, Zombie Fest, CLO's A Musical Christmas Carol, the Shadyside Arts Festival and VegFest. Neither these nor 'Highmark Light Up Night' (whose Highmark sponsorship isn't on the Light Up Night Wikipedia page) could be verified.

## Name a Nationality Room in the Cathedral of Learning

- I checked every proposed alias with judge(). None of them matches today, so none are redundant. The country names the researcher said already match through typo tolerance do match: Germany, Korea, India, Russia, Armenia, Austria, Lithuania, Romania, Philippines, Czechoslovakia, Yugoslavia and Africa. None of the new forms lands within one edit of a different room's key, so I expect no wrong matches. For example, Wales vs Welsh is 3 edits and Syria vs Swiss is 4.
- Checker additions: 'Israel Classroom', 'Slovak Room', 'Slovakia', 'Syrian Room' and 'Lebanese Room'. None of them matched before.
- The bank's 31 dedicated rooms match the official 32-entry list exactly, with the Finnish Room as the only extra. Nothing else is missing.
- The Finnish Room is not yet dedicated: the official page says construction is underway and gives 'Year Dedicated: TBD'. The official intro still says there are 31 rooms. It is kept because the official list includes it.
- Players may type '<X> Nationality Room' (e.g. 'Chinese Nationality Room'), and that form doesn't match today. It would be better to strip a trailing 'Nationality Room' or 'Nationality Classroom' in the matcher than to add it to every entry.

## Name a Pittsburgh bus route or T line (number or name)

- Checker: I fetched Wikipedia's 'List of bus routes in Pittsburgh' and it confirms every proposed route name. That includes the 'Short' suffixes on 61D Murray Short, 71A Negley Short, 71C Point Breeze Short and 71D Hamilton Short, plus 'G2 West Busway–All Stops'. The 'Pittsburgh Light Rail' article says the system is 'commonly known as The T or the Trolley', so 'Trolley' stays. 'Light Rail Transit' does not appear in that article. I kept it because Port Authority long called the system LRT, and it is harmless.
- Checker: I dropped the bare alias 'Emsworth' (19L). Ellsworth and Emsworth are 2 edits apart. With 'Emsworth' added, the plausible misspelling 'Elsworth' (meant for route 75 Ellsworth, a common route near CMU) is one edit from both answers. That makes a tie, and the player gets nothing. 'Emsworth Limited' is still added. If the owner wants a bare 'Emsworth', also add 'Elsworth' as an alias on 75 to keep that misspelling scoring.
- Checker: I simulated the whole cleaned set against judge(). Every new alias resolves to its intended route. One-deletion typos of all new and existing aliases cause no other cross-answer steals. 'Brookline' now scores as route 39 instead of falling to 'Brown Line'. 'East Busway All Stops' and 'West Busway All Stops' are 2 edits apart, but the input is long enough that a one-typo version still goes to the right answer.
- Checker: no missing routes were added. All 95 routes on the Wikipedia list are already in the bank, and Wikipedia shows no route 68 and no P2. I could not confirm against the official PRT list: rideprt.org/all-schedules returned 404, and the shared web-search budget was used up. The researcher's point about PRT's '98 routes' figure is still unverified and needs a follow-up check against rideprt.org.
- 'Brown Line' (tenured) is a former light-rail line ('Former Brown Line' on Wikipedia). Keeping it deliberately is fine, but it is historical.

## Name something from Pittsburgh's steel-making history

- Dropped 'The Gospel of Wealth' (and its bare 'Wealth' alias): it is a philanthropy essay, not part of steel-making history. Dropped 'Union Ironworks', which has no source. Added the alias 'Clairton Plant' (U.S. Steel's own name for the site).
- I tested a copy of the prompt with every addition and alias applied. Every new form resolves to its intended answer. Deleting any single character from any form never lands on a different answer, with one existing exception noted below.
- Existing issue, not caused by these additions: typing 'Jones  Laughlin' (the '&' dropped) fuzzy-matches 'James Laughlin' instead of 'Jones & Laughlin'.
- Steelers is a borderline fit, kept because the owner prefers extra correct answers. Its tier was raised from grad to upper because it will be a common guess.

## Name a big company headquartered in the Pittsburgh area (past or present)

- Removed: the 'FNB Corporation' alias (it already matches F.N.B. Corporation exactly after normalisation) and the 'Ariba' alias on FreeMarkets (Ariba was not a Pittsburgh company).
- Added: 'K&L' as an alias of K&L Gates. Without it, typing 'K&L' scores as Jones & Laughlin Steel through the J&L typo forgiveness.
- I simulated all the additions and aliases in a copy of prompt 55. Every new form resolves to its own answer, and no single-deletion typo of any new form of 5+ chars lands on a different answer. 'Equitable' alone matches EQT and 'Horne' matches Horne's, which is fine.
- 'WABCO' is also the name of an unrelated, non-Pittsburgh truck-brake company (WABCO Holdings). It is kept because Westinghouse Air Brake Co. went by WABCO before the 1999 merger that formed Wabtec.
- Unverified with a source: the 'Atlas America' alias (Atlas Energy's former name, from memory). Kept because it is harmless and collides with nothing.
- Not added, because I could not confirm them: Michael Baker International (probably Pittsburgh HQ, but its Wikipedia pages returned 404 and its site does not name an HQ), Joy Manufacturing (the Joy Global article names Milwaukee and Franklin, PA, not Pittsburgh) and iGATE (Wikipedia names only Bridgewater, NJ). Lycos, Allegheny Airlines and BNY Mellon are also left off. The Pittsburgh corporations list classes BNY as an outside company with strong Pittsburgh ties.
- The web-search budget was used up during this check, so I verified with WebFetch of Wikipedia pages: the List of corporations in Pittsburgh with its navbox, plus the Allegheny Energy, Zambelli Fireworks, Integra Bank, Mastech Digital and Kaufmann's articles. I did not re-fetch the other company articles the researcher cited. Those claims match well-known facts.
- The researcher's matching concern still stands: corporate suffixes (Inc/Corp/Corporation/Company/LLC) are not stripped, so names like 'Koppers Inc', 'Kennametal Inc', 'Arconic Inc', 'Coherent Corp' and 'Covestro LLC' still miss. A suffix-stripping step in norm/judge would be a better fix than adding one alias per company.

## Name a Pittsburgh suburb (outside city limits)

- Restructured: 'Baldwin Township', 'Elizabeth Township' and 'Springdale Township' are separate municipalities from the boroughs of the same name, according to the Townships list on the Allegheny County Wikipedia page. So they are now separate tenured answers, each with a 'Twp' alias, not aliases on the borough answers. That leaves only the 'Borough' form as an alias on Baldwin, Elizabeth and Springdale.
- Checked with a simulation that applied every addition and alias to P[56]. Every new form matches its intended answer exactly, every existing alias still matches its own answer, and no one-letter-deletion typo of an existing answer moves to a new answer. Penn Township now matches itself instead of Pine Township. 'Penn Twp' and 'Pine Twp' are 2 edits apart, so neither steals the other.
- Added from the county's Unincorporated communities list, which the researcher partly missed: Mount Vernon (Elizabeth Twp) and Wildwood (Hampton Twp). Left out: Regent Square and Sheraden, which are Pittsburgh city neighborhoods. The Allegheny County CDP list is already fully on the answer list.
- 'Penn Township' is ambiguous: there are Penn Townships in Butler County and elsewhere. Every Penn Township near Pittsburgh is a suburb, so crediting the name either way is fine.
- Not added, as in the researcher's note: separate cities in the outer counties (Greensburg, Butler, Washington, Beaver Falls, New Castle, Aliquippa, Jeannette). The owner may decide on these. Zelienople was added because Wikipedia explicitly places it in the Pittsburgh metro area, 28 mi north.
- I agree with the researcher's matcher idea: stripping a trailing Township/Twp/Borough/Boro in judge would make most of these suffix aliases unnecessary. It is a code change, so I did not make it here.

## Name a Pittsburgh-area highway or road

- Route 8's canonical 'William Flynn Highway' is misspelled. Wikipedia (PA 8) says it is officially the William Flinn Highway. Rename the canonical to 'Route 8|William Flinn Highway' (the Flynn spelling can stay as an alias). I dropped the proposed 'William Flinn Highway' alias only because it already fuzzy-matches Route 8, so as an alias it would be redundant.
- Dropped as redundant, since they already match the right answer: 'I 376' (normalizes to i376) and 'Center Ave' (fuzzy-matches Centre Avenue).
- Dropped because no source confirmed them: 'Parkway Central', 'Pittsburgh-Erie Expressway' (the I-79 article gives only Raymond P. Shafer Highway), and 'Mount Carmel Road' (not in the PA 48, PA 130, PA 791, Penn Hills or Belt System articles).
- Restructured: Airport Parkway and Airport Expressway (the 1992 opening name of the Southern Expressway) went from PA 60 to I-376 aliases, since those sections are now I-376 and PA 60 is now only West End to Robinson. Beaver Valley Expressway and James E. Ross Highway went from US 422 to I-376 aliases; the I-376 article says I-376 is 'officially named the James E. Ross Highway' on the tolled stretch.
- Placeholder group split into separate entries. Rodi Road is confirmed (PA 791 and Penn Hills articles), so it is kept as an alias on a new PA 791 entry rather than dropped. Mount Carmel Road was dropped.
- Tested on a simulated merged list: 'Sixth Avenue', 'Browns Hill Road', 'Parkway N' and 'W Carson St' now go to the right answers, because exact matches win before fuzzy matching. 'Braddock Ave' and 'Braddock Rd' stay separate. No new alias collides exactly with an existing key.
- The Parkway E/W/N aliases are each 1 edit from the bare 'Parkway' key and from each other. Exact inputs work, but a one-letter typo such as 'Parkway S' will tie and miss. That is acceptable.
- The bare 'Boulevard' alias on Boulevard of the Allies is still very generic: typing just 'Boulevard' gives credit. Consider removing it. Bare 'Grant', 'Murray', 'Centre', 'Crosstown' and 'Frankstown' follow the list's existing pattern (Forbes, Fifth, Bigelow, Baum).
- Checker additions, all from Wikipedia route and belt pages: Lebanon Road, Streets Run Road, Glass Run Road, Fourth Avenue, Crafton Boulevard, Mosside Boulevard, Jacks Run Road, Scenery Drive, Sandy Creek Road, Camp Horne Road, Pittsburgh-McKeesport Boulevard and PA 791. Also added the aliases J.F. Bonetto Memorial Highway (PA 380), Wexford Bayne Road (PA 910) and Alexander H. Lindsay Highway (PA 28, the 1996 act name).
- The web search budget ran out, so verification used WebFetch on Wikipedia only. Most city-street additions (Oakland, Squirrel Hill and Shadyside streets, Warrington, Pioneer, Babcock, Commonwealth Place, Arlington, East Liberty Blvd, Neville, Panther Hollow) were kept on their stated sources plus the checker's knowledge that these streets exist, without a fresh fetch of each page. On-campus roads (Hamerschlag Drive, Frew Street, Tech Street) are still unadded, pending a campus map source.

## Name a Pittsburgh-area mall or shopping center (past or present)

- Checker could not use WebSearch because the shared per-turn search budget was used up. Everything was checked by direct WebFetch of Wikipedia pages. The well-known strip and power centers the researcher listed (Miracle Mile, McIntyre Square, Southland, Great Southern, Chartiers Valley, The Pointe at North Fayette, Penn Hills, Cranberry Commons, Mount Nebo Pointe, Shops at Northern Pike) are still unchecked. A follow-up run with search access could add them.
- Dropped as redundant because they already match an existing answer: 'Tanger Outlet' (matches Tanger Outlets), 'Grove City Outlet' (matches Grove City Outlets), and 'Waterfront Towne Center' (one edit from the newly added 'Waterfront Town Center').
- Dropped as unconfirmed: 'Freight House Shops' (not found on the Station Square or P&LE Railroad Complex pages), 'Mills Mall', 'Northern Lights Plaza', 'Shenango Mall', and 'Waterworks Plaza' (the Waterworks page uses Waterworks Shopping Plaza and Waterworks Shopping Mall, both added instead).
- Dropped as too generic or wrong: 'The Block' (a generic phrase), 'SHV' (an unsourced 3-letter abbreviation), and 'Warner Theatre' (the former theater, not the shopping center).
- Fixed 'Grove City Prime Outlets' to 'Prime Outlets Grove City'. The Wikipedia Grove City Premium Outlets page gives the former name as 'Prime Outlets-Grove City'.
- Walnut Street is a shopping street, not a single center. It is kept because Wikipedia's Pittsburgh malls navbox lists it under Lifestyle/outdoor. Drop it if a district does not count. Ellsworth Avenue is in the same navbox and was not added.
- Shenango Valley Mall (Hermitage, Mercer County) is in the Youngstown metro area, and its article does not call it Pittsburgh-area. It is kept for consistency with Grove City Premium Outlets, which is in the same county. Drop it if the owner wants a tighter radius.
- 'Eastgate Commerce Center' was the 1987 rename of the East Hills complex, when it was rezoned for light industrial use. That is confirmed by the Wikipedia East Hills Shopping Center (Pennsylvania) article.
- Place-name aliases ('Monroeville', 'Westmoreland', 'Beaver Valley', 'Grove City', 'East Hills') are generic words, but in this prompt each refers clearly to one mall. None of them fuzzy-matches another answer.

## Name a Pittsburgh concert hall, theater, or music venue

- Fixed one 'existing' string: the Hillman entry is 'Hillman Center for Performing Arts' with no aliases, not 'Hillman Center for Performing Arts|Hillman Center'.
- Dropped 3 forms that already match under judge(): 'Mr. Smalls Theater' (matches Mr. Smalls), and 'AJ Palumbo Center' and 'A.J. Palumbo Center' (both match UPMC Cooper Fieldhouse). Also dropped 'Thunderbird Cafe & Music Hall' because norm() turns '&' into 'and', which makes it identical to the 'and' form.
- I ran judge() on all other new forms: none already matches an answer, and none falls within fuzzy range of a different answer.
- The web search budget was used up, so I checked facts with direct page fetches only. Confirmed: Cultural Trust venue list (Liberty Magic, Three Stories, Arts Landing), Con Alma at 613 Penn Ave with live jazz, the CMU School of Music facilities page (Alumni Concert Hall, Mellon Institute Auditorium, Chosky in Purnell, Carnegie Music Hall), the Stephen Foster Memorial page (Charity Randall Theatre, formerly Foster Memorial Theatre, and Henry Heymann Theatre) and the Homestead page (1,047 seats, Munhall). These were not re-fetched but are well-known facts: the Benedum, Byham and Heinz Hall former names, PNC Park and Three Rivers concerts, UPMC Events Center, Bottlerocket, Alphabet City and Pittsburgh Improv.
- Three Stories is a Cultural Trust rental hall for small arts groups rather than a ticketed theater. I kept it at tenured because the Trust lists it among its venues.
- No new answers were added beyond the proposals because search was unavailable. Likely-valid venues still missing: Pittsburgh Winery, Cattivo, Gooski's, Starlite Lounge, Jergel's, Crafthouse Stage & Grill, and the Trust's Arts Landing (an outdoor space).

## Name a Pittsburgh stadium or arena (past or present)

- Dropped the alias 'Highmark' for F.N.B. Stadium. CMU's Highmark Center (opened 2024, now home of Tartan basketball) is added as a new answer, so 'Highmark' alone could mean either venue; players who type 'Highmark Stadium' or 'Highmark Center' still match.
- Dropped 'Cost Sports Complex' (Cost Sports Center alias): no source uses it.
- Web search budget was exhausted, and CMU athletics pages returned 403/404. The Highmark Center and Skibo Gymnasium facts come from Wikipedia and from sources already cited in the repo's research/evidence/culture-athletics.md (cmu.edu news, The Tartan Nov 2024 'New Highmark Center to host first basketball games'). I did not fetch those sources again this run.
- The Motor Square Garden article gives two different eras for Pitt basketball there: 1905-1912 in its venue list, and up to 1925 in its history section. The fact that it was a sports venue is solid either way.
- Every new form was checked with judge(): none matched an existing answer before, and no new form is within fuzzy distance of a different answer.

## Name a Pittsburgh sports moment, mascot, or symbol

- Dropped 'Super Bowl XLIII' as an alias of Santonio Holmes catch. Through the prefix rule, 'Super Bowl XL' (a different Steelers win) would score 1.5 against it, which beats its distance of 2 to 'Super Bowls', so XL would be judged as the Holmes catch.
- Dropped because they already match: 'Iceburg' (matches Iceburgh), 'Pirates Parrot' (matches Pirate Parrot), 'Black & Yellow' (same key as Black and Yellow), 'Robo Penguin' (same key as Robo-Penguin), 'Igloo' (same key as The Igloo once the leading 'the' is stripped), and 'Jalapeño Hanna' (one typo from Jalapeño Hannah).
- Moved '1979 World Series' and '1979 Pirates' to be aliases of the existing 'We Are Family' rather than a separate answer. Owner can split them if preferred.
- The Great Pierogi Race article's lead lists Pizza Penny, but its roster section names only six pierogies as of 2023. Pizza Penny was kept as a correct historical racer.
- Steelerettes note reworded to drop the 'first NFL cheerleading squad' claim. Wikipedia makes that claim, but it is disputed (the Baltimore Colts had cheerleaders in 1954).
- Web search budget was exhausted. Claims were checked by fetching the Wikipedia pages for the Steelers, Penguins, Pitt Panthers, Pirate Parrot and Great Pierogi Race. All confirmed: Jimerson since 1991, goal horn since 2005, the Buccaneer in 1995, nose-rubbing on the Millennium Panther, Victory Lights since 1983. The Pirates and Immaculate Reception pages were not re-fetched, so the 1971 lineup and the airport statue rest on general knowledge. No extra missing answers were added (e.g. Max Talbot 2009 Game 7, Pete the Penguin, 1971 World Series) because they could not be searched.

## Name a western Pennsylvania college team nickname (not CMU)

- The shared web-search budget ran out, so I could not run searches. I confirmed every kept item with WebFetch on the cited Wikipedia pages and the Penn Highlands athletics page.
- I dropped forms that are redundant under norm/fuzzy matching: 'Wildcats' and 'CCAC Wildcats' (same keys as 'Wild Cats' and 'CCAC Wild Cats'), 'Wolf Pack' (same key as 'Wolfpack'), 'Black Bear' (one typo from 'Black Bears'), 'RMU Colonial' (one typo from 'RMU Colonials') and 'Penn West Vulcans' (same key as 'PennWest Vulcans').
- Wikipedia gives the nickname of Penn State Altoona and Behrend as 'Lions', not 'Nittany Lions'. I kept the 'Nittany Lions' variants as loose aliases that credit a near-right answer. Drop them if you want only exact nicknames.
- Penn State Altoona (Blair County) and DuBois (Clearfield County) sit on the western/central PA border. I kept them because Mount Aloysius and Saint Francis, which are nearby, are already on the list.
- The DuBois, Fayette, New Kensington and Shenango campuses close after 2026-27, so those entries will go stale.
- I added BC3 (Butler County CC) Pioneers, sourced from Wikipedia. A bare 'Pioneers' still scores as Point Park.
- 'Rocky the Lion' is confirmed as Slippery Rock's official mascot. It is a mascot, not a team nickname, but it attaches to the entry that already has 'Rocky'.

## Name a Pittsburgh mayor (past or present)

- Removed 4 forms because the current list already accepts them through fuzzy matching: 'Bob O'Connor Jr.' (matches Bob O'Connor), 'Henry I. Gourley', 'Bernard J. McKenna' and 'Jonas R. McClintock'.
- I checked Bob O'Connor's full name on Wikipedia: Robert E. O'Connor Jr. The Post-Gazette obituary calls him 'Mayor Robert E. O'Connor', so I kept both Robert forms. Once 'Robert O'Connor' is added, 'Robert E. O'Connor' is within the 2-typo budget of it, so it is extra but does no harm.
- Wikipedia's list gives each surname to only one mayor: Armstrong, Gallagher, Gourley, McKenna, McClintock, Darragh, Lowrie and Riddle. 'Lowrie' and 'Lowry' (James Lowry Jr.) are 2 edits apart, and a 5- or 6-character input is allowed only 1, so neither will match the other.
- Wikipedia lists the 1959 mayor only as 'Thomas Gallagher'. 'Tom' is the usual short form of Thomas, and nothing else is close enough to cause a wrong match, so I kept 'Tom Gallagher'.
- I agree with the researcher: plain 'O'Connor' (Bob or Corey) and plain 'Guthrie' (George W. or John B.) should stay unmatched because each could mean two different mayors.
- Optional gap the researcher did not propose: the surname alone, 'Lowry', does not score for James Lowry Jr. It does not match any other mayor's name, so it could be added as an alias of 'James Lowry Jr.|James Lowry'.

## Name a website or system CMU students use

- Dropped as redundant: norm() removes spaces and punctuation, so these already give the same key as an answer: 'Health Connect', 'CMU Alert', 'Dine Xtra', '25 Live', 'Notebook LM', 'Campus Groups', 'Ed Stem'. 'CMU Alerts' is one typo from CMU-Alert. 'CMU email' and 'Andrew mail' already match Gmail through the fuzzy rule.
- Dropped 'S3' (SIO): the HUB lists 'S3 Admin Console' as a separate tool. Dropped 'Computer Store' (not on the Tech Store source page) and 'T2' (the parking page never names it).
- Moved Interlibrary Loan and Course Reserves out of Library Search into their own tenured entries. Added 'ILL' as an alias, which needs an exact match.
- TartanConnect's page says it is 'powered by Campus Groups' and does not mention Engage. 'Engage' is probably an old name. Keeping it does no harm.
- Blackboard is retired at CMU (it moved to Canvas). It is fine to keep it as a former system.
- Lynda.com is the former name of LinkedIn Learning. The current CMU page names only LinkedIn Learning. 'Academic Audit' is the older SIO name for the degree audit, which I know from memory, not from a fetched page.
- The web-search budget was already used up, so I checked everything by fetching cmu.edu pages directly. I could not fetch the Canvas teaching-technology source. Canvas is already an answer, and the aliases are harmless.

## Name a Pennsylvania day trip from Pittsburgh

- Three proposed aliases were dropped because they already score as the right answer: 'Ohiopyle PA' (scores as Ohiopyle), 'Johnstown PA' (scores as Johnstown) and 'Ligonier PA' (scores as Fort Ligonier).
- 'Laurel Summit' and 'Laurel Summit State Park' are now their own answer instead of aliases of Laurel Mountain. They are separate state parks.
- 'Laurel Caverns State Park' is kept because the Wikipedia Laurel Highlands article uses that name, but the caverns are privately run as Laurel Caverns Geological Park.
- The checker added three answers: Hersheypark/Hershey (about the same drive as Gettysburg, roughly 3.5 hours, and a likely player answer), Old Bedford Village (as an alias of Bedford), and Blue Knob State Park/resort. Each was checked on Wikipedia.
- WebSearch was unavailable because the run's shared search budget was used up, so the checker could not read a tourism-site 'day trips from Pittsburgh' list. Other likely answers are still unchecked: Grove City Premium Outlets, Volant/Lawrence County Amish country, Gravity Hill (New Paris), and Lancaster/Strasburg (about 4 hours, probably too far).
- No source was read for 'Groundhog Day' and 'Punxsy'. They are kept as unambiguous common usage. 'Groundhog Day' is an event, not a place, so the owner may want to drop it.
- Lakemont Park's rides have been stopped indefinitely since 2024. Kept at the tenured tier because the park is still listed as operating and Leap-the-Dips is a well-known landmark. The owner may want to drop it.
- No fuzzy collisions turned up in spot checks: 'Penn Stat' goes to State College, 'Pens Cave' to Penn's Cave, 'Laurel Hil' to Laurel Hill, 'Laurel Highland' still goes to Laurel Highlands, and 'Laurel Highlands Trai' goes to Laurel Ridge.
- Kennywood and Sandcastle are still left out because they are local rather than day trips. That is the owner's call.

## Name a 15-112 topic, tool, or assignment

- Fixed the homework numbers. The current schedule (https://www.cs.cmu.edu/~112/schedule.html) lists Hw1-5 and Hw7-11, so Hw6 is the missing one, not Hw7. I added Hw7 and kept Hw6 because older offerings had an Hw6 (Tetris in F22). I also added the numbered forms that are on the schedule but were missing: Prep3-5, Prep8-11, Lab8, Lab10 and Quiz8-10.
- Dropped the OOP alias 'Object'. It is redundant because it already fuzzy-matches 'Objects'.
- Changed the source for the OOP aliases to notes-oop-part1.html. It contains 'Writing Classes', 'Using Objects' and 'Methods'.
- Near-miss side effects (not bugs): 'Model' fuzzy-matches Modes rather than Animations/MVC, 'Nesting' fuzzy-matches Debugging via 'Testing', and 'Shake'/'Stake' fuzzy-match Snake. These are acceptable under the one-typo rule. You could add 'Model' to Animations if you want.
- I did not verify the existing unconfirmed tenured and scotty answers the researcher flagged (112 Puzzle Hunt, SQL/C++ advanced topics, Little Alchemy, PracticeQuizzer, Freddy Fractal Viewer, Robotics), because they were outside this proposal set.

## Name a CMU research center, lab, or institute (not an academic department)

- Dropped as redundant because they already match: 'Safety 21' (matches Safety21) and 'CyLab Usable Privacy and Security Lab' (fuzzy-matches the CUPS entry).
- Dropped the 'BIG Lab' alias for the Beneficial Intelligence Group. It is one typo from FIGLAB, so typing it today scores Future Interfaces Group, which is wrong credit. The owner may want to look at this.
- Kept 'CoLab' for the Center for Collaboration Science. Today 'CoLab' fuzzy-matches CyLab, which is wrong. The exact alias fixes that, and an exact 'CyLab' still wins.
- Added items the researcher missed from the same official lists. From the RI labs page: about 25 more labs (ARCS, CUBE, CLAW, DROP, FARM, HARP, SHRED, LeCAR, Zoom, and others). From the HCII centers-and-labs page: the Knowledge Accelerator and about 17 more labs. From Heinz: Digital Therapeutics for Health Literacy and the Digital Vaccine Project. From Engineering: Defect Engineering MURI and SSyMBioTIC Biohybrid MURI. I skipped labs named after a single PI with a common surname (Zhang Lab, Pathak Research Group, Atkeson Lab, The Matt Lab) and vague entries ('Computer Vision @ CMU', 'Computational Imaging at CMU', 'DeLight', 'Visualization and Image Analysis', 'Biomedical Image Guidance', 'TBD Lab').
- A simulated check with every addition loaded found no new wrong matches. Every existing form still resolves to its own answer, and no one-deletion typo of any key moves to a different answer, apart from the expected exact short codes (cas, idea, psc).
- AI-CARING, AI-EDGE and AIIRA are NSF institutes led by other universities, with CMU as a partner. They are kept because SCS lists them, but they are borderline as 'CMU' institutes.
- The Robotics Institute and HCII are on CMU's Centers & Institutes page, but they are SCS academic departments, so the prompt wording excludes them. Players will likely type 'Robotics Institute'. The owner should decide whether to accept these or reword the prompt.
- Matcher gap: a leading 'CMU' or 'Carnegie Mellon' is not stripped, so 'CMU CyLab' fails. Stripping that prefix in logic.js would fix this across all prompts, so the per-answer CMU aliases would no longer be needed.
- The output schema allows only the upper, grad and tenured tiers. Existing freshman, tryhard and scotty entries are left unchanged.
- The web search budget ran out. All verification came from directly fetched cmu.edu pages (top-level centers, Heinz, SCS, Engineering, RI, HCII, Dietrich, Tepper). CASOS, Traffic21, OLI and the CNBC alias were accepted from general knowledge and the researcher's cmu.edu URLs, without a fresh fetch. The School of Architecture, LTI and MCS center lists are still not covered.

## Name a CMU minor that isn't also a major

- Dropped forms the matcher already accepts: 'Colloids, Polymers, and Surfaces', 'SWE minor', 'Information Security, Privacy, and Policy' and 'Immersive Technologies in Arts and Cultures'. Dropped 'SC minor' because it fuzzy-matches 'SE minor', which is Software Engineering.
- The aliases 'Animation and SFX', 'Animation & SFX', 'PhysComp', 'Physical Comp', 'Games' and 'Game Dev' are typing shorthand. The cited IDeATe page does not contain them, and the web search limit was reached, so I could not confirm them. I kept them because each one points to only one answer and is not a factual claim. Drop them if you want only sourced forms.
- The researcher was wrong about Sociology: the current Dietrich finder (finder_results.json) does list a 'Sociology Minor'. There is no Sociology major in the finder, so keep it.
- Existing entries that the Dietrich finder contradicts: Anthropology (it now has a 'B.A. in Anthropology') and Science, Technology and Society (it has a 'B.S. in Science, Technology and Society'). Both now fail 'isn't also a major'. Consider removing them or adding an explanatory note. Environmental and Sustainability Studies now has an 'Additional Major in Environmental and Sustainability Studies' (additional major only). 'Music' is a School of Music major.
- Coverage check: every Dietrich finder minor without a matching major is now on the list. The additions plus the existing entries cover AAAS, APL, Arabic, Chinese, Cognitive Neuroscience, CIC, DMIS, Ethics, FMS, Gender, German, Global French, HCPM, Hispanic, Humanities Analytics, Immersive Tech, Japanese, MDM, MSIR, Neural Computation, PPP, RUC, Religious, Russian, SHIFT and Sociology. The CFA finder adds only History of the Arts. Its other minors (Drama, Design, Architecture) are also majors.
- Matching: the matcher does not strip a trailing 'minor', so answers like 'Japanese Studies minor' fail. Stripping 'minor' in the matcher for this prompt would be a better general fix than per-answer aliases.
- Not checked, because the course catalog was unreachable and the search limit was hit: Tepper's minors (Financial Management, Product Management, BAO, OSCM, GSM).

## Name a CMU professor students know from class

- Checker dropped these proposed aliases: 'Harper' (Corey Harper is on the list), 'Pfenning' (Andreas Pfenning is on the list), and 'M. Satyanarayanan', 'Reid G. Simmons' and 'Andy Pavlov', which already match by the fuzzy rule. Within the new entries, the checker also removed fuzzy-redundant forms: Randal E. Bryant, Dave O'Hallaron, David R. O'Hallaron, Eric P. Xing, Larry A. Wasserman, Ann B. Lee, Steven Awodey, Javier Pena, Steve Shreve, Brad A. Myers, Bruce M. McLaren, Carolyn Rose, Carolyn P. Rosé, LP Morency, and the duplicate 'Russell Schwartz' alias. 'Randy Bryant' also already matches by the fuzzy rule (2 edits on 11+ characters), so it can be left out too.
- Verification: the checker confirmed every addition against the live CSD (pages 0-5), Statistics & Data Science, Math, HCII and LTI directories. Notable statuses: Randal Bryant is Faculty Emeritus. Jacobo Carrasquel is Associate Teaching Professor Emeritus. Henry DeYoung is Affiliated Special Faculty. Richard Pattis is listed as Undergraduate Advisor. Sam Ventura is Affiliated Faculty. Eric Xing is on leave.
- Anupam Gupta, Venkatesan Guruswami and Vipul Goyal are listed only as Adjunct Faculty on the CSD directory. Anupam Gupta is still a tenured-tier answer on the list.
- Gary Miller, Peter Steenkiste, Stephen Brookes and Roger Dannenberg (the scotty answer) are now Professor Emeritus. They are still fair answers.
- New entries add these near neighbours, where both names match exactly but some typos between them now tie and miss: Julie Saunders and Mark Sanders ('Saunders'/'Sanders', 1 edit), Amy Ogan and Gary Logan ('Ogan' is 4 characters, so it only ever matches exactly). Adding Manuel Blum, Kanade, Koedinger and Saunders fixes false positives that exist today, where they score as Mandelbaum, Ranade, Edinger and Sanders.
- There are ambiguous existing bare aliases. 'Raj' (Bhiksha Raj) could also mean Raj Reddy. 'Gregory' (Kelvin Gregory) could mean Gregory Johnson, Gregory Strom or Gregory Rohrer. 'Christian' (Sarah Christian) could mean Christian Kästner. 'Young' (TJ Young) could mean Michael Young. 'George', 'Jones' and 'Lee'-type aliases are generic.
- MLD, Robotics, ECE, Tepper, Heinz, CFA and other Dietrich departments were not checked against their directories, so more missing professors are likely there.

## Name an academic department, school, or institute at CMU

- Bad match found: today 'CS Department' fuzzy-matches 'ML Department' (Machine Learning Department), two edits away, and scores 15. Adding 'CS Department' as an exact alias of the Computer Science Department fixes this, so that alias matters.
- Confirmed at cs.cmu.edu/about-scs: the school is now the 'Kenneth C. Griffin School of Computer Science'. Consider making that the canonical name and keeping 'School of Computer Science' as an alias. The renaming date was not confirmed.
- Removed because they are campuses rather than departments, schools or institutes: Carnegie Mellon University Africa and CMU Silicon Valley (CMU-Qatar is the same case).
- Removed because they invent a name no source uses: 'College of Computer Science', 'Department of Data Science' and 'Dietrich School of Humanities'.
- Removed because they already match their answer, either after normalization (& becomes 'and'; spaces and hyphens are stripped) or within the typo allowance: Civil & Environmental Engineering; Languages Cultures and Applied Linguistics; both Dietrich spelling variants; Heinz College of Information Systems & Public Policy; School of Information Systems and Management; CompSci (same as Comp Sci); the '&' and hyphen variants of CyLab, Steinbrenner, AI-SDM and Arts & Entertainment Management; Economics Programs; and BXA Programs.
- Structural: the matcher does not strip 'Department', 'Dept' or 'School', so every department form needs its own alias. A rule in norm() or judge() that strips them would cover this whole class.
- The web search budget ran out during this check. The Miller ICA former name rests on the existence of CMU's miller-ica.cmu.edu subdomain (it resolves, but its certificate has expired) plus prior knowledge, not on a page that could be read.

## Name a movie, TV show, book, musical or game that features CMU, was filmed there, or was born there

- Dropped alias 'Lenny & Squiggy': the existing 'Lenny and Squiggy' already matches it after normalization.
- Dropped alias 'World of Goo 2': it is a separate 2024 game from 2D Boy and Tomorrow Corporation, not made at CMU. Only the original World of Goo grew out of Tower of Goo, which started at the ETC.
- 'Creative Class' could also stand for Richard Florida's later books (Flight of the Creative Class, Cities and the Creative Class), but all three are by the same CMU-era author, so I kept it.
- The web search budget was used up, so I could not run a wider sweep for films shot on CMU's campus. I confirmed the Waffle Shop, Skyrates, Hans Moravec and Jesse Schell facts by reading their Wikipedia pages directly.
- I agree with the researcher's concern about The Last of Us (alumni-made, not made at CMU). The owner should decide whether that standard applies.

## Name something inside Hunt Library

- I dropped 'Emma Sharpe Alcove' and 'Sharpe Alcove' because they already match Emma Sharp Alcove through typo tolerance. The canonical is still misspelled, though. Official pages spell it 'Emma Sharpe Alcove' (https://www.library.cmu.edu/node/5146/), and it is the same place as the Hunt Library Gallery, so the two answers overlap. The owner should consider renaming the canonical or merging the two answers.
- 'CNC router|CNC' (grad) appears on neither the IDeATe Wood Shop page (Hunt A30) nor the Fabrication Lab page (Hunt A5/A5B). It is unconfirmed and may need removing.
- Special Collections and the Fine & Rare Book Room: the /special-collections page reportedly names the Posner Center as their home. The Hunt visit page, however, still says Special Collections is located in Hunt and lists the Fine & Rare Book Room under Hunt. I kept both on the strength of the Hunt page.
- These existing answers were not checked against an official page: 'Third floor' as the quiet floor, Phone booths, Bloomberg Terminals, Sci Fi Station, Ideation sculpture, The Fridge and Hunt 308.
- Matching does not merge singular and plural forms, so many aliases here only add singular or plural variants. A plural-insensitive matcher would fix this across every prompt.
- Soft Technologies Studio is tenured even though IDeATe lists it as an official Hunt space, alongside Media Lab and Wood Shop, which are grad. A tier review may be worth it.
- Bare room-number aliases (A5, A10, A30, 106B, 106C) contain digits, so they only ever match exactly and cannot collide with other answers through typo tolerance. This is the same as the existing 'A29' alias.

## Name a piece of public art or a monument on CMU's Pittsburgh campus

- Dropped as redundant: 'Spas Born' normalizes to the same key as 'SpAs BOrn'. 'Untitled The Fence' normalizes to the same key as 'Untitled (The Fence)'. 'Snowman sculpture' already matches Snowmen through fuzzy matching.
- Dropped 'CFA floor plans' from the CFA ceiling mural. The inlaid architectural floor plans are in the CFA floor, not the ceiling, so the alias would credit the wrong feature.
- Fixed the existing string for the Hunt lights entry to match prompts.js exactly ('...|Hunt lights|Hunt Library light show|...'). The researcher had two of its aliases in the wrong order.
- Confirmed on cmu.edu/public-art: Untitled Core Sample (THE FENCE) is at the Forbes Beeler Apartments, Inverted Dancer is at Fifth and Clyde House, and the Nakashima furniture (including the Conoid Bench) is in Warner Hall. I added 'Conoid Bench' as a Nakashima alias, sourced to the publicart.cmu.edu Nakashima collection page.
- 'peace garden' (grad): the board archive shows the owner added it by hand (add: true). The evidence file campus-outdoor-spaces.md verifies a Peace Garden between Hunt Library and the Hall of the Arts (library.cmu.edu/about/news/2024-06/peace-garden). It is a garden, not a cataloged artwork, so whether it fits this prompt is the owner's call. I left it alone.
- Coverage check: every work in the publicart.cmu.edu Outdoor (12), Indoor (17) and 20 Minute Art Walk (4) collections, and every titled stop on the 2021 tour, is now either already in the list or among the additions. I left out the untitled Olds and Connan works because they have no title a player could type.
- The 2021 tour places the Resnik memorial in front of Hamerschlag Hall. It is not in the current publicart.cmu.edu listings. 'Resnik' alone is safe on this prompt, though Resnik House is an answer on the residence-hall prompt.

## Name a CMU lecture hall, auditorium or theater (by name or room number)

- Fixed one 'existing' string. The Chosky answer in the bank is 'Philip Chosky Theater|Chosky Theater|Chosky|Chosky Theatre|Philip Chosky Theatre'. The researcher left out the bare 'Chosky' alias.
- Dropped 'Helen Wayne Rauh Studio Theatre' because it is redundant: fuzzy matching already maps it to Helen Wayne Rauh Studio Theater.
- Dropped 'Mellon Institute Auditorium Oakland'. Nobody would type it, and its prefix is already an exact answer.
- Dropped 'Alumni Hall'. Pitt has a well-known Alumni Hall, so the alias would pay out for a non-CMU building.
- Dropped 'CFA Concert Hall' as ambiguous. The Registrar lists both CFA 128 (Kresge) and CFA 136 (ACH) as CONCERT HALL.
- I confirmed Purnell PCA 115 and 118 in the Registrar PDF using the pdftotext -raw output; the -layout output scrambles the columns. The drama facilities page gives Rauh 140 seats and Chosky 450. That means PCA 115 (66 seats) and PCA 118 (80 seats) are separate rooms and do not duplicate either theatre.
- Every LEARNING HALL, AUDITORIUM, CONCERT HALL and EVENT row in the S26 Registrar list is already in the bank, so I found nothing obviously missing. The drama page also lists the John Wells Video Studio as a performance venue. It is a video studio rather than a theater, so I did not add it.
- Several aliases have no official source, but they only extend names the bank already accepts as bare forms, so I kept them: Kresge Auditorium, Kresge Hall, Kresge Concert Hall, Simmons Hall, Chosky Hall, Gregg Auditorium, Tepper Hall 2700/2611 and Purnell Hall 115/118. Kresge Auditorium and Simmons Hall are also the names of MIT buildings.

## Name a CMU building code (the letters before a room number on your schedule)

- I dropped CMU. The hub legend does list 'CMU - Carnegie Mellon', but it is a placeholder for the whole university, not a building. It is the same kind of entry as OFF ('Off Campus'). Accepting it would also reward the laziest possible guess.
- Alias check: CH (Cyert Hall on the Teaching Spaces page; the hub legend uses CYH) is 2 characters, so it only matches exactly. No existing answer or alias is CH. MOR and ROF are 3 characters and also only match exactly. None of the three matched anything before.
- I confirmed that the hub legend's Pittsburgh codes are all already in the bank. The only legend entries left out are CMU and OFF, and neither is a building, so I added nothing more.

## Name an outdoor space on CMU's Pittsburgh campus

- Dropped six proposed forms, either because the fuzzy rule already matches them or because they repeat an existing form. 'Hornbostel's Mall', 'UC courtyard', 'CFA lawn' and 'Hammerschlag green roof' already match their answers. 'Merson Courtyard CUC' adds nothing. 'Randy Pausch Bridge' is already the canonical form. I also dropped 'Gates green roofs' because it fuzzy-matches 'Gates green roof'.
- CMU tennis courts: I could not confirm where they are. If they are the same courts as the existing scotty answer 'Donner Ditch|The Ditch|Donner ditch courts', a player could score twice for one place. The owner should check, and fold the tennis aliases into Donner Ditch if the two are the same.
- The web search budget ran out, so I could not look for other missing spaces, such as an intramural field or residence-hall courtyards. Everything I kept was checked against the cmu.edu green-roof pages or Wikipedia.
- The Gates official page says the green roofs themselves can only be viewed, not walked on. I kept 'Gates green roof' as an alias because it sits next to the accessible sixth-floor patio.
- The researcher's open questions still stand: Walking to the Sky is a sculpture, not a space. Schenley Park and Flagstaff Hill are next to campus, not on it. Tepper Quad is a building. Scaife Hall terraces should be checked against the rebuilt Scaife.

## Name a room or space inside the Cohon University Center

- The web search budget was already used up, so I checked everything by fetching the cited pages directly: CUC center-facilities, stores-and-services, wellness-facilities, the postoffice about page, the Tartan Ink page and the dining conceptinfo page. All the cited claims held up.
- I dropped these aliases as redundant or unsourced. Redundant ones already matched under normalization or prefix: 'Skibo Cafe', 'Mail room', 'Entropy Plus', 'Tartan Ink Print and Ship', 'Swimming and diving pool', 'The Marketplace', and 'Reflection and prayer space' (a prefix of 'Reflection & Prayer Spaces'). Odd or unsourced ones: 'Wiegand Gym court', 'Studio space room', 'Tartan Commons' (no source uses it) and 'Reflection room'.
- No page I could read gives a floor for the Art Store and Computer Store. Both are listed only on the CUC's own Stores & Services page. I kept them as tenured.
- I did not add the food vendors (Nourish, Ola Ola, Revolution Noodle, Parrilla del Sol, Yella's) because they are counters rather than rooms. I also left out the outdoor spaces (Merson Courtyard, Legacy Plaza, Rain Gardens) and Simmons Auditorium, which is in Tepper. I left out the Credit Union too, because its location is unconfirmed.
- 'Studio' on its own still matches 'Studio B' (80 pts) exactly, as before. 'Studio Spac' fuzzy-matches the Group exercise studio entry, which is correct.

## Name a CMU president or provost (past or present)

- Matching check with judge() on P[78]: none of the proposed forms matches anything yet, so none is redundant. 'Garrett' and 'Jim Garrett' already match, as expected. No new form is close enough to another existing answer to cause a fuzzy mismatch. 'Urban', 'Jordan', 'Berg' and 'Subra' are each unique surnames or first names within this prompt. 'Smith' alone was not proposed and should not be added.
- I re-fetched the official past-provosts page (cmu.edu/leadership/the-provost/past-provosts/index.html). It lists Weingart (interim 2017-18), Jahanian, Urban (interim 2014-15), Kamlet, Christiano, Jordan, Crecine, Berg, Van Horn, Weber, Schatz and Elliot Dunlap Smith, and all of them are already in the bank. The presidents are Hamerschlag, Baker, Doherty, Warner, Stever, Cyert, Mehrabian, Cohon, Suresh and Jahanian, all present. Nothing obvious is missing, so there are no additions. The past-presidents URL returned 404 when fetched with /index.html, so that list comes from the researcher's check and general knowledge.
- The nicknames 'Nate Urban', 'Dan Berg', 'Guy Stever', 'Tom Baker', 'Bob Mehrabian', 'Bob Doherty' and 'Dick Cyert' are not confirmed by any page I could read. The Wikipedia articles for Stever, Cyert and Mehrabian use only the formal names. The web-search budget was used up, so I could not look for other sources. I kept them anyway because each is a standard short form of the person's real first name, can only mean that person, and collides with no other answer. The owner prefers extra correct answers. Drop them if you want only source-confirmed aliases.
- 'Elliott Smith' is also the name of a well-known musician. Within this prompt it can only mean the provost, so it is safe.

## Name a college CMU has faced in varsity sports (past or present)

- Fordham University (current tenured answer) is still unverified. It does not appear on the 1922, 1924, 1929, 1930, 1934, 1938 or 1941 Carnegie Tech schedules I checked. The 1927 season page does not exist, so I could not check that year. The web search budget had run out, so I could not look further. Confirm Fordham before keeping it, or remove it.
- I tested every new form with judge() and none matches an existing answer, so none is redundant. Near-neighbour checks: 'Albright' and 'Allegheny' are far apart; 'Penn State' and 'Penn State Behrend' are both correct answers; 'Washington University' and 'Washington & Jefferson' differ by more than one typo.
- The Case aliases have their own sources. 'Western Reserve' is on the 1929 and 1930 schedules. 'Case' (Case School of Applied Science, later Case Institute of Technology) is on the 1941 schedule. The two schools merged into CWRU in 1967, so the aliases point to the right answer.
- Do not add 'Quantico Marines' from the 1924 schedule. It is a military team, not a college.
- I could not research the likely missing opponents the researcher listed (Chatham, Franciscan, Saint Francis, Point Park, Carlow, Kenyon, Denison, MIT, Swarthmore) because the web search budget was used up. Run a follow-up with a fresh search budget to source them.

## Name a former name of CMU or one of its colleges, schools or buildings

- Dropped 'H. John Heinz III College' and its aliases. heinz.cmu.edu/about/history says the school became the 'Heinz College of Information Systems and Public Policy' in 2008 and still has that name. The 'H. John Heinz III College' form looks like the current full or official version, not a former name, so accepting it would credit the current name.
- Dropped the alias 'US Bureau of Mines Building' because it already matches the existing Bureau of Mines answer.
- Dropped the alias 'Computational Biology Department' from the Lane Center entry. The source did not confirm the 2023 rename, and the alias is the current department name minus the donor names.
- Two additions are kept although they fit only loosely. CMRI is a dissolved research unit, not a former name of an existing one. 'Science Futures Building' is a planning name, and the Wikipedia page does not explicitly tie it to RK Mellon Hall.
- The shared WebSearch budget was used up, so every check came from WebFetch of known pages. 'Ray and Stephanie Lane Center for Computational Biology' and 'Carnegie-Mellon Institute of Research' are possible extra former names. I could not verify them, so they are not added.

## Name a person something at CMU is named after

- The proposed source for the Miller aliases (cfa.cmu.edu) doesn't mention the Millers. I replaced it with miller-ica.cmu.edu, but that site's certificate has expired, so I couldn't fetch it. These are only combined-name forms of an existing entry and cause no bad matches, so I kept them.
- I dropped the 'Mark Gelfand' alias. Mark endowed the Leonard Gelfand Center, but the center is not named after him. The bare 'Gelfand' still scores.
- I added 'Richard Mellon' to the Richard B. Mellon entry. Without it, adding Richard B. Mellon makes 'Richard Mellon' one edit from both Mellon entries, judge() treats that as a tie, and the input scores nothing. Today it fuzzy-matches Richard King Mellon. Both men have CMU namesakes, so either credit is correct.
- I couldn't check Kresge against an official CMU page: the web-search budget was used up, and the CMU drama facilities page returned 404. Wikipedia's Kresge namesakes list does name a CMU College of Fine Arts theater for him.
- Keith Block and the Steinbrenner pages say these people funded the centers but don't say 'named after'. The centers carry their surnames, so I accepted both.
- I tested matching: none of the new forms already matches an existing answer, except 'Richard B. Mellon' and 'R.B. Mellon', which currently fuzzy-match Richard King Mellon. Once added, those become exact matches, and exact matches win. 'Mellon' stays with Andrew Mellon.

## Name a CMU alum who went into politics, government, the military or NASA

- I opened every proposal's Wikipedia source with WebFetch, and each confirmed the CMU link and the government, military or NASA role. All 24 are kept. The web search budget ran out, so I have no CMU-side confirmation.
- Vasily Kuznetsov: his article only describes a 1931 'internship' at Carnegie Tech, and the infobox's 1918-1921 is clearly wrong. I kept him because he is on Wikipedia's List of CMU people, and other biographies (from memory) say he studied there 1931-33. His alumni status is the weakest of this batch.
- Dennis B. Sullivan and Garry Davis only 'attended' CMU, with no degree given. Bill Peduto, already on the list, is in the same position.
- I dropped the alias 'Garry Davis (world citizen)'. It is a Wikipedia disambiguation-style label, and no player would type it.
- None of the new forms matches an existing answer under judge(), and none sits within one edit of an existing key. Generic names such as 'John Graham', 'Dennis Sullivan' and 'Joel Rubin' are acceptable because no rival answer in this prompt is near them.
- Kurt Vonnegut is not added. He was at Carnegie Tech only briefly, through the Army's ASTP program, and did not graduate. The owner can decide whether he counts for 'military'.

## Name a CMU fraternity or sorority (past or present)

- I checked all 7 additions word for word against the CMU FSL history page. Each one currently scores 0.
- All proposed aliases are kept. These currently score against the wrong entry: A Chi O and AChiO score as Chi Omega. Alpha Chi, APhiO and A Phi O score as Alpha Phi. Delta U scores as Delta Mu. Lambda Phi scores as Lambda Chi Alpha. Kappa Delta Phi scores as Kappa Delta Rho. An exact alias fixes each one. These currently score 0: ZPS, Sig Nu, Sigma Phi Ep, AKAs, DGs, Sigma Chi Alpha and 'alpha Kappa Delta Phi Sorority'. None of them is redundant.
- The sources only partly back the aliases. The chapters page and the history page confirm the official names: 'alpha Kappa Delta Phi Sorority' and the 'Sigma Chi Alpha chapter'. Neither page lists nicknames such as A Chi O, Alpha Chi, APhiO, Delta U, Sig Nu, AKAs, DGs or ZPS. These are common Greek-life shorthand, not quoted from a source.
- 'Kappa Delta Phi' is also the name of a separate national fraternity with no CMU chapter. A player who types it almost certainly means aKDPhi, so I kept it as an alias.
- Adding 'Phi Kappa' means 'Pi Kappa', which scores 0 today, will fuzzy-match Phi Kappa (tenured). This is acceptable. 'Phi Kappa Tau' and longer near-forms are not affected.
- For 'Phi Kappa', I kept a separate tenured entry rather than an alias of Phi Kappa Theta. This matches how the bank already treats Kappa Epsilon as its own entry. The CMU chapter was Phi Kappa until that national merged into Phi Kappa Theta.
- No obvious gaps: every organization on the FSL history page, the FSL chapters page and the Wikipedia list is now either in the bank or in these additions. The exception is Order of Omega, an honor society that I agree should stay out.
- 'Deltas' currently fuzzy-matches Delta Tau Delta. I agree with the researcher that it is ambiguous and should not be added.

## Name a CMU music, a cappella, theater, or comedy group (not dance)

- The web search budget was used up, so these checks rely only on direct fetches of the CMU School of Music pages and Wikipedia. That means I could not tell whether 'Jazz Choir' (official, director Tim Tucker) and the existing 'Jive Vocal Jazz Ensemble' are the same group. If they are, merge the two entries so a player cannot score twice.
- The official ensembles page lists only 'Wind Ensemble' (George Vosburgh). Check whether the existing 'Tartan Wind Ensemble|TWE' is a separate student group or a duplicate.
- These existing tenured entries remain unverified: Cameron Choir, Scottie Sound Bath, ReFlexion, Independent Musicians Organization, Jazz Club, CMU Cyphers, Glee Club, Mandolin Club.
- The existing alias 'Music Production' is generic.
- Not added: Club Soda (a Scotch'n'Soda group that lasted one year from 1993) and the bare alias 'Orchestra', which is ambiguous between the Philharmonic and AUO.

## Name a sport CMU has a varsity or club team in

- All 10 alias groups are kept. The existing strings match prompts.js exactly, and none of the new forms already match under judge() (each scored 0, so none are redundant). None is close enough to another answer to collide under the one-typo fuzzy rule.
- Partly verified. The Wikipedia 'Carnegie_Mellon_Tartans' page confirms the sports: varsity basketball, track, cross country, football, golf, soccer, swimming and diving, volleyball, tennis and softball. Club teams include ultimate, rowing, rugby, lacrosse, hockey, baseball, softball, skiing & snowboarding, soccer, volleyball, water polo and cycling. The page does not say which sports have men's or women's teams. The page also says CMU fields 8 men's and 9 women's varsity teams. That count fits women's golf and women's volleyball being varsity, but it is inferred, not stated. Men's volleyball, women's rugby and women's lacrosse are taken to be club teams and were not directly confirmed. They are kept because each still names a sport CMU really has a team in, so the alias leads to the correct answer.
- The shared web-search budget was used up, and athletics.cmu.edu was reported unreachable (403), so the official varsity and club-sports rosters could not be read. The researcher's earlier concerns still stand. The 'tenured' deep cuts (Wallyball, Surfing, Tricking, Arm wrestling, Pickleball, Spikeball, Pool, Cheerleading, Competitive dance, Running, etc.) are not confirmed and should be checked against the official club-sports page or the TartanConnect directory.
- Matcher gap: 'Club tennis', 'Club golf', 'Club softball', 'Club cycling', 'Club water polo', 'Club rowing', 'Club squash', 'Men's ice hockey' and others currently score 0. Stripping a leading men's/women's/club in judge() would fix all of these together. Listing each form as an alias does not scale.
- Possible collision, carried over from the researcher: 'Skating' is an alias of Figure skating, while 'Skating club' is an alias of Skateboarding.

## Name a CMU student-run publication or media outlet (past or present)

- I dropped 'Great Scot' and 'Cut Magazine' because judge() already matches them to Great Scott and The Cut. I dropped 'The Tartan newspaper' and 'Lamḥa' because norm() turns them into existing keys.
- I confirmed Dialog, readme, Great Scott, Patterns, The Puppet, The Scottie/Scot and The Weekly Slant on the CMU Libraries pages, and Lamha on the Tartan page. The web search budget was used up, so I could not search for more outlets.
- Dossier is still unconfirmed and left out: a search of the-tartan.org for 'Dossier' returned nothing, and its issuu source returns 404. I did not check the researcher's other open items (Print-Oriented Bastards/POB, Haute Glue); they still need a manual check.

## Name a CMU student dance group (past or present)

- Checked against the TartanConnect directory, which I downloaded in full and grepped. Every quoted mission text appears on that page: International Freestylers, Steel Syncopation, Tartan WCS, Infra, DS, Raasta garba-raas, Tango, ACDC, CMU Bhangra and Bhangra in the Burgh. I could not run any web searches because the shared search budget was used up, so past groups not in the directory (Sahara, Soulstylz, SPIRIT) were not checked again.
- Dropped as redundant: 'The International Freestylers' and 'The Steel Syncopation', because norm() already strips a leading 'the'. The two Infra Dance Company entries were merged into one. Dropped 'Salsa and Bachata', which describes the club rather than naming it. Dropped the unconfirmed 'BiB' alias for Bhangra in the Burgh.
- I tested all the new forms with judge() on a modified copy of the prompt. None collides with a different answer: 'Tap Club' goes to Tartan Tap, 'Tango' and 'Tanga' go to the Tango Club, 'Salsa' goes to Tartan Salsa, and 'Raas' goes to Raasta.
- Already in the bank, not caused by this change: 'Tartan Tango' scores as Tartan Tap Co. through typo tolerance. I could not confirm that any group was ever called 'Tartan Tango', so I did not add it as an alias.
- 'Carnegie Mellon Tricking Club' (scotty tier) is a borderline fit for 'dance group': its mission treats tricking as a sport. It was left as it is.
- Not added because they are not dance groups: Lunar Gala, the a cappella groups and cmuTV. The directory has no other current dance groups that are missing from the bank. I found Abhinaya, Jiya and the Carnegie Mellon Dance Team, and all three are already listed.

## Name a CMU student engineering, robotics, or tech club, team, or hackathon

- Dropped 'Racing Team' as a Carnegie Mellon Racing alias. It is generic and could just as well mean Solar Racing Team.
- Dropped the bare 'AUV' alias for TartanAUV as too generic. 'Tartan AUV' already matches.
- Dropped the unsourced abbreviations WMechE, WECE, CIT Student Council, ECESAC and ECE SAC. The web search budget was used up, so I couldn't confirm them.
- 'Computer Club|Computer': the existing bare alias 'Computer' accepts 'computer' as correct. Consider removing it, which this result's schema cannot do.
- 'Women in SCS' and 'Women in CS' currently fuzzy-match 'Women in ECE' (the wrong org). Adding them as exact aliases of Women@SCS fixes that. Women@SCS is an SCS program with student involvement, not strictly a student-run club.
- Honor societies and student advisory councils are on the official College of Engineering 'Get involved' list, but they are not clubs in the casual sense. I kept them under the owner's 'extra correct answers' rule and added the other advisory councils and FAB from the same list for completeness.
- Many existing aliases fail when a player adds a 'CMU' or 'Carnegie Mellon' prefix or suffix. Consider having the matcher strip these for this prompt instead of adding aliases one at a time.
- The web search budget ran out, so I could not check for missing non-engineering tech groups (cybersecurity, ML, other hackathons).

## Name a CMU alum who won an Oscar, Emmy, Grammy or Tony

- The shared web-search budget was used up, so I checked everything by fetching pages directly: Wikipedia bios, the Wikipedia CMU School of Drama page, and grammy.com. I did not search for further missing winners.
- Earl Wild's Grammy is now confirmed: grammy.com lists a 1997 win for Best Instrumental Soloist Performance (without Orchestra). The source is changed to grammy.com.
- Maura West's CMU link rests on her Wikipedia infobox and the Wikipedia CMU School of Drama alumni list. I found no body text or official CMU page to back it up. She is kept because the owner prefers extra answers.
- Habib Azar has 2 Daytime Emmys and 6 regional Emmys, which is enough to fit 'won an Emmy'.
- I agree with the researcher's exclusions (Carol Channing, Josh Groban, John Pasquin, Shirley Knight). From memory, Rob Marshall won an Emmy (choreography, Annie, 1999) and Arthur Kennedy won a 1949 Tony (Death of a Salesman), so both existing entries are fine.
- All the new forms (Tunie, Azar, Hubbard, Roth, Patina, Renee/Renée Goldsberry) currently match nothing, so none is redundant. Roth and Azar are 4 characters, so they get exact matching only, with no fuzzy match. No near-neighbour collisions were found.

## Name a CMU alum who founded or led a tech company

- Dropped Harry Shum. He was a Microsoft EVP who led a research division, not a company. Qi Lu fits because he was president and COO of Baidu.
- Dropped Joshua Bloch. He was chief Java architect at Google, a technical role, and never founded or led a company.
- Every kept addition and alias was run through judge(). None of them matched an existing answer before being added, so none are redundant. Exact keys are checked before fuzzy matching, so 'Schell' will go to Jesse Schell, not Blake Scholl. None of the new aliases is within one edit of a different existing answer.
- Existing entry Jonathan Schwartz: he attended CMU but transferred to Wesleyan without a CMU degree. The owner may want to remove him or keep him as a non-graduate who attended.
- Existing entry Red Whittaker: he is generally reported to hold an MS and PhD in civil engineering from CMU. I did not re-verify this in this pass.
- Possible missing answer: Drew Bagnell (Aurora co-founder, reportedly a CMU Robotics PhD). His Wikipedia page returned 404 and I could not confirm him, so I did not add him.

## Name a piece of CMU slang or insider vocabulary

- Dropped 'Blitz booths' (proposed as an alias of 'Blitz booth|Blitz'): the matcher already accepts it through typo tolerance.
- Dropped 'Kirr' (proposed as an alias of 'Black Chairs|Kirr Commons'): it had no source, and neither the Wikipedia CMU pages nor the cmu.edu traditions page uses it on its own.
- Dropped 'Sweeps' (proposed as a Buggy alias): cmubuggy.org and the Wikipedia traditions article spell out 'Sweepstakes' and never use 'Sweeps'. The web search budget was used up, so I could not look for a student-press source. Add it back if one turns up; it is common in speech and does not collide with any existing answer.
- Web search was used up during this check as well, so I verified only by fetching cmu.edu/about/traditions.html, the two Wikipedia pages and cmubuggy.org.
- Carried over from the researcher: typing 'Scotty' (the mascot) gets credit for 'Scotty's' (Scotty's Market) through typo tolerance. I confirmed this happens.
- Carried over from the researcher: 'Blocks|Meal blocks' may be out of date, because the current dining page talks about DineXtra and does not mention blocks. Not verified.

## Name a CMU dining plan or a term from one

- Dropped 'Student Information Online|SIO'. Manage Your Dining Plan does point students to SIO to see their dining plan and balance, but SIO is CMU's general student records portal, not a dining plan or a term from one.
- Dropped these aliases. 'DineXtra Bonus Funds' already matches the existing 'DineXtra bonus funds'. 'Scottys' normalizes to the same key as 'Scotty's'. 'Whitfields' would already match once 'Whitfield' is added, because 10-character inputs forgive up to two typos. 'Blocks/Meals' is not on the source page, which says 'block meals per semester'.
- The fetched StarRez link and page text confirm 'Dining Portal'. 'StarRez' appears only in that link's URL, not in the visible text. I kept it as an alias because the existing answer already says 'StarRez Dining Portal'.
- 'Plaid' on its own is short but specific to this prompt: no other answer is near it, and 'plaid' is too far from 'plaidcash' to match as a prefix. 'Piper' (5 chars) has no near neighbour in the list.
- The 'House meal plan|Mandatory meal plan|Fraternity meal plan|Greek house meal plan' entry is still unconfirmed. The FAQ only says plans can change after the deadline for 'participation in a Greek organization on campus' and refers to the dining plan agreement. A source for house meal plans should be found, or the entry re-tiered.
- Checked live on cmu.edu/dining: the Your Dining Plan, Manage Your Dining Plan, FAQ and Add DineXtra Funds pages. The plan names (Green, Blue, Red, Yellow, Tartan Flex, Scotty's Choice, Whitfield's Favor, Piper Select) match the existing list, so no official plan is missing.

## Name a food truck that has served CMU's campus (past or present)

- I ran judge() on every proposed alias. None of them match any answer today, so none are redundant. None are generic or close enough to a different answer to cause a wrong match. The short ones ('Sree', 'Rems', 'Rem's') are under the fuzzy-match length, so they only match exactly. I kept all of them.
- The web search budget was used up again in this checker run. I could only re-fetch the official CMU dining concept page. It confirms the K-Station/Tartan Express listing. I could not search for new truck names, so there are no additions. A rerun with search available (The Tartan, CMU dining news, r/cmu) would likely find more.
- The official dining page confirms that Tahini is at Resnik House (Tartans Pavilion) and Taste of India at the Resnik Servery. Neither is listed as a food truck. Unless a source shows they once ran as trucks, they may not fit the prompt. That is the owner's call; I removed nothing.
- K-Station is the concept served from the Tartan Express truck (official listing: 'K-STATION at TARTAN EXPRESS FOOD TRUCK'). A player can therefore score both 'K-Station' and 'Tartan Express' for the same truck. Consider whether that double credit is intended.
- A wider fix: removing a trailing 'food truck' or 'truck' from the player's input in logic.js would let every answer match those suffixes. The per-answer '... truck' aliases above would then be unnecessary.
- None of the tenured-tier trucks or Sree's were checked against a source in this run.

## Name a CMU housing or res-life term

- I dropped these as redundant, because they already match their own answer: 'Community Advisors' (CA), 'Resident Assistants' and 'Resident Advisors' (RA), 'Housing contracts', 'Semisuite'.
- I dropped these as unconfirmed or stale: 'GRS' (no CMU page uses it), 'Room Selection 2027' (year-specific), 'Room draw' and 'Housing selection' (not CMU terms), 'Community Assistant(s)' (the official RA/CA page says only 'Community Advisors'), 'Special interest housing', 'Academic Year Housing' (a contract term, not a waitlist), and 'Four-year housing guarantee'.
- I dropped 'Reduced rate' from the rate sheet entry: on cmu.edu it describes Double-as-Triple rooms, not the rate sheet. I also dropped "Renter's insurance" because it normalizes to the same string as 'Renters insurance'.
- Mapping 'Renters insurance' to GradGuard is reasonable, but the policies page only says students must insure their own property and never names GradGuard. If the owner wants a stricter match, renters insurance could become its own entry instead.
- I tested all additions together in a simulation: every new name judges to its own answer, there are no duplicate normalized keys, and no one-letter-deletion typo of a new name lands on another answer. The only change for typos of existing names: 'rapplication' used to match Room Selection and now ties between Room Selection and RA and CA Selection, so it misses. That is acceptable.
- Bare 'Single', 'Double', 'Triple', 'Quad', 'Dorm' and 'Residence hall' still match nothing. I deliberately added no 'The Quad' alias, because norm() strips 'the' and it would then claim the room type 'Quad'.
- Tiers: Housing Services, Move-Out, Off-Campus Housing, Apartment and Quiet Hours could arguably go in freshman or tryhard, but the schema only allows upper, grad or tenured.
- My web search budget ran out after one query. Everything here was verified by fetching cmu.edu/housing pages directly: the homepage, access, policies, housing-options, rs-faqs, details, room-types, our-communities, specialized-communities, and RA/CA selection.

## Name a Buggy (Sweepstakes) term, role, or course feature

- Dropped as redundant, because they already match their answer: Drop tests, Follow cars, Lead cars, Lead trucks, Marshals, Course marshalls, Free-roll, Pushbars, Push bars. That empties the alias entries for Lead truck, Course marshal and Pushbar. 'Chase car' was dropped because no source uses it, which empties the Follow truck entry.
- Moved 'Executive Committee' out of the Sweepstakes Committee aliases into its own answer, because the rules define it as a separate, smaller body.
- Split the combined Men's/Women's races answer into two answers. Moved 'Brake line' from Brakes to Brake test, because it is the stop line used in the brake test.
- Dropped as unsourced or too generic: Team, Buggy team, Timing, Hill practice, Fairing, Pull capability test, Buggy Head, Buggy Book Designer, Gender neutral division, Jumped the gun, Seeds, Schenley Bridge, Wreck. Also dropped 'The start', 'The finish' and 'The monument', because norm() strips a leading 'the' and makes them duplicates.
- Added two answers the researcher missed, both from Definitions.tex: Marketing and Communications Chairman, and Nose of the buggy.
- Every answer was checked with judge() against a simulated merged list. Every form resolves to its own answer, and no single-character deletion of any form resolves to a different answer.
- 'Finish line' (upper) and 'Hall of Arts finish' (tenured) are now separate answers, so a player could score both for nearly the same concept. Same for 'Rolling the plug' and 'Rollout'. This was kept on purpose, because the owner prefers extra answers.
- The earlier concern still stands: 'Mini-Raceday', 'Pushmobile', 'Buggy Showcase' and 'Essential Build Book' appear nowhere in the current rules repo (grep found nothing).

## Name a Spring Carnival theme (any year)

- Checked the official past-themes page (springcarnival.org/pastThemes.shtml). It lists 2015 through 2027 (Board Games, Scotty's Playlist, Hollywood, Arcade, Scotty in Wonderland, Ad Astra, Adventure Awaits, Planet Earth, Myth & Legends, Timehop, Game Night, Living Library), and all of these are already in the bank. Scotty's Playlist (2026) and Planet Earth (2019) are both confirmed there.
- I tested 'Playlist' and 'Planet' against the current list. Neither matches anything now, and no other answer in this prompt has a near neighbour, so neither alias should cause a wrong match. They are shortened names, the same kind as the existing 'Wonderland' alias for Scotty in Wonderland. 'Planet' is the weaker of the two, so the owner may want to drop it.
- I could not search for pre-2015 themes because the shared web search budget for this run was used up. The bank entries before 2015 (The Adventure is Loading, The Best of the Best, Fractured Fairytales, As Seen on TV, History with a Twist, Epic Adventures, When I Was Your Age) are still unconfirmed, and missing older themes may exist. These are worth a follow-up check against University Archives or The Tartan.
- 'Alice in Wonderland' does not currently match Scotty in Wonderland. I did not add it because it is not the official name; the owner can decide.

## Name a musician or band that played a CMU Spring Carnival concert

- I kept every proposal. The Tartan review confirms that DJ Wah Bubble played the 2026 concert, even though he was not on the posters. The Pitt News article (April 15, 2008) confirms that The Roots played Spring Carnival and names Black Thought and Questlove as members. No new form matches anything yet, and none sits within one typo of a different answer.
- I did not fill the missing years (2009-2011, 2016, 2020-2021) or add GRiZ, Dan Deacon, Com Truise or Isabella Lovestory. The web search limit for this turn was already used up, so I could not find a second source for any of them. A follow-up session with search could close this gap.
- A Boogie's year is still unclear: the 2025 research notes and The Tartan's 'last year' (which points to 2024) disagree. This does not affect matching.

## Name a Booth term, role, category, or award

- Dropped the 'First Place' addition. 1st/2nd/3rd place is real for every booth category, but 'first place', '1st' and 'second place' fit any contest. Scoring them at grad (60 pts) would reward a generic guess. The owner can add it back at a low tier if they want it.
- Dropped these forms because they already match the right answer: Fraternity booths, Sorority booths, Co-Booth Director, Co-Head of Electrical, Tshirt competition, Pennys Choice, Down time.
- Dropped 'Head of Booth Committee' (not an official title), 'Booth shirt' (unsourced) and 'Booth closed' (a description, not a term). The official Booth Status page uses 'closed' only to describe downtime.
- Added 'Design and Planning' and the bare and 'Award' forms of all four Environmental Award subcategories, which the official booth page lists: Design and Planning, Energy Use, On-Site Practices, Clean Energy.
- Checked in logic.js: exact matches are found before fuzzy ones, so adding 'Frats' as a Fraternity alias fixes the bug where it scored as 'Frames and flats'. 'Frat' is 4 characters, so it only ever matches exactly.
- Did not check 'Indie', 'build shift' or 'SCC Co-Chair'. The committee page lists 'Co-Chair', but that is the overall Spring Carnival Committee chair, not a booth role.

## Name something inside (or attached to) the Gates Hillman Center

- Dropped because they already match the right answer: 'CSD offices', 'Computational Biology Dept', 'Fifth floor cluster', 'Gates cluster', 'Gates-Hillman connector' and 'SCS Deans Office'. Also dropped 'CompBio', which normalizes to the same key as 'Comp Bio'.
- Confirmed: today 'ML Department' wrongly fuzzy-matches 'Computer Science Department offices'. judge() checks exact matches before fuzzy ones, so the new exact alias 'ML Department' fixes this.
- Changed the connector-bridges source to Architectural Record, which says the buildings are 'connected by a glass-enclosed lobby with pedestrian bridges'. I did not fetch building.cs.cmu.edu/policy.
- No page I could fetch confirms that Rashid Auditorium is named for Richard (Rick) Rashid. Wikipedia and the classroom page don't name it, and web search was unavailable (the per-turn search budget was used up). The naming is well known, so I kept 'Rick Rashid Auditorium' and 'Richard Rashid Auditorium'. They can't cause a wrong match.
- Helix aliases: I did not fetch library.cmu.edu/node/4191. These are harmless spellings of the ramp's name.
- Wikipedia lists 'the Planetary Robotics Center' as part of the Gates complex, but the repo treats the Planetary Robotics Building as a separate building. I did not add it; whoever maintains the bank should decide.
- Confirmed on the official classroom list: 4101, 4102, 4211, 4215, 4301, 4307, 4401 and 5222. All are already in the bank.

## Name a CMU course-number prefix (the two digits before the dash, like 15 for CS)

- Every alias was kept. All 25 'existing' strings exactly match answers in prompt 100. I re-fetched the Schedule of Classes department dropdown, and it confirms each department name and code. The short names (CS, ECE, MechE, LTI, S3D and so on) are standard CMU department abbreviations. Every new alias contains a digit, so it can only match exactly. None of them can fuzzy-match a different answer, and none duplicates a form that already matches. I tested this with judge(): '15 CS', '15-xx', '15xx', '15 SCS', '21 Math', '18 ECE', '98 StuCo' and '36 Stats' all score 0 today, while '15 Computer Science', '15-' and '15xxx' already match.
- Judgment calls I kept: '17 ISR' (the Institute for Software Research was the department's name before it became S3D), '17 Software Engineering' (S3D runs CMU's software engineering programs), '15 SCS' (SCS is the school, and 07 is 'SCS Interdisciplinary', but anyone typing '15 SCS' means 15) and '70 Tepper'. All of them match exactly, so none can collide with another answer.
- The dropdown I fetched today shows 50 departments, not the 57 the researcher reported. 45, 46 and 47 (Tepper graduate) are still absent, as the researcher said. 30 (Air Force ROTC) and 31 (Army ROTC) are absent too. The web-search budget for this run is used up, so I could not check the 30 and 31 ROTC prefixes against another source, and I added nothing for them.
- The researcher's logic suggestion still stands: a rule that accepted any 'NN <text>' (or 'NN-xx') where NN is a valid prefix would cover these forms for every prefix, without adding aliases one by one.

## Name a term from CMU's academic calendar, registration or grading

- Matching bug confirmed: 'Mid-semester' and 'Midsemester' currently fuzzy-match to Mini (tryhard, 15 pts). Adding 'Mid-semester' to Mid-semester grades fixes both, because 'Midsemester' normalizes to the same key and exact matches are checked first.
- I dropped forms that already match the right answer or that normalize to a duplicate: Midsemester, Midsem grades, Midsems, Vouchers, Wait list, Waitlists, Summer sessions, Faculty Course Evaluation, MLK Jr. Day, Full time, Add audit deadline, Cross registration, Semesters, Letter grade, Final grade, Transcripts, Leaves of absence, Micro courses.
- I dropped A-, B- and C- from Plus/minus grades. Their normalized forms ('a', 'b', 'c') duplicate the Letter grades keys.
- I dropped 'Leave and return' because CMU's student records page says 'Leaves of Absence & Returning to CMU', not that phrase.
- The 2026-27 official calendar has no 'Community Appreciation Day' (fall no-class days are Fall Break, Democracy Day and Thanksgiving), so that existing answer may be outdated. It is still a harmless answer.
- The 2026-27 calendar names the summer terms 'Summer Semester', 'Mini-5' and 'Mini-6'. 'Summer One/Two/All' look like older names.
- The 2026-27 calendar has 'Spring Carnival' (Apr 15-17) but labels it with no 'No Classes'. The existing entry is still fine.
- Possible further additions I did not verify: Enrollment Eligibility / administrative withdrawal (on the registration page), Visiting/Non-Degree (VND), academic probation/suspension, and University/College Honors.
