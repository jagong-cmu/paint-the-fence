// Vercel function for hand-picked daily climbs (see schedule.js).
//   GET  /api/schedule?day=N             public, for days that have started: { day, picks: [q...] | null, set: [q x7] }
//                                        (set is the day's whole climb: its picks plus fills that avoid recent days and
//                                        questions the admin took out of the bank, api/bank.js)
//   GET  /api/schedule?from=A&to=B       admin: { days: { N: [q...] } } for picked days in the range
//   GET  /api/schedule?check=1           admin: { ok: true } (the admin page's unlock)
//   POST /api/schedule { day, picks }    admin: save a day's picks (question texts, up to 7)
//   DELETE /api/schedule?day=N           admin: clear a day, back to the automatic set
// Admin calls send the password in the x-admin-key header; it must match the ADMIN_PASSWORD env var.
// Storage: the same Upstash Redis store as api/scores.js, one key per picked day.
import { createHash, timingSafeEqual } from 'node:crypto';
import PROMPTS from '../prompts.js';
import { dayNumber } from '../logic.js';
import { cleanPicks, publicDay, daySet, MAX_RANGE } from '../schedule.js';
import { BANK_KEY, decodeEdits, retired } from '../bank.js';

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const ADMIN = process.env.ADMIN_PASSWORD;
const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
const key = (day) => `mellion:schedule:${day}`;

async function redis(commands) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`store answered ${res.status}`);
  return (await res.json()).map((r) => r.result);
}

const digest = (s) => createHash('sha256').update(String(s)).digest();
const isAdmin = (req) => Boolean(ADMIN) && timingSafeEqual(digest(req.headers['x-admin-key'] ?? ''), digest(ADMIN));
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query ?? {};
  const wantsAdmin = req.method !== 'GET' || q.check || q.from;
  if (wantsAdmin) {
    if (!ADMIN) return res.status(503).json({ error: 'admin password is not set' });
    if (!isAdmin(req)) return res.status(401).json({ error: 'wrong password' });
    if (q.check) return res.status(200).json({ ok: true, store: Boolean(URL_ && TOKEN) });
  }
  if (!URL_ || !TOKEN) {
    // No store yet: the game quietly plays the automatic set; the admin page says what is missing.
    return wantsAdmin ? res.status(503).json({ error: 'schedule store is not configured' }) : res.status(200).json({ day: Number(q.day), picks: null });
  }
  try {
    if (req.method === 'GET' && q.from) {
      const from = Number(q.from);
      const to = Number(q.to);
      if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from || to - from >= MAX_RANGE) return res.status(400).json({ error: 'bad range' });
      const span = Array.from({ length: to - from + 1 }, (_, i) => from + i);
      const got = await redis(span.map((d) => ['GET', key(d)]));
      const days = {};
      span.forEach((d, i) => { const picks = cleanPicks(parse(got[i]), QUESTIONS); if (picks) days[d] = picks; });
      return res.status(200).json({ days });
    }
    if (req.method === 'GET') {
      const day = Number(q.day);
      if (!publicDay(day, dayNumber(new Date()))) return res.status(400).json({ error: 'bad day' });
      // Every day up to this one, since each day's fills depend on what the days before it played.
      const span = Array.from({ length: day }, (_, i) => i + 1);
      const [got, bank] = await redis([['MGET', ...span.map(key)], ['HGETALL', BANK_KEY]]);
      const picked = {};
      span.forEach((d, i) => { const picks = cleanPicks(parse(got[i]), QUESTIONS); if (picks) picked[d] = picks; });
      return res.status(200).json({ day, picks: picked[day] ?? null, set: daySet(PROMPTS, day, picked, retired(decodeEdits(bank))) });
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? parse(req.body) : req.body;
      const day = Number(body?.day);
      const picks = cleanPicks(body?.picks, QUESTIONS);
      if (!Number.isInteger(day) || day < 1) return res.status(400).json({ error: 'bad day' });
      if (!picks) return res.status(400).json({ error: 'no valid questions picked' });
      await redis([['SET', key(day), JSON.stringify(picks)]]);
      return res.status(200).json({ day, picks });
    }
    if (req.method === 'DELETE') {
      const day = Number(q.day);
      if (!Number.isInteger(day) || day < 1) return res.status(400).json({ error: 'bad day' });
      await redis([['DEL', key(day)]]);
      return res.status(200).json({ day, picks: null });
    }
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'method not allowed' });
  } catch {
    return res.status(502).json({ error: 'schedule store unavailable' });
  }
}
