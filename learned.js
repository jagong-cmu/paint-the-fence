// Answers added without a code change. When LEARN_AT different players type the same answer to a prompt
// and it bounces (not on the list), it becomes a Plaid (freshman) answer for that prompt for everyone.
// The admin page can also add any missed answer with a rarity of its choosing, and remove one; a removed
// answer is blocked from coming back (until the admin adds it again).
// Shared by api/event.js + api/learned.js (Redis commands), the local server, the game and the admin page.
import { norm, judge, forgetEntries, TIER_ORDER } from './logic.js';

export const LEARN_AT = 6; // different players
export const LEARNED_KEY = 'mellion:learned'; // hash: "<q>\u0001<normalized>" -> answer as first typed, or {"a","tier"} JSON from the admin
export const BLOCKED_KEY = 'mellion:learned:blocked'; // set of the same fields
const SEP = '\u0001';
const KEEP = 90 * 86400; // a candidate's player list is forgotten 90 days after the last new player
export const field = (q, text) => `${q}${SEP}${norm(text)}`;
const votersKey = (q, text) => `mellion:learn:${field(q, text)}`;

// Worth counting: a bounce with a real answer in it (not blank, not one character).
export const learnable = (ev) => ev?.type === 'answer' && ev.result === 'bounce' && norm(ev.text ?? '').length >= 2;

// Pipelined with the event's own commands. The second result is how many different players typed it.
export const learnCommands = (ev) => (learnable(ev) ? [['SADD', votersKey(ev.q, ev.text), ev.pid], ['SCARD', votersKey(ev.q, ev.text)], ['EXPIRE', votersKey(ev.q, ev.text), KEEP]] : []);

// Once the count is reached: a second round trip that adds it unless the admin removed it before.
export const promoteCheck = (ev) => [['SISMEMBER', BLOCKED_KEY, field(ev.q, ev.text)]];
export const promoteCommands = (ev) => [['HSETNX', LEARNED_KEY, field(ev.q, ev.text), ev.text.trim()]];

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
export const removeCommands = (key) => [['HDEL', LEARNED_KEY, key], ['SADD', BLOCKED_KEY, key]];

// The admin adds an answer: { q, a, tier } from the request, checked against the live questions.
export function cleanAdd(b, questions) {
  const a = typeof b?.a === 'string' ? b.a.replace(/[\u0000-\u001f|]/g, ' ').trim().slice(0, 60) : '';
  if (!questions.has(b?.q) || norm(a).length < 1 || !ADDABLE.includes(b?.tier)) return null;
  return { q: b.q, a, tier: b.tier };
}
// Overwrites a player-taught copy (so the rarity can be changed) and lifts a block from an earlier removal.
export const addCommands = ({ q, a, tier }) => [['HSET', LEARNED_KEY, field(q, a), JSON.stringify({ a, tier })], ['SREM', BLOCKED_KEY, field(q, a)]];

// The game: add each learned answer to its prompt at its rarity (Plaid unless the admin chose one), unless the
// bank already takes it.
export function mergeLearned(prompts, list) {
  let added = 0;
  for (const { q, a, tier } of list ?? []) {
    const p = prompts.find((x) => x.q === q);
    if (!p || typeof a !== 'string' || !norm(a) || judge(p, a).tier) continue;
    (p[ADDABLE.includes(tier) ? tier : 'freshman'] ??= []).push(a.replace(/\|/g, '/'));
    forgetEntries(p); // judge caches each prompt's answers
    added++;
  }
  return added;
}
