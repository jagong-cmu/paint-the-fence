# Mellion

A daily CMU & Pittsburgh trivia game. Seven prompts a day, 25 seconds each: name the **rarest** correct answer you can.

- **The whole screen is the game world**: a zoomed-in pixel-art campus about three screens tall. The Cut's lawn, campus buildings and a Cathedral of Learning-style tower are at the bottom; above them the sky deepens to stars. The UI floats over it in Carnegie tartan trim: a height rail zoned in the six tier colors, with a tag that rides up as you climb and a line at the day's best; the score, with a pixel Scotty who reacts to each answer; and 7 paw prints for the rounds.
- **Walking to the Sky** stands centre stage and shows each answer's rarity. You start at the base of the sculpture's steel pole with its top out of view. When an answer lands, you climb, slowly, with footsteps that rise in pitch, while the camera follows you up to that tier's sign: Freshman is a few steps up, Scotty's Pick is the very top, 100 ft, about four seconds away. The next prompt brings you back down.
- **The Fence** then grows up over the bottom of the screen, in place of the prompt panel, and gets painted in the tier's color over the previous coat: buckets of paint land on it in irregular splashes, with flecks, runs and drips, until it is covered. The result is written on the coat itself (the tier, your answer and the points) and appears as the paint lands. When the last patch is covered the Fence takes the weight with one short jolt (a longer shake and a fanfare for a Scotty's Pick), and phones that support it vibrate. A miss paints nothing: a few flakes shake loose and a line under the Fence says so. A small model of the Fence on the lawn keeps your latest coat. The painter lives in `paint.js`.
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

## How scoring works

Each prompt has a hidden list of accepted answers, sorted into tiers:

| Tier | Points | Meaning |
|---|---|---|
| Freshman | 10 | The answer everyone blurts out |
| Try-Hard | 15 | The "obscure" pick everyone reaches for, a trap |
| Upperclassman | 30 | Solid |
| Grad Student | 60 | Genuinely uncommon |
| Tenured | 80 | Deep cut |
| Scotty's Pick | 100 | The one hidden gem per prompt |
| Off the Fence | 0 | The timer ran out (an answer that isn't on the list is bounced back, and you can try again until the clock hits 0) |

The maximum is 700 per day. Final bands: 0–150 Freshman, 151–250 Upperclassman, 251–350 Grad Student, 351–449 Tenured, 450+ Scotty's Pick.

Matching is generous:
- case, punctuation, accents and a leading "the" are ignored;
- every answer has aliases (`Gates|GHC|Gates Hillman`);
- small typos are forgiven: 1 edit for 5+ characters, 2 edits for 9+;
- typos are never forgiven on anything containing digits, since 15-112 and 15-122 are different courses;
- a typo equally close to two different answers ("romer": Romero or Bomer?) is a miss, not a coin flip.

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

## Research notes: the game this is modeled on

Mechanics observed on krillion.io (Dec 2026):
- **Daily mode**: 7 prompts per day, the same for everyone, 25s each, one play per day, numbered days.
- **Tiered rarity scoring**: 10 / 15 / 30 / 60 / 80 / 100. The 15-point tier is deliberately the "too clever" trap. Each prompt has one designated gem answer. Answers not on the list score 0.
- The **answer bank** is built from dictionaries and wiki lists, then cleaned. Rarity comes from frequency data plus manual review. Autocorrect is generous and matches aliases.
- **Share grid**: one emoji square per prompt.
- Other modes: **Unlimited**, **Archive**, **Themed packs**, and **Party**, a real-time multiplayer hot-potato mode. In Party, a hidden fuse lasts 10–30s, passing hands the remaining time to the next player (minimum 8s), lives are on, and the last player standing wins.

This project borrows those mechanics. Its theme, art and copy are its own.

## Status

Done: daily mode, unlimited, archive by URL, typo-tolerant matching, progress saved per day (a reload can't reroll an answer), share text, a 70-prompt bank (10 days' worth), the Walking to the Sky climb and Fence takeover (both respect reduced-motion), a phone layout, and a Playwright suite covering every flow.

The look is retro pixel art. Scenes are drawn on a coarse pixel grid with crisp edges (no image files), sprites have two walking frames, and movement snaps to whole pixels. The page has notched pixel borders, banded skies and scanlines, and uses the Press Start 2P and VT323 fonts from Google Fonts.

Content caveat: the answers and tiers were written from general knowledge. They need review by actual CMU students, especially the dining spots, the residence names and the company list.

## Roadmap

1. **Content**: grow the bank to 100+ prompts. Get students to review the tiers.
2. **Real rarity**: log submitted answers to a small backend and re-tier from actual frequencies. Also show "X% of players said this".
3. **Pinned schedule**: right now, adding prompts reshuffles every day, past days included. Switch to a dated schedule file once people play the archive.
4. **Stats and streaks**: localStorage first, accounts later.
5. **Party mode**: real-time multiplayer. Needs a WebSocket server (e.g. PartyKit, Cloudflare Durable Objects or Supabase Realtime).
6. **Themed packs**: e.g. SCS-only, Drama, Buggy history.
7. **Deploy**: GitHub Pages works as-is, since the repo root is the site.
