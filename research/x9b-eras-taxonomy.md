# x9b-eras: CMU by time and change (taxonomy and notes)

Angle: prompts organised by time at CMU. Mined r/cmu (posts 2020-26, comments 2023-26), Sidechat (Aug 2025 to Dec 2026),
The Tartan (2007-2023 sample, plus the-tartan.org links from 2025-26), CMU Instagram; checked with cmu.edu and news.
Output: `research/db/x9b-eras.json` (8 prompts, all `proposed`).

Legend: **[P]** became a prompt, **[L]** a lead for another prompt, **[D]** dropped (reason).

## 1. Eras (by period)
- 1.1 COVID years (2020-22) **[D, duplicate]**. x9b-media ("CMU's COVID years") and x9b-reddit ("COVID-19 years") already built it.
  My research is in the scratch spec. Answers they lack, as **[L]**:
  - **Zoom Memes for Self Quaranteens** (gem candidate): CMU students started the 500k-member Facebook group (Tartan, 2020-06-04).
  - Spring Carnival 2020 cancelled (Mar. 13, 2020).
  - Arrival testing, and the testing tent along the Purnell walkway.
  - Remote teaching after Thanksgiving 2020.
  - The virtual FAIR (Tartan 2020-09).
  - Recorded or asynchronous lectures.
  - Student Pandemic Safety Ambassadors (SPSAs).
  - The July 2020 ICE rule on online classes (later rescinded).
  - Meal plan refunds.
  - Gap semesters.
  - COVIDcast.
- 1.2 Calendar years, dated so they age well
  - 2025 **[P]** "Name something that happened at CMU in 2025": 23 answers; the gem is CMU125.
  - 2026 **[P]** "Name something that happened at CMU in 2026": 25 answers; the gem is the Robotics Innovation Center opening.
  - 2024 **[D, for now]**: enough answers exist, but too few are verified. The candidates are:
    - Highmark Center opened.
    - The Apr. 8 eclipse, with free glasses at the Fence.
    - The CMU Pathway announcement.
    - Kamala Harris spoke on campus (Sept. 25).
    - MAGA painted on the Fence (Nov.).
    - Jared Cohon died (Mar. 16).
    - Ruel played the Carnival concert.
    - Reeta Roy was the Commencement speaker.
    - The Iris lunar rover launched on Peregrine (gem candidate).
    - U.S. News ranked CMU #21.
    - The 30th Mobot race.
  - 2023 **[D]**: too thin in the corpus. Candidates: the boil-water advisory, The Underground closing, the RKM Hall design unveiled.
  - 2020 **[D]**: near-duplicate of the COVID prompts.
- 1.3 Decades: CMU in the 2010s, from The Tartan **[D]**. Today's students would not know it, and it overlaps the x9-heritage "famous moment" prompt.

## 2. Change
- 2.1 Gone **[P]** "Name something at CMU that closed, ended or went away in the last ten years (not a building)". 25 answers; the gem is CMU Australia.
  - Dining spots: El Gallo, Tepper Taqueria, Crisp & Crust, Ciao Bella, Mr. Bulgogi, The Underground, Tazza D'Oro, Maggie Murph, Redhawk, Dante's.
    Checked against the live dining prompt: this list holds only places that closed since 2016.
  - Services and platforms: Blackboard, Academic Audit, The Bridge, the Aetna student plan, Tartan Testing.
  - Policies and the calendar: test-optional admissions, the 15-week semester, spring break 2021.
  - Campus features: the Mall trees, the old tartan ID card, the Gates Prima comfy chairs.
  - Organizations and culture: the Phi Delt chapter, Wine Wednesday, Cèilidh Weekend.
  - Campuses: CMU Australia (Adelaide).
  - Rejected:
    - Orient Express and the Craig St Starbucks: off campus.
    - Old Scaife: a building.
    - Au Bon Pain: still open.
    - Zebra Lounge: reopened.
- 2.2 New since 2020 **[P]** "Name something new at CMU since 2020 (a building, program, service or policy)". 23 answers; the gem is CS Learn.
  - Buildings: Highmark Center, Fifth & Clyde, Forbes Beeler, TCS Hall, new Scaife, the Robotics Innovation Center, RKM Hall (under construction).
  - Programs and names: CMU Pathway, the Griffin School of Computer Science, CMU Miami.
  - Platforms: Stellic, TartanConnect, CS Learn.
  - Services and policies: Night Safe Shuttle, the new ID card, Democracy Day, the 14-week semester, the Highmark student insurance plan, the staff 4:1 work policy.
  - Dining: Stack'd.
- 2.3 Renamed recently **[L]** to the live "former name" prompt (expansion candidates):
  - School of Computer Science became the Kenneth C. Griffin School of Computer Science (2026). This makes "School of Computer Science" itself a former name.
  - The Underground became Stack'd.
  - ISR became S3D. ISR is already on the live list.
- 2.4 Construction in the 2020s: folded into 2.2.

## 3. The academic year (by season)
- 3.1 Fall semester **[P]** "Name something that happens at CMU in the fall semester". 28 answers; the gem is Mini Carnival (@cmucarnival: "hosted ... each fall").
- 3.2 Spring semester **[P]** "Name something that happens at CMU in the spring semester". 26 answers; the gem is Meeting of the Minds.
- 3.3 Summer **[P]** "Name something CMU students do over the summer". 22 answers; the gem is Anthrocon.
- 3.4 Winter break / winter session **[D]**: too thin. Activities split between going home and internships.
- 3.5 First week of classes **[D]**: near-duplicate of the live "orientation or a first-year's first weeks" prompt.
- 3.6 Breaks and days off **[D]**: duplicate of the live academic-calendar prompt, which already has Democracy Day, MLK Day and Fall Break.
- 3.7 Seasonal sights **[P]** "Name a seasonal sight on CMU's campus (something that tells you the time of year)". 25 answers; the gem is the cherry blossoms by the tennis courts (2 independent r/cmu sources).
  It overlaps x9b-sidechat "things CMU students do when it snows" on sledding, snowmen and snowball fights, but it covers all seasons.

## Unsure / for review
- Year prompts are lenient: several answers are single-source (Sidechat or one r/cmu post). Specifically:
  - Phi Delt shutting down.
  - Rebecca Black at Carnival 2026: nothing on the web confirms it.
  - The Hegseth partnership cuts.
  - The extended winter break.
  - The ANSYS Hall flood.
- Sidechat `postedAt` dates look approximate. I dated events by r/cmu and official sources where I could.
- The Underground's closing (2023) is from r/cmu only. Fifth & Clyde (fall 2021) and Forbes Beeler (early 2020s) are dated from housing pages.
- The "gone" prompt leans on dining, by design (per the brief). Cut dining if it feels too close to the live dining prompt.
