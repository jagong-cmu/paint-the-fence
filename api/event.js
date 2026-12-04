// Vercel function: POST /api/event — one anonymous play event from the game (see stats.js for shapes).
import PROMPTS from '../prompts.js';
import { dayNumber } from '../logic.js';
import { cleanEvent, eventCommands } from '../stats.js';
import { redis, storeReady, body } from './_lib.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method not allowed' }); }
  if (!storeReady()) return res.status(204).end(); // no store: nothing to keep, and nothing for the player to see
  const ev = cleanEvent(body(req), QUESTIONS);
  if (!ev) return res.status(400).json({ error: 'bad event' });
  try {
    await redis(eventCommands(ev, dayNumber(new Date()), Date.now()));
    return res.status(204).end();
  } catch {
    return res.status(502).json({ error: 'store unavailable' });
  }
}
