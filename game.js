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
  $('pips').hidden = id !== 'play' && id !== 'reveal';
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

// --- Pixel sprites: one string per row, '.' is transparent, each run of a letter becomes one rect ---

const SPRITES = {
  stride: ['.hh..', '.hh..', '..#..', '.###.', '#.#.#', '..#..', '..#..', '.#.#.', '.#.#.', '#...#'],
  stand: ['.hh..', '.hh..', '..#..', '.###.', '.###.', '..#..', '..#..', '..#..', '.##..', '.#.#.'],
  cloud: ['....####......', '..#########.#.', '.############.', '##############'],
};
const PIXEL_CLASS = { '#': 'px-body', h: 'px-head' };

function sprite(rows, x0, y0, cls) {
  const g = svgEl('g', cls ? { class: cls } : {});
  rows.forEach((row, y) => {
    for (const m of row.matchAll(/([^.])\1*/g)) {
      g.append(svgEl('rect', { x: x0 + m.index, y: y0 + y, width: m[0].length, height: 1, class: PIXEL_CLASS[m[1]] }));
    }
  });
  return g;
}

function walker(cls) {
  const g = svgEl('g', { class: `walker ${cls}` });
  g.append(sprite(SPRITES.stride, -2, -10, 'frame-a'), sprite(SPRITES.stand, -2, -10, 'frame-b'));
  return g;
}

// --- Walking to the Sky: the climber's height on the pole is the running score ---

const POLE = [{ x: 20, y: 211 }, { x: 89, y: 14 }]; // base on the grass, top in the sky
const along = (t) => ({ x: POLE[0].x + t * (POLE[1].x - POLE[0].x), y: POLE[0].y + t * (POLE[1].y - POLE[0].y) });

function buildSky() {
  let pole = '';
  let shine = '';
  for (let y = POLE[1].y; y <= POLE[0].y; y++) {
    const x = Math.round(along((POLE[0].y - y) / (POLE[0].y - POLE[1].y)).x);
    pole += `M${x - 1} ${y}h3v1h-3z`;
    shine += `M${x} ${y}h1v1h-1z`;
  }
  $('pole').setAttribute('d', pole);
  $('pole-shine').setAttribute('d', shine);

  for (const [x, y] of [[6, 30], [56, 78], [14, 132]]) $('clouds').append(sprite(SPRITES.cloud, x, y));
  for (let y = 195; y < 208; y += 6) for (let x = 3; x < 24; x += 6) $('campus').append(svgEl('rect', { class: 'window', x, y, width: 2, height: 2 }));
  for (let y = 190; y < 208; y += 6) for (let x = 61; x < 98; x += 6) $('campus').append(svgEl('rect', { class: 'window', x, y, width: 2, height: 2 }));

  for (const t of [0.26, 0.44, 0.62, 0.8, 0.94]) {
    const p = along(t);
    const w = walker('statue');
    w.setAttribute('transform', `translate(${Math.round(p.x)} ${Math.round(p.y)})`);
    $('walkers').append(w);
  }

  const marks = [...BANDS.filter((b) => b.min > 0).map((b) => [b.min, b.tier]), [MAX_SCORE, 'scotty']];
  for (const [v, tier] of marks) {
    const p = along(v / MAX_SCORE);
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    $('marks').append(
      svgEl('rect', { class: 'tick', x: x - 6, y, width: 3, height: 1 }),
      svgEl('rect', { class: `dot ${tier}`, x: x - 9, y: y - 1, width: 2, height: 2 }),
      svgEl('text', { x: x - 11, y: y + 2, 'text-anchor': 'end' }, v === MAX_SCORE ? 'SKY' : v),
    );
  }

  const me = walker('');
  me.id = 'me';
  me.append(svgEl('text', { y: -12, 'text-anchor': 'middle' }, 'YOU'));
  $('sky').append(me);
}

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
  const pop = svgEl('text', { class: `float ${r.tier}`, x: Math.round(p.x) + 5, y: Math.round(p.y) - 8 }, `+${r.points}`);
  pop.addEventListener('animationend', () => pop.remove());
  $('sky').append(pop);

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

function paintCoat(tier, prevTier) {
  const run = ++paintRun;
  const color = `var(--${tier ?? 'miss'})`;
  $('old-coat').style.fill = prevTier ? `var(--${prevTier})` : 'var(--fence-base)';
  $('new-coat').style.fill = color;
  $('drips').style.fill = color;
  $('roller').style.fill = tier ? color : 'var(--fence-base)'; // a miss rolls a dry brush
  document.querySelectorAll('.fence-text').forEach((t) => (t.textContent = tier ? TIERS[tier].name.toUpperCase() : ''));
  $('drips').classList.remove('drip');
  const start = performance.now();
  const dur = reduceMotion ? 0 : 1500;
  const step = (now) => {
    if (run !== paintRun) return; // a newer coat took over
    const t = dur ? Math.min(1, (now - start) / dur) : 1;
    const x = Math.round((-12 + ((1 - Math.cos(Math.PI * t)) / 2) * 184) / 2) * 2; // 2-pixel steps
    $('brush').setAttribute('transform', `translate(${x} 0)`);
    $('wet-edge').setAttribute('width', tier ? Math.max(0, x) : 0);
    if (t < 1) requestAnimationFrame(step);
    else if (tier) $('drips').classList.add('drip');
  };
  requestAnimationFrame(step);
}

// --- Rounds ---

function renderPips() {
  $('pips').replaceChildren(...prompts.map((_, i) =>
    el('li', i < results.length ? `pip ${results[i].tier ?? 'miss'}` : i === results.length ? 'pip current' : 'pip')));
}

function startRound() {
  const n = results.length;
  $('round').textContent = `Prompt ${n + 1} of ${ROUNDS}`;
  $('prompt').textContent = prompts[n].q;
  $('answer').value = '';
  $('paint').disabled = true;
  renderPips();
  show('play');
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
  const p = prompts[results.length];
  const prevTier = results.findLast((x) => x.tier)?.tier;
  const r = { ...judge(p, $('answer').value), gem: p.scotty.split('|')[0] };
  results.push(r);
  save();

  const tier = r.tier ? TIERS[r.tier] : MISS;
  $('reveal-tier').textContent = tier.name;
  $('reveal-tier').className = `badge ${r.tier ?? 'miss'}`;
  $('reveal-answer').textContent = r.answer ? `“${r.answer}”` : '(no answer)';
  $('reveal-points').textContent = `+${r.points}`;
  $('reveal-blurb').textContent = r.tier ? tier.blurb : r.answer ? "Not on our list. The paint didn't stick." : 'The clock beat you to it.';
  $('next').textContent = results.length === ROUNDS ? 'See your climb' : 'Next prompt';
  renderPips();
  show('reveal');
  $('next').focus();
  paintCoat(r.tier, prevTier);
  setTimeout(() => climb(r), reduceMotion ? 0 : 1100); // paint first, then walk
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
}

$('subtitle').textContent = unlimited
  ? 'Unlimited · random CMU prompts, play as much as you like'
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

buildSky();
climb();
if (results.length === ROUNDS) summary();
else {
  $('begin').textContent = results.length ? 'Keep climbing' : 'Start climbing';
  show('start');
}
