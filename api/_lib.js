// Shared by the Vercel functions (files starting with _ are not routes): the Upstash store and the admin check.
import { createHash, timingSafeEqual } from 'node:crypto';

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const ADMIN = process.env.ADMIN_PASSWORD;

// The local server (scripts/serve.js) hands in an in-memory store so the account functions run without Upstash.
let local = null;
export const useLocalStore = (run) => { local = run; };
export const storeReady = () => Boolean(local || (URL_ && TOKEN));

export async function redis(commands) {
  if (!commands.length) return []; // Upstash refuses an empty pipeline (an empty leaderboard asks for no details)
  if (local) return commands.map((c) => local(c));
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

// Who is sending, for hourly limits only: a hash of the address, never stored with anything the player sent.
export const sender = (req) => {
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
  return createHash('sha256').update(ip).digest('hex').slice(0, 16);
};

export function body(req) {
  if (typeof req.body !== 'string') return req.body ?? null;
  try { return JSON.parse(req.body); } catch { return null; }
}

// Cookies: Vercel parses them into req.cookies; the local server and the tests only pass the header.
export function cookies(req) {
  if (req.cookies && typeof req.cookies === 'object') return req.cookies;
  const out = {};
  for (const part of String(req.headers?.cookie ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) {
      try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* a cookie we didn't write */ }
    }
  }
  return out;
}
export const https = (req) => String(req.headers?.['x-forwarded-proto'] ?? '').split(',')[0].trim() === 'https';
// One Set-Cookie line. HttpOnly always: the page's scripts never see a session.
export const cookie = (req, name, value, maxAge) =>
  `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${https(req) ? '; Secure' : ''}`;
// A request that changes something must come from the game's own pages. SameSite=Lax already keeps the session cookie
// off other sites' form posts; this also turns away any cross-site request that carries an Origin.
export function sameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return true; // same-origin requests from browsers that omit it; a cross-site browser request always sends one
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
