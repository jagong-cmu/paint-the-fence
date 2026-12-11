# Mellion research database

Staging area for prompt and answer research. Nothing here reaches players until it is
promoted into `prompts.js`. Research follows the `mellion-research` skill
(`.claude/skills/mellion-research/SKILL.md`).

```
research/
  db/<category>.json      one file per research category (the database)
  evidence/<prompt-id>.md human-readable evidence notes per prompt
  review.csv              generated: one row per answer, for human review in a spreadsheet
```

Tools (`node scripts/research-db.js <command>`):

| Command | What it does |
|---|---|
| `validate` | Checks every db file against the schema below. Also run by `npm test`. |
| `report` | Recomputes prevalence scores and writes `research/review.csv`. Prints prompts where the computed tier and the researcher's tier disagree by 2+ steps. |
| `import-review` | Reads `research/review.csv` back and copies the `humanTier`, `humanStatus` and `humanNotes` columns into the db files. |
| `export <prompt-id>` | Prints the prompt in `prompts.js` format, using the final tiers (human tier if set, otherwise the researcher's). Every answer not rejected on review is exported; `single-source` and `unverified` ones go one tier rarer than suggested (unless a reviewer set the tier). |

## Schema

```jsonc
{
  "category": "history",            // matches the file name
  "researchedAt": "2026-12-03",
  "prompts": [
    {
      "id": "cmu-history-former-names",     // kebab-case, unique across all db files
      "q": "Name a former name of something at CMU",
      "status": "proposed",                 // proposed | ready | shipped | rejected
      "existingPrompt": null,               // exact q of an existing prompts.js prompt this expands, or null
      "inclusionRule": "One sentence that decides edge cases.",
      "edgeCases": ["How each expected edge case was ruled"],
      "gem": "Canonical name of the scotty answer",
      "answers": [
        {
          "canonical": "Carnegie Institute of Technology",
          "aliases": ["Carnegie Tech", "CIT"],
          "verification": "verified",      // verified | single-source | unverified
          "prevalence": {
            // Number of DISTINCT pages (URLs) seen mentioning this answer, by source type.
            // Count what you actually saw in search results or read; do not estimate.
            "official": 3,      // cmu.edu, athletics, official social accounts
            "studentPress": 2,  // The Tartan, student blogs, cmubuggy.org, org sites
            "reddit": 4,        // r/cmu and other subreddits
            "social": 1,        // Instagram, TikTok, YouTube, X (via search snippets is fine)
            "news": 1,          // Post-Gazette, Pittsburgh Magazine, national press
            "archive": 0,       // University Archives, Thistle, old Tartan, Wayback Machine
            "reference": 1,     // Wikipedia and other encyclopedic pages
            "firstMonth": true  // would a first-year meet this in their first month?
          },
          "suggestedTier": "freshman",     // researcher's call: freshman|tryhard|upper|grad|tenured|scotty
          "tierRationale": "Why this tier, in one line.",
          "evidence": [
            { "url": "https://...", "type": "official", "date": "2024-05", "note": "what it shows" }
          ],
          "humanTier": null,               // set by a reviewer; overrides suggestedTier
          "humanStatus": null,             // reviewer may set verified | single-source | unverified | reject
          "humanNotes": ""
        }
      ],
      "rejected": [ { "candidate": "Name", "reason": "Why it fails the inclusion rule or verification" } ]
    }
  ]
}
```

## How rarity is ranked

Each answer gets a **prevalence score** from its mention counts, weighted towards places students talk:

```
score = 1.5·log2(1+reddit) + 1.3·log2(1+social) + 1.2·log2(1+studentPress)
      + 1.0·log2(1+official) + 0.8·log2(1+news) + 0.6·log2(1+reference)
      + 0.3·log2(1+archive) + (firstMonth ? 2 : 0)
```

Within a prompt, answers are ranked by score and given a **computed tier** by percentile:
top 15% freshman, next 35% upper, next 30% grad, the rest tenured. `tryhard` (the "clever"
trap) and `scotty` (the one gem) are judgement calls the formula cannot make, so they come
from the researcher or reviewer. The final tier is `humanTier`, else `suggestedTier`; the
computed tier is a check, and big disagreements are flagged in `report` for a human to settle.

`reddit` and `social` can come from the local corpus instead of by hand:
`node scripts/corpus.js count --write-db` sets them to the number of r/cmu posts and comments (plus
captured Instagram, LinkedIn and Sidechat posts) from the last 3 years that mention the answer or an alias,
and adds an example link as evidence. See section 3a of the mellion-research skill.

Mention counts are a proxy, not ground truth: a search engine shows only some pages, and
official pages over-represent official names. Once people play, re-tier from real answer
frequencies.

## Review board (preferred)

The review board is a private claude.ai artifact: https://claude.ai/artifact/3QsY2AHttFUqMAirj8j5o4
(source `research/review-board.html`, data from `node scripts/review-data.js`). It lists every live and
researched prompt. Answers can be dragged between tier lanes, moved with keys 1–6, added, removed, renamed,
or edited by voice or typed commands ("move Hunt Library to grad"). Prompts can be marked Keep, Rework or Cut,
and tagged CMU or Pittsburgh. Edits save to the artifact's database.

To apply them: dump the `reviews` collection (ArtifactData `list` with `out_dir`), then
`node scripts/apply-review.js <dir> [--promote]`. Live prompts are rewritten in `prompts.js`. Researched
prompts get `human*` fields. With `--promote`, prompts marked Keep ship to `prompts.js`. Then run `npm test`,
regenerate the data and republish the board.

**CMU focus:** the game serves 6 CMU prompts and 1 Pittsburgh prompt (`pgh: true`) per daily set, so
Pittsburgh is at most ~14% of play. The board also shows the bank's CMU share and flags generic Pittsburgh
prompts as candidates to retire.

## Reviewing as a human (spreadsheet)

1. `node scripts/research-db.js report`, then open `research/review.csv` in a spreadsheet.
2. Sort by prompt, look at `computedTier` vs `suggestedTier`, open the evidence URLs you doubt.
3. Fill `humanTier`, `humanStatus` (`reject` to drop an answer) and `humanNotes`.
4. `node scripts/research-db.js import-review` to write your calls back into the db.
5. When a prompt looks right, set its `status` to `ready`, then `export` it into `prompts.js`
   and run `npm test`.
