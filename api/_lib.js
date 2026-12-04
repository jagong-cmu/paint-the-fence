// Shared by the Vercel functions (files starting with _ are not routes): the Upstash store and the admin check.
import { createHash, timingSafeEqual } from 'node:crypto';

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const ADMIN = process.env.ADMIN_PASSWORD;

export const storeReady = () => Boolean(URL_ && TOKEN);

export async function redis(commands) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`store answered ${res.status}`);
  return (await res.json()).map((r) => r.result);
}

const digest = (s) => createHash('sha256').update(String(s)).digest();
export const adminReady = () => Boolean(ADMIN);
export const isAdmin = (req) => Boolean(ADMIN) && timingSafeEqual(digest(req.headers['x-admin-key'] ?? ''), digest(ADMIN));

export function body(req) {
  if (typeof req.body !== 'string') return req.body ?? null;
  try { return JSON.parse(req.body); } catch { return null; }
}
