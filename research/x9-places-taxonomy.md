# x9 places: taxonomy of CMU's physical campus (room / floor / feature level)

Sources mined: r/cmu posts+comments, CMU Sidechat, Instagram, The Tartan (other.jsonl), plus cmu.edu pages,
ScottyLabs CMU Maps public API (`api.cmumaps.com/buildings/<code>/floors`), CMU Mapping Club vending-machine map,
Computing Services printer/lab lists, the KGB wiki (physical details only), and a 2005 PSC page on the Mellon Institute building.
DB file: `research/db/x9-places.json` (category `x9-places`).

Legend: **[P]** became a new prompt, **[E]** expansion of a live prompt, **[D]** dropped (reason).

## 1. Building interiors (not already live: Hunt, Wean, Gates, CUC, Tepper Quad)
- Doherty Hall **[P] x9-places-doherty-inside**
  - Lecture rooms (2210, 2315, A302, 1212, 2302, 1209)
  - Labs (chemistry mega-labs, biology, art studios)
  - Lower levels A-E ("Doherty backrooms"), steam-tunnel lore
  - Heat ("Doherty sauna"), stairwells, getting lost, slanted floors
  - Connections (Wean bridges), lockers (gone), vending, printer DH 1270, ChemE lounge
  - Roof: green roof (gem)
- Baker / Porter Hall **[P] x9-places-baker-porter-inside**
  - Sloped 1,000-ft hallway (factory legend, "chairing"), Guastavino spiral stair (gem)
  - Auditoriums (Giant Eagle A51, Steinberg A53, Adamson Wing, PH 100, PH 126A)
  - Departments (Dietrich, Psych, Stats, English, History, Modern Languages, Philosophy, SDS, CEE, EPP)
  - Services (cluster BH 140C, printers, vending), lore (bust of Carnegie, old Campus Police office)
- College of Fine Arts **[P] x9-places-cfa-inside**
  - Performance (Kresge, Alumni Concert Hall), Great Hall (ceiling mural, inlaid St. Peter's floor plan, Hell Gate Bridge = gem)
  - Facade (niches, carved department names, 1912 cornerstone)
  - Working spaces (architecture studios, practice rooms, CFA 322 lab, CFA 214), A-level vending, Zebra Lounge, mezzanine floor
- Mellon Institute **[P] x9-places-mellon-institute-inside**
  - Architecture (62 columns, marble lobby, 4 interior courts, 3 underground floors, aluminum elevator doors = gem, test roof)
  - Rooms (library, auditorium, boardroom, MI 348/355), occupants (chem, bio, CNAST, PSC), security desk, Fluted Mushroom
  - Film (The Dark Knight Rises)
- Engineering quad: Hamerschlag, Roberts, Scott, Ansys **[P] x9-places-engineering-quad-inside**
  - TechSpark, Maker Courtyard, Ansys cluster
  - Hamerschlag (rotunda, smokestack, green roof, radio club, HH rooms, ECE lounge)
  - Scott (Rothberg's, nanofab cleanroom = gem, Ruge Atrium, Collaboratory, BME, Scott Institute, bathrooms), Roberts (Singleton Room)
- Wean Hall **[E] x9-places-wean-expansion** (Wean 7500, Wean 5 lobby, printer, Wean 5206 lab, Phlounge)
- Margaret Morrison **[D]** too few known interior items (rotunda/colonnade balcony, MM A14, design studios, entrances on four floors, KGB Kage); parts reused in hidden-spots and floor-quirks.
- Purnell Center **[D]** small and Drama-centric (Chosky, Rauh Studio, Miller ICA); single-group risk.
- Posner Hall / Hall of the Arts **[D]** too small (SASC, Mellon Auditorium, practice booths).
- Newell-Simon / Smith **[D]** too small and robotics-only; NSH appears in indoor-route and floor-quirks.
- Scaife (new), Hamburg, Warner, Cyert **[D]** too small; Warner's offices overlap the support-resource prompt.

## 2. Residence halls (features, not names)
- Shared spaces (lounges, kitchens, laundry, study rooms, game room, front desk) **[P] x9-places-dorm-inside**
- Bathrooms (communal vs suite), beds (twin XL), AC (or none), elevators (only E-Tower, Stever), fire alarms
- Named spaces (Mudge Reading Room = gem, Mudge piano, Donner fishbowl, Donner/Stever/Mudge basements, Morewood dance studio/makerspace)
- Towers (Morewood Gardens A-D, E-Tower) **[D]** these are dorm names (live residence-hall prompt)

## 3. Getting around
- Indoor connected route (buildings, bridges, steam tunnels) **[P] x9-places-indoor-route**
- Shortcuts between specific buildings **[D]** not a closed list
- Elevators students complain about (Wean, Gates, E-Tower) **[D]** too few, already answers on Wean/Gates prompts
- Staircases (Baker Guastavino, Gates Helix, NSH atrium, Tepper big stairs, Doherty stairwell) **[D]** ~10, mostly on other live lists

## 4. Floors and levels
- Lettered floors / entrance above 1 **[P] x9-places-floor-quirks** (from CMU Maps floor lists; Scott Hall starts at 3 = gem)
- Named floors ("Wean 9", "Gates 5", "Hunt 4") **[D]** digit answers one typo apart; partly covered by Wean/Gates/Hunt prompts
- Wean 9 (doesn't officially exist) moved to hidden spots

## 5. Hidden, secret, off-limits
- **[P] x9-places-hidden-spots**: steam tunnels, Wean 9, roofs (Hamerschlag, Wean, Tepper, Morewood), Doherty sub-basements,
  Hunt Institute, Mellon Institute library, Mindfulness Room, Peace Garden, The Fridge, Maggie Mo balcony, radio shack,
  KGB Kage, Number Garden, pi floor, Kohman Observatory (gem, old Scaife roof)
- Architect's Leap **[D] as an answer**: tied to a student death

## 6. Student uses of space
- Nap spots **[P] x9-places-nap-spots** (r/cmu nap threads 10fdoaf, 1h6uf29, 1whaz5t)
- Places to cry **[D]** fuzzy and sensitive; overlaps nap/study lists
- Study spots **[D]** live prompt
- Lounges (department, college, grad, residence) **[P] x9-places-lounges** (Phlounge = gem, Zebra Lounge = tryhard trap)
- Bathrooms students rank (Scott Hall back, Doherty single-stall, Posner) **[D]** too few, fuzzy; Scott/Doherty ones kept inside their building prompts
- Views **[D]** corpus has almost nothing CMU-specific

## 7. Amenities and infrastructure
- Public printers **[P] x9-places-printers** (official Computing Services list; Mellon Institute = gem)
- Computer labs (Baker 140C, CFA 322, Cyert 100B, Wean 5206, Morewood, ROF, West Wing) **[D]** 7 buildings; folded into printers and building prompts
- Vending machines (Wean 2 burger machine, wellness machines, CFA A-level, Tepper condoms, Baker cheap) **[D]** not CMU-specific enough as "name something sold"; locations used as answers elsewhere
- Microwaves **[D]** unverifiable locations; already answers on CUC/Gates/Wean prompts
- Green roofs (Hamerschlag, Doherty, Gates, Scott, Forbes Beeler) **[D]** ~6; used as answers/gem inside building prompts
- Pianos **[D]** ~6 locations

## Notes
- Room-number answers (DH A302/DH 2302, BH A51/A53, 136A/126A) differ by one character; judge never forgives typos on answers with digits, and the live lecture-hall prompt already pairs them, so they were kept.
- Indoor-route and hidden-spots prompts never give access instructions; steam tunnels and roofs are listed as off limits.
