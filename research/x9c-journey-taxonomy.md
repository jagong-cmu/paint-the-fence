# x9c "journey" angle: CMU as a four-year journey

Agent round 3, 2026-12-14. File: `research/db/x9c-journey.json` (7 prompts, 0 expansions).
Method: lay out the undergraduate timeline, check each stage against the live, x9, x9b and x9c prompts,
then build prompts only for stages that have a closed, sourced list and are not already covered.
WebSearch ran out partway through (session search cap), so later stages relied on WebFetch of
official pages I already knew about plus the local corpus.

Legend: **PROMPT** = built; LEAD = answers belong to another prompt; DROP = reason given.

## 1. Before arrival
- Applying / decisions: ED, RD, waitlist... DROP (dup: x9-lore "term from applying to CMU").
- Admitted-student events (Turn Tartan Visit Days, Sleeping Bag Weekend, Celebration of Admission, webinars,
  virtual dorm tours). DROP: about 10 items on the official visit-opportunities page, and
  Sleeping Bag Weekend / Tartan Admit Day are already answers on the live tradition, x9-lore and orientation lists.
- Campus tour (22 stops on the official self-guided route; tours show only a Stever room). DROP: near-dup of
  "Name a building on CMU's campus". LEAD: "Stever room shown on tours" for the tradition/housing prompts.
- Pre-arrival forms (ID photo, meal plan form, Safer Scotties...). DROP (dup: orientation expansion in x9b-reddit).
- Packing list. DROP (dup: x9-life).

## 2. Arrival
- **PROMPT: move-in day** (27 answers; gem: lower-sensory move-in timeslot). Sources: Housing first-year
  move-in page, 2019 CMU News, 2025 admission-blog advice, r/cmu move-in threads.
- Stores for dorm and apartment supplies (Target, IKEA, Amazon, Costco, Construction Junction...). DROP: thin corpus
  evidence and close to the x9-food grocery prompt. LEAD if someone wants a shopping prompt.
- Orientation / O-Week. DROP (live prompt plus a cut prompt).
- First-year seminars / courses everyone takes (76-101, 99-101, 39-101, 07-128). DROP: course-list prompts are
  paused, and x9-academics already has gen eds and 99-101.

## 3. Each semester
- Registration day: errors and blocks (Reservations not met, No space in major, holds, time conflict,
  waitlist, overload). DROP: more than half already sit on the live academic-calendar prompt.
  LEAD: "Corequisite", "Instructor permission", "Section full" as extra answers there.
- Midterms / mid-semester grades. DROP (live calendar prompt, x9b fall prompt).
- Finals. DROP (live finals prompt).
- Family Weekend + Homecoming: **PROMPT** (28 answers; gem: Spring Carnival theme reveal at Scotty Saturday).
  Sources: Family Weekend pages 2019, 2021 and 2026, Scotty Saturday 2026, Homecoming 2025 and 2026 highlights.
- Breaks: fall, Thanksgiving, winter and spring break.
  - Days with no classes. DROP (dup: live academic-calendar prompt already lists them).
  - What students do over break. DROP (fuzzy, not closed; Sidechat mostly just complains).
  - Getting home: **PROMPT: nonstop cities from PIT (2026)** (58 answers; gem: DuBois, PA). Tagged `pgh: true`.
    The owner's update (no Pittsburgh-specific prompts, but very general things every CMU student meets, such as the airport, are fine)
    keeps it in. LEAD: 28X Airport Flyer, Uber/Lyft to PIT, Megabus/Amtrak/FlixBus for the live "get home" prompt.
  - Spring break destinations. DROP (not closed).
- Spring Carnival week. DROP (live Carnival, booth, buggy, theme and concert prompts).
- Move-out: **PROMPT** (26 answers; gem: defrosting the MicroFridge). Source: Housing move-out page plus r/cmu.

## 4. Middle years
- Room selection / moving off campus. DROP (live housing-term and off-campus prompts, plus x9b-reddit sublet ads).
- Study abroad / Washington Semester / CMU-Q. DROP (x9-academics exchange prompt).
- Leave of absence, medical leave, transferring, gap semester. DROP: the policy words (Leave of Absence, academic suspension,
  co-op, internal transfer) are already on the live calendar prompt and x9-lore, and the rest isn't a closed list.
- Internship recruiting. DROP (x9-careers).

## 5. Senior year
- **PROMPT: "before you graduate" bucket list** (29 answers; gem: Visit the Mindfulness Room). Backbone: the
  25-item student-brainstormed CMU Bucket List (cmu.edu/parents, 2019). Four extras (Flagstaff sledding,
  guarding the Fence, Midway rides, Mobot) are marked unverified.
- **PROMPT: senior year / before you graduate** (27 answers; gem: Class tile installation in Baker Hall).
  Sources: the SIT senior page (Senior Week 2026, portraits, toast, picnic, Wean roof skyline tours) and the
  Registrar's graduation steps.
- Graduation photo spots (Fence, Scotty statue, red CMU letters...). DROP: no sources found (corpus has
  photographer requests but no places). Red letters and Scotty statue are in the senior prompt instead.
- Capstones and theses by college. DROP (single-group).
- Commencement sights and sounds. DROP (dup: x9-heritage). Affinity graduations (Lavender etc.): DROP, unsourced this round.

## 6. Alumni
- **PROMPT: what alumni get, keep or get invited to** (27 answers; gem: pet insurance via the Alumni
  Insurance Program). Sources: Alumni Association resources page, Libraries alumni roundup, Handshake for alumni,
  Registrar steps.
- Regional alumni network cities. DROP (near-dup: x9-careers "city CMU grads move to").
- Reunion and Homecoming events. Reunion runs with Carnival (DROP); Homecoming went into the Family Weekend prompt.
- Hotels where visiting families and alumni stay (29 hotels, 14 with a CMU rate, on cmu.edu/family travel-and-hotels).
  DROP: Pittsburgh-specific and thin corpus evidence. Kept as a LEAD only.

## Open questions for the reviewer
- The senior-prompt gem (class tile in Baker Hall) rests on one official page (Senior Week 2026). It's real but has a single source.
- The bucket-list backbone is from 2019, so the prompt says "a" bucket list rather than "CMU's".
- Alumni magazine title (CMU Magazine vs. Carnegie Mellon Today) not confirmed: marked unverified.
- PIT routes change every season, so the prompt is dated 2026. Seasonal routes are included.
