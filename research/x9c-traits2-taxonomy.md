# x9c-traits2: more cross-cutting attribute and wordplay prompts

Round 3 follow-up to `x9b-traits` (12 prompts, 58 verdicts). Same method: an **attribute** of the name or the thing,
not a topic, so answers come from dorms, dining, buildings, clubs, courses and publications at once.
Raw material: every answer in `prompts.js` and `research/db` (38k rows dumped and regex-searched for place names,
dictionary words, space, plant, body, direction, time and number words), the local corpus for counts, and the evidence
already attached to those answers in the db. The web-search budget for this turn ran out before I started, so new
facts come only from direct page reads (Housing residence list, Wikipedia MoonArk and MoonRanger). Corpus counts are
regex counts over all of r/cmu, Sidechat/Instagram/LinkedIn and The Tartan/YouTube (`other.jsonl`, capped at 50).

Output: `research/db/x9c-traits2.json`, 3 prompts. All alias sets pass a check with the game's own `judge`: every
alias resolves to its own answer.

## The 3 prompts

- Names from the map
  - **Named after a place** (`place-name`, 20 answers; gem **Skibo Red**, the brand-palette red named for Carnegie's castle).
    Street-corner dorms (Morewood, Fifth and Clyde, Forbes Beeler, Fifth Neville, Residence on Fifth, Clyde, Neville,
    Roselawn, Woodlawn), the four Skibo things (gym, cafe, old union, colour), Scotland Yard, The Oakland Review,
    Pittsburgh Supercomputing Center, Highlander Cafe, Forbes Avenue Subs, Schenley the Sheep.
- Wordplay
  - **Name is an everyday English word** (`word-name`, 30; gem **The Thistle**, the 1906-2019 yearbook named for
    Scotland's flower). Fence, Cut, Mall, Hill, Quad, Intersection, HUB; surname-words Gates, Hunt, Wean (tryhard),
    Baker, Porter, Smith, Boss; dining Entropy, Exchange, Underground, Nourish, Manna, Rooted; buggy Fringe, Spirit,
    Pioneers, Apex; publications The Tartan, Pillbox, Dossier, Patterns, Dialog.
  - **Outer-space word in the name** (`space-word`, 17; gem **MoonArk**, CMU's tiny Moon museum launched on Peregrine
    in Jan 2024). Lunar Gala, Walking to the Sky, Astronomy Club, Rocket Command, Solar Racing, Moon Miners, MoonRanger,
    McWilliams Center for Cosmology, Highlands Sky Blue, Ad Astra (2022 Carnival theme), five astronomy/space courses.

## Verdicts on the ideas I was asked to test

1. **A number that means something at CMU (412, 15213, 112, 1900, 7500)**: DROP again. "7500" turned out to be Wean 7500
   (corpus), so the set is room numbers + course numbers + zip/area code + years. Room numbers are live (lecture-hall
   prompt), course numbers are live (course prompt), and BKG 9.8 / 300 South Craig / Mill 19 are on x9b `number-name`.
   What is left (412, 15213, 1900, 1967, 5000 Forbes, 268, 2323, 61, 71, 28X, 9/12 units) has no rule that closes it.
   Corpus counts for reference: 15213 (153), 28X (73), 2323 (42), 412 (45), 268 (40), 1900 (13).
2. **Named after a place (Skibo, Morewood, Fifth)**: **PROMPT** (`place-name`). Round 2 said "about 8"; counting the
   street-corner dorms and the four Skibo things gets 20.
3. **Shares a name with something famous elsewhere**: DROP. "Famous" can't be checked (McGill, Donner, Warner, Webster
   Hall, Hamburg, Welch, Boss...). Two narrower versions also failed: same name as a Pittsburgh landmark (Heinz,
   Hillman, Scaife, Hunt/Hunt Armory, Mellon, Highmark, Carnegie: about 8) and London landmarks (Scotland Yard, the Mall,
   the Underground, the Exchange: 4).
4. **Building with a nickname**: DROP, duplicate of x9b-splits "nickname for a building, dining spot or place".
5. **Glass / dome / clock**: DROP. Domes and rotundas: Hamburg Hall, Margaret Morrison, the Kohman Observatory (already
   on x9b rooftop), about 5. Clocks: corpus has nothing but shower clocks in dorms. "Glass building" is subjective.
6. **Everyday English word (Fence, Cut, Mall, Hill)**: **PROMPT** (`word-name`). Restricted to proper names of one
   thing, so generic tradition nouns (booth, buggy) don't count.
7. **Scottish word**: DROP, same reason as round 2 (live "Tartan or Scotty", mascot prompt, x9-heritage bagpipes).
   The Scottish place names (Skibo, Highlands, Scotland Yard) went into `place-name`; Thistle is the gem of `word-name`.
8. **Things you can climb**: DROP, x9-city has "hill or set of stairs CMU students climb"; the climbing wall is in
   x9-rec Highmark; roofs are x9-places off-limits spots.
9. **Orange in fall**: DROP, not a closed set (trees); x9b-eras has seasonal sights.
10. **Lights up at night**: DROP, about 4 (Pausch Bridge, Walking to the Sky at night, Hunt Library lights) and the
    corpus barely mentions it ("light up" 10 hits, Pausch Bridge 8).
11. **Something you can sit on (Black Chairs, red picnic tables)**: DROP. Corpus is thin (Black Chairs 15, picnic
    tables 10, "red chairs" 0, hammocks 0), and the named seats overlap x9-places nap spots and the live study prompt.
12. **Free to print or borrow**: DROP, duplicate of x9b `borrow`, live "free" and x9-places printer prompts.

## Other attributes tested

- Plant or tree word in the name (Shady Oak, Roselawn, Woodlawn, Thistle, Kraus Campo, Peace Garden): DROP, about 10 and
  half need etymology guesses.
- Body-part word (BrainHub, ARM Institute, 'schlag's Nose): DROP, under 8.
- Direction word (East Campus Garage, West Wing, North Gym): DROP, about 6.
- Science or computing word (Entropy, Gates Helix, TechSpark, Mach, Coda): DROP, about 8; Entropy went to `word-name`.
- Name sounds like a food (Mellon/melon, Hamburg, Heinz, Welch's, Donner/doner, Porter, Miller, Sorrells): DROP, about 9
  and silly.
- Name is also a town somewhere (Hamburg, Fairfax, Henderson, Welch, Webster): DROP, nearly every surname is.
- Starts with a given letter or sound ("Sc-": Scotty, Scott Hall, Scaife, Schatz, Scobell): DROP, mostly a subset of
  live "Tartan or Scotty".
- One-syllable name (Wean, Hunt, Gates, Boss, Mudge, Smith): DROP, about 11.
- Symbol in the name (Entropy+, Scotch'n'Soda, Fifth & Clyde, Stack'd): DROP, possessive apostrophes make it endless.
- Event with Night/Weekend/a weekday in its name (Family Weekend, Cèilidh Weekend, Sleeping Bag Weekend, Truck Weekend,
  Tartan Tuesday, Playtest Night): DROP. The CMU-specific core is about 8; the rest are generic (Casino Night, Wine
  Wednesday) and it overlaps x9b-eras fall/spring.
- Building built for something else (Mellon Institute, Hamburg Hall as Bureau of Mines, Webster Hall hotel, Mill 19,
  Mudge mansion): DROP, needs web verification I could not run, and most undergrads would get one at most.
- Haunted places, superstitions: DROP, nothing in the corpus.
- Names people mispronounce (Carnegie, Doherty, Cyert, Ceilidh, Pausch): DROP, no evidence beyond lore.
- Named after a professor or alum, a president, a couple: DROP, subsets of live namesakes (as in round 2).

## Leads for other prompts

- **x9b `number-name`**: "Wean 7500" is how students name that room (88 r/cmu hits); worth an alias on the live
  lecture-hall prompt if it is not there.
- **Live robot prompt**: MoonRanger (CMU/Astrobotic CLPS rover, moved to a Firefly Blue Ghost flight in July 2025,
  https://en.wikipedia.org/wiki/MoonRanger) if it is missing.
- **Live "invented or pioneered" / x9-minds**: MoonArk (https://en.wikipedia.org/wiki/MoonArk).

## Things I am unsure about

- `space-word` is the weakest: corpus counts are low across the board, only Lunar Gala and Walking to the Sky are
  freshman, and 5 of 17 answers are courses. It passes the 16 minimum with one to spare. It's fine to cut.
- `place-name`: the street origin of Neville, Roselawn and Woodlawn apartments and The Highlands is inferred from where
  they are and marked single-source or unverified. Highlander Cafe and Schenley the Sheep are weakly sourced.
- `word-name`: Nourish, Dossier, Dialog and The Hill are single-source. The q's example ("like the Fence") is also the
  top freshman answer, as other prompts do with their example. Welch House was left out on purpose (see edge cases).
- Gems: Skibo Red, The Thistle and MoonArk each have an official or archival source, but MoonArk's only page read this
  turn is Wikipedia (CMU News coverage exists but could not be searched).
