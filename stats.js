// Anonymous play analytics, shared by the game (event shapes), api/event.js + api/stats.js (Redis), and
// the local server. Nothing personal is kept: a random player id made in the browser (to count unique
// players and to group one browser's plays), what was typed into the answer box (trimmed, 60 characters
// max), timings and results. No IPs, no user agents.
// Days are UTC calendar days numbered like the daily climb (#1 = 2026-12-01); hours are UTC hours (0-23).
import { TIER_ORDER, SECONDS } from './logic.js';

export const KEEP_DAYS = 120; // every stats key expires this long after its last write
export const RECENT = 300; // the live feed keeps this many answers
export const MAX_TEXT = 60;
const SEP = '\u0001';
const k = (day, what) => `mellion:stats:${day}:${what}`;
export const RECENT_KEY = 'mellion:stats:recent';
const TTL = KEEP_DAYS * 86400;
const HOURS = Array.from({ length: 24 }, (_, h) => h);

const MODES = new Set(['daily', 'unlimited']);
const RESULTS = new Set([...TIER_ORDER, 'miss', 'bounce']);
const text = (s) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, MAX_TEXT) : '');
const int = (n, lo, hi) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : null);
export const PID = /^[a-z0-9]{8,40}$/;

// What the game may send. Anything else is dropped.
//   { pid, type: 'start', mode }
//   { pid, type: 'answer', mode, q, text, result: tier | 'miss' | 'bounce', secs }
//   { pid, type: 'finish', mode, score, rounds, ms }
export function cleanEvent(e, questions) {
  if (!e || typeof e !== 'object' || typeof e.pid !== 'string' || !PID.test(e.pid) || !MODES.has(e.mode)) return null;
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

// A short, stable id for a question, for per-question key names (FNV-1a, base 36).
export function qid(q) {
  let h = 0x811c9dc5;
  for (let i = 0; i < q.length; i++) h = Math.imul(h ^ q.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}
export const PLAYER_LOG = 500; // a player's history keeps this many events (starts, answers, finishes)
export const playerKey = (pid) => `mellion:player:${pid}`;
export const playerLogKey = (pid) => `mellion:player:${pid}:log`;
export const scoreBucket = (score) => Math.min(1000, Math.floor(score / 50) * 50); // 0 = 0-49, 50 = 50-99, ... 1000 = 1000+
export const lengthBucket = (ms) => Math.min(30, Math.floor(ms / 60000)); // whole minutes, 30 = 30+
const isHit = (r) => TIER_ORDER.includes(r);

// The Redis commands one event turns into, for UTC day `day`, at time `now` (ms).
// Per day (mellion:stats:<day>:...):
//   players, players:<mode>  HyperLogLogs of player ids
//   players:h<H>             HyperLogLog of player ids per UTC hour H
//   counts                   hash: start:<mode>, finish:<mode>, ms:<mode>, rounds:<mode>, score:<mode>, answer, bounce
//   hours                    hash: <start|answer|bounce|finish>:<H> -> n
//   tiers, secs              hashes: result -> n, seconds -> n
//   prompts                  hash: <q>␁<plays|hit|miss|bounce|secs|t:<result>> -> n
//   psecs                    hash: <q>␁<secs> -> n (seconds to answer, per prompt)
//   q:<qid(q)>               zset: <result>␁<text typed, lowercase> -> n (every answer to that prompt, bounces too)
//   typed, bounced           zsets of answers across prompts (the summary's top lists)
//   missby                   set: <pid>␁<q>␁<text typed, lowercase>␁<b|m> for each answer that didn't count (bounced, or
//                            left in the box when time ran out), so the admin page can count the different players who
//                            missed each one over any range of days
//   pp                       hash: <pid>:<start|finish|score|rounds|ms|answer|hit|bounce|secs|last> (each player's day)
//   scores, length           hashes: <mode>:<scoreBucket> -> n, <mode>:<lengthBucket> -> n (finished games)
// Per player:
//   mellion:player:<pid>     hash: first, last (ms), d:<day> -> events, start:<mode>, finish:<mode>, score:<mode>,
//                            rounds:<mode>, ms:<mode>, answer, hit, bounce, secs, r:<result>
//   mellion:player:<pid>:log list: the newest PLAYER_LOG events as JSON
// Every key this touches gets EXPIRE KEEP_DAYS, so it goes KEEP_DAYS after its last write.
export function eventCommands(ev, day, now) {
  const c = [];
  const hour = new Date(now).getUTCHours();
  const touched = new Set(['players', `players:${ev.mode}`, `players:h${hour}`, 'counts', 'hours', 'pp']);
  const counts = k(day, 'counts');
  const hours = k(day, 'hours');
  const prompts = k(day, 'prompts');
  const pp = k(day, 'pp');
  const mine = (what) => `${ev.pid}:${what}`;
  const P = playerKey(ev.pid);
  c.push(['PFADD', k(day, 'players'), ev.pid], ['PFADD', k(day, `players:${ev.mode}`), ev.pid], ['PFADD', k(day, `players:h${hour}`), ev.pid]);
  c.push(['HSET', pp, mine('last'), now], ['HSETNX', P, 'first', now], ['HSET', P, 'last', now], ['HINCRBY', P, `d:${day}`, 1]);
  let log = { t: now, day, type: ev.type, mode: ev.mode };
  if (ev.type === 'start') {
    c.push(['HINCRBY', counts, `start:${ev.mode}`, 1], ['HINCRBY', hours, `start:${hour}`, 1]);
    c.push(['HINCRBY', pp, mine('start'), 1], ['HINCRBY', P, `start:${ev.mode}`, 1]);
  }
  if (ev.type === 'answer') {
    const typed = ev.text.toLowerCase();
    const perQ = `q:${qid(ev.q)}`;
    c.push(['ZINCRBY', k(day, perQ), 1, `${ev.result}${SEP}${typed}`]);
    touched.add(perQ).add('prompts');
    if (ev.text && (ev.result === 'bounce' || ev.result === 'miss')) {
      c.push(['SADD', k(day, 'missby'), [ev.pid, ev.q, typed, ev.result === 'bounce' ? 'b' : 'm'].join(SEP)]);
      touched.add('missby');
    }
    if (ev.result === 'bounce') {
      c.push(['HINCRBY', counts, 'bounce', 1], ['HINCRBY', hours, `bounce:${hour}`, 1], ['HINCRBY', prompts, `${ev.q}${SEP}bounce`, 1]);
      c.push(['HINCRBY', pp, mine('bounce'), 1], ['HINCRBY', P, 'bounce', 1]);
      if (ev.text) { c.push(['ZINCRBY', k(day, 'bounced'), 1, `${ev.q}${SEP}${typed}`]); touched.add('bounced'); }
    } else {
      const hm = isHit(ev.result) ? 'hit' : 'miss';
      c.push(['HINCRBY', counts, 'answer', 1], ['HINCRBY', k(day, 'tiers'), ev.result, 1], ['HINCRBY', hours, `answer:${hour}`, 1]);
      c.push(['HINCRBY', prompts, `${ev.q}${SEP}plays`, 1], ['HINCRBY', prompts, `${ev.q}${SEP}${hm}`, 1], ['HINCRBY', prompts, `${ev.q}${SEP}t:${ev.result}`, 1]);
      c.push(['HINCRBY', pp, mine('answer'), 1], ['HINCRBY', P, 'answer', 1], ['HINCRBY', P, `r:${ev.result}`, 1]);
      if (hm === 'hit') c.push(['HINCRBY', pp, mine('hit'), 1], ['HINCRBY', P, 'hit', 1]);
      touched.add('tiers');
      if (ev.secs != null) {
        c.push(['HINCRBY', k(day, 'secs'), String(ev.secs), 1], ['HINCRBY', k(day, 'psecs'), `${ev.q}${SEP}${ev.secs}`, 1], ['HINCRBY', prompts, `${ev.q}${SEP}secs`, ev.secs]);
        c.push(['HINCRBY', pp, mine('secs'), ev.secs], ['HINCRBY', P, 'secs', ev.secs]);
        touched.add('secs').add('psecs');
      }
      if (ev.text) { c.push(['ZINCRBY', k(day, 'typed'), 1, `${ev.q}${SEP}${typed}${SEP}${ev.result}`]); touched.add('typed'); }
    }
    c.push(['LPUSH', RECENT_KEY, JSON.stringify({ t: now, mode: ev.mode, q: ev.q, a: ev.text, r: ev.result, s: ev.secs })], ['LTRIM', RECENT_KEY, 0, RECENT - 1]);
    log = { ...log, q: ev.q, a: ev.text, r: ev.result, s: ev.secs };
  }
  if (ev.type === 'finish') {
    c.push(['HINCRBY', counts, `finish:${ev.mode}`, 1], ['HINCRBY', counts, `ms:${ev.mode}`, ev.ms], ['HINCRBY', counts, `rounds:${ev.mode}`, ev.rounds], ['HINCRBY', counts, `score:${ev.mode}`, ev.score]);
    c.push(['HINCRBY', hours, `finish:${hour}`, 1], ['HINCRBY', k(day, 'scores'), `${ev.mode}:${scoreBucket(ev.score)}`, 1], ['HINCRBY', k(day, 'length'), `${ev.mode}:${lengthBucket(ev.ms)}`, 1]);
    for (const w of ['finish', 'score', 'rounds', 'ms']) {
      const by = w === 'finish' ? 1 : ev[w];
      c.push(['HINCRBY', pp, mine(w), by], ['HINCRBY', P, `${w}:${ev.mode}`, by]);
    }
    touched.add('scores').add('length');
    log = { ...log, score: ev.score, rounds: ev.rounds, ms: ev.ms };
  }
  c.push(['LPUSH', playerLogKey(ev.pid), JSON.stringify(log)], ['LTRIM', playerLogKey(ev.pid), 0, PLAYER_LOG - 1]);
  for (const what of touched) c.push(['EXPIRE', k(day, what), TTL]);
  c.push(['EXPIRE', P, TTL], ['EXPIRE', playerLogKey(ev.pid), TTL]);
  return c;
}

// ---- reading it back ----
const pairs = (r) => (Array.isArray(r) ? Object.fromEntries(r.reduce((a, v, i) => (i % 2 ? a : [...a, [v, r[i + 1]]]), [])) : r ?? {});
const add = (into, obj) => { for (const [f, v] of Object.entries(pairs(obj))) into[f] = (into[f] ?? 0) + Number(v); return into; };
const numbers = (obj) => add({}, obj);
function topOf(lists, n) {
  const sum = {};
  for (const l of lists) { const p = Array.isArray(l) ? l : []; for (let i = 0; i < p.length; i += 2) sum[p[i]] = (sum[p[i]] ?? 0) + Number(p[i + 1]); }
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, n);
}
const json = (list) => (Array.isArray(list) ? list : []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);

// "<mode>:<bucket>" -> n, summed over hashes, as { daily: { bucket: n }, unlimited: { bucket: n } }.
function byMode(hashes) {
  const out = { daily: {}, unlimited: {} };
  for (const h of hashes) for (const [f, v] of Object.entries(pairs(h))) {
    const [mode, b] = f.split(':');
    if (out[mode]) out[mode][b] = (out[mode][b] ?? 0) + Number(v);
  }
  return out;
}

// Seconds histogram -> average and median.
export function secsStats(hist) {
  const rows = Object.entries(hist ?? {}).map(([s, n]) => [Number(s), Number(n)]).filter(([, n]) => n > 0).sort((a, b) => a[0] - b[0]);
  const count = rows.reduce((a, [, n]) => a + n, 0);
  if (!count) return { count: 0, avg: null, median: null };
  const avg = rows.reduce((a, [s, n]) => a + s * n, 0) / count;
  let seen = 0;
  let median = rows[rows.length - 1][0];
  for (const [s, n] of rows) { seen += n; if (seen * 2 >= count) { median = s; break; } }
  return { count, avg, median };
}

// A day's prompts hash -> [{ q, plays, hit, miss, bounce, secs, tiers }], most played first.
function promptRows(hashes) {
  const byPrompt = {};
  for (const h of hashes) for (const [f, v] of Object.entries(pairs(h))) {
    const [q, what] = f.split(SEP);
    if (!what) continue;
    const row = (byPrompt[q] ??= { q, plays: 0, hit: 0, miss: 0, bounce: 0, secs: 0, tiers: {} });
    if (what.startsWith('t:')) row.tiers[what.slice(2)] = (row.tiers[what.slice(2)] ?? 0) + Number(v);
    else row[what] = (row[what] ?? 0) + Number(v);
  }
  return Object.values(byPrompt).sort((a, b) => b.plays - a.plays || b.bounce - a.bounce);
}

// pp hashes (one per day) -> one row per player, summed over those days.
export const PLAYERS_MAX = 500;
function playerRows(hashes) {
  const by = new Map();
  for (const h of hashes) {
    const seen = new Set();
    for (const [f, v] of Object.entries(pairs(h))) {
      const i = f.indexOf(':');
      if (i < 1) continue;
      const pid = f.slice(0, i);
      const what = f.slice(i + 1);
      const r = by.get(pid) ?? by.set(pid, { pid, days: 0, start: 0, finish: 0, score: 0, rounds: 0, ms: 0, answer: 0, hit: 0, bounce: 0, secs: 0, last: 0 }).get(pid);
      if (what === 'last') r.last = Math.max(r.last, Number(v));
      else if (what in r && what !== 'pid' && what !== 'days') r[what] += Number(v);
      if (!seen.has(pid)) { seen.add(pid); r.days += 1; }
    }
  }
  const activity = (r) => r.answer + r.bounce + r.start;
  return [...by.values()].sort((a, b) => activity(b) - activity(a) || b.last - a.last);
}

// The reads for a day range, and how to turn their results into the admin summary.
export const TOP = 60;
export const HOURLY_PLAYERS_DAYS = 7; // unique players per hour of each day are read for ranges up to this long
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
    // hours, time spent and scores
    ...days.map((d) => ['HGETALL', k(d, 'hours')]),
    ...HOURS.map((h) => ['PFCOUNT', ...keys(`players:h${h}`)]),
    ...(days.length <= HOURLY_PLAYERS_DAYS ? days.flatMap((d) => HOURS.map((h) => ['PFCOUNT', k(d, `players:h${h}`)])) : []),
    ...days.map((d) => ['HGETALL', k(d, 'scores')]),
    ...days.map((d) => ['HGETALL', k(d, 'length')]),
    ...days.map((d) => ['SMEMBERS', k(d, 'missby')]),
  ];
}

// Each answer that didn't count, with how many different players missed it over the days read and how
// (bounced off the list, out of time), most players first. Days from before missby was kept add nothing.
export function missedRows(sets) {
  const rows = new Map();
  for (const m of sets.flat()) {
    const [pid, q, a, how] = String(m).split(SEP);
    if (!pid || !q || !a) continue;
    const key = `${q}${SEP}${a}`;
    const r = rows.get(key) ?? rows.set(key, { q, a, pids: new Set(), how: new Set() }).get(key);
    r.pids.add(pid);
    r.how.add(how === 'b' ? 'bounce' : 'miss');
  }
  return [...rows.values()]
    .map(({ q, a, pids, how }) => ({ q, a, players: pids.size, how: [...how].sort() }))
    .sort((x, y) => y.players - x.players || x.a.localeCompare(y.a));
}

const hourRow = (hours, h, players) => ({ h, start: hours[`start:${h}`] ?? 0, answer: hours[`answer:${h}`] ?? 0, bounce: hours[`bounce:${h}`] ?? 0, finish: hours[`finish:${h}`] ?? 0, players });
const dayCounts = (c) => {
  const n = (f) => Number(c[f]) || 0;
  return {
    started: n('start:daily') + n('start:unlimited'),
    finished: n('finish:daily') + n('finish:unlimited'),
    finishedDaily: n('finish:daily'),
    finishedUnlimited: n('finish:unlimited'),
    scoreDaily: n('score:daily'),
    scoreUnlimited: n('score:unlimited'),
    ms: n('ms:daily') + n('ms:unlimited'),
    answers: n('answer'),
    bounces: n('bounce'),
  };
};

export function summarize(days, results) {
  const n = days.length;
  let i = 0;
  const take = (m) => results.slice(i, (i += m));
  const [[players], [playersDaily], [playersUnlimited]] = [take(1), take(1), take(1)];
  const perDayPlayers = take(n);
  const counts = take(n).map(numbers);
  const tiers = take(n).reduce(add, {});
  const prompts = promptRows(take(n));
  const secs = take(n).reduce(add, {});
  const typed = topOf(take(n), TOP).map(([m, c]) => { const [q, a, r] = m.split(SEP); return { q, a, r, n: c }; });
  const bounced = topOf(take(n), TOP).map(([m, c]) => { const [q, a] = m.split(SEP); return { q, a, n: c }; });
  const recent = json(take(1)[0]);
  const hours = take(n).map(numbers);
  const hourPlayers = take(24).map((x) => Number(x) || 0);
  const dayHourPlayers = n <= HOURLY_PLAYERS_DAYS ? take(n * 24).map((x) => Number(x) || 0) : null;
  const scores = byMode(take(n));
  const lengths = byMode(take(n));
  const missed = missedRows(take(n).map((x) => x ?? []));

  const total = counts.reduce((t, c) => add(t, c), {});
  const sumHours = hours.reduce((t, h) => add(t, h), {});
  return {
    days,
    players: Number(players) || 0,
    playersDaily: Number(playersDaily) || 0,
    playersUnlimited: Number(playersUnlimited) || 0,
    perDay: days.map((d, j) => ({ day: d, players: Number(perDayPlayers[j]) || 0, ...dayCounts(counts[j]) })),
    totals: total,
    tiers,
    secs,
    prompts,
    typed,
    bounced,
    missed,
    recent,
    hourly: days.flatMap((d, j) => HOURS.map((h) => ({ day: d, ...hourRow(hours[j], h, dayHourPlayers ? dayHourPlayers[j * 24 + h] : null) }))),
    hourOfDay: HOURS.map((h) => hourRow(sumHours, h, hourPlayers[h])),
    scores,
    lengths,
  };
}

// ---- drill-downs ----
// Players seen in a day range, one row each, most active first (at most PLAYERS_MAX).
export const playersCommands = (days) => days.map((d) => ['HGETALL', k(d, 'pp')]);
export function summarizePlayers(days, results) {
  const all = playerRows(results);
  return { days, total: all.length, players: all.slice(0, PLAYERS_MAX) };
}

// One UTC day: totals, the hourly curve, score and game-length distributions, its players and prompts.
export function dayCommands(day) {
  return [
    ['PFCOUNT', k(day, 'players')],
    ['PFCOUNT', k(day, 'players:daily')],
    ['PFCOUNT', k(day, 'players:unlimited')],
    ['HGETALL', k(day, 'counts')],
    ['HGETALL', k(day, 'tiers')],
    ['HGETALL', k(day, 'hours')],
    ...HOURS.map((h) => ['PFCOUNT', k(day, `players:h${h}`)]),
    ['HGETALL', k(day, 'scores')],
    ['HGETALL', k(day, 'length')],
    ['HGETALL', k(day, 'secs')],
    ['HGETALL', k(day, 'pp')],
    ['HGETALL', k(day, 'prompts')],
  ];
}
export function summarizeDay(day, r) {
  const [players, playersDaily, playersUnlimited, counts, tiers, hours] = r;
  const hourPlayers = r.slice(6, 30);
  const [scores, length, secs, pp, prompts] = r.slice(30);
  const c = numbers(counts);
  const h = numbers(hours);
  const list = playerRows([pp]);
  return {
    day,
    players: Number(players) || 0,
    playersDaily: Number(playersDaily) || 0,
    playersUnlimited: Number(playersUnlimited) || 0,
    totals: c,
    ...dayCounts(c),
    tiers: numbers(tiers),
    hours: HOURS.map((x) => hourRow(h, x, Number(hourPlayers[x]) || 0)),
    scores: byMode([scores]),
    lengths: byMode([length]),
    secs: numbers(secs),
    playerList: list.slice(0, PLAYERS_MAX),
    playerTotal: list.length,
    prompts: promptRows([prompts]),
  };
}

// One player (by their anonymous id): lifetime totals (within KEEP_DAYS), the days they played, their history.
export const playerCommands = (pid) => [['HGETALL', playerKey(pid)], ['LRANGE', playerLogKey(pid), 0, PLAYER_LOG - 1]];
export function summarizePlayer(pid, [hash, list]) {
  const raw = numbers(hash);
  const totals = {};
  const perDay = new Map();
  const dayOf = (d) => perDay.get(d) ?? perDay.set(d, { day: d, events: 0, start: 0, answer: 0, hit: 0, bounce: 0, secs: 0, finish: 0, score: 0, ms: 0 }).get(d);
  for (const [f, v] of Object.entries(raw)) {
    if (f.startsWith('d:')) dayOf(Number(f.slice(2))).events = v;
    else totals[f] = v;
  }
  const log = json(list);
  let best = null;
  for (const e of log) {
    const d = dayOf(e.day);
    if (e.type === 'start') d.start += 1;
    if (e.type === 'answer' && e.r === 'bounce') d.bounce += 1;
    if (e.type === 'answer' && e.r !== 'bounce') { d.answer += 1; d.secs += e.s ?? 0; if (isHit(e.r)) d.hit += 1; }
    if (e.type === 'finish') {
      d.finish += 1; d.score += e.score; d.ms += e.ms;
      if (e.mode === 'daily' && (best == null || e.score > best)) best = e.score;
    }
  }
  const sum = (f) => (totals[`${f}:daily`] ?? 0) + (totals[`${f}:unlimited`] ?? 0);
  return {
    pid,
    found: Object.keys(raw).length > 0 || log.length > 0,
    first: totals.first ?? null,
    last: totals.last ?? null,
    totals,
    games: sum('start'),
    finished: sum('finish'),
    score: sum('score'),
    rounds: sum('rounds'),
    ms: sum('ms'),
    bestDaily: best,
    days: [...perDay.values()].sort((a, b) => b.day - a.day),
    log,
    logFull: log.length >= PLAYER_LOG, // older events have dropped off the history (totals still count them)
  };
}

// One prompt over a day range: results by rarity, seconds to answer, every answer typed, and the trend by day.
export const PROMPT_ANSWERS = 300; // answers read per day
export function promptCommands(q, days) {
  return [
    ...days.map((d) => ['HGETALL', k(d, 'prompts')]),
    ...days.map((d) => ['HGETALL', k(d, 'psecs')]),
    ...days.map((d) => ['ZREVRANGE', k(d, `q:${qid(q)}`), 0, PROMPT_ANSWERS - 1, 'WITHSCORES']),
  ];
}
export function summarizePrompt(q, days, results) {
  const n = days.length;
  const pre = `${q}${SEP}`;
  const mine = (h) => Object.fromEntries(Object.entries(pairs(h)).filter(([f]) => f.startsWith(pre)));
  const trend = days.map((d, j) => ({ day: d, plays: 0, hit: 0, miss: 0, bounce: 0, secs: 0, tiers: {}, ...promptRows([mine(results[j])])[0] }));
  const secs = {};
  for (const h of results.slice(n, 2 * n)) for (const [f, v] of Object.entries(mine(h))) { const s = f.slice(pre.length); secs[s] = (secs[s] ?? 0) + Number(v); }
  const answers = topOf(results.slice(2 * n, 3 * n), Infinity).map(([m, c]) => { const [r, a] = m.split(SEP); return { a: a ?? '', r, n: c }; });
  const total = { plays: 0, hit: 0, miss: 0, bounce: 0, secs: 0, tiers: {} };
  for (const t of trend) {
    for (const f of ['plays', 'hit', 'miss', 'bounce', 'secs']) total[f] += t[f];
    for (const [r, v] of Object.entries(t.tiers)) total.tiers[r] = (total.tiers[r] ?? 0) + v;
  }
  const s = secsStats(secs);
  return {
    q, days, ...total,
    secsHist: secs,
    avgSecs: s.avg,
    medianSecs: s.median,
    answers: answers.filter((x) => x.r !== 'bounce'),
    bounced: answers.filter((x) => x.r === 'bounce'),
    trend: trend.map(({ q: _, ...t }) => t),
  };
}

// The admin's GET /api/stats query -> { commands, build(results) } or { error }. Shared by api/stats.js and the local server.
//   ?days=N                          summary of the last N UTC days (1-90)
//   ?view=players&days=N             players seen in those days, one row each
//   ?view=day&day=D                  one UTC day in detail
//   ?view=player&pid=ID              one anonymous player's totals and history
//   ?view=prompt&q=TEXT&days=N       one prompt over the last N days
export function statsQuery(p, today) {
  const range = () => {
    const span = Number(p.days); // the last N UTC days, ending today
    if (!Number.isInteger(span) || span < 1 || span > 90) return null;
    return Array.from({ length: span }, (_, i) => today - span + 1 + i).filter((d) => d >= 1);
  };
  const view = p.view ?? 'summary';
  if (view === 'summary' || view === 'players' || view === 'prompt') {
    const days = range();
    if (!days) return { error: 'bad range' };
    if (view === 'summary') return { commands: summaryCommands(days), build: (r) => summarize(days, r) };
    if (view === 'players') return { commands: playersCommands(days), build: (r) => summarizePlayers(days, r) };
    const q = p.q;
    if (typeof q !== 'string' || !q || q.length > 500) return { error: 'bad prompt' };
    return { commands: promptCommands(q, days), build: (r) => summarizePrompt(q, days, r) };
  }
  if (view === 'day') {
    const day = Number(p.day);
    if (!Number.isInteger(day) || day < 1 || day > today) return { error: 'bad day' };
    return { commands: dayCommands(day), build: (r) => summarizeDay(day, r) };
  }
  if (view === 'player') {
    if (typeof p.pid !== 'string' || !PID.test(p.pid)) return { error: 'bad player' };
    return { commands: playerCommands(p.pid), build: (r) => summarizePlayer(p.pid, r) };
  }
  return { error: 'bad view' };
}
