# expand-cmu-presidents

**Prompt:** Name a CMU president (past or present)

**Expands existing prompt:** Name a CMU president (past or present)

**Inclusion rule:** Someone who held the office of president of Carnegie Tech/CMU, including acting or interim presidents; heads of Mellon Institute before the 1967 merger, provosts and founders do not count.

**Answer count:** 10 live + 1 new = 11

**Closed-set note:** Closed set: the 10 presidents are all in the live list. The only defensible addition is acting president Edward Schatz. See the separate widened prompt expand-cmu-president-or-provost.

## Edge-case rulings

- Acting presidents count (Jahanian's interim year is already covered by his answer).
- Mellon Institute directors (e.g. Robert Kennedy Duncan) never led Carnegie Tech/CMU, so they fail the rule.
- Andrew Carnegie founded the school but was never its president.
- Hamerschlag was "director" 1903-1912 and president from 1912; already listed.

## Answers (gem: Edward Schatz)

- **Edward Schatz** [Edward R. Schatz | Ed Schatz | Schatz]: scotty, single-source. Acting president Jan-Jul 1972 between Stever and Cyert (Wikipedia people list cites a contemporaneous news report); the official provost page confirms he was the senior academic officer then. Single-source for the acting title, so keep the live gem (Thomas Baker) and add Schatz as tenured until an archives check confirms it. Sources: https://en.wikipedia.org/wiki/List_of_Carnegie_Mellon_University_people (reference, 2026-12); https://www.cmu.edu/leadership/the-provost/past-provosts (official, 2026-12)

## Rejected

- **Robert Kennedy Duncan (and other Mellon Institute directors)**: Led Mellon Institute, not Carnegie Tech/CMU.
- **Laurie Weingart, Nathan Urban**: Interim provosts, not presidents.
- **Andrew Carnegie**: Founder, never president.
- **Acting president 1922, 1935 or 1950**: Searched; no source names one.

## Queries run (round 2, Dec 2026)

- WebSearch: Carnegie Mellon University list of presidents acting president ...
- WebSearch: "acting president" "Carnegie Institute of Technology" 1935 OR 1922 OR 1950
- WebFetch: cmu.edu/leadership/president/past-presidents; cmu.edu/125/stories/cmu-presidents.html; cmu.edu/presidential-search (no current search); past provosts; Wikipedia people list (refs) and Mellon Institute article
- Reddit: plain "reddit cmu ..." queries returned no Reddit URLs, so reddit counts are 0 (needs a human pass).
