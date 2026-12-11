// Vercel function for player reports about a prompt (missing answer, wrong answer, problem with the question),
// and, with ?list=suggestions, the game's general suggestion box (feature idea, question idea, bug, other).
//   POST /api/reports { kind, q, answer, note, day }              anyone, REPORTS_PER_HOUR an hour per address: stores one report
//   GET  /api/reports                                              admin: the latest SHOW reports, newest first
//   DELETE /api/reports { raw }                                    admin: dismiss one report (raw is the stored string GET returned)
//   POST /api/reports?list=suggestions { kind, message, examples, contact }   anyone, SUGGEST_PER_HOUR an hour per address
//   GET / DELETE /api/reports?list=suggestions                     admin: as for reports
// Each goes on its own Redis list, newest first, capped. `node scripts/pull-reports.js` downloads the reports.
import { createHash } from 'node:crypto';
import PROMPTS from '../prompts.js';
import { cleanReport, cleanSuggestion, rateKey, SUGGEST_PER_HOUR, limitKey, REPORTS_PER_HOUR } from '../reports.js';
import { redis, storeReady, adminReady, isAdmin, body } from './_lib.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
export const KEY = 'mellion:reports';
export const SUGGEST_KEY = 'mellion:suggestions';
export const KEEP = 10000;
export const SHOW = 500;

// What GET returns: each stored report plus the exact string it was stored as, so DELETE can remove that one.
export const listed = (raws) => (raws ?? []).flatMap((raw) => { try { return [{ ...JSON.parse(raw), raw }]; } catch { return []; } });

// Which list a request is about: ?list=suggestions, or the reports.
export const isSuggestions = (req) => (req.query?.list ?? new URL(req.url ?? '/', 'http://x').searchParams.get('list')) === 'suggestions';
// Who is sending, for the hourly limit only: a hash of the address, never stored with the suggestion.
export const sender = (req) => {
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
  return createHash('sha256').update(ip).digest('hex').slice(0, 16);
};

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
  const suggestions = isSuggestions(req);
  const key = suggestions ? SUGGEST_KEY : KEY;
  try {
    if (req.method === 'GET') {
      const [raws, total] = await redis([['LRANGE', key, 0, SHOW - 1], ['LLEN', key]]);
      return res.status(200).json(suggestions ? { suggestions: listed(raws), total } : { reports: listed(raws), total });
    }
    if (req.method === 'DELETE') {
      const raw = body(req)?.raw;
      if (typeof raw !== 'string' || !raw) return res.status(400).json({ error: 'bad report' });
      const [removed] = await redis([['LREM', key, 1, raw]]);
      return res.status(200).json({ removed });
    }
    if (suggestions) {
      const s = cleanSuggestion(body(req));
      if (!s) return res.status(400).json({ error: 'bad suggestion' });
      const rate = rateKey(sender(req));
      const [sent] = await redis([['INCR', rate], ['EXPIRE', rate, 3600]]);
      if (sent > SUGGEST_PER_HOUR) return res.status(429).json({ error: 'too many suggestions, try again later' });
      await redis([['LPUSH', key, JSON.stringify(s)], ['LTRIM', key, 0, KEEP - 1]]);
      return res.status(200).json({ ok: true });
    }
    const report = cleanReport(body(req), QUESTIONS);
    if (!report) return res.status(400).json({ error: 'bad report' });
    const rate = limitKey('report', sender(req));
    const [sent] = await redis([['INCR', rate], ['EXPIRE', rate, 3600]]);
    if (sent > REPORTS_PER_HOUR) return res.status(429).json({ error: 'too many reports, try again later' });
    await redis([['LPUSH', key, JSON.stringify(report)], ['LTRIM', key, 0, KEEP - 1]]);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'report store unavailable' });
  }
}
