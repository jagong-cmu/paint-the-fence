// Vercel function: a signed-in player's saved games and stats (see accounts.js for the rules and keys).
//   GET  /api/account                          -> { user, days: { day: results }, stats, runs: [recent unlimited runs] }
//   POST /api/account { daily: { day: results, ... } }
//        -> saves each day's answers so far (the game sends today's after every answer, and on sign-in every day this
//           device has), keeping whichever copy got further (mergeDay); answers { days: { day: kept } }
//   POST /api/account { unlimited: results }   -> one finished unlimited run; answers { stats }
// Each answer the game sends may carry its prompt's question (q), which the server uses to judge it again.
// Leaderboard sets are filled as games finish: a daily game counts on its day's board only when it finishes within a
// day of that daily climb (so old games brought in from a device count for stats, not for past boards). The boards
// get the score the server works out by judging every answer again (leaderboard.js), not the one the game sent.
import { dayNumber } from '../logic.js';
import { K, KEEP_RUNS, cleanDay, cleanRun, complete, computeStats, dayScore, mergeDay, validDay } from '../accounts.js';
import { verifiedScore, promptsFor, questionsOf, runRepeats } from '../leaderboard.js';
import { limitKey } from '../reports.js';
import { redis, storeReady, body, sameOrigin } from './_lib.js';
import { currentUser, publicUser, toObject } from './_auth.js';
import { liveBank, daySetQuestions } from './_bank.js';

export const MAX_DAYS_PER_POST = 400;
export const RUNS_PER_HOUR = 120;

const parseDays = (flat) => {
  const out = {};
  for (const [d, raw] of Object.entries(toObject(flat))) {
    try { const r = cleanDay(JSON.parse(raw)); if (r) out[d] = r; } catch { /* skip a damaged entry */ }
  }
  return out;
};
const parseRuns = (list) => (list ?? []).flatMap((raw) => { try { return [JSON.parse(raw)]; } catch { return []; } });

async function snapshot(uid) {
  const [days, counters, runs] = await redis([['HGETALL', K.days(uid)], ['HGETALL', K.unlimited(uid)], ['LRANGE', K.runs(uid), 0, 19]]);
  const saved = parseDays(days);
  return { days: saved, stats: computeStats(saved, dayNumber(new Date()), toObject(counters)), runs: parseRuns(runs) };
}

async function saveDays(uid, incoming) {
  const today = dayNumber(new Date());
  const entries = Object.entries(incoming).slice(0, MAX_DAYS_PER_POST)
    .map(([d, r]) => [Number(d), cleanDay(r), questionsOf(r)])
    .filter(([d, r]) => validDay(d, today) && r);
  if (!entries.length) return {};
  const [flat] = await redis([['HGETALL', K.days(uid)]]);
  const stored = parseDays(flat);
  const kept = {};
  const writes = [];
  let bank = null;
  for (const [d, r, qs] of entries) {
    const before = stored[d];
    const after = mergeDay(before, r);
    kept[d] = after;
    if (after === before) continue;
    writes.push(['HSET', K.days(uid), String(d), JSON.stringify(after)]);
    if (complete(after) && !complete(before) && Math.abs(d - today) <= 1) {
      bank ??= await liveBank();
      const score = verifiedScore(after, promptsFor(after, after === r ? qs : [], bank, await daySetQuestions(d)));
      writes.push(['ZADD', K.boardDay(d), 'NX', score, uid], ['ZINCRBY', K.boardTotal, score, uid]);
    }
  }
  if (writes.length) await redis(writes);
  return kept;
}

async function saveRun(uid, results, qs) {
  const score = dayScore(results);
  const run = { at: Date.now(), score, prompts: results.length, tiers: results.map((r) => r.tier ?? 'miss') };
  const bank = await liveBank();
  const board = verifiedScore(results, promptsFor(results, qs, bank), runRepeats(results.length, bank.length));
  const best = (await redis([
    ['LPUSH', K.runs(uid), JSON.stringify(run)],
    ['LTRIM', K.runs(uid), 0, KEEP_RUNS - 1],
    ['HINCRBY', K.unlimited(uid), 'runs', 1],
    ['HINCRBY', K.unlimited(uid), 'points', score],
    ['HINCRBY', K.unlimited(uid), 'prompts', results.length],
    ['HINCRBY', K.unlimited(uid), 'mellions', results.filter((r) => r.tier === 'scotty').length],
    ['HGET', K.unlimited(uid), 'best'],
  ])).at(-1);
  const writes = [];
  if (score > (Number(best) || 0)) writes.push(['HSET', K.unlimited(uid), 'best', String(score)]);
  if (board > 0) { // the unlimited board keeps each player's best run, as the server scored it, and its length
    const [better] = await redis([['ZADD', K.boardUnlimited, 'GT', 'CH', board, uid]]);
    if (better) writes.push(['HSET', K.unlimited(uid), 'boardPrompts', String(results.length)]);
  }
  if (writes.length) await redis(writes);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!storeReady()) return res.status(503).json({ error: 'Accounts aren’t available right now.' });
  try {
    const me = await currentUser(req);
    if (!me) return res.status(401).json({ error: 'Not signed in.' });
    if (req.method === 'GET') return res.status(200).json({ user: publicUser(me.uid, me.user), ...(await snapshot(me.uid)) });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'method not allowed' }); }
    if (!sameOrigin(req)) return res.status(403).json({ error: 'cross-site request' });
    const b = body(req);
    if (b?.daily && typeof b.daily === 'object' && !Array.isArray(b.daily)) {
      return res.status(200).json({ days: await saveDays(me.uid, b.daily) });
    }
    if (b?.unlimited) {
      const results = cleanRun(b.unlimited);
      if (!results) return res.status(400).json({ error: 'bad run' });
      const rate = limitKey('runs', me.uid);
      const [n] = await redis([['INCR', rate], ['EXPIRE', rate, 3600]]);
      if (n > RUNS_PER_HOUR) return res.status(429).json({ error: 'too many runs, try again later' });
      await saveRun(me.uid, results, questionsOf(b.unlimited));
      return res.status(200).json({ stats: (await snapshot(me.uid)).stats });
    }
    return res.status(400).json({ error: 'bad request' });
  } catch {
    return res.status(502).json({ error: 'Accounts aren’t available right now.' });
  }
}
