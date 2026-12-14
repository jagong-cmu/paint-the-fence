import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { ROUNDS, NO_REPEAT_DAYS, WEIGHTED_FROM, answerCount, answerWeight, dailyPrompts, dailySchedule } from '../logic.js';
import { cleanPicks, daySet, publicDay, dateOfDay } from '../schedule.js';

const Q = new Set(PROMPTS.map((p) => p.q));

test('schedule: picks keep only real, distinct questions, at most 7', () => {
  const qs = PROMPTS.slice(0, 9).map((p) => p.q);
  assert.deepEqual(cleanPicks([qs[0], 'not a question', qs[0], 5, qs[1]], Q), [qs[0], qs[1]]);
  assert.equal(cleanPicks(qs, Q).length, ROUNDS);
  assert.equal(cleanPicks([], Q), null);
  assert.equal(cleanPicks('nope', Q), null);
});

test('schedule: a day plays its picks in order, topped up with one Pittsburgh prompt and CMU', () => {
  const auto = dailyPrompts(PROMPTS, 10);
  const extra = PROMPTS.filter((p) => !auto.includes(p) && !p.pgh).slice(0, 2);
  const day = dailyPrompts(PROMPTS, 10, { 10: [extra[1].q, 'removed from the bank', extra[0].q] });
  assert.equal(day.length, ROUNDS);
  assert.deepEqual(day.slice(0, 2), [extra[1], extra[0]]);
  assert.equal(new Set(day).size, ROUNDS);
  assert.equal(day.filter((p) => p.pgh).length, 1);
  assert.deepEqual(dailyPrompts(PROMPTS, 10, {}), auto);
  assert.deepEqual(daySet(PROMPTS, 10, {}), auto.map((p) => p.q));
});

// The longest gap any prompt goes without a replay, and the shortest gap between two plays of one prompt.
function gaps(days, filter = () => true) {
  const last = new Map();
  let min = Infinity;
  days.forEach((set, i) => set.filter(filter).forEach((p) => { if (last.has(p)) min = Math.min(min, i - last.get(p)); last.set(p, i); }));
  return min;
}
const bank = (cmu, pgh) => [
  ...Array.from({ length: cmu }, (_, i) => ({ q: `cmu ${i}` })),
  ...Array.from({ length: pgh }, (_, i) => ({ q: `pgh ${i}`, pgh: true })),
];

test(`schedule: nothing repeats within ${NO_REPEAT_DAYS} days when the bank is big enough`, () => {
  const big = bank(6 * (NO_REPEAT_DAYS + 1), NO_REPEAT_DAYS + 1);
  assert.ok(gaps(dailySchedule(big, 300)) > NO_REPEAT_DAYS);
});

test('schedule: hand-picked days count, so the automatic days around them avoid their prompts', () => {
  const big = bank(6 * (NO_REPEAT_DAYS + 1) + 10, NO_REPEAT_DAYS + 5);
  const picked = { 20: ['cmu 3', 'cmu 50', 'pgh 2'], 21: ['cmu 3'], 40: big.slice(0, ROUNDS).map((p) => p.q) };
  const days = dailySchedule(big, 120, picked);
  // Only the picks themselves may break the rule (day 21 picks what day 20 picked).
  for (let d = 1; d <= days.length; d++) for (const p of days[d - 1]) {
    if (picked[d]?.includes(p.q)) continue;
    for (let back = Math.max(1, d - NO_REPEAT_DAYS); back < d; back++) assert.ok(!days[back - 1].includes(p), `day ${d}: ${p.q} also on day ${back}`);
  }
  assert.ok(days.every((s) => s.length === ROUNDS && new Set(s).size === ROUNDS));
  assert.deepEqual(days[39].map((p) => p.q), picked[40]);
});

test('schedule: before the weighting starts, the days walk one even rotation', () => {
  // A bank small enough to come round within those days; the real one (92 CMU prompts) does not.
  const small = bank(40, 10);
  assert.equal(gaps(dailySchedule(small, WEIGHTED_FROM - 1), (p) => !p.pgh), Math.floor(40 / (ROUNDS - 1)));
});

test('schedule: prompts with more answers come back sooner; none waits past the no-repeat window while others repeat', () => {
  const days = dailySchedule(PROMPTS, 400);
  const last = new Map();
  const byWeight = new Map();
  days.forEach((set, i) => set.forEach((p) => {
    if (last.has(p) && i > 60 && !p.pgh) byWeight.set(answerWeight(p), [...(byWeight.get(answerWeight(p)) ?? []), i - last.get(p)]);
    last.set(p, i);
  }));
  const avg = (w) => byWeight.get(w).reduce((a, b) => a + b) / byWeight.get(w).length;
  const weights = [...byWeight.keys()].sort();
  for (let i = 1; i < weights.length; i++) assert.ok(avg(weights[i]) <= avg(weights[i - 1]), `weight ${weights[i]} waits longer than ${weights[i - 1]}`);
  // A prompt comes back within the no-repeat window only when every other one has been played within it too.
  // (With more prompts than the window has slots, some wait longer: that is the bank's size, not a skip.)
  const cmu = PROMPTS.filter((p) => !p.pgh);
  const lastDay = new Map();
  const recent = (p, day) => lastDay.has(p) && day - lastDay.get(p) <= NO_REPEAT_DAYS;
  days.forEach((set, i) => {
    const day = i + 1;
    if (day >= WEIGHTED_FROM && set.some((p) => !p.pgh && recent(p, day))) {
      const skipped = cmu.filter((p) => !set.includes(p) && !recent(p, day));
      assert.deepEqual(skipped.map((p) => p.q), [], `day ${day} repeats a prompt while others wait`);
    }
    set.forEach((p) => lastDay.set(p, day));
  });
  assert.ok(days.every((s) => s.length === ROUNDS && new Set(s).size === ROUNDS && s.filter((p) => p.pgh).length === 1));
});

test('schedule: a question taken out of the bank leaves play from its day on; the days before stay as they were', () => {
  const before = dailySchedule(PROMPTS, 40);
  const gone = before[19][0].q; // played on day 20
  const after = dailySchedule(PROMPTS, 40, { 30: [gone] }, { [gone]: 21 });
  assert.deepEqual(after.slice(0, 20).map((s) => s.map((p) => p.q)), before.slice(0, 20).map((s) => s.map((p) => p.q)));
  assert.ok(after.slice(20).every((s) => s.length === ROUNDS && s.every((p) => p.q !== gone)), 'not even when picked for a later day');
});

test('schedule: answer weights step up with the answer count', () => {
  const withN = (n) => ({ q: 'x', freshman: Array.from({ length: n }, (_, i) => `a${i}`) });
  assert.equal(answerCount({ q: 'x', freshman: ['a', 'b'], scotty: 'c' }), 3);
  assert.deepEqual([18, 30, 56, 100, 2000].map((n) => answerWeight(withN(n))), [0.6, 0.8, 1, 1.3, 1.6]);
});

test('schedule: future days stay secret; dates line up with day numbers', () => {
  assert.ok(publicDay(5, 5) && publicDay(6, 5));
  assert.ok(!publicDay(7, 5) && !publicDay(0, 5) && !publicDay(1.5, 5));
  assert.equal(dateOfDay(1).getDate(), 1);
  assert.equal(dateOfDay(4).toDateString(), new Date(2026, 11, 4).toDateString());
});
