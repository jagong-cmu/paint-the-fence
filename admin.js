// Mellion admin: pick the 7 prompts for any day. Talks to /api/schedule with the admin password.
import PROMPTS from './prompts.js';
import { ROUNDS, TIER_ORDER, TIERS, dayNumber, dailyPrompts } from './logic.js';
import { dateOfDay } from './schedule.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const KEY_STORE = 'mellion-admin-key';
const BACK = 3; // days shown before today
const AHEAD = 27; // and after
const NEAR = 14; // "recently picked" window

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
    if (store) await loadRange();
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
    saved = (await api('GET', `?from=${first}&to=${last}`)).days ?? {};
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
  draft = [...(saved[n] ?? [])];
  dirty = false;
  setStatus('status', '');
  renderAll();
}

// ---- editor ----
function usedNear(q) { // other days within the window that picked this question
  return Object.entries(saved).map(([d, qs]) => Number(d)).filter((d) => d !== selected && Math.abs(d - selected) <= NEAR && saved[d].includes(q));
}

function renderEditor() {
  $('day-title').textContent = `Day #${selected} · ${fmt(selected, { weekday: 'long', month: 'long', day: 'numeric' })}${dirty ? ' · unsaved' : ''}`;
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
    [draft.length === ROUNDS, draft.length === ROUNDS ? `${ROUNDS} of ${ROUNDS} picked` : `${draft.length} of ${ROUNDS} picked; the rest come from the automatic set`],
    [pgh === 1, `${pgh} Pittsburgh prompt${pgh === 1 ? '' : 's'} (the automatic sets use 1, the rest CMU)`],
    [!repeats.length, repeats.length ? `${repeats.length} also picked within ${NEAR} days: ${repeats.map((q) => `"${q}" (#${usedNear(q).join(', #')})`).join('; ')}` : `No repeats within ${NEAR} days`],
  ];
  $('checks').replaceChildren(...checks.map(([ok, text]) => el('li', ok ? '' : 'warn', text)));
  $('save').disabled = !dirty || !draft.length;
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
  dirty = JSON.stringify(draft) !== JSON.stringify(saved[selected] ?? []);
  renderAll();
}

$('auto').addEventListener('click', () => {
  if (draft.length && !confirm('Replace the current picks with the automatic set for this day?')) return;
  draft = dailyPrompts(PROMPTS, selected).map((p) => p.q);
  change();
  setStatus('status', 'Loaded the automatic set. Swap out what you don’t like, then save.');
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
    draft = [];
    dirty = false;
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
  const list = PROMPTS.filter((p) => (scope === 'all' || (scope === 'pgh') === Boolean(p.pgh))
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
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
  scope = b.dataset.scope;
  document.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  renderBank();
}));

function renderAll() {
  renderDays();
  renderEditor();
  renderBank();
}

if (key) unlock(key);
else $('lock').hidden = false;
