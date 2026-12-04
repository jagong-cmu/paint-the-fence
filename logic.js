// Pure game rules: no DOM, so `node --test` can exercise everything here.

export const ROUNDS = 7;
export const SECONDS = 25;
export const MAX_SCORE = 700;
const EPOCH = Date.UTC(2026, 11, 1); // daily climb #1 = 2026-12-01

export const TIERS = {
  freshman: { name: 'Freshman', short: 'Fresh', points: 10, emoji: '⬜', blurb: 'The answer every first-year blurts out.' },
  tryhard: { name: 'Try-Hard', short: 'Try', points: 15, emoji: '🟧', blurb: 'Felt obscure. Half of office hours said it too.' },
  upper: { name: 'Upperclassman', short: 'Upper', points: 30, emoji: '🟦', blurb: "Solid. You've been around campus." },
  grad: { name: 'Grad Student', short: 'Grad', points: 60, emoji: '🟩', blurb: 'Genuinely uncommon. Nice pull.' },
  tenured: { name: 'Tenured', short: 'Tenure', points: 80, emoji: '🟪', blurb: 'Deep institutional knowledge.' },
  scotty: { name: "Scotty's Pick", short: 'Scotty', points: 100, emoji: '🟥', blurb: 'The hidden gem. Scotty approves.' },
};
export const TIER_ORDER = Object.keys(TIERS);
export const MISS = { name: 'Off the Fence', points: 0, emoji: '⬛' };

export const BANDS = [
  { min: 450, tier: 'scotty', verdict: 'You ARE campus lore.' },
  { min: 351, tier: 'tenured', verdict: 'Someone give this person an office in Gates.' },
  { min: 251, tier: 'grad', verdict: 'Deep in the stacks of Hunt.' },
  { min: 151, tier: 'upper', verdict: "You've survived a few finals weeks." },
  { min: 0, tier: 'freshman', verdict: 'Plenty of fence left to paint.' },
];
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

export function judge(prompt, input) {
  const q = norm(input);
  const all = entries(prompt);
  let hit = q && all.find((e) => e.key === q);
  // Typo tolerance, but never on numbers: 15-112 and 15-122 are different courses.
  if (!hit && q.length >= 5 && !/\d/.test(q)) {
    let best = (q.length >= 9 ? 2 : 1) + 1;
    let tie = false;
    for (const e of all) {
      if (/\d/.test(e.key)) continue;
      const d = lev(q, e.key, best);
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

export function shareText(label, results, url) {
  const score = results.reduce((s, r) => s + r.points, 0);
  const grid = results.map((r) => (r.tier ? TIERS[r.tier].emoji : MISS.emoji)).join('');
  return `Mellion ${label} · ${score}/${MAX_SCORE} coats\n${grid}\n${url}`;
}
