// Vercel function: the admin's edits to the question bank (see bank.js).
//   GET                  -> { edits: { q: edit } } for the game (public, cached a minute) and the admin page
//   POST { q, op, ... }  -> (admin) remove or restore a question, or change one of its answers; it shows in the
//                           game within a minute. Answers: { op: 'answer', name, text?, tier?, drop?, reset? }
//   POST { qs: [q...], op: 'remove' | 'restore' }  -> (admin) many questions at once: { changes: [{ q, edit }] }
import PROMPTS from '../prompts.js';
import { dayNumber } from '../logic.js';
import { BANK_KEY, decodeEdits, nextEdit, saveCommands, bulkEdits } from '../bank.js';
import { redis, storeReady, adminReady, isAdmin, body } from './_lib.js';

const byQ = new Map(PROMPTS.map((p) => [p.q, p]));
const parse = (raw) => { try { return raw == null ? null : JSON.parse(raw); } catch { return null; } };

export default async function handler(req, res) {
  res.setHeader('Vary', 'x-admin-key');
  const admin = req.headers['x-admin-key'] != null;
  if (admin && !adminReady()) return res.status(503).json({ error: 'admin password is not set' });
  if (admin && !isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
  if (req.method === 'GET') {
    if (!storeReady()) return res.status(200).json({ edits: {} });
    try {
      const [all] = await redis([['HGETALL', BANK_KEY]]);
      res.setHeader('Cache-Control', admin ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
      return res.status(200).json({ edits: decodeEdits(all) });
    } catch {
      return res.status(200).json({ edits: {} }); // the game plays the bank as prompts.js has it
    }
  }
  if (req.method === 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    if (!admin) return res.status(401).json({ error: 'wrong password' });
    if (!storeReady()) return res.status(503).json({ error: 'store is not configured' });
    const b = body(req);
    const base = byQ.get(b?.q);
    try {
      if (Array.isArray(b?.qs)) {
        const [all] = await redis([['HGETALL', BANK_KEY]]);
        const bulk = bulkEdits(b, byQ, decodeEdits(all), dayNumber(new Date()));
        if (bulk.error) return res.status(400).json({ error: bulk.error });
        await redis(bulk.changes.flatMap(saveCommands));
        return res.status(200).json(bulk);
      }
      const [current] = await redis([['HGET', BANK_KEY, String(b?.q ?? '')]]);
      const next = nextEdit(b, base, parse(current), dayNumber(new Date()));
      if (next.error) return res.status(400).json({ error: next.error });
      await redis(saveCommands(next));
      return res.status(200).json(next);
    } catch {
      return res.status(502).json({ error: 'store unavailable' });
    }
  }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'method not allowed' });
}
