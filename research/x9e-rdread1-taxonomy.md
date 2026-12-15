# x9e-rdread1: close read of r/cmu, oldest posts to 2023-10-25

Angle: read r/cmu post titles and selftext in order, from the oldest post to 2023-10-25. That is 8,979 posts once pure admissions "chances" posts and spam are removed. Where a thread listed things, I also read its comments. I noted every recurring topic, then worked back to prompts. Another agent reads the later half.

Saturation: about 811 prompts already exist across the live game and research/db/x9*.json. Most of the recurring threads in this half of the corpus are already covered: courses, dorms, dining, complaints, free stuff, apps, protests, Fence lore, hidden spots, the COVID years, and the 2023-2026 year prompts. So this file holds 5 strong prompts rather than 20-30 thin ones.

## Tree (group > subgroup > sub-subgroup) and what became of each node

- **Time / campus news by year**
  - 2019 and earlier (Hong Kong Fence, map controversy lead-in, pre-COVID news): too sparse in this corpus for a year prompt. **Dropped.**
  - 2020 (going remote, Carnival cancelled, Grenell, the BLM Fence, layoffs, the ICE rule, Keller's conjecture): **Prompt: "Name something that happened at CMU in 2020"**
  - 2021 (return to in-person, vaccine requirement, Scaife demolished, RK Mellon $150M, Hoskinson Center, food trucks closed): **Prompt: "...in 2021"**
  - 2022 (Ukraine Fence, Carnival back, Uju Anya tweet, floods in Donner and Mudge, CMU Australia, r/place): **Prompt: "...in 2022"**
  - 2023-2026: these already exist (x9c-archive, x9b-eras). Not touched.
- **The Fence**
  - Rules and lore (guarding, brushes, history): this is the live-ish x9-heritage lore prompt. Not touched.
  - What it was painted for (causes, people, world events, personal messages): **Prompt: "Name a cause, event or person the Fence has been painted for"**. Its answers overlap with the lore prompt on a few items (Nixon, Lennon, Pausch, 9/11, BLM). The angle is different (what the paint said, not rules and history), but a reviewer may want to merge the two.
- **Student sentiment**
  - Complaints: these are live. Not touched.
  - Praise ("favorite thing about CMU", "reasons I'm glad I came", "cool things CMU does"): **Prompt: "Name something CMU students say they love about CMU"**. This is the mirror of the complaints prompt. Most answers rest on counts of the word appearing alongside love/best/favorite, because the comments on the favorites threads are only partly captured in comments.jsonl.
  - Roasts and stereotypes: these exist on Sidechat in x9b-sidechat. **Dropped** as a duplicate.
- **Academics**
  - Foreign languages taught: only the 9 Modern Languages languages, plus ASL (StuCo) and ConLanging (11-423). That is under 16 without counting Pitt cross-registration. **Dropped.**
  - Placement exams: under 16. **Dropped.**
  - First-year writing topics: not closed. **Dropped.**
- **Services and logistics**
  - DineX off-campus merchants: the list would need checking on the web, and it changes every year. **Dropped** (lead).
  - Bus stops and routes: weak, and close to the Pittsburgh rule. **Dropped.**
  - Music practice spaces: too small a list. **Dropped.**
  - "Where can I find X on campus" (microwaves, printers, showers): not closed. **Dropped.**
  - Property managers and apartments: a duplicate of the live off-campus housing prompt. **Dropped.**
  - Phone carriers and barbers: not about CMU. **Dropped** under the OWNER RULE.
- **Lore and stunts**
  - Famous stunts (Naked Pope 2007, Lobster Boy 2002, the Fence hacksaw incident, the Pirates game prank): these overlap the existing famous-moments prompt. **Lead** for expanding it.
  - SoArch Tattler: tied to a single group. **Dropped.**
  - Controversies: overlap the protests and privacy prompts. **Dropped.**

## Notes per prompt

- **2020** (24 answers). The gem is Keller's conjecture, settled in 2020 by a CMU-built computer search. The Zoom Memes for Quaranteens origin rests on one Tartan article, so it is marked single-source.
- **2021** (22 answers). The gem is the Hoskinson Center ($20M from Cardano's founder). The Kiron Skinner and Aetna-to-Highmark answers rest on reddit mentions only.
- **2022** (18 answers). The gem is the CMU student in the first Jeopardy! National College Championship. The student is not named. The mask-mandate answer is marked unverified because the exact date it was lifted is not in the corpus.
- **Fence painted for** (23 answers). The gem is Nixon's resignation (1974), from the Student Government Fence history. Iran's Woman, Life, Freedom protests is marked unverified.
- **Love about CMU** (33 answers). The gem is Capture the Flag with Stuff (KGB). This prompt is more open-ended than the others: a reviewer may want to cut it to the 20 strongest answers.

## Leads for other prompts

- Famous stunts and pranks (Naked Pope 2007, Lobster Boy 2002, the Fence hacksaw incident): add to the famous-moments prompt.
- MLK's 1958 speech on campus, Tech Beer, and the 1938 Sugar Bowl (Carnegie Tech vs TCU): history and heritage expansions.
- DineX off-campus merchants: a possible prompt if a current merchant list can be found.
- The last ~260 titles before the cutoff (mid-2023 to Oct 2023) were skimmed only lightly. Most of that window falls under the existing 2023 prompt.
