# Where to look

A starting map of sources for CMU trivia research, grouped by what each is good for. URLs change; if one is dead, search for its replacement and update this file. Add any source that proves useful.

## Canonical lists (backbone, spellings, current status)

| Source | Good for |
|---|---|
| cmu.edu, especially the "About", "Traditions" and "History" pages | Official names, traditions, history, rankings of firsts |
| CMU campus map (cmu.edu/visit/maps or the interactive map) | Buildings, building codes and abbreviations |
| Housing and Dining Services pages | Residence halls, dining locations (check dates; these change every year) |
| Course catalogue (coursecatalog.web.cmu.edu) and Schedule of Classes | Course numbers and titles, majors, colleges |
| TartanConnect / student organisation directory | Club and organisation names |
| Athletics site (athletics.cmu.edu) | Varsity sports, facilities, records |
| Wikipedia: "Carnegie Mellon University", "Carnegie Mellon University traditions", "List of Carnegie Mellon University people", the Fence, Sweepstakes | Broad lists with citations to follow; verify against the cited source |

## Student and alumni voice (nicknames, what is actually said)

| Source | Good for |
|---|---|
| The Tartan (thetartan.org), the student newspaper | Current events, opinion, slang, humour issue |
| r/cmu on Reddit | Slang, in-jokes, how students rank and nickname things; use search-hit counts as a rarity signal |
| cmubuggy.org (Buggy Alumni Association) | Buggy vocabulary, course geography, history, team names |
| Spring Carnival and Booth pages (springcarnival.org and org pages) | Booth, Carnival traditions |
| Carnegie Mellon Today and college-level alumni magazines | Alumni stories, history pieces |
| Student blogs, admissions student-blog posts, Medium and Substack posts by students | First-person detail, day-in-the-life vocabulary |
| Rate-my-course style sites and course wikis | Course nicknames and reputations |

## Social media (currency, visuals, slang)

Mostly login-walled; see the access notes in SKILL.md. Reach these through search engines first.

| Source | Good for |
|---|---|
| Instagram: official university and college accounts, student-org accounts, meme accounts | What is current, what students joke about, Fence paintings |
| TikTok and YouTube: campus tours, "day in my life at CMU" | Places and nicknames said aloud |
| X / Threads / LinkedIn posts by departments | Announcements, anniversaries, firsts |

## Archives (history and gems)

| Source | Good for |
|---|---|
| CMU University Archives and digital collections (library.cmu.edu) | Primary sources, photographs, old publications |
| The Thistle (yearbook) and archived Tartan issues | What existed in a given year; defunct traditions |
| Wayback Machine (web.archive.org) | Old versions of cmu.edu pages; confirming that something used to exist |
| Pittsburgh newspapers (Post-Gazette, Pittsburgh Magazine, PublicSource) | Local history, neighbourhood facts, campus news from outside |
| Carnegie Library of Pittsburgh and Historic Pittsburgh (historicpittsburgh.org) | City and neighbourhood history |

## Pittsburgh prompts

Port Authority / Pittsburgh Regional Transit (bus routes), city neighbourhood maps, Visit Pittsburgh, and the local press above. Keep to the parts of the city students use.

## Access notes from the Dec 2026 research run

- The Tartan moved to **the-tartan.org** (its site search covers 2023 on). The old thetartan.org has an expired certificate and `site:thetartan.org` searches return nothing.
- Reddit refused fetches of reddit.com and old.reddit.com, and `site:reddit.com/r/cmu` searches returned no threads. Reddit counts need a human pass or a signed-in browser.
- athletics.cmu.edu, the Wayback Machine and coursecatalog.web.cmu.edu (certificate error) were also unreachable by automated fetch.
- Parallel research agents share one web-search budget (about 200 searches). Run fewer agents at once, or give each a search allowance.

## Source strength, for the verification step

- **Authoritative**: official university pages, primary documents in the archives, named news reporting, Wikipedia statements that carry a citation you opened.
- **Student-confirming**: The Tartan, tradition-specific sites run by students or alumni, several independent Reddit threads. Two of these agreeing is enough for slang and nicknames.
- **Lead only**: a single social post or comment, an uncited Wikipedia line, an AI-generated summary page, a content-farm listicle. Follow it to something stronger or mark the answer `single-source`.

## Access notes from the Dec 4–5 2026 overnight run

- Ten parallel agents used only about 130 web searches between them; fetching rich list pages directly (cmu.edu lists, Wikipedia lists, course sites, cmubuggy.org) did most of the work. The search budget was not the bottleneck.
- The local Schedule of Classes dump (`research/data/soc-courses.json`) is the best commonness signal for course prompts: section counts track enrolment.
- Wikipedia's API throttles bursts; slow down rather than giving up. athletics.cmu.edu, prestosports, d3football/d3hoops, pro-football-reference, City Paper and NEXTpittsburgh refused automated fetches (403/429).
- the-tartan.org's own search works but started refusing mid-run; `site:the-tartan.org` web searches still returned nothing. Reddit was still unreachable, so Reddit counts in the x2 files are 0 and tiers lean on fame and enrolment.

## Access notes from the Dec 8 2026 sourcing run

- **Reddit works through the Arctic Shift archive** (arctic-shift.photon-reddit.com), not reddit.com. `node scripts/reddit-download.js [sub] [--since YYYY-MM-DD]` keeps a local copy of r/cmu posts and comments, and `node scripts/corpus.js` counts answers against it (SKILL.md section 3a). The archive's quirks: send one request at a time (parallel requests get "Timeout. Maybe slow down a bit"), always give `before` as well as `after`, and keep each query to about a month. Its full-text search times out, so count locally.
- **Instagram, LinkedIn and Sidechat** are read through the user's signed-in session: see `social-capture.md`. Orca's isolated browser profiles exist only in its headless browser, so sign-ins go in the default profile.
