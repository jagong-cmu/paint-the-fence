// Vercel function: GET /api/stats?days=N (admin) — play analytics for the last N UTC days (see stats.js).
import { summaryCommands, summarize } from '../stats.js';
import { dayNumber } from '../logic.js';
import { redis, storeReady, adminReady, isAdmin } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method not allowed' }); }
  if (!adminReady()) return res.status(503).json({ error: 'admin password is not set' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
  if (!storeReady()) return res.status(503).json({ error: 'stats store is not configured' });
  const span = Number(req.query?.days); // the last N UTC days, ending today
  if (!Number.isInteger(span) || span < 1 || span > 90) return res.status(400).json({ error: 'bad range' });
  const today = dayNumber(new Date());
  const days = Array.from({ length: span }, (_, i) => today - span + 1 + i).filter((d) => d >= 1);
  try {
    return res.status(200).json(summarize(days, await redis(summaryCommands(days))));
  } catch {
    return res.status(502).json({ error: 'store unavailable' });
  }
}
