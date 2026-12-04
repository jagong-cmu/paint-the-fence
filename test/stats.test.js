import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { cleanEvent, eventCommands, summaryCommands, summarize, MAX_TEXT } from '../stats.js';

const Q = new Set(PROMPTS.map((p) => p.q));
const q = PROMPTS[0].q;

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
});

// A minimal Redis that answers like Upstash, for the commands stats.js uses.
function fakeRedis() {
  const m = new Map();
  const get = (k, mk) => (m.has(k) ? m.get(k) : (m.set(k, mk()), m.get(k)));
  return ([c, k, ...a]) => {
    if (c === 'PFADD') return get(k, () => new Set()).add(a[0]) && 1;
    if (c === 'PFCOUNT') return new Set([k, ...a].flatMap((x) => [...(m.get(x) ?? [])])).size;
    if (c === 'HINCRBY') { const h = get(k, () => ({})); return (h[a[0]] = (h[a[0]] ?? 0) + Number(a[1])); }
    if (c === 'HGETALL') return Object.entries(m.get(k) ?? {}).flat().map(String);
    if (c === 'ZINCRBY') { const z = get(k, () => ({})); return (z[a[1]] = (z[a[1]] ?? 0) + Number(a[0])); }
    if (c === 'ZREVRANGE') return Object.entries(m.get(k) ?? {}).sort((x, y) => y[1] - x[1]).flat().map(String);
    if (c === 'LPUSH') return get(k, () => []).unshift(a[0]);
    if (c === 'LTRIM') return 'OK';
    if (c === 'LRANGE') return m.get(k) ?? [];
    return 1;
  };
}

test('stats: events add up to the admin summary', () => {
  const run = fakeRedis();
  const send = (e, day) => eventCommands(cleanEvent({ mode: 'daily', ...e }, Q), day, 1000).forEach(run);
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
  assert.deepEqual(s.prompts, [{ q, plays: 2, hit: 1, miss: 1 }]);
  assert.equal(s.recent.length, 3);
  assert.equal(s.recent[0].r, 'miss');
});
