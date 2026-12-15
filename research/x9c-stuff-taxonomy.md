# x9c "stuff": material culture and habits of CMU students

Round 3 angle. File: `research/db/x9c-stuff.json` (8 new prompts, 0 expansions).
Corpus counts come from Sidechat (17.6k), r/cmu posts and comments, and captured Instagram posts, using pattern greps.
Generic words (Coffee, Laptop) overcount, so tiers are set by judgement and the counts are only a check.
Web search ran out partway through: the gems lean on official cmu.edu pages or r/cmu threads.

## Taxonomy (group > subgroup > sub-subgroup)

- **Carry** (what goes with you)
  - Backpack contents -> **PROMPT** "Name something you'd find in a CMU student's backpack" (41, gem Duo hardware token / YubiKey)
  - Bags themselves (backpack brands, totes, belt bags, IKEA bags for laundry) -> DROPPED: no CMU twist, corpus near zero
  - Water bottles (Hydro Flask, Owala, Stanley, Nalgene, Yeti) -> folded in as aliases of "Water bottle" in the backpack prompt.
    A standalone brand prompt was DROPPED: no CMU twist. Scotty SIPS is a discount program, not a brand. Corpus: Owala 3, Nalgene 1.
  - Umbrellas and rain gear -> DROPPED: x9-city winter prompt already has Umbrella and Rain jacket (kept "Umbrella" only as a backpack item)
  - Phone case / ID wallet sticker -> lead only (r/cmu: CMU wallet sticker from the bookstore)
- **Tech**
  - Laptops -> **PROMPT** "Name a laptop brand or model CMU students bring to class" (24, gem Dell Pro Precision, from the SCS Computing Facilities 2026 recommendation)
  - Desk gear and peripherals -> **PROMPT** "Name a gadget or piece of gear on a CMU student's desk (besides the laptop)" (32, gem FPGA board, 18-240/18-341)
  - Phone apps -> DROPPED: covered by the live websites/systems prompt (~300 aliases), x9-life social apps, x9b free software, x9b course apps and x9-food delivery apps
  - Editors/IDEs (VS Code, Vim, Emacs, Pyzo) -> DROPPED: overlaps the live 15-112 and 15-122 tool prompts, and too CS-only
  - Laptop stickers (ScottyLabs, TartanHacks, Scotty, hackathon, GitHub) -> DROPPED: not a closed set, and the corpus has almost nothing (the "sticker" hits are about admit packages and sticker price)
- **Fuel**
  - Caffeine -> **PROMPT** "Name a coffee, tea or energy drink CMU students run on" (30, gem Yerba mate).
    CMU twist: Celsius at Entropy+ (Sidechat), La Prima cold brew on a block (r/cmu)
  - Snacks and instant food (ramen, Buldak, Takis) -> DROPPED: thin corpus, weak twist, and Entropy+ items overlap the live "order at a dining spot" prompt
- **Habits**
  - Procrastination -> **PROMPT** "Name something CMU students do to procrastinate" (33, gem Browse r/cmu: the subreddit labels online users "Tartans procrastinating")
  - Study techniques -> **PROMPT** "Name a study technique or habit CMU students swear by" (30, gem Supplemental Instruction)
  - Note-taking / homework tools -> **PROMPT** "Name an app, device or supply CMU students take notes or write homework with" (31, gem Fountain pen)
  - All-nighter rituals -> merged into study and caffeine; finals-week items are already a live prompt
- **Room**
  - Dorm decor -> **PROMPT** "Name something CMU students use to decorate their dorm room" (34, gem Battery-powered candles: the only candles CMU Housing allows)
  - Laundry (detergent, Tide pods, carrying baskets, KioSoft) -> DROPPED: small and not closed. KioSoft is already on the websites prompt
- **Wear**
  - Clothing / shoe brands (Arc'teryx, Canada Goose, Patagonia, Lululemon, Uniqlo) -> DROPPED.
    Corpus is near zero: Arc'teryx 0, Patagonia 1, Canada Goose 1, Uniqlo 4, Lululemon 8. The coats are already on x9-city "survive a Pittsburgh winter".
    Without a CMU twist this is a generic college prompt.
  - Company swag clothing (Jane Street, HRT shirts) -> DROPPED: overlaps the x9-life swag prompt and the live recruiting-company prompt
  - Career-fair (TOC/BOC) attire -> DROPPED: corpus has 1 thread
  - CMU merch items -> DROPPED: x9b-media University Store prompt
- **Admit package** (flag, stickers, tartan fabric swatch, letter, viewbook, Scotty plush, magnet) -> lead only: about 12 items and overlaps x9-lore applying terms

## Leads for other prompts
- "Name something CMU students get for free": Scotty SIPS reusable-cup discount ($0.25 off at La Prima, De Fer, Entropy+), cmu.edu/dining 2024-03
- "Name something that gets stolen": caffeine-pill and Celsius deliveries (Sidechat)
- "Name something people lose on CMU's campus": Apple Pencil (r/cmu: several found in Heinz/Tepper/CUC), a Yeti covered in stickers (Sidechat)

## Unsure / for the reviewer
- Laptop, desk gear, notes and caffeine are generic college topics. The CMU twist is in some answers and gems (SCS-recommended Dell, FPGA board, La Prima cold brew, Celsius at Entropy+, LaTeX homework, Overleaf).
  Cut them if they feel too generic.
- Some gems rest on r/cmu, not official sources: Yerba mate (1 thread), Fountain pen (1 thread plus replies), FPGA board (2 comments).
  The r/cmu gem rests on 2 moderator comments.
  The official ones are Duo token, Dell Pro Precision, Supplemental Instruction and Battery-powered candles.
- For procrastination, counts measure how often something is mentioned at all, not mentioned as procrastination.
- Prevalence social = Sidechat + Instagram. studentPress = the Tartan/YouTube "other" file.
