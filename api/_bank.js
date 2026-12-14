// Shared by the account and leaderboard functions (files starting with _ are not routes): the prompts as the game
// plays them right now, so the server can judge a game's answers again before it goes on a board (leaderboard.js).
import PROMPTS from '../prompts.js';
import { dailyPrompts } from '../logic.js';
import { cleanPicks, scheduleKey } from '../schedule.js';
import { LEARNED_KEY, learnedList, mergeLearned } from '../learned.js';
import { BANK_KEY, decodeEdits, applyEdits, retired } from '../bank.js';
import { redis } from './_lib.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };

// prompts.js with the admin's edits (respelled, moved and dropped answers: bank.js) and then the answers the admin
// added (learned.js), in the order the game applies them. A fresh copy each time: edits come and go, and the module's
// copy is shared by every request this instance serves.
export async function liveBank() {
  const [learned, edits] = await redis([['HGETALL', LEARNED_KEY], ['HGETALL', BANK_KEY]]);
  const list = learnedList(learned);
  const changes = decodeEdits(edits);
  if (!list.length && !Object.keys(changes).length) return PROMPTS;
  const bank = structuredClone(PROMPTS);
  applyEdits(bank, changes);
  mergeLearned(bank, list);
  return bank;
}

// The questions daily climb `day` plays, as api/schedule.js works them out (hand-picked days shift the ones after,
// and so do questions the admin took out of play).
export async function daySetQuestions(day) {
  const span = Array.from({ length: day }, (_, i) => i + 1);
  const [got, edits] = await redis([['MGET', ...span.map(scheduleKey)], ['HGETALL', BANK_KEY]]);
  const picked = {};
  span.forEach((d, i) => { const picks = cleanPicks(parse(got?.[i]), QUESTIONS); if (picks) picked[d] = picks; });
  return dailyPrompts(PROMPTS, day, picked, retired(decodeEdits(edits))).map((p) => p.q);
}
