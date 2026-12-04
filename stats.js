// Anonymous play analytics, shared by the game (event shapes), api/event.js + api/stats.js (Redis), and
// the local server. Nothing personal is kept: a random player id made in the browser (to count unique
// players), what was typed into the answer box (trimmed, 60 characters max), timings and results.
// Days are UTC calendar days numbered like the daily climb (#1 = 2026-12-01).
import { TIER_ORDER, SECONDS } from './logic.js';

export const KEEP_DAYS = 120; // per-day stats expire after this
export const RECENT = 300; // the live feed keeps this many answers
export const MAX_TEXT = 60;
const SEP = '\u0001';
const k = (day, what) => `mellion:stats:${day}:${what}`;
export const RECENT_KEY = 'mellion:stats:recent';

const MODES = new Set(['daily', 'unlimited']);
const RESULTS = new Set([...TIER_ORDER, 'miss', 'bounce']);
const text = (s) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, MAX_TEXT) : '');
const int = (n, lo, hi) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : null);

// What the game may send. Anything else is dropped.
//   { pid, type: 'start', mode }
//   { pid, type: 'answer', mode, q, text, result: tier | 'miss' | 'bounce', secs }
//   { pid, type: 'finish', mode, score, rounds, ms }
export function cleanEvent(e, questions) {
  if (!e || typeof e !== 'object' || typeof e.pid !== 'string' || !/^[a-z0-9]{8,40}$/.test(e.pid) || !MODES.has(e.mode)) return null;
  const base = { pid: e.pid, type: e.type, mode: e.mode };
  if (e.type === 'start') return base;
  if (e.type === 'answer') {
    if (!questions.has(e.q) || !RESULTS.has(e.result)) return null;
    const secs = int(e.secs, 0, SECONDS);
    return { ...base, q: e.q, text: text(e.text), result: e.result, secs };
  }
  if (e.type === 'finish') {
    const rounds = int(e.rounds, 1, 1000);
    const score = int(e.score, 0, rounds * 100);
    const ms = int(e.ms, 0, 6 * 3600e3);
    if (rounds == null || score == null || ms == null) return null;
    return { ...base, score, rounds, ms };
  }
  return null;
}

// The Redis commands one event turns into, for UTC day `day`, at time `now` (ms).
export function eventCommands(ev, day, now) {
  const c = [];
  const counts = k(day, 'counts');
  c.push(['PFADD', k(day, 'players'), ev.pid], ['PFADD', k(day, `players:${ev.mode}`), ev.pid]);
  if (ev.type === 'start') c.push(['HINCRBY', counts, `start:${ev.mode}`, 1]);
  if (ev.type === 'answer') {
    if (ev.result === 'bounce') {
      c.push(['HINCRBY', counts, 'bounce', 1]);
      if (ev.text) c.push(['ZINCRBY', k(day, 'bounced'), 1, `${ev.q}${SEP}${ev.text.toLowerCase()}`]);
    } else {
      c.push(['HINCRBY', counts, 'answer', 1], ['HINCRBY', k(day, 'tiers'), ev.result, 1]);
      c.push(['HINCRBY', k(day, 'prompts'), `${ev.q}${SEP}plays`, 1], ['HINCRBY', k(day, 'prompts'), `${ev.q}${SEP}${ev.result === 'miss' ? 'miss' : 'hit'}`, 1]);
      if (ev.secs != null) c.push(['HINCRBY', k(day, 'secs'), String(ev.secs), 1]);
      if (ev.text) c.push(['ZINCRBY', k(day, 'typed'), 1, `${ev.q}${SEP}${ev.text.toLowerCase()}${SEP}${ev.result}`]);
    }
    c.push(['LPUSH', RECENT_KEY, JSON.stringify({ t: now, mode: ev.mode, q: ev.q, a: ev.text, r: ev.result, s: ev.secs })], ['LTRIM', RECENT_KEY, 0, RECENT - 1]);
  }
  if (ev.type === 'finish') {
    c.push(['HINCRBY', counts, `finish:${ev.mode}`, 1], ['HINCRBY', counts, `ms:${ev.mode}`, ev.ms], ['HINCRBY', counts, `rounds:${ev.mode}`, ev.rounds], ['HINCRBY', counts, `score:${ev.mode}`, ev.score]);
  }
  for (const what of ['players', `players:${ev.mode}`, 'counts', 'tiers', 'prompts', 'secs', 'typed', 'bounced']) c.push(['EXPIRE', k(day, what), KEEP_DAYS * 86400]);
  return c;
}

// The reads for a day range, and how to turn their results into the admin summary.
export const TOP = 60;
export function summaryCommands(days) {
  const keys = (what) => days.map((d) => k(d, what));
  return [
    ['PFCOUNT', ...keys('players')],
    ['PFCOUNT', ...keys('players:daily')],
    ['PFCOUNT', ...keys('players:unlimited')],
    ...days.map((d) => ['PFCOUNT', k(d, 'players')]),
    ...days.map((d) => ['HGETALL', k(d, 'counts')]),
    ...days.map((d) => ['HGETALL', k(d, 'tiers')]),
    ...days.map((d) => ['HGETALL', k(d, 'prompts')]),
    ...days.map((d) => ['HGETALL', k(d, 'secs')]),
    ...days.map((d) => ['ZREVRANGE', k(d, 'typed'), 0, TOP * 3, 'WITHSCORES']),
    ...days.map((d) => ['ZREVRANGE', k(d, 'bounced'), 0, TOP * 3, 'WITHSCORES']),
    ['LRANGE', RECENT_KEY, 0, 99],
  ];
}

const pairs = (r) => (Array.isArray(r) ? Object.fromEntries(r.reduce((a, v, i) => (i % 2 ? a : [...a, [v, r[i + 1]]]), [])) : r ?? {});
const add = (into, obj) => { for (const [f, v] of Object.entries(pairs(obj))) into[f] = (into[f] ?? 0) + Number(v); return into; };
function topOf(lists, n) {
  const sum = {};
  for (const l of lists) { const p = Array.isArray(l) ? l : []; for (let i = 0; i < p.length; i += 2) sum[p[i]] = (sum[p[i]] ?? 0) + Number(p[i + 1]); }
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, n);
}

export function summarize(days, results) {
  const n = days.length;
  let i = 0;
  const take = (m) => results.slice(i, (i += m));
  const [[players], [playersDaily], [playersUnlimited]] = [take(1), take(1), take(1)];
  const perDayPlayers = take(n);
  const counts = take(n).map(pairs);
  const tiers = take(n).reduce(add, {});
  const prompts = take(n).reduce(add, {});
  const secs = take(n).reduce(add, {});
  const typed = topOf(take(n), TOP).map(([m, c]) => { const [q, a, r] = m.split(SEP); return { q, a, r, n: c }; });
  const bounced = topOf(take(n), TOP).map(([m, c]) => { const [q, a] = m.split(SEP); return { q, a, n: c }; });
  const recent = (take(1)[0] ?? []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);

  const total = counts.reduce((t, c) => add(t, c), {});
  const byPrompt = {};
  for (const [f, v] of Object.entries(prompts)) { const [q, what] = f.split(SEP); (byPrompt[q] ??= { q, plays: 0, hit: 0, miss: 0 })[what] = v; }
  return {
    days,
    players: Number(players) || 0,
    playersDaily: Number(playersDaily) || 0,
    playersUnlimited: Number(playersUnlimited) || 0,
    perDay: days.map((d, j) => ({ day: d, players: Number(perDayPlayers[j]) || 0, started: (Number(counts[j]['start:daily']) || 0) + (Number(counts[j]['start:unlimited']) || 0), finished: (Number(counts[j]['finish:daily']) || 0) + (Number(counts[j]['finish:unlimited']) || 0) })),
    totals: total,
    tiers,
    secs,
    prompts: Object.values(byPrompt).sort((a, b) => b.plays - a.plays),
    typed,
    bounced,
    recent,
  };
}
