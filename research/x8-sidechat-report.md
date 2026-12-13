# Sidechat round (2026-12-12)

Proposals are in `research/db/x8-sidechat.json`, waiting for the review board.

## Source and method

- 17,609 posts from the CMU Sidechat feed (about Aug 2025 to Dec 2026), captured on the owner's Mac. 17,584 were new to the corpus. Only about 80 posts have their comments.
- Raw text is local only (`research/data/social/sidechat.jsonl`, gitignored). This repo gets counts, not quotes.
- Pass 1: frequent words mined, about 1,300 posts read. 44 answers.
- Pass 2: all 17,584 posts read against every live question by eight readers. 670 raw finds, 480 after merging duplicates. After vetting, 321 new answers and 214 extra spellings were added, then 38 more answers and 4 spellings restored.
- Pass 3 (lenient rerun, at the owner's request): all 17,584 posts again, plus 7,244 r/cmu comments from 3,167 threads chosen for names missing from the bank. 6,783 raw finds became 3,743 candidate answers and 2,201 candidate spellings. After vetting, 3,335 answers and about 1,990 spellings were added.
- Pass 3 left out: private people's names and nicknames, sexual, hateful or accusatory items, answers built on insults about a professor or Greek house, off-campus apartments under "CMU residence hall", performers who were only rumoured for Carnival, generic abbreviations (HW, FAFSA), surnames that could be several people, and repeats of live answers.
- Pass 3 tiers come from a text count across Reddit and Sidechat, so ordinary words can look more common than they are.
- 38 finds first set aside (jokes, party slang, surnames with no match, things not clearly at CMU) were restored as unverified at the owner's request.
- Left out of this public repo: nicknames of individual students. They remain in the local, private Sidechat data.
- "Verified" means an official or news page, or at least three posts where a reader was confident. Posts are anonymous, so three posts may not be three people.
- Post counts in pass 2 are posts a reader matched by meaning. Counts in pass 1 are text matches, so some include other meanings (the US Senate under "senate").

## New questions

- **Name a running joke, gripe or hot topic on CMU Sidechat**: 526 answers, gem: The red picnic tables (Senate initiative tracker plus posts). Student nicknames never count.
- **Name an animal you might run into on CMU's campus**: 45 answers, gem: Alpaca (CMU News, petting zoo, April 18, 2025).
- **Name something CMU students get for free**: 153 answers, gem: The inclines (CMU Transportation).

## Question shortlist (not researched yet; the owner picks)

"Named" counts distinct answers found so far, before checking.

| Question | Named | Possible gem | Catch |
|---|---|---|---|
| Something you can order at a CMU dining spot (past or present) | 35+ | Tinned fish at De Fer | Menus change |
| Something inside Wean Hall | 23 | The Murder Hallway | Gem rests on one post |
| Something inside the Tepper Quad | 24 | Reliefs II (artwork) | |
| Something people lose on CMU's campus | 21 | none yet | Very open set |
| A company that recruits at CMU career fairs | 29 | none yet | Needs fair lists |
| Something you'd see on the Cut or the Mall | 17 | Robot lawn mowers | |
| Something inside the Highmark Center | 14 | Descansa Espíritus hammocks | Needs a few more |
| A way CMU students get around or get home | 11 | none yet | Needs more |
| A field CMU ranks top five in | 15 | Drama | Rankings change yearly |
| A building, street or area where students rent | 15 | Skyvue | |
| A CMU course by its nickname | 17 | Opti | Overlaps the course question |
| Something students do or dread in finals week | 17 | Petting zoo | Overlaps complaints |
| Something CMU students sell each other | 9 | Kennywood tickets | Too few |
| A bar or night out | 12 | Hemingway's | Too few; 21+ |
| Something the Fence was painted for | 10 | Brazilian students | Too few, partly political |
| Two buildings joined indoors | 5 | Gates to Baker | Too few |

Famous speakers came up most, but `x7` already has a ready question for that. Names to add there: Jensen Huang, John Green, Salman Khan, Meg Whitman, Pat Gelsinger, Alex Karp, Ted Cruz, Reeta Roy, Earl Lewis (unchecked).

## Weak points

- Sidechat leans heavily towards Greek life, which lifts Touse, Bouse and Wine Wednesday.
- Complaints (647 proposed), Sidechat lore (526) and slang (400) are the biggest cards and the ones most worth trimming.
- 1,082 of 3,833 answers are unverified, and 2,272 rest on one or two sources or on less confident matches. Pass 3 answers were not checked one by one against official pages.
- With everything applied, 228 of 43,019 partial guesses that score today would stop scoring because more answers share the words.
- Claude as a website: no CMU-wide licence was found, only student use.
- NYT Games: a student-government code existed in 2023; posts in 2026 ask whether it lapsed.
- Free menstrual products and the Giving Wall: no CMU page found, posts only.
- Krueger and Resende (professors): surname only, no page found.
- CMU Krillion (website question) is another daily CMU guessing game, so the owner may not want it listed.
