import PROMPTS from './prompts.js';
import { ROUNDS, SECONDS, MAX_SCORE, TIERS, TIER_ORDER, MISS, BANDS, band, judge, dayNumber, dailyPrompts, randomPrompts, shareText } from './logic.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const unlimited = params.has('unlimited');
const today = dayNumber(new Date());
const day = Math.min(Math.max(1, Number(params.get('day')) || today), today); // ?day=N replays an archive day
const label = unlimited ? '∞' : `#${day}`;
const saveKey = `ptf-day-${day}`;
const prompts = unlimited ? randomPrompts(PROMPTS) : dailyPrompts(PROMPTS, day);

let results = (!unlimited && load()) || [];
let timer = 0;
let deadline = 0;
let paintRun = 0;
let climbRun = 0;
let meT = 0; // climber's position along the pole, 0..1
let G = null; // current world geometry, rebuilt on resize

function load() {
  try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; }
}
function save() {
  if (unlimited) return;
  try { localStorage.setItem(saveKey, JSON.stringify(results)); } catch { /* private mode: progress just isn't kept */ }
}
const total = () => results.reduce((s, r) => s + r.points, 0);
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== id));
  document.body.classList.toggle('tall', id === 'start' || id === 'summary'); // long screens may cover the lawn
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
  tree: ['..###..', '.#####.', '#######', '#######', '.#####.', '...t...', '...t...', '...t...'],
};
const PIXEL_CLASS = { '#': 'px-body', h: 'px-head', t: 'px-trunk' };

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

// --- The world: sized so one art pixel is u screen pixels, rebuilt on resize ---

function layout() {
  const vw = innerWidth;
  const vh = innerHeight;
  const narrow = vw < 700;
  const u = Math.max(2, Math.round(Math.min(vw / 320, vh / 200)));
  const W = Math.ceil(vw / u);
  const H = Math.ceil(vh / u);
  const lawn = Math.max(14, Math.round(H * 0.13));
  const ground = H - lawn;
  const pole = [
    { x: Math.round(W * (narrow ? 0.04 : 0.09)), y: ground + Math.round(lawn * 0.25) },
    { x: Math.round(W * (narrow ? 0.13 : 0.24)), y: Math.round(H * (narrow ? 0.2 : 0.16)) },
  ];
  G = { u, W, H, lawn, ground, pole, narrow, s: u <= 2 ? 2 : 1, fs: Math.ceil(12 / u) };

  const showFence = vh >= 520; // a phone keyboard leaves no room for the Fence
  const p = Math.max(1, Math.min(u, Math.floor((narrow ? vw - 24 : vw * 0.6) / 160), Math.floor((vh * 0.28) / 66)));
  const fenceBottom = Math.round(lawn * u * 0.3);
  const root = document.documentElement;
  root.style.setProperty('--fence-w', `${160 * p}px`);
  root.style.setProperty('--fence-bottom', `${fenceBottom}px`);
  root.style.setProperty('--stage-h', showFence ? `${66 * p + fenceBottom + 8}px` : '0px');
  root.style.setProperty('--pole-col', `${(pole[1].x + 8 * G.s) * u}px`);
  root.classList.toggle('no-stage', !showFence);

  buildWorld();
  placeMe(meT, false);
}

function buildWorld() {
  const { W, H, u, lawn, ground, pole, narrow, s, fs } = G;
  const rand = mulberry32(1900); // CMU's founding year: the same campus every load
  const world = $('world');
  world.setAttribute('viewBox', `0 0 ${W} ${H}`);
  world.style.width = `${W * u}px`;
  world.style.height = `${H * u}px`;

  const sky = svgEl('g');
  for (let i = 0; i < 6; i++) sky.append(R(0, Math.floor((ground * i) / 6), W, Math.ceil(ground / 6) + 1, `sky-${i + 1}`));

  const sun = svgEl('g', { class: 'sun' });
  const r = Math.max(5, Math.round(H * (narrow ? 0.025 : 0.045)));
  const [cx, cy] = [Math.round(W * (narrow ? 0.86 : 0.94)), Math.round(H * (narrow ? 0.2 : 0.3))];
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.round(Math.sqrt(r * r - dy * dy));
    sun.append(R(cx - half, cy + dy, half * 2 + 1, 1));
  }

  const clouds = svgEl('g');
  for (let i = 0; i < (narrow ? 4 : 7); i++) {
    const big = rand() > 0.4;
    const c = sprite(big ? SPRITES.cloud : SPRITES.puff, -40, Math.round(H * (0.06 + rand() * 0.42)), 'cloud', big ? 2 : 1 + s);
    const dur = 70 + rand() * 80;
    c.style.cssText = `--dx:${W + 60}px; animation-duration:${dur}s; animation-delay:-${rand() * dur}s; animation-timing-function:steps(${W + 60})`;
    clouds.append(c);
  }

  const hills = svgEl('g', { class: 'hills' });
  for (let x = 0; x < W; x += 2) {
    const top = ground - 22 - Math.round(9 * Math.sin(x / 31) + 5 * Math.sin(x / 11 + 2));
    hills.append(R(x, top, 2, ground - top));
  }

  // A Gothic tower on the skyline: the Cathedral of Learning, visible across Schenley Park.
  const tower = svgEl('g', { class: 'far' });
  const tx = Math.round(W * (narrow ? 0.72 : 0.31));
  let ty = ground - 18;
  for (const [w, h] of [[16, 10], [12, 22], [10, 16], [8, 10], [6, 6], [4, 4], [2, 3]]) {
    ty -= h;
    tower.append(R(tx - w / 2, ty, w, h));
  }

  const town = svgEl('g');
  for (let x = -4, k = 0; x < W; k++) {
    const bw = 12 + Math.floor(rand() * 20);
    const bh = 10 + Math.floor(rand() * Math.min(24, ground * 0.18));
    const y = ground - bh;
    town.append(R(x, y, bw, bh, `bldg b${k % 2}`), R(x - 1, y, bw + 2, 2, 'roof'));
    if (k % 5 === 2) for (let i = 0; i < 6; i++) town.append(R(x + Math.floor(bw / 2) - (6 - i), y - i - 1, (6 - i) * 2, 1, 'roof'));
    for (let wy = y + 4; wy < ground - 3; wy += 5) {
      for (let wx = x + 2; wx < x + bw - 3; wx += 4) if (rand() > 0.3) town.append(R(wx, wy, 2, 2, 'win'));
    }
    x += bw + Math.floor(rand() * 3);
  }

  const trees = svgEl('g', { class: 'tree' });
  for (const f of narrow ? [0.3, 0.9] : [0.03, 0.33, 0.5, 0.95]) trees.append(sprite(SPRITES.tree, Math.round(W * f), ground - 7 * s * 2, '', s * 2));

  const lawnG = svgEl('g');
  lawnG.append(R(0, ground, W, lawn, 'grass'), R(0, ground, W, 1, 'grass-hi'), R(0, ground + Math.round(lawn * 0.42), W, 2, 'walkway'));
  for (let i = 0; i < W / 2; i++) lawnG.append(R(Math.floor(rand() * W), ground + 2 + Math.floor(rand() * (lawn - 3)), 1, 1, 'tuft'));

  // Walking to the Sky
  let polePath = '';
  let shine = '';
  for (let y = pole[1].y; y <= pole[0].y; y++) {
    const x = Math.round(along((pole[0].y - y) / (pole[0].y - pole[1].y)).x);
    polePath += `M${x - s} ${y}h${2 * s + 1}v1h-${2 * s + 1}z`;
    shine += `M${x} ${y}h1v1h-1z`;
  }
  const poleG = svgEl('g');
  poleG.append(svgEl('path', { class: 'pole', d: polePath }), svgEl('path', { class: 'pole-shine', d: shine }));

  const marks = svgEl('g', { class: 'marks' });
  for (const [v, tier] of [...BANDS.filter((b) => b.min > 0).map((b) => [b.min, b.tier]), [MAX_SCORE, 'scotty']]) {
    const m = along(v / MAX_SCORE);
    const [x, y] = [Math.round(m.x), Math.round(m.y)];
    marks.append(R(x - 3 * s - 3, y, 3, 1, 'tick'), R(x - 3 * s - 6, y - 1, 2, 2, `dot ${tier}`));
    if (!narrow) marks.append(svgEl('text', { x: x - 3 * s - 8, y: y + Math.ceil(fs / 2), 'text-anchor': 'end', 'font-size': fs }, v === MAX_SCORE ? 'SKY' : v));
  }

  const statues = svgEl('g');
  for (const t of [0.26, 0.44, 0.62, 0.8, 0.94]) {
    const p = along(t);
    const w = walker('statue');
    w.setAttribute('transform', `translate(${Math.round(p.x)} ${Math.round(p.y)})`);
    statues.append(w);
  }

  const me = walker('');
  me.id = 'me';
  me.append(svgEl('text', { y: -10 * s - 3, 'text-anchor': 'middle', 'font-size': fs }, 'YOU'));

  world.replaceChildren(sky, sun, clouds, hills, tower, town, lawnG, trees, poleG, marks, statues, me);
}

const along = (t) => {
  const [a, b] = G.pole;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
};

function placeMe(t, striding) {
  const p = along(t);
  $('me').setAttribute('transform', `translate(${Math.round(p.x)} ${Math.round(p.y)})`); // snap to the pixel grid
  $('me').classList.toggle('striding', striding);
}

function climb(r) {
  const score = total();
  const target = Math.min(score, MAX_SCORE) / MAX_SCORE;
  const run = ++climbRun;
  $('score').textContent = score;
  $('feet').textContent = Math.round(target * 100);
  if (!r?.points || reduceMotion) {
    meT = target;
    placeMe(meT, false);
    return;
  }
  const p = along(target);
  const pop = svgEl('text', { class: `float ${r.tier}`, x: Math.round(p.x) + 4 * G.s, y: Math.round(p.y) - 8 * G.s, 'font-size': G.fs * 1.5 }, `+${r.points}`);
  pop.addEventListener('animationend', () => pop.remove());
  $('world').append(pop);

  const from = meT;
  const start = performance.now();
  const dur = 700 + r.points * 14; // a 100-point gem walks for ~2s
  const step = (now) => {
    if (run !== climbRun) return;
    const k = Math.min(1, (now - start) / dur);
    meT = from + (target - from) * k; // steady walking pace
    placeMe(meT, k < 1 && Math.floor((now - start) / 140) % 2 === 0);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// --- The Fence: a roller lays the new tier's color over the previous coat ---

function setLabel(id, text) {
  $(id).querySelectorAll('text').forEach((t) => (t.textContent = text.toUpperCase()));
}

function setFence(tier) {
  $('old-coat').style.fill = tier ? `var(--${tier})` : 'var(--fence-base)';
  setLabel('old-label', tier ? TIERS[tier].name : 'Paint me');
  $('wet-edge').setAttribute('width', 0);
}

function splat(x, color, n) {
  for (let i = 0; i < n; i++) {
    const p = R(Math.round(x + Math.random() * 8 - 3), Math.round(6 + Math.random() * 44), 2, 2, 'splat');
    p.style.fill = color;
    p.style.setProperty('--dx', `${Math.round(Math.random() * 20 - 10)}px`);
    p.style.setProperty('--dy', `${Math.round(-4 - Math.random() * 14)}px`);
    p.addEventListener('animationend', () => p.remove());
    $('splats').append(p);
  }
}

// Always animates: the paint is how the result is shown. Reduced motion gets a short, splatter-free wipe.
function paintCoat(tier, prevTier, done) {
  const run = ++paintRun;
  const color = tier ? `var(--${tier})` : 'transparent';
  setFence(prevTier);
  $('fence').classList.remove('gem');
  $('new-coat').style.fill = color;
  setLabel('new-label', tier ? TIERS[tier].name : '');
  $('drips').style.fill = color;
  $('roller').style.fill = tier ? color : 'var(--fence-base)'; // a miss rolls a dry brush
  $('drips').classList.remove('drip');
  $('brush').setAttribute('visibility', 'visible');
  const dur = reduceMotion ? 700 : 1800;
  const start = performance.now();
  let lastSplat = -99;
  const step = (now) => {
    if (run !== paintRun) return; // a newer coat took over
    const t = Math.min(1, (now - start) / dur);
    const x = Math.round((-12 + ((1 - Math.cos(Math.PI * t)) / 2) * 184) / 2) * 2; // 2-pixel steps
    $('brush').setAttribute('transform', `translate(${x} 0)`);
    $('wet-edge').setAttribute('width', tier ? Math.max(0, x) : 0);
    if (tier && !reduceMotion && x > 0 && x < 160 && x - lastSplat >= 6) {
      lastSplat = x;
      splat(x, color, 3);
    }
    if (t < 1) {
      requestAnimationFrame(step);
      return;
    }
    $('brush').setAttribute('visibility', 'hidden');
    if (tier) $('drips').classList.add('drip');
    if (tier === 'scotty' && !reduceMotion) {
      $('fence').classList.add('gem');
      for (let i = 0; i < 8; i++) splat(10 + i * 19, 'var(--gold)', 2);
    }
    done();
  };
  requestAnimationFrame(step);
}

// --- Rounds ---

function renderPips() {
  $('pips').replaceChildren(...prompts.map((_, i) =>
    el('li', i < results.length ? `pip ${results[i].tier ?? 'miss'}` : i === results.length && !$('play').hidden ? 'pip current' : 'pip')));
}

function startRound() {
  const n = results.length;
  $('round').textContent = `Prompt ${n + 1} of ${ROUNDS}`;
  $('prompt').textContent = prompts[n].q;
  $('answer').value = '';
  $('paint').disabled = true;
  show('play');
  renderPips();
  $('answer').focus();
  deadline = performance.now() + SECONDS * 1000;
  tick();
  timer = setInterval(tick, 100);
}

function tick() {
  const left = Math.max(0, (deadline - performance.now()) / 1000);
  $('clock').textContent = Math.ceil(left);
  $('bar').style.width = `${Math.ceil((left / SECONDS) * 25) * 4}%`; // drains one segment at a time
  if (left === 0) submit(); // time's up: whatever is typed counts
}

function submit() {
  if ($('play').hidden) return;
  clearInterval(timer);
  $('answer').blur(); // drops the phone keyboard so the Fence has room
  const p = prompts[results.length];
  const prevTier = results.findLast((x) => x.tier)?.tier;
  const r = { ...judge(p, $('answer').value), gem: p.scotty.split('|')[0] };
  results.push(r);
  save();

  $('reveal-round').textContent = `Prompt ${results.length} of ${ROUNDS}`;
  $('reveal-prompt').textContent = p.q;
  for (const id of ['reveal-answer', 'reveal-points', 'reveal-blurb']) $(id).textContent = '';
  $('reveal-tier').hidden = true;
  $('painting').hidden = false;
  $('next').hidden = true;
  show('reveal');

  paintCoat(r.tier, prevTier, () => {
    const tier = r.tier ? TIERS[r.tier] : MISS;
    $('painting').hidden = true;
    $('reveal-tier').textContent = tier.name;
    $('reveal-tier').className = `badge ${r.tier ?? 'miss'}`;
    $('reveal-tier').hidden = false;
    $('reveal-answer').textContent = r.answer ? `“${r.answer}”` : '(no answer)';
    $('reveal-points').textContent = `+${r.points}`;
    $('reveal-blurb').textContent = r.tier ? tier.blurb : r.answer ? "Not on our list. The paint didn't stick." : 'The clock beat you to it.';
    $('next').textContent = results.length === ROUNDS ? 'See your climb' : 'Next prompt';
    $('next').hidden = false;
    $('next').focus();
    renderPips();
    climb(r);
  });
}

function summary() {
  const score = total();
  const b = band(score);
  $('final-score').textContent = score;
  $('final-band').textContent = TIERS[b.tier].name;
  $('final-band').className = `badge ${b.tier}`;
  $('verdict').textContent = b.verdict;
  $('recap').replaceChildren(...results.map((r, n) => {
    const li = el('li');
    const line = el('p');
    line.append(el('span', `badge ${r.tier ?? 'miss'}`, r.tier ? TIERS[r.tier].name : MISS.name), ` ${r.answer || '—'} · +${r.points}`);
    li.append(el('p', 'recap-q', prompts[n].q), line, el('p', 'muted', `Scotty's Pick: ${r.gem}`));
    return li;
  }));
  show('summary');
  renderPips();
}

$('subtitle').textContent = unlimited
  ? 'Unlimited · random CMU prompts'
  : `Daily climb ${label} · ${ROUNDS} prompts · ${SECONDS}s each`;
document.querySelectorAll('.alt-mode').forEach((a) => {
  a.href = unlimited ? './' : './?unlimited';
  a.textContent = unlimited ? "Play today's climb" : 'Play unlimited ∞';
});
if (unlimited) $('summary').querySelector('.alt-mode').replaceWith(Object.assign(el('a', '', 'Another round ∞'), { href: './?unlimited' }));
$('legend').replaceChildren(...TIER_ORDER.map((t) => {
  const li = el('li');
  li.append(el('span', `badge ${t}`, TIERS[t].name), ` ${TIERS[t].points}`);
  return li;
}));

$('answer').addEventListener('input', () => ($('paint').disabled = !$('answer').value.trim()));
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('answer').value.trim()) submit();
});
$('begin').addEventListener('click', startRound);
$('next').addEventListener('click', () => (results.length === ROUNDS ? summary() : startRound()));
$('share').addEventListener('click', async () => {
  const text = shareText(label, results, location.origin + location.pathname);
  try {
    await navigator.clipboard.writeText(text);
    $('share-status').textContent = 'Copied! Paste it anywhere.';
  } catch {
    $('share-status').textContent = text; // clipboard blocked: show it so they can copy by hand
  }
});

let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layout, 150);
});

layout();
climb();
setFence(results.findLast((x) => x.tier)?.tier);
if (results.length === ROUNDS) summary();
else {
  $('begin').textContent = results.length ? 'Keep climbing' : 'Start climbing';
  show('start');
  renderPips();
}
