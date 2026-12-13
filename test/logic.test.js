import { test } from 'node:test';
import assert from 'node:assert/strict';
import PROMPTS from '../prompts.js';
import { judge, entries, dailyPrompts, randomPrompts, dayNumber, shareText, ROUNDS, TIER_ORDER } from '../logic.js';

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

// Real guesses players typed that bounced (Dec 2026 logs), and what they should have been.
const prompt = (start) => PROMPTS.find((p) => p.q.startsWith(start));
test('judge: word order, filler words, plurals and kind-of-thing words do not matter', () => {
  const orgs = prompt('Name a CMU student organization');
  assert.equal(judge(orgs, 'k circle').answer, 'Circle K');
  assert.equal(judge(orgs, 'cmu grappling club').answer, 'Grappling Club');
  assert.equal(judge(orgs, 'cmu witchcraft society').answer, 'Witchcraft@CMU');
  assert.equal(judge(orgs, 'wushu').answer, 'CMU Wushu Club');
  assert.equal(judge(orgs, 'star wars club').answer, 'CMU Star Wars');
  assert.equal(judge(orgs, 'cmu vegans').answer, 'CMU Vegan Society');
  assert.equal(judge(prompt('Name a street on'), 'beeler ave').answer, 'Beeler Street');
  assert.equal(judge(prompt('Name a CMU residence'), 'spirit hall').answer, 'Spirit House');
  assert.equal(judge(prompt('Name a former name'), 'industry hall').answer, 'Industries Hall');
  assert.equal(judge(prompt('Name a Booth'), 'best dog house').answer, 'Doghouse');
  assert.equal(judge(prompt('Name something CMU students complain'), 'bad weather').answer, 'Weather');
  assert.equal(judge(prompt('Name a place to study'), 'gates 6721').answer, 'Gates Hillman Center', 'a room number');
  assert.equal(judge(prompt('Name a CMU course ('), 'ethics and safety in chemical engineering').answer, '06-362 Ethics and Safety for Chemical Engineering');
});

test('judge: swapped letters, sound-alike spellings and long answers with several typos', () => {
  assert.equal(judge(prompt('Name a place to study'), 'dohrety').answer, 'Doherty Hall');
  assert.equal(judge(prompt('Name a sport CMU'), 'firsbee').answer, 'Ultimate Frisbee');
  assert.equal(judge(prompt('Name a Pittsburgh sports team'), 'penginus').answer, 'Pittsburgh Penguins');
  assert.equal(judge(prompt('Name a CMU major'), 'archeticure').answer, 'Architecture');
  assert.equal(judge(prompt('Name a CMU professor'), 'jayson lee').answer, 'Jason Li');
  assert.equal(judge(prompt('Name a famous Pittsburgher'), 'andy whorhal').answer, 'Andy Warhol');
  assert.equal(judge(prompt('Name a Pittsburgh skyscraper'), 'himark').answer, 'Fifth Avenue Place');
  assert.equal(judge(prompt('Name a CMU student organization'), 'student uses data for social good').answer, 'Students Using Data for Social-Good');
  assert.equal(judge(prompt('Name a Pittsburgh neighborhood'), 'morewood').tier, null, 'Morewood does not sound like Homewood');
  assert.equal(judge(prompt('Name a CMU major'), 'gender studies').tier, null, 'not German Studies');
});

test('judge: a part of an answer, or an answer inside a longer phrase, when nothing else fits', () => {
  assert.equal(judge(prompt('Name a CMU course ('), 'weapons of mass destruction').answer, '79-145 Genocide and Weapons of Mass Destruction');
  assert.equal(judge(prompt('Name a CMU course ('), 'doomscroll').answer, '88-310 Doomscroll: Understanding the Platforms That Understand Us', 'a title before its subtitle');
  assert.equal(judge(prompt('Name a CMU student organization'), 'tartan links').answer, 'Tartan Links Golf Club');
  assert.equal(judge(prompt('Name a Pittsburgh neighborhood'), 'highland').answer, 'Highland Park');
  assert.equal(judge(prompt('Name a musician'), 'noah ka').answer, 'Noah Kahan', 'the clock ran out mid-word');
  assert.equal(judge(prompt('Name a 15-122'), 'reversed linked list').answer, 'Linked lists');
  assert.equal(judge(prompt('Name a CMU tradition'), 'fsl midnight breakfast').answer, 'Almost Midnight Breakfast');
  assert.equal(judge(prompt('Name a Pittsburgh concert'), 'heinz chapel').tier, null, 'mostly not Heinz Hall');
  assert.equal(judge(prompt('Name a Buggy'), 'heat the wheel').tier, null, 'two Buggy terms');
  assert.equal(judge(prompt('Name a CMU course ('), 'ideate portal').tier, null, 'many IDeATe Portal courses');
  assert.equal(judge(prompt('Name a CMU course ('), 'intro t').tier, null);
  assert.equal(judge(prompt('Name a robot'), 'mars rover').tier, null);
});

test('judge: a word only one answer has names it, from what players typed', () => {
  assert.equal(judge(prompt('Name an outdoor space'), 'mudge').answer, 'Mudge pond');
  assert.equal(judge(prompt('Name a building on CMU'), 'simon hall').answer, 'Newell-Simon Hall');
  assert.equal(judge(prompt('Name something associated with Andrew Carnegie'), 'strike').answer, 'Homestead Strike');
  assert.equal(judge(prompt('Name a building on CMU'), 'mehrabian collaborative commons').answer, 'Mehrabian Collaborative Innovation Center');
  assert.equal(judge(prompt('Name a Pittsburgh sports team'), 'pittsburgh roller derby').answer, 'Steel City Roller Derby', '"pittsburgh" says nothing here');
  assert.equal(judge(prompt('Name a CMU alum who went into politics'), 'wilson').answer, 'Charles Erwin Wilson', 'a surname');
  assert.equal(judge(prompt('Name a CMU alum who founded'), 'yang').answer, 'Zhilin Yang', 'four letters are enough for a surname');
  assert.equal(judge(prompt('Name a Pittsburgh mayor'), 'corey').tier, null, 'a first name is not');
  assert.equal(judge(prompt('Name something in or next to Schenley'), 'frick park').tier, null, 'not the Frick Fine Arts Building');
  assert.equal(judge(prompt('Name a CMU cultural'), 'african american').tier, null, '"african" belongs to other answers');
  assert.equal(judge(prompt('Name a Buggy (Sweep'), 'builder').tier, null, 'a builder is not the Build Book');
  assert.equal(judge(prompt('Name a CMU debate'), 'cmu democrats').answer, 'College Democrats', 'not the start of Democratic');
});

test('judge: says when it corrected the answer, so the game can show it before painting', () => {
  assert.equal(judge(bridges, 'fort pitt bridge').fixed, undefined, 'typed as listed');
  assert.equal(judge(bridges, 'The Hot-Metal Bridge!').fixed, undefined, 'case and punctuation are not corrections');
  assert.deepEqual(judge(prompt('Name a place to study'), 'dohrety'), { tier: judge(prompt('Name a place to study'), 'Doherty Hall').tier, answer: 'Doherty Hall', points: judge(prompt('Name a place to study'), 'Doherty Hall').points, fixed: true });
  assert.equal(judge(prompt('Name a place to study'), 'Doherty Hall').fixed, undefined, 'the correction itself is exact');
});

test('judge: other endings and a silent e', () => {
  assert.equal(judge(prompt('Name something invented'), 'self drive').answer, 'Self-driving car');
  assert.ok(judge(prompt('Name a Buggy (Sweep'), 'baracad').tier, 'sounds like Barricade');
});

test('judge: a guess that fits several answers misses, and says so', () => {
  const steelers = prompt('Name a Pittsburgh Steelers');
  for (const name of ['james', 'ryan', 'john']) assert.deepEqual(judge(steelers, name), { tier: null, answer: name, points: 0, vague: true });
  assert.equal(judge(steelers, 'harison').answer, 'James Harrison');
  assert.equal(judge(prompt('Name a Pittsburgh mayor'), "o'connor").vague, true, 'Bob or Corey');
  assert.equal(judge(prompt('Name a Pittsburgh newspaper'), 'pitt').vague, true);
  assert.equal(judge(prompt('Name a former name'), 'industrial').tier, null, 'a word of three other answers, not a typo of Industries Hall');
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

test('share text', () => {
  const text = shareText('#3', [{ tier: 'scotty', points: 100 }, { tier: null, points: 0 }], 'https://x');
  assert.equal(text, 'Mellion #3 · climbed 100 ft of 700\n🟥⬛\nhttps://x');
});

test('quality gate: every prompt in the game has more than 15 answers', () => {
  const thin = PROMPTS.map((p) => [p.q, TIER_ORDER.reduce((n, t) => n + [].concat(p[t] ?? []).length, 0)]).filter(([, n]) => n < 16);
  assert.deepEqual(thin, []);
});
