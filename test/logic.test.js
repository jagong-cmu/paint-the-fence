import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { judge, entries, dailyPrompts, dayNumber, band, shareText, ROUNDS, TIER_ORDER } from '../logic.js';

const bridges = PROMPTS.find((p) => p.q === 'Name a Pittsburgh bridge');
const courses = PROMPTS.find((p) => p.q.startsWith('Name a CMU course'));

test('judge: exact, alias, case/punctuation, leading "the"', () => {
  assert.deepEqual(judge(bridges, 'fort pitt bridge'), { tier: 'freshman', answer: 'Fort Pitt Bridge', points: 10 });
  assert.equal(judge(bridges, 'Sixth Street Bridge').answer, 'Roberto Clemente Bridge');
  assert.equal(judge(bridges, 'The Hot-Metal Bridge!').tier, 'tryhard');
  assert.equal(judge(bridges, 'panther hollow bridge').points, 100);
});

test('judge: typo tolerance, but not on numbers or tiny words', () => {
  assert.equal(judge(bridges, 'Panther Holow Bridge').tier, 'scotty');
  assert.equal(judge(courses, '15-112').tier, 'freshman');
  assert.equal(judge(courses, '15 112').tier, 'freshman');
  assert.equal(judge(courses, '15-113').tier, null);
  assert.equal(judge(bridges, 'zzz').tier, null);
});

test('judge: blank and unknown answers miss', () => {
  assert.deepEqual(judge(bridges, '   '), { tier: null, answer: '', points: 0 });
  assert.deepEqual(judge(bridges, 'Golden Gate'), { tier: null, answer: 'Golden Gate', points: 0 });
});

test('prompt bank is well-formed', () => {
  assert.ok(PROMPTS.length >= ROUNDS);
  for (const p of PROMPTS) {
    assert.ok(p.q && typeof p.scotty === 'string' && p.freshman?.length, `incomplete: ${p.q}`);
    for (const k of Object.keys(p)) assert.ok(k === 'q' || TIER_ORDER.includes(k), `bad key ${k} in ${p.q}`);
    const seen = new Map();
    for (const e of entries(p)) {
      assert.ok(e.key, `empty answer in ${p.q}`);
      const prev = seen.get(e.key);
      assert.ok(!prev || prev === e.answer, `"${e.key}" maps to both "${prev}" and "${e.answer}" in ${p.q}`);
      seen.set(e.key, e.answer);
    }
  }
});

test('daily prompts: 7 distinct, deterministic, change by day', () => {
  const d5 = dailyPrompts(PROMPTS, 5);
  assert.equal(new Set(d5).size, ROUNDS);
  assert.deepEqual(d5, dailyPrompts(PROMPTS, 5));
  assert.notDeepEqual(d5, dailyPrompts(PROMPTS, 6));
});

test('dayNumber counts local days from 2026-12-01', () => {
  assert.equal(dayNumber(new Date(2026, 11, 1, 23, 59)), 1);
  assert.equal(dayNumber(new Date(2026, 11, 3, 0, 1)), 3);
  assert.equal(dayNumber(new Date(2020, 0, 1)), 1);
});

test('score bands and share text', () => {
  assert.equal(band(0).tier, 'freshman');
  assert.equal(band(151).tier, 'upper');
  assert.equal(band(700).tier, 'scotty');
  const text = shareText('#3', [{ tier: 'scotty', points: 100 }, { tier: null, points: 0 }], 'https://x');
  assert.equal(text, 'Paint the Fence #3 · 100/700 coats\n🟥⬛\nhttps://x');
});
