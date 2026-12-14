// The leaderboards: the rules (leaderboard.js) and the functions end to end (api/account.js fills the boards,
// api/leaderboard.js reads them), on the in-memory store the local server uses, with Google faked as in accounts.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { TIERS, ROUNDS, judge, dayNumber, dailyPrompts } from '../logic.js';
import { K } from '../accounts.js';
import { verifiedScore, promptsFor, rankRows, runRepeats, questionsOf, BOARD_SIZE } from '../leaderboard.js';
import { LEARNED_KEY } from '../learned.js';
import { scheduleKey } from '../schedule.js';
import { BANK_KEY } from '../bank.js';
import { createMemRedis } from '../scripts/mem-redis.js';

process.env.GOOGLE_CLIENT_ID = 'client-id';
process.env.GOOGLE_CLIENT_SECRET = 'client-secret';
const { useLocalStore } = await import('../api/_lib.js');
const { default: auth } = await import('../api/auth.js');
const { default: account } = await import('../api/account.js');
const { default: leaderboard } = await import('../api/leaderboard.js');

const TODAY = dayNumber(new Date());
const SET = dailyPrompts(PROMPTS, TODAY);
const gem = (p) => p.scotty.split('|')[0];
// A real answer to prompt p at tier `want` (or the first tier p has, when it has none at that one), as the game saves it.
function real(p, want = 'upper') {
  for (const t of [want, ...Object.keys(TIERS)]) {
    for (const raw of [].concat(p[t] ?? [])) {
      const j = judge(p, raw.split('|')[0]);
      if (j.tier === t) return { tier: t, answer: j.answer, points: j.points, gem: gem(p), q: p.q };
    }
  }
  throw new Error(`no answer for ${p.q}`);
}
const miss = (p) => ({ tier: null, answer: '', points: 0, gem: gem(p), q: p.q });
const sum = (rs) => rs.reduce((s, r) => s + r.points, 0);
const fake = (tier, p) => ({ tier, answer: 'made up', points: TIERS[tier].points, gem: gem(p), q: p.q });

// ---- the rules ----
test('verifiedScore: real answers count, made-up ones and inflated tiers don\'t, a prompt counts once', () => {
  const day = SET.map((p, i) => (i === 2 ? miss(p) : real(p, i % 2 ? 'grad' : 'freshman')));
  assert.equal(verifiedScore(day, SET), sum(day));
  assert.equal(verifiedScore(SET.map((p) => fake('scotty', p)), SET), 0);
  // The gem's text, claimed as a freshman answer: worth what the game showed, never more.
  assert.equal(verifiedScore([{ ...real(SET[0], 'scotty'), tier: 'freshman', points: TIERS.freshman.points }], SET), TIERS.freshman.points);
  // A real answer claimed at a rarer tier than it is: what it is really worth.
  const plain = real(SET[0], 'freshman');
  if (plain.tier === 'freshman') assert.equal(verifiedScore([{ ...plain, tier: 'scotty', points: 100 }], SET), TIERS.freshman.points);
  // The same prompt seven times over.
  const one = real(SET[0], 'scotty');
  assert.equal(verifiedScore(Array(ROUNDS).fill(one), Array(ROUNDS).fill(SET[0])), one.points);
  assert.equal(verifiedScore([one, one], [SET[0], SET[0]], 2), one.points * 2);
});

test('promptsFor: the question sent with an answer when it is in the bank, else the day\'s set at that place', () => {
  const day = SET.map((p) => real(p));
  assert.deepEqual(promptsFor(day, questionsOf(day), PROMPTS), SET);
  assert.deepEqual(promptsFor(day, [], PROMPTS, SET.map((p) => p.q)), SET);
  assert.deepEqual(promptsFor(day, ['not a question'], PROMPTS, SET.map((p) => p.q))[0], SET[0]);
  assert.equal(promptsFor(day, [], PROMPTS)[0], null);
  assert.deepEqual(questionsOf([{ q: 'a' }, {}, null, { q: 5 }]), ['a', null, null, null]);
});

test('runRepeats: an unlimited run sees a prompt again only after most of the bank', () => {
  assert.equal(runRepeats(7, 135), 1);
  assert.equal(runRepeats(121, 135), 1);
  assert.equal(runRepeats(122, 135), 2);
});

test('rankRows: highest first, ties share a rank and go by name, missing accounts left out', () => {
  const rows = rankRows(['a', '300', 'b', '500', 'c', '300', 'gone', '900', 'd', '100'],
    { a: { name: 'zed' }, b: { name: 'Bea', cmu: true }, c: { name: 'amy', prompts: '12' }, d: { name: 'dan' } });
  assert.deepEqual(rows.map((r) => [r.rank, r.username, r.score]), [[1, 'Bea', 500], [2, 'amy', 300], [2, 'zed', 300], [4, 'dan', 100]]);
  assert.equal(rows[0].cmu, true);
  assert.equal(rows[1].prompts, 12);
  assert.deepEqual(rankRows(null, {}), []);
});

// ---- the functions ----
function client(ip = '10.0.0.1') {
  const jar = {};
  async function call(handler, { method = 'GET', query = {}, body } = {}) {
    const out = { headers: {}, status: 200 };
    const res = {
      setHeader(k, v) { out.headers[k.toLowerCase()] = v; },
      status(c) { out.status = c; return this; },
      json(b) { out.body = b; return this; },
      end() { return this; },
    };
    const cookie = Object.entries(jar).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('; ');
    await handler({ method, query, body, headers: { host: 'mellion.test', 'x-forwarded-for': ip, cookie } }, res);
    for (const line of [].concat(out.headers['set-cookie'] ?? [])) {
      const [pair] = line.split(';');
      const [k, v] = pair.split('=');
      if (/Max-Age=0/.test(line)) delete jar[k]; else jar[k] = decodeURIComponent(v);
    }
    return out;
  }
  return { call, post: (handler, body) => call(handler, { method: 'POST', body }), board: (query) => call(leaderboard, { query }) };
}
function freshStore(t) {
  const store = createMemRedis();
  useLocalStore(store);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { // Google's token endpoint: the code is the claims, base64url JSON
    const claims = JSON.parse(Buffer.from(new URLSearchParams(String(init.body)).get('code'), 'base64url').toString());
    const payload = Buffer.from(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'client-id', exp: Date.now() / 1000 + 600, ...claims })).toString('base64url');
    return { ok: true, json: async () => ({ id_token: `h.${payload}.s` }) };
  };
  t.after(() => { useLocalStore(null); globalThis.fetch = realFetch; });
  return store;
}
let ip = 0;
async function player(username, claims = { sub: `g-${username}`, email: `${username}@gmail.com` }) {
  const c = client(`10.1.0.${++ip}`);
  const start = await c.call(auth, { query: { start: claims.hd ? 'cmu' : 'google', next: '/' } });
  const state = new URL(start.headers.location).searchParams.get('state');
  await c.call(auth, { query: { code: Buffer.from(JSON.stringify(claims)).toString('base64url'), state } });
  const done = await c.post(auth, { action: 'finish', username });
  assert.equal(done.status, 200, JSON.stringify(done.body));
  return Object.assign(c, { uid: done.body.user.id });
}

test('daily board: ranked by the server\'s score, ties share a rank, cheats earn nothing, anyone can look', async (t) => {
  freshStore(t);
  const ann = await player('ann', { sub: 'g-ann', email: 'ann@andrew.cmu.edu', hd: 'andrew.cmu.edu' });
  const bob = await player('bob');
  const cat = await player('cat');
  const eve = await player('eve');
  const high = SET.map((p) => real(p, 'scotty'));
  const low = SET.map((p, i) => (i < 3 ? miss(p) : real(p, 'freshman')));
  await ann.post(account, { daily: { [TODAY]: high } });
  await bob.post(account, { daily: { [TODAY]: low } });
  // cat's game saved without its questions (as a sign-in brings this device's days in): judged against the day's set
  await cat.post(account, { daily: { [TODAY]: low.map(({ q, ...r }) => r) } });
  await eve.post(account, { daily: { [TODAY]: SET.map((p) => fake('scotty', p)) } }); // seven made-up Mellions

  const seen = await client().board({ board: 'daily' });
  assert.equal(seen.status, 200);
  assert.equal(seen.body.day, TODAY);
  assert.equal(seen.body.players, 4);
  assert.equal(seen.body.me, null);
  assert.deepEqual(seen.body.rows.map((r) => [r.rank, r.username, r.score]),
    [[1, 'ann', sum(high)], [2, 'bob', sum(low)], [2, 'cat', sum(low)], [4, 'eve', 0]]);
  assert.equal(seen.body.rows[0].cmu, true);
  assert.ok(seen.body.rows.every((r) => !('id' in r)), 'no account ids on a public board');

  const mine = await bob.board({ board: 'daily', day: String(TODAY) });
  assert.deepEqual(mine.body.me, { rank: 2, username: 'bob', cmu: false, score: sum(low), me: true });
  assert.equal(mine.body.rows.filter((r) => r.me).length, 1);

  // Only the first finish counts: playing the day again later (another device, a replay) changes nothing.
  await bob.post(account, { daily: { [TODAY]: high } });
  assert.equal((await bob.board({ board: 'daily' })).body.me.score, sum(low));

  // Another day's board is empty; days that haven't started (or aren't days) are refused.
  assert.deepEqual((await client().board({ board: 'daily', day: String(Math.max(1, TODAY - 1)) })).body.rows, TODAY > 1 ? [] : seen.body.rows);
  for (const day of ['0', String(TODAY + 2), 'x', '1.5']) assert.equal((await client().board({ board: 'daily', day })).status, 400, day);
  assert.equal((await client().call(leaderboard, { method: 'POST' })).status, 405);
});

test('daily board: a hand-picked day and an answer the admin added are judged as the game played them', async (t) => {
  const store = freshStore(t);
  const picks = PROMPTS.filter((p) => !SET.includes(p)).slice(0, ROUNDS);
  store(['SET', scheduleKey(TODAY), JSON.stringify(picks.map((p) => p.q))]);
  store(['HSET', LEARNED_KEY, `${picks[0].q}\u0001zzqx added`, JSON.stringify({ a: 'Zzqx Added', tier: 'grad' })]);
  const ann = await player('ann');
  const day = picks.map((p, i) => (i === 0 ? { tier: 'grad', answer: 'Zzqx Added', points: TIERS.grad.points, gem: gem(p) } : real(p)));
  await ann.post(account, { daily: { [TODAY]: day } }); // no questions sent: the server works the picked day out itself
  assert.equal((await ann.board({ board: 'daily' })).body.me.score, sum(day));
  assert.ok(![].concat(picks[0].grad ?? []).includes('Zzqx Added'), 'the shared bank is left alone');
});

test('unlimited board: each player\'s best run, as the server scored it, with its length', async (t) => {
  freshStore(t);
  const ann = await player('ann');
  const bob = await player('bob');
  const run = (n, tier) => PROMPTS.slice(0, n).map((p) => real(p, tier));
  await ann.post(account, { unlimited: run(5, 'grad') });
  await ann.post(account, { unlimited: run(3, 'freshman') }); // worse: the board keeps the 5-prompt run
  await bob.post(account, { unlimited: run(12, 'grad') });
  await bob.post(account, { unlimited: PROMPTS.slice(0, 30).map((p) => fake('scotty', p)) }); // made up: not on the board
  await bob.post(account, { unlimited: run(4, 'scotty').map(({ q, ...r }) => r) }); // no questions: stats only
  const seen = await client().board({ board: 'unlimited' });
  assert.deepEqual(seen.body.rows.map((r) => [r.rank, r.username, r.score, r.prompts]),
    [[1, 'bob', sum(run(12, 'grad')), 12], [2, 'ann', sum(run(5, 'grad')), 5]]);
  assert.equal(seen.body.day, undefined);
  const stats = (await bob.call(account)).body.stats.unlimited;
  assert.equal(stats.runs, 3);
  assert.equal(stats.best, 30 * 100, 'stats keep what the game showed');
});

test('a player below the top rows sees their own place under them; a deleted account leaves the board', async (t) => {
  const store = freshStore(t);
  for (let i = 0; i < BOARD_SIZE + 5; i++) {
    store(['HSET', K.user(`u${i}`), 'name', `p${i}`, 'created', '1']);
    store(['ZADD', K.boardUnlimited, 1000 + i, `u${i}`]);
  }
  const me = await player('slowpoke');
  await me.post(account, { unlimited: [real(PROMPTS[0], 'freshman')] });
  const seen = (await me.board({ board: 'unlimited' })).body;
  assert.equal(seen.rows.length, BOARD_SIZE);
  assert.equal(seen.players, BOARD_SIZE + 6);
  assert.deepEqual(seen.me, { rank: BOARD_SIZE + 6, username: 'slowpoke', cmu: false, score: seen.me.score, me: true, prompts: 1 });
  await me.post(auth, { action: 'delete', confirm: 'slowpoke' });
  assert.equal((await client().board({ board: 'unlimited' })).body.players, BOARD_SIZE + 5);
});

test('without a store the boards say so', async () => {
  useLocalStore(null);
  assert.equal((await client().board({ board: 'daily' })).status, 503);
});

test('daily board: an answer the admin moved to another rarity on the admin page counts at its new rarity', async (t) => {
  const store = freshStore(t);
  const p = SET[0];
  const name = [].concat(p.freshman ?? p.tryhard ?? p.upper)[0].split('|')[0].trim();
  store(['HSET', BANK_KEY, p.q, JSON.stringify({ tier: { [name]: 'grad' } })]);
  const ann = await player('ann');
  const day = SET.map((x, i) => (i === 0 ? { tier: 'grad', answer: name, points: TIERS.grad.points, gem: gem(x), q: x.q } : real(x)));
  await ann.post(account, { daily: { [TODAY]: day } });
  assert.equal((await ann.board({ board: 'daily' })).body.me.score, sum(day));
});
