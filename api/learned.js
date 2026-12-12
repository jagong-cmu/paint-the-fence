// Vercel function: answers the players taught the game (see learned.js).
//   GET                -> { answers: [{ q, a }] } for the game (public, cached a minute)
//   GET  (admin key)   -> { answers: [{ q, a, key }], candidates: [{ q, a, key }], blocked: [key] } for the admin page;
//                         candidates are answers LEARN_AT (2) players typed (reviewed under Missed answers), blocked
//                         the ones the admin removed or dismissed
//   POST { q, a, tier } -> (admin) add a missed answer at that rarity; it counts in the game within a minute
//   DELETE ?key=...    -> (admin) remove one and block it from coming back
import PROMPTS from '../prompts.js';
import { LEARNED_KEY, CANDIDATES_KEY, BLOCKED_KEY, learnedList, removeCommands, cleanAdd, addCommands } from '../learned.js';
import { redis, storeReady, adminReady, isAdmin, body } from './_lib.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));

export default async function handler(req, res) {
  res.setHeader('Vary', 'x-admin-key'); // the public answer is cached at the CDN: the admin's (with keys) must never be served from it
  const admin = req.headers['x-admin-key'] != null;
  if (admin && !adminReady()) return res.status(503).json({ error: 'admin password is not set' });
  if (admin && !isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
  if (req.method === 'GET') {
    if (!storeReady()) return res.status(200).json({ answers: [] });
    try {
      const [all, waiting, blocked] = await redis(admin ? [['HGETALL', LEARNED_KEY], ['HGETALL', CANDIDATES_KEY], ['SMEMBERS', BLOCKED_KEY]] : [['HGETALL', LEARNED_KEY]]);
      const list = learnedList(all);
      res.setHeader('Cache-Control', admin ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
      if (admin) return res.status(200).json({ answers: list, candidates: learnedList(waiting).map(({ q, a, key }) => ({ q, a, key })), blocked: Array.isArray(blocked) ? blocked.map(String) : [] });
      return res.status(200).json({ answers: list.map(({ q, a, tier }) => ({ q, a, tier })) });
    } catch {
      return res.status(200).json({ answers: [] }); // the game plays fine without them
    }
  }
  if (req.method === 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    if (!admin) return res.status(401).json({ error: 'wrong password' });
    if (!storeReady()) return res.status(503).json({ error: 'store is not configured' });
    const add = cleanAdd(body(req), QUESTIONS);
    if (!add) return res.status(400).json({ error: 'bad answer' });
    try { await redis(addCommands(add)); return res.status(200).json(add); } catch { return res.status(502).json({ error: 'store unavailable' }); }
  }
  if (req.method === 'DELETE') {
    res.setHeader('Cache-Control', 'no-store');
    if (!admin) return res.status(401).json({ error: 'wrong password' });
    if (!storeReady()) return res.status(503).json({ error: 'store is not configured' });
    const key = String(req.query?.key ?? '');
    if (!key || key.length > 400) return res.status(400).json({ error: 'bad key' });
    try { await redis(removeCommands(key)); return res.status(204).end(); } catch { return res.status(502).json({ error: 'store unavailable' }); }
  }
  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'method not allowed' });
}
