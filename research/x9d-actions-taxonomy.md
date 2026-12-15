# x9d-actions: reasons and actions in CMU life

Wave d, angle "actions". Source: r/cmu posts and comments (2020-2026), the CMU Sidechat capture, and cmu.edu pages
(The HUB, Cohon Center, registrar course-changes and cross-registration pages, the student handbook's Fence tent rule,
Transportation Services). Counts in the db are regex pattern counts over the corpus (not every hit read by hand).
Output: research/db/x9d-actions.json (9 prompts).

## Tree

- Academics: dealing with courses
  - Talking to faculty
    - Reasons to email a professor -> **PROMPT** `email-professor` (21 answers, gem: asking for the syllabus for transfer credit / cross-registration)
    - Office hours -> lead only (x9d-scenes already has "office hours" scenes)
  - Deadlines
    - Excuses for late work -> **PROMPT** `late-excuse` (23, gem: the dorm fire alarm went off all night (Morewood))
    - Grace days and late days -> dropped: a policy, not a list (the live "academic calendar/registration/grading" prompt covers the terms)
  - Course load
    - Reasons to drop a class -> **PROMPT** `drop-class` (20, gem: avoiding a W, through a drop voucher)
    - Getting into a full class -> **PROMPT** `full-class` (20, gem: cross-registering for it at Pitt through PCHE)
    - Reasons to switch majors / common destination majors -> DROPPED: the answers are just majors (near-duplicate of live "Name a CMU major"), and the reasons are open-ended
- Offices and buildings: errands
  - The HUB (Enrollment Services) -> **PROMPT** `hub` (22, gem: reserving a room in 25Live, which is listed on the HUB's own menu)
  - Cohon University Center -> **PROMPT** `uc-reasons` (23, gem: borrowing a dolly or ping-pong paddles from the Info Desk).
    It is framed as errands or activities so that it is a different game from the live "room or space inside the Cohon University Center" prompt
  - Uses of the Andrew ID -> DROPPED: about 70% of the answers are logins (SIO, Canvas, Gradescope, Wi-Fi), which duplicates the live "website or system CMU students use" prompt and x9 "something you can do with your CMU ID card"
- Daily life
  - Queues -> **PROMPT** `line-up` (22, gem: the office-hours queue)
  - Overnight -> **PROMPT** `all-nighter` (20, gem: guarding and painting the Fence overnight; the student handbook allows tents for overnight Fence guarding)
  - Weather
    - Getting to class in the rain -> **PROMPT** `rain` (19, gem: the CMU Shuttle or Escort, now NightSafe Transit)
    - Snow -> already x9b "do when it snows"; complaints -> already x9 Pittsburgh weather complaints
  - Dorm fire alarms
    - Reasons the alarm goes off -> BUILT, THEN DROPPED: x9d-scenes, written in parallel, has "Name something you'd see, hear or blame at a 3 a.m. fire alarm", and about 11 of my 20 answers overlapped. Its strongest gem idea (Morewood false alarms) is now the gem of `late-excuse`
  - Meal swipes
    - Getting a meal swipe from a friend -> DROPPED: 0 corpus hits for guest swipes or swipe-ins. CMU's blocks are tied to the card, so the set is tiny
- Traditions
  - Things you carry to Carnival -> DROPPED: 0 corpus hits; thin and overlaps live "something you see at Spring Carnival"
  - Last day of classes -> DROPPED: 7 r/cmu hits, all about drop deadlines and vouchers. There is no real activity set, and Carnival or Senior Week is already covered by x9c-journey

## Rulings worth a second look

- `uc-reasons`: the closest to a live prompt (rooms in the UC). Room names are allowed only as aliases of the activity (Rangos -> see a speaker).
- `hub`: ID cards moved from the HUB to Computing Services in June 2026, so the answer is kept and labelled "before 2026".
- `late-excuse` and `drop-class` are lenient, semi-open sets. Common-sense answers with few corpus hits are marked single-source or unverified.
- The `rain` gem is a real service but only a mild surprise. It is the weakest gem of the nine.
- Prevalence counts are term-pattern counts. Some generic terms inflate them (GPA, bus, summer), so tiers were set by judgement, not by count.

## Leads for other prompts

- Morewood, Resnik and Fairfax fire-alarm lore -> x9d-scenes fire-alarm prompt
- Gates, Wean and Morewood elevators (line-up answer) -> x9b-splits "always breaking down"
- NightSafe Transit (the 2025 rename of the Escort) -> live "way CMU students get around Pittsburgh", as an alias of Escort
