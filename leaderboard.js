// Shared rules for the leaderboards: used by the Vercel functions (api/account.js fills the boards, api/leaderboard.js
// reads them), the local server and the tests. Pure: no DOM, no store.
//   Daily: one board per daily climb, players ranked by that day's score (their first finish only).
//   Unlimited: one board for all time, players ranked by their best single run.
// Only accounts are on a board; anyone can look at one.
//
// The game judges answers in the browser, so a score sent to the server could say anything. Before a game goes on a
// board the server judges every answer again against the live bank (prompts.js plus the answers the admin added), and
// the board gets that score: a made-up answer, or one claimed at a rarer tier than it is, earns nothing there.
import { judge, ROUNDS } from './logic.js';

export const BOARD_SIZE = 50; // rows a board shows; a signed-in player further down sees their own row under them
export const BOARDS = ['daily', 'unlimited'];

// The prompt each answer was for: the question the game sent with it when it is in the bank, else (daily only) the
// prompt at that place in the day's set. `qs` is what the game sent ([q or null per answer]), `bank` the live prompts.
export function promptsFor(results, qs, bank, daySet = []) {
  const byQ = new Map(bank.map((p) => [p.q, p]));
  return results.map((_, i) => byQ.get(qs?.[i]) ?? byQ.get(daySet[i]) ?? null);
}

// The questions the game sent with a payload of answers ([{ ..., q }]), lined up with them.
export const questionsOf = (raw) => (Array.isArray(raw) ? raw.map((r) => (typeof r?.q === 'string' ? r.q.slice(0, 300) : null)) : []);

// The score the server stands behind: each answer judged again against its prompt, worth at most what the game
// showed the player (so a mid-day change to the bank never raises a score). A prompt counts `repeats` times at most:
// once in a daily climb; an unlimited run only sees a prompt again after going through most of the bank.
export function verifiedScore(results, prompts, repeats = 1) {
  const used = new Map();
  let score = 0;
  results.forEach((r, i) => {
    const p = prompts[i];
    if (!p || !r?.tier || typeof r.answer !== 'string') return;
    used.set(p, (used.get(p) ?? 0) + 1);
    if (used.get(p) > repeats) return;
    const j = judge(p, r.answer);
    if (j.tier) score += Math.min(j.points, r.points);
  });
  return score;
}
// How many times an unlimited run of `length` prompts can see the same prompt: the game deals the whole bank
// (less the last couple of sets) before it repeats one.
export const runRepeats = (length, bankSize) => Math.max(1, Math.ceil(length / Math.max(1, bankSize - 2 * ROUNDS)));

// A board from the store: ZREVRANGE ... WITHSCORES ([uid, score, ...]) and each player's details ({ uid: { name,
// cmu, prompts } }). Rows go highest score first; players on the same score share a rank ("1, 2, 2, 4") and are
// listed by name. Players whose account is gone are left out.
export function rankRows(flat, players) {
  const rows = [];
  for (let i = 0; i + 1 < (flat?.length ?? 0); i += 2) {
    const p = players[flat[i]];
    if (!p?.name) continue;
    const row = { id: String(flat[i]), username: p.name, cmu: Boolean(p.cmu), score: Number(flat[i + 1]) || 0 };
    if (p.prompts) row.prompts = Number(p.prompts) || 0;
    rows.push(row);
  }
  rows.sort((a, b) => b.score - a.score || a.username.toLowerCase().localeCompare(b.username.toLowerCase()));
  rows.forEach((r, i) => { r.rank = i && rows[i - 1].score === r.score ? rows[i - 1].rank : i + 1; });
  return rows;
}
