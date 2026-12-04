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
