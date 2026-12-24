// The Postgres store (api/_pg.js) against a real database: skipped unless DATABASE_URL is set, e.g.
//   node --env-file=path/to/mellion.env --test test/pgstore.test.js
// It writes only keys under test:pgstore:<run>: and deletes them at the end. The last test reads a few of the game's
// own keys (counts only, nothing is printed or changed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { connect, pgPipeline } from '../api/_pg.js';

const URL_ = process.env.DATABASE_URL;
const skip = !URL_ || URL_.includes('127.0.0.1:9') ? 'DATABASE_URL is not set' : false;
const P = `test:pgstore:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}:`;

test('pgstore', { skip }, async (t) => {
  const sql = connect(URL_, { max: 4 });
  const run = (commands, opts = {}) => pgPipeline(sql, commands, { sweep: false, ...opts });
  const row = async (k) => (await sql`select type, value, expires_at, xmin::text as xmin from mellion.kv where key = ${k}`)[0];
  t.after(async () => {
    await sql`delete from mellion.kv where key like ${`${P.replace(/[\\%_]/g, '\\$&')}%`}`;
    const [left] = await sql`select count(*)::int as n from mellion.kv where key like 'test:pgstore:%'`;
    await sql.end({ timeout: 5 });
    assert.equal(left.n, 0, 'nothing left behind');
  });

  await t.test('every type is written as its JSON form and read back', async () => {
    const res = await run([
      ['SET', `${P}s`, 'hello'],
      ['HSET', `${P}h`, 'a', 1, 'b', 'two'],
      ['SADD', `${P}set`, 'x'],
      ['ZADD', `${P}z`, 2, 'm'], ['ZINCRBY', `${P}z`, 1.5, 'n'],
      ['LPUSH', `${P}l`, 'one'], ['LPUSH', `${P}l`, 'two'],
      ['PFADD', `${P}p`, 'pid1'], ['PFADD', `${P}p`, 'pid2'],
    ]);
    assert.deepEqual(res, ['OK', 2, 1, 1, '1.5', 1, 2, 1, 1]);
    assert.deepEqual((await row(`${P}s`)).value, 'hello');
    assert.deepEqual((await row(`${P}h`)).value, { a: '1', b: 'two' });
    assert.deepEqual((await row(`${P}set`)).value, ['x']);
    assert.deepEqual((await row(`${P}z`)).value, { m: 2, n: 1.5 });
    assert.deepEqual((await row(`${P}l`)).value, ['two', 'one']);
    assert.deepEqual(await row(`${P}p`).then((r) => [r.type, r.value]), ['hll', ['pid1', 'pid2']]);
    assert.deepEqual(await run([
      ['GET', `${P}s`], ['HGETALL', `${P}h`], ['SMEMBERS', `${P}set`], ['ZRANGE', `${P}z`, 0, -1, 'WITHSCORES'],
      ['LRANGE', `${P}l`, 0, -1], ['LLEN', `${P}l`], ['PFCOUNT', `${P}p`], ['MGET', `${P}s`, `${P}h`, `${P}nope`],
    ]), ['hello', ['a', '1', 'b', 'two'], ['x'], ['n', '1.5', 'm', '2'], ['two', 'one'], 2, 2, ['hello', null, null]]);
  });

  await t.test('a read-only pipeline leaves the rows alone', async () => {
    const before = await row(`${P}h`);
    await run([['HGETALL', `${P}h`], ['HGET', `${P}h`, 'a'], ['GET', `${P}nothing`]]);
    assert.equal((await row(`${P}h`)).xmin, before.xmin, 'not rewritten');
    assert.equal(await row(`${P}nothing`), undefined, 'a missing key read is not created');
  });

  await t.test('emptied and deleted keys lose their rows; LREM removes one copy', async () => {
    await run([['LPUSH', `${P}l`, 'one']]); // one two one
    assert.deepEqual(await run([['LREM', `${P}l`, 1, 'one'], ['LRANGE', `${P}l`, 0, -1]]), [1, ['two', 'one']]);
    assert.deepEqual(await run([['SREM', `${P}set`, 'x'], ['DEL', `${P}s`, `${P}h`, `${P}nope`]]), [1, 2]);
    for (const k of ['set', 's', 'h']) assert.equal(await row(`${P}${k}`), undefined, k);
  });

  await t.test('expiry: SET EX and EXPIRE store expires_at; past it the key reads as missing and starts again', async () => {
    const now = Date.now();
    await run([['SET', `${P}sess`, 'uid', 'EX', 60], ['INCR', `${P}rate`], ['EXPIRE', `${P}rate`, 3600]], { now });
    assert.equal(Number((await row(`${P}sess`)).expires_at), now + 60_000);
    assert.equal(Number((await row(`${P}rate`)).expires_at), now + 3_600_000);
    const later = now + 61_000;
    assert.deepEqual(await run([['GET', `${P}sess`], ['SET', `${P}k`, 'v', 'NX']], { now: later }), [null, 'OK']);
    assert.equal(await row(`${P}sess`), undefined, 'the expired row was cleared when it was touched');
    const after = now + 3_601_000;
    assert.deepEqual(await run([['INCR', `${P}rate`]], { now: after }), [1]);
    assert.equal((await row(`${P}rate`)).expires_at, null, 'INCR on an expired key starts a fresh key with no TTL');
  });

  await t.test('the sweep deletes expired rows nobody touches', async () => {
    await run([['SET', `${P}old`, 'v', 'EX', 1]], { now: Date.now() - 10_000 });
    assert.ok(await row(`${P}old`));
    await pgPipeline(sql, [['GET', `${P}other`]], { sweep: true });
    assert.equal(await row(`${P}old`), undefined);
  });

  await t.test('SCAN finds keys by pattern, past the pipeline, with its own changes', async () => {
    await run([['SET', `${P}scan:a`, '1'], ['SET', `${P}scan:b`, '2'], ['SET', `${P}scan_c`, '3'], ['SET', `${P}scan:gone`, 'x', 'EX', 1]], { now: Date.now() - 5000 });
    const [[cursor, keys], , [, after]] = await run([['SCAN', '0', 'MATCH', `${P}scan:*`, 'COUNT', 1000], ['DEL', `${P}scan:a`], ['SCAN', '0', 'MATCH', `${P}scan:*`]]);
    assert.equal(cursor, '0');
    assert.deepEqual(keys, [`${P}scan:a`, `${P}scan:b`], 'not scan_c (the _ is literal), not the expired key');
    assert.deepEqual(after, [`${P}scan:b`]);
  });

  await t.test('concurrent pipelines on the same keys lose no updates, even on keys that did not exist', async () => {
    const N = 16;
    await Promise.all(Array.from({ length: N }, (_, i) => run([['INCR', `${P}c`], ['HINCRBY', `${P}hc`, 'n', 1], ['ZINCRBY', `${P}zc`, 1, 'm'], ['SADD', `${P}sc`, `m${i}`]])));
    assert.deepEqual(await run([['GET', `${P}c`], ['HGET', `${P}hc`, 'n'], ['ZSCORE', `${P}zc`, 'm'], ['SCARD', `${P}sc`]]), [String(N), String(N), String(N), N]);
  });

  await t.test('text Postgres cannot hold (U+0000, a lone surrogate) is kept as U+FFFD', async () => {
    const res = await run([['SET', `${P}odd`, 'a\u0000b\ud83d'], ['GET', `${P}odd`]]);
    assert.deepEqual(res, ['OK', 'a\ufffdb\ufffd']);
    assert.deepEqual(await run([['GET', `${P}odd`]]), ['a\ufffdb\ufffd']);
  });

  await t.test('an error rolls the whole pipeline back', async () => {
    await assert.rejects(run([['SET', `${P}rb`, 'v'], ['NOPE', `${P}rb`]]), /NOPE/);
    assert.equal(await row(`${P}rb`), undefined);
  });

  await t.test('the imported game keys read through the store (counts only)', async (t2) => {
    const [[, users]] = await run([['SCAN', '0', 'MATCH', 'mellion:user:*', 'COUNT', 1000]]);
    if (!users.length) return t2.skip('no imported data');
    const [user, board, total] = await run([['HGETALL', users[0]], ['ZCARD', 'mellion:board:daily-total'], ['ZREVRANGE', 'mellion:board:daily-total', 0, 9, 'WITHSCORES']]);
    assert.ok(user.length >= 2 && user.length % 2 === 0, 'a user is a hash');
    assert.equal(typeof board, 'number');
    assert.equal(total.length, Math.min(board, 10) * 2);
    t2.diagnostic(`users ${users.length}, fields in one user ${user.length / 2}, mellion:board:daily-total size ${board}`);
  });
});
