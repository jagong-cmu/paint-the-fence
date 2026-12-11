// Player reports about a prompt: a missing answer to add, an answer that is wrong or mis-tiered,
// or a problem with the question itself. Shared by the Vercel function (api/reports.js), the local
// server (scripts/serve.js) and the game's report form. Nothing identifies the player.

export const KINDS = {
  missing: 'Suggest a missing answer',
  wrong: 'An answer is wrong or in the wrong tier',
  question: "Something's wrong with the question",
};
export const MAX_ANSWER = 80;
export const MAX_NOTE = 500;

const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

// Returns the report to store, or null when it is not one the game could have sent.
// `questions` is the set of live prompt texts: reports about anything else are dropped.
export function cleanReport(body, questions) {
  if (!body || typeof body !== 'object') return null;
  const kind = Object.hasOwn(KINDS, body.kind) ? body.kind : null;
  const q = text(body.q, 300);
  const answer = text(body.answer, MAX_ANSWER);
  const note = text(body.note, MAX_NOTE);
  if (!kind || !questions.has(q)) return null;
  if (kind === 'missing' && !answer) return null; // a suggestion needs the answer being suggested
  if (!answer && !note) return null;
  const day = Number.isInteger(body.day) && body.day >= 1 && body.day < 100000 ? body.day : null;
  return { kind, q, answer, note, day, at: new Date().toISOString() };
}

// ---- The suggestion box: anything at all, not tied to a prompt ----
// Opened from the start screen, the end screen and the footer. Stored on their own list (api/reports.js?list=suggestions).
// The one address players can write to. Change it here: the footer, the end screen and the suggestion box all read it.
export const CONTACT_EMAIL = 'jjgong2025@gmail.com';

export const SUGGEST_KINDS = {
  feature: 'Feature idea',
  prompt: 'Question idea',
  bug: 'Bug',
  other: 'Other',
};
export const MAX_MESSAGE = 1000;
export const MAX_EXAMPLES = 200;
export const MAX_CONTACT = 120;
// At most this many suggestions an hour from one address; the rest are turned away (429) without being stored.
export const SUGGEST_PER_HOUR = 20;
export const rateKey = (who, now = Date.now()) => `mellion:suggest-rate:${who}:${Math.floor(now / 3600000)}`;
// The same hourly limit for the rest of what players send, so nobody can flood the reports list (pushing real
// reports off the end) or the play stats. Counted per address, and everyone on campus wifi may share one, so the
// limits are far above what a whole dorm would send: a game is about 30 events.
export const REPORTS_PER_HOUR = 60;
export const EVENTS_PER_HOUR = 3000;
export const limitKey = (what, who, now = Date.now()) => `mellion:rate:${what}:${who}:${Math.floor(now / 3600000)}`;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const validContact = (s) => s === '' || (s.length <= MAX_CONTACT && EMAIL.test(s));

// Like text(), but a message keeps its line breaks (at most one blank line in a row).
const message = (v, max) => (typeof v === 'string'
  ? v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max)
  : '');

// Returns the suggestion to store, or null when it is not one the game could have sent.
export function cleanSuggestion(body) {
  if (!body || typeof body !== 'object') return null;
  const kind = Object.hasOwn(SUGGEST_KINDS, body.kind) ? body.kind : null;
  const msg = message(body.message, MAX_MESSAGE);
  const examples = kind === 'prompt' ? text(body.examples, MAX_EXAMPLES) : '';
  const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
  if (!kind || msg.length < 3 || !validContact(contact)) return null;
  return { kind, message: msg, examples, contact, at: new Date().toISOString() };
}
