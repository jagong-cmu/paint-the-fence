// Vercel function: answers the players taught the game (see learned.js).
//   GET                -> { answers: [{ q, a }] } for the game (public, cached a minute)
//   GET  (admin key)   -> { answers: [{ q, a, key }] } for the admin page
//   DELETE ?key=...    -> (admin) remove one and block it from coming back
import { LEARNED_KEY, learnedList, removeCommands } from '../learned.js';
import { redis, storeReady, adminReady, isAdmin } from './_lib.js';

export default async function handler(req, res) {
  const admin = req.headers['x-admin-key'] != null;
  if (admin && !adminReady()) return res.status(503).json({ error: 'admin password is not set' });
  if (admin && !isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
  if (req.method === 'GET') {
    if (!storeReady()) return res.status(200).json({ answers: [] });
    try {
      const list = learnedList((await redis([['HGETALL', LEARNED_KEY]]))[0]);
      res.setHeader('Cache-Control', admin ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
      return res.status(200).json({ answers: admin ? list : list.map(({ q, a }) => ({ q, a })) });
    } catch {
      return res.status(200).json({ answers: [] }); // the game plays fine without them
    }
  }
  if (req.method === 'DELETE') {
    res.setHeader('Cache-Control', 'no-store');
    if (!admin) return res.status(401).json({ error: 'wrong password' });
    if (!storeReady()) return res.status(503).json({ error: 'store is not configured' });
    const key = String(req.query?.key ?? '');
    if (!key || key.length > 400) return res.status(400).json({ error: 'bad key' });
    try { await redis(removeCommands(key)); return res.status(204).end(); } catch { return res.status(502).json({ error: 'store unavailable' }); }
  }
  res.setHeader('Allow', 'GET, DELETE');
  return res.status(405).json({ error: 'method not allowed' });
}
