import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanReport, MAX_NOTE } from '../reports.js';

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
