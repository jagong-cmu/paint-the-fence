// Vercel function: GET /api/scores?day=N returns the day's score distribution;
// POST /api/scores { day, score } adds one finished game to it and returns the new distribution.
// Storage is an Upstash Redis database reached over its REST API (one hash of bucket counts per day).
// Needs KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
import { bucketOf, distribution, validSubmission } from '../scores.js';
import { dayNumber } from '../logic.js';
import { body } from './_lib.js';

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(commands) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`store answered ${res.status}`);
  return (await res.json()).map((r) => r.result);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'score store is not configured' });
  try {
    if (req.method === 'GET') {
      const day = Number(req.query.day);
      if (!Number.isInteger(day) || day < 1) return res.status(400).json({ error: 'bad day' });
      const [counts] = await redis([['HGETALL', `mellion:day:${day}`]]);
      return res.status(200).json(distribution(counts));
    }
    if (req.method === 'POST') {
      const { day, score } = body(req) ?? {}; // a body that is not JSON is a bad submission (400), not a store outage (502)
      if (!validSubmission(day, score, dayNumber(new Date()))) return res.status(400).json({ error: 'bad submission' });
      const key = `mellion:day:${day}`;
      const [, counts] = await redis([['HINCRBY', key, String(bucketOf(score)), 1], ['HGETALL', key]]);
      return res.status(200).json(distribution(counts));
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method not allowed' });
  } catch (e) {
    return res.status(502).json({ error: 'score store unavailable' });
  }
}
