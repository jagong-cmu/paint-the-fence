import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { judge, entries, dailyPrompts, randomPrompts, dayNumber, band, shareText, ROUNDS, TIER_ORDER } from '../logic.js';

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
  assert.equal(judge(courses, '15-119').tier, null, 'one digit off a real course is still a miss');
  assert.equal(judge(bridges, 'zzz').tier, null);
  const alums = PROMPTS.find((p) => p.q === 'Name a famous CMU alum or professor');
  assert.equal(judge(alums, 'romer').tier, null, 'one edit from Romero and Bomer: ambiguous, so a miss');
  const langs = PROMPTS.find((p) => p.q.startsWith('Name a programming language'));
  assert.equal(judge(langs, 'c++').answer, 'C++');
  assert.equal(judge(langs, 'C').answer, 'C');
});

test('judge: an unfinished answer counts once ~80% of it is typed', () => {
  const p = { q: 't', freshman: ['Skateboarding', 'Environmental Engineering', 'Environmental Engineering Lab'], scotty: 'Smithfield Street Bridge' };
  assert.equal(judge(p, 'skateboardin').answer, 'Skateboarding');
  assert.equal(judge(p, 'skateboard').answer, 'Skateboarding', '10 of 13 letters, missing "-ing"');
  assert.equal(judge(p, 'skatebord').tier, null, '9 of 13 letters plus a typo: not enough');
  assert.equal(judge(p, 'skate').tier, null, 'under 80%');
  assert.equal(judge(p, 'Smithfield Street Bri').answer, 'Smithfield Street Bridge');
  assert.equal(judge(p, 'Smithfeld Street Bri').answer, 'Smithfield Street Bridge', 'a typo and a missing ending');
  assert.equal(judge({ q: 't', freshman: ['Carnegie Mellon University Math Club'], scotty: 'x' }, 'Carnegie Mellon University').tier, null, 'a whole missing word is not a typo');
  assert.equal(judge(p, 'Environmental Engineerin').answer, 'Environmental Engineering', 'a finished answer beats one it starts');
  assert.equal(judge(p, 'Environmental Engineering La').answer, 'Environmental Engineering Lab');
});

test('judge: blank and unknown answers miss', () => {
  assert.deepEqual(judge(bridges, '   '), { tier: null, answer: '', points: 0 });
  assert.deepEqual(judge(bridges, 'Golden Gate'), { tier: null, answer: 'Golden Gate', points: 0 });
});

test('prompt bank is well-formed', () => {
  assert.ok(PROMPTS.length >= ROUNDS);
  for (const p of PROMPTS) {
    assert.ok(p.q && typeof p.scotty === 'string' && p.freshman?.length, `incomplete: ${p.q}`);
    for (const k of Object.keys(p)) assert.ok(k === 'q' || k === 'pgh' || TIER_ORDER.includes(k), `bad key ${k} in ${p.q}`);
    const seen = new Map();
    for (const e of entries(p)) {
      assert.ok(e.key, `empty answer in ${p.q}`);
      const prev = seen.get(e.key);
      assert.ok(!prev || prev === e.answer, `"${e.key}" maps to both "${prev}" and "${e.answer}" in ${p.q}`);
      seen.set(e.key, e.answer);
    }
  }
});

test('a one-letter typo never lands on a different answer', () => {
  const problems = [];
  for (const p of PROMPTS) {
    const all = entries(p);
    const keys = new Set(all.map((e) => e.key));
    for (const e of all) {
      if (e.key.length < 6 || /\d/.test(e.key)) continue;
      for (const typo of [e.key.slice(0, -1), e.key.slice(0, 2) + e.key.slice(3)]) {
        const got = judge(p, typo);
        if (got.tier && got.answer !== e.answer && !keys.has(typo)) problems.push(`${p.q}: "${typo}" (typo of ${e.answer}) → ${got.answer}`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('daily schedule: every day for a year has 7 distinct prompts', () => {
  for (let d = 1; d <= 365; d++) assert.equal(new Set(dailyPrompts(PROMPTS, d)).size, ROUNDS, `day ${d}`);
});

test('sets are mostly CMU: exactly one Pittsburgh prompt per daily and random set', () => {
  for (let d = 1; d <= 365; d++) assert.equal(dailyPrompts(PROMPTS, d).filter((p) => p.pgh).length, 1, `day ${d}`);
  for (let i = 0; i < 50; i++) {
    const set = randomPrompts(PROMPTS);
    assert.equal(new Set(set).size, ROUNDS);
    assert.equal(set.filter((p) => p.pgh).length, 1);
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
  assert.equal(band(69).tier, 'freshman');
  assert.equal(band(105).tier, 'tryhard');
  assert.equal(band(419).tier, 'upper');
  assert.equal(band(420).tier, 'grad');
  assert.equal(band(699).tier, 'tenured');
  assert.equal(band(700).tier, 'scotty');
  const text = shareText('#3', [{ tier: 'scotty', points: 100 }, { tier: null, points: 0 }], 'https://x');
  assert.equal(text, 'Mellion #3 · 100/700 coats\n🟥⬛\nhttps://x');
});

test('quality gate: every prompt in the game has more than 15 answers', () => {
  const thin = PROMPTS.map((p) => [p.q, TIER_ORDER.reduce((n, t) => n + [].concat(p[t] ?? []).length, 0)]).filter(([, n]) => n < 16);
  assert.deepEqual(thin, []);
});
