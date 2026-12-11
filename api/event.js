// Vercel function: POST /api/event — one anonymous play event from the game (see stats.js for shapes).
import PROMPTS from '../prompts.js';
import { dayNumber } from '../logic.js';
import { cleanEvent, eventCommands } from '../stats.js';
import { redis, storeReady, body } from './_lib.js';
import { sender } from './reports.js';
import { limitKey, EVENTS_PER_HOUR } from '../reports.js';
import { LEARN_AT, learnable, learnCommands, promoteCheck, promoteCommands } from '../learned.js';

const QUESTIONS = new Set(PROMPTS.map((p) => p.q));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method not allowed' }); }
  if (!storeReady()) return res.status(204).end(); // no store: nothing to keep, and nothing for the player to see
  const ev = cleanEvent(body(req), QUESTIONS);
  if (!ev) return res.status(400).json({ error: 'bad event' });
  try {
    const rate = limitKey('event', sender(req));
    const [sent] = await redis([['INCR', rate], ['EXPIRE', rate, 3600]]);
    if (sent > EVENTS_PER_HOUR) return res.status(429).json({ error: 'too many events, try again later' }); // the game ignores it
    const base = eventCommands(ev, dayNumber(new Date()), Date.now());
    const out = await redis([...base, ...learnCommands(ev)]);
    // Enough different players typed this unlisted answer: it waits for the admin's approval, unless the admin removed it before.
    if (learnable(ev) && Number(out[base.length + 1]) >= LEARN_AT) {
      const [blocked] = await redis(promoteCheck(ev));
      if (!Number(blocked)) await redis(promoteCommands(ev));
    }
    return res.status(204).end();
  } catch {
    return res.status(502).json({ error: 'store unavailable' });
  }
}
