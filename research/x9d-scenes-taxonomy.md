# x9d-scenes: "what you'd see/hear/find at a CMU scene"

Wave d, angle "scenes". One prompt per scene that any undergrad has been in, and only where the scene is a new game
next to live and x9* prompts. Corpus counts in the db are **scene co-occurrence counts**: r/cmu posts/comments,
Sidechat posts and Instagram captions where the answer term appears within ~160 characters of a scene term
(career fair/TOC, hackathon, recitation, office hours/OH, GBM, fire alarm/drill, exam/midterm/cheat sheet).
They are a rough proxy and are noisy for generic words.

## Scenes checked

| Scene | Result | Why |
|---|---|---|
| TOC / STEM Career Fair | **Prompt** `x9d-scenes-career-fair` | New scene game. Company names are left to the live "company that recruits" prompt. Swag items are folded into one answer because x9-life has a swag prompt. |
| TartanHacks / HackCMU | **Prompt** `x9d-scenes-hackathon` | New. Hackathon names stay with the x9 contest prompt. |
| Recitation | **Prompt** `x9d-scenes-recitation` | New. Only "TA" overlaps the x9 teaching-staff prompt. |
| Office hours | **Prompt** `x9d-scenes-office-hours` | New. OH Queue overlaps one answer in the x9 course-website prompt. |
| Club GBM | **Prompt** `x9d-scenes-gbm` | New. The x9-life prompt covers how clubs *recruit*; this one covers what happens *at* the meeting. |
| CMU fire drill / 3 a.m. alarm | **Prompt** `x9d-scenes-fire-alarm` | New. Sidechat is full of it: Morewood, Fairfax and Resnik alarms, frat parties ending, finals-week alarms. |
| (extra) Exam room | **Prompt** `x9d-scenes-exam-room` | A scene every undergrad has been in. The live finals prompt is about studying and dread, so only "cheat sheet" overlaps. |
| Activities Fair | Dropped (dup) | Overlaps heavily with x9-life "way CMU clubs advertise or recruit" (Activities Fair, tabling, free food, swag) and the live "see on the Cut or the Mall" prompt. |
| Booth on the Midway | Dropped (dup) | Live "Booth term, role, category or award", "Booth theme" and "see at Spring Carnival". |
| Buggy Raceday | Dropped (dup) | Live "Buggy term, role or course feature" and "see at Spring Carnival". |
| Lunar Gala | Dropped | x9 "big annual student-run show" covers the event; the inside of the show (runway, lines, designers) is a small set that skews to one group. Thin corpus (about 15 mentions). |
| Kiltie Band appearance | Dropped (dup/small) | x9-heritage "part of the bagpipes or Highland dress"; what the band plays is single-group. |
| Move-in day | Dropped (dup) | x9c-journey move-in prompt. |
| Family Weekend | Dropped (dup) | x9c-journey Family/Homecoming Weekend prompt. |
| CMU basketball/football game | Dropped | The owner cut Tartan athletics prompts. Thin corpus (about 12 mentions). Homecoming is covered by x9c-journey. |
| Commencement | Skipped | x9-heritage already has it. |
| UC at lunch rush | Dropped (dup) | Live "room inside the UC", "dining spot" and "order at a dining spot". |
| Hunt at 2 a.m. in finals | Dropped (dup) | Live "inside Hunt", live finals prompt, x9b "complain about at Hunt". |
| Fence on a painting night | Dropped (dup) | x9-heritage "rule, fact or lore about the Fence" (guarding, midnight-to-sunrise, hand brushes). |
| Carnival concert | Dropped (dup) | Live "musician who played a Carnival concert" and "see at Spring Carnival". |
| First snow on the Cut | Dropped (dup) | x9b-sidechat "do when it snows" and x9 seasonal sights. |
| AB event | Dropped | Live student-government/AB committee prompt. What you get at an AB event overlaps the swag and free-stuff prompts. |
| Dorm floor meeting | Dropped | No corpus signal (0 mentions). The content overlaps x9-life dorm rules, the roommate agreement and the housing-terms prompts. |
| Tepper Quad event | Dropped (dup) | Live "inside the Tepper Quad". |

## Sub-structure found (by prompt)

- **Career fair**: people (recruiters, alumni, CPDC staff), things you bring (resumes, padfolio, CMU ID, suit, Career Closet), the place (UC/Wiegand/Rangos, booths, map, lines), the interaction (elevator pitch, "apply online", QR codes, visa question, warm-up booth), after (interviews, follow-up email), formats (virtual fair, class-year sessions), history (gem: SDS protests against defense recruiters at the TOC, from The Tartan).
- **Hackathon**: fuel (free food, pizza, energy drinks, midnight snacks), people (teams, mentors, judges, sponsors, recruiters, ScottyLabs, ACM), artifacts (laptops, GitHub, Devpost, hardware), schedule (check-in, opening ceremony, workshops, countdown, demos, prizes), sleep (all-nighter, floor), trends (AI apps), gem: the theme (Disruption 2023, Kaleidoscope 2027).
- **Recitation**: staff (TA), materials (worksheet, problems, solutions), activities (quiz, homework review, exam review, group work, board, live coding, proofs, lab), logistics (attendance, participation, lettered sections, Friday or night slots, switching sections, bootcamps), gem: recorded recitation videos.
- **Office hours**: queue (OH Queue, hour-long wait, closed queue, solo-student priority, time limit), crowd timing (deadline rush, day-before-exam), help type (debugging, homework, concepts, regrades, extensions), where/how (Gates 5, Zoom, whiteboard, laptops, floor-sitting), social (friends in the queue), gem: empty professor office hours.
- **GBM**: food (free food, pizza, boba, cooking), format (slides, announcements, attendance, board intros, elections, Robert's Rules, mandatory GBMs), content (speakers, alumni panels, sponsor visits, workshops, pitch competitions, crafts, games, rehearsals), membership (committees, dues, merch, GroupMe/Discord), place (UC Danforth, Tepper 2700), gem: mentor-mentee or fam reveal.
- **Fire alarm**: causes (burnt food, pulled alarm, vaping, smoking, candles, incense, steam, hairspray, fog machine, false alarm, scheduled drill), people (pajamas, towels, blankets, RAs, police, firefighters), sensory (strobes, cold, stairs), timing (finals week), repeat-offender halls (Morewood, Fairfax, Resnik), aftermath (Sidechat "who did it"), gem: a frat party ended by the alarm.
- **Exam room**: tools (cheat sheet, pencils, calculator, eraser, scratch paper, water bottle), staff and rules (proctors, seating chart, bags at the wall, ID check, Andrew ID on every page, bathroom one at a time, integrity statement, "pencils down"), format (answer boxes, stapled packet, evening exam, big lecture hall, extra-time room, corrections on the board), mood (crying, silence, coughing, leaving early), gem: the cheat-sheet word limit.

## Leads for other prompts

- Halls known for repeat fire alarms (Morewood Gardens, Fairfax, Resnik, E-Tower, Mudge) fit "Name something CMU students complain about in their dorm" (x9b-splits).
- "Recitation" and "OH" both belong in the slang prompt ("reci", "OH") if they are not there already.
- The STEM Career Fair (the TOC's successor) and the "STEAM Job and Internship Career Fair" fit as aliases in the x9-careers recruiting-event prompt.

## Unsure

- The office-hours gem ("empty professor office hours") rests on one r/cmu comment from a 15-213 TA, backed by advice threads telling students to go to professor OH. It is marked single-source.
- Many scene details are common experience with no written source (pajamas at the alarm, name tags at the fair, erasers in the exam). Under the lenient rule they are kept and marked unverified.
- Hackathon is CS-leaning, but any undergrad would name free food, all-nighters and prizes.
