import PROMPTS from './prompts.js';
import { ROUNDS, SECONDS, MAX_SCORE, TIERS, TIER_ORDER, MISS, band, judge, dayNumber, dailyPrompts, randomPrompts, shareText } from './logic.js';

const $ = (id) => document.getElementById(id);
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

function paintFence() {
  $('fence').replaceChildren(...results.filter((r) => r.points).map((r) => {
    const coat = el('div', `coat ${r.tier}`);
    coat.style.flexBasis = `${(r.points / MAX_SCORE) * 100}%`;
    return coat;
  }));
  $('score').textContent = total();
}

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
  const r = { ...judge(p, $('answer').value), gem: p.scotty.split('|')[0] };
  results.push(r);
  save();
  paintFence();

  const tier = r.tier ? TIERS[r.tier] : MISS;
  $('reveal-tier').textContent = tier.name;
  $('reveal-tier').className = `badge ${r.tier ?? 'miss'}`;
  $('reveal-answer').textContent = r.answer ? `“${r.answer}”` : '(no answer)';
  $('reveal-points').textContent = `+${r.points} coats`;
  $('reveal-blurb').textContent = r.tier ? tier.blurb : r.answer ? "Not on our list. Didn't stick to the Fence." : 'The clock beat you to it.';
  $('next').textContent = results.length === ROUNDS ? 'See your fence' : 'Next prompt';
  show('reveal');
  $('next').focus();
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
  : `Daily fence ${label} · ${ROUNDS} prompts · ${SECONDS}s each`;
document.querySelectorAll('.alt-mode').forEach((a) => {
  a.href = unlimited ? './' : './?unlimited';
  a.textContent = unlimited ? "Play today's fence" : 'Play unlimited ∞';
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

paintFence();
if (results.length === ROUNDS) summary();
else {
  $('begin').textContent = results.length ? 'Keep painting' : 'Start painting';
  show('start');
}
