# Overnight research run, 2026-12-04 to 05

**Bank:** 110 prompts and 6,908 answers before the run. After it, 116 prompts (75 CMU, 41 Pittsburgh) and 9,507 answers.
Only `verified` answers shipped. `npm test` (20 tests) and the Playwright suite (42 tests) pass.

How it ran: 10 research agents worked from the brief in `research/overnight-brief.md`. Each wrote its own `research/db/x2-*.json`
and `research/evidence/x2-*` files. `scripts/pipeline.js --apply` merged the results, then the new
`scripts/apply-suggestions.js --apply` applied the agents' re-tier, removal and alias fixes to live answers.
Its log is in `research/suggestions-applied.md`, and the merge report is in `research/pipeline-report.md`.

## New prompts shipped (6, all CMU)

| Prompt | Answers | Gem |
|---|---|---|
| Name a CMU computer science course (15-xxx) | 40 | 15-661, the Pausch Bridge lighting course |
| Name a CMU AI or machine learning course | 34 | 11-423 ConLanging |
| Name a CMU physics, chemistry or biology course (33-, 09- or 03-xxx) | 42 | 03-118 Beer: A Yeast's Perspective |
| Name something inside (or attached to) the Gates Hillman Center | 27 | The rainwater cistern |
| Name a CMU course-number prefix (like 15 for CS) | 60 | 32 (Naval Science). 69 (PE) moved off the gem so joke answers don't score 100. |
| Name a term from CMU's academic calendar, registration or grading | 30 | R grade (CMU's F) |

There were 21 candidates. The rejected ones and the reasons are in `research/evidence/x2-new-candidates.md`.

## Answers added to existing prompts

The pipeline merged 103 of the live prompts, about 2,600 answers in total. A few prompts were already complete:
15-213 labs, lecture halls, academic departments, Carnival themes, president or provost, Nobel laureates and Nationality Rooms.

| Agent | New verified | Biggest adds |
|---|---|---|
| Campus | 125 | buildings +24, housing terms +25, Cohon Center rooms +13; West Wing was missing |
| CS | 137 | 15-112 +28, websites and systems +23, acronyms +33 |
| Academics | 427 | courses in Dietrich +63, Tepper/Heinz +66, CFA +62, stats +33, ECE +32; research centres +54 |
| Traditions | about 73 | buggy orgs +22 (now complete), traditions +15, Carnival sights +14 |
| Orgs | 122 | historic opponents +42, Greek life +38, student orgs +21 |
| History | 98 | Andrew Carnegie +27, companies +31 |
| People | 299 | drama alumni +93, famous alumni +64, commencement +55 |
| Pittsburgh I | 561 | player prompts, neighbourhoods, Kennywood rides |
| Pittsburgh II | 588 | restaurants in Oakland and Squirrel Hill +70, suburbs +70, bus routes +66 |

## Fixes to live answers

- **Major:** removed Anthropology; Science, Technology, and Society; Environmental and Sustainability Studies; and Arabic Studies. They are minors only, and they were also live answers on the minor prompt. Also removed Korean Studies and Italian Studies, which CMU does not offer.
- **Famous alum:** removed Kathleen Marshall. She went to Smith; her brother Rob Marshall is the CMU alum.
- **Course prompt gem:** 99-101 is now Core@CMU, which every first-year takes, so it moved to upper. The gem is now only the old name, "Computing @ Carnegie Mellon" / C@CM.
- **Duquesne Incline:** "Mon Incline" is no longer one of its aliases; it is now a separate answer.
- **Fight song:** the "Alma mater" alias is gone, because it is a different song.
- **Highmark Stadium:** merged into F.N.B. Stadium (the 2026 rename).
- **Re-tiers:**
  - Big gen-ed and core courses moved up (73-102, 09-105, 21-241, 21-122, 15-451, 33-141 and others).
  - Courses that only had many small sections moved down.
  - Webster Hall moved down to tenured.
  - Six well-known orgs moved up to grad on the student-org prompt.
- **Professors:** the bare "Pfenning" alias moved off Andreas Pfenning, because Frank Pfenning is the one students mean. Professor short-name aliases were added.

## Held back for you

- **Mascot / school spirit:** Scotty statue, Scotty Saturday, Gray, Bagpipe degree, King Arthur's Quest and Hail Carnegie came back from research. You cut the earlier mascot expansion on the board, so none of these shipped.
- **"asa", "sura" and "huray":** lowercase answers in the student-org and acronym prompts. They look like board edits of yours, so I left them alone.
- **Single-source and unverified answers:** about 180 did not ship. They are listed in each `x2-*` db file and evidence file. The big groups are restaurants (19), Scotch'n'Soda shows (15), drama alumni (12) and beers (12).

## Needs your decision

1. **Stale board reviews:** the board's saved reviews for 10 live prompts are full snapshots from before the earlier merges. The prompts are major, residence hall, tradition, acronym, study spot, building, complaints, companies, Carnival sights and student org. On the board those prompts show the old snapshot and hide the new answers. Re-running `apply-review.js` on them would revert the additions. I did not delete them; a copy is archived in `research/board-reviews-archive/`. I recommend clearing them ("Reset this prompt to the research version") or letting me delete them.
2. **Live prompts that may be too niche, under your guidance:**
   - Strongest cases: Name a CMU College of Fine Arts course; Name a Tepper or Heinz course; Name a CMU School of Drama alum; Name a visual artist who studied at CMU; Name a show Scotch'n'Soda has staged; Name a CMU master's degree program; Name a CMU commencement speaker or honorary degree recipient.
   - Borderline: Name a CMU student dance group; Name a 15-150 concept; Name a 15-213 lab.
3. **Rulings you might overturn:**
   - Dorms are now also accepted as "buildings" (at grad).
   - Building codes for Qatar and Silicon Valley count.
   - Broadcast newsrooms count as "news outlets".
   - Mister Rogers himself is a freshman answer on the character prompt.
   - The Last of Us counts as "born at CMU".
   - Boston Dynamics counts as a CMU-founded company, because Raibert was CMU faculty when he founded it.
4. **The new CS course prompt overlaps heavily** with "Name a CMU course (number or name)". That is by design, since you named it as a good prompt, but the two can now come up on the same day.

Nothing has been committed. The work is uncommitted on branch `jagong-cmu/setup`, alongside the edits that were already uncommitted before this run.

## Follow-up 2026-12-05: niche prompts cut

At the user's request, 7 prompts were cut as too niche: the CFA course, Tepper/Heinz course, School of Drama alum, visual artist,
Scotch'n'Soda show, master's program and commencement speaker prompts. They are saved in `research/retired.json` and can be restored.
Bank now: 109 prompts (68 CMU, 41 Pittsburgh). The borderline prompts (dance group, 15-150, 15-213 labs) were kept.
