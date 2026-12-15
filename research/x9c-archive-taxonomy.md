# x9c-archive: Wikipedia + Tartan archive angle (round 3)

File: research/db/x9c-archive.json (2 new prompts, 0 expansions).

Sources mined: Wikipedia (Carnegie Mellon University article, Category:Carnegie Mellon University
and its 57 pages, Carnegie Mellon University traditions), The Tartan archive in
research/data/social/other.jsonl (1,969 articles, 2007-2023; recurring headers counted),
r/cmu posts by year (2022-2024), CMU News archive pages and the 2023 Year in Review.
Limits: the shared web-search budget ran out early in this run, and thetartan.org has an expired
certificate, so Wayback/Tartan pages could not be fetched. Most checks were done by fetching
cmu.edu/news pages directly.

Legend: **PROMPT** = built; LEAD = belongs to another prompt; DROP = rejected (reason).

## 1. Recurring news beats (Tartan + CMU News)
- 1.1 Year-by-year campus news
  - **PROMPT x9c-archive-2023**: "Name something that happened at CMU in 2023" (26 answers, gem: men's golf won CMU's first NCAA team title)
  - **PROMPT x9c-archive-2024**: "Name something that happened at CMU in 2024" (28 answers, gem: The Last Lecture remastered)
  - 2025, 2026: already built by x9b-eras.
  - 2022: DROP for now. Good material exists (Carnival "Ad Astra" with MAX and Noah Kahan, Fence painted for Ukraine, Uju Anya's tweet about the Queen, Biden at Mill 19 on the day the Fern Hollow Bridge collapsed, remote first two weeks, Jeopardy! College Championship, meal-plan TIFU, Central Michigan "cmu.edu" sticker feud, Welch House). But no current undergrad (class of 2027 and later) was on campus in 2022, so it would mostly work for alumni and grad students. Worth building if the owner wants an alumni-leaning year.
  - 2021 and earlier: DROP (COVID years are covered by x9b-media; older years are too remote).
- 1.2 Tuition increases (an annual Tartan story): DROP. Not a list; x9b-media has fees.
- 1.3 Crime and Incident (36 Tartan columns): LEAD → x9b-media police blotter (done).
- 1.4 Student Senate / elections / minutes: LEAD → live student government prompt.
- 1.5 Lecture previews / speakers: LEAD → live famous-speaker prompt.
- 1.6 Rankings: LEAD → x9-lore rankings prompt.

## 2. The Tartan itself (sections and columns)
- 2.1 Sections: News, Forum, SciTech, Pillbox, Sports, Comics
- 2.2 Recurring columns, by how often they appear in the archive: Campus News in Brief (39), Calendar (38),
  Crime and Incident (36), SciTech Briefs (33), Advice for Awkward People (23), Dollar Movie (22), How Things Work (19),
  Tales from Abroad (18), Paperhouse (17), Everything You Need to Know (16), Did You Know? (12), Statistically Speaking,
  Leadership/Presidential Perspectives, Health Talk, Bar Buddies, Brunch Buddies, Le Melon, Thistles & Thorns,
  Penalty Shouts, Maddy's Monthly Meme Madness, Letters from Maggie/Andy, "Pertinent and Impertinent" (an old section)
  - DROP: only readers and staff of The Tartan would know these. In the whole Reddit and Sidechat corpus,
    no student names a section or column. Fails the "any undergrad gets 2-3" test.
- 2.3 April Fools' issues: DROP. No CMU April Fools' story surfaced on the web or in the corpus (2-6 hits, all unrelated).

## 3. Campus legends and myths
- Steam tunnels (and the student said to have lived in them); Baker Hall's sloped floors "so it could become a factory if the school failed";
  the Fence as the world's most painted object; the ghost of Andrew Carnegie / Roy Hunt (jokes); "it always rains on Carnival";
  the CMU purity test ("visit Wean 9", "go in the steam tunnels").
  - DROP: under 16 legends with any sourcing. Several are already answers elsewhere (steam tunnels and Wean 9 in x9-places
    hidden spots; Fence lore in x9-heritage). The Baker Hall factory legend is a good gem lead for a future
    "campus myth" prompt (r/cmu comment plus HMDB marker https://www.hmdb.org/m.asp?m=237412 debunking it).

## 4. Longtime figures in official roles
- Presidents/provosts (live prompt), deans by college, Dean of Students, Kiltie Band directors (Paul Gerlach, 38 years; Jeremy Olisar),
  the alma mater's authors (Charles J. Taylor, J. Vick O'Brien)
  - DROP: each set is small, changes over time, or is known only within one college or group.

## 5. Old dining, venues and construction
- Old dining: LEAD → live "CMU dining spot (past or present)" and x9b-eras closures. New ones found here: Orient Express (closed 2024),
  The Underground (closed 2023), Kohli's (health-department closure, Dec 2024).
- Construction: Scaife Hall rebuild (2023), Forbes Beeler (2023), Highmark Center (2024), R.K. Mellon Hall (unveiled 2023, groundbreaking 2024),
  Robotics Innovation Center (groundbreaking 2023) → used as answers in the year prompts; x9b-eras "new since 2020" covers the buildings.
- CMU sites in Pittsburgh off the main campus (Mill 19, NREC in Lawrenceville, Bakery Square, Pittsburgh Supercomputing Center,
  Hazelwood Green, Pittsburgh Technology Center): DROP. About 8-10 solid answers; too small.

## 6. Wikipedia category pages
- Category:Carnegie Mellon University (57 pages): Conflict Kitchen, Waffle Shop (a reality show), Center for PostNatural History, MoonArk,
  Gigapan, Project LISTEN, Million Book Project, CMU Pronouncing Dictionary, Death Risk Rankings, Dickson Prize, Bellefield Boiler Plant,
  3M computer, Three Rivers Computer Corporation, Justsystem Pittsburgh Research Center, Disney Research.
  - LEAD → x9-minds (inventions/research), the live robot and research-center prompts. The art projects (Conflict Kitchen,
    Waffle Shop, Center for PostNatural History) are too small and single-group (art) for a prompt of their own.
- Wikipedia's "In popular culture" section: Creepshow, Wonder Boys, Pippin, Godspell, Lenny and Squiggy, The Last Lecture → LEAD for the live media prompt.
  No fictional CMU alumni are listed, so a "fictional character who went to CMU" prompt was not viable.
- CMU traditions page: Kiltie Band customs (King Arthur's Quest, Cheermaster, Senior Cartwheels...) → DROP (single group);
  Mobot records and Buggy records → DROP (single group).

## Leads for other prompts
- Live "Name a CMU dining spot (past or present)": Orient Express is not a CMU dining spot (it is off campus); The Underground is already there.
- x9b-eras "closed in the last ten years": could add The Underground's 2023 replacement and Orient Express (off campus, so probably not).
- Live "Name a famous person who has come to CMU": Kamala Harris (2024), Sundar Pichai (2024), Pete Buttigieg (2024), Josh Shapiro (2023, 2024), Jill Biden (2023).
- Live "Spring Carnival theme": Scotty in Wonderland (2023) and Arcade (2024) are already present.
