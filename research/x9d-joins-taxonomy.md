# x9d-joins: intersection prompts (wave d, angle "joins")

Goal: prompts that join two datasets (CMU x something else) and play as a *different game* from the live
and x9* prompts. Most CMU-people and CMU-company intersections turned out to be the same mental search as an
existing prompt. Only four survived that test. Owner update mid-task: no Pittsburgh-specific prompts, so the
Pittsburgh joins were dropped too.

## Built (research/db/x9d-joins.json)

| id | q | answers | gem | why it is a different game |
|---|---|---|---|---|
| x9d-joins-namesake-company | Name a company whose name, or whose founder's or boss's name, is on something at CMU | 28 | Kmart (Kresge Theatre, Kresge Foundation) | Live namesake prompt asks for the *person*. Here you go from the name to the *business* (Gates -> Microsoft, Griffin -> Citadel, Tepper -> Appaloosa / Panthers) |
| x9d-joins-startup-buyer | Name a company that bought a startup founded by CMU people | 24 | Terra Networks (bought Lycos, 2000) | Live company prompt asks for the *startup*. Here the answer is the *acquirer* (Google <- reCAPTCHA, Walmart <- ModCloth, Microsoft <- Acompli) |
| x9d-joins-contest-won | Name a competition or showdown that a CMU team, robot or AI has won | 17 | World Correspondence Chess Championship (Hans Berliner) | x9b "contest held at CMU" covers events CMU hosts. This one covers outside contests CMU *won*. It overlaps three entries of x9-heritage "famous moment" (Boss, Libratus, Deep Thought), but the answers here are contests, not moments |
| x9d-joins-left-early | Name a famous person who went to CMU but left without a CMU degree | 17 | Christina Crawford (Mommie Dearest) | Joins the famous-alum list with a no-degree constraint, which changes which names count (Groban, Hawke, Vonnegut, Lucy Guo, Sutton Foster) |

Not fully verified (they ship one tier rarer):
- namesake-company: Alcoa, Hillman Company, Dietrich Industries, Danaher and HP are single-source. Respironics, Wean United and Chambers Development are unverified: I know the company links, but the source pages read did not state them.
- startup-buyer: Cisco, Apollo Group, Sun, Kubota, Enverus and Cadence are single-source.
- contest-won: the Lunar XPRIZE milestone prize, the Computer Poker Competition and VizDoom are single-source. The North American Computer Chess Championship is unverified.
- left-early: George Hotz and Henry Mancini are unverified. Dennis B. Sullivan is single-source.

## Taxonomy of joins considered

- **CMU people x another set**
  - Pittsburgh natives who studied at CMU: **dropped**, because the owner ruled out Pittsburgh-specific prompts
  - Alumni who left without a degree: **built** (left-early)
  - Alumni by industry
    - Sports (Honus Wagner coached, Herb Sendek, NFL players from the 1920s-40s): **dropped**, under 16 names anyone would know
    - Fashion and food (Michael Batterberry, ModCloth, Juicy Couture): **dropped**, too few
    - Journalism (Jeffrey Zaslow, Alice Crites): **dropped**, too few
    - Architecture (Tasso Katselas, Roger Duffy): **dropped**, no one would know them
    - Finance (Tepper, Swartz, Khosla Ventures): **dropped**, duplicates the live company prompt
  - Big companies an alum ran as CEO (Xerox, GM, Cognizant, Salesforce, Zipcar, Cadence): **dropped**, same game as live "alum who founded or led a tech company"
  - Professors famous outside academia (Hinton, Thrun, Rashid, Florida): **dropped**, near-duplicate of live "famous CMU alum or professor"
  - Disney / Pixar / Marvel / Star Wars connections: **dropped**, almost every answer is already in x9-minds (characters, works)
  - TIME 100 / Forbes 30 Under 30: **dropped**, too few known names
  - Celebrity children enrolled now (for example Suri Cruise): **dropped**, privacy and current students
- **CMU names x companies**
  - Namesake -> company: **built**
  - Company-named spaces (TCS Hall, Ansys Hall, Highmark Center): **folded into** namesake-company
  - Companies with labs on campus (Disney Research, Intel Labs, Google at CIC): **dropped**, overlaps x9-careers Pittsburgh tech offices
- **CMU startups x the wider market**
  - Acquirers: **built**
  - CMU spinouts in Pittsburgh: **dropped**, a subset of the live company prompt (same answers)
  - CMU-founded things in other cities: **dropped**, duplicates live "campus outside Pittsburgh" and the company prompt
- **CMU research x the world**
  - Contests and human-vs-AI showdowns won: **built**
  - CMU invention you use every day: **dropped**, duplicates live "invented at CMU" and x9-minds "invented after leaving"
  - CMU in a famous movie or show: **dropped**, duplicates the live media prompt
  - NASA missions and spacecraft with a CMU link (Apollo 14, Challenger, Peregrine/Iris, Curiosity drivers, Jay Apt's shuttle flights): **dropped**, too few answers students would know in 25 s. A possible lead for a CMU-space prompt
- **CMU x Andrew Carnegie's other institutions** (Carnegie Hall, libraries, museums): **dropped**, already covered by live "associated with Andrew Carnegie" and x9-lore "mix up with Carnegie Mellon"
- **CMU x Pittsburgh** (places named for CMU people, names on both CMU and Pitt buildings such as Hillman, Scaife, Heinz and Dietrich, Arts Pass venues): **dropped**, Pittsburgh-specific (owner update) and duplicates the live "free things" prompt
- **Courses x famous people**: **dropped**, x9d-catalog already has "course with a real person's name in its title"

## Leads for other prompts
- Arts-pass venues (Carnegie Museums, Phipps, Warhol, Aviary...): already in live "Name something CMU students get for free".
- Griffin School of Computer Science (2026 rename) should be added as an alias or answer wherever SCS names appear
  (former names prompt, acronyms, Tartan/Scotty), and Kenneth Griffin is already in the namesake prompt.
