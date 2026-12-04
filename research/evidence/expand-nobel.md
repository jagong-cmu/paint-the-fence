# expand-nobel

**Prompt:** Name a Nobel laureate tied to CMU (faculty or alum)

**Expands existing prompt:** Name a Nobel laureate tied to CMU (faculty or alum)

**Inclusion rule:** A laureate on CMU's official list of 21 Nobel laureates (faculty, researchers, postdocs and alumni).

**Answer count:** 20 live + 1 new = 21

**Closed-set note:** Closed set of 21 (official). The live list has 20; Rubin completes it. It cannot reach 25+ without loosening the tie (e.g. visiting speakers), which would make it uncheckable.

## Edge-case rulings

- Edward Rubin shared the 2007 Peace Prize as an IPCC member; CMU counts him, so he counts.
- No 2025 or 2026 laureate with a CMU tie was found.

## Answers (gem: Edward Rubin)

- **Edward Rubin** [Ed Rubin | Edward S. Rubin | IPCC]: scotty, verified. The only name on CMU's official 21 missing from the live list: a College of Engineering professor who shared the 2007 Peace Prize through the IPCC. Keep the live gem (John L. Hall) and drop Rubin to tenured on merge; or swap, since students rarely know CMU has a Peace laureate. Sources: https://www.cmu.edu/about/awards.html (official, 2026-12); https://www.cmu.edu/125/stories/nobel-prizes.html (official, 2025)

## Rejected

- **Alvin Roth**: Pitt, not CMU.
- **2025 laureates**: No CMU tie found.

## Queries run (round 2, Dec 2026)

- WebSearch: Carnegie Mellon Nobel Prize 2025 OR 2026 alumnus faculty laureate
- WebFetch: cmu.edu/about/awards.html; cmu.edu/125/stories/nobel-prizes.html
- Reddit: plain "reddit cmu ..." queries returned no Reddit URLs, so reddit counts are 0 (needs a human pass).
