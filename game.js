import PROMPTS from './prompts.js';
import { createPainter } from './paint.js';
import { BUCKETS, bucketLabel, bucketOf, standing } from './scores.js';
import { mergeLearned } from './learned.js';
import { applyEdits, retired, inPlay } from './bank.js';
import { roundCard, dayCard, shareImage, canShareSheet } from './share-card.js';
import { STUDENT, SCOTTY, outlined } from './sprites.js';
import { CONTACT_EMAIL, MAX_MESSAGE, validContact } from './reports.js';
import { initAccount, saveDay, recordRun, suggestJoin } from './account.js';
import { showInlineBoard } from './board.js';
import { ROUNDS, SECONDS, TIERS, TIER_ORDER, MISS, judge, dayNumber, dailyPrompts, randomPrompts, shareText } from './logic.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const unlimited = params.has('unlimited');
const today = dayNumber(new Date());
const day = Math.min(Math.max(1, Math.floor(Number(params.get('day'))) || today), today); // ?day=N replays an archive day (whole days only: ?day=1.5 is day 1)
const label = unlimited ? '∞' : `#${day}`;
const saveKey = `ptf-day-${day}`;
// The daily climb is the same seven prompts for everyone, changing at local midnight. Unlimited never ends:
// prompts keep coming, in sets that are mostly CMU, without repeats until the bank runs out, until the player stops.
const prompts = unlimited ? [] : dailyPrompts(PROMPTS, day);
const seen = new Set();
let gone = {}; // questions the admin took out of the bank: { q: from day } (bank.js)
function promptFor(n) {
  while (unlimited && n >= prompts.length) {
    const bank = PROMPTS.filter((p) => inPlay(p, gone, today));
    let pool = bank.filter((p) => !seen.has(p));
    if (pool.length < ROUNDS * 2) { // the whole bank has been played: start over, but not with the last few
      seen.clear();
      prompts.slice(-ROUNDS).forEach((p) => seen.add(p));
      pool = bank.filter((p) => !seen.has(p));
    }
    for (const p of randomPrompts(pool)) { prompts.push(p); seen.add(p); }
  }
  return prompts[n];
}
const finished = () => !unlimited && results.length === ROUNDS;
const maxScore = () => (unlimited ? results.length : ROUNDS) * TIERS.scotty.points;

// One climb for the whole game, measured in feet: every point is a foot. Each answer's rarity decides how far that
// answer takes you; the top of Walking to the Sky is 700 ft (seven Mellions).
const CLIMB = ROUNDS * TIERS.scotty.points;
const heightOf = (score) => Math.min(1, score / CLIMB);
const MARKS = Array.from({ length: CLIMB / 100 }, (_, i) => (i + 1) * 100); // a marker every 100 ft
// How tall the climb is drawn: every 100 ft is this many screen heights, whatever the screen. A One in a
// Mellion carries you more than a screen up and a Plaid an eighth of one, so every answer visibly moves you.
// (Fitting all 700 ft into ~2 screens made a Mellion a third of a screen and a Plaid a few pixels.)
const SCREENS_PER_100FT = 1.25;
const TICK_FT = 10; // a small tick up the pole every 10 ft, so even a Plaid climbs past one
// Where the camera keeps the climber, as a fraction down the screen: at the base, just above the
// dock (rest, measured), rising toward the top (peak) so the result and the Fence fit underneath.
let rest = 0.62;
let peak = 0.35;
const TAKEOVER_EXTRA = 160; // the takeover's padding, the question above the Fence (up to 2 lines) and the row under it that holds the Next button
let cap = 1; // during a reveal: the lowest the climber may sit, so the result and the Fence never hide them
const cameraAt = (t) => Math.min(rest + (peak - rest) * t, cap);
// Slow on purpose: the climb and the paint are the show, and they cannot be skipped.
// By the feet climbed: a Plaid ~1.2s, a One in a Mellion ~2.5s, and never more than 4.5s (the end screen's climb).
const climbMs = (dist) => Math.min(4500, 1100 + 14 * dist * CLIMB);
const PAINT_ENTER = reduceMotion ? 0 : 450; // the Fence grows up from the bottom before the first bucket lands

let results = (!unlimited && load()) || [];
let timer = 0;
let deadline = 0;
let climbRun = 0;
let bounced = ''; // this round's last answer that was not on the list: the report form offers it as a suggestion
let fix = null; // { from, to }: the answer was corrected in the box (from what was typed, to the answer) and waits for a second Enter
// Scotty reacts to each answer from the score panel.
const MOOD = { freshman: 'idle', tryhard: 'idle', upper: 'wag', grad: 'wag', tenured: 'jump', scotty: 'jump' };
const BARK = { freshman: 'Hm.', tryhard: 'Ok.', upper: 'Nice!', grad: 'Ooh!', tenured: 'Wow!', scotty: 'Woof!!' };
let meT = 0; // climber's position along the pole, 0..1
let coat = null; // the Fence's current coat (a tier), shown on the little Fence on the Cut
let G = null; // current world geometry, rebuilt on resize

// Saved progress is only trusted if it is a list of at most 7 results the game could have written: anything
// else (an older format, a hand edit) would stop the page from loading, so it starts the day over instead.
function validResult(r) { // a function, not a const: load() runs before this part of the file
  return r !== null && typeof r === 'object' && Number.isFinite(r.points) && (r.tier === null || Object.hasOwn(TIERS, r.tier));
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    return Array.isArray(saved) && saved.length <= ROUNDS && saved.every(validResult) ? saved : null;
  } catch { return null; }
}
function save() {
  if (unlimited) return;
  try { localStorage.setItem(saveKey, JSON.stringify(results)); } catch { /* private mode: progress just isn't kept */ }
  lastSave = saveDay(day, withQuestions()); // signed in: the account keeps the day too (account.js; nothing happens without one)
}
let lastSave = null; // the account's copy of the game being saved: the end screen's leaderboard waits for it
// The answers with each one's question, so the server can judge them again before they go on a leaderboard.
const withQuestions = () => results.map((r, i) => ({ ...r, q: prompts[i]?.q }));
// The prompt on screen and when its clock runs out, by the wall clock: a reload mid-prompt picks up the same prompt
// with only the time that was left, not a fresh 25 seconds after reading the question. If the clock ran out while
// the page was closed, that prompt is a miss. (Daily only: unlimited keeps nothing.)
const liveKey = `ptf-live-${day}`;
function loadLive() {
  if (unlimited) return null;
  try {
    const live = JSON.parse(localStorage.getItem(liveKey));
    return Number.isInteger(live?.n) && Number.isFinite(live?.ends) ? live : null;
  } catch { return null; }
}
function saveLive(live) {
  if (unlimited) return;
  try { if (live) localStorage.setItem(liveKey, JSON.stringify(live)); else localStorage.removeItem(liveKey); } catch { /* private mode: a reload gives a fresh clock */ }
}
const total = () => results.reduce((s, r) => s + r.points, 0);
const best = () => heightOf(total()); // where the climb stands now
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== id));
  document.body.classList.toggle('revealing', id === 'reveal');
  document.body.classList.toggle('summing', id === 'summary'); // the end screen gets a big panel and its own pole
  document.body.classList.toggle('playing', id === 'play'); // the footer's links step aside while the clock runs
  $('clock-dog').hidden = id !== 'play';
  fitCamera();
}
// Stand the climber just above whatever panel is docked at the bottom.
function fitCamera() {
  if (!$('reveal').hidden) return; // the reveal keeps the framing it started with
  const top = document.querySelector('main .card').getBoundingClientRect().top - ($('clock-dog').hidden ? 0 : 38); // Scotty walks the top edge while the clock runs
  rest = Math.min(0.62, Math.max(0.45, (top - 8) / innerHeight));
  peak = 0.35;
  cap = 1;
  if (G) placeMe(meT, false);
}
// During a reveal, keep the climber above the grown Fence (small phones are tight).
function fitReveal() {
  const q = $('takeover-q').offsetHeight + 12; // the question above the Fence: measured, it can wrap to two or three lines
  const extra = TAKEOVER_EXTRA - 56 + q; // the rest is computed, not measured: the Fence is still collapsed
  cap = Math.max(0.2, (innerHeight - (G.fenceH + extra + 12)) / innerHeight);
  peak = Math.min(0.35, cap);
}

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}
function svgEl(tag, attrs = {}, text) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
}
const R = (x, y, width, height, cls) => svgEl('rect', { x, y, width, height, class: cls });

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Pixel sprites: one string per row, '.' is transparent, each run of a letter becomes one rect ---

const SPRITES = {
  stride: ['.hh..', '.hh..', '..#..', '.###.', '#.#.#', '..#..', '..#..', '.#.#.', '.#.#.', '#...#'],
  stand: ['.hh..', '.hh..', '..#..', '.###.', '.###.', '..#..', '..#..', '..#..', '.##..', '.#.#.'],
  cloud: ['....####......', '..#########.#.', '.############.', '##############'],
  puff: ['..####..', '.######.', '########'],
  // The figures on the lawn, heads tipped back to look up the pole (facing right); a child is shorter.
  gaze: ['..hh.', '.hh..', '..#..', '.###.', '#.#.#', '..#..', '..#..', '.#.#.', '.#.#.', '.#.#.'],
  child: ['.hh', 'hh.', '.#.', '###', '.#.', '#.#', '#.#'],
  tree: ['..###..', '.#####.', '#######', '#######', '.#####.', '...t...', '...t...', '...t...'],
};
const STATUE_COLORS = ['#ffd24a', '#6fc3ff', '#ffffff', '#6fe08f', '#ffa45c', '#c9a3ff'];
const PIXEL_CLASS = { '#': 'px-body', h: 'px-head', t: 'px-trunk', o: 'st-o', H: 'st-H', s: 'st-s', E: 'st-E', r: 'st-r', R: 'st-R', w: 'st-w', b: 'st-b', B: 'st-B', p: 'st-p', j: 'st-j', J: 'st-J', k: 'st-k' };

function sprite(rows, x0, y0, cls, s = 1) {
  const g = svgEl('g', cls ? { class: cls } : {});
  rows.forEach((row, y) => {
    for (const m of row.matchAll(/([^.])\1*/g)) {
      g.append(R(x0 + m.index * s, y0 + y * s, m[0].length * s, s, PIXEL_CLASS[m[1]]));
    }
  });
  return g;
}

function walker(cls) {
  const { s } = G;
  const g = svgEl('g', { class: `walker ${cls}` });
  g.append(sprite(SPRITES.stride, -2 * s, -10 * s, 'frame-a', s), sprite(SPRITES.stand, -2 * s, -10 * s, 'frame-b', s));
  return g;
}

const STUDENT_W = STUDENT.stand[0].length + 2;
const STUDENT_H = STUDENT.stand.length + 2;
function student() {
  const g = svgEl('g', { class: 'student' });
  const x0 = -Math.floor(STUDENT_W / 2);
  g.append(sprite(outlined(STUDENT.stride), x0, -STUDENT_H, 'frame-a'), sprite(outlined(STUDENT.stand), x0, -STUDENT_H, 'frame-b'));
  return g;
}

function scotty() {
  const svg = svgEl('svg', { viewBox: '0 0 18 11', 'shape-rendering': 'crispEdges' });
  const [tail, body, head] = ['tail', 'body', 'head'].map((cls) => svg.appendChild(svgEl('g', { class: cls })));
  SCOTTY.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    (ch === 'T' ? tail : x < 8 && y < 9 ? head : body).append(svgEl('rect', { x, y, width: 1.02, height: 1.02, class: `dog-${ch === 'T' ? 'k' : ch}` }));
  }));
  return svg;
}

// The altimeter: one colour, with a mark every 100 ft.
function buildRail() {
  document.documentElement.style.setProperty('--zones', 'var(--gold) 0 100%'); // shared with the end screen's pole
  $('rail-marks').replaceChildren(...MARKS.map((ft) => {
    const mark = el('span', 'rail-mark ft');
    mark.style.setProperty('--h', heightOf(ft));
    mark.append(el('b', '', String(ft)));
    return mark;
  }));
}

// --- The world: a zoomed-in campus about three screens tall. One art pixel is u screen pixels. ---

function layout() {
  const vw = innerWidth;
  const vh = innerHeight;
  const narrow = vw < 700;
  const u = Math.max(3, Math.round(Math.min(vw / 256, vh / 160)));
  const W = Math.ceil(vw / u);
  const H = Math.ceil(vh / u);
  const lawn = Math.round(H * (narrow ? 0.8 : 0.62)); // deep enough that the camera can lift the climber above a tall dock, or a phone's result panel
  const climb = Math.round((CLIMB / 100) * SCREENS_PER_100FT * H); // the pole's height: see SCREENS_PER_100FT
  const TH = Math.round(H * 0.36) + climb + lawn - Math.round(lawn * 0.1); // the top of the pole starts many screens out of view
  const ground = TH - lawn;
  const lean = Math.round(W * 0.04);
  const pole = [ // centre stage, leaning gently into the sky
    { x: Math.round(W / 2) - lean, y: ground + Math.round(lawn * 0.1) },
    { x: Math.round(W / 2) + lean, y: Math.round(H * 0.36) },
  ];
  G = { u, W, H, TH, lawn, ground, pole, narrow, s: 2, fs: Math.ceil(12 / u) };
  const root = document.documentElement;

  // The Fence takeover: as big as fits. Phones crop its ends so it still fills the screen.
  let p = narrow ? Math.min((vh * 0.28) / 66, (vw * 1.4) / 160) : Math.min((vh * 0.45) / 66, (vw * 0.92) / 160);
  p = Math.max(1, Math.min(p, (vh - 396) / 66)); // short screens: leave room for the HUD and the result
  if (p >= 3) p = Math.floor(p * 2) / 2; // half-pixel steps keep the pixel art even
  root.style.setProperty('--fence-w', `${Math.round(160 * p)}px`);
  G.fenceH = Math.round(66 * p);
  // The height rail hangs below the title on phones, and always stops above the dock, the result and the Fence.
  root.style.setProperty('--rail-top', `${narrow ? Math.round(document.querySelector('.hud-title').getBoundingClientRect().bottom) + 12 : Math.round(document.querySelector('.hud').getBoundingClientRect().top) + 16}px`); // below the news strip, if it's showing
  root.style.setProperty('--rail-bottom', `${Math.round(Math.max(66 * p + TAKEOVER_EXTRA + 20, vh * 0.46 + 44))}px`);

  buildWorld();
  fitCamera();
  placeMe(meT, false);
}

function buildWorld() {
  const { W, H, TH, u, lawn, ground, pole, narrow, s, fs } = G;
  const rand = mulberry32(1900); // CMU's founding year: the same campus every load
  const world = $('world');
  world.setAttribute('viewBox', `0 0 ${W} ${TH}`);
  world.style.width = `${W * u}px`;
  world.style.height = `${TH * u}px`;

  // Sky: deep blue up high, fading to the light blue horizon over campus.
  const sky = svgEl('g');
  const top = [22, 36, 90];
  const low = [169, 212, 244];
  const bands = 16;
  for (let i = 0; i < bands; i++) {
    const k = i / (bands - 1);
    const c = top.map((v, j) => Math.round(v + (low[j] - v) * k ** 1.4));
    sky.append(svgEl('rect', { x: 0, y: Math.floor((ground * i) / bands), width: W, height: Math.ceil(ground / bands) + 1, fill: `rgb(${c})` }));
  }
  const stars = svgEl('g', { class: 'stars' });
  const night = Math.round(ground * 0.45); // stars come out over the upper sky, thinning as it lightens
  for (let i = 0, n = Math.round((W / 3) * (night / H)); i < n; i++) stars.append(R(Math.floor(rand() * W), Math.floor(night * rand() ** 1.6), 1, 1));

  const sun = svgEl('g', { class: 'sun' });
  const r = Math.max(5, Math.round(H * (narrow ? 0.03 : 0.05)));
  const [cx, cy] = [Math.round(W * (narrow ? 0.86 : 0.9)), TH - Math.round(H * 0.72)];
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.round(Math.sqrt(r * r - dy * dy));
    sun.append(R(cx - half, cy + dy, half * 2 + 1, 1));
  }

  // Clouds at every height, so a climb flies past them.
  const clouds = svgEl('g');
  for (let i = 0, n = Math.round(TH / (narrow ? 34 : 26)); i < n; i++) {
    const big = rand() > 0.4;
    const c = sprite(big ? SPRITES.cloud : SPRITES.puff, -40, Math.round(H * 0.5 + rand() * (ground - H * 0.8)), 'cloud', big ? 2 : 3);
    const dur = 70 + rand() * 80;
    c.style.cssText = `--dx:${W + 60}px; animation-duration:${dur}s; animation-delay:-${rand() * dur}s; animation-timing-function:steps(${W + 60})`;
    clouds.append(c);
  }

  const hills = svgEl('g', { class: 'hills' });
  for (let x = 0; x < W; x += 2) {
    const t = ground - 22 - Math.round(9 * Math.sin(x / 31) + 5 * Math.sin(x / 11 + 2));
    hills.append(R(x, t, 2, ground - t));
  }

  // A Gothic tower on the skyline: the Cathedral of Learning, visible across Schenley Park.
  const tower = svgEl('g', { class: 'far' });
  const tx = Math.round(W * (narrow ? 0.16 : 0.2));
  let ty = ground - 18;
  for (const [w, h] of [[16, 10], [12, 22], [10, 16], [8, 10], [6, 6], [4, 4], [2, 3]]) {
    ty -= h;
    tower.append(R(tx - w / 2, ty, w, h));
  }

  const town = svgEl('g');
  for (let x = -4, k = 0; x < W; k++) {
    const bw = 12 + Math.floor(rand() * 20);
    const bh = 10 + Math.floor(rand() * Math.min(24, H * 0.18));
    const y = ground - bh;
    town.append(R(x, y, bw, bh, `bldg b${k % 2}`), R(x - 1, y, bw + 2, 2, 'roof'));
    if (k % 5 === 2) for (let i = 0; i < 6; i++) town.append(R(x + Math.floor(bw / 2) - (6 - i), y - i - 1, (6 - i) * 2, 1, 'roof'));
    for (let wy = y + 4; wy < ground - 3; wy += 5) {
      for (let wx = x + 2; wx < x + bw - 3; wx += 4) if (rand() > 0.3) town.append(R(wx, wy, 2, 2, 'win'));
    }
    x += bw + Math.floor(rand() * 3);
  }

  const trees = svgEl('g', { class: 'tree' });
  for (const f of narrow ? [0.3, 0.9] : [0.33, 0.5, 0.78, 0.95]) trees.append(sprite(SPRITES.tree, Math.round(W * f), ground - 7 * s * 2, '', s * 2));

  const lawnG = svgEl('g');
  lawnG.append(R(0, ground, W, lawn, 'grass'), R(0, ground, W, 1, 'grass-hi'), R(0, ground + Math.round(lawn * 0.32), W, 3, 'walkway'), R(0, ground + Math.round(lawn * 0.7), W, 2, 'walkway'));
  for (let i = 0; i < W / 2; i++) lawnG.append(R(Math.floor(rand() * W), ground + 2 + Math.floor(rand() * (lawn - 3)), 1, 1, 'tuft'));

  // The real Fence, small, out on the Cut. It wears whatever coat you painted last.
  const fw = Math.min(64, Math.round(W * 0.3));
  const fh = Math.round(fw * 0.42);
  const fx = narrow ? 4 : Math.round(W * 0.12);
  const fy = ground + Math.round(lawn * 0.14) - fh;
  const post = Math.max(3, Math.round(fw * 0.09));
  const cut = svgEl('g', { id: 'cut-fence' });
  cut.append(R(fx + 2, fy + fh, fw - 2, 2, 'cut-shadow'));
  cut.append(R(fx, fy + Math.round(fh * 0.16), fw, Math.round(fh * 0.62), 'cut-coat'));
  for (const k of [0.08, 0.5, 0.92]) cut.append(R(Math.round(fx + fw * k - post / 2), fy, post, fh, 'cut-coat'));
  cut.style.setProperty('--coat', coat ? `var(--${coat})` : 'var(--fence-base)');

  // Walking to the Sky
  // A thick steel pole with a dark outline, so it reads against the sky and the buildings alike.
  const half = s + 1;
  let polePath = '';
  let edge = '';
  let shine = '';
  for (let y = pole[1].y; y <= pole[0].y; y++) {
    const x = Math.round(along((pole[0].y - y) / (pole[0].y - pole[1].y)).x);
    edge += `M${x - half - 1} ${y}h${2 * half + 3}v1h-${2 * half + 3}z`;
    polePath += `M${x - half} ${y}h${2 * half + 1}v1h-${2 * half + 1}z`;
    shine += `M${x - 1} ${y}h2v1h-2z`;
  }
  const [base, tip] = pole;
  const poleG = svgEl('g');
  poleG.append(
    svgEl('path', { class: 'pole-edge', d: edge }), svgEl('path', { class: 'pole', d: polePath }), svgEl('path', { class: 'pole-shine', d: shine }),
    R(tip.x - half - 1, tip.y - 1, 2 * half + 3, 1, 'pole-edge'), // capped at the top
    R(base.x - 12, base.y - 2, 25, 6, 'pole-edge'), R(base.x - 11, base.y - 1, 23, 4, 'plinth'), R(base.x - 11, base.y - 1, 23, 1, 'plinth-hi'), // and set in a concrete footing
  );

  // A sign every 100 ft up the pole.
  const signs = svgEl('g', { class: 'signs' });
  for (let ft = TICK_FT; ft < CLIMB; ft += TICK_FT) {
    if (ft % 100 === 0) continue; // the 100 ft signs below
    const m = along(heightOf(ft));
    signs.append(R(Math.round(m.x) + s + 2, Math.round(m.y), ft % 50 ? 4 : 6, 1, 'tick'));
  }
  for (const ft of MARKS) {
    const m = along(heightOf(ft));
    const [x, y] = [Math.round(m.x) + s + 2, Math.round(m.y)];
    const name = `${ft} FT`;
    const w = name.length * fs + 4;
    signs.append(R(x, y - 1, 4, 2, 'tick'), svgEl('rect', { x: x + 4, y: y - fs / 2 - 2, width: w, height: fs + 4, class: 'plate ft' }));
    signs.append(svgEl('text', { x: x + 6, y: y + fs / 2, 'font-size': fs }, name));
  }

  // As at CMU: seven figures walk up the pole and three stand on the ground below, watching them go.
  const statues = svgEl('g');
  for (const t of [0.07, 0.2, 0.33, 0.46, 0.6, 0.74, 0.88]) {
    const p = along(t);
    const w = walker('statue');
    w.style.color = STATUE_COLORS[statues.childElementCount % STATUE_COLORS.length]; // the real figures are painted, life-size people
    w.setAttribute('transform', `translate(${Math.round(p.x)} ${Math.round(p.y)})`);
    statues.append(w);
  }
  const foot = along(0);
  for (const [dx, dy, kind, flip] of [[-9, 1, 'gaze', false], [8, 2, 'gaze', true], [13, 0, 'child', true]]) {
    const rows = SPRITES[kind];
    const w = svgEl('g', { class: 'walker statue watcher' });
    w.append(sprite(rows, -Math.floor(rows[0].length / 2) * s, -rows.length * s, '', s));
    w.style.color = STATUE_COLORS[statues.childElementCount % STATUE_COLORS.length];
    w.setAttribute('transform', `translate(${Math.round(foot.x + dx * s)} ${Math.round(foot.y + dy)})${flip ? ' scale(-1 1)' : ''}`); // each faces the pole
    statues.append(w);
  }

  const me = student();
  me.id = 'me';
  me.append(svgEl('text', { y: -STUDENT_H - 3, 'text-anchor': 'middle', 'font-size': fs }, 'YOU'));

  world.replaceChildren(sky, stars, sun, clouds, hills, tower, town, lawnG, cut, trees, poleG, signs, statues, me);
}

function along(t) {
  const [a, b] = G.pole;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

// Moves the climber, and the camera with it: the whole world scrolls so the climber stays in view.
function placeMe(t, striding) {
  const p = along(t);
  placeAt(p.x, p.y, t, striding);
}
// The climber at any point (on the pole, or in the air), with the camera, the altimeter and the feet counter
// following height t. pose adds a rotation or a squash about the feet.
function placeAt(px, py, t, striding, pose = '') {
  const [x, y] = [Math.round(px), Math.round(py)]; // snap to the pixel grid
  $('me').setAttribute('transform', `translate(${x} ${y})${pose}`);
  $('me').classList.toggle('striding', striding);
  const cam = Math.min(Math.max(y - Math.round(G.H * cameraAt(t)), 0), G.TH - G.H);
  $('world').style.transform = `translate3d(0, ${-cam * G.u}px, 0)`;
  $('feet').textContent = Math.round(t * CLIMB); // every point is a foot
  $('rail').style.setProperty('--t', Math.round(t * 100) / 100);
}

function climbTo(target, done, dur = climbMs(Math.abs(target - meT))) {
  const run = ++climbRun;
  const from = meT;
  if (reduceMotion || from === target) {
    meT = target;
    placeMe(meT, false);
    done?.();
    return;
  }
  const up = target > from;
  const start = performance.now();
  let lastStep = 0;
  const step = (now) => {
    if (run !== climbRun) return;
    const k = Math.min(1, (now - start) / dur);
    meT = from + (target - from) * (1 - Math.cos(Math.PI * k)) / 2; // eases off the ground and into the tier
    const n = Math.floor((now - start) / 170);
    placeMe(meT, k < 1 && n % 2 === 0);
    if (up && k < 1 && n !== lastStep) {
      lastStep = n;
      sfx.step(meT); // footsteps that rise in pitch as you climb
    }
    if (k < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

// Between prompts the climber leaps off Walking to the Sky in an arc, tumbling on a big drop, and lands at the base.
function jumpDown() {
  const run = ++climbRun;
  const from = meT;
  if (reduceMotion || from === 0) {
    meT = 0;
    placeMe(0, false);
    return;
  }
  const { s, W } = G;
  const p0 = along(from);
  const base = along(0);
  const top = along(1);
  const dur = 700 + 1300 * from; // the pole is many screens tall now: a long fall gets a little longer
  const hop = 8 * s + 10 * s * from; // the spring off the pole
  const swing = W * (0.08 + 0.1 * from); // out over the lawn, away from the pole
  const spins = from > 0.55 ? 1 : 0; // a flip on the big drops
  const start = performance.now();
  sfx.jump();
  const step = (now) => {
    if (run !== climbRun) return;
    const k = Math.min(1, (now - start) / dur);
    const x = p0.x + (base.x - p0.x) * k + swing * Math.sin(Math.PI * k);
    const y = p0.y + (base.y - p0.y) * k * k - 4 * hop * k * (1 - k); // up off the pole, then falling faster and faster
    meT = Math.min(1, Math.max(0, (base.y - y) / (base.y - top.y)));
    if (k < 1) {
      placeAt(x, y, meT, true, spins ? ` rotate(${Math.round(360 * k)} 0 ${-Math.round(STUDENT_H / 2)})` : '');
      requestAnimationFrame(step);
      return;
    }
    meT = 0;
    sfx.thud();
    const landed = performance.now();
    const squash = (now2) => { // a quick squash on landing, then standing
      if (run !== climbRun) return;
      const q = Math.min(1, (now2 - landed) / 220);
      const d = Math.sin(Math.PI * q) * 0.25;
      placeAt(base.x, base.y, 0, false, q < 1 ? ` scale(${(1 + d).toFixed(3)} ${(1 - d).toFixed(3)})` : '');
      if (q < 1) requestAnimationFrame(squash);
    };
    requestAnimationFrame(squash);
  };
  requestAnimationFrame(step);
}

function floatPoints(r) {
  if (!r.points || reduceMotion) return;
  const p = along(meT);
  const pop = svgEl('text', { class: `float ${r.tier}`, x: Math.round(p.x) + 5 * G.s, y: Math.round(p.y) - 6 * G.s, 'font-size': G.fs * 2 }, `+${r.points}`);
  pop.addEventListener('animationend', () => pop.remove());
  $('world').append(pop);
}

// --- The Fence takeover: buckets of the new tier's color land on the previous coat (paint.js) ---

const painter = createPainter({ fence: $('fence'), wet: $('wet-path'), inside: $('paint-in'), outside: $('paint-out'), sparks: $('splats') });
const coatColor = (tier) => (tier ? `var(--${tier})` : 'var(--fence-base)');

// What gets written on the Fence: the tier, the answer and the points, sized to fit the rail.
// Press Start 2P is monospace and one em wide, so a line of n characters at size s is n * s wide.
// A miss gets its own lines (Miss, what was typed, +0), so it never wears an earlier round's result.
function fenceLines(r) {
  if (!r) return [{ text: 'Paint me', y: 34, size: 9 }];
  const room = Math.min(146, (innerWidth / G.fenceH) * 66 - 10); // phones crop the Fence's ends
  const fit = (text, most) => Math.min(most, Math.floor((room / text.length) * 10) / 10);
  const name = r.tier ? TIERS[r.tier].name : MISS.name;
  const points = `+${r.points} FT`;
  const answer = r.answer || 'No answer';
  let rows = [answer];
  if (fit(answer, 10) < 6 && answer.includes(' ')) { // a long answer wraps at the space nearest its middle
    const mid = answer.length / 2;
    const at = [...answer.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    rows = [answer.slice(0, at), answer.slice(at + 1)];
  }
  if (rows.length === 1) return [{ text: name, y: 20, size: fit(name, 6) }, { text: rows[0], y: 34, size: fit(rows[0], 10) }, { text: points, y: 46, size: 7 }];
  const size = Math.min(...rows.map((t) => fit(t, 8)));
  return [{ text: name, y: 18, size: fit(name, 5) }, { text: rows[0], y: 28, size }, { text: rows[1], y: 29 + size, size }, { text: points, y: 47, size: 6 }];
}

function setLabel(id, lines) {
  $(id).replaceChildren(...lines.flatMap(({ text, y, size }) => ['shadow', ''].map((cls, i) => {
    const t = svgEl('text', { x: 81 - i, y: y + 1 - i, 'text-anchor': 'middle', class: cls }, text.toUpperCase());
    t.style.fontSize = `${size}px`;
    return t;
  })));
}

// `last` is the result whose coat the Fence is wearing (null: bare wood).
function setFence(last) {
  coat = last?.tier;
  $('cut-fence')?.style.setProperty('--coat', coatColor(coat));
  $('old-coat').style.fill = coatColor(coat);
  setLabel('old-label', fenceLines(last));
  $('old-label').classList.toggle('bare', !coat); // dark lettering on bare wood
  painter.reset();
}

// Always animates: reduced motion gets one short, splash-free pass. A miss only shakes a few flakes loose.
// The coat carries the result: the tier, the answer and the points appear as the paint lands.
function paintCoat(r, last, done) {
  const tier = r.tier;
  setFence(last);
  if (!tier) { // a miss: bare wood with the miss written on it, not the coat (and answer) of an earlier round
    $('old-coat').style.fill = coatColor(null);
    setLabel('old-label', fenceLines(r));
    $('old-label').classList.add('bare');
  }
  $('fence').classList.remove('gem', 'thud');
  $('new-coat').style.fill = coatColor(tier);
  setLabel('new-label', tier ? fenceLines(r) : []);
  $('reveal-note').textContent = tier ? '' : `${MISS.name} · +0 · The clock beat you to it.`;
  $('takeover').classList.add('up');
  painter.paint({
    color: tier ? coatColor(tier) : null,
    flake: coatColor(null), // a miss only ever shows bare wood
    reduce: reduceMotion,
    delay: PAINT_ENTER,
    on: { throw: (small) => sfx.splash(small) },
  }, () => {
    if (tier) {
      sfx.painted(tier);
      coat = tier; // the little Fence on the Cut takes the new coat too
      $('cut-fence').style.setProperty('--coat', coatColor(tier));
      // The only flourish: the Fence takes the weight of the wet coat with a jolt (a bigger one for the gem).
      void $('fence').getBoundingClientRect();
      $('fence').classList.add(tier === 'scotty' ? 'gem' : 'thud');
      try { navigator.vibrate?.(tier === 'scotty' ? [40, 60, 80] : 30); } catch { /* no haptics here */ }
    }
    done();
  });
}

// --- Sound: tiny synthesized chiptune effects, no audio files ---

const SOUND_KEY = 'ptf-sound';
let soundOn = true;
try { soundOn = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* private mode: default on */ }
let actx = null;
let noiseBuf = null;

function audio() {
  if (!soundOn) return null;
  try {
    actx ??= new AudioContext();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  } catch {
    return null; // no Web Audio: play silently
  }
}
function beep(freq, dur, { type = 'square', vol = 0.05, at = 0, to } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function hiss(dur, { vol = 0.05, freq = 2000, at = 0 } = {}) {
  const a = audio();
  if (!a) return;
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = a.currentTime + at;
  const src = a.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(freq, t);
  f.frequency.linearRampToValueAtTime(freq * 1.5, t + dur); // the swish brightens across the stroke
  f.Q.value = 0.9;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.15);
  g.gain.linearRampToValueAtTime(vol * 0.7, t + dur * 0.8);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
  src.stop(t + dur + 0.05);
}
const NOTE = (semis) => 523.25 * 2 ** (semis / 12); // C5 and up
const sfx = {
  tick: () => beep(880, 0.06, { vol: 0.03 }),
  nope: () => beep(150, 0.2, { type: 'sawtooth', vol: 0.04, to: 95 }),
  go: () => beep(392, 0.12, { vol: 0.04, to: 784 }),
  miss: () => beep(330, 0.6, { type: 'triangle', vol: 0.07, to: 110 }),
  step: (t) => beep(180 + 620 * t, 0.07, { type: 'triangle', vol: 0.06 }),
  jump: () => { beep(260, 0.18, { type: 'triangle', vol: 0.05, to: 620 }); hiss(0.5, { vol: 0.025, freq: 900, at: 0.1 }); }, // a spring, then the wind
  thud: () => beep(110, 0.16, { type: 'triangle', vol: 0.08, to: 50 }),
  land(tier) { // the rarer the tier, the longer the arpeggio
    const rank = TIER_ORDER.indexOf(tier);
    [0, 4, 7, 12, 16, 19, 24].slice(0, rank + 2).forEach((n, i) => beep(NOTE(n), 0.16, { vol: 0.045, at: i * 0.09 }));
    if (tier === 'scotty') [24, 28, 31, 36].forEach((n, i) => beep(NOTE(n), 0.3, { type: 'triangle', vol: 0.05, at: 0.7 + i * 0.12 }));
  },
  splash(small) { // a wet slap: a low thud under a short burst of noise
    beep(small ? 190 : 120, 0.12, { type: 'triangle', vol: small ? 0.05 : 0.08, to: 55 });
    hiss(small ? 0.12 : 0.22, { vol: small ? 0.04 : 0.07, freq: 700 + Math.random() * 600 });
  },
  painted: () => { beep(90, 0.18, { type: 'triangle', vol: 0.09, to: 45 }); beep(NOTE(12), 0.12, { vol: 0.04 }); beep(NOTE(19), 0.25, { vol: 0.04, at: 0.1 }); }, // a thud, then two notes
};

function setSound(on, keep = true) {
  soundOn = on;
  $('sound').setAttribute('aria-pressed', String(on));
  $('sound').textContent = on ? 'SFX on' : 'SFX off';
  if (keep) try { localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch { /* not kept */ }
}

// --- Rounds ---

function renderPips() {
  $('rail').style.setProperty('--peak', best()); // a line on the rail at the day's best height
  const from = unlimited ? Math.max(0, results.length - (ROUNDS - 1)) : 0; // unlimited: the last six rounds and this one
  $('pips').replaceChildren(...Array.from({ length: ROUNDS }, (_, k) => from + k).map((i) =>
    el('li', i < results.length ? `pip ${results[i].tier ?? 'miss'}` : i === results.length && !$('play').hidden ? 'pip current' : 'pip')));
}
const roundLabel = (n) => (unlimited ? `Prompt ${n} · ∞` : `Prompt ${n} of ${ROUNDS}`);

// Anonymous play stats (stats.js, shown on the admin page): a random id to count unique players, what was
// typed, timings and results. Nothing else about the player is sent; failures are silent.
const PID_KEY = 'mellion-pid';
let pid = '';
try { pid = localStorage.getItem(PID_KEY) || ''; } catch { /* private mode: a new id per visit */ }
if (!/^[a-z0-9]{8,40}$/.test(pid)) {
  pid = (crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 32);
  try { localStorage.setItem(PID_KEY, pid); } catch { /* not kept */ }
}
function track(ev) {
  try {
    fetch('./api/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pid, mode: unlimited ? 'unlimited' : 'daily', ...ev }), keepalive: true }).catch(() => {});
  } catch { /* stats are optional */ }
}
let runStart = 0; // when this page's first round began, for the game's length
const elapsed = () => Math.round((performance.now() - (deadline - SECONDS * 1000)) / 1000); // seconds into this prompt
function trackFinish() {
  if (results.length) track({ type: 'finish', score: total(), rounds: results.length, ms: runStart ? Date.now() - runStart : 0 });
}

function startRound() {
  if (!runStart) runStart = Date.now();
  const n = results.length;
  const live = loadLive();
  const resumed = live?.n === n; // this prompt was already on screen before a reload: its clock kept running
  if (!n && !resumed) track({ type: 'start' });
  painter.reset(); // stop a coat that is still going on
  $('takeover').classList.remove('up');
  $('round').textContent = roundLabel(n + 1);
  $('prompt').textContent = promptFor(n).q;
  $('answer').value = '';
  $('nope').textContent = '';
  bounced = '';
  fix = null;
  $('nope').classList.remove('fix');
  $('paint').disabled = true;
  $('hud').dataset.mood = 'idle';
  $('bark').textContent = '';
  show('play');
  renderPips();
  $('answer').focus();
  const ends = resumed ? live.ends : Date.now() + SECONDS * 1000;
  if (!resumed) saveLive({ n, ends });
  deadline = performance.now() + Math.min(SECONDS * 1000, Math.max(0, ends - Date.now()));
  tick();
  timer = setInterval(tick, 100);
}

function tick() {
  const left = Math.max(0, (deadline - performance.now()) / 1000);
  const secs = Math.ceil(left);
  if (secs <= 5 && secs > 0 && String(secs) !== $('clock').textContent) sfx.tick(); // the last five seconds count down
  $('clock').textContent = secs;
  const segs = Math.ceil((left / SECONDS) * 25); // drains one segment at a time
  $('bar').style.width = `${segs * 4}%`;
  $('clock-dog').style.setProperty('--p', segs / 25);
  $('clock-dog').classList.toggle('step', segs % 2 === 1);
  if (left === 0) submit(); // time's up: whatever is typed counts, if it is on the list
}

// Only answers on the list can be painted; anything else is bounced back while the clock keeps running.
// An answer that only counts once corrected (a typo, a missing word) is first shown corrected in the box; a second
// Enter paints it, typing changes it, and Escape puts back what was typed.
function tryAnswer() {
  const r = judge(prompts[results.length], $('answer').value);
  if (r.fixed && $('answer').value !== fix?.to) {
    fix = { from: $('answer').value.trim(), to: r.answer };
    $('answer').value = r.answer;
    $('nope').textContent = `Did you mean “${r.answer}”? Press Enter to paint it, or keep typing.`;
    $('nope').classList.add('fix');
    $('answer').setSelectionRange(r.answer.length, r.answer.length);
    return;
  }
  if (!r.tier) {
    sfx.nope();
    bounced = $('answer').value.trim();
    track({ type: 'answer', q: prompts[results.length].q, text: bounced, result: 'bounce', secs: elapsed() });
    $('nope').textContent = 'Not on the list. Try another answer.';
    $('answer').classList.remove('shake');
    void $('answer').offsetWidth; // restart the shake
    $('answer').classList.add('shake');
    $('answer').select();
    return;
  }
  submit();
}

function submit() {
  if ($('play').hidden) return;
  clearInterval(timer);
  $('answer').blur(); // drops the phone keyboard so the reveal has room
  const p = prompts[results.length];
  const last = results.findLast((x) => x.tier);
  const r = { ...judge(p, $('answer').value), gem: p.scotty.split('|')[0] };
  if (bounced) r.tried = bounced;
  results.push(r);
  // What the player typed, not the correction it became, so the stats show what autocorrect fixed.
  const typed = fix && $('answer').value === fix.to ? fix.from : $('answer').value.trim();
  delete r.fixed;
  track({ type: 'answer', q: p.q, text: typed, result: r.tier ?? 'miss', secs: elapsed() });
  save();
  saveLive(null); // answered: a reload now goes on to the next prompt
  if (finished()) trackFinish(); // counted now, not on "See your climb": a reload before that click would lose it

  // The score and the round's paw update at once; the tier, answer and points are painted onto the Fence.
  const tier = r.tier ? TIERS[r.tier] : MISS;
  $('reveal-round').textContent = roundLabel(results.length);
  $('reveal-prompt').textContent = p.q;
  $('takeover-q').textContent = p.q; // the question stays in view above the Fence
  $('reveal-tier').textContent = tier.name;
  $('reveal-answer').textContent = r.answer ? `“${r.answer}”` : '(no answer)';
  $('reveal-points').textContent = `+${r.points}`;
  $('reveal-blurb').textContent = r.tier ? tier.blurb : 'The clock beat you to it.';
  $('next').textContent = finished() ? 'See your climb' : 'Next prompt';
  $('score').textContent = total();
  show('reveal');
  fitReveal();
  renderPips();

  $('next').disabled = true; // no moving on until the climb and the paint have played out
  $('hud').dataset.mood = r.tier ? 'watch' : 'sad';
  $('bark').textContent = r.tier ? '' : 'Grr..';
  if (r.tier) sfx.go();
  else sfx.miss();
  climbTo(best(), () => { // up by this answer's points, from wherever the last one left you (a miss stays put)
    if (r.tier) {
      sfx.land(r.tier);
      $('hud').dataset.mood = MOOD[r.tier];
      $('bark').textContent = BARK[r.tier];
    }
    floatPoints(r);
    paintCoat(r, last, () => {
      $('next').disabled = false;
      $('next').focus();
    });
  });
}

// The end screen's pole: the corner rail enlarged, with a line every 100 ft. A numbered chip, in that answer's
// rarity colour, marks how high you had climbed after each prompt.
function buildClimb() {
  const track = el('div', 'climb-track');
  const level = (h, cls, name, points, rounds) => {
    const row = el('div', `climb-level ${cls}`);
    row.style.setProperty('--h', h);
    const chips = el('span', 'climb-chips');
    chips.append(...rounds.map((n) => el('b', 'climb-chip', n)));
    row.append(chips, el('span', 'climb-tick'));
    if (name) row.append(el('span', 'climb-name', name), el('span', 'climb-points', points));
    return row;
  };
  // After each prompt: the running height, grouped when a miss left it where it was. A long unlimited run skips them.
  const steps = new Map();
  let run = 0;
  if (results.length <= ROUNDS) results.forEach((r, n) => {
    run += r.points;
    const h = heightOf(run);
    const at = steps.get(h) ?? steps.set(h, { tier: r.tier ?? 'miss', rounds: [] }).get(h);
    at.rounds.push(n + 1);
    if (r.tier) at.tier = r.tier;
  });
  track.append(el('div', 'climb-fill'), el('div', 'climb-you'));
  let shift = 0;
  $('climb').replaceChildren(track,
    level(0, 'miss', '', '', []), // the lawn: just the line
    ...MARKS.map((ft) => level(heightOf(ft), 'ft', `${ft} ft`, '', [])),
    ...[...steps].map(([h, s], i, all) => { // chips that would overlap the one below step sideways
      const row = level(h, `step ${s.tier}`, '', '', s.rounds);
      shift = i && h - all[i - 1][0] < 0.08 ? (shift + 1) % 3 : 0;
      row.style.setProperty('--shift', shift);
      return row;
    }));
  $('climb').style.setProperty('--t', finalHeight()); // filled to the final score, where you stand on the sculpture
  $('climb').setAttribute('role', 'img');
  $('climb').setAttribute('aria-label', `You climbed ${total()} feet. ${results.map((r, n) => `Round ${n + 1}: ${r.tier ? TIERS[r.tier].name : MISS.name}`).join('. ')}.`);
}

// The day's finished games as a histogram, 50 points to a bar, with this player's bar marked.
// The first visit adds this game to the count; later visits (a reload) only read it.
const SENT_KEY = `ptf-sent-${day}`;
async function loadDistribution(score) {
  let sent = false;
  try { sent = localStorage.getItem(SENT_KEY) === '1'; } catch { /* private mode: counted once per page load */ }
  const res = sent
    ? await fetch(`./api/scores?day=${day}`)
    : await fetch('./api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day, score }) });
  if (!res.ok) throw new Error(`scores: ${res.status}`);
  const d = await res.json();
  if (!Array.isArray(d.buckets) || d.buckets.length !== BUCKETS) throw new Error('scores: unexpected shape');
  try { localStorage.setItem(SENT_KEY, '1'); } catch { /* not kept */ }
  if (!d.buckets[bucketOf(score)]) { // this game is real even if the store has forgotten it
    d.buckets[bucketOf(score)] = 1;
    d.total += 1;
  }
  return d;
}

function drawDistribution(d, score) {
  const { mine, others, percent } = standing(d, score);
  const most = Math.max(...d.buckets);
  const people = (n) => `${n} ${n === 1 ? 'player' : 'players'}`;
  $('dist-line').textContent = others === 0
    ? "You're the first to finish today. Check back as more people play."
    : `You scored higher than ${percent}% of the ${others === 1 ? 'one other player' : `${others} other players`} so far.`;
  const idle = `${people(d.total)} so far today · 50 points per bar`;
  $('dist-read').textContent = idle;
  $('dist-bars').replaceChildren(...d.buckets.map((n, i) => {
    const col = el('div', i === mine ? 'dist-col mine' : 'dist-col');
    const bar = el('i');
    bar.style.height = n ? `${Math.max(6, Math.round((n / most) * 100))}%` : '0';
    if (i === mine) col.append(el('b', 'dist-you', 'You'));
    col.append(bar);
    col.tabIndex = 0;
    const text = `${bucketLabel(i)} points: ${people(n)}${i === mine ? ' (you are here)' : ''}`;
    col.setAttribute('aria-label', text);
    for (const ev of ['mouseenter', 'focus']) col.addEventListener(ev, () => ($('dist-read').textContent = text));
    for (const ev of ['mouseleave', 'blur']) col.addEventListener(ev, () => ($('dist-read').textContent = idle));
    return col;
  }));
  $('dist-bars').setAttribute('role', 'group');
  $('dist-bars').setAttribute('aria-label', `Scores of ${people(d.total)} today, in 50-point bars from 0 to 700`);
}

function showDistribution(score) {
  $('dist').hidden = unlimited; // unlimited rounds are random sets: there is nobody to compare with
  if (unlimited) return;
  $('dist-line').textContent = 'Counting today’s players…';
  $('dist-bars').replaceChildren();
  $('dist-read').textContent = '';
  loadDistribution(score).then((d) => drawDistribution(d, score), () => {
    $('dist-line').textContent = "Other players' scores aren't available right now.";
  });
}

// Where the final score puts you on the sculpture: 200 of 700 stands you 200/700 of the way up (unlimited tops out at 700).
const finalHeight = best;

function summary() {
  clearInterval(timer);
  const score = total();
  $('takeover').classList.remove('up');
  $('final-score').textContent = score;
  $('final-max').textContent = ' ft';
  $('final-sub').textContent = unlimited ? `up Walking to the Sky in ${results.length} prompts` : `up Walking to the Sky. The top is ${CLIMB} ft.`;
  $('recap').replaceChildren(...results.map((r, n) => {
    const li = el('li');
    const line = el('p');
    line.append(el('span', `badge ${r.tier ?? 'miss'}`, r.tier ? TIERS[r.tier].name : MISS.name), ` ${r.answer || '—'} · +${r.points}`);
    const report = el('button', 'link-btn recap-report', 'Suggest / report');
    report.type = 'button';
    report.setAttribute('aria-label', `Suggest an answer or report a problem: ${prompts[n].q}`);
    report.addEventListener('click', () => openReport(n));
    li.append(el('p', 'recap-q', prompts[n].q), line, el('p', 'recap-gem', `One in a Mellion: ${r.gem}`), report);
    return li;
  }));
  buildClimb();
  showDistribution(score);
  showInlineBoard(lastSave); // the leaderboard for this game, in the results card (board.js)
  show('summary');
  renderPips();
  climbTo(finalHeight()); // stand at your final score's height
}

// Unlimited: stop at any time, between prompts or in the middle of one (that prompt doesn't count).
function stopRun() {
  clearInterval(timer);
  if (!results.length) { jumpDown(); show('start'); renderPips(); return; }
  painter.reset();
  trackFinish();
  lastSave = recordRun(withQuestions()); // signed in: the run counts toward the account's unlimited stats and its leaderboard
  summary();
  invite();
}
// Just finished, signed out: once the climb has played out, an invitation onto the leaderboard (account.js; nothing
// happens when signed in or with no account server). Not for an archive day: it's too late for that day's board.
function invite() {
  if (!unlimited && day < today - 1) return;
  setTimeout(() => suggestJoin({ unlimited, score: total(), prompts: results.length, results: withQuestions() }), reduceMotion ? 300 : 1600);
}

$('subtitle').textContent = unlimited
  ? 'Unlimited · random CMU prompts · stop any time'
  : `Daily climb ${label} · ${ROUNDS} prompts · ${SECONDS}s each`;
$('cta-title').textContent = unlimited ? 'How long can you keep climbing?' : 'Can you reach the top of Walking to the Sky?';
$('rule-count').textContent = unlimited
  ? `Endless prompts, ${SECONDS} seconds each. Stop whenever you like to see your score.`
  : `${ROUNDS} prompts, ${SECONDS} seconds each. Same climb for everyone today.`;
document.querySelectorAll('.stop-run').forEach((b) => { b.hidden = !unlimited; b.addEventListener('click', stopRun); });
document.querySelectorAll('.alt-mode').forEach((a) => {
  a.href = unlimited ? './' : './?unlimited';
  a.textContent = unlimited ? "Play today's climb" : 'Play unlimited ∞';
});
if (unlimited) $('summary').querySelector('.alt-mode').replaceWith(Object.assign(el('a', '', 'Another round ∞'), { href: './?unlimited' }));

$('answer').addEventListener('input', () => {
  $('paint').disabled = !$('answer').value.trim();
  $('nope').textContent = '';
  $('nope').classList.remove('fix');
  fix = null; // changed: judged afresh on the next Enter
});
$('answer').addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !fix) return;
  $('answer').value = fix.from; // not what they meant: back to what they typed
  $('nope').textContent = '';
  $('nope').classList.remove('fix');
  fix = null;
});
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('answer').value.trim()) tryAnswer();
});
$('begin').addEventListener('click', startRound);
$('sound').addEventListener('click', () => {
  setSound(!soundOn);
  if (!$('play').hidden) $('answer').focus(); // mid-prompt the clock is running: keep typing where you were
});
$('next').addEventListener('click', () => {
  if (!finished()) return startRound();
  summary();
  invite();
});
$('share').addEventListener('click', async () => {
  const text = shareText(label, results, location.origin + location.pathname + (unlimited ? '?unlimited' : ''), maxScore());
  try {
    await navigator.clipboard.writeText(text);
    $('share-status').textContent = 'Copied! Paste it anywhere.';
  } catch {
    $('share-status').textContent = text; // clipboard blocked: show it so they can copy by hand
  }
});

// Share images: one round's result (from the reveal), or the day's stats with no answers (from the end screen).
const shareUrl = () => location.host + location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') + (unlimited ? '/?unlimited' : '');
async function shareFrom(button, make, filename, text) {
  if (button.disabled) return;
  const was = button.textContent;
  button.disabled = true;
  try {
    const done = await shareImage(await make(), filename, text);
    button.textContent = done === 'saved' ? 'Saved!' : done === 'shared' ? 'Shared!' : was;
  } catch {
    button.textContent = 'Could not share';
  }
  button.disabled = false;
  setTimeout(() => { button.textContent = was; }, 2000);
}
if (!canShareSheet()) { // a computer: the buttons download the image
  $('share-round').textContent = 'Download PNG';
  $('share-image').textContent = 'Download PNG';
}
$('share-round').addEventListener('click', (e) => {
  const n = results.length - 1;
  const r = results[n];
  const name = r.tier ? TIERS[r.tier].name : MISS.name;
  shareFrom(e.currentTarget, () => roundCard({ q: prompts[n].q, answer: r.answer, tier: r.tier, points: r.points, label, round: n + 1, url: shareUrl() }),
    `mellion-${unlimited ? 'unlimited' : day}-prompt-${n + 1}.png`, `${name} on Mellion ${label}: ${location.origin}${location.pathname}`);
});
$('share-image').addEventListener('click', (e) => {
  const score = total();
  shareFrom(e.currentTarget, () => dayCard({ results, label, score, top: CLIMB, url: shareUrl() }),
    `mellion-${unlimited ? 'unlimited' : day}.png`, shareText(label, results, location.origin + location.pathname + (unlimited ? '?unlimited' : ''), maxScore()));
});

// A click on the backdrop closes a dialog, but only one that also started there: selecting text in a field and
// letting go outside the box must not throw away what was typed.
// (The dialog's own padding is the dialog too, so the point must also be outside its box.)
function closeOnBackdrop(dialog) {
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  let down = false;
  dialog.addEventListener('pointerdown', (e) => { down = outside(e); });
  dialog.addEventListener('click', (e) => {
    if (down && outside(e)) dialog.close();
    down = false;
  });
}

// ---- Report form: suggest a missing answer, flag a wrong one, or flag the question ----
const REPORT_FIELD = {
  missing: { label: 'Answer to add', answer: true },
  wrong: { label: 'Which answer?', answer: true },
  question: { label: '', answer: false },
};
let reportQ = '';
function reportKind() {
  return $('report-form').elements.kind.value;
}
function syncReportKind() {
  const f = REPORT_FIELD[reportKind()];
  $('report-answer-label').textContent = f.label;
  $('report-answer-label').hidden = !f.answer;
  $('report-answer').hidden = !f.answer;
  $('report-note').placeholder = f.answer ? 'A source, a nickname, why it’s wrong…' : 'What’s wrong with it?';
}
function openReport(n) {
  const r = results[n];
  reportQ = prompts[n].q;
  $('report-q').textContent = reportQ;
  $('report-form').elements.kind.value = 'missing';
  // Offer what they actually typed: a missed answer, or the last one that bounced this round.
  $('report-answer').value = (r && !r.tier && r.answer) || r?.tried || '';
  $('report-note').value = '';
  $('report-status').textContent = '';
  $('report-send').disabled = false;
  syncReportKind();
  $('report').showModal();
  ($('report-answer').value ? $('report-note') : $('report-answer')).focus();
}
$('report-form').addEventListener('change', syncReportKind);
$('report-cancel').addEventListener('click', () => $('report').close());
closeOnBackdrop($('report'));
$('report-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const kind = reportKind();
  const answer = REPORT_FIELD[kind].answer ? $('report-answer').value.trim() : '';
  const note = $('report-note').value.trim();
  if (kind === 'missing' && !answer) return void ($('report-status').textContent = 'Type the answer you think should count.', $('report-answer').focus());
  if (!answer && !note) return void ($('report-status').textContent = 'Tell us what’s wrong first.', $('report-note').focus());
  $('report-send').disabled = true;
  $('report-status').textContent = 'Sending…';
  try {
    const res = await fetch('./api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, q: reportQ, answer, note, day: unlimited ? null : day }),
    });
    if (res.status === 429) throw Object.assign(new Error('busy'), { busy: true });
    if (!res.ok) throw new Error(String(res.status));
    $('report-status').textContent = 'Thanks! Sent to the answer keepers.';
    setTimeout(() => $('report').close(), 1200);
  } catch (err) {
    $('report-send').disabled = false;
    $('report-status').textContent = err.busy ? 'That’s a lot of reports for one hour. Try again later.' : 'Couldn’t send that. Try again in a bit.';
  }
});
$('report-round').addEventListener('click', () => openReport(results.length - 1));

// ---- Suggestion box: a feature idea, a question idea, a bug, anything. Not tied to a prompt. ----
// Opened from the start screen, the end screen and the footer. The contact address is CONTACT_EMAIL in reports.js.
document.querySelectorAll('[data-contact]').forEach((a) => {
  a.href = `mailto:${CONTACT_EMAIL}`;
  if (!a.textContent) a.textContent = CONTACT_EMAIL;
  if (a.textContent === 'Contact') a.setAttribute('aria-label', `Contact: email ${CONTACT_EMAIL}`);
});
const SUGGEST_FIELD = {
  feature: { label: 'Your idea', hint: 'What should Mellion do?' },
  prompt: { label: 'The question', hint: 'e.g. Name a building on the Cut', examples: true },
  bug: { label: 'What went wrong?', hint: 'What happened, and on which phone or browser?' },
  other: { label: 'Your message', hint: '' },
};
let suggestFrom = null; // what had focus before the box opened: it gets focus back when the box closes
const suggestKind = () => $('suggest-form').elements.kind.value;
function syncSuggestKind() {
  const f = SUGGEST_FIELD[suggestKind()];
  $('suggest-message-label').textContent = f.label;
  $('suggest-message').placeholder = f.hint;
  $('suggest-examples-label').hidden = !f.examples;
  $('suggest-examples').hidden = !f.examples;
}
function openSuggest(e) {
  suggestFrom = e?.currentTarget ?? document.activeElement;
  $('suggest-status').textContent = '';
  $('suggest-send').disabled = false;
  syncSuggestKind(); // a draft from last time is kept until it is sent
  $('suggest').showModal();
  $('suggest-form').querySelector('input[name="kind"]:checked').focus();
}
document.querySelectorAll('.open-suggest').forEach((b) => b.addEventListener('click', openSuggest));
$('suggest-form').addEventListener('change', syncSuggestKind);
$('suggest-cancel').addEventListener('click', () => $('suggest').close());
closeOnBackdrop($('suggest'));
$('suggest').addEventListener('close', () => { suggestFrom?.focus?.(); suggestFrom = null; });
$('suggest-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const say = (text, field) => { $('suggest-status').textContent = text; field?.focus(); };
  const kind = suggestKind();
  const message = $('suggest-message').value.trim();
  const examples = SUGGEST_FIELD[kind].examples ? $('suggest-examples').value.trim() : '';
  const contact = $('suggest-contact').value.trim();
  if (message.length < 3) return say(kind === 'prompt' ? 'Type the question you’d like to see.' : 'Write a few words first.', $('suggest-message'));
  if (message.length > MAX_MESSAGE) return say(`Keep it under ${MAX_MESSAGE} characters.`, $('suggest-message'));
  if (!validContact(contact)) return say('That email doesn’t look right. Leave it blank to stay anonymous.', $('suggest-contact'));
  $('suggest-send').disabled = true;
  say('Sending…');
  try {
    const res = await fetch('./api/reports?list=suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, message, examples, contact }),
    });
    if (res.status === 429) throw Object.assign(new Error('busy'), { busy: true });
    if (!res.ok) throw new Error(String(res.status));
    say(contact ? 'Thanks! It’s in the box, and we’ll write back.' : 'Thanks! It’s in the box.');
    $('suggest-form').reset();
    setTimeout(() => $('suggest').close(), 1500);
  } catch (err) {
    $('suggest-send').disabled = false;
    say(err.busy ? 'That’s a lot of suggestions for one hour. Try again later.' : `Couldn’t send that. Try again in a bit, or email ${CONTACT_EMAIL}.`);
  }
});

// The What's new strip (index.html): the x hides this announcement on this device, and the layout closes the gap.
const NEWS_KEY = 'mellion-news-hidden';
const NEWS_ID = 'dec13';
try { if (localStorage.getItem(NEWS_KEY) === NEWS_ID) $('news').hidden = true; } catch { /* storage off: keep it */ }
$('news-close').addEventListener('click', () => {
  $('news').hidden = true;
  try { localStorage.setItem(NEWS_KEY, NEWS_ID); } catch { /* storage off */ }
  layout();
});

let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layout, 150);
});

// A hand-picked day (chosen on /admin.html) replaces the automatic set. No answer in 1.5s, or no picks: automatic.
// A slow or missing server never holds the game up for long: both fall back to nothing after 1.5s.
async function fetchJson(url) {
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), 1500);
  try {
    const res = await fetch(url, { signal: stop.signal });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
{
  // Signed in: another device may have got further today. The account (account.js) says which days it moved on,
  // within 2.5s at most; if it answers later and today changed while nobody is mid-climb, the page reloads into it.
  const onDaysChanged = (days) => {
    if (!unlimited && days.includes(day) && $('play').hidden && $('reveal').hidden) location.reload();
  };
  const [sched, learned, moved, bank] = await Promise.all([
    unlimited ? null : fetchJson(`./api/schedule?day=${day}`),
    fetchJson('./api/learned'),
    initAccount({ onDaysChanged }),
    fetchJson('./api/bank'),
  ]);
  applyEdits(PROMPTS, bank?.edits); // the admin's edits to the bank: respelled, moved and removed answers (bank.js)
  gone = retired(bank?.edits);
  mergeLearned(PROMPTS, learned?.answers); // answers the admin added, at their rarity (learned.js)
  // The server's set counts hand-picked days, which shift the automatic days after them (logic.js).
  const set = (sched?.set ?? []).map((q) => PROMPTS.find((p) => p.q === q)).filter(Boolean);
  if (set.length === ROUNDS && new Set(set).size === ROUNDS) prompts.splice(0, prompts.length, ...set);
  if (!unlimited && moved.includes(day)) results = load() || results;
}
let timedOut = 0; // the prompt number whose clock ran out while the page was closed
{
  const live = loadLive();
  if (live && (live.n !== results.length || finished())) saveLive(null); // left over from an older save: nothing on screen
  else if (live && live.ends <= Date.now()) {
    const p = prompts[live.n];
    results.push({ tier: null, answer: '', points: 0, gem: p.scotty.split('|')[0] });
    save();
    saveLive(null);
    track({ type: 'answer', q: p.q, text: '', result: 'miss', secs: SECONDS });
    if (finished()) trackFinish();
    timedOut = live.n + 1;
  }
}

document.querySelectorAll('[data-scotty]').forEach((e) => e.append(scotty()));
buildRail();
setSound(soundOn, false);
layout();
setFence(results.findLast((x) => x.tier));
meT = best(); // a game in progress picks up where the climb left off
placeMe(meT, false);
$('score').textContent = total();
$('score-max').textContent = unlimited ? '' : `/${maxScore()}`;
if (finished()) summary();
else {
  $('begin').textContent = results.length || loadLive() ? 'Keep climbing' : 'Start climbing';
  if (timedOut) $('cta-title').textContent = `Time ran out on prompt ${timedOut} while you were away.`;
  $('begin').disabled = false; // ready: the day's prompts are settled
  show('start');
  renderPips();
}
