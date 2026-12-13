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
- Pass 4 (new Sidechat pull, 2026-12-13): the private repo added comments on 167 posts (1,119 new comments). Eight readers went through those comments, 5,438 r/cmu posts and comments not read before, and keyword searches of the whole feed for 14 new question ideas. 2,794 raw finds became 1,827 candidates. After vetting, 1,426 answers and about 120 alias suggestions were added. 13 new questions had enough answers to become cards; "something inside the Highmark Center" had only 11 and was left out.
- Pass 4 left out: vague items (a "new dorm", "chip companies", hackathon sponsors), surnames alone that could be several professors (Chan, Zhang, Guo, Si, Chu, Kang), a reader's wrong name for the Logics and Languages elective, Jordan Tax Service and SNAP as CMU resources, the Tepper condom machine, buying past finals, and student abbreviations nobody else uses. Repeats were merged into one answer (for example the 61 and 71 bus spellings, Wean's La Prima, the Tepper gym).
- Off-campus rentals counts landlords too (Walnut Capital, Lobos, Mozart), so the question now says "neighborhood, street, building or landlord".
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
- Complaints (703 proposed), Sidechat lore (529) and slang (410) are the biggest cards and the ones most worth trimming. Course nicknames (129) and off-campus rentals (128) are the biggest new ones.
- 1,792 of 5,262 answers are unverified, and 2,859 rest on one or two sources or on less confident matches. Pass 3 and Pass 4 answers were not checked one by one against official pages.
- George Hotz (and Comma.ai) is listed as a CMU dropout on one Reddit comment only; it is marked unverified.
- With everything applied, 256 of 43,151 partial guesses that score today would stop scoring because more answers share the words.
- Claude as a website: no CMU-wide licence was found, only student use.
- NYT Games: a student-government code existed in 2023; posts in 2026 ask whether it lapsed.
- Free menstrual products and the Giving Wall: no CMU page found, posts only.
- Krueger and Resende (professors): surname only, no page found.
- CMU Krillion (website question) is another daily CMU guessing game, so the owner may not want it listed.
