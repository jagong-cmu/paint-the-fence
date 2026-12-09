import test from 'node:test';
import assert from 'node:assert/strict';
import { aliasSpecs, scanDocs, decideMode, tokensWithStarts } from '../scripts/corpus-lib.js';
import { scrub, normalizeItem } from '../scripts/social-capture.js';

function countIn(texts, alias) {
  const docs = texts.map((text) => ({ text }));
  const index = new Map();
  const specs = aliasSpecs(alias);
  for (const s of specs) index.set(s.key, [...(index.get(s.key) || []), s]);
  const hits = new Set();
  scanDocs(docs, index, (s, d) => hits.add(d));
  return hits.size;
}

test('multi-word aliases match across case and punctuation', () => {
  assert.equal(countIn(['studying in gates-hillman center today', 'GATES HILLMAN is packed', 'gates closed'], 'Gates Hillman'), 2);
});

test('acronyms only match in capitals', () => {
  assert.equal(countIn(['meet at the CUC', 'the cuc is fine', 'cucumber'], 'CUC'), 1);
});

test('course numbers match with or without the dash', () => {
  assert.equal(countIn(['taking 15-112 now', 'is 15112 hard', '15 112?', '15-122 instead'], '15-112'), 3);
});

test('a leading "the" is dropped only when more than one word is left', () => {
  assert.equal(countIn(['Cathedral of Learning views', 'the cathedral of learning'], 'The Cathedral of Learning'), 2);
  assert.equal(countIn(['the Save was huge', 'save me'], 'The Save'), 1);
});

test('the longest name wins', () => {
  const docs = ['Carnegie Mellon is great', 'Mellon Bank closed'].map((text) => ({ text }));
  const index = new Map();
  for (const a of ['Carnegie Mellon', 'Mellon']) for (const s of aliasSpecs(a)) index.set(s.key, [...(index.get(s.key) || []), s]);
  const hits = [];
  scanDocs(docs, index, (s, d) => hits.push(`${s.orig}@${d}`));
  assert.deepEqual(hits, ['Carnegie Mellon@0', 'Mellon@1']);
});

test('bare small numbers and shouted words are not counted', () => {
  assert.deepEqual(aliasSpecs('15'), []);
  assert.deepEqual(aliasSpecs('IS'), []);
  assert.equal(aliasSpecs('122').length, 1);
});

test('sentence starts are detected', () => {
  const { toks, starts } = tokensWithStarts('Hunt is open. Go to Hunt now\nHunt again');
  assert.deepEqual(toks.map((t, i) => (t === 'Hunt' ? starts[i] : null)).filter((x) => x !== null), [true, false, true]);
});

test('single words mostly written lower case count only when capitalised', () => {
  const spec = aliasSpecs('Hunt')[0];
  assert.equal(decideMode(spec, 100, 10), 'cap');
  assert.equal(decideMode(spec, 100, 60), 'ci');
  assert.equal(decideMode(spec, 5, 0), 'ci'); // too few uses to judge
  assert.equal(decideMode(aliasSpecs('GHC')[0], 100, 0), 'cs');
  assert.equal(decideMode(aliasSpecs('Hunt Library')[0], 100, 0), 'ci');
});

test('captured social text loses handles, emails and phone numbers but keeps course numbers', () => {
  assert.equal(scrub('dm @jane.doe or mail me@cmu.edu, call 412-268-2000. 15-112 15-122'), 'dm @[handle] or mail [email], call [phone]. 15-112 15-122');
});

test('sidechat items keep no url and are de-duplicated by text', () => {
  const a = normalizeItem({ platform: 'sidechat', source: 'CMU hot', text: 'gates bathrooms', url: 'https://x' });
  const b = normalizeItem({ platform: 'sidechat', source: 'CMU new', text: 'gates bathrooms' });
  assert.equal(a.url, undefined);
  assert.equal(a.id, b.id);
  assert.throws(() => normalizeItem({ platform: 'myspace', text: 'hi there' }));
});
