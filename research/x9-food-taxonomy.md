# x9 food taxonomy (everything CMU students eat and drink)

Sources mined: r/cmu posts and comments, CMU Sidechat, CMU org Instagram captions, The Tartan archive, plus the web
(Pitt News, TABLE, PennsylvAsia, TribLive, VisitPittsburgh, Discover the Burgh, and a cuisine-sorted restaurant guide
hosted on cs.cmu.edu). Off-campus food comes up far less in the corpus than on-campus dining, meal blocks and Grubhub,
so most off-campus lists lean on web sources, with corpus counts as the rarity signal.

Legend: **[P]** new prompt in `research/db/x9-food.json` · **[L]** already live (no change) · **[x]** dropped, with reason.

## 1. On-campus food
- CMU dining spots **[L]** "Name a CMU dining spot"
  - By building (UC, Tepper, Hunt, Resnik...) **[x]** a reshuffle of the live dining-spot and UC-room prompts
  - Late-night campus options → folded into **[P] late-night**
- Menu items **[L]** "Name something you can order at a CMU dining spot"
  - Expansion considered **[x]**: corpus item counts were too noisy (e.g. "omelet" matched "homeless") to add reliable upper-tier items
- Cuisines served on campus **[P] campus-cuisine**: "Name a cuisine you can eat on CMU's campus (dining spots or food trucks)"
- Dining plans, blocks, FLEX, DineXtra **[L]**
- Food trucks **[L]**
- Scotty's Market and Entropy+ items **[x]** stock changes every semester and is thinly sourced
- Vending (the Wean machines) → an answer in **[P] late-night**

## 2. Drinks
- Boba / bubble tea **[P] boba**: "Name a boba or bubble tea shop near CMU (past or present)"
  - Drinks and toppings **[x]** generic, not CMU-specific
- Coffee and study cafés
  - On-campus cafés **[L]** (dining spot)
  - Off-campus **[P] coffee**: "Name an off-campus coffee shop or café CMU students go to"
  - Tea houses (Dobra, Te Cafe) → folded into coffee
- Energy drinks (Celsius jokes on Sidechat) **[x]** generic brand list, not a CMU game
- Beer and breweries **[L]** (Pittsburgh beer)

## 3. Groceries
- Supermarkets (Giant Eagle, Market District, Trader Joe's, Whole Foods, Aldi, Target, Costco) **[P] grocery**
- Asian and international markets (Many More, Seoul Mart, Lotus, Panda, Kohli's, Patel Brothers) → folded into **grocery** (about 12 on their own: too small)
- On campus (Scotty's Market, CMU Pantry) → in **grocery**
- Strip District shops **[P] strip-district** (Pittsburgh-tagged)
- Delivery and order-ahead apps **[P] delivery**: "Name a food or grocery delivery app CMU students use"

## 4. Restaurants near campus, by street or area
- Oakland or Squirrel Hill restaurant **[L]** (89+ answers; the umbrella)
- Craig Street **[P] craig-street**: "Name a place to eat or drink on Craig Street"
- Forbes / Atwood in Oakland **[x]** mostly Pitt territory, and a near-duplicate of the live Oakland/Squirrel Hill prompt
- Murray Ave / Forbes in Squirrel Hill **[x]** near-duplicate of the live Squirrel Hill half
- Walnut St, Shadyside **[x]** about 10 confident answers, and Pittsburgh-generic
- Bakery Square / East Liberty **[x]** too small (Whole Foods, Trader Joe's, Target are already in grocery)

## 5. Restaurants near campus, by cuisine
- Chinese and Taiwanese **[P] chinese** (hot pot included)
- Japanese and Korean **[P] japanese-korean** (sushi, ramen, bento, KBBQ, Korean fried chicken)
- Thai, Vietnamese, other Southeast Asian **[P] southeast-asian** (Pittsburgh-tagged: answers spread across the East End and the Strip)
- Indian, Nepali, South Asian **[x]** about 12 answers (Taste of India, Tamarind, Prince of India, Coriander, Yuva, Sree's, People's, Star of India...): under the 16 minimum
- Middle Eastern, Mediterranean, halal **[P] middle-eastern**
- Mexican and Latin American **[P] latin**
- Pizza **[P] pizza** (the Mineo's vs Aiello's rivalry; Atwood St slices)
- Fried chicken and wings **[P] chicken** (the 2023 Oakland "chicken wars")
- BBQ **[x]** a r/cmu thread says there is none near CMU
- Hot pot / KBBQ on their own **[x]** about 4 places; split between the Chinese and Japanese/Korean prompts
- Fast-food chains near campus **[x]** a reshuffle of the live Oakland/Squirrel Hill restaurant list

## 6. When and why students eat
- Late-night food **[P] late-night**
- Breakfast, brunch, bagels **[P] breakfast**
- Desserts, ice cream, bakeries **[P] dessert**
- Free food at events (pizza, boba, Insomnia, Wingstop at GBMs; Senate Week; hackathons) **[x]** near-duplicate of the live "something CMU students get for free" (which already has free food, boba at the club fair, Insomnia Cookies), and the item list is thin
- Food for visiting family or commencement **[x]** open-ended
- Dietary needs (halal, kosher, vegan, gluten-free) → answers in **campus-cuisine**; on its own **[x]** too small

## 7. Pittsburgh food culture
- Pittsburgh foods, chains, beer **[L]**
- Strip District **[P]** (see 3)

## Pittsburgh-tagged prompts from this domain
1. Name a shop, market or restaurant in the Strip District
2. Name a Thai, Vietnamese or other Southeast Asian restaurant CMU students go to
