import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../logic.js';
import { LEARN_AT, learnable, learnCommands, promoteCheck, promoteCommands, learnedList, removeCommands, mergeLearned, field, cleanAdd, addCommands } from '../learned.js';

const ev = (pid, text = 'Iliano') => ({ pid, type: 'answer', mode: 'daily', q: 'Q', text, result: 'bounce', secs: 3 });

test('learned: only bounces with a real answer are counted', () => {
  assert.ok(learnable(ev('p1')));
  assert.equal(learnable(ev('p1', ' ')), false);
  assert.equal(learnable(ev('p1', 'x')), false);
  assert.equal(learnable({ ...ev('p1'), result: 'freshman' }), false);
  assert.deepEqual(learnCommands({ ...ev('p1'), result: 'miss' }), []);
});

test('learned: counted per different player, and spelled-alike answers count together', () => {
  const sets = new Map();
  const run = ([c, k, v]) => (c === 'SADD' ? (sets.set(k, (sets.get(k) ?? new Set()).add(v)), 1) : c === 'SCARD' ? sets.get(k).size : 1);
  const count = (e) => learnCommands(e).map(run)[1];
  for (let i = 0; i < 4; i++) count(ev('same-player')); // one person typing it again and again is one vote
  assert.equal(count(ev('same-player')), 1);
  for (let i = 2; i <= LEARN_AT; i++) assert.equal(count(ev(`player${i}`, i % 2 ? 'ILIANO!' : 'iliano')), i);
  assert.deepEqual(promoteCheck(ev('x', 'ILIANO!')), [['SISMEMBER', 'mellion:learned:blocked', field('Q', 'iliano')]]);
  // Enough players: it waits for the admin's approval, and is not added to the game.
  assert.deepEqual(promoteCommands(ev('x', ' Iliano ')), [['HSETNX', 'mellion:learned:candidates', field('Q', 'iliano'), 'Iliano']]);
  // Removed or dismissed: out of both lists, and blocked.
  assert.deepEqual(removeCommands('k'), [['HDEL', 'mellion:learned', 'k'], ['HDEL', 'mellion:learned:candidates', 'k'], ['SADD', 'mellion:learned:blocked', 'k']]);
});

test('learned: the game adds them as Plaid, but never over an answer the bank already has', () => {
  const p = { q: 'Q', freshman: ['Sleep'], upper: ['Weather|Rain'], scotty: 'Gem' };
  const list = learnedList([field('Q', 'iliano'), 'Iliano', field('Q', 'rain'), 'Rain', field('Other', 'x'), 'Thing']);
  assert.deepEqual(list[0], { q: 'Q', a: 'Iliano', tier: 'freshman', key: field('Q', 'iliano') });
  assert.equal(mergeLearned([p], list), 1);
  assert.equal(judge(p, 'iliano').tier, 'freshman');
  assert.equal(judge(p, 'rain').tier, 'upper');
});

test('learned: the admin adds a missed answer at a rarity; the game scores it there', () => {
  const Qs = new Set(['Q']);
  assert.equal(cleanAdd({ q: 'Nope', a: 'x', tier: 'upper' }, Qs), null); // not a live question
  assert.equal(cleanAdd({ q: 'Q', a: '  ', tier: 'upper' }, Qs), null); // nothing to add
  assert.equal(cleanAdd({ q: 'Q', a: 'x', tier: 'scotty' }, Qs), null); // the gem stays one per prompt
  const add = cleanAdd({ q: 'Q', a: ' Club|Hunt ', tier: 'grad' }, Qs);
  assert.deepEqual(add, { q: 'Q', a: 'Club Hunt', tier: 'grad' }); // no "|", which would split it into aliases
  assert.deepEqual(addCommands(add), [['HSET', 'mellion:learned', field('Q', 'Club Hunt'), JSON.stringify({ a: 'Club Hunt', tier: 'grad' })], ['SREM', 'mellion:learned:blocked', field('Q', 'Club Hunt')], ['HDEL', 'mellion:learned:candidates', field('Q', 'Club Hunt')]]);
  // Approved from the waiting list with its spelling fixed: the waiting copy goes too. A key for another prompt is ignored.
  const fixed = cleanAdd({ q: 'Q', a: 'Iliano', tier: 'freshman', from: field('Q', 'ilianno') }, Qs);
  assert.deepEqual(addCommands(fixed).filter(([c]) => c === 'HDEL').map((c) => c[2]), [field('Q', 'iliano'), field('Q', 'ilianno')]);
  assert.equal(cleanAdd({ q: 'Q', a: 'x', tier: 'upper', from: field('Other', 'x') }, Qs).from, undefined);
  const list = learnedList([field('Q', 'Club Hunt'), JSON.stringify({ a: 'Club Hunt', tier: 'grad' })]);
  assert.deepEqual(list[0], { q: 'Q', a: 'Club Hunt', tier: 'grad', key: field('Q', 'Club Hunt') });
  const p = { q: 'Q', freshman: ['Sleep'], scotty: 'Gem' };
  assert.equal(mergeLearned([p], list), 1);
  assert.equal(judge(p, 'club hunt').tier, 'grad');
});
