import PROMPTS from './prompts.js';
import { ROUNDS, SECONDS, TIERS, TIER_ORDER, MISS, band, judge, dayNumber, dailyPrompts, randomPrompts, shareText } from './logic.js';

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

// How far up Walking to the Sky each tier takes you (0 = the lawn, 1 = the top of the pole).
const HEIGHT = { freshman: 0.16, tryhard: 0.3, upper: 0.46, grad: 0.63, tenured: 0.8, scotty: 1 };
// Where the camera keeps the climber, as a fraction down the screen: at the base, just above the
// dock (rest, measured), rising toward the top (peak) so the result and the Fence fit underneath.
let rest = 0.62;
let peak = 0.35;
const cameraAt = (t) => rest + (peak - rest) * t;
const BRUSH_ROWS = [0, 22, 44]; // three brushes, one per band of the Fence
// Slow on purpose: the climb and the paint are the show. Enter or a tap skips them.
const climbMs = (dist) => 1200 + 2600 * dist; // a Scotty's Pick takes ~4s to reach the top
const PAINT = reduceMotion ? { enter: 0, stroke: 500, lag: 0 } : { enter: 450, stroke: 1300, lag: 300 };

let results = (!unlimited && load()) || [];
let timer = 0;
let deadline = 0;
let paintRun = 0;
let climbRun = 0;
let animating = false; // a reveal is still playing
let fast = false; // the player asked to skip to the end of it
let meT = 0; // climber's position along the pole, 0..1
let coat = null; // the Fence's current coat (a tier), shown on the little Fence on the Cut
let G = null; // current world geometry, rebuilt on resize

function load() {
  try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; }
}
function save() {
  if (unlimited) return;
  try { localStorage.setItem(saveKey, JSON.stringify(results)); } catch { /* private mode: progress just isn't kept */ }
}
const total = () => results.reduce((s, r) => s + r.points, 0);
const best = () => Math.max(0, ...results.map((r) => HEIGHT[r.tier] ?? 0));
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== id));
  document.body.classList.toggle('revealing', id === 'reveal');
  fitCamera();
}
// Stand the climber just above whatever panel is docked at the bottom.
function fitCamera() {
  if (!$('reveal').hidden) return; // the reveal keeps the framing it started with
  const top = document.querySelector('main .card').getBoundingClientRect().top;
  rest = Math.min(0.62, Math.max(0.45, (top - 8) / innerHeight));
  peak = 0.35;
  if (G) placeMe(meT, false);
}
// During a reveal, keep the climber above the result panel and the grown Fence (small phones are tight).
function fitReveal() {
  const below = $('fence').getBoundingClientRect().height + 48 + $('result').offsetHeight + 22;
  peak = Math.min(0.35, Math.max(0.2, (innerHeight - below) / innerHeight));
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

// --- The world: a zoomed-in campus about three screens tall. One art pixel is u screen pixels. ---

function layout() {
  const vw = innerWidth;
  const vh = innerHeight;
  const narrow = vw < 700;
  const u = Math.max(3, Math.round(Math.min(vw / 256, vh / 160)));
  const W = Math.ceil(vw / u);
  const H = Math.ceil(vh / u);
  const TH = H + Math.round(H * 2.2); // the top of the pole starts well out of view
  const lawn = Math.round(H * 0.62); // deep enough that the camera can lift the climber above a tall dock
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
  p = Math.max(1, Math.min(p, (vh - 340) / 66)); // short screens: leave room for the HUD and the result
  if (p >= 3) p = Math.floor(p * 2) / 2; // half-pixel steps keep the pixel art even
  root.style.setProperty('--fence-w', `${Math.round(160 * p)}px`);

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
  for (let i = 0; i < W / 3; i++) stars.append(R(Math.floor(rand() * W), Math.floor(rand() * H * 0.9), 1, 1));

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
  let polePath = '';
  let shine = '';
  for (let y = pole[1].y; y <= pole[0].y; y++) {
    const x = Math.round(along((pole[0].y - y) / (pole[0].y - pole[1].y)).x);
    polePath += `M${x - s} ${y}h${2 * s + 1}v1h-${2 * s + 1}z`;
    shine += `M${x} ${y}h1v1h-1z`;
  }
  const poleG = svgEl('g');
  poleG.append(svgEl('path', { class: 'pole', d: polePath }), svgEl('path', { class: 'pole-shine', d: shine }));

  // A sign at each tier's height, so you can see how high a rarer answer would have taken you.
  const signs = svgEl('g', { class: 'signs' });
  for (const tier of TIER_ORDER) {
    const m = along(HEIGHT[tier]);
    const [x, y] = [Math.round(m.x) + s + 2, Math.round(m.y)];
    const name = TIERS[tier].name.toUpperCase() + (narrow ? '' : ` ${TIERS[tier].points}`);
    const w = name.length * fs + 4;
    signs.append(R(x, y - 1, 4, 2, 'tick'), svgEl('rect', { x: x + 4, y: y - fs / 2 - 2, width: w, height: fs + 4, class: `plate ${tier}` }));
    signs.append(svgEl('text', { x: x + 6, y: y + fs / 2, 'font-size': fs }, name));
  }

  const statues = svgEl('g');
  for (const t of [0.08, 0.23, 0.38, 0.54, 0.71, 0.88]) {
    const p = along(t);
    const w = walker('statue');
    w.setAttribute('transform', `translate(${Math.round(p.x)} ${Math.round(p.y)})`);
    statues.append(w);
  }

  const me = walker('');
  me.id = 'me';
  me.append(svgEl('text', { y: -10 * s - 3, 'text-anchor': 'middle', 'font-size': fs }, 'YOU'));

  world.replaceChildren(sky, stars, sun, clouds, hills, tower, town, lawnG, cut, trees, poleG, signs, statues, me);
}

function along(t) {
  const [a, b] = G.pole;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

// Moves the climber, and the camera with it: the whole world scrolls so the climber stays in view.
function placeMe(t, striding) {
  const p = along(t);
  const [x, y] = [Math.round(p.x), Math.round(p.y)]; // snap to the pixel grid
  $('me').setAttribute('transform', `translate(${x} ${y})`);
  $('me').classList.toggle('striding', striding);
  const cam = Math.min(Math.max(y - Math.round(G.H * cameraAt(t)), 0), G.TH - G.H);
  $('world').style.transform = `translate3d(0, ${-cam * G.u}px, 0)`;
  $('feet').textContent = Math.round(t * 100); // the sculpture is 100 ft tall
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
    const k = fast ? 1 : Math.min(1, (now - start) / dur);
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

function floatPoints(r) {
  if (!r.points || reduceMotion) return;
  const p = along(meT);
  const pop = svgEl('text', { class: `float ${r.tier}`, x: Math.round(p.x) + 5 * G.s, y: Math.round(p.y) - 6 * G.s, 'font-size': G.fs * 2 }, `+${r.points}`);
  pop.addEventListener('animationend', () => pop.remove());
  $('world').append(pop);
}

// --- The Fence takeover: three brushes paint the new tier's color over the previous coat ---

function setLabel(id, text) {
  $(id).querySelectorAll('text').forEach((t) => (t.textContent = text.toUpperCase()));
}

function setFence(tier) {
  coat = tier;
  $('cut-fence')?.style.setProperty('--coat', tier ? `var(--${tier})` : 'var(--fence-base)');
  $('old-coat').style.fill = tier ? `var(--${tier})` : 'var(--fence-base)';
  setLabel('old-label', tier ? TIERS[tier].name : 'Paint me');
  BRUSH_ROWS.forEach((_, i) => $(`wet-${i}`).setAttribute('width', 0));
}

function makeBrushes() {
  $('brushes').replaceChildren(...BRUSH_ROWS.map(() => {
    const b = svgEl('g', { class: 'brush' });
    b.append(R(-6, 0, 6, 22, 'bristle'), R(-6, 0, 2, 22, 'bristle-tip'), R(0, 3, 3, 16, 'ferrule'), R(1, 3, 1, 16, 'ferrule-hi'));
    for (let i = 0; i < 6; i++) b.append(R(3 + i * 2, 8 - i * 2, 3, 5, 'handle'));
    b.append(R(14, -6, 4, 5, 'handle-end'));
    return b;
  }));
}

function splat(x, y0, color, n) {
  for (let i = 0; i < n; i++) {
    const p = R(Math.round(x - 4 + Math.random() * 6), Math.round(y0 + 2 + Math.random() * 18), 2, 2, 'splat');
    p.style.fill = color;
    p.style.setProperty('--dx', `${Math.round(Math.random() * 20 - 10)}px`);
    p.style.setProperty('--dy', `${Math.round(-4 - Math.random() * 14)}px`);
    p.addEventListener('animationend', () => p.remove());
    $('splats').append(p);
  }
}

// Always animates: reduced motion gets one short, splatter-free pass.
function paintCoat(tier, prevTier, done) {
  const run = ++paintRun;
  const color = tier ? `var(--${tier})` : 'transparent';
  setFence(prevTier);
  $('fence').classList.remove('gem');
  $('new-coat').style.fill = color;
  setLabel('new-label', tier ? TIERS[tier].name : '');
  $('drips').style.fill = color;
  $('drips').classList.remove('drip');
  $('brushes').style.setProperty('--paint', tier ? color : 'var(--fence-base)'); // a miss is a dry brush
  $('brushes').setAttribute('visibility', 'visible');
  $('takeover').classList.add('up');
  const { enter, stroke: dur, lag } = PAINT;
  const brushes = [...$('brushes').children];
  const lastSplat = BRUSH_ROWS.map(() => -99);
  const started = BRUSH_ROWS.map(() => false);
  const start = performance.now();
  const step = (now) => {
    if (run !== paintRun) return; // a newer coat took over
    const t = fast ? Infinity : now - start - enter;
    let finished = true;
    BRUSH_ROWS.forEach((y, i) => {
      const k = Math.min(1, Math.max(0, (t - i * lag) / dur));
      if (k < 1) finished = false;
      if (k > 0 && k < 1 && !started[i]) {
        started[i] = true;
        sfx.stroke(dur * (1 - k), !tier);
      }
      const x = Math.round((-8 + ((1 - Math.cos(Math.PI * k)) / 2) * 184) / 2) * 2; // 2-pixel steps
      const bob = k > 0 && k < 1 ? Math.floor(x / 4) & 1 : 0;
      brushes[i].setAttribute('transform', `translate(${x} ${y + bob})`);
      $(`wet-${i}`).setAttribute('width', tier ? Math.max(0, x - 2) : 0);
      if (tier && !reduceMotion && x > 0 && x < 160 && x - lastSplat[i] >= 8) {
        lastSplat[i] = x;
        splat(x, y, color, 2);
      }
    });
    if (!finished) {
      requestAnimationFrame(step);
      return;
    }
    $('brushes').setAttribute('visibility', 'hidden');
    if (tier) $('drips').classList.add('drip');
    if (tier === 'scotty' && !reduceMotion) {
      $('fence').classList.add('gem');
      for (let i = 0; i < 8; i++) splat(10 + i * 19, 20, 'var(--gold)', 2);
    }
    if (tier) sfx.painted(tier);
    if (tier) { // the little Fence on the Cut takes the new coat too
      coat = tier;
      $('cut-fence').style.setProperty('--coat', `var(--${tier})`);
    }
    done();
  };
  requestAnimationFrame(step);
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
  land(tier) { // the rarer the tier, the longer the arpeggio
    const rank = TIER_ORDER.indexOf(tier);
    [0, 4, 7, 12, 16, 19, 24].slice(0, rank + 2).forEach((n, i) => beep(NOTE(n), 0.16, { vol: 0.045, at: i * 0.09 }));
    if (tier === 'scotty') [24, 28, 31, 36].forEach((n, i) => beep(NOTE(n), 0.3, { type: 'triangle', vol: 0.05, at: 0.7 + i * 0.12 }));
  },
  stroke: (ms, dry) => hiss(ms / 1000, { vol: dry ? 0.025 : 0.06, freq: 1500 + Math.random() * 700 }),
  painted: () => { beep(NOTE(12), 0.12, { vol: 0.04 }); beep(NOTE(19), 0.25, { vol: 0.04, at: 0.1 }); },
};

function setSound(on, keep = true) {
  soundOn = on;
  $('sound').setAttribute('aria-pressed', String(on));
  $('sound').textContent = on ? 'SFX on' : 'SFX off';
  if (keep) try { localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch { /* not kept */ }
}

// --- Rounds ---

function renderPips() {
  $('pips').replaceChildren(...prompts.map((_, i) =>
    el('li', i < results.length ? `pip ${results[i].tier ?? 'miss'}` : i === results.length && !$('play').hidden ? 'pip current' : 'pip')));
}

function startRound() {
  ++paintRun; // stop a reveal that is still playing
  animating = false;
  fast = false;
  $('takeover').classList.remove('up');
  const n = results.length;
  $('round').textContent = `Prompt ${n + 1} of ${ROUNDS}`;
  $('prompt').textContent = prompts[n].q;
  $('answer').value = '';
  $('nope').textContent = '';
  $('paint').disabled = true;
  show('play');
  renderPips();
  $('answer').focus();
  climbTo(0, null, 700); // back down to the base
  deadline = performance.now() + SECONDS * 1000;
  tick();
  timer = setInterval(tick, 100);
}

function tick() {
  const left = Math.max(0, (deadline - performance.now()) / 1000);
  const secs = Math.ceil(left);
  if (secs <= 5 && secs > 0 && String(secs) !== $('clock').textContent) sfx.tick(); // the last five seconds count down
  $('clock').textContent = secs;
  $('bar').style.width = `${Math.ceil((left / SECONDS) * 25) * 4}%`; // drains one segment at a time
  if (left === 0) submit(); // time's up: whatever is typed counts, if it is on the list
}

// Only answers on the list can be painted; anything else is bounced back while the clock keeps running.
function tryAnswer() {
  if (!judge(prompts[results.length], $('answer').value).tier) {
    sfx.nope();
    $('nope').textContent = "Not on the list. Try another answer.";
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
  const prevTier = results.findLast((x) => x.tier)?.tier;
  const r = { ...judge(p, $('answer').value), gem: p.scotty.split('|')[0] };
  results.push(r);
  save();

  // The result shows at once; the climb and the paint play out behind it.
  const tier = r.tier ? TIERS[r.tier] : MISS;
  $('reveal-round').textContent = `Prompt ${results.length} of ${ROUNDS}`;
  $('reveal-prompt').textContent = p.q;
  $('reveal-tier').textContent = tier.name;
  $('reveal-tier').className = `badge ${r.tier ?? 'miss'}`;
  $('reveal-answer').textContent = r.answer ? `“${r.answer}”` : '(no answer)';
  $('reveal-points').textContent = `+${r.points}`;
  $('reveal-blurb').textContent = r.tier ? tier.blurb : 'The clock beat you to it.';
  $('next').textContent = results.length === ROUNDS ? 'See your climb' : 'Next prompt';
  $('score').textContent = total();
  show('reveal');
  fitReveal();
  renderPips();

  animating = true;
  fast = false;
  if (r.tier) sfx.go();
  else sfx.miss();
  climbTo(r.tier ? HEIGHT[r.tier] : 0, () => {
    if (r.tier) sfx.land(r.tier);
    floatPoints(r);
    paintCoat(r.tier, prevTier, () => {
      animating = false;
      $('next').focus();
    });
  });
}

function summary() {
  const score = total();
  const b = band(score);
  $('takeover').classList.remove('up');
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
  climbTo(best()); // stand at your best height of the day
}

$('subtitle').textContent = unlimited
  ? 'Unlimited · random CMU prompts'
  : `Daily climb ${label} · ${ROUNDS} prompts · ${SECONDS}s each`;
document.querySelectorAll('.alt-mode').forEach((a) => {
  a.href = unlimited ? './' : './?unlimited';
  a.textContent = unlimited ? "Play today's climb" : 'Play unlimited ∞';
});
if (unlimited) $('summary').querySelector('.alt-mode').replaceWith(Object.assign(el('a', '', 'Another round ∞'), { href: './?unlimited' }));

$('answer').addEventListener('input', () => {
  $('paint').disabled = !$('answer').value.trim();
  $('nope').textContent = '';
});
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('answer').value.trim()) tryAnswer();
});
$('begin').addEventListener('click', startRound);
$('sound').addEventListener('click', () => setSound(!soundOn));
$('next').addEventListener('click', () => (results.length === ROUNDS ? summary() : startRound()));
// Enter, or a tap anywhere on the reveal, skips the rest of it.
addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.repeat && animating && document.activeElement !== $('next')) {
    e.preventDefault();
    fast = true;
  }
});
$('reveal').addEventListener('click', (e) => animating && e.target !== $('next') && (fast = true));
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

makeBrushes();
setSound(soundOn, false);
layout();
setFence(results.findLast((x) => x.tier)?.tier);
$('score').textContent = total();
if (results.length === ROUNDS) summary();
else {
  $('begin').textContent = results.length ? 'Keep climbing' : 'Start climbing';
  show('start');
  renderPips();
}
