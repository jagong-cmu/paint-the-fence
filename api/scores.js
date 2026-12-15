// Vercel function: GET /api/scores?day=N returns the day's score distribution;
// POST /api/scores { day, score } adds one finished game to it and returns the new distribution.
// Storage is an Upstash Redis database reached over its REST API (one hash of bucket counts per day).
// Needs KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
// A game sends its score once (game.js remembers it sent it), so an address sending more than SCORES_PER_HOUR in an
// hour is flooding the chart: past that its scores aren't counted, but it is still shown the chart, so a crowded
// campus network never sees an error.
import { bucketOf, distribution, validSubmission } from '../scores.js';
import { dayNumber } from '../logic.js';
import { limitKey } from '../reports.js';
import { redis, storeReady, body, sender } from './_lib.js';

export const SCORES_PER_HOUR = 60;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!storeReady()) return res.status(503).json({ error: 'score store is not configured' });
  try {
    if (req.method === 'GET') {
      const day = Number(req.query?.day);
      if (!Number.isInteger(day) || day < 1) return res.status(400).json({ error: 'bad day' });
      const [counts] = await redis([['HGETALL', `mellion:day:${day}`]]);
      return res.status(200).json(distribution(counts));
    }
    if (req.method === 'POST') {
      const { day, score } = body(req) ?? {}; // a body that is not JSON is a bad submission (400), not a store outage (502)
      if (!validSubmission(day, score, dayNumber(new Date()))) return res.status(400).json({ error: 'bad submission' });
      const key = `mellion:day:${day}`;
      const rate = limitKey('score', sender(req));
      const [sent] = await redis([['INCR', rate], ['EXPIRE', rate, 3600]]);
      const count = sent <= SCORES_PER_HOUR ? [['HINCRBY', key, String(bucketOf(score)), 1]] : [];
      const [counts] = (await redis([...count, ['HGETALL', key]])).slice(-1);
      return res.status(200).json(distribution(counts));
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method not allowed' });
  } catch {
    return res.status(502).json({ error: 'score store unavailable' });
  }
}
