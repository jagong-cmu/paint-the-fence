// Answers added without a code change. When LEARN_AT different players type the same answer to a prompt
// and it bounces (not on the list), it is put up for the admin's approval: it counts in the game only once the
// admin adds it. (Player ids are made up by the browser, so a count of them alone can't be trusted to change
// the game: one person could fake any number.) The admin page can also add any missed answer with a rarity of its
// choosing, and remove one; a removed or dismissed answer is blocked from coming back (until the admin adds it).
// Shared by api/event.js + api/learned.js (Redis commands), the local server, the game and the admin page.
import { norm, entries, forgetEntries, TIER_ORDER } from './logic.js';

export const LEARN_AT = 2; // different players: enough to put an answer up for the admin's approval
export const LEARNED_KEY = 'mellion:learned'; // hash: "<q>\u0001<normalized>" -> answer as first typed, or {"a","tier"} JSON from the admin
export const BLOCKED_KEY = 'mellion:learned:blocked'; // set of the same fields
export const CANDIDATES_KEY = 'mellion:learned:candidates'; // hash: the same fields -> answer as first typed, waiting for the admin
const SEP = '\u0001';
const KEEP = 90 * 86400; // a candidate's player list is forgotten 90 days after the last new player
export const field = (q, text) => `${q}${SEP}${norm(text)}`;
const votersKey = (q, text) => `mellion:learn:${field(q, text)}`;

// Worth counting: a bounce with a real answer in it (not blank, not one character).
export const learnable = (ev) => ev?.type === 'answer' && ev.result === 'bounce' && norm(ev.text ?? '').length >= 2;

// Pipelined with the event's own commands. The second result is how many different players typed it.
export const learnCommands = (ev) => (learnable(ev) ? [['SADD', votersKey(ev.q, ev.text), ev.pid], ['SCARD', votersKey(ev.q, ev.text)], ['EXPIRE', votersKey(ev.q, ev.text), KEEP]] : []);

// Once the count is reached: a second round trip that puts it up for approval unless the admin removed it before.
export const promoteCheck = (ev) => [['SISMEMBER', BLOCKED_KEY, field(ev.q, ev.text)]];
export const promoteCommands = (ev) => [['HSETNX', CANDIDATES_KEY, field(ev.q, ev.text), ev.text.trim()]];

// The rarities the admin can give an added answer. The gem stays one per prompt, so not One in a Mellion.
export const ADDABLE = TIER_ORDER.filter((t) => t !== 'scotty');
function decode(v) {
  const s = String(v);
  if (s.startsWith('{')) {
    try {
      const o = JSON.parse(s);
      if (typeof o.a === 'string') return { a: o.a, tier: ADDABLE.includes(o.tier) ? o.tier : 'freshman' };
    } catch { /* plain text after all */ }
  }
  return { a: s, tier: 'freshman' };
}

// HGETALL result -> [{ q, a, tier, key }] (a = the answer as typed, key = the field, used to remove it).
export function learnedList(hgetall) {
  const flat = Array.isArray(hgetall) ? hgetall : Object.entries(hgetall ?? {}).flat();
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push({ q: String(flat[i]).split(SEP)[0], ...decode(flat[i + 1]), key: String(flat[i]) });
  return out;
}
// Removing an added answer, or dismissing one waiting for approval: gone, and blocked from coming back.
export const removeCommands = (key) => [['HDEL', LEARNED_KEY, key], ['HDEL', CANDIDATES_KEY, key], ['SADD', BLOCKED_KEY, key]];

// The admin adds an answer: { q, a, tier } from the request, checked against the live questions. `from` is the
// field of the answer waiting for approval it came from, when the admin fixed its spelling before adding it.
export function cleanAdd(b, questions) {
  const a = typeof b?.a === 'string' ? b.a.replace(/[\u0000-\u001f|]/g, ' ').trim().slice(0, 60) : '';
  if (!questions.has(b?.q) || norm(a).length < 1 || !ADDABLE.includes(b?.tier)) return null;
  const from = typeof b.from === 'string' && b.from.startsWith(`${b.q}${SEP}`) && b.from.length <= 400 ? b.from : null;
  return from ? { q: b.q, a, tier: b.tier, from } : { q: b.q, a, tier: b.tier };
}
// Overwrites a player-taught copy (so the rarity can be changed) and lifts a block from an earlier removal.
// It is no longer waiting for approval, under its own spelling or the one it was put up with.
export const addCommands = ({ q, a, tier, from }) => [
  ['HSET', LEARNED_KEY, field(q, a), JSON.stringify({ a, tier })], ['SREM', BLOCKED_KEY, field(q, a)],
  ...[...new Set([field(q, a), from].filter(Boolean))].map((f) => ['HDEL', CANDIDATES_KEY, f]),
];

// The game: add each learned answer to its prompt at its rarity (Plaid unless the admin chose one), unless the
// bank already has it under that spelling. Only that spelling: an added answer the matcher would take as
// another one ("best design" among Booth awards, near Design and Planning) is the admin's call, so it stays.
export function mergeLearned(prompts, list) {
  let added = 0;
  for (const { q, a, tier } of list ?? []) {
    const p = prompts.find((x) => x.q === q);
    if (!p || typeof a !== 'string' || !norm(a) || entries(p).some((e) => e.key === norm(a))) continue;
    (p[ADDABLE.includes(tier) ? tier : 'freshman'] ??= []).push(a.replace(/\|/g, '/'));
    forgetEntries(p); // judge caches each prompt's answers
    added++;
  }
  return added;
}
