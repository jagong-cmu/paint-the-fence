// Vercel function: POST /api/reports { kind, q, answer, note, day } stores a player's report about a
// prompt (missing answer, wrong answer, problem with the question). Reports go on one Redis list,
// newest first, capped at the latest 10,000. Read them with `node scripts/pull-reports.js`.
// Uses the same Upstash Redis store as api/scores.js.
import PROMPTS from '../prompts.js';
import { cleanReport } from '../reports.js';

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
export const KEY = 'mellion:reports';
export const KEEP = 10000;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'report store is not configured' });
  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { body = null; }
  const report = cleanReport(body, QUESTIONS);
  if (!report) return res.status(400).json({ error: 'bad report' });
  try {
    const r = await fetch(`${URL_}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([['LPUSH', KEY, JSON.stringify(report)], ['LTRIM', KEY, 0, KEEP - 1]]),
    });
    if (!r.ok) throw new Error(`store answered ${r.status}`);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'report store unavailable' });
  }
}
