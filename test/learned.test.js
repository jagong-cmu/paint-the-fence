import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../logic.js';
import { LEARN_AT, learnable, learnCommands, promoteCheck, promoteCommands, learnedList, removeCommands, mergeLearned, field } from '../learned.js';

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
  assert.deepEqual(promoteCommands(ev('x', ' Iliano ')), [['HSETNX', 'mellion:learned', field('Q', 'iliano'), 'Iliano']]);
  assert.deepEqual(removeCommands('k'), [['HDEL', 'mellion:learned', 'k'], ['SADD', 'mellion:learned:blocked', 'k']]);
});

test('learned: the game adds them as Plaid, but never over an answer the bank already has', () => {
  const p = { q: 'Q', freshman: ['Sleep'], upper: ['Weather|Rain'], scotty: 'Gem' };
  const list = learnedList([field('Q', 'iliano'), 'Iliano', field('Q', 'rain'), 'Rain', field('Other', 'x'), 'Thing']);
  assert.deepEqual(list[0], { q: 'Q', a: 'Iliano', key: field('Q', 'iliano') });
  assert.equal(mergeLearned([p], list), 1);
  assert.equal(judge(p, 'iliano').tier, 'freshman');
  assert.equal(judge(p, 'rain').tier, 'upper');
});
