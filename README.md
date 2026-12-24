# Mellion

<p align="center"><img src="brand/logo.png" alt="One in a Mellion: the daily CMU trivia climb" width="480"></p>

A daily CMU & Pittsburgh trivia game. Seven prompts a day, 25 seconds each: name the **rarest** correct answer you can.

- **The whole screen is the game world**: a zoomed-in pixel-art campus with Walking to the Sky rising about nine screens above it: every 100 ft of the climb is 1¼ screen heights (a small tick marks every 10 ft), so a One in a Mellion carries you more than a screen up and even a Plaid visibly moves you. The Cut's lawn, campus buildings and a Cathedral of Learning-style tower are at the bottom; above them the sky deepens to stars. The UI floats over it in Carnegie tartan trim: a height rail zoned in the six tier colors, with a tag that rides up as you climb and a line at the day's best; the score, with a pixel Scotty who reacts to each answer; and 7 paw prints for the rounds.
- **Walking to the Sky** stands centre stage and shows each answer's rarity. You start at the base of the sculpture's steel pole with its top out of view. When an answer lands, you climb on from where you are, slowly, with footsteps that rise in pitch, while the camera follows: the climb adds up over the whole game. Every point is a foot: each answer's rarity decides how far it takes you, the pole has a sign every 100 ft, and the top is 700 ft (seven Mellions). The end screen shows how many feet you climbed; there is no overall rating.
- **The Fence** then grows up over the bottom of the screen, in place of the prompt panel, and gets painted in the tier's color over the previous coat: buckets of paint land on it in irregular splashes, with flecks, runs and drips, until it is covered. The result is written on the coat itself (the tier, your answer and the points) and appears as the paint lands. When the last patch is covered the Fence takes the weight with one short jolt (a longer shake and a fanfare for a One in a Mellion), and phones that support it vibrate. A miss paints nothing: a few flakes shake loose and a line under the Fence says so. A small model of the Fence on the lawn keeps your latest coat. The painter lives in `paint.js`.
- **The typing stays out of the way**: the prompt and answer box are a small tartan-framed panel docked at the bottom, and Scotty walks its top edge as the clock. The score updates the instant you submit, and the panel steps aside for the climb and the paint, which always play in full: the Next button unlocks only when they finish. Sound effects are synthesized in the browser (no audio files) and the SFX toggle remembers your choice. With reduced motion on there's no climb animation, and the paint is one short pass without splashes.

Fan-made. Not affiliated with Carnegie Mellon University.

## Play locally

No build step and no runtime dependencies. The browser loads ES modules directly.

```sh
npm start         # serves on http://localhost:8080 (zero-dependency scripts/serve.js)
npm test          # game rules + prompt-bank validation (node:test)
npm install       # once, for the browser tests (Playwright)
npm run test:e2e  # every gameplay flow in Chromium, desktop + phone (e2e/)
npm run test:all  # both
```

URL options: `?unlimited` gives a random set with no daily limit. `?day=N` replays daily fence N (archive).

## The end screen and the score distribution

When the seventh prompt is done the panel grows into the end screen: the pole enlarged, with a numbered chip for each round at the tier it reached; the final score and band; and a histogram of how everyone who finished today scored (50 points per bar), with your bar marked and a line saying what share of the other players you beat.

The histogram needs somewhere to keep counts, which a static site does not have:

- `scores.js` holds the shared rules (bucketing, validation, standing). The game, the server and the tests all import it.
- `api/scores.js` is a Vercel function: `GET /api/scores?day=N` reads a day, `POST /api/scores {day, score}` adds one finished game. It stores one Redis-style hash of bucket counts per day. The store (`api/_lib.js`, `api/_pg.js`) is Supabase Postgres, table `mellion.kv`, spoken to in Redis commands: each pipeline runs in one transaction on an in-memory Redis (`api/_mem-redis.js`) seeded with the keys it touches, and only changed keys are written back. It needs `DATABASE_URL` (the Supabase transaction pooler connection string, port 6543) in the project's environment. Without it it answers 503 and the game says other players' scores aren't available.
- `npm start` serves the same API from memory, so locally the graph only ever contains games played against that server and empties when it stops.

Only bucket counts are stored: no names, no answers, no identifiers. Each browser submits once per day (a flag in localStorage), which keeps honest players from double counting but is not cheat-proof. Unlimited mode is not counted.

## Accounts (optional)

Nothing in the game needs an account. A player who signs in gets their stats (daily climbs, average, best, streak, answers by rarity, unlimited runs) and their progress saved across devices, and they will be able to appear on the leaderboards. The **Sign in** button in the HUD (also a link on the start and end screens) opens the account dialog. Without an account server (GitHub Pages, no store, an outage) the button is not shown and the game plays exactly as before.

Accounts are Google-only (there are no passwords). Two buttons:

- **Continue with Google.** Any Google account.
- **Sign in with Andrew ID.** CMU's `@andrew.cmu.edu` accounts are Google Workspace accounts, and Google sends their sign-in through CMU's own login page (Andrew ID + Duo). This is Google sign-in with `hd=andrew.cmu.edu`. The server checks the `hd` claim in Google's token (only Workspace accounts carry one) and marks the account **CMU**. A personal Gmail is turned away. A Gmail account can add its Andrew account later to get the mark. (A direct CMU Login / Entra ID integration would need Computing Services to register the app. This route needs nothing from CMU.)

The first time, either button asks for a **username**, which is what other players will see. Usernames are 3–20 letters, digits or `_`, unique regardless of case, and some are reserved (`admin`, `scotty`, …). Names with slurs, sexual terms or hate references are refused (`names.js`). Leetspeak, underscores and stretched letters are seen through, and ordinary words that contain a blocked one, like "peacock" or "class", are let through.

How it fits together:

- `accounts.js` holds the shared rules: usernames, the checks on saved answers (points must match the tier), `mergeDay`, `computeStats` and the store keys.
- `api/auth.js` handles sessions, the Google round trip, picking a username, sign-out and account deletion. `api/_auth.js` holds the session and Google helpers.
- `api/account.js` serves `GET` for the player's days, stats and recent unlimited runs. `POST {daily: {day: results}}` saves days and `POST {unlimited: results}` records a run.
- `account.js` is the browser side: the dialog, and keeping this device's saved days (`ptf-day-N`) in step with the account. The game calls it in three places: after every daily answer, when an unlimited run ends, and at startup, when another device may have got further today.
- Syncing never rerolls: when two devices disagree about a day, the copy that got further wins only if it continues the other (`mergeDay`). An answer already given can't be replaced by playing again on another phone.
- Sessions are a random token in an `HttpOnly; SameSite=Lax` cookie (`Secure` on https). Only its SHA-256 is stored, and it lasts 60 days. `POST`s from another origin are refused. New accounts are limited per address each hour.
- **Leaderboard data is collected now, but there is no board yet:** `mellion:board:day:N` (each player's first finish of that daily climb, counted only when finished within a day of it), `mellion:board:daily-total` and `mellion:board:unlimited` (best run). Scores are reported by the browser, so they are as cheatable as the score graph. Before the board goes public, have the server re-judge answers against the day's prompts.

Setup on Vercel (accounts use the same store as the score graph):

1. In Google Cloud Console → APIs & Services → Credentials, create an **OAuth client ID** (Web application). Add the authorized redirect URI `https://mellion.fun/api/auth` (and `http://localhost:8080/api/auth` for local testing). The consent screen only needs the `openid` and `email` scopes.
2. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the Vercel project. Optionally set `AUTH_ORIGIN=https://mellion.fun` to pin the redirect URI whatever host a request arrives on.
3. Without the Google variables (previews, local play), there is no way to sign in, so the Sign in button is hidden. The game plays as usual.

Locally, `npm start` runs the real account functions on an in-memory store; the accounts vanish when the server stops. `FAKE_GOOGLE=1 npm start` swaps Google for a local page that takes any email (an `@andrew.cmu.edu` one counts as an Andrew account), which is how the browser tests sign in. To try real Google locally instead, set the two Google variables before `npm start`. `E2E_PORT=4180 npm run test:e2e` runs the browser tests on another port when 4173 is taken.

## How scoring works

Each prompt has a hidden list of accepted answers, sorted into tiers:

| Tier | Points | Meaning |
|---|---|---|
| Plaid | 10 | The answer everyone blurts out |
| Kilted | 15 | The "obscure" pick everyone reaches for, a trap |
| Piping | 30 | Solid |
| Fence-worthy | 60 | Genuinely uncommon |
| Deep In The Cut | 80 | Deep cut |
| One in a Mellion | 100 | The one hidden gem per prompt |
| Miss | 0 | The timer ran out (an answer that isn't on the list is bounced back, and you can try again until the clock hits 0) |

The maximum is 700 per day. Final bands: 0–150 Plaid, 151–250 Piping, 251–350 Fence-worthy, 351–449 Deep In The Cut, 450+ One in a Mellion.

Matching is generous:
- case, punctuation, accents and a leading "the" are ignored;
- every answer has aliases (`Gates|GHC|Gates Hillman`);
- typos are forgiven, more on longer answers: one slip for 4 characters, 1 edit for 5–8, 2 for 9–15, 3 for 16–23, 4 for 24+. Two swapped letters ("dohrety") or a neighbouring key ("a0ex") counts as less than a full edit;
- spelling it the way it sounds counts: "jayson lee" scores Jason Li, "himark" the Highmark Building;
- words are matched in any order, plurals and common abbreviations are evened out (Ave/Avenue, centre/center, tech/technology), and filler like "the", "CMU" or "best" is ignored: "k circle" is Circle K, "cmu grappling club" is Grappling Club, "best dog house" is Doghouse;
- the last word can be swapped or left off when it is just the kind of thing many answers here end with: "wushu" is CMU Wushu Club, "beeler ave" is Beeler Street, "spirit hall" is Spirit House. A room number is ignored too ("gates 6721");
- a part of an answer counts when it is most of it, spelled right, and no other answer has it: "tartan links" is Tartan Links Golf Club, "weapons of mass destruction" is the course 79-145 Genocide and Weapons of Mass Destruction, and a course counts by its title before the colon ("doomscroll");
- an answer inside a longer phrase counts when it is most of what was typed and the extra words are not part of another answer: "seasonal depression" is Mental health, but "heinz chapel" is not Heinz Hall and "heat the wheel" (two Buggy terms) misses;
- an unfinished answer counts when at least 75% of it is typed and at most 3 letters (or 20% of it) are missing: "skateboard" scores Skateboarding, "Hunt Librar" scores Hunt Library, but "Carnegie Mellon University" is not the Carnegie Mellon University Math Club. A finished answer with a typo beats one the input merely starts. The last word may also be cut short: "noah ka" is Noah Kahan;
- typos are never forgiven on anything containing digits, since 15-112 and 15-122 are different courses;
- a guess that fits two different answers about equally ("romer": Romero or Bomer? "o'connor": Bob or Corey?) is a miss, not a coin flip. It bounces like any answer not on the list ("james" among Steelers fits several, so it bounces).

`node scripts/autocorrect-report.js` replays every guess the live store logged through the matcher and lists the bounces it would now accept, so a change to matching can be checked against what players really typed.

## Adding prompts

Edit `prompts.js`. Each answer is `"Canonical|alias|alias"`, and `scotty` is a single string:

```js
{
  q: 'Name a Pittsburgh bridge',
  freshman: ['Fort Pitt Bridge'],
  tryhard: ['Hot Metal Bridge'],
  upper: ['Smithfield Street Bridge|Smithfield Bridge'],
  grad: [...], tenured: [...],
  scotty: 'Panther Hollow Bridge',
}
```

`npm test` fails if two different answers in a prompt normalize to the same text, if a one-letter typo of one answer would score as a different answer, or if a prompt is missing its gem.

Note: adding prompts reshuffles the whole daily schedule, past days included. Fine before launch; pin the schedule before people play archives.

### What students actually say

Answers and tiers are checked against what students write, not just official pages:

```sh
node scripts/reddit-download.js            # r/cmu posts and comments, via the Arctic Shift archive (resumable)
node scripts/social-capture.js <file>      # posts read from Instagram, LinkedIn or Sidechat in a signed-in session
node scripts/corpus.js count               # research/corpus-report.md: mentions per answer, tier mismatches flagged
node scripts/corpus.js discover            # research/corpus-candidates.md: names students use that the bank lacks
```

The raw text stays local (`research/data/reddit/`, `research/data/social/`, both gitignored). How to read the
signed-in platforms safely is in `.claude/skills/mellion-research/references/social-capture.md`.

## Research notes: the game this is modeled on

Mechanics observed on krillion.io (Dec 2026):
- **Daily mode**: 7 prompts per day, the same for everyone, 25s each, one play per day, numbered days.
- **Tiered rarity scoring**: 10 / 15 / 30 / 60 / 80 / 100. The 15-point tier is deliberately the "too clever" trap. Each prompt has one designated gem answer. Answers not on the list score 0.
- The **answer bank** is built from dictionaries and wiki lists, then cleaned. Rarity comes from frequency data plus manual review. Autocorrect is generous and matches aliases.
- **Share grid**: one emoji square per prompt.
- **Share image** (`share-card.js`): the end screen's PNG is a pixel postcard of the climb. Walking to the Sky at dusk over the Cathedral of Learning, painted stretch by stretch in each answer's rarity with you standing as high as you got; Scotty on the Cut barking his verdict on your best answer; a tally of the rarities you found; and the Fence, one board per prompt in that answer's coat, with sparkles on each One in a Mellion. It never shows the answers. Scotty and the climber come from `sprites.js`, shared with the game.
- Other modes: **Unlimited**, **Archive**, **Themed packs**, and **Party**, a real-time multiplayer hot-potato mode. In Party, a hidden fuse lasts 10–30s, passing hands the remaining time to the next player (minimum 8s), lives are on, and the last player standing wins.

This project borrows those mechanics. Its theme, art and copy are its own.

## Status

Done: daily mode, unlimited, archive by URL, typo-tolerant matching, progress saved per day (a reload can't reroll an answer), share text, a 70-prompt bank (10 days' worth), the Walking to the Sky climb and Fence takeover (both respect reduced-motion), a phone layout, and a Playwright suite covering every flow.

The look is retro pixel art. Scenes are drawn on a coarse pixel grid with crisp edges (no image files), sprites have two walking frames, and movement snaps to whole pixels. The page has notched pixel borders, banded skies and scanlines, and uses the Press Start 2P and VT323 fonts from Google Fonts.

Content caveat: the answers and tiers were written from general knowledge. They need review by actual CMU students, especially the dining spots, the residence names and the company list.

## Brand

The logo is the Arcade wordmark: ONE IN A in gold over MELLION in Press Start 2P, Carnegie Red (`#c41230`) with a two-step extruded shadow (`#6b0a1b`, then `#050508`), underlined with a strip of Carnegie tartan, on the panel color `#15151f`.

- The icons (`brand/icon.svg`, `favicon.ico`, `brand/apple-touch-icon.png`, `brand/icon-192.png`, `brand/icon-512.png`, `brand/favicon-48.png`) are Scotty alone on a transparent background (outlined in cream so he shows on dark tabs too), drawn from the `SCOTTY` sprite in `sprites.js`. `brand/og.png` (share card) and `brand/logo.png` (this README) use the wordmark. All are rendered by `node scripts/render-brand.js`, because an image can't load the web font; re-run it after changing the sprite or the lockup.
- SEO: the `<head>` of `index.html` has the title, description, canonical URL, Open Graph/Twitter tags and JSON-LD. `robots.txt`, `sitemap.xml` and `site.webmanifest` sit at the root. Keep them pointing at https://mellion.fun.
- In the game the wordmark is the `.logo` heading in `style.css`. Phones drop the ONE IN A line.

## Roadmap

1. **Content**: grow the bank to 100+ prompts. Get students to review the tiers.
2. **Real rarity**: log submitted answers to a small backend and re-tier from actual frequencies. Also show "X% of players said this".
3. **Pinned schedule**: right now, adding prompts reshuffles every day, past days included. Switch to a dated schedule file once people play the archive.
4. **Stats and streaks**: done, with optional accounts (see Accounts). Next: the public leaderboards, with answers re-judged on the server.
5. **Party mode**: real-time multiplayer. Needs a WebSocket server (e.g. PartyKit, Cloudflare Durable Objects or Supabase Realtime).
6. **Themed packs**: e.g. SCS-only, Drama, Buggy history.
7. **Deploy**: deploy on Vercel so `api/scores.js` runs, and set `DATABASE_URL` to the Postgres store (`node scripts/import-redis-backup.js backup.json` copies an Upstash backup's `mellion:` keys into it). GitHub Pages still serves the game, but without the score distribution.
