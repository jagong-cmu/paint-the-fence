// Shared by api/auth.js and api/account.js (files starting with _ are not routes): passwords, sessions and Google.
// No libraries: node:crypto's scrypt for passwords, random tokens for sessions (only their hash is stored),
// and Google's OAuth code flow done by hand.
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { K } from '../accounts.js';
import { redis, cookies, cookie } from './_lib.js';

const scrypt = promisify(scryptCb);

// ---- Passwords: scrypt (N=16384, r=8, p=1), a fresh 16-byte salt each, stored as "s1$salt$hash" ----
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password.normalize('NFKC'), salt, 32);
  return `s1$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}
const DUMMY = 's1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
// Checks a password against what was stored, or against nothing (an unknown username) in the same time.
export async function checkPassword(password, stored) {
  const [v, salt, hash] = String(stored || DUMMY).split('$');
  if (v !== 's1' || !salt || !hash) return false;
  const want = Buffer.from(hash, 'base64url');
  const got = await scrypt(String(password).normalize('NFKC'), Buffer.from(salt, 'base64url'), want.length || 32);
  return Boolean(stored) && want.length === got.length && timingSafeEqual(want, got);
}

// ---- Sessions: a random token in an HttpOnly cookie; the store keeps only its SHA-256 ----
export const SESSION_COOKIE = 'mellion_session';
export const PENDING_COOKIE = 'mellion_pending';
export const OAUTH_COOKIE = 'mellion_oauth';
export const SESSION_DAYS = 60;
const SESSION_TTL = SESSION_DAYS * 86400;
export const PENDING_TTL = 15 * 60; // a Google sign-in has 15 minutes to pick a username
export const token = () => randomBytes(32).toString('base64url');
export const tokenHash = (t) => createHash('sha256').update(String(t)).digest('hex');
export const newId = () => randomBytes(9).toString('base64url');

// Starts a session for uid; returns the Set-Cookie line.
export async function startSession(req, uid) {
  const t = token();
  const h = tokenHash(t);
  await redis([['SET', K.session(h), uid, 'EX', SESSION_TTL], ['SADD', K.sessions(uid), h], ['EXPIRE', K.sessions(uid), SESSION_TTL]]);
  return cookie(req, SESSION_COOKIE, t, SESSION_TTL);
}
export const clearCookie = (req, name) => cookie(req, name, '', 0);

// The signed-in user for this request: { uid, user } (user is the stored hash as an object), or null.
export async function currentUser(req) {
  const t = cookies(req)[SESSION_COOKIE];
  if (!t || t.length > 100) return null;
  const h = tokenHash(t);
  const [uid] = await redis([['GET', K.session(h)]]);
  if (!uid) return null;
  const [flat] = await redis([['HGETALL', K.user(uid)]]);
  const user = toObject(flat);
  return user.name ? { uid, user, session: h } : null; // a session left over from a deleted account
}
export function toObject(flat) {
  if (!flat) return {};
  if (!Array.isArray(flat)) return flat;
  const o = {};
  for (let i = 0; i + 1 < flat.length; i += 2) o[flat[i]] = flat[i + 1];
  return o;
}
// What the player's own page is told about their account. (The leaderboard will show only username and the CMU mark.)
export const publicUser = (uid, u) => ({
  id: uid,
  username: u.name,
  cmu: u.cmu === '1',
  google: Boolean(u.google),
  password: Boolean(u.pw),
  email: u.email || null,
  created: Number(u.created) || null,
});

// ---- Google (and Andrew accounts, which are Google Workspace accounts signed in through CMU's login page) ----
const GOOGLE_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_SECRET = process.env.GOOGLE_CLIENT_SECRET;
export const googleReady = () => Boolean(GOOGLE_ID && GOOGLE_SECRET);

// Where Google sends the player back: this function's own URL. AUTH_ORIGIN pins it (e.g. https://mellion.fun) when the
// host a request arrived on isn't one registered with Google.
export function redirectUri(req) {
  const origin = process.env.AUTH_ORIGIN
    || `${String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim() || 'http'}://${req.headers['x-forwarded-host'] ?? req.headers.host}`;
  return `${origin.replace(/\/$/, '')}/api/auth`;
}

export function googleUrl(req, { state, cmu }) {
  const p = new URLSearchParams({
    client_id: GOOGLE_ID,
    redirect_uri: redirectUri(req),
    response_type: 'code',
    scope: 'openid email',
    state,
    prompt: 'select_account',
  });
  // hd asks Google to offer Andrew accounts only; the callback still checks the hd claim, since a hint can be removed.
  if (cmu) p.set('hd', 'andrew.cmu.edu');
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

// Trades the code for Google's id_token and returns its claims. The token comes straight from Google over TLS in answer
// to our client secret, so (OpenID Connect Core 3.1.3.7) its signature needn't be checked again; its fields still are.
export async function googleClaims(req, code) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: GOOGLE_ID, client_secret: GOOGLE_SECRET, redirect_uri: redirectUri(req), grant_type: 'authorization_code' }),
  });
  if (!res.ok) throw new Error(`google answered ${res.status}`);
  const { id_token: idToken } = await res.json();
  const claims = JSON.parse(Buffer.from(String(idToken).split('.')[1] ?? '', 'base64url').toString('utf8'));
  const issuer = ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss);
  if (!issuer || claims.aud !== GOOGLE_ID || !(claims.exp * 1000 > Date.now()) || !claims.sub) throw new Error('bad id_token');
  return claims;
}

// The page to come back to after signing in: only this site's own game pages.
export function safeNext(next) {
  const s = typeof next === 'string' ? next : '/';
  return /^\/(\?(unlimited|day=\d{1,5}))?$/.test(s) ? s : '/';
}
