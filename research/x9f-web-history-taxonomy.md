# x9f web-history (lane 3): taxonomy and notes

Wave f, angle web-history. Lane 3 (web research, CMU-wide, no audience field). File: research/db/x9f-web-history.json, 20 prompts.

## Why this shape

The web-history ideas in the task are already covered by live or earlier x9 prompts: famous alums and professors, alums who won an Oscar, Emmy, Grammy or Tony, politics and NASA alums, tech founders, companies founded by CMU people, inventions and firsts, the Turing and Nobel winners, presidents, former names, namesakes, robots and the Robot Hall of Fame, CMU in media (including the horror, crime, sitcom, superhero, Disney and Broadway slices), the CAPTCHA, Duolingo and Stephen Schwartz tie-ins, game-playing AI and dropouts. The task's own examples are taken too: the Tony slice is covered by the Oscar/Emmy/Grammy/Tony prompt, and the "company you use daily" slice is x9e-splits2.

So this file takes the x9d-pop route. Each prompt takes a well-documented CMU first or alum and asks for the everyday list it sits in. Every q states the CMU fact, so the prompt teaches some CMU history, and the CMU item is the tryhard answer (when the q hints at it) or the gem (when it doesn't).

## Tree

- CMU computing firsts → the everyday list they sit in
  - Lycos (1994, Mauldin) → **web search engines** [prompt; gem Lycos, Vivisimo/Clusty as a CMU deep cut]
  - Fahlman's :-) (1982) → **emoji** [prompt; gem Flag: Scotland]
  - Mach kernel → **operating systems and kernels** [prompt; gem Mach, Hydra deep cut] and **macOS version names** [prompt; gem Cheetah]
  - CERT/CC after the Morris worm (1988) → **viruses, worms, ransomware** [prompt; gem Creeper]
  - ARPANET Coke machine → **internet-connected gadgets** [prompt; gem Trojan Room coffee pot]
  - AFS / Coda (Andrew Project) → **cloud storage and file sharing** [prompt; gem Coda]
  - Gosling Emacs, Alice → **code editors and IDEs** [prompt; gem Alice]
  - OLI, Carnegie Learning, Duolingo → **online learning sites** [prompt; gem OLI]
  - C.mmp, Cm*, PSC → **famous computers** [prompt; gem C.mmp]
  - Duolingo → **Duolingo languages** [prompt; gem Scottish Gaelic] (the x9d-pop Duolingo prompt covers characters and features, not languages)
- CMU AI milestones → the game they played
  - Libratus (2017) → **poker hands and terms** [prompt; gem heads-up]
  - Deep Thought beats Larsen (1988) → **chess terms and openings** [prompt; gem Bongcloud Attack]
- CMU in space → **Moon missions** [prompt; gem Peregrine / Iris]
- CMU alumni and professors → their famous company or work
  - Geschke (PhD 1973) → **Adobe products** [prompt; gem PostScript]
  - Rashid (prof 1979-91) → **Microsoft products** [prompt; gem Microsoft Research]
  - Leslie Odom Jr., Goldsberry, O'Malley → **Hamilton characters** [prompt]
  - Josh Gad → **Frozen characters** [prompt]
  - Zachary Quinto, Rene Auberjonois → **Star Trek series and films** [prompt]
  - Ted Danson → **Cheers / The Good Place characters** [prompt]

## Dropped

- Name a CMU astronaut / a CMU athlete / a US president who visited CMU: under 16 answers.
- A CMU alum who led a Fortune 500 company: couldn't verify enough names.
- Sci-fi movie or show with a CMU alum: too few verified links. Star Trek took the best of it.
- Mulan or Wicked characters: overlap with the alum-character, Disney and Schwartz prompts.
- Boston Dynamics robots (Raibert's CMU Leg Lab): about 15 answers, and the CMU tie is weak.
- Mars missions, VR headsets, voice assistants: weak CMU tie or under 16 answers.
- Text emoticons (:-), XD): the judge strips punctuation, so they can't be matched. Emoji are answered by name instead.
- A CMU campus myth or urban legend: answers are phrases, which can't be matched.

## Notes for the reviewer

- All 20 lean on general knowledge outside CMU. They are as "about CMU" as the x9d-pop CAPTCHA, Duolingo and Schwartz prompts are. If the owner cuts that shape, cut these together.
- macOS 27 "Golden Gate" (2026) was checked on apple.com/macos and Wikipedia, and is freshman because it is current.
- Artemis II flew in April 2026 (Wikipedia), so it is freshman. Artemis I and Artemis II are one letter apart, but exact matches win and the collision checks pass.
- Single-source answers: Frozen II's Bruni, Nokk, Gale and Earth Giants, the Snowgies, Kai and Gerda, a few Good Place recurring characters and Robin Colcord, and PSC's Bridges-2, Anton and Blacklight. Unverified: Perplexity (an "answer engine") and Hamilton's "The Bullet" (a fan name for an ensemble role).
- Every prompt passed the key-collision and one-letter-typo checks from test/logic.test.js, run against logic.js judge.
