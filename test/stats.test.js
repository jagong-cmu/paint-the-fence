import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import {
  cleanEvent, eventCommands, summaryCommands, summarize, MAX_TEXT, KEEP_DAYS, PLAYER_LOG, RECENT_KEY, qid, playerKey, playerLogKey,
  playersCommands, summarizePlayers, dayCommands, summarizeDay, playerCommands, summarizePlayer, promptCommands, summarizePrompt,
  statsQuery, secsStats, scoreBucket, lengthBucket,
} from '../stats.js';

const Q = new Set(PROMPTS.map((p) => p.q));
const q = PROMPTS[0].q;
const q2 = PROMPTS[1].q;

test('stats: only events the game can send are kept, and typed text is trimmed', () => {
  assert.deepEqual(cleanEvent({ pid: 'abc12345', type: 'start', mode: 'daily' }, Q), { pid: 'abc12345', type: 'start', mode: 'daily' });
  assert.equal(cleanEvent({ pid: 'abc12345', type: 'start', mode: 'weird' }, Q), null);
  assert.equal(cleanEvent({ pid: 'x', type: 'start', mode: 'daily' }, Q), null);
  assert.equal(cleanEvent({ pid: 'abc12345', type: 'answer', mode: 'daily', q: 'made up', text: 'a', result: 'miss' }, Q), null);
  const a = cleanEvent({ pid: 'abc12345', type: 'answer', mode: 'daily', q, text: ` ${'x'.repeat(100)}\n`, result: 'upper', secs: 99 }, Q);
  assert.equal(a.text.length, MAX_TEXT);
  assert.equal(a.secs, 25);
  assert.equal(cleanEvent({ pid: 'abc12345', type: 'finish', mode: 'daily', score: 900, rounds: 7, ms: 1000 }, Q).score, 700);
  assert.equal(cleanEvent({ pid: 'abc12345', type: 'hack', mode: 'daily' }, Q), null);
  assert.equal(cleanEvent({ pid: 'abc12345', type: 'start', mode: 'daily', ip: '1.2.3.4', ua: 'Mozilla' }, Q).ip, undefined, 'extra fields are dropped');
});

// A minimal Redis that answers like Upstash, for the commands stats.js uses.
function fakeRedis() {
  const m = new Map();
  const get = (k, mk) => (m.has(k) ? m.get(k) : (m.set(k, mk()), m.get(k)));
  const range = (list, a, b) => list.slice(Number(a), Number(b) === -1 ? undefined : Number(b) + 1);
  const run = ([c, k, ...a]) => {
    if (c === 'PFADD') return get(k, () => new Set()).add(a[0]) && 1;
    if (c === 'PFCOUNT') return new Set([k, ...a].flatMap((x) => [...(m.get(x) ?? [])])).size;
    if (c === 'HINCRBY') { const h = get(k, () => ({})); return (h[a[0]] = (h[a[0]] ?? 0) + Number(a[1])); }
    if (c === 'HSET') { get(k, () => ({}))[a[0]] = String(a[1]); return 1; }
    if (c === 'HSETNX') { const h = get(k, () => ({})); if (a[0] in h) return 0; h[a[0]] = String(a[1]); return 1; }
    if (c === 'HGETALL') return Object.entries(m.get(k) ?? {}).flat().map(String);
    if (c === 'ZINCRBY') { const z = get(k, () => ({})); return (z[a[1]] = (z[a[1]] ?? 0) + Number(a[0])); }
    if (c === 'ZREVRANGE') return range(Object.entries(m.get(k) ?? {}).sort((x, y) => y[1] - x[1]), a[0], a[1]).flat().map(String);
    if (c === 'LPUSH') return get(k, () => []).unshift(a[0]);
    if (c === 'LTRIM') { m.set(k, range(m.get(k) ?? [], a[0], a[1])); return 'OK'; }
    if (c === 'LRANGE') return range(m.get(k) ?? [], a[0], a[1]);
    if (c === 'EXPIRE') return 1;
    if (c === 'SADD') { const s = get(k, () => new Set()); const had = s.has(a[0]); s.add(a[0]); return had ? 0 : 1; }
    if (c === 'SMEMBERS') return [...(m.get(k) ?? [])];
    throw new Error(`fakeRedis: ${c}`);
  };
  run.keys = () => [...m.keys()];
  return run;
}
const at = (day, hour, min = 0) => Date.UTC(2026, 11, day, hour, min); // day N of the climb is Dec N, 2026
const sender = (run) => (e, day, hour = 12, min = 0) => eventCommands(cleanEvent({ mode: 'daily', ...e }, Q), day, at(day, hour, min)).forEach(run);

test('stats: events add up to the admin summary', () => {
  const run = fakeRedis();
  const send = sender(run);
  send({ pid: 'player0001', type: 'start' }, 5);
  send({ pid: 'player0001', type: 'answer', q, text: 'Nope', result: 'bounce', secs: 3 }, 5);
  send({ pid: 'player0001', type: 'answer', q, text: 'Hunt', result: 'freshman', secs: 6 }, 5);
  send({ pid: 'player0001', type: 'finish', score: 10, rounds: 7, ms: 120000 }, 5);
  send({ pid: 'player0002', type: 'start' }, 6);
  send({ pid: 'player0001', type: 'answer', q, text: '', result: 'miss', secs: 25 }, 6);
  const s = summarize([5, 6], summaryCommands([5, 6]).map(run));
  assert.equal(s.players, 2);
  assert.deepEqual(s.perDay.map((d) => d.players), [1, 2]);
  assert.equal(s.totals['start:daily'], 2);
  assert.equal(s.totals['finish:daily'], 1);
  assert.equal(s.totals['ms:daily'], 120000);
  assert.deepEqual(s.tiers, { freshman: 1, miss: 1 });
  assert.deepEqual(s.bounced, [{ q, a: 'nope', n: 1 }]);
  assert.deepEqual(s.typed, [{ q, a: 'hunt', r: 'freshman', n: 1 }]);
  assert.deepEqual(s.prompts, [{ q, plays: 2, hit: 1, miss: 1, bounce: 1, secs: 31, tiers: { freshman: 1, miss: 1 } }]);
  assert.equal(s.recent.length, 3);
  assert.equal(s.recent[0].r, 'miss');
  assert.deepEqual(s.perDay[0], { day: 5, players: 1, started: 1, finished: 1, finishedDaily: 1, finishedUnlimited: 0, scoreDaily: 10, scoreUnlimited: 0, ms: 120000, answers: 1, bounces: 1 });
});

test('stats: every key an event writes expires, the per-player history is capped, and nothing identifying is stored', () => {
  const evs = [
    { pid: 'player0001', type: 'start', mode: 'daily' },
    { pid: 'player0001', type: 'answer', mode: 'daily', q, text: 'Nope', result: 'bounce', secs: 3 },
    { pid: 'player0001', type: 'answer', mode: 'unlimited', q, text: 'Hunt', result: 'upper', secs: 6 },
    { pid: 'player0001', type: 'answer', mode: 'daily', q, text: '', result: 'miss', secs: 25 },
    { pid: 'player0001', type: 'finish', mode: 'daily', score: 330, rounds: 7, ms: 200000 },
  ];
  for (const e of evs) {
    const c = eventCommands(cleanEvent(e, Q), 5, at(5, 14));
    const written = new Set(c.filter(([cmd]) => cmd !== 'EXPIRE').map(([, key]) => key).filter((key) => key !== RECENT_KEY));
    const expired = new Map(c.filter(([cmd]) => cmd === 'EXPIRE').map(([, key, s]) => [key, s]));
    for (const key of written) assert.equal(expired.get(key), KEEP_DAYS * 86400, `${e.type}: ${key} expires`);
    assert.deepEqual(c.find(([cmd, key]) => cmd === 'LTRIM' && key === playerLogKey('player0001')), ['LTRIM', playerLogKey('player0001'), 0, PLAYER_LOG - 1]);
    assert.ok(written.has('mellion:stats:5:players:h14'), 'the hour is the UTC hour');
    assert.ok(c.some(([cmd, key, f]) => cmd === 'HINCRBY' && key === 'mellion:stats:5:hours' && f.endsWith(':14')));
    const logged = JSON.parse(c.find(([cmd, key]) => cmd === 'LPUSH' && key === playerLogKey('player0001'))[2]);
    assert.deepEqual(Object.keys(logged).filter((f) => !['t', 'day', 'type', 'mode', 'q', 'a', 'r', 's', 'score', 'rounds', 'ms'].includes(f)), [], 'the history keeps only the event');
  }
  // The history is capped at PLAYER_LOG events however long someone plays.
  const run = fakeRedis();
  for (let i = 0; i < PLAYER_LOG + 20; i++) sender(run)({ pid: 'player0001', type: 'start' }, 5);
  assert.equal(run(['LRANGE', playerLogKey('player0001'), 0, -1]).length, PLAYER_LOG);
});

test('stats: hours, unique players per hour, scores and game lengths', () => {
  const run = fakeRedis();
  const send = sender(run);
  send({ pid: 'player0001', type: 'start' }, 5, 14);
  send({ pid: 'player0001', type: 'answer', q, text: 'Hunt', result: 'freshman', secs: 4 }, 5, 14, 1);
  send({ pid: 'player0002', type: 'start' }, 5, 14, 30);
  send({ pid: 'player0001', type: 'finish', score: 320, rounds: 7, ms: 185000 }, 5, 15);
  send({ pid: 'player0003', type: 'start', mode: 'unlimited' }, 6, 14);
  send({ pid: 'player0003', type: 'finish', mode: 'unlimited', score: 1200, rounds: 20, ms: 45 * 60000 }, 6, 14);
  const s = summarize([5, 6], summaryCommands([5, 6]).map(run));
  assert.equal(s.hourly.length, 48);
  assert.deepEqual(s.hourly.find((x) => x.day === 5 && x.h === 14), { day: 5, h: 14, start: 2, answer: 1, bounce: 0, finish: 0, players: 2 });
  assert.deepEqual(s.hourly.find((x) => x.day === 5 && x.h === 15), { day: 5, h: 15, start: 0, answer: 0, bounce: 0, finish: 1, players: 1 });
  assert.deepEqual(s.hourOfDay[14], { h: 14, start: 3, answer: 1, bounce: 0, finish: 1, players: 3 });
  assert.equal(s.hourOfDay[3].players, 0);
  assert.deepEqual(s.scores, { daily: { 300: 1 }, unlimited: { 1000: 1 } });
  assert.deepEqual(s.lengths, { daily: { 3: 1 }, unlimited: { 30: 1 } });
  // Long ranges skip the per-day-per-hour player counts (too many reads), and say so with null.
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const long = summarize(days, summaryCommands(days).map(run));
  assert.equal(long.hourly.find((x) => x.day === 5 && x.h === 14).players, null);
  assert.equal(long.hourly.find((x) => x.day === 5 && x.h === 14).start, 2);
  assert.equal(long.hourOfDay[14].players, 3);
  assert.equal(scoreBucket(49), 0);
  assert.equal(scoreBucket(700), 700);
  assert.equal(lengthBucket(59_999), 0);
  assert.equal(lengthBucket(3 * 3600e3), 30);
});

function playedWeek() {
  const run = fakeRedis();
  const send = sender(run);
  send({ pid: 'player0001', type: 'start' }, 5, 9);
  send({ pid: 'player0001', type: 'answer', q, text: 'Nope', result: 'bounce', secs: 2 }, 5, 9);
  send({ pid: 'player0001', type: 'answer', q, text: 'Hunt', result: 'freshman', secs: 4 }, 5, 9);
  send({ pid: 'player0001', type: 'answer', q: q2, text: 'Doherty', result: 'grad', secs: 10 }, 5, 9);
  send({ pid: 'player0001', type: 'finish', score: 400, rounds: 7, ms: 150000 }, 5, 9, 3);
  send({ pid: 'player0002', type: 'start' }, 5, 20);
  send({ pid: 'player0002', type: 'answer', q, text: 'hunt', result: 'freshman', secs: 8 }, 5, 20);
  send({ pid: 'player0002', type: 'finish', score: 100, rounds: 7, ms: 90000 }, 5, 20, 2);
  send({ pid: 'player0001', type: 'start' }, 6, 10);
  send({ pid: 'player0001', type: 'answer', q, text: '', result: 'miss', secs: 25 }, 6, 10);
  send({ pid: 'player0001', type: 'finish', score: 600, rounds: 7, ms: 210000 }, 6, 10, 4);
  return run;
}

test('stats: the players table sums each player over the range', () => {
  const run = playedWeek();
  const r = summarizePlayers([5, 6], playersCommands([5, 6]).map(run));
  assert.equal(r.total, 2);
  const [a, b] = r.players;
  assert.deepEqual({ ...a, last: undefined }, { pid: 'player0001', days: 2, start: 2, finish: 2, score: 1000, rounds: 14, ms: 360000, answer: 3, hit: 2, bounce: 1, secs: 39, last: undefined });
  assert.equal(a.last, at(6, 10, 4));
  assert.equal(b.pid, 'player0002');
  assert.equal(b.days, 1);
  const one = summarizePlayers([6], playersCommands([6]).map(run));
  assert.deepEqual(one.players.map((x) => x.pid), ['player0001']);
});

test('stats: one day in detail', () => {
  const run = playedWeek();
  const d = summarizeDay(5, dayCommands(5).map(run));
  assert.equal(d.players, 2);
  assert.equal(d.finished, 2);
  assert.equal(d.scoreDaily, 500);
  assert.equal(d.ms, 240000);
  assert.deepEqual(d.scores.daily, { 400: 1, 100: 1 });
  assert.deepEqual(d.lengths.daily, { 2: 1, 1: 1 });
  assert.equal(d.hours.length, 24);
  assert.deepEqual(d.hours[9], { h: 9, start: 1, answer: 2, bounce: 1, finish: 1, players: 1 });
  assert.deepEqual(d.hours[20], { h: 20, start: 1, answer: 1, bounce: 0, finish: 1, players: 1 });
  assert.deepEqual(d.playerList.map((x) => x.pid), ['player0001', 'player0002']);
  assert.equal(d.playerTotal, 2);
  assert.deepEqual(d.prompts.map((x) => [x.q, x.plays]), [[q, 2], [q2, 1]]);
  assert.deepEqual(d.secs, { 4: 1, 10: 1, 8: 1 });
});

test('stats: one player in detail: totals, days played, every answer', () => {
  const run = playedWeek();
  const p = summarizePlayer('player0001', playerCommands('player0001').map(run));
  assert.equal(p.found, true);
  assert.equal(p.first, at(5, 9));
  assert.equal(p.last, at(6, 10, 4));
  assert.equal(p.games, 2);
  assert.equal(p.finished, 2);
  assert.equal(p.score, 1000);
  assert.equal(p.ms, 360000);
  assert.equal(p.bestDaily, 600);
  assert.equal(p.totals.answer, 3);
  assert.equal(p.totals.bounce, 1);
  assert.equal(p.totals['r:grad'], 1);
  assert.deepEqual(p.days.map((d) => [d.day, d.answer, d.finish, d.score]), [[6, 1, 1, 600], [5, 2, 1, 400]]);
  assert.equal(p.log.length, 8);
  assert.deepEqual(p.log.filter((e) => e.type === 'answer').map((e) => [e.q, e.a, e.r, e.s]).reverse(), [[q, 'Nope', 'bounce', 2], [q, 'Hunt', 'freshman', 4], [q2, 'Doherty', 'grad', 10], [q, '', 'miss', 25]]);
  assert.equal(p.logFull, false);
  const nobody = summarizePlayer('nobody0000', playerCommands('nobody0000').map(run));
  assert.equal(nobody.found, false);
  assert.deepEqual(nobody.log, []);
});

test('stats: one prompt in detail: rarities, seconds, every answer, the trend by day', () => {
  const run = playedWeek();
  const p = summarizePrompt(q, [4, 5, 6], promptCommands(q, [4, 5, 6]).map(run));
  assert.equal(p.plays, 3);
  assert.equal(p.hit, 2);
  assert.equal(p.miss, 1);
  assert.equal(p.bounce, 1);
  assert.deepEqual(p.tiers, { freshman: 2, miss: 1 });
  assert.deepEqual(p.secsHist, { 4: 1, 8: 1, 25: 1 });
  assert.equal(p.avgSecs, 37 / 3);
  assert.equal(p.medianSecs, 8);
  assert.deepEqual(p.answers, [{ a: 'hunt', r: 'freshman', n: 2 }, { a: '', r: 'miss', n: 1 }]);
  assert.deepEqual(p.bounced, [{ a: 'nope', r: 'bounce', n: 1 }]);
  assert.deepEqual(p.trend.map((t) => [t.day, t.plays, t.hit, t.miss, t.bounce]), [[4, 0, 0, 0, 0], [5, 2, 2, 0, 1], [6, 1, 0, 1, 0]]);
  const other = summarizePrompt(q2, [5], promptCommands(q2, [5]).map(run));
  assert.deepEqual(other.answers, [{ a: 'doherty', r: 'grad', n: 1 }]);
  assert.equal(other.medianSecs, 10);
});

test('stats: query shapes for the admin page, and junk refused', () => {
  const today = 20;
  assert.deepEqual(statsQuery({ days: '7' }, today).commands, summaryCommands([14, 15, 16, 17, 18, 19, 20]));
  assert.ok(statsQuery({ view: 'players', days: '30' }, today).commands);
  assert.ok(statsQuery({ view: 'day', day: '5' }, today).commands);
  assert.ok(statsQuery({ view: 'player', pid: 'player0001' }, today).commands);
  assert.ok(statsQuery({ view: 'prompt', q, days: '7' }, today).commands);
  assert.equal(statsQuery({ days: '0' }, today).error, 'bad range');
  assert.equal(statsQuery({ days: '91' }, today).error, 'bad range');
  assert.equal(statsQuery({ view: 'day', day: '21' }, today).error, 'bad day');
  assert.equal(statsQuery({ view: 'day', day: 'x' }, today).error, 'bad day');
  assert.equal(statsQuery({ view: 'player', pid: 'mellion:stats:*' }, today).error, 'bad player');
  assert.equal(statsQuery({ view: 'prompt', days: '7' }, today).error, 'bad prompt');
  assert.equal(statsQuery({ view: 'everything' }, today).error, 'bad view');
});

test('stats: averages and medians from a histogram; question ids are stable', () => {
  assert.deepEqual(secsStats({}), { count: 0, avg: null, median: null });
  assert.deepEqual(secsStats({ 2: 1, 5: 2, 25: 1 }), { count: 4, avg: 37 / 4, median: 5 });
  assert.equal(qid(q), qid(`${q}`));
  assert.equal(new Set(PROMPTS.map((p) => qid(p.q))).size, PROMPTS.length, 'no two prompts share an id');
  assert.match(playerKey('player0001'), /^mellion:player:player0001$/);
});

test('stats: missed answers count the different players who missed them, over the days read', () => {
  const run = fakeRedis();
  const send = sender(run);
  for (let i = 0; i < 3; i++) send({ pid: 'player0001', type: 'answer', q, text: 'Nope', result: 'bounce', secs: 3 }, 5); // one player, 3 tries
  send({ pid: 'player0002', type: 'answer', q, text: 'NOPE', result: 'bounce', secs: 3 }, 5);
  send({ pid: 'player0001', type: 'answer', q, text: 'nope', result: 'miss', secs: 25 }, 6); // the same player again, another day
  send({ pid: 'player0003', type: 'answer', q, text: 'nope', result: 'miss', secs: 25 }, 6);
  send({ pid: 'player0003', type: 'answer', q, text: 'Other', result: 'miss', secs: 25 }, 6);
  send({ pid: 'player0003', type: 'answer', q, text: '', result: 'miss', secs: 25 }, 6); // nothing typed: nothing to add
  send({ pid: 'player0004', type: 'answer', q, text: 'Hunt', result: 'freshman', secs: 4 }, 6); // counted: not missed
  const read = (days) => summarize(days, summaryCommands(days).map(run)).missed;
  assert.deepEqual(read([5, 6]), [
    { q, a: 'nope', players: 3, how: ['bounce', 'miss'] },
    { q, a: 'other', players: 1, how: ['miss'] },
  ]);
  assert.deepEqual(read([5]), [{ q, a: 'nope', players: 2, how: ['bounce'] }]);
  assert.deepEqual(read([7]), []);
});
