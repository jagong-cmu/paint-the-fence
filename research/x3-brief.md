# x3 expansion brief (2026-12-05)

Follow `research/overnight-brief.md` exactly (read it first), with these changes:

- Your files are `research/db/x3-<your-key>.json` and `research/evidence/x3-<your-key>-*.md`. Ids start `x3-`.
- On 2026-12-04 every live prompt was source-checked against its **official** source (cmu.edu pages, catalog, rosters).
  Sources per answer are in `research/evidence/audit-2026-12-04.json` and open questions in
  `research/evidence/audit-2026-12-04-concerns.md`. Read the concerns section for each of your prompts first, and
  settle what you can (for example, find a source for a flagged alias, or confirm a flagged entry is wrong and put it in
  `retierSuggestions` with `"to": "remove"`).
- So the official sources are mostly exhausted. Spend your search budget on **student voice and archives**: the-tartan.org
  (current and archive), r/cmu (old.reddit.com, or search snippets), cmubuggy.org, Thistle yearbooks, CMU Libraries
  digital collections, Carnegie Mellon Today / alumni magazine, the Wayback Machine, student org sites, public Instagram
  captions via search snippets. These find the nicknames, old names and real-but-unofficial answers players type.
- Also add **aliases** players would plausibly type for existing answers (nicknames, short forms, common misspellings that
  the fuzzy matcher would not already catch). Record them on the prompt object as
  `"aliasSuggestions": [{ "answer": "<existing canonical>", "add": ["new form"], "evidence": "<url>" }]`
  (this is what `scripts/apply-suggestions.js` reads). If an alias would collide with another answer in the same
  prompt, leave it out.
- Stay honest: a single Reddit comment is `single-source`. Only `verified` ships.
- Web search budget: **25 WebSearch calls**. Page fetches are not counted but stay sensible.
- Do not edit prompts.js, tests, scripts, or other agents' files. Do not commit. Validate with
  `node scripts/research-db.js validate`.

Final message: per prompt, new verified answers, aliases added, single-source/unverified counts, notable finds,
concerns settled, re-tier/remove suggestions, and searches used. Keep it short.
