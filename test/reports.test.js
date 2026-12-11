import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanReport, MAX_NOTE, cleanSuggestion, validContact, rateKey, SUGGEST_KINDS, MAX_MESSAGE, MAX_EXAMPLES, CONTACT_EMAIL } from '../reports.js';
import { isSuggestions, sender } from '../api/reports.js';

const QS = new Set(['Name a CMU dorm']);

test('reports: a suggestion, a wrong answer and a question problem are kept, tidied', () => {
  const r = cleanReport({ kind: 'missing', q: 'Name a CMU dorm', answer: '  Fairfax   Apartments ', note: '', day: 4 }, QS);
  assert.equal(r.answer, 'Fairfax Apartments');
  assert.equal(r.day, 4);
  assert.ok(cleanReport({ kind: 'wrong', q: 'Name a CMU dorm', answer: 'Mudge', note: 'should be Piping' }, QS));
  assert.ok(cleanReport({ kind: 'question', q: 'Name a CMU dorm', note: 'Too vague' }, QS));
  assert.equal(cleanReport({ kind: 'question', q: 'Name a CMU dorm', note: 'x'.repeat(2000) }, QS).note.length, MAX_NOTE);
});

test('reports: anything the game could not have sent is dropped', () => {
  assert.equal(cleanReport(null, QS), null);
  assert.equal(cleanReport({ kind: 'spam', q: 'Name a CMU dorm', answer: 'x' }, QS), null, 'unknown kind');
  assert.equal(cleanReport({ kind: 'missing', q: 'Not a real prompt', answer: 'x' }, QS), null, 'unknown prompt');
  assert.equal(cleanReport({ kind: 'missing', q: 'Name a CMU dorm', answer: '  ', note: 'hi' }, QS), null, 'a suggestion needs an answer');
  assert.equal(cleanReport({ kind: 'question', q: 'Name a CMU dorm' }, QS), null, 'empty');
  assert.equal(cleanReport({ kind: 'question', q: 'Name a CMU dorm', note: 'x', day: 'tomorrow' }, QS).day, null);
});

test('suggestions: every kind is kept, tidied, with an optional reply address', () => {
  assert.deepEqual(Object.keys(SUGGEST_KINDS), ['feature', 'prompt', 'bug', 'other']);
  for (const kind of Object.keys(SUGGEST_KINDS)) assert.equal(cleanSuggestion({ kind, message: 'A good idea' }).kind, kind);
  const s = cleanSuggestion({ kind: 'feature', message: '  Add   a\r\n\n\n\n dark   mode  ', contact: ' me@andrew.cmu.edu ' });
  assert.equal(s.message, 'Add a\n\ndark mode', 'spaces collapse, line breaks stay (one blank line at most)');
  assert.equal(s.contact, 'me@andrew.cmu.edu');
  assert.equal(s.examples, '');
  assert.ok(!Number.isNaN(Date.parse(s.at)));
  assert.equal(cleanSuggestion({ kind: 'bug', message: 'x'.repeat(5000) }).message.length, MAX_MESSAGE);
  assert.equal(cleanSuggestion({ kind: 'other', message: 'hello' }).contact, '', 'anonymous is fine');
});

test('suggestions: example answers only go with a question idea', () => {
  const q = cleanSuggestion({ kind: 'prompt', message: 'Name a building on the Cut', examples: ' Hunt,   Doherty ' });
  assert.equal(q.examples, 'Hunt, Doherty');
  assert.equal(cleanSuggestion({ kind: 'prompt', message: 'Name a bus', examples: 'y'.repeat(900) }).examples.length, MAX_EXAMPLES);
  assert.equal(cleanSuggestion({ kind: 'feature', message: 'Dark mode', examples: 'Hunt' }).examples, '');
});

test('suggestions: anything the game could not have sent is dropped', () => {
  assert.equal(cleanSuggestion(null), null);
  assert.equal(cleanSuggestion('feature'), null);
  assert.equal(cleanSuggestion({ kind: 'missing', message: 'A report kind is not a suggestion kind' }), null);
  assert.equal(cleanSuggestion({ kind: 'toString', message: 'inherited keys are not kinds' }), null);
  assert.equal(cleanSuggestion({ kind: 'feature', message: '  ' }), null, 'empty');
  assert.equal(cleanSuggestion({ kind: 'feature', message: 'ok' }), null, 'too short to mean anything');
  assert.equal(cleanSuggestion({ kind: 'feature', message: 42 }), null);
  assert.equal(cleanSuggestion({ kind: 'feature', message: 'Dark mode', contact: 'not an email' }), null, 'a bad address');
  assert.equal(cleanSuggestion({ kind: 'feature', message: 'Dark mode', contact: `${'a'.repeat(120)}@x.io` }), null, 'too long an address');
});

test('suggestions: reply addresses, the hourly limit key, and which list a request is about', () => {
  assert.ok(validContact(''));
  assert.ok(validContact('scotty@cmu.edu'));
  assert.ok(!validContact('scotty@cmu'));
  assert.ok(!validContact('scotty cmu.edu'));
  assert.ok(validContact(CONTACT_EMAIL), 'the contact address itself is an address');
  const hour = Date.UTC(2026, 11, 3, 12);
  assert.equal(rateKey('abc', hour), rateKey('abc', hour + 59 * 60 * 1000), 'one window per hour');
  assert.notEqual(rateKey('abc', hour), rateKey('abc', hour + 60 * 60 * 1000));
  assert.notEqual(rateKey('abc', hour), rateKey('abd', hour));
  assert.ok(isSuggestions({ query: { list: 'suggestions' } }));
  assert.ok(isSuggestions({ url: '/api/reports?list=suggestions' }));
  assert.ok(!isSuggestions({ url: '/api/reports' }));
  const a = sender({ headers: { 'x-forwarded-for': '1.2.3.4, 10.0.0.1' } });
  assert.equal(a, sender({ headers: { 'x-forwarded-for': '1.2.3.4' } }), 'the first address is the sender');
  assert.notEqual(a, sender({ headers: { 'x-forwarded-for': '5.6.7.8' } }));
  assert.ok(!a.includes('1.2.3.4'), 'the address itself is never kept');
});
