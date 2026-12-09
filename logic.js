// Pure game rules: no DOM, so `node --test` can exercise everything here.

export const ROUNDS = 7;
export const SECONDS = 25;
export const MAX_SCORE = 700;
const EPOCH = Date.UTC(2026, 11, 1); // daily climb #1 = 2026-12-01

export const TIERS = {
  freshman: { name: 'Plaid', short: 'Plaid', points: 10, emoji: '⬜', blurb: 'The answer everyone on campus blurts out.' },
  tryhard: { name: 'Kilted', short: 'Kilted', points: 15, emoji: '🟧', blurb: 'Dressed up to look obscure. Half of office hours said it too.' },
  upper: { name: 'Piping', short: 'Piping', points: 30, emoji: '🟦', blurb: "Solid. You've been around campus." },
  grad: { name: 'Fence-worthy', short: 'Fence', points: 60, emoji: '🟩', blurb: 'Genuinely uncommon. Worth a coat of paint.' },
  tenured: { name: 'Deep In The Cut', short: 'Deep', points: 80, emoji: '🟪', blurb: 'Deep institutional knowledge.' },
  scotty: { name: 'One in a Mellion', short: 'Mellion', points: 100, emoji: '🟥', blurb: 'The hidden gem. Scotty approves.' },
};
export const TIER_ORDER = Object.keys(TIERS);
export const MISS = { name: 'Miss', points: 0, emoji: '⬛' };

// The final rating is the zone of Walking to the Sky you finish in. Each tier's line is where seven answers at
// that tier would take you (Fence-worthy: 7 × 60 = 420), so only seven Mellions reach the top.
const VERDICT = {
  scotty: 'You ARE campus lore.',
  tenured: 'Someone give this person an office in Gates.',
  grad: 'Deep in the stacks of Hunt.',
  upper: "You've survived a few finals weeks.",
  tryhard: 'Dressed up for the climb. Keep going.',
  freshman: 'Plenty of fence left to paint.',
};
export const BANDS = Object.keys(TIERS).reverse().map((tier) => ({
  min: tier === 'freshman' ? 0 : TIERS[tier].points * ROUNDS,
  tier,
  verdict: VERDICT[tier],
}));
export const band = (score) => BANDS.find((b) => score >= b.min);

export function norm(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, 'and')
    .replace(/\+/g, 'plus') // C++ is not C
    .replace(/#/g, 'sharp')
    .replace(/^\s*the\s+/, '')
    .replace(/[^a-z0-9]/g, '');
}

// Edit distance, giving up early (returning max + 1) once it must exceed `max`.
function lev(a, b, max = Infinity) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    let low = row[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
      if (row[j] < low) low = row[j];
    }
    if (low > max) return max + 1;
  }
  return row[b.length];
}

// Each answer is "Canonical|alias|alias"; `scotty` is a single string, the other tiers are arrays.
const entryCache = new WeakMap();
export function entries(prompt) {
  if (entryCache.has(prompt)) return entryCache.get(prompt);
  const out = TIER_ORDER.flatMap((tier) =>
    [].concat(prompt[tier] ?? []).flatMap((answer) => {
      const names = answer.split('|');
      return names.map((n) => ({ key: norm(n), answer: names[0], tier }));
    }),
  );
  entryCache.set(prompt, out);
  return out;
}
export const forgetEntries = (prompt) => entryCache.delete(prompt); // after adding answers to a prompt

// Edit distance from `a` to the closest start of `b` that is at least `from` characters long.
// "skateboard" is 0 edits from the first 10 letters of "skateboarding".
function levPrefix(a, b, from) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return Math.min(...row.slice(from));
}

export const MIN_FUZZY = 5; // shorter inputs must match exactly
// An unfinished answer counts when the player typed at least 75% of it AND what is missing is
// small: at most 3 letters ("skateboard" for Skateboarding, a dropped "-ing") or 20% of the answer
// ("Margaret Morrison Carnegie" for Margaret Morrison Carnegie Hall). A whole missing word
// does not count: "Carnegie Mellon University" is not the CMU Math Club.
export const PREFIX_SHARE = 0.75;
const MAX_MISSING = (key) => Math.max(3, Math.floor(0.2 * key.length));
// Typos forgiven, by length of what was typed: 1 for 5–8 characters, 2 for 9+.
// (Looser limits made real wrong answers score: Homewood as Morewood, Sociology as Psychology.)
const typoBudget = (n) => (n >= 9 ? 2 : 1);

// How far `q` is from `key`, or Infinity if it is not close enough to count.
// An unfinished answer counts as one edit and a half more than its typos, so a finished
// answer with a typo ("environmentalengineerin" → Environmental Engineering) beats a longer
// answer it happens to be the start of (Environmental Engineering Lab).
function distance(q, key) {
  const allowed = typoBudget(q.length);
  const d = lev(q, key, allowed);
  if (d <= allowed) return d;
  if (q.length >= key.length || q.length < Math.ceil(PREFIX_SHARE * key.length)) return Infinity;
  if (key.length - q.length > MAX_MISSING(key)) return Infinity;
  const p = levPrefix(q, key, q.length - 1);
  return p <= typoBudget(q.length) - 1 ? p + 1.5 : Infinity;
}

export function judge(prompt, input) {
  const q = norm(input);
  const all = entries(prompt);
  let hit = q && all.find((e) => e.key === q);
  // Near misses, but never on numbers: 15-112 and 15-122 are different courses.
  if (!hit && q.length >= MIN_FUZZY && !/\d/.test(q)) {
    let best = Infinity;
    let tie = false;
    for (const e of all) {
      if (/\d/.test(e.key)) continue;
      const d = distance(q, e.key);
      if (d === Infinity) continue;
      if (d < best) [best, hit, tie] = [d, e, false];
      else if (d === best && hit && hit.answer !== e.answer) tie = true;
    }
    // "romer" is one edit from Romero and from Bomer: too close to call, so it misses.
    if (tie) hit = null;
  }
  return hit
    ? { tier: hit.tier, answer: hit.answer, points: TIERS[hit.tier].points }
    : { tier: null, answer: input.trim(), points: 0 };
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function dayNumber(date) {
  return Math.max(1, Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - EPOCH) / 864e5) + 1);
}

// Mellion is a CMU game: each set of 7 holds exactly one Pittsburgh prompt (`pgh: true`); the rest are CMU.
export const PGH_PER_SET = 1;

function mixSet(cmuAt, pghPick, slot) {
  const set = Array.from({ length: ROUNDS - PGH_PER_SET }, (_, i) => cmuAt(i));
  set.splice(slot, 0, pghPick);
  return set;
}

// shortcut: adding prompts reshuffles every day, past ones included; pin a schedule file once real players have archives.
export function dailyPrompts(all, day) {
  const cmu = all.filter((p) => !p.pgh);
  const pgh = all.filter((p) => p.pgh);
  if (!pgh.length || cmu.length < ROUNDS - PGH_PER_SET) {
    const order = shuffle(all.map((_, i) => i), mulberry32(20261201));
    return Array.from({ length: ROUNDS }, (_, i) => all[order[((day - 1) * ROUNDS + i) % all.length]]);
  }
  const oc = shuffle(cmu.map((_, i) => i), mulberry32(20261201));
  const op = shuffle(pgh.map((_, i) => i), mulberry32(20261202));
  const per = ROUNDS - PGH_PER_SET;
  const slot = Math.floor(mulberry32(day * 7919)() * ROUNDS);
  return mixSet((i) => cmu[oc[((day - 1) * per + i) % cmu.length]], pgh[op[(day - 1) % pgh.length]], slot);
}

export function randomPrompts(all) {
  const cmu = shuffle(all.filter((p) => !p.pgh), Math.random);
  const pgh = shuffle(all.filter((p) => p.pgh), Math.random);
  if (!pgh.length || cmu.length < ROUNDS - PGH_PER_SET) return shuffle(all, Math.random).slice(0, ROUNDS);
  return mixSet((i) => cmu[i], pgh[0], Math.floor(Math.random() * ROUNDS));
}

export function shareText(label, results, url, max = MAX_SCORE) { // max: an unlimited run is out of 100 per prompt played
  const score = results.reduce((s, r) => s + r.points, 0);
  const grid = results.map((r) => (r.tier ? TIERS[r.tier].emoji : MISS.emoji)).join('');
  return `Mellion ${label} · ${score}/${max} coats\n${grid}\n${url}`;
}
