// The Vercel functions, called directly with a fake request and response. The store points at a closed port, so
// anything that gets as far as the store answers 502: a 400 proves the request was turned away before that.
import test from 'node:test';
import assert from 'node:assert/strict';

process.env.KV_REST_API_URL = 'http://127.0.0.1:9';
process.env.KV_REST_API_TOKEN = 'test';
process.env.ADMIN_PASSWORD = 'secret';
const { default: scores } = await import('../api/scores.js');
const { default: learned } = await import('../api/learned.js');

async function call(handler, req) {
  const out = { headers: {} };
  const res = {
    setHeader(k, v) { out.headers[k.toLowerCase()] = v; },
    status(c) { out.status = c; return this; },
    json(b) { out.body = b; return this; },
    end() { return this; },
  };
  await handler({ query: {}, headers: {}, ...req }, res);
  return out;
}

test('api/scores: a body that is not a submission is a 400, not a store outage', async () => {
  for (const body of ['hello', 'null', null, '[]', '"x"', 42]) {
    assert.equal((await call(scores, { method: 'POST', body })).status, 400, JSON.stringify(body));
  }
  assert.equal((await call(scores, { method: 'POST', body: { day: 1, score: 30 } })).status, 502); // valid: on to the store
});

test('api/learned: the CDN keeps the admin copy apart from the public one', async () => {
  for (const headers of [{}, { 'x-admin-key': 'secret' }, { 'x-admin-key': 'wrong' }]) {
    assert.equal((await call(learned, { method: 'GET', headers })).headers.vary, 'x-admin-key', JSON.stringify(headers));
  }
});

// A fake Upstash: just the commands these handlers send, kept in memory for one test.
function fakeStore() {
  const mem = new Map();
  const run = ([cmd, key, ...a]) => {
    if (cmd === 'INCR') return mem.set(key, (mem.get(key) ?? 0) + 1).get(key);
    if (cmd === 'HINCRBY') { const h = mem.get(key) ?? {}; mem.set(key, h); h[a[0]] = String(Number(h[a[0]] ?? 0) + Number(a[1])); return Number(h[a[0]]); }
    if (cmd === 'HGETALL') return Object.entries(mem.get(key) ?? {}).flat();
    if (cmd === 'HSETNX' || cmd === 'HSET') { const h = mem.get(key) ?? {}; mem.set(key, h); if (cmd === 'HSETNX' && a[0] in h) return 0; h[a[0]] = a[1]; return 1; }
    if (cmd === 'SADD') { const s = mem.get(key) ?? new Set(); mem.set(key, s); const had = s.has(a[0]); s.add(a[0]); return had ? 0 : 1; }
    if (cmd === 'SCARD') return (mem.get(key) ?? new Set()).size;
    if (cmd === 'SISMEMBER') return (mem.get(key) ?? new Set()).has(a[0]) ? 1 : 0;
    if (cmd === 'SMEMBERS') return [...(mem.get(key) ?? new Set())];
    return 1; // EXPIRE, LPUSH, LTRIM, HINCRBY and the other counters: not looked at here
  };
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => ({ ok: true, json: async () => JSON.parse(init.body).map((c) => ({ result: run(c) })) });
  return { mem, restore: () => { globalThis.fetch = real; } };
}
const { default: reports } = await import('../api/reports.js');
const { default: event } = await import('../api/event.js');
const { REPORTS_PER_HOUR, EVENTS_PER_HOUR } = await import('../reports.js');
const { LEARN_AT } = await import('../learned.js');
const { default: PROMPTS } = await import('../prompts.js');
const from = (ip) => ({ 'x-forwarded-for': ip });

test('api/reports: one address gets REPORTS_PER_HOUR reports an hour; others are not held up', async (t) => {
  const store = fakeStore();
  t.after(store.restore);
  const report = { kind: 'missing', q: PROMPTS[0].q, answer: 'Something', note: '', day: 1 };
  for (let i = 0; i < REPORTS_PER_HOUR; i++) assert.equal((await call(reports, { method: 'POST', body: report, headers: from('1.1.1.1') })).status, 200);
  assert.equal((await call(reports, { method: 'POST', body: report, headers: from('1.1.1.1') })).status, 429);
  assert.equal((await call(reports, { method: 'POST', body: report, headers: from('2.2.2.2') })).status, 200);
});

test('api/scores: one address adds SCORES_PER_HOUR scores an hour; past that it still sees the chart', async (t) => {
  const store = fakeStore();
  t.after(store.restore);
  const { SCORES_PER_HOUR } = await import('../api/scores.js');
  const { dayNumber } = await import('../logic.js');
  const post = (ip) => call(scores, { method: 'POST', body: { day: dayNumber(new Date()), score: 300 }, headers: from(ip) });
  let last;
  for (let i = 0; i < SCORES_PER_HOUR; i++) last = await post('5.5.5.5');
  assert.equal(last.body.total, SCORES_PER_HOUR);
  const over = await post('5.5.5.5');
  assert.equal(over.status, 200); // the game still draws the chart
  assert.equal(over.body.total, SCORES_PER_HOUR); // but the score isn't counted
  assert.equal((await post('6.6.6.6')).body.total, SCORES_PER_HOUR + 1); // another address is
});

test('api/event: one address gets EVENTS_PER_HOUR events an hour', async (t) => {
  const store = fakeStore();
  t.after(store.restore);
  const start = { pid: 'abcdefgh1234', type: 'start', mode: 'daily' };
  for (let i = 0; i < EVENTS_PER_HOUR; i++) assert.equal((await call(event, { method: 'POST', body: start, headers: from('3.3.3.3') })).status, 204);
  assert.equal((await call(event, { method: 'POST', body: start, headers: from('3.3.3.3') })).status, 429);
  assert.equal((await call(event, { method: 'POST', body: start, headers: from('4.4.4.4') })).status, 204);
});

test('api/event + api/learned: LEARN_AT players typing an answer only put it up for approval; the public list stays as it was', async (t) => {
  const store = fakeStore();
  t.after(store.restore);
  const q = PROMPTS[0].q;
  for (let i = 1; i <= LEARN_AT; i++) {
    await call(event, { method: 'POST', body: { pid: `fakeplayer0${i}`, type: 'answer', mode: 'daily', q, text: 'zzbogus', result: 'bounce', secs: 3 }, headers: from('5.5.5.5') });
  }
  assert.deepEqual((await call(learned, { method: 'GET' })).body.answers, []);
  const admin = (await call(learned, { method: 'GET', headers: { 'x-admin-key': 'secret' } })).body;
  assert.deepEqual(admin.answers, []);
  assert.deepEqual(admin.candidates.map(({ q: cq, a }) => [cq, a]), [[q, 'zzbogus']]);
  assert.deepEqual(admin.blocked, []);
});
