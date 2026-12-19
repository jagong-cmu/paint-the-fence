# Daily sourcing (brief for the scheduled run)

Two jobs every day:

- **A. Answers for live questions.** The owner auto-approves these: ship them to the live game the same day.
- **B. New question ideas.** Propose only. The owner reviews them by hand; never ship a new question.

## Setup

1. Load the `mellion-research` skill and follow its rules (tiers, verification status, evidence format).
2. Run `git fetch fork` and make sure this branch contains `fork/main`. Merge it in if it doesn't.
3. If `research/data` is missing, copy `C:\Users\jonathan\Documents\mellion-scraped-data\cleaned\` back into it.

## A. Answers (auto-ship)

1. Pick today's slice: about 15 live prompts from `prompts.js`. Track rotation in
   `research/daily-sourcing-log.json` (`{ "<prompt q>": "<last sourced date>" }`). Take prompts never
   sourced first, then the oldest, preferring ones with fewer answers. Skip prompts with an `audience` field.
2. For each prompt, gather candidates from both:
   - **Our scraped data** (local, gitignored): `research/data/social/{sidechat,instagram,linkedin,other}.jsonl`
     and `research/data/reddit/cmu/{posts,comments}.jsonl`. Do several passes per prompt: keyword grep
     (case-insensitive; Sidechat is mostly lowercase), a synonym/slang grep, then reading the surrounding posts.
     `node scripts/corpus.js packets` and `discover` help.
   - **Web research**: official cmu.edu pages, The Tartan, r/cmu and other public pages. Parallel agents are
     fine; stop when the web search cap is hit.
3. Drop anything already in the prompt (check every `|`-separated alias). Keep plausible-but-unverified answers,
   marked `single-source` or `unverified` (be lenient). Reject only wrong, other-school, or not-an-answer items.
4. Write them to `research/db/daily-YYYY-MM-DD.json` in the research-db format (each entry has `existingPrompt`
   set to the live prompt). Put alias ideas in `aliasSuggestions`; they are not shipped automatically.
5. Ship:
   - `node scripts/research-db.js validate`
   - `node scripts/pipeline.js --only daily-YYYY-MM-DD --existing-only` (dry run). Check
     `research/pipeline-report.md`: only "Merged into live prompts", 0 new, 0 retired.
   - `node scripts/pipeline.js --only daily-YYYY-MM-DD --existing-only --apply`
   - `npm test` must pass. If it fails, don't push; say so in the report.
   - Privacy check before pushing: `git diff --cached` must not contain any private student's name or handle,
     and no verbatim Sidechat post that names someone.
   - Commit only the content changes: `prompts.js`, today's daily files, the log, `research/pipeline-report.md`.
     The pipeline also rewrites line endings in other `research/db/*.json` files; don't commit those (`git checkout`
     them if `git diff --numstat` shows 0/0).
   - `git push fork HEAD:main` (fast-forward only; this deploys mellion.fun). Then `git push fork HEAD`.

## B. New questions (owner reviews)

1. While reading the data, collect ideas for new CMU questions (aim for 5 to 10 strong ones a day). Check that
   each isn't already live (compare with `prompts.js` and the `research/db/x9*` files, including cut ones).
2. For each idea, research it enough that it would pass the gate: at least 16 answers, at least one Freshman
   answer, exactly one gem.
3. Write them to `research/db/newq-YYYY-MM-DD.json` with `status: "proposed"` (no `existingPrompt`). Never run
   the pipeline on `newq-*` files and never add them to `prompts.js`. The owner approves them by hand.
4. List them in the daily report under "New questions for review", one line each with the answer count.
   Commit the file (the push in step A carries it; it isn't live, because `--existing-only` skips new prompts).

## Report

Write `research/daily/YYYY-MM-DD.md`:
- answers shipped per prompt
- alias suggestions
- new questions for review
- sources used
- anything odd or worth a second look (contested facts, closed places, controversial people)

Include it in the commit.

## Rules

- CMU only. Pittsburgh only at the general-student level (buses, weather). Not other "CMU"s
  (Central Michigan, Colorado Mesa, CMU-Q, Chiang Mai).
- Privacy: never put a private student's name, surname or handle in evidence or answers. The only student
  nicknames allowed are Noticewala, Kurt, Aditya and KT. Professors, public figures and named rooms are fine.
  Paraphrase Sidechat posts rather than quoting them.
- Question taste: no questions about professor names, no CMU tie-in trivia (alumni shows, emoji, Duolingo), no
  generic non-CMU lists, no questions only one club or major would know. Major- or course-specific ideas get
  an `audience` field.
- Never commit `research/data/` or a regenerated `research/corpus-candidates.md`.
- If nothing new turns up for a prompt, log it as covered anyway so the rotation moves on.
