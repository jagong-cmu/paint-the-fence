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
