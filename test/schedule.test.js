import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { ROUNDS, dailyPrompts } from '../logic.js';
import { cleanPicks, resolveDay, publicDay, dateOfDay } from '../schedule.js';

const Q = new Set(PROMPTS.map((p) => p.q));

test('schedule: picks keep only real, distinct questions, at most 7', () => {
  const qs = PROMPTS.slice(0, 9).map((p) => p.q);
  assert.deepEqual(cleanPicks([qs[0], 'not a question', qs[0], 5, qs[1]], Q), [qs[0], qs[1]]);
  assert.equal(cleanPicks(qs, Q).length, ROUNDS);
  assert.equal(cleanPicks([], Q), null);
  assert.equal(cleanPicks('nope', Q), null);
});

test('schedule: a day plays its picks in order, topped up from the automatic set', () => {
  const auto = dailyPrompts(PROMPTS, 10);
  const extra = PROMPTS.filter((p) => !auto.includes(p)).slice(0, 2);
  const day = resolveDay(PROMPTS, 10, [extra[1].q, 'removed from the bank', extra[0].q]);
  assert.equal(day.length, ROUNDS);
  assert.deepEqual(day.slice(0, 2), [extra[1], extra[0]]);
  assert.deepEqual(day.slice(2), auto.slice(0, 5));
  assert.equal(new Set(day).size, ROUNDS);
  assert.deepEqual(resolveDay(PROMPTS, 10, null), auto);
});

test('schedule: future days stay secret; dates line up with day numbers', () => {
  assert.ok(publicDay(5, 5) && publicDay(6, 5));
  assert.ok(!publicDay(7, 5) && !publicDay(0, 5) && !publicDay(1.5, 5));
  assert.equal(dateOfDay(1).getDate(), 1);
  assert.equal(dateOfDay(4).toDateString(), new Date(2026, 11, 4).toDateString());
});
