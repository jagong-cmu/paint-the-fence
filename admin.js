// Mellion admin: pick the 7 prompts for any day. Talks to /api/schedule with the admin password.
import PROMPTS from './prompts.js';
import { ROUNDS, TIER_ORDER, TIERS, NO_REPEAT_DAYS, dayNumber, dailyPrompts, dailySchedule, judge, norm } from './logic.js';
import { ADDABLE, LEARN_AT, field } from './learned.js';
import { dateOfDay, EPOCH_UTC } from './schedule.js';
import { answersOf, edited, retired, inPlay } from './bank.js';
import { secsStats, PLAYER_LOG } from './stats.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const KEY_STORE = 'mellion-admin-key';
const BACK = 3; // days shown before today
const AHEAD = 27; // and after
const NEAR = NO_REPEAT_DAYS; // "recently played" window

const today = dayNumber(new Date());
const first = Math.max(1, today - BACK);
const last = today + AHEAD;
const byQ = new Map(PROMPTS.map((p) => [p.q, p]));
const count = (p) => TIER_ORDER.reduce((n, t) => n + [].concat(p[t] ?? []).length, 0);
const names = (p, t) => [].concat(p[t] ?? []).map((s) => s.split('|')[0]);
const fmt = (n, opts) => dateOfDay(n).toLocaleDateString(undefined, opts);

let key = '';
let saved = {}; // day -> [q...] as stored
let selected = today;
let draft = []; // the selected day's picks being edited
let dirty = false;
let scope = 'all';
let bankEdits = {}; // the admin's edits to the question bank, q -> edit (bank.js)
const gone = () => retired(bankEdits); // questions taken out of play, from the day they go

try { key = localStorage.getItem(KEY_STORE) || ''; } catch { /* not kept */ }

async function api(method, query = '', body) {
  const res = await fetch(`./api/schedule${query}`, {
    method,
    headers: { 'x-admin-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) throw Object.assign(new Error(data.error || `error ${res.status}`), { status: res.status });
  return data;
}

function setStatus(id, text, err = false) {
  $(id).textContent = text;
  $(id).classList.toggle('err', err);
}

// ---- lock ----
async function unlock(candidate) {
  key = candidate;
  setStatus('lock-status', 'Checking…');
  try {
    const { store } = await api('GET', '?check=1');
    try { localStorage.setItem(KEY_STORE, key); } catch { /* not kept */ }
    $('lock').hidden = true;
    $('app').hidden = false;
    $('signout').hidden = false;
    $('tabs').hidden = false;
    if (store) await loadRange();
    await loadBankEdits(); // which questions are in play shapes every day's set
    selectDay(today);
    if (!store) setStatus('status', "Saving is off: the site's Redis store isn't connected yet (Vercel → Storage → Upstash for Redis).", true);
  } catch (e) {
    key = '';
    try { localStorage.removeItem(KEY_STORE); } catch { /* not kept */ }
    $('lock').hidden = false;
    $('app').hidden = true;
    setStatus('lock-status', e.status === 401 ? 'Wrong password.' : e.status === 503 ? `The site isn't set up for admin yet: ${e.message}.` : `Couldn't reach the site (${e.message}).`, true);
  }
}
$('unlock').addEventListener('submit', (e) => { e.preventDefault(); unlock($('pw').value); });
$('signout').addEventListener('click', () => {
  if (dirty && !confirm('Discard unsaved picks?')) return;
  try { localStorage.removeItem(KEY_STORE); } catch { /* not kept */ }
  location.reload();
});

async function loadRange() {
  try {
    saved = (await api('GET', `?from=1&to=${last}`)).days ?? {}; // from day 1: each day's automatic fill depends on every day before it
  } catch (e) {
    setStatus('status', `Couldn't load saved picks: ${e.message}`, true);
  }
}

// ---- day strip ----
function renderDays() {
  $('days').replaceChildren(...Array.from({ length: last - first + 1 }, (_, i) => first + i).map((n) => {
    const b = el('button', `day${saved[n] ? ' picked' : ''}${n === today ? ' today' : ''}${n < today ? ' past' : ''}`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(n === selected));
    b.append(el('b', '', n === today ? 'TODAY' : fmt(n, { weekday: 'short' }).toUpperCase()), fmt(n, { month: 'short', day: 'numeric' }), el('br'), el('span', 'tag', saved[n] ? `#${n} picked` : `#${n} auto`));
    b.addEventListener('click', () => selectDay(n));
    return b;
  }));
  $('days').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function selectDay(n) {
  if (dirty && n !== selected && !confirm(`Day #${selected} has unsaved picks. Discard them?`)) return;
  selected = n;
  draft = baseline();
  dirty = false;
  setStatus('status', '');
  renderAll();
}

// ---- editor ----
// Saved picks, with the selected day's draft in place of what's saved for it once it has been edited.
function plannedPicks() {
  const picks = { ...saved };
  if (dirty && draft.length) picks[selected] = draft;
  else if (dirty) delete picks[selected];
  return picks;
}

// The set day n plays when it has no picks of its own, given the picks on every other day.
function autoFor(n) {
  const others = plannedPicks();
  delete others[n];
  return dailyPrompts(PROMPTS, n, others, gone()).map((p) => p.q);
}
// What the selected day plays as things stand: its saved picks, or else its automatic set.
const baseline = () => [...(saved[selected] ?? autoFor(selected))];
const isAuto = () => !saved[selected] && !dirty;

// Every day through the strip's last one, as the game would play them with the draft saved.
let plan = [];
function planDays() {
  plan = dailySchedule(PROMPTS, Math.max(last, selected + NEAR), plannedPicks(), gone());
}

// question -> the other days within NEAR of the selected one that play it, picked or automatic. Automatic
// days fill around the draft (logic.js), so a repeat here means a pick that sits close to another day.
let near = new Map();
function planNear() {
  const days = plan;
  near = new Map();
  for (let d = Math.max(1, selected - NEAR); d <= selected + NEAR; d++) {
    if (d === selected) continue;
    for (const p of days[d - 1]) near.set(p.q, [...(near.get(p.q) ?? []), d]);
  }
}
const usedNear = (q) => near.get(q) ?? [];

function renderEditor() {
  $('day-title').textContent = `Day #${selected} · ${fmt(selected, { weekday: 'long', month: 'long', day: 'numeric' })}${dirty ? ' · unsaved' : isAuto() ? ' · automatic' : ' · picked'}`;
  const note = selected < today ? 'This day has passed: changes only affect replays (?day=' + selected + ').'
    : selected === today ? "This is today's climb. Players who already started keep their saved rounds, so changes are safest on future days." : '';
  $('day-note').textContent = note;
  $('day-note').hidden = !note;

  const slots = Array.from({ length: ROUNDS }, (_, i) => draft[i]);
  $('slots').replaceChildren(...slots.map((q, i) => {
    if (!q) return el('li', 'slot empty', 'Empty: filled from the automatic set');
    const p = byQ.get(q);
    const li = el('li', 'slot');
    const body = el('div');
    body.append(el('div', 'q', q), meta(p));
    if (isAuto()) body.querySelector('.meta').append(el('span', 'chip when', 'auto'));
    const acts = el('div', 'acts');
    acts.append(
      icon('↑', `Move up: ${q}`, i === 0, () => move(i, -1)),
      icon('↓', `Move down: ${q}`, i === draft.length - 1, () => move(i, 1)),
      icon('✕', `Remove: ${q}`, false, () => { draft.splice(i, 1); change(); }),
    );
    li.append(body, acts);
    return li;
  }));

  const picks = draft.map((q) => byQ.get(q)).filter(Boolean);
  const pgh = picks.filter((p) => p.pgh).length;
  const repeats = draft.filter((q) => usedNear(q).length);
  const checks = [
    isAuto() ? [true, 'Automatic set: it shifts if you change earlier days or the bank. Edit it, or press Lock this set to keep it as is.']
      : [draft.length === ROUNDS, draft.length === ROUNDS ? `${ROUNDS} of ${ROUNDS} picked` : `${draft.length} of ${ROUNDS} picked; the rest come from the automatic set`],
    [pgh === 1, `${pgh} Pittsburgh prompt${pgh === 1 ? '' : 's'} (the automatic sets use 1, the rest CMU)`],
    [!repeats.length, repeats.length ? `${repeats.length} also played within ${NEAR} days: ${repeats.map((q) => `"${q}" (#${usedNear(q).join(', #')})`).join('; ')}` : `No repeats within ${NEAR} days`],
  ];
  $('checks').replaceChildren(...checks.map(([ok, text]) => el('li', ok ? '' : 'warn', text)));
  $('save').textContent = isAuto() ? 'Lock this set' : 'Save picks';
  $('save').disabled = !draft.length || (!dirty && Boolean(saved[selected]));
  $('auto').disabled = isAuto();
  $('revert').disabled = !saved[selected];
  $('empty').disabled = !draft.length;
}

function icon(text, label, disabled, onClick) {
  const b = el('button', 'icon', text);
  b.type = 'button';
  b.disabled = disabled;
  b.setAttribute('aria-label', label);
  b.title = label;
  b.addEventListener('click', onClick);
  return b;
}

function meta(p, withWhen = false) {
  const m = el('div', 'meta');
  m.append(el('span', `chip ${p.pgh ? 'pgh' : 'cmu'}`, p.pgh ? 'Pittsburgh' : 'CMU'), el('span', '', `${count(p)} answers`));
  if (withWhen) for (const d of Object.keys(saved).map(Number).filter((d) => d !== selected && saved[d].includes(p.q)).sort((a, b) => a - b)) {
    m.append(el('span', 'chip when', `#${d}${d === today ? ' today' : ''}`));
  }
  return m;
}

function move(i, by) {
  [draft[i], draft[i + by]] = [draft[i + by], draft[i]];
  change();
}
function change() {
  dirty = JSON.stringify(draft) !== JSON.stringify(baseline());
  renderAll();
}

$('auto').addEventListener('click', () => {
  if (dirty && !confirm('Replace your changes with the automatic set for this day?')) return;
  draft = autoFor(selected);
  change();
  setStatus('status', saved[selected] ? 'Loaded the automatic set. Save to use it, or press Use automatic to let it keep shifting.' : '');
});
$('empty').addEventListener('click', () => { draft = []; change(); });
$('save').addEventListener('click', async () => {
  setStatus('status', 'Saving…');
  try {
    const { picks } = await api('POST', '', { day: selected, picks: draft });
    saved[selected] = picks;
    draft = [...picks];
    dirty = false;
    renderAll();
    setStatus('status', `Saved. Day #${selected} will play these${picks.length < ROUNDS ? `, plus ${ROUNDS - picks.length} from the automatic set` : ''}.`);
  } catch (e) {
    setStatus('status', e.status === 401 ? 'Your password no longer works. Lock and sign in again.' : `Couldn't save: ${e.message}`, true);
  }
});
$('revert').addEventListener('click', async () => {
  if (!confirm(`Clear the picks for day #${selected}? It will play the automatic set.`)) return;
  try {
    await api('DELETE', `?day=${selected}`);
    delete saved[selected];
    dirty = false;
    draft = baseline();
    renderAll();
    setStatus('status', `Day #${selected} is back on the automatic set.`);
  } catch (e) {
    setStatus('status', `Couldn't clear: ${e.message}`, true);
  }
});
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

// ---- bank ----
const haystack = new Map(PROMPTS.map((p) => [p, `${p.q} ${TIER_ORDER.map((t) => [].concat(p[t] ?? []).join(' ')).join(' ')}`.toLowerCase()]));
function renderBank() {
  const term = $('search').value.trim().toLowerCase();
  const hideUsed = $('hide-used').checked;
  const list = PROMPTS.filter((p) => inPlay(p, gone(), selected) && (scope === 'all' || (scope === 'pgh') === Boolean(p.pgh))
    && (!term || haystack.get(p).includes(term))
    && (!hideUsed || !usedNear(p.q).length));
  $('count').textContent = `${list.length} of ${PROMPTS.length} questions`;
  if (!list.length) return $('bank').replaceChildren(el('li', 'empty-list', 'No questions match.'));
  $('bank').replaceChildren(...list.map((p) => {
    const inDay = draft.includes(p.q);
    const li = el('li', `item${inDay ? ' in' : ''}`);
    const body = el('div');
    body.append(el('div', 'q', p.q), meta(p, true));
    const det = el('details');
    det.append(el('summary', '', 'Answers'));
    for (const t of TIER_ORDER) {
      const n = names(p, t);
      if (!n.length) continue;
      const line = el('p');
      line.append(el('b', '', `${TIERS[t].name} (${n.length}): `), n.slice(0, 12).join(', ') + (n.length > 12 ? ` … +${n.length - 12} more` : ''));
      det.append(line);
    }
    body.append(det);
    const add = el('button', 'btn ghost', inDay ? 'Added' : 'Add');
    add.type = 'button';
    add.disabled = inDay || draft.length >= ROUNDS;
    add.setAttribute('aria-label', `Add to day #${selected}: ${p.q}`);
    if (!inDay && draft.length >= ROUNDS) add.title = 'All 7 slots are full: remove one first';
    add.addEventListener('click', () => { draft.push(p.q); change(); });
    li.append(body, add);
    return li;
  }));
}
$('search').addEventListener('input', renderBank);
$('hide-used').addEventListener('change', renderBank);
document.querySelectorAll('#view-picks .seg button').forEach((b) => b.addEventListener('click', () => {
  scope = b.dataset.scope;
  document.querySelectorAll('#view-picks .seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  renderBank();
}));

function renderAll() {
  planDays();
  planNear();
  renderDays();
  renderEditor();
  renderBank();
  renderUpcoming();
}

// ---- upcoming ----
// Every day from today to the end of the strip, as it will play: picked days and automatic ones.
function renderUpcoming() {
  $('upcoming').replaceChildren(...Array.from({ length: last - today + 1 }, (_, i) => today + i).map((n) => {
    const picked = n === selected ? !isAuto() : Boolean(saved[n]);
    const li = el('li', `up-day${n === selected ? ' sel' : ''}`);
    const head = el('button', 'up-head');
    head.type = 'button';
    head.append(el('b', '', n === today ? 'Today' : fmt(n, { weekday: 'short', month: 'short', day: 'numeric' })), ` #${n} `, el('span', `tag${picked ? ' picked' : ''}`, picked ? (n === selected && dirty ? 'unsaved' : 'picked') : 'auto'));
    head.addEventListener('click', () => { selectDay(n); $('day-title').scrollIntoView({ block: 'nearest' }); });
    const qs = el('ol', 'up-qs');
    qs.append(...plan[n - 1].map((p) => {
      const q = el('li', p.pgh ? 'pgh' : '');
      q.append(el('span', `chip ${p.pgh ? 'pgh' : 'cmu'}`, p.pgh ? 'PGH' : 'CMU'), ` ${p.q}`);
      return q;
    }));
    li.append(head, qs);
    return li;
  }));
}

// ---- stats ----
const TIER_COLOR = { freshman: '#a8adb5', tryhard: '#ff9a3c', upper: '#47a3ff', grad: '#3fcf7a', tenured: '#a77bff', scotty: '#ff3355', miss: '#6a6a80', bounce: '#3a3a4c' };
const RESULT_NAME = { ...Object.fromEntries(TIER_ORDER.map((t) => [t, TIERS[t].name])), miss: 'Miss', bounce: 'Not on list' };
let span = 7;
let statsLoaded = false;
let lastStats = null; // for the missed-answers table, which also needs the added answers
let added = []; // the learned store: answers already added
let candidates = []; // answers LEARN_AT (2) players typed (counted over all days), reviewed under Missed answers
let blocked = new Set(); // answers removed or dismissed: never listed again
let playersData = null; // ?view=players for the same range
let hourMetric = 'start';
let lengthMode = 'daily';
let playerSort = 'active';
const trail = []; // the open drill-downs, newest last: { kind: 'day' | 'player' | 'prompt', ... }
const num = (n) => Number(n || 0).toLocaleString();
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');
const dur = (ms) => { if (!ms) return '–'; const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m`; };
const ago = (t) => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? `${s}s ago` : s < 3600 ? `${Math.floor(s / 60)}m ago` : s < 86400 ? `${Math.floor(s / 3600)}h ago` : `${Math.floor(s / 86400)}d ago`; };
const resChip = (r) => { const c = el('span', 'res', RESULT_NAME[r] ?? r); c.style.background = TIER_COLOR[r] ?? '#555'; if (r === 'bounce' || r === 'miss') c.style.color = 'var(--ink)'; return c; };
const avg = (a, b, digits = 0) => (b ? (a / b).toFixed(digits) : '–');

// Times: days are UTC days and the store counts UTC hours; everything is shown in the viewer's own time zone.
const offsetMin = -new Date().getTimezoneOffset();
const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''; } catch { return ''; } })();
const utcName = `UTC${offsetMin < 0 ? '−' : '+'}${Math.floor(Math.abs(offsetMin) / 60)}${Math.abs(offsetMin) % 60 ? `:${String(Math.abs(offsetMin) % 60).padStart(2, '0')}` : ''}`;
document.querySelectorAll('.tz-name').forEach((e) => (e.textContent = zone ? `${zone}, ${utcName}` : utcName));
const hourStart = (day, h) => EPOCH_UTC + (day - 1) * 864e5 + h * 3600e3; // ms at the start of UTC hour h of day #day
const at = (t, opts) => new Date(t).toLocaleString([], opts);
const stamp = (t) => (t ? at(t, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '–');
const hourName = (L) => new Date(2000, 0, 1, L).toLocaleTimeString([], { hour: 'numeric' }); // a local hour of the day, "6 PM"
const utcHourOf = (L) => (((L - Math.round(offsetMin / 60)) % 24) + 24) % 24; // the UTC hour that local hour L falls in

async function statsApi(params) {
  const res = await fetch(`./api/stats?${new URLSearchParams(params)}`, { headers: { 'x-admin-key': key } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `error ${res.status}`);
  return data;
}

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('#tabs button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('view-picks').hidden = b.dataset.view !== 'picks';
  $('view-stats').hidden = b.dataset.view !== 'stats';
  $('view-reports').hidden = b.dataset.view !== 'reports';
  if (b.dataset.view === 'stats' && !statsLoaded) loadStats();
  if (b.dataset.view === 'reports' && !reportsLoaded) loadReports();
}));
document.querySelectorAll('#view-stats .stats-bar .seg button').forEach((b) => b.addEventListener('click', () => {
  span = Number(b.dataset.span);
  document.querySelectorAll('#view-stats .stats-bar .seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  loadStats();
  if (trail.at(-1)?.kind === 'prompt') openDetail(trail.at(-1), false); // a prompt's detail follows the range
}));
$('refresh').addEventListener('click', () => { loadStats(); if (trail.length) openDetail(trail.at(-1), false); });
// A row of toggle buttons: calls pick(value of data-<attr>) and marks the pressed one.
function segment(id, attr, pick) {
  $(id).querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    $(id).querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    pick(b.dataset[attr]);
  }));
}
segment('hour-metric', 'metric', (m) => { hourMetric = m; renderHourly(); });
segment('length-mode', 'mode', (m) => { lengthMode = m; renderLength(); });
segment('player-sort', 'sort', (s) => { playerSort = s; renderPlayers(); });

async function loadStats() {
  $('stats-status').textContent = 'Loading…';
  try {
    const data = await statsApi({ days: span });
    statsLoaded = true;
    renderStats(data);
    loadLearned();
    loadPlayers();
    $('stats-status').textContent = `Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } catch (e) {
    $('stats-status').textContent = `Couldn't load stats: ${e.message}`;
  }
}
async function loadPlayers() {
  try {
    playersData = await statsApi({ view: 'players', days: span });
    renderPlayers();
  } catch (e) {
    $('players-count').textContent = `Couldn't load players: ${e.message}`;
  }
}

// Answers the players taught the game (learned.js): list them, and remove the ones that shouldn't count.
async function loadLearned() {
  try {
    const res = await fetch('./api/learned', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    added = data.answers ?? [];
    candidates = data.candidates ?? [];
    blocked = new Set(data.blocked ?? []);
    renderLearned(added);
    renderMissed();
    renderRecent();
  } catch (e) {
    $('learned-status').textContent = `Couldn't load learned answers: ${e.message}`;
  }
}
function renderLearned(list) {
  $('table-learned').replaceChildren(table(['Answer', 'Prompt', ''], list.map((x) => {
    const b = el('button', 'btn ghost', 'Remove');
    b.setAttribute('aria-label', `Remove ${x.a} from ${x.q}`);
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        const res = await fetch(`./api/learned?key=${encodeURIComponent(x.key)}`, { method: 'DELETE', headers: { 'x-admin-key': key } });
        if (!res.ok) throw new Error(`error ${res.status}`);
        $('learned-status').textContent = `Removed "${x.a}". It won't be learned again.`;
        loadLearned();
      } catch (e) {
        b.disabled = false;
        $('learned-status').textContent = `Couldn't remove it: ${e.message}`;
      }
    });
    const answer = el('span', 'add-row');
    answer.append(el('span', '', x.a), resChip(x.tier ?? 'freshman'));
    return [answer, x.q, b];
  })));
}

// Missed answers: bounces, plus off-list answers left in the box when the clock ran out. Each gets a rarity picker
// and an Add button. Answers the list (or an earlier Add) already takes are left out.
// Whether an answer already counts: the list (or an earlier Add) takes it, or its prompt has left the bank.
function taken(q, a) {
  const p = byQ.get(q);
  if (!p) return true;
  if (judge(liveOf(p), a).tier) return true; // as the bank plays now, with the admin's edits
  if (blocked.has(field(q, a))) return true; // dismissed
  return added.some((x) => x.q === q && norm(x.a) === norm(a));
}
const REST_MAX = 200; // rows in "Everything else missed"
function renderMissed() {
  if (!lastStats) return;
  const rows = new Map();
  const HOW = { bounce: 'Not on list', miss: 'Out of time' };
  // players: different people who missed it over the selected days (null: only seen on days before that was counted).
  // plus: only known to be at least that many (an answer nominated by LEARN_AT players before players were counted).
  const put = (q, a, how, players, plus = false) => {
    if (!a || taken(q, a)) return;
    const key = field(q, a);
    const r = rows.get(key) ?? rows.set(key, { q, a, key, players: null, plus: false, how: new Set() }).get(key);
    if (players != null && players > (r.players ?? -1)) [r.players, r.plus] = [players, plus];
    for (const h of how) r.how.add(HOW[h]);
  };
  for (const x of lastStats.missed ?? []) put(x.q, x.a, x.how, x.players);
  for (const x of lastStats.bounced) put(x.q, x.a, ['bounce'], null);
  for (const x of lastStats.typed) if (x.r === 'miss') put(x.q, x.a, ['miss'], null);
  for (const x of candidates) put(x.q, x.a, ['bounce'], LEARN_AT, true);
  const all = [...rows.values()].sort((x, y) => (y.players ?? -1) - (x.players ?? -1) || x.a.localeCompare(y.a));
  const review = all.filter((x) => x.players >= LEARN_AT);
  const rest = all.filter((x) => !(x.players >= LEARN_AT));
  const draw = (list, empty) => (list.length ? table(['Answer (fix the spelling, pick a rarity, Add)', 'Prompt', 'Players', ''], list.map((x) => {
    const add = addRow(x.q, x.a, 'missed-status', () => loadLearned(), x.key); // refreshes both tables: it moves from here to Added answers
    const cell = el('span');
    cell.append(el('span', '', x.q), el('span', 'muted fine', ` · ${[...x.how].join(', ')}`));
    const players = x.players == null ? el('span', 'muted', '–') : `${num(x.players)}${x.plus ? '+' : ''}`;
    if (x.players == null) players.title = 'Missed on days before players were counted';
    const dismiss = el('button', 'btn ghost', 'Dismiss');
    dismiss.setAttribute('aria-label', `Dismiss ${x.a} for ${x.q}`);
    dismiss.addEventListener('click', async () => {
      dismiss.disabled = true;
      try {
        const res = await fetch(`./api/learned?key=${encodeURIComponent(x.key)}`, { method: 'DELETE', headers: { 'x-admin-key': key } });
        if (!res.ok) throw new Error(`error ${res.status}`);
        $('missed-status').textContent = `Dismissed "${x.a}". It won't be listed again.`;
        loadLearned();
      } catch (e) {
        dismiss.disabled = false;
        $('missed-status').textContent = `Couldn't dismiss it: ${e.message}`;
      }
    });
    return [add, cell, players, dismiss];
  }), [2]) : el('p', 'muted fine', empty));
  $('table-review').replaceChildren(draw(review, `Nothing ${LEARN_AT} or more players missed.`));
  $('table-bounced').replaceChildren(draw(rest.slice(0, REST_MAX), 'Nothing else missed.'));
  if (rest.length > REST_MAX) $('table-bounced').append(el('p', 'muted fine', `And ${num(rest.length - REST_MAX)} more.`));
}

// An editable answer, a rarity picker and an Add button that teaches the game that answer (api/learned.js).
function addRow(q, a, statusId, done, from) { // from: the key of the answer waiting for approval it came from
  const text = Object.assign(el('input', 'answer-edit'), { type: 'text', defaultValue: a, maxLength: 60 }); // stats keep it lowercase: fix the spelling first
  text.setAttribute('aria-label', `Answer to add for ${q}`);
  const pick = el('select');
  pick.setAttribute('aria-label', `Rarity for ${a}`);
  for (const t of ADDABLE) pick.append(Object.assign(el('option', '', TIERS[t].name), { value: t }));
  const b = el('button', 'btn', 'Add');
  b.setAttribute('aria-label', `Add ${a} to ${q}`);
  const lock = (on) => { b.disabled = on; pick.disabled = on; text.disabled = on; };
  b.addEventListener('click', async () => {
    lock(true);
    try {
      const res = await fetch('./api/learned', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify({ q, a: text.value, tier: pick.value, from }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `error ${res.status}`);
      $(statusId).textContent = `Added "${data.a}" as ${TIERS[data.tier].name}. It counts in the game within a minute.`;
      done?.(data);
    } catch (e) {
      lock(false);
      $(statusId).textContent = `Couldn't add it: ${e.message}`;
    }
  });
  const row = el('span', 'add-row'); // wraps on a phone
  row.append(text, pick, b);
  return row;
}

// ---- player reports (the game's "Report a problem" form) ----
const REPORT_KIND = { missing: 'Missing answer', wrong: 'Wrong answer', question: 'Question problem' };
let reportsLoaded = false;
let reportList = [];
let reportKind = 'all';

async function loadReports() {
  $('reports-status').textContent = 'Loading…';
  try {
    const res = await fetch('./api/reports', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    reportsLoaded = true;
    reportList = data.reports ?? [];
    renderReports();
    const more = data.total > reportList.length ? ` (the newest ${reportList.length} of ${data.total})` : '';
    $('reports-status').textContent = `${reportList.length} open${more} · updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } catch (e) {
    $('reports-status').textContent = `Couldn't load reports: ${e.message}`;
  }
}

async function dismiss(r) {
  const res = await fetch('./api/reports', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify({ raw: r.raw }) });
  if (!res.ok) throw new Error(`error ${res.status}`);
  reportList = reportList.filter((x) => x !== r);
  renderReports();
}

function renderReports() {
  for (const b of document.querySelectorAll('#report-kinds button')) {
    const k = b.dataset.kind;
    const n = k === 'all' ? reportList.length : reportList.filter((r) => r.kind === k).length;
    b.textContent = `${k === 'all' ? 'All' : REPORT_KIND[k]} (${n})`;
    b.setAttribute('aria-pressed', String(k === reportKind));
  }
  const shown = reportList.filter((r) => reportKind === 'all' || r.kind === reportKind);
  $('table-reports').replaceChildren(table(['Report', 'Prompt', 'When', ''], shown.map((r) => {
    const what = el('div', 'report');
    what.append(el('span', `chip kind-${r.kind}`, REPORT_KIND[r.kind] ?? r.kind));
    const known = byQ.has(r.q);
    if (r.kind === 'missing' && r.answer && known) {
      what.append(addRow(r.q, r.answer, 'reports-status', () => dismiss(r).catch(() => {}))); // adding it settles the report
    } else if (r.answer) {
      what.append(el('span', 'report-answer', `"${r.answer}"`));
    }
    if (r.note) what.append(el('p', 'report-note', r.note));
    const when = el('span', 'muted', [r.at ? ago(Date.parse(r.at)) : '', r.day ? `day ${r.day}` : ''].filter(Boolean).join(' · '));
    const b = el('button', 'btn ghost', 'Dismiss');
    b.setAttribute('aria-label', `Dismiss report about ${r.q}`);
    b.addEventListener('click', async () => {
      b.disabled = true;
      try { await dismiss(r); } catch (e) { b.disabled = false; $('reports-status').textContent = `Couldn't dismiss it: ${e.message}`; }
    });
    return [what, known ? r.q : `${r.q} (no longer in the game)`, when, b];
  })));
}
document.querySelectorAll('#report-kinds button').forEach((b) => b.addEventListener('click', () => { reportKind = b.dataset.kind; renderReports(); }));
$('reports-refresh').addEventListener('click', () => loadReports());

function table(head, rows, numeric = []) {
  if (!rows.length) return el('p', 'empty-note', 'Nothing yet.');
  const wrap = el('div', 'table-wrap');
  const t = el('table');
  const tr = el('tr');
  head.forEach((h, i) => tr.append(el('th', numeric.includes(i) ? 'n' : '', h)));
  t.append(el('thead'), el('tbody'));
  t.tHead.append(tr);
  for (const r of rows) {
    const row = el('tr');
    r.forEach((v, i) => { const td = el('td', numeric.includes(i) ? 'n' : ''); td.append(v instanceof Node ? v : document.createTextNode(String(v ?? ''))); row.append(td); });
    t.tBodies[0].append(row);
  }
  wrap.append(t);
  return wrap;
}

// One-series bar chart, as an element: the bars, an axis and a hover/focus readout. items: [{ v, label }].
// tick(x, i) picks which labels the axis shows (default: the first and last); onPick makes each bar a button.
function chart(items, describe, { short = false, tick, onPick } = {}) {
  const box = el('div', 'chart');
  if (!items.length) { box.append(el('p', 'empty-note', 'Nothing yet.')); return box; }
  const most = Math.max(1, ...items.map((x) => x.v));
  const dense = items.length > 60;
  const readout = el('p', 'readout muted');
  readout.setAttribute('aria-hidden', 'true');
  const bars = el('div', `bars${short ? ' short' : ''}${dense ? ' dense' : ''}`);
  bars.append(...items.map((x) => {
    const b = el(onPick ? 'button' : 'div', 'bar');
    const text = describe(x);
    if (onPick) { b.type = 'button'; b.addEventListener('click', () => onPick(x)); } else if (!dense) b.tabIndex = 0;
    b.setAttribute('aria-label', text);
    const fill = el('i');
    fill.style.height = x.v ? `${Math.max(2, Math.round((x.v / most) * 100))}%` : '0';
    b.append(fill);
    if (x.v === most && x.v) b.append(el('b', '', num(x.v)));
    for (const ev of ['mouseenter', 'focus']) b.addEventListener(ev, () => (readout.textContent = text));
    for (const ev of ['mouseleave', 'blur']) b.addEventListener(ev, () => (readout.textContent = ''));
    return b;
  }));
  let axis;
  if (tick) {
    axis = el('div', 'axis cells');
    axis.append(...items.map((x, i) => el('span', '', tick(x, i) ? x.label : '')));
  } else {
    axis = el('div', 'axis');
    axis.append(...(items.length > 1 ? [items[0], items[items.length - 1]] : items).map((x) => el('span', '', x.label)));
  }
  box.append(bars, axis, readout);
  return box;
}
const put = (id, ...nodes) => $(id).replaceChildren(...nodes);

// Where answers land: a stacked bar by rarity (and miss), with a legend; mini is the bar alone, for tables.
function tierStack(tiers, mini = false) {
  const parts = [...TIER_ORDER, 'miss'].map((r) => ({ r, n: Number(tiers?.[r]) || 0 })).filter((p) => p.n);
  const all = parts.reduce((a, p) => a + p.n, 0);
  if (!all) return mini ? el('span', 'muted', '–') : el('p', 'empty-note', 'Nothing yet.');
  const stack = el('div', mini ? 'stack mini' : 'stack');
  stack.setAttribute('role', 'img');
  stack.setAttribute('aria-label', parts.map((p) => `${RESULT_NAME[p.r]} ${pct(p.n, all)}`).join(', '));
  for (const p of parts) { const seg = el('i'); seg.style.flex = String(p.n); seg.style.background = TIER_COLOR[p.r]; seg.title = `${RESULT_NAME[p.r]}: ${num(p.n)} (${pct(p.n, all)})`; stack.append(seg); }
  if (mini) return stack;
  const legend = el('ul', 'legend');
  for (const p of parts) { const li = el('li'); const sw = el('i'); sw.style.background = TIER_COLOR[p.r]; li.append(sw, RESULT_NAME[p.r], el('span', '', `${num(p.n)} · ${pct(p.n, all)}`)); legend.append(li); }
  const box = el('div');
  box.append(stack, legend);
  return box;
}
const hitsOf = (tiers) => TIER_ORDER.reduce((n, t) => n + (Number(tiers?.[t]) || 0), 0);
const sumOf = (obj) => Object.values(obj ?? {}).reduce((a, n) => a + Number(n), 0);

// Links into the drill-downs.
function link(text, label, onClick, cls = 'link') {
  const a = el('a', cls, text);
  a.href = '#';
  if (label) a.setAttribute('aria-label', label);
  a.addEventListener('click', (e) => { e.preventDefault(); onClick(); });
  return a;
}
const shortPid = (pid) => pid.slice(0, 8);
const dayLink = (day) => link(`#${day} · ${fmt(day, { weekday: 'short', month: 'short', day: 'numeric' })}`, `Day #${day} in detail`, () => openDetail({ kind: 'day', day }));
const playerLink = (pid) => { const a = link(shortPid(pid), `Player ${shortPid(pid)} in detail`, () => openDetail({ kind: 'player', pid }), 'link pid'); a.title = pid; return a; };
const promptLink = (q) => link(q, null, () => openDetail({ kind: 'prompt', q }));

// Charts of the 24 hours: a UTC day's hours in local time, or the hour of day summed over the range.
const HOUR_METRIC = { start: 'games started', answer: 'answers', players: 'players' };
const hourText = (x) => `${num(x.start)} games started · ${num(x.answer)} answers · ${num(x.bounce)} bounced tries · ${num(x.finish)} finished${x.players == null ? '' : ` · ${num(x.players)} players`}`;
function dayHoursChart(rows, metric, onPick) { // rows: [{ day, h, ... }], one per UTC hour, in order
  const many = rows.length > 24;
  const items = rows.map((x) => ({ ...x, v: x[metric] ?? 0, t: hourStart(x.day, x.h), label: at(hourStart(x.day, x.h), many ? { weekday: 'short', hour: 'numeric' } : { hour: 'numeric' }) }));
  const step = many ? (rows.length <= 7 * 24 ? 24 : rows.length <= 30 * 24 ? 24 * 7 : 24 * 14) : 3;
  return chart(items, (x) => `${at(x.t, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric' })} (day #${x.day}): ${hourText(x)}`, { short: true, tick: (x, i) => i % step === 0, onPick: rows.length <= 7 * 24 ? onPick : undefined });
}
function hourOfDayChart(rows, metric) { // rows: 24 UTC hours
  const items = Array.from({ length: 24 }, (_, L) => { const x = rows[utcHourOf(L)]; return { ...x, v: x[metric] ?? 0, label: hourName(L), L }; });
  return chart(items, (x) => `${hourName(x.L)} to ${hourName((x.L + 1) % 24)} your time: ${hourText(x)}`, { short: true, tick: (x, i) => i % 3 === 0 });
}
function renderHourly() {
  const d = lastStats;
  if (!d) return;
  const noPlayers = hourMetric === 'players' && d.hourly.some((x) => x.players == null);
  put('chart-hourly', noPlayers ? el('p', 'empty-note', 'Players per hour of each day are counted for Today and 7 days; pick one of those, or Games started / Answers.') : dayHoursChart(d.hourly, hourMetric, (x) => openDetail({ kind: 'day', day: x.day })));
  put('chart-hod', hourOfDayChart(d.hourOfDay, hourMetric));
}

// Game length (finished games, whole minutes) and score distributions.
function lengthChart(hist) {
  const items = Array.from({ length: 31 }, (_, m) => ({ v: Number(hist?.[m]) || 0, label: m === 30 ? '30m+' : `${m}m`, m }));
  if (!items.some((x) => x.v)) return el('p', 'empty-note', 'No finished games yet.');
  return chart(items, (x) => `${x.m === 30 ? '30 minutes or more' : `${x.m}–${x.m + 1} minutes`}: ${num(x.v)} games`, { short: true, tick: (x, i) => i % 5 === 0 });
}
function scoreChart(hist) {
  const items = Array.from({ length: 15 }, (_, i) => ({ v: Number(hist?.[i * 50]) || 0, label: String(i * 50), b: i * 50 }));
  if (!items.some((x) => x.v)) return el('p', 'empty-note', 'No finished daily games yet.');
  return chart(items, (x) => `${x.b === 700 ? '700 (perfect)' : `${x.b}–${x.b + 49} points`}: ${num(x.v)} games`, { short: true, tick: (x, i) => i % 2 === 0 });
}
const merge = (a, b) => { const o = { ...a }; for (const [f, v] of Object.entries(b ?? {})) o[f] = (o[f] ?? 0) + v; return o; };
function renderLength() {
  const d = lastStats;
  if (!d) return;
  put('chart-length', lengthChart(d.lengths?.[lengthMode]));
  const t = d.totals || {};
  const line = (m) => `${m === 'daily' ? 'Daily' : 'Unlimited'}: ${t[`finish:${m}`] ? `${dur(t[`ms:${m}`] / t[`finish:${m}`])} on average over ${num(t[`finish:${m}`])} finished games` : 'no finished games'}`;
  $('length-note').textContent = `${line('daily')}. ${line('unlimited')}. Whole minutes from the first prompt to the end.`;
}
function secsChart(hist) {
  const n = sumOf(hist);
  if (!n) return el('p', 'empty-note', 'Nothing yet.');
  const s = secsStats(hist);
  const box = chart(Array.from({ length: 26 }, (_, s2) => ({ v: Number(hist?.[s2]) || 0, label: `${s2}s`, s: s2 })), ({ s: s2, v }) => `${s2 === 25 ? 'Out of time (25s)' : `${s2}s`}: ${num(v)} answers`, { short: true, tick: (x, i) => i % 5 === 0 });
  box.append(el('p', 'muted fine', `Average ${s.avg.toFixed(1)}s · median ${s.median}s over ${num(n)} answers (25s = the clock ran out).`));
  return box;
}

function renderStats(d) {
  const t = d.totals || {};
  const started = (t['start:daily'] || 0) + (t['start:unlimited'] || 0);
  const finished = (t['finish:daily'] || 0) + (t['finish:unlimited'] || 0);
  const answers = t.answer || 0;
  const tiers = d.tiers || {};
  const hits = hitsOf(tiers);
  const secs = secsStats(d.secs);
  const played = (t['ms:daily'] || 0) + (t['ms:unlimited'] || 0);
  const kpis = [
    ['Players', num(d.players), `${num(d.playersDaily)} daily · ${num(d.playersUnlimited)} unlimited`],
    ['Games started', num(started), `${num(t['start:daily'])} daily · ${num(t['start:unlimited'])} unlimited`],
    ['Games finished', num(finished), `${pct(finished, started)} of games started`],
    ['Answers', num(answers), `${pct(hits, answers)} on the list · ${num(t.bounce)} bounced tries`],
    ['Time to answer', secs.count ? `${secs.avg.toFixed(1)}s` : '–', secs.count ? `average per prompt · median ${secs.median}s` : 'average per prompt'],
    ['Daily game length', dur(t['finish:daily'] ? t['ms:daily'] / t['finish:daily'] : 0), `avg score ${t['finish:daily'] ? Math.round(t['score:daily'] / t['finish:daily']) : '–'} / 700`],
    ['Unlimited run', t['finish:unlimited'] ? `${(t['rounds:unlimited'] / t['finish:unlimited']).toFixed(1)}` : '–', `prompts per run · ${dur(t['finish:unlimited'] ? t['ms:unlimited'] / t['finish:unlimited'] : 0)}`],
    ['Time played', dur(played), `in ${num(finished)} finished games · ${dur((secs.avg ?? 0) * secs.count * 1000)} answering`],
  ];
  $('kpis').replaceChildren(...kpis.map(([label, value, sub]) => { const k2 = el('div', 'kpi'); k2.append(el('b', '', label), el('strong', '', value), el('span', '', sub)); return k2; }));

  put('chart-days', chart(d.perDay.map((x) => ({ ...x, v: x.players, label: fmt(x.day, { month: 'short', day: 'numeric' }) })),
    (x) => `${fmt(x.day, { weekday: 'short', month: 'short', day: 'numeric' })} (#${x.day}): ${num(x.players)} players · ${num(x.started)} games started · ${num(x.finished)} finished. Click for the day.`,
    { onPick: (x) => openDetail({ kind: 'day', day: x.day }) }));
  put('chart-tiers', tierStack(tiers));
  put('chart-secs', secsChart(d.secs));
  put('chart-scores', scoreChart(d.scores?.daily));

  lastStats = d;
  renderHourly();
  renderLength();
  $('table-days').replaceChildren(table(['Day', 'Players', 'Started', 'Finished', 'Avg daily score', 'Avg game', 'Answers', 'Bounced'], [...d.perDay].reverse().map((x) => [
    dayLink(x.day), num(x.players), num(x.started), `${num(x.finished)} (${pct(x.finished, x.started)})`, avg(x.scoreDaily, x.finishedDaily), dur(x.finished ? x.ms / x.finished : 0), num(x.answers), num(x.bounces),
  ]), [1, 2, 3, 4, 5, 6, 7]));
  renderMissed();
  $('table-typed').replaceChildren(table(['Answer', 'Prompt', 'Result', 'Times'], d.typed.map((x) => [x.a, promptLink(x.q), resChip(x.r), num(x.n)]), [3]));
  $('table-prompts').replaceChildren(promptTable(d.prompts));
  renderRecent();
}

function promptTable(list) {
  return table(['Prompt', 'Played', 'On list', 'Missed', 'Bounced', 'Avg secs', 'Rarities'], list.map((x) => {
    const timed = sumOf(x.tiers); // answers with seconds and a rarity recorded (older events have neither)
    return [promptLink(x.q), num(x.plays), pct(x.hit || 0, x.plays), pct(x.miss || 0, x.plays), num(x.bounce), timed ? (x.secs / timed).toFixed(1) : '–', tierStack(x.tiers, true)];
  }), [1, 2, 3, 4, 5]);
}

const PLAYER_SORT = {
  active: (r) => r.answer + r.bounce + r.start,
  score: (r) => r.score,
  time: (r) => Math.max(r.ms, r.secs * 1000), // time in finished games, or answering time if they never finished one
  last: (r) => r.last,
};
function playerTable(list) {
  return table(['Player', 'Days', 'Games', 'Finished', 'Score', 'Avg score', 'Time played', 'Answering', 'Answers', 'On list', 'Bounced', 'Last seen'], list.map((r) => [
    playerLink(r.pid), num(r.days), num(r.start), num(r.finish), num(r.score), avg(r.score, r.finish), dur(r.ms), dur(r.secs * 1000), num(r.answer), pct(r.hit, r.answer), num(r.bounce), stamp(r.last),
  ]), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
}
function renderPlayers() {
  if (!playersData) return;
  const by = PLAYER_SORT[playerSort];
  const list = [...playersData.players].sort((a, b) => by(b) - by(a));
  $('players-count').textContent = playersData.total > list.length ? `The ${num(list.length)} most active of ${num(playersData.total)} players` : `${num(playersData.total)} players`;
  $('table-players').replaceChildren(playerTable(list));
}

// The latest answers. One that didn't count (bounced, or left in the box when time ran out) gets an Add… button that
// opens the same editable answer, rarity picker and Add as the missed answers table.
function renderRecent() {
  if (!lastStats) return;
  $('table-recent').replaceChildren(table(['When', 'Answer', 'Prompt', 'Result', 'Secs'], lastStats.recent.map((x) => {
    const answer = el('span', 'add-row');
    answer.append(el('span', '', x.a || '(blank)'));
    if (x.a && (x.r === 'bounce' || x.r === 'miss') && !taken(x.q, x.a)) {
      const open = el('button', 'btn ghost', 'Add…');
      open.type = 'button';
      open.setAttribute('aria-label', `Add ${x.a} to the answers for ${x.q}`);
      open.addEventListener('click', () => { // the form gets a full-width row of its own, so it fits on a phone
        const form = el('tr', 'add-under');
        const cell = el('td');
        cell.colSpan = 5;
        cell.append(addRow(x.q, x.a, 'recent-status', () => loadLearned())); // which redraws the table: the answer then counts
        form.append(cell);
        open.closest('tr').after(form);
        open.remove();
        cell.querySelector('select').focus();
      });
      answer.append(open);
    }
    const when = el('span', '', ago(x.t));
    when.title = stamp(x.t);
    return [when, answer, promptLink(x.q), resChip(x.r), x.s ?? ''];
  }), [4]));
}

// ---- suggestions (the game's suggestion box: feature idea, question idea, bug, other) ----
// Its own tab: this listener shows the view; the tab handler above hides it with the others (it only knows their ids).
const SUGGEST_KIND = { feature: 'Feature idea', prompt: 'Question idea', bug: 'Bug', other: 'Other' };
let suggestionsLoaded = false;
let suggestionList = [];
let suggestionKind = 'all';

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => {
  $('view-suggestions').hidden = b.dataset.view !== 'suggestions';
  if (b.dataset.view === 'suggestions' && !suggestionsLoaded) loadSuggestions();
}));

async function loadSuggestions() {
  $('suggestions-status').textContent = 'Loading…';
  try {
    const res = await fetch('./api/reports?list=suggestions', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    suggestionsLoaded = true;
    suggestionList = data.suggestions ?? [];
    renderSuggestions();
    const more = data.total > suggestionList.length ? ` (the newest ${suggestionList.length} of ${data.total})` : '';
    $('suggestions-status').textContent = `${suggestionList.length} open${more} · updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } catch (e) {
    $('suggestions-status').textContent = `Couldn't load suggestions: ${e.message}`;
  }
}

async function handleSuggestion(s) {
  const res = await fetch('./api/reports?list=suggestions', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify({ raw: s.raw }) });
  if (!res.ok) throw new Error(`error ${res.status}`);
  suggestionList = suggestionList.filter((x) => x !== s);
  renderSuggestions();
}

function renderSuggestions() {
  for (const b of document.querySelectorAll('#suggestion-kinds button')) {
    const k = b.dataset.kind;
    const n = k === 'all' ? suggestionList.length : suggestionList.filter((s) => s.kind === k).length;
    b.textContent = `${k === 'all' ? 'All' : SUGGEST_KIND[k]} (${n})`;
    b.setAttribute('aria-pressed', String(k === suggestionKind));
  }
  const shown = suggestionList.filter((s) => suggestionKind === 'all' || s.kind === suggestionKind);
  $('table-suggestions').replaceChildren(table(['Suggestion', 'Reply to', 'When', ''], shown.map((s) => {
    const what = el('div', 'suggestion');
    what.append(el('span', `chip kind-${s.kind}`, SUGGEST_KIND[s.kind] ?? s.kind), el('p', 'suggestion-msg', s.message));
    if (s.examples) what.append(el('p', 'suggestion-ex', `Example answers: ${s.examples}`));
    let reply = el('span', 'muted', 'anonymous');
    if (s.contact) {
      reply = el('a', '', s.contact);
      reply.href = `mailto:${encodeURIComponent(s.contact).replace(/%40/g, '@')}?subject=${encodeURIComponent(`Your Mellion ${(SUGGEST_KIND[s.kind] ?? 'suggestion').toLowerCase()}`)}`;
    }
    const b = el('button', 'btn ghost', 'Mark handled');
    b.setAttribute('aria-label', `Mark handled: ${s.message.slice(0, 60)}`);
    b.addEventListener('click', async () => {
      b.disabled = true;
      try { await handleSuggestion(s); } catch (e) { b.disabled = false; $('suggestions-status').textContent = `Couldn't clear it: ${e.message}`; }
    });
    return [what, reply, el('span', 'muted', s.at ? ago(Date.parse(s.at)) : ''), b];
  })));
}
document.querySelectorAll('#suggestion-kinds button').forEach((b) => b.addEventListener('click', () => { suggestionKind = b.dataset.kind; renderSuggestions(); }));
$('suggestions-refresh').addEventListener('click', () => loadSuggestions());
// ---- drill-downs: one day, one player, one prompt ----
$('detail-back').addEventListener('click', () => {
  trail.pop();
  if (trail.length) return openDetail(trail.at(-1), false);
  $('stats-detail').hidden = true;
  $('stats-overview').hidden = false;
  scrollTo(0, overviewScroll);
});
let overviewScroll = 0;
const sameView = (a, b) => a && b && a.kind === b.kind && a.day === b.day && a.pid === b.pid && a.q === b.q;
async function openDetail(view, push = true) {
  if (push) {
    if (!trail.length) overviewScroll = scrollY;
    if (!sameView(trail.at(-1), view)) trail.push(view);
  }
  $('stats-overview').hidden = true;
  $('stats-detail').hidden = false;
  $('detail-back').textContent = trail.length > 1 ? '← Back' : '← Back to overview';
  $('detail').replaceChildren();
  $('detail-status').textContent = 'Loading…';
  scrollTo(0, 0);
  const params = view.kind === 'day' ? { view: 'day', day: view.day } : view.kind === 'player' ? { view: 'player', pid: view.pid } : { view: 'prompt', q: view.q, days: span };
  try {
    const data = await statsApi(params);
    if (!sameView(trail.at(-1), view)) return; // moved on meanwhile
    $('detail').replaceChildren(...(view.kind === 'day' ? dayDetail(data) : view.kind === 'player' ? playerDetail(data) : promptDetail(data)));
    $('detail-status').textContent = `Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } catch (e) {
    $('detail-status').textContent = `Couldn't load it: ${e.message}`;
  }
}
function head(title, ...lines) {
  const h = el('div', 'detail-head');
  h.append(el('h2', '', title), ...lines.filter(Boolean).map((l) => (l instanceof Node ? l : el('p', 'muted', l))));
  return h;
}
function kpiRow(list) {
  const row = el('div', 'kpis');
  row.append(...list.map(([label, value, sub]) => { const k2 = el('div', 'kpi'); k2.append(el('b', '', label), el('strong', '', value), el('span', '', sub ?? '')); return k2; }));
  return row;
}
function panel(title, wide, ...children) {
  const p = el('section', `panel${wide ? ' wide' : ''}`);
  p.setAttribute('aria-label', title);
  p.append(el('h2', '', title), ...children.filter(Boolean));
  return p;
}
function grid(...panels) { const g = el('div', 'stats-grid'); g.append(...panels); return g; }
// A segmented control made on the fly: redraws `into` with draw(value) when pressed.
function switcher(label, options, first, draw) {
  const box = el('div');
  const tools = el('div', 'panel-tools');
  const seg = el('div', 'seg');
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', label);
  const into = el('div');
  for (const [value, text] of options) {
    const b = el('button', '', text);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(value === first));
    b.addEventListener('click', () => { seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); into.replaceChildren(draw(value)); });
    seg.append(b);
  }
  tools.append(seg);
  into.append(draw(first));
  box.append(tools, into);
  return box;
}

function dayDetail(d) {
  const s = secsStats(d.secs);
  const answers = d.answers;
  return [
    head(`Day #${d.day} · ${fmt(d.day, { weekday: 'long', month: 'long', day: 'numeric' })}`,
      `A UTC day: ${stamp(hourStart(d.day, 0))} to ${stamp(hourStart(d.day + 1, 0))} your time (${utcName}).`),
    kpiRow([
      ['Players', num(d.players), `${num(d.playersDaily)} daily · ${num(d.playersUnlimited)} unlimited`],
      ['Games started', num(d.started), `${num(d.finished)} finished (${pct(d.finished, d.started)})`],
      ['Avg daily score', avg(d.scoreDaily, d.finishedDaily), `over ${num(d.finishedDaily)} finished daily games`],
      ['Avg game length', dur(d.finished ? d.ms / d.finished : 0), `${dur(d.ms)} played in all`],
      ['Answers', num(answers), `${pct(hitsOf(d.tiers), answers)} on the list · ${num(d.bounces)} bounced tries`],
      ['Time to answer', s.count ? `${s.avg.toFixed(1)}s` : '–', s.count ? `median ${s.median}s` : ''],
    ]),
    grid(
      panel('Hour by hour, your time', true, switcher('What to count', [['players', 'Players'], ['start', 'Games started'], ['answer', 'Answers']], 'players', (m) => dayHoursChart(d.hours.map((x) => ({ ...x, day: d.day })), m))),
      panel('Daily scores', false, scoreChart(d.scores.daily)),
      panel('Game length', false, lengthChart(merge(d.lengths.daily, d.lengths.unlimited)), el('p', 'muted fine', 'Finished games, both modes, in whole minutes.')),
      panel('Where answers land', false, tierStack(d.tiers)),
      panel('Seconds to answer', false, secsChart(d.secs)),
      panel(`Players (${num(d.playerTotal)})`, true, playerTable(d.playerList)),
      panel('Prompts played', true, promptTable(d.prompts)),
    ),
  ];
}

function playerDetail(p) {
  if (!p.found) return [head(`Player ${shortPid(p.pid)}`, 'Nothing on record for this id. Player records are kept 120 days after their last play.')];
  const t = p.totals;
  const answers = t.answer ?? 0;
  const tiers = Object.fromEntries(Object.entries(t).filter(([f]) => f.startsWith('r:')).map(([f, v]) => [f.slice(2), v]));
  const history = p.log.map((e) => {
    const when = el('span', '', stamp(e.t));
    if (e.type === 'start') return [when, dayLink(e.day), e.mode, el('span', 'muted', 'Started a game'), '', '', ''];
    if (e.type === 'finish') return [when, dayLink(e.day), e.mode, el('span', 'muted', `Finished: ${num(e.score)} points in ${e.rounds} prompts, ${dur(e.ms)}`), '', '', ''];
    return [when, dayLink(e.day), e.mode, promptLink(e.q), e.a || '(blank)', resChip(e.r), e.s ?? ''];
  });
  return [
    head(`Player ${shortPid(p.pid)}`,
      `An anonymous id kept in one browser (${p.pid}). First seen ${stamp(p.first)}, last seen ${stamp(p.last)}, your time.`),
    kpiRow([
      ['Days played', num(p.days.length), `${p.days.length ? `#${p.days.at(-1).day} to #${p.days[0].day}` : ''}`],
      ['Games', num(p.games), `${num(t['start:daily'])} daily · ${num(t['start:unlimited'])} unlimited`],
      ['Finished', num(p.finished), pct(p.finished, p.games) + ' of games started'],
      ['Score', num(p.score), `best daily ${p.bestDaily ?? '–'} / 700 · avg ${avg(p.score, p.finished)}`],
      ['Time played', dur(p.ms), 'in finished games'],
      ['Answering', dur((t.secs ?? 0) * 1000), `avg ${avg(t.secs ?? 0, answers, 1)}s per prompt`],
      ['Answers', num(answers), `${pct(t.hit ?? 0, answers)} on the list · ${num(t.bounce)} bounced tries`],
    ]),
    grid(
      panel('Where their answers land', false, tierStack(tiers)),
      panel('Days', false, table(['Day', 'Answers', 'On list', 'Bounced', 'Finished', 'Score', 'Time'], p.days.map((d) => [
        dayLink(d.day), num(d.answer), pct(d.hit, d.answer), num(d.bounce), num(d.finish), num(d.score), dur(d.ms),
      ]), [1, 2, 3, 4, 5, 6])),
      panel('History', true,
        el('p', 'muted fine', p.logFull ? `The newest ${PLAYER_LOG} events; older ones have dropped off (the totals above still count them).` : 'Everything this player did, newest first.'),
        table(['When', 'Day', 'Mode', 'Prompt', 'Typed', 'Result', 'Secs'], history, [6])),
    ),
  ];
}

function promptDetail(p) {
  const bank = byQ.get(p.q);
  const typed = p.answers.reduce((a, x) => a + x.n, 0);
  const tags = el('div', 'meta');
  if (bank) tags.append(el('span', `chip ${bank.pgh ? 'pgh' : 'cmu'}`, bank.pgh ? 'Pittsburgh' : 'CMU'), el('span', '', `${count(bank)} answers on the list`));
  else tags.append(el('span', 'chip', 'No longer in the bank'));
  const status = el('p', 'fine');
  status.id = 'detail-add-status';
  status.setAttribute('role', 'status');
  return [
    head(p.q, tags, `The last ${span === 1 ? 'day' : `${span} days`} (change the range above).`),
    kpiRow([
      ['Played', num(p.plays), `${num(p.bounce)} bounced tries too`],
      ['On the list', pct(p.hit, p.plays), `${num(p.hit)} answers`],
      ['Missed', pct(p.miss, p.plays), 'the clock ran out'],
      ['Avg secs', p.avgSecs == null ? '–' : `${p.avgSecs.toFixed(1)}s`, 'to answer'],
      ['Median secs', p.medianSecs == null ? '–' : `${p.medianSecs}s`, 'to answer'],
    ]),
    grid(
      panel('Where answers land', false, tierStack(p.tiers)),
      panel('Seconds to answer', false, secsChart(p.secsHist)),
      panel('By day', true, chart(p.trend.map((x) => ({ ...x, v: x.plays, label: fmt(x.day, { month: 'short', day: 'numeric' }) })),
        (x) => `${fmt(x.day, { weekday: 'short', month: 'short', day: 'numeric' })} (#${x.day}): played ${num(x.plays)} · ${pct(x.hit, x.plays)} on the list · ${num(x.miss)} missed · ${num(x.bounce)} bounced tries`,
        { short: true, onPick: (x) => openDetail({ kind: 'day', day: x.day }) })),
      panel('Every answer typed', true, el('p', 'muted fine', 'Answers that were played (on the list, or left in the box when time ran out), with how often each was typed.'),
        table(['Answer', 'Result', 'Times', 'Share'], p.answers.map((x) => [x.a || '(blank)', resChip(x.r), num(x.n), pct(x.n, typed)]), [2, 3])),
      panel('Bounced answers', true, el('p', 'muted fine', 'Tries that were not on the list. Fix the spelling, pick a rarity and Add to make one count.'), status,
        table(['Answer', 'Times'], p.bounced.map((x) => [x.a && bank && !taken(p.q, x.a) ? addRow(p.q, x.a, 'detail-add-status', () => loadLearned()) : x.a || '(blank)', num(x.n)]), [1])),
    ),
  ];
}

// ---- the question bank: every question, its answers, and the admin's edits to them (bank.js, api/bank.js) ----
// Its own tab: this listener shows the view; the tab handler above hides the others.
let bankFilter = 'all';
let bankLearned = []; // answers the admin added (learned.js): [{ q, a, tier, key }]
let openQ = null; // the question open in the editor
const bankPicked = new Set(); // questions ticked in the list, for removing or restoring many at once

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => {
  $('view-bank').hidden = b.dataset.view !== 'bank';
  if (b.dataset.view === 'bank') loadBank();
}));

async function loadBankEdits() {
  try {
    const res = await fetch('./api/bank', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    bankEdits = data.edits ?? {};
  } catch (e) {
    setStatus('qb-status', `Couldn't load the bank's edits: ${e.message}`, true);
  }
}
async function loadBank() {
  setStatus('qb-status', 'Loading…');
  await loadBankEdits();
  try {
    const res = await fetch('./api/learned', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    bankLearned = data.answers ?? [];
    setStatus('qb-status', '');
  } catch (e) {
    setStatus('qb-status', `Couldn't load added answers: ${e.message}`, true);
  }
  renderBankView();
}

// A question as it plays now: prompts.js with the edits, plus the answers the admin added.
// Kept until its edit changes: judge caches each prompt object's answers, and the course prompt has 11,000.
const liveCache = new Map();
function liveOf(p) {
  const e = bankEdits[p.q];
  const k = JSON.stringify(e ?? null);
  if (liveCache.get(p.q)?.k !== k) liveCache.set(p.q, { k, p: edited(p, e) });
  return liveCache.get(p.q).p;
}
const addedTo = (q) => bankLearned.filter((x) => x.q === q);
const isEdited = (p) => Boolean(bankEdits[p.q] && (bankEdits[p.q].drop || bankEdits[p.q].tier || bankEdits[p.q].text)) || addedTo(p.q).length > 0;
const goneFrom = (p) => bankEdits[p.q]?.off;
const statusOf = (p) => {
  const off = goneFrom(p);
  if (!off) return null;
  return off <= today ? `Removed since #${off}` : `Removed from #${off} (${fmt(off, { weekday: 'short', month: 'short', day: 'numeric' })})`;
};

function renderBankView() {
  $('qb-browse').hidden = Boolean(openQ);
  $('qb-detail').hidden = !openQ;
  if (openQ) return renderBankEditor(byQ.get(openQ));
  const term = $('qb-search').value.trim().toLowerCase();
  const list = PROMPTS.filter((p) => {
    if (bankFilter === 'live' && goneFrom(p)) return false;
    if (bankFilter === 'removed' && !goneFrom(p)) return false;
    if (bankFilter === 'edited' && !isEdited(p)) return false;
    if (!term) return true;
    const live = liveOf(p);
    const text = [p.q, ...answersOf(live).map((a) => a.s), ...addedTo(p.q).map((x) => x.a)].join(' ').toLowerCase();
    return text.includes(term);
  });
  $('qb-count').textContent = `${list.length} of ${PROMPTS.length} questions · ${PROMPTS.filter((p) => goneFrom(p)).length} removed · ${PROMPTS.filter(isEdited).length} edited`;
  const t = table(['', 'Question', 'Answers', 'Status', ''], list.map((p) => {
    const tick = el('input');
    tick.type = 'checkbox';
    tick.checked = bankPicked.has(p.q);
    tick.setAttribute('aria-label', `Select ${p.q}`);
    tick.addEventListener('change', () => { if (tick.checked) bankPicked.add(p.q); else bankPicked.delete(p.q); renderBulk(list); });
    const q = el('span');
    q.append(el('span', `chip ${p.pgh ? 'pgh' : 'cmu'}`, p.pgh ? 'PGH' : 'CMU'), ' ', link(p.q, `Edit ${p.q}`, () => openBank(p.q)));
    const status = el('span');
    if (statusOf(p)) status.append(el('span', 'chip gone', statusOf(p)));
    else if (isEdited(p)) status.append(el('span', 'chip edited', 'Edited'));
    else status.append(el('span', 'muted', 'As written'));
    const open = el('button', 'btn ghost', 'Edit');
    open.type = 'button';
    open.setAttribute('aria-label', `Edit ${p.q}`);
    open.addEventListener('click', () => openBank(p.q));
    return [tick, q, num(answersOf(liveOf(p)).length + addedTo(p.q).length), status, open];
  }), [2]);
  // The header's box ticks (or clears) every question shown: with the search and the filter, a quick way to pick a set.
  const all = t.querySelector?.('th');
  if (all) {
    const box = el('input');
    box.type = 'checkbox';
    box.id = 'qb-all';
    box.setAttribute('aria-label', 'Select every question shown');
    box.addEventListener('change', () => {
      for (const p of list) { if (box.checked) bankPicked.add(p.q); else bankPicked.delete(p.q); }
      renderBankView();
    });
    all.append(box);
    all.className = 'qb-tick';
  }
  $('qb-list').replaceChildren(t);
  renderBulk(list);
}
// The bar over the list: how many are ticked, and what to do with them.
function renderBulk(shown) {
  for (const q of bankPicked) if (!byQ.has(q)) bankPicked.delete(q);
  const picked = [...bankPicked].map((q) => byQ.get(q));
  const out = picked.filter((p) => goneFrom(p)).length;
  const hidden = picked.filter((p) => !shown.includes(p)).length;
  $('qb-bulk').hidden = !picked.length;
  $('qb-picked').textContent = `${picked.length} selected${hidden ? ` (${hidden} not shown by this search or filter)` : ''}`;
  $('qb-bulk-remove').textContent = `Remove ${picked.length - out || ''}`.trim();
  $('qb-bulk-remove').disabled = picked.length === out;
  $('qb-bulk-restore').textContent = `Put back ${out || ''}`.trim();
  $('qb-bulk-restore').disabled = !out;
  const box = $('qb-all');
  if (box) {
    const on = shown.filter((p) => bankPicked.has(p.q)).length;
    box.checked = on > 0 && on === shown.length;
    box.indeterminate = on > 0 && on < shown.length;
  }
}
async function bulkBank(op) {
  const picked = [...bankPicked].map((q) => byQ.get(q)).filter((p) => (op === 'remove' ? !goneFrom(p) : goneFrom(p)));
  if (!picked.length) return;
  const n = `${picked.length} question${picked.length === 1 ? '' : 's'}`;
  if (op === 'remove' && !confirm(`Remove ${n} from the game? They stop appearing from tomorrow (day #${today + 1}); today's climb keeps them. You can put them back.`)) return;
  const buttons = [$('qb-bulk-remove'), $('qb-bulk-restore')];
  await bankChange(buttons, async () => {
    const res = await fetch('./api/bank', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify({ qs: picked.map((p) => p.q), op }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    for (const { q, edit } of data.changes ?? []) { if (edit) bankEdits[q] = edit; else delete bankEdits[q]; }
    bankPicked.clear();
  }, op === 'remove' ? `Removed ${n} from day #${today + 1}.` : `Put back ${n}.`);
  buttons.forEach((b) => { b.disabled = false; });
  renderBankView();
}
$('qb-bulk-remove').addEventListener('click', () => bulkBank('remove'));
$('qb-bulk-restore').addEventListener('click', () => bulkBank('restore'));
$('qb-bulk-clear').addEventListener('click', () => { bankPicked.clear(); renderBankView(); });
function openBank(q) {
  openQ = q;
  $('qb-find').value = '';
  setStatus('qb-status', '');
  renderBankView();
  window.scrollTo(0, 0);
}
$('qb-back').addEventListener('click', () => { openQ = null; setStatus('qb-status', ''); renderBankView(); });
$('qb-search').addEventListener('input', renderBankView);
$('qb-find').addEventListener('input', renderBankView);
document.querySelectorAll('#qb-filter button').forEach((b) => b.addEventListener('click', () => {
  bankFilter = b.dataset.filter;
  document.querySelectorAll('#qb-filter button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  renderBankView();
}));

async function bankApi(body) {
  const res = await fetch('./api/bank', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `error ${res.status}`);
  if (data.edit) bankEdits[data.q] = data.edit;
  else delete bankEdits[data.q];
  return data;
}
// Run a change, say how it went, and redraw (and the daily picks, which depend on which questions are in play).
async function bankChange(buttons, work, done) {
  buttons.forEach((b) => { b.disabled = true; });
  try {
    await work();
    setStatus('qb-status', `${done} It counts in the game within a minute.`);
    renderBankView();
    renderAll();
  } catch (e) {
    buttons.forEach((b) => { b.disabled = false; });
    setStatus('qb-status', `Couldn't save it: ${e.message}`, true);
  }
}
async function learnedChange(method, query, body) {
  const res = await fetch(`./api/learned${query}`, { method, headers: { 'x-admin-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `error ${res.status}`);
  const fresh = await fetch('./api/learned', { headers: { 'x-admin-key': key } }).then((r) => r.json()).catch(() => null);
  if (fresh?.answers) bankLearned = fresh.answers;
  return data;
}

const tierPicker = (value, tiers, label) => {
  const pick = el('select');
  pick.setAttribute('aria-label', label);
  for (const t of tiers) pick.append(Object.assign(el('option', '', `${TIERS[t].name} · ${TIERS[t].points}`), { value: t, selected: t === value }));
  return pick;
};
const button = (text, label, cls = 'btn ghost') => { const b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); return b; };

function renderBankEditor(p) {
  const e = bankEdits[p.q] ?? {};
  const live = liveOf(p);
  const tierOf = new Map(answersOf(live).map((a) => [a.s, a.tier]));
  const find = $('qb-find').value.trim().toLowerCase();
  const hit = (s) => !find || s.toLowerCase().includes(find);
  const all = answersOf(p).filter((a) => !(e.drop ?? []).includes(a.name)).map((a) => {
    const s = e.text?.[a.name] ?? a.s;
    return { name: a.name, s, tier: tierOf.get(s), was: a, changed: s !== a.s || tierOf.get(s) !== a.tier };
  });
  const rows = all.filter((r) => hit(r.s));
  const out = [];

  const head = el('div', 'qb-head');
  const title = el('div', 'detail-head');
  const h = el('h2', '', p.q);
  h.id = 'qb-title';
  const m = el('p', 'meta');
  m.append(el('span', `chip ${p.pgh ? 'pgh' : 'cmu'}`, p.pgh ? 'PGH' : 'CMU'), ` ${num(all.length + addedTo(p.q).length)} answers${find ? ` · ${num(rows.length + addedTo(p.q).filter((x) => hit(x.a)).length)} match "${find}"` : ''} `);
  if (statusOf(p)) m.append(el('span', 'chip gone', statusOf(p)));
  title.append(h, m);
  const off = goneFrom(p);
  const toggle = off
    ? button('Put back in the game', `Put ${p.q} back in the game`, 'btn')
    : button('Remove from the game', `Remove ${p.q} from the game`);
  toggle.addEventListener('click', () => {
    if (!off && !confirm(`Remove "${p.q}" from the game? It stops appearing from tomorrow (day #${today + 1}); today's climb keeps it. You can put it back.`)) return;
    bankChange([toggle], () => bankApi({ q: p.q, op: off ? 'restore' : 'remove' }), off ? 'Put back.' : `Removed from day #${today + 1}.`);
  });
  head.append(title, toggle);
  out.push(head);

  for (const t of TIER_ORDER) {
    const mine = rows.filter((r) => r.tier === t);
    const theirs = addedTo(p.q).filter((x) => (x.tier ?? 'freshman') === t && hit(x.a));
    if (!mine.length && !theirs.length) continue;
    const sec = el('section', 'qb-tier');
    const h3 = el('h3', '', `${TIERS[t].name} `);
    h3.append(el('span', 'muted', `${TIERS[t].points} pts · ${mine.length + theirs.length}`));
    sec.append(h3);
    for (const r of mine) {
      const row = el('div', 'qb-row');
      const text = Object.assign(el('input', 'answer-edit'), { type: 'text', value: r.s, maxLength: 300 });
      text.setAttribute('aria-label', `Spellings of ${r.name}`);
      const pick = tierPicker(r.tier, TIER_ORDER, `Rarity of ${r.name}`);
      const save = button('Save', `Save ${r.name}`, 'btn');
      save.disabled = true;
      const dirty = () => { save.disabled = text.value.trim() === r.s && pick.value === r.tier; };
      text.addEventListener('input', dirty);
      pick.addEventListener('change', dirty);
      const drop = button('Remove', `Remove ${r.name}`);
      const parts = [text, pick, save, drop];
      save.addEventListener('click', () => bankChange(parts, async () => {
        // The rarity first: a new gem may need the old one moved before a respelling is checked.
        if (pick.value !== r.tier) await bankApi({ q: p.q, op: 'answer', name: r.name, tier: pick.value });
        if (text.value.trim() !== r.s) await bankApi({ q: p.q, op: 'answer', name: r.name, text: text.value });
      }, `Saved "${nameOfText(text.value) || r.name}".`));
      drop.addEventListener('click', () => bankChange(parts, () => bankApi({ q: p.q, op: 'answer', name: r.name, drop: true }), `Removed "${r.name}".`));
      row.append(text, pick, save, drop);
      if (r.changed) {
        const reset = button('Undo edits', `Undo edits to ${r.name}`);
        reset.title = `As written: ${r.was.s} (${TIERS[r.was.tier].name})`;
        reset.addEventListener('click', () => bankChange([...parts, reset], () => bankApi({ q: p.q, op: 'answer', name: r.name, reset: true }), `"${r.name}" is back as written.`));
        row.append(el('span', 'chip edited', 'Edited'), reset);
      }
      sec.append(row);
    }
    for (const x of theirs) {
      const row = el('div', 'qb-row');
      const pick = tierPicker(x.tier ?? 'freshman', ADDABLE, `Rarity of ${x.a}`);
      const drop = button('Remove', `Remove ${x.a}`);
      pick.addEventListener('change', () => bankChange([pick, drop], () => learnedChange('POST', '', { q: p.q, a: x.a, tier: pick.value }), `Moved "${x.a}".`));
      drop.addEventListener('click', () => bankChange([pick, drop], () => learnedChange('DELETE', `?key=${encodeURIComponent(x.key)}`), `Removed "${x.a}". It won't be learned again.`));
      row.append(el('span', 'fixed-answer', x.a), pick, drop, el('span', 'chip', 'Added'));
      sec.append(row);
    }
    out.push(sec);
  }

  const dropped = answersOf(p).filter((a) => (e.drop ?? []).includes(a.name));
  if (dropped.length) {
    const sec = el('section', 'qb-tier');
    sec.append(el('h3', '', 'Removed answers'));
    for (const a of dropped) {
      const row = el('div', 'qb-row');
      const back = button('Put back', `Put back ${a.name}`);
      back.addEventListener('click', () => bankChange([back], () => bankApi({ q: p.q, op: 'answer', name: a.name, reset: true }), `"${a.name}" is back.`));
      row.append(el('span', 'fixed-answer', a.s), el('span', 'muted', TIERS[a.tier].name), back);
      sec.append(row);
    }
    out.push(sec);
  }

  const add = el('section', 'qb-tier');
  add.append(el('h3', '', 'Add an answer'));
  add.append(addRow(p.q, '', 'qb-status', async () => {
    const fresh = await fetch('./api/learned', { headers: { 'x-admin-key': key } }).then((r) => r.json()).catch(() => null);
    if (fresh?.answers) bankLearned = fresh.answers;
    renderBankView();
  }));
  out.push(add);
  $('qb-editor').replaceChildren(...out);
}
const nameOfText = (s) => String(s).split('|')[0].trim();

if (key) unlock(key);
else $('lock').hidden = false;
