import test from 'node:test';
import assert from 'node:assert/strict';
import { aliasSpecs, scanDocs, decideMode, tokensWithStarts, contextLinks, headWord } from '../scripts/corpus-lib.js';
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

test('a new term is linked to the prompt whose answers sit next to it, its accounts and its head word', () => {
  // Prompt 0: dining (answers Underground, Schatz); prompt 1: buildings (answers Wean Hall, Doherty Hall).
  // The term "Greggo" is used in docs 0-2 next to dining answers, and doc 2 is on a dining account.
  const promptPos = [
    new Map([[0, [{ pos: 3, answer: 'Underground' }]], [1, [{ pos: 40, answer: 'Schatz' }]], [2, [{ pos: 1, answer: 'Underground' }]]]),
    new Map([[1, [{ pos: 200, answer: 'Wean Hall' }]], [5, [{ pos: 0, answer: 'Wean Hall' }]]]),
  ];
  const args = {
    termPos: [[0, 5], [1, 44], [2, 2]], promptPos, nDocs: 10000, promptDocs: [3, 2],
    accountOf: (d) => (d === 2 ? 'instagram:@dining' : null), affinity: new Map([['instagram:@dining', new Map([[0, 50]])]]),
    heads: [new Map(), new Map([['hall', 2]])], termHead: headWord('Greggo'), answerDocs: new Map([['Underground', 2], ['Schatz', 1], ['Wean Hall', 2]]),
  };
  const links = contextLinks(args);
  assert.equal(links[0].pi, 0);
  assert.deepEqual(links[0].near, ['Underground', 'Schatz']);
  assert.deepEqual(links[0].accounts, ['instagram:@dining']);
  assert.ok(!links.some((l) => l.pi === 1 && l.nearDocs)); // Wean Hall is 156 words away in doc 1

  // A term ending in "Hall" is a candidate building even with no answer nearby.
  const hall = contextLinks({ ...args, termPos: [[7, 0], [8, 0]], termHead: headWord('Scaife Hall') });
  assert.equal(hall[0].pi, 1);
  assert.equal(hall[0].head, 'hall');

  // An answer in a large share of the corpus ("CMU") does not link a term to its prompt.
  const common = contextLinks({ ...args, answerDocs: new Map([['Underground', 5000], ['Schatz', 5000]]), accountOf: () => null });
  assert.ok(!common.some((l) => l.pi === 0 && l.nearDocs));
});

test('head words', () => {
  assert.equal(headWord('Scaife Hall'), 'hall');
  assert.equal(headWord('15-445'), '#course');
  assert.equal(headWord('Greggo'), null);
});
