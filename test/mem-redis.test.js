// The in-memory Redis (api/_mem-redis.js): the commands added for the Postgres store, its load/dump hooks, and
// the pipeline runner (api/_pg.js runPipeline) that seeds it from table rows and says what to write back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemRedis, globRegExp, globLike, span } from '../api/_mem-redis.js';
import { runPipeline, keysOf } from '../api/_pg.js';

test('mem-redis: ZRANGE by index, ascending with ties by member, REV, WITHSCORES, negative indexes', () => {
  const r = createMemRedis();
  for (const [s, m] of [[3, 'c'], [1, 'b'], [1, 'a'], [2, 'd']]) r(['ZADD', 'z', s, m]);
  assert.deepEqual(r(['ZRANGE', 'z', 0, -1]), ['a', 'b', 'd', 'c']);
  assert.deepEqual(r(['ZRANGE', 'z', 0, -1, 'WITHSCORES']), ['a', '1', 'b', '1', 'd', '2', 'c', '3']);
  assert.deepEqual(r(['ZRANGE', 'z', -2, -1]), ['d', 'c']);
  assert.deepEqual(r(['ZRANGE', 'z', 1, 100]), ['b', 'd', 'c']);
  assert.deepEqual(r(['ZRANGE', 'z', 3, 1]), []);
  assert.deepEqual(r(['ZRANGE', 'z', 0, 1, 'REV']), ['c', 'd']);
  assert.deepEqual(r(['ZREVRANGE', 'z', 0, -1]), ['c', 'd', 'b', 'a']);
  assert.deepEqual(r(['ZREVRANGE', 'z', -2, -1, 'WITHSCORES']), ['b', '1', 'a', '1']);
  assert.deepEqual(r(['ZRANGE', 'missing', 0, -1]), []);
  assert.throws(() => r(['ZRANGE', 'z', 0, 5, 'BYSCORE']), /BYSCORE/);
});

test('mem-redis: LLEN and LREM from the head, the tail, or every match; an emptied list is gone', () => {
  const r = createMemRedis();
  r(['LPUSH', 'l', 'x']); r(['LPUSH', 'l', 'y']); r(['LPUSH', 'l', 'x']); r(['LPUSH', 'l', 'x']); // x x y x
  assert.equal(r(['LLEN', 'l']), 4);
  assert.equal(r(['LREM', 'l', 1, 'x']), 1);
  assert.deepEqual(r(['LRANGE', 'l', 0, -1]), ['x', 'y', 'x']);
  assert.equal(r(['LREM', 'l', -1, 'x']), 1);
  assert.deepEqual(r(['LRANGE', 'l', 0, -1]), ['x', 'y']);
  assert.equal(r(['LREM', 'l', 0, 'nope']), 0);
  assert.equal(r(['LREM', 'l', 0, 'x']), 1);
  assert.equal(r(['LREM', 'l', 0, 'y']), 1);
  assert.equal(r(['LLEN', 'l']), 0);
  assert.equal(r.dump('l'), null);
  assert.equal(r(['LREM', 'missing', 0, 'x']), 0);
  assert.equal(r(['LLEN', 'missing']), 0);
});

test('mem-redis: LTRIM and LRANGE take Redis ranges (start too, negative indexes)', () => {
  const r = createMemRedis();
  for (const v of ['e', 'd', 'c', 'b', 'a']) r(['LPUSH', 'l', v]); // a b c d e
  assert.deepEqual(r(['LRANGE', 'l', -2, -1]), ['d', 'e']);
  assert.deepEqual(r(['LRANGE', 'l', 1, 2]), ['b', 'c']);
  r(['LTRIM', 'l', 1, -2]);
  assert.deepEqual(r(['LRANGE', 'l', 0, -1]), ['b', 'c', 'd']);
  r(['LTRIM', 'l', 5, 10]);
  assert.equal(r(['LLEN', 'l']), 0);
  assert.deepEqual(span(5, -100, 100), [0, 5]);
});

test('mem-redis: SCAN walks every key with its cursor, filtering by MATCH and TYPE, skipping expired keys', () => {
  let t = 1000;
  const r = createMemRedis(() => t);
  for (let i = 0; i < 25; i++) r(['SET', `a:${String(i).padStart(2, '0')}`, 'v']);
  r(['ZADD', 'b:z', 1, 'm']);
  r(['SET', 'a:gone', 'v', 'EX', 1]);
  t += 2000;
  const seen = [];
  let cursor = '0';
  let rounds = 0;
  do {
    const [next, keys] = r(['SCAN', cursor, 'MATCH', 'a:*', 'COUNT', 10]);
    seen.push(...keys);
    cursor = next;
    rounds++;
  } while (cursor !== '0');
  assert.equal(rounds, 3);
  assert.equal(seen.length, 25);
  assert.ok(!seen.includes('a:gone'));
  assert.deepEqual(r(['SCAN', '0', 'MATCH', '*', 'COUNT', 1000, 'TYPE', 'zset']), ['0', ['b:z']]);
  assert.deepEqual(r(['SCAN', '0', 'MATCH', 'a:0[0-2]', 'COUNT', 1000]), ['0', ['a:00', 'a:01', 'a:02']]);
});

test('mem-redis: glob patterns, and their LIKE form escapes % and _', () => {
  const m = (g, s) => globRegExp(g).test(s);
  assert.ok(m('mellion:stats:*', 'mellion:stats:12:typed'));
  assert.ok(!m('mellion:stats:*', 'mellion:stat'));
  assert.ok(m('h?llo', 'hello') && !m('h?llo', 'heello'));
  assert.ok(m('h[ae]llo', 'hallo') && !m('h[ae]llo', 'hillo'));
  assert.ok(m('h[^e]llo', 'hallo') && !m('h[^e]llo', 'hello'));
  assert.ok(m('a\\*b', 'a*b') && !m('a\\*b', 'axb'));
  assert.ok(m('100%_(x)', '100%_(x)') && !m('100%_(x)', '100ab(x)'));
  assert.equal(globLike('mellion:stats:*'), 'mellion:stats:%');
  assert.equal(globLike('a_b%c?[xy]\\*'), 'a\\_b\\%c__*');
  assert.equal(globLike('back\\\\slash'), 'back\\\\slash');
});

test('mem-redis: emptied hashes, sets and sorted sets no longer exist; PFADD says whether it changed', () => {
  const r = createMemRedis();
  r(['HSET', 'h', 'f', 1]); r(['HDEL', 'h', 'f']);
  r(['SADD', 's', 'm']); r(['SREM', 's', 'm']);
  r(['ZADD', 'z', 1, 'm']); r(['ZREM', 'z', 'm']);
  for (const k of ['h', 's', 'z']) assert.equal(r.dump(k), null, k);
  assert.equal(r(['PFADD', 'p', 'a']), 1);
  assert.equal(r(['PFADD', 'p', 'a']), 0);
  assert.equal(r(['PFADD', 'p', 'b']), 1);
  assert.equal(r(['PFCOUNT', 'p', 'missing']), 2);
  assert.equal(r(['HSET', 'h2', 'constructor', 'x']), 1, 'a field named like an Object property is still new');
  assert.equal(r(['HGET', 'h2', 'toString']), null);
});

test('mem-redis: load and dump round-trip every type, with expiry', () => {
  let t = 5000;
  const r = createMemRedis(() => t);
  const keys = {
    s: { type: 'string', value: 'hello', expiresAt: null },
    h: { type: 'hash', value: { a: '1', b: 'two' }, expiresAt: 9000 },
    st: { type: 'set', value: ['x', 'y'], expiresAt: null },
    z: { type: 'zset', value: { m: 2, n: 1.5 }, expiresAt: null },
    l: { type: 'list', value: ['3', '2', '1'], expiresAt: 7000 },
    p: { type: 'hll', value: ['~import:1', '~import:2', 'pid'], expiresAt: null },
  };
  for (const [k, d] of Object.entries(keys)) r.load(k, d.type, d.value, d.expiresAt);
  for (const [k, d] of Object.entries(keys)) assert.deepEqual(r.dump(k), d, k);
  assert.equal(r(['GET', 's']), 'hello');
  assert.deepEqual(r(['HGETALL', 'h']), ['a', '1', 'b', 'two']);
  assert.equal(r(['ZSCORE', 'z', 'n']), '1.5');
  assert.deepEqual(r(['LRANGE', 'l', 0, -1]), ['3', '2', '1']);
  assert.equal(r(['PFCOUNT', 'p']), 3);
  assert.deepEqual(r(['MGET', 's', 'h', 'p', 'nope']), ['hello', null, null, null]);
  t = 7000;
  assert.equal(r.dump('l'), null, 'past its time');
  assert.equal(r(['INCR', 's2']), 1);
  r(['EXPIRE', 's2', 10]);
  assert.deepEqual(r.dump('s2'), { type: 'string', value: '1', expiresAt: 17000 });
});

test('runPipeline: seeds from rows, writes back only what changed, deletes what is gone', () => {
  const now = 1_000_000;
  const rows = [
    { key: 'k:hash', type: 'hash', value: { n: '1', keep: 'x' }, expires_at: null },
    { key: 'k:same', type: 'zset', value: { a: 1, b: 2 }, expires_at: String(now + 60_000) }, // bigint arrives as a string
    { key: 'k:old', type: 'string', value: 'stale', expires_at: now - 1 }, // expired: reads as missing
    { key: 'k:del', type: 'set', value: ['m'], expires_at: null },
    { key: 'k:hll', type: 'hll', value: ['~import:1', '~import:2'], expires_at: null },
  ];
  const { results, upserts, deletes } = runPipeline([
    ['HINCRBY', 'k:hash', 'n', 2],
    ['ZREVRANGE', 'k:same', 0, -1, 'WITHSCORES'],
    ['GET', 'k:old'],
    ['SREM', 'k:del', 'm'],
    ['PFADD', 'k:hll', 'pid1'],
    ['PFCOUNT', 'k:hll'],
    ['SET', 'k:new', 'v', 'EX', 10],
    ['GET', 'k:none'],
  ], rows, { now });
  assert.deepEqual(results, [3, ['b', '2', 'a', '1'], null, 1, 1, 3, 'OK', null]);
  assert.deepEqual(upserts.sort((x, y) => (x.key < y.key ? -1 : 1)), [
    { key: 'k:hash', type: 'hash', value: { n: '3', keep: 'x' }, expires_at: null },
    { key: 'k:hll', type: 'hll', value: ['~import:1', '~import:2', 'pid1'], expires_at: null },
    { key: 'k:new', type: 'string', value: 'v', expires_at: now + 10_000 },
  ]);
  assert.deepEqual(deletes.sort(), ['k:del', 'k:old'], 'the emptied set, and the leftover expired row');
});

test('runPipeline: a read-only pipeline writes nothing; an expired key written again is upserted', () => {
  const now = 50_000;
  const rows = [
    { key: 'u:1', type: 'hash', value: { name: 'n', cmu: '1' }, expires_at: null },
    { key: 'rate', type: 'string', value: '7', expires_at: now - 10 },
  ];
  const read = runPipeline([['HGETALL', 'u:1'], ['HMGET', 'u:1', 'name', 'x'], ['ZCARD', 'board']], rows.slice(0, 1), { now });
  assert.deepEqual(read.results, [['name', 'n', 'cmu', '1'], ['n', null], 0]);
  assert.deepEqual([read.upserts, read.deletes], [[], []]);
  const again = runPipeline([['INCR', 'rate'], ['EXPIRE', 'rate', 3600]], rows, { now });
  assert.deepEqual(again.results, [1, 1], 'the old count had expired');
  assert.deepEqual(again.upserts, [{ key: 'rate', type: 'string', value: '1', expires_at: now + 3_600_000 }]);
  assert.deepEqual(again.deletes, []);
});

test('runPipeline: SCAN lists the table rows it was given, with the pipeline\'s own changes on top', () => {
  const now = 10;
  const rows = [{ key: 's:2', type: 'zset', value: { a: 1 }, expires_at: null }];
  const scanRows = [, [{ key: 's:1', type: 'zset' }, { key: 's:2', type: 'zset' }, { key: 's_x', type: 'string' }]];
  const { results } = runPipeline([['DEL', 's:2'], ['SCAN', '0', 'MATCH', 's:*', 'COUNT', 1000], ['SET', 's:3', 'v'], ['SCAN', '0', 'MATCH', 's:*', 'TYPE', 'string']], rows, { now, scanRows: [, scanRows[1], , scanRows[1]] });
  assert.deepEqual(results[1], ['0', ['s:1']], 's:2 was deleted earlier in the pipeline; s_x only matched the LIKE');
  assert.deepEqual(results[3], ['0', ['s:3']]);
  assert.throws(() => runPipeline([['SCAN', '5']], [], { now }), /cursor/);
});

test('keysOf: multi-key commands touch every key; SCAN touches none', () => {
  assert.deepEqual(keysOf(['DEL', 'a', 'b']), ['a', 'b']);
  assert.deepEqual(keysOf(['MGET', 'a', 'b', 'c']), ['a', 'b', 'c']);
  assert.deepEqual(keysOf(['PFCOUNT', 'a', 'b']), ['a', 'b']);
  assert.deepEqual(keysOf(['HSET', 'h', 'f', 'v']), ['h']);
  assert.deepEqual(keysOf(['SCAN', '0', 'MATCH', '*']), []);
});
