import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../logic.js';
import { decodeEdits, retired, inPlay, edited, applyEdits, nextEdit, saveCommands, bulkEdits, BULK_MAX, BANK_KEY } from '../bank.js';

const base = () => ({ q: 'Q', freshman: ['Sleep|Naps', 'Weather'], upper: ['Rain'], scotty: 'Gem|Jewel' });
const step = (body, current = null, p = base()) => nextEdit(body, p, current, 10);

test('bank: removing a question takes it out of play from tomorrow; restoring brings it back', () => {
  const off = step({ q: 'Q', op: 'remove' });
  assert.deepEqual(off, { q: 'Q', edit: { off: 11 } });
  assert.deepEqual(retired({ Q: off.edit }), { Q: 11 });
  assert.ok(inPlay({ q: 'Q' }, { Q: 11 }, 10), 'still in today\'s climb');
  assert.ok(!inPlay({ q: 'Q' }, { Q: 11 }, 11));
  assert.deepEqual(step({ q: 'Q', op: 'restore' }, off.edit), { q: 'Q', edit: null }, 'nothing left: back to prompts.js');
  assert.deepEqual(saveCommands({ q: 'Q', edit: null }), [['HDEL', BANK_KEY, 'Q']]);
});

test('bank: answers can be respelled, moved, removed and reset, and still count as edited', () => {
  let e = step({ q: 'Q', op: 'answer', name: 'Sleep', text: 'Sleep | Naps |Sleeping ' }).edit;
  assert.deepEqual(e, { text: { Sleep: 'Sleep|Naps|Sleeping' } });
  e = step({ q: 'Q', op: 'answer', name: 'Weather', tier: 'grad' }, e).edit;
  e = step({ q: 'Q', op: 'answer', name: 'Rain', drop: true }, e).edit;
  const p = base();
  applyEdits([p], { Q: e });
  assert.deepEqual(p, { q: 'Q', freshman: ['Sleep|Naps|Sleeping'], grad: ['Weather'], scotty: 'Gem|Jewel' });
  assert.equal(judge(p, 'sleeping').answer, 'Sleep', 'the new spelling counts');
  assert.equal(judge(p, 'rain').tier, null, 'a removed answer misses');
  assert.equal(judge(p, 'weather').tier, 'grad');
  e = step({ q: 'Q', op: 'answer', name: 'Rain', reset: true }, e).edit;
  e = step({ q: 'Q', op: 'answer', name: 'Weather', tier: 'freshman' }, e).edit;
  assert.deepEqual(e, { text: { Sleep: 'Sleep|Naps|Sleeping' } }, 'moving back to its own rarity is no edit');
});

test('bank: one gem: a new gem replaces the old one, which drops to Deep; the gem cannot be left without one', () => {
  const e = step({ q: 'Q', op: 'answer', name: 'Rain', tier: 'scotty' }).edit;
  assert.deepEqual(edited(base(), e), { q: 'Q', freshman: ['Sleep|Naps', 'Weather'], tenured: ['Gem|Jewel'], scotty: 'Rain' });
  const again = step({ q: 'Q', op: 'answer', name: 'Weather', tier: 'scotty' }, e).edit;
  assert.deepEqual(again, { tier: { Weather: 'scotty' } }, 'Rain goes back where it was');
  assert.match(step({ q: 'Q', op: 'answer', name: 'Gem', drop: true }).error, /gem/);
  assert.match(step({ q: 'Q', op: 'answer', name: 'Gem', tier: 'upper' }).error, /gem/);
});

test('bank: bad requests are refused', () => {
  assert.match(step({ q: 'Q', op: 'answer', name: 'Nope', drop: true }).error, /no such answer/);
  assert.match(step({ q: 'Q', op: 'answer', name: 'Rain', tier: 'legend' }).error, /rarity/);
  assert.match(step({ q: 'Q', op: 'answer', name: 'Rain', text: ' | ' }).error, /text/);
  assert.match(step({ q: 'Q', op: 'answer', name: 'Rain', text: 'Rain|Naps' }).error, /already a spelling of "Sleep"/);
  assert.match(step({ q: 'Q', op: 'explode' }).error, /bad request/);
  assert.match(nextEdit({ q: 'X', op: 'remove' }, undefined, null, 10).error, /no such question/);
});

test('bank: stored edits are read back, skipping anything unreadable', () => {
  assert.deepEqual(decodeEdits(['Q', '{"off":3}', 'R', 'not json', 'S', 'null']), { Q: { off: 3 } });
  assert.deepEqual(decodeEdits({ Q: '{"drop":["Rain"]}' }), { Q: { drop: ['Rain'] } });
});

test('bank: many questions removed or put back at once; ones already that way are left alone', () => {
  const byQ = new Map(['A', 'B', 'C'].map((q) => [q, { ...base(), q }]));
  const current = { B: { off: 5 }, C: { off: 9, drop: ['Rain'] } }; // B and C are already out (since days 5 and 9)
  const gone = bulkEdits({ qs: ['A', 'B', 'A'], op: 'remove' }, byQ, current, 10);
  assert.deepEqual(gone, { changes: [{ q: 'A', edit: { off: 11 } }] }, 'B keeps its day: removing it again would put it back in play until tomorrow');
  const back = bulkEdits({ qs: ['A', 'B', 'C'], op: 'restore' }, byQ, current, 10);
  assert.deepEqual(back, { changes: [{ q: 'B', edit: null }, { q: 'C', edit: { drop: ['Rain'] } }] }, 'C keeps its answer edits');
  assert.match(bulkEdits({ qs: ['A', 'nope'], op: 'remove' }, byQ, {}, 10).error, /no such question/);
  for (const bad of [{ qs: ['A'], op: 'answer' }, { qs: [], op: 'remove' }, { qs: 'A', op: 'remove' }, { qs: Array(BULK_MAX + 1).fill('A'), op: 'remove' }, null]) {
    assert.ok(bulkEdits(bad, byQ, {}, 10).error, JSON.stringify(bad)?.slice(0, 40));
  }
});
