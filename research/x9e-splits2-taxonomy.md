# x9e "splits2": splitting the other big live prompts into sub-games

Angle: round 2's splits agent split complaints, acronyms, slang, websites, free stuff, traditions and orgs. This round splits
the remaining big live grab-bags (professors, inventions, research centers, CMU-founded companies, famous people, course
nicknames, housing terms, calendar terms, Sidechat jokes, dining spots). A split is kept only if it plays differently from
its parent and a typical undergrad from any college can still get 2-3 answers.
Output: `research/db/x9e-splits2.json` (10 new prompts, no expansions). Corpus counts are regex text counts over the local
r/cmu, Sidechat, Instagram/LinkedIn and Tartan/YouTube data. Each answer is cross-checked against the evidence already in
`research/db` for the parent prompt, plus new official pages.

Legend: **[PROMPT]** built · [LEAD] belongs elsewhere · [DROP] reason given.

## 1. Name a CMU professor students know from class (1093)
- By honour
  - **[PROMPT] Teaching-award winners** (59): the Ryan Award (cmu.edu list 1961-2026), the SCS Herbert A. Simon Award (scsfacts list 1986-2025) and the 2026 college teaching awards. This plays as "guess which favourite professors won": Kosbie, Mackey, Loh, Ada, Railing, Taylor, Stehlik. Gem: Hugh D. Young (Ryan 1965), co-author of the *University Physics* textbook.
  - Doherty / Gelfand / Lazarus awards [DROP]: these are for service and mentoring, not teaching.
- By course
  - **[PROMPT] Instructors of the big first-year courses** (74), from soc-instructors.json: 15-110/112/122/151, 21-120/122/127/241/259, 76-101, 33-141/142/151, 09-105/106, 03-121, 36-200/218, 73-102, 70-122, 18-100, 06-100, 12-100, 24-101, 27-100, 19-101, 79-104, 80-100 and 48-100. Gem: Joanne Beckwith Maddock (06-100).
  - Sophomore staples (15-150, 15-213, 15-251) [DROP]: they would be a CS-only list.
  - Professors split by department [DROP]: the owner cuts subject-specific lists.
- By what they did outside class
  - **[PROMPT] Professors who founded companies** (30). The answer is the person: von Ahn, Loh, Pavlo, Whittaker, Kolter, Koedinger, Thrun, Raibert and others. Gem: Jay Whitacre (Aquion Energy, saltwater batteries).
  - Professors who are Sidechat memes [DROP]: the data does not support it. Full-name professor mentions on Sidechat are tiny (Kosbie 9, Mackey 8, Cervesato 38, Greggo 15), and most of those are the same few names as the parent's freshman tier.
  - Professors with TED talks or YouTube channels [DROP]: under 16 that are checkable, and students can't name 2-3.
  - Professors who wrote textbooks [DROP]: too close to x9-minds' "book written by a CMU alum or professor".
  - Professors who are CMU alumni [DROP]: no student knows this.

## 2. Name a famous CMU alum or professor (285), split by field
- **[PROMPT] Famous computer scientists and AI pioneers** (41). Only CS has 16+ names a typical student could start on (Pausch, von Ahn, Simon, Newell, Fahlman). Gem: Feng-hsiung Hsu (Deep Thought, then IBM Deep Blue).
- Actors [DROP]: this is the cut "School of Drama alum" prompt. The d-pop prompts already cover alumni on screen.
- Visual artists [DROP]: cut prompt.
- Politics, military and NASA; Oscar/Emmy/Grammy/Tony; tech founders; Turing/Nobel [DROP]: all live already.
- Writers (Vonnegut, Chabon, Konigsburg, Terrance Hayes) [DROP]: about 10, and students could name 1.
- Musicians and composers [DROP]: under 16, and School of Music-centric.
- Business and finance (Tepper, Khosla, Swartz) [DROP]: not universal.

## 3. Name something invented or pioneered at CMU (132)
- **[PROMPT] CMU inventions you've used yourself** (25): Duolingo, CAPTCHA, reCAPTCHA, Audacity, Autolab, CS Academy, AFS, OLI, Surtrac, Wireless Andrew. Gem: the Mach kernel (inside macOS and iOS).
- **[PROMPT] Computing and internet firsts** (24): the emoticon, the Coke machine, Wireless Andrew, Logic Theorist, Andrew, CERT, IPL, Scribe, XCON. Gem: ZOG (1970s hypertext that ran on the USS Carl Vinson).
- Robots, Navlab and Boss [DROP]: live robot prompt.
- Game AIs (Deep Thought, Libratus) [DROP]: x9d-pop game-AI prompt.
- First degrees and departments [DROP]: cut prompt "degree, department or course CMU was the first to offer".
- Economics ideas (rational expectations, Modigliani-Miller) [DROP]: not universal.
- Mellon Institute everyday products (antifreeze, silicone caulk, skinless hot dogs, frozen OJ) [DROP]: about 8, and nobody can answer. [LEAD] Skinless hot dogs would make a good gem for a history prompt.
- Learning tools (Cognitive Tutor, OLI, CS Academy, Diderot) [DROP]: overlaps b-splits "website a course makes you use".

## 4. Name a company founded by CMU alumni or faculty (154), split by sector
- **[PROMPT] Consumer companies you might use** (29): Duolingo, Coursera, Adobe, ModCloth, Niche, Anki, Juicy Couture, Framework, Activision, Flip. Gem: *Interview* magazine (Andy Warhol, 1969).
- **[PROMPT] Self-driving, robotics, drone and space companies** (28): Aurora, Argo AI, Astrobotic, Boston Dynamics, Skild AI, Nuro, Near Earth. Gem: RedZone Robotics (founded 1987 by Red Whittaker; its robots helped clean up Three Mile Island). Note: some answers overlap x9-careers "tech or robotics company with an office in Pittsburgh", but the rule is different (founders, not offices).
- AI companies (Scale, Petuum, Gray Swan, All Hands, Cartesia, Determined) [DROP]: not universal; overlaps x9-careers AI labs.
- Enterprise, chips and finance (Sun, Juniper, Arista, Databricks, Appaloosa, Accel) [DROP]: students know 0-1. These are near the live tech-founder prompt.
- Pittsburgh-HQ startups [DROP]: x9-careers covers it, and the owner rule forbids Pittsburgh-centric prompts.
- Companies bought by big tech [DROP]: d-joins already has it.
- Gecko Robotics [DROP from my lists]: its founders are from Grove City College, so the parent's answer may be wrong. Worth a reviewer's look.

## 5. Name a CMU research center, lab or institute (222)
- [DROP] all splits. No slice is one a typical undergrad could score 2-3 on:
  - named for a person: duplicates the live namesake prompt;
  - known by initials (SEI, NREC, PSC, ETC, CNBC): students know 1-2;
  - robotics labs: single-group, and the live robot prompt is near it;
  - centers that serve students (Eberly, ICC, Swartz, Gelfand): duplicates the live student-support prompt;
  - off-campus sites (Mill 19, NREC, Hazelwood): about 10.

## 6. Name a CMU course by its nickname (129)
- Initials nicknames (PnC, FYW, C@CM, IDL, DHCS, UCRE, PUI, BVW, MMML) [DROP]: built a draft of about 30. Only FYW, C@CM and PnC are universal. The rest are single-major courses backed by single Reddit threads, which is close to the subject-course lists the owner cut.
- Number nicknames (112, 213, 251) [DROP]: near-duplicate of the live "Name a CMU course (number or name)".
- Pop-culture or funny titles (the Beatles course, the Anime course, Dangerous Ideas) [DROP]: d-catalog has these.

## 7. Name a CMU housing or res-life term (246)
- [DROP] all splits; housing is saturated:
  - x9-life covers banned items, what to pack, what's in your room, dorm rules and roommate fights;
  - b-splits has dorm gripes;
  - d-scenes has fire alarms;
  - c-journey has move-in and move-out;
  - x9-places has inside a dorm.
- Res-life staff roles (RA, CA, Housefellow, Assistant Housefellow, facility coordinator, SDC, House Council) [DROP]: about 14, and x9e-rdread2 is writing a staff-role prompt in parallel.
- Room types (single, double-as-triple, semi-suite) [DROP]: about 14 (round 2 found the same).
- Room-selection steps [DROP]: near-duplicate of the live housing prompt (round 2's ruling too).

## 8. Name a term from CMU's academic calendar, registration or grading (266)
- [DROP] all splits:
  - grade letters on a transcript (A-D, R, W, P, N, I, X, S, AD): about 13;
  - days with no classes (Labor Day, Fall Break, Democracy Day, Thanksgiving, MLK, Spring Break, Carnival): about 14, and b-eras covers semester events;
  - deadlines (add, drop, voucher, P/NP, withdrawal): about 12, and x9-academics' expansion of this live prompt covers them;
  - FCE questions: about 10.

## 9. Name a running joke on Sidechat (530)
- [DROP] all splits. b-sidechat and b-splits already cover post types, slang, smells, sounds, stolen things, roast targets, illness, snow and the gripes.
  - Celebrities and musicians (Fetty Wap, Jensen Huang, Clavicular, Rebecca Black): not closed and dates fast (round 2's ruling too).
  - Animals (ABP mouse, the loose hamster, lanternflies): near-duplicate of the live campus-animals prompt.
  - Administrators by name: privacy risk and not universal beyond the president.

## 10. Name a CMU dining spot (148), split by building and era
- **[PROMPT] Places to get coffee on campus** (21): La Prima, De Fer, Zebra Lounge, Rohr Café, Millie's, Redhawk, Maggie Murph, Au Bon Pain, and past spots like Rothberg's Roasters, Barista Café and Skibo Coffeehouse. Gem: Tazza D'Oro (the Gates café until about 2018).
- **[PROMPT] Dining spots inside the Cohon Center, past or present** (20). The current list is from CMU Dining's location list. Past spots are from the archived 2002-03 CMU Dining lists: Pepperazzi, Penne's, Freshens, CK Pretzels, Barista. Gem: The Original Hot Dog Shop, whose UC outpost was open until 2 a.m. The Exchange (Posner) and Hunan Express (Newell-Simon) are the traps that score zero.
- Buildings where you can buy food (19 built; answers are buildings, gem Mellon Institute's 4th-floor Stephanie's) [DROP]: x9e-rdread2 and x9e-scread3 wrote the same prompt in parallel. The location-by-building data from CMU Dining's concept list is in their hands too.
- Dining spots that closed [DROP]: overlaps b-eras "closed in the last ten years".
- Dining spots named after people (Schatz, Rohr, Millie's, Stephanie's, Salem's) [DROP]: about 14 sure ones, and it's a gimmick.

## Leads for other prompts
- The archived CMU Dining lists from 2002 (r/cmu comment quoting them, and the Wayback dining pages) give old campus food sites. La Prima had carts in Baker Hall and Purnell; the Fluted Mushroom was in Posner and Mellon Institute; Asiana was in Newell-Simon.
- Rothberg's Roasters was in Scott Hall's Ruge Atrium (Piper 2016) and later became a Starbucks (r/cmu).
- The teaching-award lists would support a "Name a CMU award named after a person" prompt (Ryan, Doherty, Gelfand, Lazarus, Teare, Hornbostel, Elliott Dunlap Smith, Ashkin, Moore, Cyert, Thompson, Bach, Simon).
