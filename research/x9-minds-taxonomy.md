# x9 "minds" taxonomy: CMU's intellectual output and famous people

Domain: CMU ideas, inventions, AI and robotics milestones, famous people, arts and pop-culture output.
Db file: `research/db/x9-minds.json` (category `x9-minds`, 10 new prompts + 1 expansion).

**Corpus note:** this domain is barely discussed on Sidechat and r/cmu. Students talk about classes, housing and
Greek life, not Kevlar or the Robot Hall of Fame. Most hits came from The Tartan archive in `other.jsonl`, for example
Pausch 20, Warhol 22, Tony Award 26, Nobel 18, Kevlar 5 and Robot Hall of Fame 2. Lists were built mainly from
canonical sources (cmu.edu, Wikipedia, the RI site), with prevalence counts set honestly low. Tiers are judgement calls,
not counts.

Legend: **[P]** new prompt, **[E]** expansion of a live prompt, **[D]** dropped (with reason), **[LIVE]** already covered.

## 1. Ideas and inventions
- 1.1 Made at CMU: Mach, AFS, CAPTCHA, smiley, Duolingo, Lycos, Navlab, Libratus... **[LIVE]** "Name something invented or pioneered at CMU" (131 answers)
- 1.2 Made by alumni after leaving CMU: Kevlar, DRAM, Java, Deep Blue, the hashtag, Sketchpad, Haskell... **[P]** `x9-minds-alum-inventions`. Gem: the hashtag (Chris Messina, Design 2003)
- 1.3 Concepts named after CMU people (eponyms)
  - 1.3.1 CS and algorithms: Floyd-Warshall, Kadane, Lucas-Kanade, Bentley-Ottmann, Cohen-Sutherland
  - 1.3.2 Economics: Nash equilibrium, Modigliani-Miller, Lucas critique, Mortensen-Pissarides, Hawkins-Simon
  - 1.3.3 Physics, chemistry, maths: Stern-Gerlach, Kohn-Sham, Zener diode, Flory-Huggins, Bott periodicity
  - 1.3.4 Laws and paradoxes: Moravec's paradox, Bell's law, Dennard scaling
  - **[P]** `x9-minds-eponyms`. Gem: Kadane's algorithm. Traps rejected: Simon's problem, Newell's algorithm, Feigenbaum constants, Moore's law
- 1.4 Ideas that won a Nobel or Turing Award (bounded rationality, backprop, model checking...) **[D]** too much overlap with the eponym prompt, the invented prompt and the live Turing/Nobel prompt
- 1.5 Terms coined at CMU (computational thinking, human computation, edge computing, satisficing) **[D]** list too small once you remove what the invented prompt already has
- 1.6 Famous CMU papers **[D]** single-group (grad and CS only); the good ones show up as eponyms

## 2. AI and robotics
- 2.1 Robots built at CMU **[LIVE]** (65 answers)
- 2.2 Robot Hall of Fame (run by SCS since 2003) **[P]** `x9-minds-robot-hall-of-fame`. 32 answers, gem: Huey, Dewey and Louie. Only Navlab 5 and the Raibert Hopper overlap with the live robot prompt
- 2.3 Where CMU robots have been: volcanoes (Erebus, Spurr), deserts (Atacama, Mojave), polar regions (Antarctica, Devon Island), nuclear sites (TMI, Chernobyl), disaster zones (Mexico City 2017, Venezuela 2026), mines, the Moon **[P]** `x9-minds-robot-places`. Gem: Chernobyl (Pioneer)
- 2.4 Self-driving history (Navlab, ALVINN, No Hands Across America, Sandstorm, Boss, Uber poaching, Argo, Aurora) **[D]** almost all of it is already in the live robot, invented and company prompts
- 2.5 Self-driving companies in Pittsburgh (Aurora, Argo, Motional, Stack AV, Latitude AI, Locomation...) **[D]** about 12 answers, careers/Pittsburgh territory, and too close to the live company prompt
- 2.6 Game-playing AI (HiTech, Deep Thought, BKG 9.8, Bill (Othello), Libratus, Pluribus, Claudico, CMDragons) **[D]** about 8 games or 10 programs, mostly already in the invented prompt
- 2.7 DARPA challenges CMU entered (Grand 2004/05, Urban 2007, DRC 2015, SubT, Cyber Grand) **[D]** about 8 answers; the venues went into 2.3 instead

## 3. Space
- 3.1 Astronauts and NASA alumni (Resnik, Mitchell, Apt, Vandi Verma) **[LIVE]** politics/government/NASA prompt
- 3.2 CMU objects sent to space (Iris, MoonArk, MoonRanger) and missions (Peregrine, IM-1, Challenger, Apollo 14) **[D]** about 10 answers, and each one is already in the robot, invented or NASA-alum prompt
- 3.3 The Moon as a place a CMU robot was sent **[P]** folded into 2.3

## 4. Famous people (finer grain)
- 4.1 Famous alumni and professors **[LIVE]** (284), plus the Oscar/Emmy/Grammy/Tony, tech founder, Turing/Nobel and politics prompts
- 4.2 Roles played by alumni (Olaf, Spock, Sam Malone, Elastigirl, Agent 99...) **[P]** `x9-minds-alum-characters`, 61 answers. Risk: draws on the same pool as the cut "Drama alum" prompt, but the game is pop-culture characters, not people
- 4.3 Works alumni created (Wicked, Night of the Living Dead, Hill Street Blues, CODA, The Last of Us, Pink Panther theme, All in the Family) **[P]** `x9-minds-alum-works`, 43 answers. Gem: All in the Family (Bud Yorkin, Carnegie Tech EE)
- 4.4 Books by alumni and professors (Slaughterhouse-Five, Kavalier & Clay, Mixed-Up Files, Beaches, Mommie Dearest, AI Superpowers) **[P]** `x9-minds-books`. Gem: From the Mixed-Up Files of Mrs. Basil E. Frankweiler. Overlaps the live features-CMU prompt on about 8 titles (The Last Lecture, CS:APP...)
- 4.5 Awards won (Nobel to Newbery) **[P]** `x9-minds-awards`. Gem: Newbery Medal (Konigsburg, twice). Risk: the six top answers appear in live prompt titles
- 4.6 Famous dropouts and transfers (Mancini, Chabon, Albert Brooks, Ethan Hawke, Josh Groban, Hotz) **[D]** about 10 answers, hard to verify, and already covered as people by the famous-alum prompt
- 4.7 Fictional characters who went to CMU **[D]** fewer than 5 verifiable (Smart People's Lawrence Wetherhold; This Is Us claims unconfirmed)
- 4.8 Deans and leaders **[D]** niche and single-group; presidents and provosts are live
- 4.9 "Father of X" titles (Java, edge computing, zombie film, hashtag) **[D]** cute, but the answers repeat the inventions and works prompts
- 4.10 Disney/Pixar/Marvel productions with alumni **[D]** folded into 4.2 and 4.3

## 5. Randy Pausch
- 5.1 The Last Lecture: dreams (zero-G, NFL, World Book, Captain Kirk, Imagineer, stuffed animals), lessons (brick walls, head fake, Tigger/Eeyore, "experience is what you get..."), people (Jim Graham, Andy van Dam, Don Marinelli, Dennis Cosgrove, Caitlin Kelleher, Jon Snoddy), projects (Alice, BVW, ETC) **[P]** `x9-minds-last-lecture`, 31 answers, every item checked against a full transcript. Gem: the Aladdin VR ride
- 5.2 Pausch Bridge, his namesakes **[LIVE]** namesake prompt

## 6. Arts side
- 6.1 Warhol works **[LIVE]** (PGH)
- 6.2 Warhol's circle (superstars, the Velvet Underground, Basquiat, his mother, his Carnegie Tech classmate Philip Pearlstein) **[P]** `x9-minds-warhol-circle`, tagged `pgh`. Gem: Philip Pearlstein. My only Pittsburgh prompt; flagged as weak on CMU-specificity
- 6.3 Warhol at Carnegie Tech (Pictorial Design 1949, Cano, the "nosepicker" painting, Balcomb Greene, Robert Lepper) **[D]** about 8 answers
- 6.4 Visual artists and designers who studied at CMU **[D]** cut by the owner ("visual artist who studied at CMU")
- 6.5 Public art by alumni (Borofsky's Hammering Man and Molecule Man) **[D]** single-group (art)

## 7. Campus visitors
- 7.1 Speakers and comedians **[LIVE]** (27). **[E]** `x9-minds-visitors-expansion` adds 5 from The Tartan and CMU news: Joe Biden (Mill 19, 2022), Sal Khan (2014), Josh Shapiro (2023), Ali Wong (ASLC 2010), Tim Dillon (Carnival 2018)
  - Rejected: Colin Powell and Bo Burnham (Carnegie Music Hall events run by outside hosts)
- 7.2 Not CMU-specific enough: Duolingo characters and leagues (Duo, Lily, Zari; Bronze through Diamond) **[D]** fun, but anyone anywhere could answer, so it fails "only CMU could ask it"
