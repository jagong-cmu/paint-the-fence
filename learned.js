// Answers the players teach the game. When LEARN_AT different players type the same answer to a prompt
// and it bounces (not on the list), it becomes a Plaid (freshman) answer for that prompt for everyone.
// The admin page lists them and can remove one; a removed answer is blocked from coming back.
// Shared by api/event.js + api/learned.js (Redis commands), the local server, the game and the admin page.
import { norm, judge, forgetEntries } from './logic.js';

export const LEARN_AT = 6; // different players
export const LEARNED_KEY = 'mellion:learned'; // hash: "<q>\u0001<normalized>" -> answer as first typed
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

// HGETALL result -> [{ q, a, key }] (a = the answer as typed, key = the field, used to remove it).
export function learnedList(hgetall) {
  const flat = Array.isArray(hgetall) ? hgetall : Object.entries(hgetall ?? {}).flat();
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push({ q: String(flat[i]).split(SEP)[0], a: String(flat[i + 1]), key: String(flat[i]) });
  return out;
}
export const removeCommands = (key) => [['HDEL', LEARNED_KEY, key], ['SADD', BLOCKED_KEY, key]];

// The game: add each learned answer to its prompt as Plaid, unless the bank already takes it.
export function mergeLearned(prompts, list) {
  let added = 0;
  for (const { q, a } of list ?? []) {
    const p = prompts.find((x) => x.q === q);
    if (!p || typeof a !== 'string' || !norm(a) || judge(p, a).tier) continue;
    p.freshman.push(a.replace(/\|/g, '/'));
    forgetEntries(p); // judge caches each prompt's answers
    added++;
  }
  return added;
}
