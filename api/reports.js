// Vercel function for player reports about a prompt (missing answer, wrong answer, problem with the question).
//   POST /api/reports { kind, q, answer, note, day }   anyone: stores one report
//   GET  /api/reports                                   admin: the latest SHOW reports, newest first
//   DELETE /api/reports { raw }                         admin: dismiss one report (raw is the stored string GET returned)
// Reports go on one Redis list, newest first, capped at the latest 10,000. `node scripts/pull-reports.js` downloads them all.
import PROMPTS from '../prompts.js';
import { cleanReport } from '../reports.js';
import { redis, storeReady, adminReady, isAdmin, body } from './_lib.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
export const KEY = 'mellion:reports';
export const KEEP = 10000;
export const SHOW = 500;

// What GET returns: each stored report plus the exact string it was stored as, so DELETE can remove that one.
export const listed = (raws) => (raws ?? []).flatMap((raw) => { try { return [{ ...JSON.parse(raw), raw }]; } catch { return []; } });

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'method not allowed' });
  }
  const admin = req.method !== 'POST';
  if (admin && !adminReady()) return res.status(503).json({ error: 'admin password is not set' });
  if (admin && !isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
  if (!storeReady()) return res.status(503).json({ error: 'report store is not configured' });
  try {
    if (req.method === 'GET') {
      const [raws, total] = await redis([['LRANGE', KEY, 0, SHOW - 1], ['LLEN', KEY]]);
      return res.status(200).json({ reports: listed(raws), total });
    }
    if (req.method === 'DELETE') {
      const raw = body(req)?.raw;
      if (typeof raw !== 'string' || !raw) return res.status(400).json({ error: 'bad report' });
      const [removed] = await redis([['LREM', KEY, 1, raw]]);
      return res.status(200).json({ removed });
    }
    const report = cleanReport(body(req), QUESTIONS);
    if (!report) return res.status(400).json({ error: 'bad report' });
    await redis([['LPUSH', KEY, JSON.stringify(report)], ['LTRIM', KEY, 0, KEEP - 1]]);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'report store unavailable' });
  }
}
