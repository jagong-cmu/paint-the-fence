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
let walkTimer = 0;
let paintRun = 0;

function load() {
  try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; }
}
function save() {
  if (unlimited) return;
  try { localStorage.setItem(saveKey, JSON.stringify(results)); } catch { /* private mode: progress just isn't kept */ }
}
const total = () => results.reduce((s, r) => s + r.points, 0);
const show = (id) => document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== id));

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

// --- Walking to the Sky: the climber's height on the pole is the running score ---

const POLE = [{ x: 40, y: 424 }, { x: 178, y: 28 }]; // matches the .pole <line> in index.html
const along = (t) => ({ x: POLE[0].x + t * (POLE[1].x - POLE[0].x), y: POLE[0].y + t * (POLE[1].y - POLE[0].y) });

function figure(cls) {
  const g = svgEl('g', { class: `walker ${cls}` });
  const body = svgEl('g', { class: 'body' });
  g.append(body);
  body.append(
    svgEl('circle', { cy: -21, r: 3.6 }),
    svgEl('line', { y1: -17, y2: -8 }),
    svgEl('line', { class: 'arm a', y1: -15, y2: -9 }),
    svgEl('line', { class: 'arm b', y1: -15, y2: -9 }),
    svgEl('line', { class: 'leg a', y1: -8, y2: 0 }),
    svgEl('line', { class: 'leg b', y1: -8, y2: 0 }),
  );
  return g;
}

function buildSky() {
  for (const t of [0.26, 0.44, 0.62, 0.8, 0.94]) {
    const p = along(t);
    const f = figure('statue');
    f.setAttribute('transform', `translate(${p.x} ${p.y})`);
    $('walkers').append(f);
  }
  const marks = [...BANDS.filter((b) => b.min > 0).map((b) => [b.min, b.tier]), [MAX_SCORE, 'scotty']];
  for (const [v, tier] of marks) {
    const p = along(v / MAX_SCORE);
    $('marks').append(
      svgEl('line', { class: 'tick', x1: p.x - 4, y1: p.y, x2: p.x - 11, y2: p.y }),
      svgEl('circle', { class: tier, cx: p.x - 15, cy: p.y, r: 3 }),
      svgEl('text', { x: p.x - 21, y: p.y + 3.5, 'text-anchor': 'end' }, v === MAX_SCORE ? 'sky' : v),
    );
  }
  const me = figure('me');
  me.id = 'me';
  me.append(svgEl('text', { y: -36, 'text-anchor': 'middle' }, 'you'));
  $('sky').append(me);
}

function climb(r) {
  const score = total();
  const p = along(Math.min(score, MAX_SCORE) / MAX_SCORE);
  const me = $('me');
  const pos = `translate(${p.x}px, ${p.y}px)`;
  $('score').textContent = score;
  $('feet').textContent = Math.round((Math.min(score, MAX_SCORE) / MAX_SCORE) * 100);
  if (!r?.points || reduceMotion) {
    me.style.transition = 'none';
    me.style.transform = pos;
    me.getBoundingClientRect(); // commit the jump before transitions come back
    me.style.transition = '';
    return;
  }
  const ms = 700 + r.points * 14; // a 100-point gem walks for ~2s
  me.style.transitionDuration = `${ms}ms`;
  me.classList.add('walking');
  me.style.transform = pos;
  clearTimeout(walkTimer);
  walkTimer = setTimeout(() => me.classList.remove('walking'), ms);
  const pop = svgEl('text', { class: `float ${r.tier}`, x: p.x + 9, y: p.y - 16 }, `+${r.points}`);
  pop.addEventListener('animationend', () => pop.remove());
  $('sky').append(pop);
}

// --- The Fence: a roller lays the new tier's color over the previous coat ---

function paintCoat(tier, prevTier) {
  const run = ++paintRun;
  const W = 320;
  const color = `var(--${tier ?? 'miss'})`;
  $('old-coat').style.fill = prevTier ? `var(--${prevTier})` : 'var(--fence-base)';
  $('new-coat').style.fill = color;
  $('drips').style.fill = color;
  $('roller').style.fill = tier ? color : 'var(--fence-base)'; // a miss rolls a dry brush
  $('fence-text').textContent = tier ? TIERS[tier].name.toUpperCase() : '';
  $('drips').classList.remove('drip');
  const start = performance.now();
  const dur = reduceMotion ? 0 : 1500;
  const step = (now) => {
    if (run !== paintRun) return; // a newer coat took over
    const t = dur ? Math.min(1, (now - start) / dur) : 1;
    const x = -30 + ((1 - Math.cos(Math.PI * t)) / 2) * (W + 60);
    $('brush').setAttribute('transform', `translate(${x} 0)`);
    $('wet-edge').setAttribute('width', tier ? Math.max(0, x) : 0);
    if (t < 1) requestAnimationFrame(step);
    else if (tier) $('drips').classList.add('drip');
  };
  requestAnimationFrame(step);
}

// --- Rounds ---

function startRound() {
  const n = results.length;
  $('round').textContent = `Prompt ${n + 1} of ${ROUNDS}`;
  $('prompt').textContent = prompts[n].q;
  $('answer').value = '';
  $('paint').disabled = true;
  show('play');
  $('answer').focus();
  deadline = performance.now() + SECONDS * 1000;
  tick();
  timer = setInterval(tick, 100);
}

function tick() {
  const left = Math.max(0, (deadline - performance.now()) / 1000);
  $('clock').textContent = Math.ceil(left);
  $('bar').style.transform = `scaleX(${left / SECONDS})`;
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
