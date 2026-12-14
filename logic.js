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

// Typing slips cost less than real edits: two letters swapped ("dohrety") or a key next to the
// right one ("a0ex" for Apex) is 0.75; any other added, dropped or changed letter is 1.
const KEYBOARD = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const NEAR = new Set();
KEYBOARD.forEach((row, r) => [...row].forEach((ch, c) => {
  for (const [dr, dc] of [[0, 1], [1, 0], [1, -1]]) {
    const other = KEYBOARD[r + dr]?.[c + dc];
    if (other) NEAR.add(ch + other).add(other + ch);
  }
}));
const SLIP = 0.75;

// Edit distance with those costs, giving up early (returning max + 1) once it must exceed `max`.
// Only the band of cells within `max` of the diagonal can stay under `max`, so only those are
// worked out: this runs against every answer (11,000 for the course prompt) on every guess.
let rows = [new Float64Array(64), new Float64Array(64), new Float64Array(64)];
function lev(a, b, max = Infinity) {
  const n = a.length;
  const m = b.length;
  if (Math.abs(n - m) > max) return max + 1;
  if (rows[0].length <= m) rows = rows.map(() => new Float64Array(2 * m + 2));
  const band = Number.isFinite(max) ? Math.floor(max) : n + m;
  let [back, prev, row] = rows;
  for (let j = 0; j <= m; j++) prev[j] = j <= band ? j : Infinity;
  for (let i = 1; i <= n; i++) {
    const lo = Math.max(1, i - band);
    const hi = Math.min(m, i + band);
    row[0] = i <= band ? i : Infinity;
    row[lo - 1] = lo > 1 ? Infinity : row[0];
    let low = row[lo - 1];
    const x = a[i - 1];
    for (let j = lo; j <= hi; j++) {
      const y = b[j - 1];
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (x === y ? 0 : NEAR.has(x + y) ? SLIP : 1));
      if (i > 1 && j > 1 && x !== y && x === b[j - 2] && a[i - 2] === y) d = Math.min(d, back[j - 2] + SLIP);
      row[j] = d;
      if (d < low) low = d;
    }
    if (hi < m) row[hi + 1] = Infinity;
    if (low > max) return max + 1;
    [back, prev, row] = [prev, row, back];
  }
  return prev[m];
}

// What a word sounds like, roughly: its consonants, spelled one way. "cosby" and "Kosbie", "himark"
// and "Highmark", "whorhal" and "Warhol" sound alike; "Morewood" and "Homewood" do not.
const sounds = new Map();
function sound(s) {
  if (sounds.has(s)) return sounds.get(s);
  const out = s
    .replace(/x/g, 'ks').replace(/ph/g, 'f').replace(/gh/g, '').replace(/ck/g, 'k').replace(/th/g, '0')
    .replace(/[cs]h/g, '1').replace(/[cq]/g, 'k').replace(/z/g, 's').replace(/[aeiouyhw]/g, '')
    .replace(/(.)\1+/g, '$1');
  sounds.set(s, out);
  return out;
}
// Sounding alike only counts between words that start and end alike, since `sound` drops vowels:
// "introt" (Intro t…) is not Intro to AI.
const vowel = (c) => 'aeiouy'.includes(c);
// A silent last "e" is left off: "baracad" sounds like Barricade.
const silent = (s) => (s.length > 3 && s.endsWith('e') && !vowel(s.at(-2)) ? s.slice(0, -1) : s);
const alike = (a, b) => {
  [a, b] = [silent(a), silent(b)];
  return a[0] === b[0] && (a.at(-1) === b.at(-1) || (vowel(a.at(-1)) && vowel(b.at(-1))));
};
// The same word with another ending: "flagging" and Flagger, "drive" and Self-driving car. A doer
// ("builder") is not the bare word (Build Book).
const ENDING = /(ing|ers|er|ed)$/;
const root = (w) => w.replace(ENDING, '').replace(/e$/, '').replace(/(.)\1$/, '$1');
const sameRoot = (w, v) => w.length >= 5 && v.length >= 5 && root(w).length >= 4 && root(w) === root(v)
  && !(/ers?$/.test(w) && !ENDING.test(v)) && !(/ers?$/.test(v) && !ENDING.test(w));

// Words, for matching word by word. Spellings are made alike ("Ave" is Avenue, "centre" is center,
// "Women's" is womens, plurals are singular), "Carnegie Mellon" is CMU, and words that never tell
// two answers apart ("the", "CMU", "best") are dropped. "15-112" stays one word, so numbers still
// have to match exactly.
const SPELLING = {
  centre: 'center', ctr: 'center', quadrangle: 'quad', st: 'street', str: 'street', ave: 'avenue', av: 'avenue',
  rd: 'road', dr: 'drive', blvd: 'boulevard', mt: 'mount', ft: 'fort', apt: 'apartment', bldg: 'building',
  tech: 'technology', intro: 'introduction', univ: 'university', dept: 'department', assoc: 'association',
  eng: 'engineering', engr: 'engineering', sci: 'science', mgmt: 'management', govt: 'government',
  intl: 'international', natl: 'national', prof: 'professor', lab: 'laboratory', info: 'information', pgh: 'pittsburgh',
};
const FILLER = new Set('the a an of and at in on for to with from by my our cmu best worst bad good great old new original official famous'.split(' '));
// Words for a group of people, any one as good as another: "japanese club" is Japanese Student Association.
const GROUP = new Set('club society association organization org group team council union alliance league'.split(' '));
const stem = (w) => (w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length > 3 && /[^siu]s$/.test(w) ? w.slice(0, -1) : w);
export function words(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’`]/g, '')
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/#/g, ' sharp ')
    .replace(/carnegie\s+mellon(\s+university)?/g, 'cmu')
    .replace(/\b(\d\d)\s*-\s*(\d{3})\b/g, '$1$2')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !FILLER.has(w)) // before stemming: "news" is not "new"
    .map((w) => stem(SPELLING[w] ?? w));
}

// Each answer is "Canonical|alias|alias"; `scotty` is a single string, the other tiers are arrays.
// A name with a subtitle also counts by its main title when no other answer has it:
// "Doomscroll" for 88-310 Doomscroll: Understanding the Platforms That Understand Us.
const entryCache = new WeakMap();
export function entries(prompt) {
  if (entryCache.has(prompt)) return entryCache.get(prompt);
  const out = TIER_ORDER.flatMap((tier) =>
    [].concat(prompt[tier] ?? []).flatMap((answer) => {
      const names = answer.split('|');
      return names.map((n) => ({ key: norm(n), name: n, answer: names[0], tier }));
    }),
  );
  const keys = new Set(out.map((e) => e.key));
  const titles = new Map();
  const shared = new Set();
  for (const e of out) {
    const title = e.name.includes(':') && e.name.split(':')[0].replace(/^\d\d-\d{3}\s+/, '');
    const key = title && norm(title);
    if (!key || key.length < 5 || /^\d+$/.test(key) || keys.has(key)) continue;
    if (titles.has(key) && titles.get(key).answer !== e.answer) shared.add(key); // "IDeATe Portal" is many courses
    else titles.set(key, { ...e, key, name: title });
  }
  for (const [key, e] of titles) if (!shared.has(key)) out.push(e);

  // A last word many answers in this prompt end with ("club" among student groups, "hall" among
  // buildings, "street" among streets) says what kind of thing it is, not which one, so it can be
  // left off or swapped: "Wushu" is CMU Wushu Club, "Beeler Ave" is Beeler Street. Only the last
  // word: "Allegheny" in Allegheny Center tells it apart, even though Allegheny West has it too.
  const owners = new Map(); // word -> the answers that have it
  for (const e of out) {
    e.all = words(e.name);
    for (const w of e.all) (owners.get(w) ?? owners.set(w, new Set()).get(w)).add(e.answer);
  }
  const answers = new Set(out.map((e) => e.answer)).size;
  const common = (w) => owners.get(w)?.size >= Math.max(3, 0.02 * answers);
  for (const e of out) {
    e.words = e.all.length > 1 && common(e.all.at(-1)) ? e.all.slice(0, -1) : e.all;
    e.joined = e.words.join('');
    e.sorted = [...e.words].sort().join('');
    e.allSorted = [...e.all].sort().join(' ');
  }
  out.common = common;
  out.owners = owners;
  // Answers listed twice under different spellings ("Asian Student Association" and "Asian Students
  // Association", "College Democrats" and "CMU College Democrats") are the same answer to a guess:
  // fitting both is not "too close to call". Only the answers' own names: an alias can sit under the wrong answer
  // ("Bad lectures" under Professors, "Lectures" under Bad lecturers) without making two answers one.
  const bySorted = new Map();
  for (const e of out) if (e.allSorted && e.name === e.answer) (bySorted.get(e.allSorted) ?? bySorted.set(e.allSorted, new Set()).get(e.allSorted)).add(e.answer);
  out.twins = new Map();
  for (const set of bySorted.values()) for (const a of set) for (const b of set) (out.twins.get(a) ?? out.twins.set(a, new Set([a])).get(a)).add(b);
  out.same = (a, b) => a === b || Boolean(out.twins.get(a)?.has(b));
  // A word that only one answer has names it: "pausch" is Randy Pausch, "mudge" is Mudge pond. When
  // the answers are people, a surname does and a first name does not ("david" among mayors), and four
  // letters are enough for a surname ("yang" for Zhilin Yang).
  const people = /\b(who|alum|alumni|mayor|player|president|professor|founder|person|people)\b/i.test(prompt.q ?? '');
  const surname = (v, e) => e.all.length > 1 && words(e.name.trim().split(/\s+/).at(-1)).includes(v); // Smith-Wade-El
  out.only = (v, e) => (people ? surname(v, e) && v.length >= 4 : v.length >= 5)
    && [...(owners.get(v) ?? [])].every((a) => out.same(a, e.answer));
  // A word a quarter of the answers have says nothing about which one: "pittsburgh" among teams.
  out.generic = (w) => owners.get(w)?.size >= Math.max(3, 0.25 * answers);
  out.index = new Map(); // word -> the entries that have it, so matching by word looks only at those
  for (const e of out) for (const w of new Set(e.all)) (out.index.get(w) ?? out.index.set(w, []).get(w)).push(e);
  out.byLength = new Map(); // and the words by length and by first letter, to find typos and starts fast
  out.byFirst = new Map();
  for (const w of out.index.keys()) {
    (out.byLength.get(w.length) ?? out.byLength.set(w.length, []).get(w.length)).push(w);
    (out.byFirst.get(w[0]) ?? out.byFirst.set(w[0], []).get(w[0])).push(w);
  }
  entryCache.set(prompt, out);
  return out;
}
export const forgetEntries = (prompt) => entryCache.delete(prompt); // after adding answers to a prompt

// Edit distance from `a` to the closest start of `b` that is at least `from` characters long.
// "skateboard" is 0 edits from the first 10 letters of "skateboarding".
function levPrefix(a, b, from, max) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
      if (row[j] < low) low = row[j];
    }
    if (low > max) return max + 1; // giving up early: it can only grow from here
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
// Typos forgiven, by length of what was typed: one slip for 4 characters, 1 edit for 5–8, 2 for
// 9–15, 3 for 16–23 and 4 for 24+. Long answers have room for more mistakes and nothing nearby to
// land on by accident. (Looser limits on short words made real wrong answers score: Homewood as
// Morewood, Sociology as Psychology.)
const typoBudget = (n) => (n >= 24 ? 4 : n >= 16 ? 3 : n >= 9 ? 2 : n >= 5 ? 1 : n === 4 ? SLIP : 0);

// How far `q` is from `key`, or Infinity if it is not close enough to count.
// An unfinished answer counts as one edit and a half more than its typos, so a finished
// answer with a typo ("environmentalengineerin" → Environmental Engineering) beats a longer
// answer it happens to be the start of (Environmental Engineering Lab).
function distance(q, key) {
  const allowed = typoBudget(q.length);
  const d = lev(q, key, allowed);
  if (d <= allowed) return d;
  // Spelled the way it sounds: "jaysonlee" for Jason Li. Sounding nearly alike ("archeticure" for
  // Architecture) counts for less, so a plain typo of another answer wins: "sigma alpha epsilion"
  // is SAE, not Sigma Phi Epsilon.
  if (alike(q, key)) {
    const s = sound(q);
    const t = sound(key);
    const most = 0.35 * Math.max(q.length, key.length);
    const near = s === t ? 1.25 : s.length >= 5 && Math.abs(s.length - t.length) <= 1 && lev(s, t, 1) <= 1 ? 1.75 : Infinity;
    if (s.length >= 4 && near < Infinity && lev(q, key, most) <= most) return near;
  }
  if (q.length >= key.length || q.length < Math.ceil(PREFIX_SHARE * key.length)) return Infinity;
  if (key.length - q.length > MAX_MISSING(key)) return Infinity;
  const p = levPrefix(q, key, q.length - 1, typoBudget(q.length) - 1);
  return p <= typoBudget(q.length) - 1 ? p + 1.5 : Infinity;
}

// How far one typed word is from one word of an answer. Short words must match exactly.
// `last`: the last word typed may be unfinished, as when the clock ran out on "noah ka".
function wordDistance(w, v, last) {
  if (w === v) return 0;
  if (/\d/.test(w) || /\d/.test(v)) return Infinity;
  if (last && v.startsWith(w)) return 1.5;
  const allowed = w.length >= 9 ? 2 : w.length >= 6 ? 1 : w.length >= 4 ? SLIP : 0;
  const d = lev(w, v, allowed);
  if (d <= allowed) return d;
  if (sameRoot(w, v)) return 1;
  if (w.length < 4 || !alike(w, v)) return Infinity;
  const s = sound(w);
  const most = 0.35 * Math.max(w.length, v.length);
  return s.length >= 3 && s === sound(v) && lev(w, v, most) <= most ? 1.25 : Infinity;
}

// Matching word by word, in any order: "k circle" is Circle K, "CMU grappling club" is Grappling Club.
// Words may be missing when the rest is most of the answer and spelled right ("tartan links" for
// Tartan Links Golf Club, "weapons of mass destruction" for 79-145 Genocide and Weapons of Mass
// Destruction), or extra when the answer is most of what was typed ("seasonal depression" for
// Mental health, "fsl midnight breakfast"). "Heinz chapel" is mostly not Heinz Hall, and
// "heat the wheel" names two Buggy terms, so both miss.
// `soft`: typed words that may go unmatched without counting as extra: a room or floor number
// ("gates 6721", "wean 2nd") and a last word like "hall" or "club".
// Looser still when a typed word is one only this answer has (`all.only`): "pausch" for Randy Pausch,
// "simon hall" for Newell-Simon Hall, "japanese club" for Japanese Student Association. Extra words
// then count only if they belong to no other answer and at least two words matched: "pittsburgh
// roller derby" is Steel City Roller Derby, but "bug checking" is not Type checking.
function wordCost(typed, soft, e, all) {
  const used = new Set();
  let anchor = false;
  let swapped = false;
  let typos = 0;
  let matchedTyped = 0;
  let matchedAnswer = 0;
  const extra = [];
  typed.forEach((w, i) => {
    let best = Infinity;
    let at = -1;
    e.words.forEach((v, j) => {
      if (used.has(j)) return;
      const d = wordDistance(w, v, i === typed.length - 1 && typed.length > 1);
      if (d < best) [best, at] = [d, j];
    });
    if (at >= 0) {
      used.add(at);
      typos += best;
      if (best <= 1 && all.only(e.words[at], e)) anchor = true;
      // Words most answers here share say less about which answer it is: "booth" among Booth terms.
      matchedTyped += all.common(w) ? w.length / 2 : w.length;
      matchedAnswer += e.words[at].length;
    } else if (!soft.has(w) || /\d/.test(e.joined)) extra.push(w);
    else if (!/\d/.test(w) && !e.all.includes(w) && !(GROUP.has(w) && GROUP.has(e.all.at(-1)))) swapped = true;
  });
  // A kind-of-thing word the answer does not have: "simon hall" is Newell-Simon Hall, but "frick
  // park" is not the Frick Fine Arts Building, and "mudge courtyard" is not Mudge pond.
  if (swapped) anchor = false;
  if (!used.size || typos > 2) return Infinity;
  if (!extra.length && used.size === e.words.length) return 0.5 + typos;
  if (typos > 0 && (extra.length || typos > 1)) return Infinity;
  const missingShare = 1 - matchedAnswer / e.joined.length;
  if (!extra.length) {
    if (typos === 0 && missingShare <= (typed.length > 1 ? 0.4 : 0.35)) return 1.5 + 2 * missingShare;
    return anchor && typos <= 1 ? 2.6 + typos + missingShare : Infinity;
  }
  if (anchor && typos === 0) {
    const real = extra.filter((w) => !all.generic(w));
    const owned = real.some((w) => [...(all.owners.get(w) ?? [])].some((a) => !all.same(a, e.answer)));
    const letters = real.join('').length;
    if (!owned && used.size >= 2) return 3 + letters / (matchedTyped + letters);
  }
  // Extra words only around a whole answer of some length: "rpg writing" is not the course
  // Writing with AI, and "mount washington" is not Washington Plaza.
  if (used.size < e.all.length || e.joined.length < 8) return Infinity;
  const extraShare = 1 - matchedTyped / (matchedTyped + extra.join('').length);
  const elsewhere = extra.some((w) => [...(all.owners.get(w) ?? [])].some((a) => a !== e.answer));
  return extraShare < 0.45 && !elsewhere ? 2 + typos + 2 * extraShare : Infinity;
}

// Closer than this to the best answer, a different answer makes the guess too close to call.
const TOO_CLOSE = 0.3;

export function judge(prompt, input) {
  const q = norm(input);
  const all = entries(prompt);
  let hit = q && all.find((e) => e.key === q);
  let vague = false;
  if (!hit && q) {
    const typed = words(input);
    const soft = new Set(typed.filter((w) => /^\d+[a-z]{0,2}$/.test(w)));
    if (typed.length > 1 && (all.common(typed.at(-1)) || GROUP.has(typed.at(-1)))) soft.add(typed.at(-1)); // "spirit hall", "beeler ave", "japanese club"
    const core = typed.filter((w) => !soft.has(w));
    const coreSorted = [...core].sort().join('');
    const typedSorted = [...typed].sort().join(' ');
    const coreWords = [...core].sort().join(' ');
    // Near misses on the whole answer, but never on numbers: 15-112 and 15-122 are different courses.
    const whole = q.length >= MIN_FUZZY - 1 && !/\d/.test(q);
    const byWord = core.join('').length >= 4;
    const best = new Map(); // answer -> [cost, entry, loose]
    const partial = new Set(); // answers with every typed word in them: "james" among the Steelers
    const exact = new Set(); // ...spelled exactly: "industrial" among CMU's former names
    const keep = (e, d, loose) => d < (best.get(e.answer)?.[0] ?? Infinity) && best.set(e.answer, [d, e, loose]);
    if (whole) for (const e of all) if (!/\d/.test(e.key)) keep(e, distance(q, e.key), false);
    if (byWord) {
      // The answer words each typed word could be: itself, a typo of it, or the start of it.
      const near = new Map(core.map((t) => {
        // A whole word of some answer is not the start of a longer one: "democrats" is not Democratic.
        const found = new Set(all.index.has(t) ? [] : (all.byFirst.get(t[0]) ?? []).filter((v) => v.startsWith(t)));
        for (let n = t.length - 2; n <= t.length + 2; n++) for (const v of all.byLength.get(n) ?? []) if (wordDistance(t, v) < Infinity) found.add(v);
        return [t, found];
      }));
      // Worth a closer look: answers with every typed word in them, or whose words were all typed.
      const typedNear = new Set([...near.values()].flatMap((s) => [...s]));
      const seen = new Map();
      for (const t of core) for (const e of new Set([...near.get(t)].flatMap((v) => all.index.get(v)))) seen.set(e, (seen.get(e) ?? 0) + 1);
      for (const [e, n] of seen) {
        // ...or with a word only it has ("pittsburgh roller derby" for Steel City Roller Derby).
        if (!e.joined || (n < core.length && !e.words.every((v) => typedNear.has(v) || typed.includes(v))
          && !e.all.some((v) => typedNear.has(v) && all.only(v, e)))) continue;
        // Matching by word is loose unless the words are exactly the answer's, in any order.
        const same = typedSorted === e.allSorted || coreWords === e.allSorted;
        keep(e, same ? 0.1 : coreSorted === e.sorted ? 0.5 : wordCost(typed, soft, e, all), !same);
        if (core.every((t) => e.all.includes(t))) exact.add(e.answer);
        if (core.every((t) => e.all.some((v) => near.get(t).has(v)))) partial.add(e.answer);
      }
    }
    const ranked = [...best.values()].filter(([d]) => d < Infinity).sort((a, b) => a[0] - b[0]);
    const first = ranked[0];
    const second = first && ranked.find(([, e]) => !all.same(e.answer, first[1].answer)); // twins are one answer
    // "romer" is one edit from Romero and from Bomer: too close to call, so it misses. It is also
    // too close to call when what was typed is part of another answer too: "o'connor" for
    // Pittsburgh mayors could be Bob or Corey, and "industrial", one typo from Industries Hall,
    // is a word of three other former names.
    const close = second && second[0] - first[0] < TOO_CLOSE;
    const others = (set) => [...set].some((a) => !all.same(a, first[1].answer));
    const shared = first && (first[2] ? others(partial) : first[0] > 0 && !exact.has(first[1].answer) && others(exact));
    if (first && !close && !shared) hit = { ...first[1], fixed: true };
    else vague = Boolean(first) || partial.size > 1;
  }
  // `fixed`: matched only after correcting it (a typo, a missing word), so the game shows the answer it
  // became before painting it. An answer or alias typed as listed is never fixed.
  if (hit) {
    const out = { tier: hit.tier, answer: hit.answer, points: TIERS[hit.tier].points };
    if (hit.fixed) out.fixed = true;
    return out;
  }
  const miss = { tier: null, answer: input.trim(), points: 0 };
  // Close to more than one answer: the game can ask for more ("which James?") instead of a plain no.
  if (vague) miss.vague = true;
  return miss;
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

// No repeats within this many days: a prompt played on day d comes back on day d + NO_REPEAT_DAYS + 1 at the
// earliest. When the bank is too small for that (14 days of 6 CMU prompts needs 90 of them), the prompts
// that have waited longest (see below) are used instead.
export const NO_REPEAT_DAYS = 14;

// From this day on, prompts with more answers come back sooner: how long a prompt has waited is scaled by
// its weight, so a rich prompt returns after ~8-10 days and a thin one after ~15 (the no-repeat rule lets
// it back in then). Earlier days keep the plain rotation they were played with.
export const WEIGHTED_FROM = 14; // 2026-12-14
export const answerCount = (p) => TIER_ORDER.reduce((n, t) => n + [].concat(p[t] ?? []).length, 0);
// Coarse steps, so a few added answers rarely move a prompt (and with it every day after) to a new weight.
export function answerWeight(p) {
  const n = answerCount(p);
  return n < 30 ? 0.6 : n < 50 ? 0.8 : n < 80 ? 1 : n < 150 ? 1.3 : 1.6;
}

// The daily climbs from day 1 through `upto`, as an array of sets (index 0 is day 1). `picked` maps day
// numbers to an admin's hand-picked question texts (schedule.js): a day plays its picks first, in order,
// and the rest of its slots, like every automatic day, go to the prompts that have waited longest: first
// any not played in the last NO_REPEAT_DAYS days, then by days waited times answerWeight. Prompts not
// played yet go in a fixed seeded order. A pick counts as played on its day, so the automatic days
// around it steer clear of it. `retired` ({ q: day }, bank.js) takes a question out of play from that day on:
// days before it are left exactly as they were.
// shortcut: adding prompts reshuffles every day, past ones included; pin a schedule file once real players have archives.
export function dailySchedule(all, upto, picked = {}, retired = {}) {
  const byQ = new Map(all.map((p) => [p.q, p]));
  const split = all.some((p) => p.pgh) && all.filter((p) => !p.pgh).length >= ROUNDS - PGH_PER_SET;
  // `played` is a running count of plays, so prompts played the same day keep the order they were played in.
  const queue = (list, seed) => shuffle(list, mulberry32(seed))
    .map((p, rank) => ({ p, rank, weight: answerWeight(p), played: -Infinity, day: -Infinity }));
  const pools = split ? [queue(all.filter((p) => !p.pgh), 20261201), queue(all.filter((p) => p.pgh), 20261202)] : [queue(all, 20261201)];
  const entry = new Map(pools.flat().map((e) => [e.p, e]));
  const rotation = (a, b) => a.played - b.played || a.rank - b.rank;
  const next = (pool, n, taken, day) => {
    const free = pool.filter((e) => !taken.has(e.p) && !(retired[e.p.q] <= day));
    if (day >= WEIGHTED_FROM) {
      const rested = (e) => day - e.day > NO_REPEAT_DAYS;
      const waited = (e) => (e.day === -Infinity ? Infinity : (day - e.day) * e.weight);
      free.sort((a, b) => rested(b) - rested(a) || waited(b) - waited(a) || rotation(a, b));
    } else free.sort(rotation);
    return free.slice(0, n).map((e) => e.p);
  };
  const days = [];
  let plays = 0;
  for (let day = 1; day <= upto; day++) {
    const set = [...new Set((picked[day] ?? []).filter((q) => !(retired[q] <= day)).map((q) => byQ.get(q)).filter(Boolean))].slice(0, ROUNDS);
    const taken = new Set(set);
    if (set.length < ROUNDS) {
      const slot = Math.floor(mulberry32(day * 7919)() * ROUNDS);
      if (!split) set.push(...next(pools[0], ROUNDS - set.length, taken, day));
      else {
        const needPgh = set.some((p) => p.pgh) ? 0 : PGH_PER_SET;
        const fill = next(pools[0], ROUNDS - set.length - needPgh, taken, day);
        set.push(...fill);
        if (needPgh) set.splice(Math.max(slot, set.length - fill.length), 0, ...next(pools[1], needPgh, taken, day));
      }
    }
    for (const p of set) Object.assign(entry.get(p), { played: plays++, day });
    days.push(set);
  }
  return days;
}

export function dailyPrompts(all, day, picked = {}, retired = {}) {
  return dailySchedule(all, day, picked, retired)[day - 1];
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
  return `Mellion ${label} · climbed ${score} ft of ${max}\n${grid}\n${url}`;
}
