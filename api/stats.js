// Vercel function: GET /api/stats (admin) — play analytics (see stats.js, statsQuery, for every query shape):
//   ?days=N  ·  ?view=players&days=N  ·  ?view=day&day=D  ·  ?view=player&pid=ID  ·  ?view=prompt&q=TEXT&days=N
import { statsQuery } from '../stats.js';
import { dayNumber } from '../logic.js';
import { redis, storeReady, adminReady, isAdmin } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method not allowed' }); }
  if (!adminReady()) return res.status(503).json({ error: 'admin password is not set' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
  if (!storeReady()) return res.status(503).json({ error: 'stats store is not configured' });
  const query = statsQuery(req.query ?? {}, dayNumber(new Date()));
  if (query.error) return res.status(400).json({ error: query.error });
  try {
    return res.status(200).json(query.build(await redis(query.commands)));
  } catch {
    return res.status(502).json({ error: 'store unavailable' });
  }
}
