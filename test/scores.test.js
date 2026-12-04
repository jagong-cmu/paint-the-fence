import test from 'node:test';
import assert from 'node:assert/strict';
import { BUCKETS, bucketLabel, bucketOf, distribution, standing, validSubmission } from '../scores.js';

test('scores: buckets are 50 wide, with 700 on its own', () => {
  assert.equal(bucketOf(0), 0);
  assert.equal(bucketOf(49), 0);
  assert.equal(bucketOf(50), 1);
  assert.equal(bucketOf(695), 13);
  assert.equal(bucketOf(700), BUCKETS - 1);
  assert.equal(bucketLabel(0), '0–49');
  assert.equal(bucketLabel(BUCKETS - 1), '700');
});

test('scores: only scores the game can produce, for days that have happened', () => {
  assert.ok(validSubmission(3, 295, 3));
  assert.ok(validSubmission(4, 0, 3)); // a clock one day ahead of the server
  for (const [day, score] of [[5, 100], [0, 100], [3, 703], [3, 705], [3, -5], [3, 1.5], ['3', 100], [3, '100']]) {
    assert.equal(validSubmission(day, score, 3), false, `${day} / ${score}`);
  }
});

test('scores: a distribution reads either store shape and ignores junk', () => {
  assert.deepEqual(distribution(null), { buckets: Array(BUCKETS).fill(0), total: 0 });
  const d = distribution({ 2: '3', 14: 1, 99: 5, x: 2, 4: -1 });
  assert.equal(d.buckets[2], 3);
  assert.equal(d.buckets[14], 1);
  assert.equal(d.total, 4);
  assert.deepEqual(distribution(['2', '3', '14', '1']), d);
});

test('scores: standing counts the players in lower buckets', () => {
  const d = distribution({ 0: 2, 3: 1, 6: 1 }); // four players, one of them at 300-349
  assert.deepEqual(standing(d, 300), { mine: 6, others: 3, below: 3, percent: 100 });
  assert.equal(standing(d, 150).percent, 67);
  assert.equal(standing(distribution({ 6: 1 }), 300).percent, null); // nobody else yet
});
