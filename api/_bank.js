// Shared by the account and leaderboard functions (files starting with _ are not routes): the prompts as the game
// plays them right now, so the server can judge a game's answers again before it goes on a board (leaderboard.js).
import PROMPTS from '../prompts.js';
import { dailyPrompts } from '../logic.js';
import { cleanPicks, scheduleKey } from '../schedule.js';
import { LEARNED_KEY, learnedList, mergeLearned } from '../learned.js';
import { redis } from './_lib.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };

// prompts.js plus the answers the admin added, at their rarity (as the game merges them). A fresh copy each time:
// added answers come and go, and the module's copy is shared by every request this instance serves.
export async function liveBank() {
  const [flat] = await redis([['HGETALL', LEARNED_KEY]]);
  const list = learnedList(flat);
  if (!list.length) return PROMPTS;
  const bank = structuredClone(PROMPTS);
  mergeLearned(bank, list);
  return bank;
}

// The questions daily climb `day` plays, as api/schedule.js works them out (hand-picked days shift the ones after).
export async function daySetQuestions(day) {
  const span = Array.from({ length: day }, (_, i) => i + 1);
  const [got] = await redis([['MGET', ...span.map(scheduleKey)]]);
  const picked = {};
  span.forEach((d, i) => { const picks = cleanPicks(parse(got?.[i]), QUESTIONS); if (picks) picked[d] = picks; });
  return dailyPrompts(PROMPTS, day, picked).map((p) => p.q);
}
