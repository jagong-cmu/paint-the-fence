# x9f-scs: group-specific SCS prompts (Round 6, Lane 2)

File: `research/db/x9f-scs.json` (category `x9f-scs`, 20 prompts, all `status: proposed`).
Every prompt has an `audience` field (kind `course`, `major` or `college`). None of them is meant for the
general daily set. They are for a future major/college filter. Within each audience, freshman is what a student in that
group knows in week one, and the gem is the hardest true answer.

Sources: official course sites on cs.cmu.edu / andrew.cmu.edu (schedules, project pages), the CSD B.S. in CS
requirements sheet, the catalog's SCS concentrations page, the cmu_graphics source on GitHub, and Harchol-Balter's
15-259 textbook page. Reddit and Sidechat counts come from a corpus grep. For course-specific prompts a hit counts only
when the same post also names the course. Upper-level courses have almost no corpus signal, so their tiers are judgement
calls anchored on the official topic lists.

## Taxonomy (group > subgroup > node) and outcome

- **SCS core course content**
  - 15-112: topics (LIVE) > **cmu_graphics API** -> `x9f-scs-cmu-graphics` (31 answers, gem onScreenActivate)
  - 15-122: C0 / contracts (LIVE prompt covers it; dropped)
  - 15-150: SML concepts (LIVE; dropped)
  - 15-151 / 21-127 topics: dropped (math, taken by the x9f-stem agent's 21-127 prompt)
  - 15-210: lectures (overlap 15-150/451; dropped) > **labs** -> `x9f-scs-210-labs` (26 lab names from 2014-2026 schedules, gem BabbleLab)
  - 15-213: labs (LIVE) > **lecture topics/concepts** -> `x9f-scs-213-concepts` (23, gem Async-signal-safety)
  - 15-251: **topics** -> `x9f-scs-251-topics` (revived from cut `academics.json` "Name a 15-251 topic", 31, gem Pancake flipping)
  - 15-451: **topics** -> `x9f-scs-451-topics` (22, gem Splay trees, which were invented by the course's long-time co-instructor Sleator)
- **SCS upper-level courses**
  - Systems: **15-410** (`x9f-scs-410-os`, 24, gem Book report), **15-418** (`x9f-scs-418-parallel`, 23, gem Transactional memory),
    **15-440** (`x9f-scs-440-distributed`, 23, gem Coda), **15-411** (`x9f-scs-411-compilers`, 25, gem Global value numbering),
    **15-445** (`x9f-scs-445-db`, 25, gem House DJ)
  - Graphics/vision: **15-462/362** (`x9f-scs-462-graphics`, 24, gem Quaternions), **16-385** (`x9f-scs-385-vision`, 22, gem Photometric stereo)
  - AI/ML: **15-281** (`x9f-scs-281-ai`, 21, gem Integer programming), **10-301/601** (`x9f-scs-10601-ml`, 24, gem Recommender systems),
    **11-785** (`x9f-scs-11785-dl`, 25, gem Hopfield networks)
  - Probability: **15-259** (`x9f-scs-259-probability`, 20, gem Heavy tails). This overlaps the x9f-stem prompt on probability distributions,
    but it plays differently: here the distributions are grouped into one answer and the chapters are the answers.
  - 17-214 design patterns: dropped (the course is now "Agentic Software Development", so the pattern list is dated)
  - 17-313: dropped (the schedule did not parse; only projects and recitations were readable)
  - 05-xxx HCI research methods: dropped (no official CMU page listing the methods could be fetched; too weakly sourced)
  - 15-312 / 15-317 / 15-259 course sites: 404 or login. 15-259 was built from its textbook instead.
- **Course catalogs (revived with audience)**
  - **15-xxx courses** -> `x9f-scs-15xxx-courses` (revived from cut x2-new-prompts, 40, gem 15-661)
  - **AI/ML courses** -> `x9f-scs-ai-ml-courses` (revived from cut x2-new-prompts, 34, gem 11-423 ConLanging)
- **CS degree structure**
  - **CS major requirements** -> `x9f-scs-cs-major-reqs` (27, gem 21-266 Vector Calculus for Computer Scientists)
  - **07-131 GPI tools** -> `x9f-scs-gpi-tools` (23, gem Detexify)
  - SCS majors/minors/concentrations: built (17 answers) and then **dropped as a near-duplicate** of the parallel
    `x9f-depts-scs-minors` ("Name a minor offered by the School of Computer Science"). Leads for that prompt: the
    concentration-only names Algorithms and Complexity, Computer Graphics, Computer Systems, Principles of Programming
    Languages, and Security and Privacy (catalog SCS concentrations page).
- **SCS departments and institutes** (RI, LTI, HCII, MLD, CSD, CBD, S3D): covered by the live department prompt and the
  live research-center prompt; no new prompt.
- **SCS traditions / Gates lore**: covered by the live "Name something inside the Gates Hillman Center" prompt; I found
  no other closed list of 16 or more items with sources.

## Judgement calls to review

- The three revived prompts (15-251 topics, 15-xxx courses, AI/ML courses) are copied verbatim from their cut versions
  (`revivedFrom` field), because Lane 2 reverses the subject-specific cut. Their old evidence and tiers are unchanged.
- In `x9f-scs-cs-major-reqs`, 15-112 is accepted as `single-source`: it is a placement prerequisite, not part of the
  360-unit core.
- In `x9f-scs-440-distributed`, Raft and Go are `unverified`. Recent offerings use them, but the Spring 2026 page
  (Satya's offering) does not name either.
- In `x9f-scs-445-db`, the gem "House DJ" rests on the Fall 2025 course homepage (DJ Cache, Roland SP-404MKII).
  "DJ Drop Tables" (an earlier DJ) could not be confirmed, so it is not an alias.
- In `x9f-scs-410-os`, "Pebbles" is the kernel name in the course's Kernel Specification handout. The handout title was
  seen only as a link on the projects page.
