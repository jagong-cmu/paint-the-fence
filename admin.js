// Mellion admin: pick the 7 prompts for any day. Talks to /api/schedule with the admin password.
import PROMPTS from './prompts.js';
import { ROUNDS, TIER_ORDER, TIERS, dayNumber, dailyPrompts, judge, norm } from './logic.js';
import { ADDABLE } from './learned.js';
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
    $('tabs').hidden = false;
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

// ---- stats ----
const TIER_COLOR = { freshman: '#a8adb5', tryhard: '#ff9a3c', upper: '#47a3ff', grad: '#3fcf7a', tenured: '#a77bff', scotty: '#ff3355', miss: '#6a6a80', bounce: '#3a3a4c' };
const RESULT_NAME = { ...Object.fromEntries(TIER_ORDER.map((t) => [t, TIERS[t].name])), miss: 'Miss', bounce: 'Not on list' };
let span = 7;
let statsLoaded = false;
let lastStats = null; // for the missed-answers table, which also needs the added answers
let added = []; // the learned store: answers already added
const num = (n) => Number(n || 0).toLocaleString();
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');
const dur = (ms) => { if (!ms) return '–'; const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`; };
const ago = (t) => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? `${s}s ago` : s < 3600 ? `${Math.floor(s / 60)}m ago` : s < 86400 ? `${Math.floor(s / 3600)}h ago` : `${Math.floor(s / 86400)}d ago`; };
const resChip = (r) => { const c = el('span', 'res', RESULT_NAME[r] ?? r); c.style.background = TIER_COLOR[r] ?? '#555'; if (r === 'bounce' || r === 'miss') c.style.color = 'var(--ink)'; return c; };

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
}));
$('refresh').addEventListener('click', () => loadStats());

async function loadStats() {
  $('stats-status').textContent = 'Loading…';
  try {
    const res = await fetch(`./api/stats?days=${span}`, { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    statsLoaded = true;
    renderStats(data);
    loadLearned();
    $('stats-status').textContent = `Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } catch (e) {
    $('stats-status').textContent = `Couldn't load stats: ${e.message}`;
  }
}

// Answers the players taught the game (learned.js): list them, and remove the ones that shouldn't count.
async function loadLearned() {
  try {
    const res = await fetch('./api/learned', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `error ${res.status}`);
    added = data.answers ?? [];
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
  if (judge(p, a).tier) return true;
  return added.some((x) => x.q === q && norm(x.a) === norm(a));
}
function renderMissed() {
  if (!lastStats) return;
  const rows = new Map();
  const put = (q, a, n, how) => {
    if (!a || taken(q, a)) return;
    const k = `${q}\u0001${norm(a)}`;
    const r = rows.get(k) ?? rows.set(k, { q, a, n: 0, how: new Set() }).get(k);
    r.n += n;
    r.how.add(how);
  };
  for (const x of lastStats.bounced) put(x.q, x.a, x.n, 'Not on list');
  for (const x of lastStats.typed) if (x.r === 'miss') put(x.q, x.a, x.n, 'Out of time');
  const list = [...rows.values()].sort((a, b) => b.n - a.n);
  $('table-bounced').replaceChildren(table(['Answer (fix the spelling, pick a rarity, Add)', 'Prompt', 'Times'], list.map((x) => {
    const add = addRow(x.q, x.a, 'missed-status', () => loadLearned()); // refreshes both tables: it moves from here to Added answers
    const prompt = el('span', '', x.q);
    const how = el('span', 'muted fine', ` · ${[...x.how].join(', ')}`);
    const cell = el('span');
    cell.append(prompt, how);
    return [add, cell, num(x.n)];
  }), [2]));
}

// An editable answer, a rarity picker and an Add button that teaches the game that answer (api/learned.js).
function addRow(q, a, statusId, done) {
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
      const res = await fetch('./api/learned', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify({ q, a: text.value, tier: pick.value }) });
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

// One-series bar chart: values over labels, a hover/focus readout, the count on the tallest bars.
function bars(target, readout, items, describe, every = 1) {
  const most = Math.max(1, ...items.map((x) => x.v));
  const idle = items.length ? '' : 'Nothing yet.';
  $(readout).textContent = idle;
  $(target).replaceChildren(...items.map((x, i) => {
    const b = el('div', 'bar');
    b.tabIndex = 0;
    const text = describe(x);
    b.setAttribute('aria-label', text);
    const fill = el('i');
    fill.style.height = x.v ? `${Math.max(2, Math.round((x.v / most) * 100))}%` : '0';
    b.append(fill);
    if (x.v === most && x.v) b.append(el('b', '', num(x.v)));
    for (const ev of ['mouseenter', 'focus']) b.addEventListener(ev, () => ($(readout).textContent = text));
    for (const ev of ['mouseleave', 'blur']) b.addEventListener(ev, () => ($(readout).textContent = idle));
    return b;
  }));
  const axis = el('div', 'axis');
  const marks = items.filter((_, i) => i % every === 0 || i === items.length - 1);
  axis.append(...(marks.length > 1 ? [marks[0], marks[marks.length - 1]] : marks).map((x) => el('span', '', x.label)));
  $(target).after(axis);
  $(target).parentElement.querySelectorAll('.axis').forEach((a, i, all) => { if (i < all.length - 1) a.remove(); });
}

function renderStats(d) {
  const t = d.totals || {};
  const started = (t['start:daily'] || 0) + (t['start:unlimited'] || 0);
  const finished = (t['finish:daily'] || 0) + (t['finish:unlimited'] || 0);
  const answers = t.answer || 0;
  const tiers = d.tiers || {};
  const hits = TIER_ORDER.reduce((n, k2) => n + (Number(tiers[k2]) || 0), 0);
  const secsTotal = Object.entries(d.secs || {}).reduce((a, [s2, n]) => a + Number(s2) * n, 0);
  const secsCount = Object.values(d.secs || {}).reduce((a, n) => a + Number(n), 0);
  const kpis = [
    ['Players', num(d.players), `${num(d.playersDaily)} daily · ${num(d.playersUnlimited)} unlimited`],
    ['Games started', num(started), `${num(t['start:daily'])} daily · ${num(t['start:unlimited'])} unlimited`],
    ['Games finished', num(finished), `${pct(finished, started)} of games started`],
    ['Answers', num(answers), `${pct(hits, answers)} on the list · ${num(t.bounce)} bounced tries`],
    ['Time to answer', secsCount ? `${(secsTotal / secsCount).toFixed(1)}s` : '–', 'average per prompt'],
    ['Daily game length', dur(t['finish:daily'] ? t['ms:daily'] / t['finish:daily'] : 0), `avg score ${t['finish:daily'] ? Math.round(t['score:daily'] / t['finish:daily']) : '–'} / 700`],
    ['Unlimited run', t['finish:unlimited'] ? `${(t['rounds:unlimited'] / t['finish:unlimited']).toFixed(1)}` : '–', `prompts per run · ${dur(t['finish:unlimited'] ? t['ms:unlimited'] / t['finish:unlimited'] : 0)}`],
  ];
  $('kpis').replaceChildren(...kpis.map(([label, value, sub]) => { const k2 = el('div', 'kpi'); k2.append(el('b', '', label), el('strong', '', value), el('span', '', sub)); return k2; }));

  bars('chart-days', 'read-days', d.perDay.map((x) => ({ v: x.players, label: fmt(x.day, { month: 'short', day: 'numeric' }), x })),
    ({ x }) => `${fmt(x.day, { weekday: 'short', month: 'short', day: 'numeric' })} (#${x.day}): ${num(x.players)} players · ${num(x.started)} games started · ${num(x.finished)} finished`);

  const parts = [...TIER_ORDER, 'miss'].map((r) => ({ r, n: Number(tiers[r]) || 0 })).filter((p) => p.n);
  const all = parts.reduce((a, p) => a + p.n, 0);
  const box = $('chart-tiers');
  if (!all) box.replaceChildren(el('p', 'empty-note', 'Nothing yet.'));
  else {
    const stack = el('div', 'stack');
    stack.setAttribute('role', 'img');
    stack.setAttribute('aria-label', parts.map((p) => `${RESULT_NAME[p.r]} ${pct(p.n, all)}`).join(', '));
    for (const p of parts) { const seg = el('i'); seg.style.flex = String(p.n); seg.style.background = TIER_COLOR[p.r]; seg.title = `${RESULT_NAME[p.r]}: ${num(p.n)} (${pct(p.n, all)})`; stack.append(seg); }
    const legend = el('ul', 'legend');
    for (const p of parts) { const li = el('li'); const sw = el('i'); sw.style.background = TIER_COLOR[p.r]; li.append(sw, RESULT_NAME[p.r], el('span', '', `${num(p.n)} · ${pct(p.n, all)}`)); legend.append(li); }
    box.replaceChildren(stack, legend);
  }

  const secs = Array.from({ length: 26 }, (_, s2) => ({ v: Number(d.secs?.[s2]) || 0, label: `${s2}s`, s: s2 }));
  bars('chart-secs', 'read-secs', secsCount ? secs : [], ({ s, v }) => `${s === 25 ? 'Out of time (25s)' : `${s}s`}: ${num(v)} answers`);

  lastStats = d;
  renderMissed();
  $('table-typed').replaceChildren(table(['Answer', 'Prompt', 'Result', 'Times'], d.typed.map((x) => [x.a, x.q, resChip(x.r), num(x.n)]), [3]));
  $('table-prompts').replaceChildren(table(['Prompt', 'Played', 'Missed'], d.prompts.map((x) => [x.q, num(x.plays), pct(x.miss || 0, x.plays)]), [1, 2]));
  renderRecent();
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
    return [ago(x.t), answer, x.q, resChip(x.r), x.s ?? ''];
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
      reply.href = `mailto:${s.contact}?subject=${encodeURIComponent(`Your Mellion ${(SUGGEST_KIND[s.kind] ?? 'suggestion').toLowerCase()}`)}`;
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

if (key) unlock(key);
else $('lock').hidden = false;
