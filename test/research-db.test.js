import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, prevalenceScore, computedTiers } from '../scripts/research-db.js';

test('research db files match the schema', () => {
  assert.deepEqual(validate(), []);
});

test('prevalence score favours student sources and first-month exposure', () => {
  assert.ok(prevalenceScore({ reddit: 4 }) > prevalenceScore({ archive: 4 }));
  assert.equal(prevalenceScore({ firstMonth: true }), 2);
  const tiers = computedTiers({
    answers: [{ prevalence: { reddit: 30, firstMonth: true } }, ...Array.from({ length: 9 }, () => ({ prevalence: { archive: 1 } }))],
  });
  assert.equal(tiers[0], 'freshman');
  assert.equal(tiers[9], 'tenured');
});

test('unverified answers ship one tier rarer unless a reviewer set the tier; rejected ones never ship', async () => {
  const { shippable, shipTier } = await import('../scripts/research-db.js');
  const a = (verification, suggestedTier, extra = {}) => ({ verification, suggestedTier, humanTier: null, humanStatus: null, ...extra });
  assert.equal(shipTier(a('verified', 'upper')), 'upper');
  assert.equal(shipTier(a('single-source', 'upper')), 'grad');
  assert.equal(shipTier(a('unverified', 'freshman')), 'upper');
  assert.equal(shipTier(a('unverified', 'tenured')), 'tenured');
  assert.equal(shipTier(a('unverified', 'scotty')), 'scotty');
  assert.equal(shipTier(a('unverified', 'upper', { humanTier: 'freshman' })), 'freshman');
  assert.equal(shippable(a('unverified', 'grad')), true);
  assert.equal(shippable(a('verified', 'grad', { humanStatus: 'reject' })), false);
});
