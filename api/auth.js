// Vercel function: optional player accounts. Nothing in the game needs one; an account keeps a player's stats and
// progress across devices, and will put them on the leaderboards.
//   GET  /api/auth                       -> { user | null, pending: { email, cmu } | null, providers: { google, cmu } }
//   GET  /api/auth?start=google|cmu&next=/path   -> off to Google (cmu: Andrew accounts only, through CMU's login page)
//   GET  /api/auth?code=…&state=…        -> Google's way back: signs in, links Google to the signed-in account, or asks
//                                           a new player to pick a username (?auth=choose on the game page)
//   POST /api/auth { action: 'signup', username, password }   -> new account with a password
//   POST /api/auth { action: 'login', username, password }
//   POST /api/auth { action: 'finish', username }             -> a new Google/Andrew player picks their username
//   POST /api/auth { action: 'cancel' }                       -> drop a Google sign-in that was waiting for a username
//   POST /api/auth { action: 'logout' }
//   POST /api/auth { action: 'delete', confirm: <username> }  -> the account and everything saved with it
// Sessions are a random token in an HttpOnly cookie; the store keeps only its hash. See accounts.js for the keys.
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { K, usernameKey, usernameProblem, passwordProblem, isCmuDomain } from '../accounts.js';
import { limitKey } from '../reports.js';
import { redis, storeReady, body, cookies, cookie, sameOrigin, sender } from './_lib.js';
import {
  hashPassword, checkPassword, startSession, clearCookie, currentUser, publicUser, toObject, token, tokenHash, newId,
  googleReady, googleUrl, googleClaims, safeNext, SESSION_COOKIE, PENDING_COOKIE, OAUTH_COOKIE, PENDING_TTL,
} from './_auth.js';

export const AUTH_PER_HOUR = 30; // sign-ups, sign-ins and username picks per address an hour
export const FAILS_PER_HOUR = 10; // wrong passwords per username an hour

const go = (res, location, setCookies = []) => {
  if (setCookies.length) res.setHeader('Set-Cookie', setCookies);
  res.statusCode = 302;
  res.setHeader('Location', location);
  return res.end();
};
const back = (next, code) => `${next}${next.includes('?') ? '&' : '?'}auth=${code}`;

async function limited(req) {
  const key = limitKey('auth', sender(req));
  const [n] = await redis([['INCR', key], ['EXPIRE', key, 3600]]);
  return n > AUTH_PER_HOUR;
}

// Claims a username for a new account. Returns the new uid, or null if someone has the name.
async function createUser(name, fields) {
  const uid = newId();
  const [ok] = await redis([['SET', K.username(name), uid, 'NX']]);
  if (!ok) return null;
  const flat = Object.entries({ name, created: Date.now(), ...fields }).flat().map(String);
  await redis([['HSET', K.user(uid), ...flat]]);
  return uid;
}

async function pendingSignIn(req) {
  const t = cookies(req)[PENDING_COOKIE];
  if (!t || t.length > 100) return null;
  const [raw] = await redis([['GET', K.pending(tokenHash(t))]]);
  try { return raw ? { ...JSON.parse(raw), key: K.pending(tokenHash(t)) } : null; } catch { return null; }
}

async function status(req, res) {
  const me = await currentUser(req);
  const pending = me ? null : await pendingSignIn(req);
  return res.status(200).json({
    user: me ? publicUser(me.uid, me.user) : null,
    pending: pending ? { email: pending.email, cmu: pending.cmu } : null,
    providers: { password: true, google: googleReady(), cmu: googleReady() },
  });
}

function start(req, res) {
  const provider = req.query.start === 'cmu' ? 'cmu' : 'google';
  const next = safeNext(req.query.next);
  if (!googleReady()) return go(res, back(next, 'unavailable'));
  const state = randomBytes(24).toString('base64url');
  const remember = Buffer.from(JSON.stringify({ state, provider, next })).toString('base64url');
  return go(res, googleUrl(req, { state, cmu: provider === 'cmu' }), [cookie(req, OAUTH_COOKIE, remember, 600)]);
}

async function callback(req, res) {
  let saved = {};
  try { saved = JSON.parse(Buffer.from(cookies(req)[OAUTH_COOKIE] ?? '', 'base64url').toString('utf8')); } catch { /* none */ }
  const next = safeNext(saved.next);
  const done = clearCookie(req, OAUTH_COOKIE);
  const fail = (code) => go(res, back(next, code), [done]);
  const a = Buffer.from(String(saved.state ?? ''));
  const b = Buffer.from(String(req.query.state ?? ''));
  if (!saved.state || a.length !== b.length || !timingSafeEqual(a, b)) return fail('error'); // not a sign-in this browser started
  if (req.query.error || !req.query.code) return fail('cancelled');

  let claims;
  try { claims = await googleClaims(req, String(req.query.code)); } catch { return fail('error'); }
  if (claims.email_verified === false) return fail('error');
  const cmu = isCmuDomain(claims.hd);
  if (saved.provider === 'cmu' && !cmu) return fail('not-cmu');

  const [linked] = await redis([['GET', K.google(claims.sub)]]);
  const me = await currentUser(req);
  const profile = ['email', String(claims.email ?? '').slice(0, 200), ...(cmu ? ['cmu', '1'] : [])];
  if (linked) { // a returning player
    if (me && me.uid !== linked) return fail('linked-elsewhere');
    await redis([['HSET', K.user(linked), ...profile]]);
    return go(res, back(next, 'signed-in'), [done, ...(me ? [] : [await startSession(req, linked)])]);
  }
  if (me) { // signed in with a password: add this Google (or Andrew) account to it, which also marks it CMU
    const [ok] = await redis([['SET', K.google(claims.sub), me.uid, 'NX']]);
    if (!ok) return fail('linked-elsewhere');
    await redis([['HSET', K.user(me.uid), 'google', claims.sub, ...profile], ['SADD', K.googles(me.uid), claims.sub]]);
    return go(res, back(next, 'linked'), [done]);
  }
  // New: hold the sign-in until they pick a username.
  const t = token();
  await redis([['SET', K.pending(tokenHash(t)), JSON.stringify({ sub: claims.sub, email: claims.email ?? '', cmu }), 'EX', PENDING_TTL]]);
  return go(res, back(next, 'choose'), [done, cookie(req, PENDING_COOKIE, t, PENDING_TTL)]);
}

const nameTaken = { error: 'That username is taken. Try another.', field: 'username' };

async function signup(req, res, b) {
  const problem = usernameProblem(b.username) || passwordProblem(b.password, b.username);
  if (problem) return res.status(400).json({ error: problem, field: usernameProblem(b.username) ? 'username' : 'password' });
  if (await limited(req)) return res.status(429).json({ error: 'Too many tries. Try again in an hour.' });
  const uid = await createUser(b.username, { pw: await hashPassword(b.password) });
  if (!uid) return res.status(409).json(nameTaken);
  res.setHeader('Set-Cookie', [await startSession(req, uid)]);
  const [flat] = await redis([['HGETALL', K.user(uid)]]);
  return res.status(200).json({ user: publicUser(uid, toObject(flat)) });
}

async function login(req, res, b) {
  const wrong = { error: 'Wrong username or password.' };
  if (typeof b.username !== 'string' || typeof b.password !== 'string' || b.username.length > 40 || b.password.length > 1000) return res.status(400).json(wrong);
  if (await limited(req)) return res.status(429).json({ error: 'Too many tries. Try again in an hour.' });
  const fails = limitKey('login-fail', usernameKey(b.username));
  const [uid, failed] = await redis([['GET', K.username(b.username)], ['GET', fails]]);
  if (Number(failed) >= FAILS_PER_HOUR) return res.status(429).json({ error: 'Too many wrong passwords for this account. Try again in an hour.' });
  const [flat] = uid ? await redis([['HGETALL', K.user(uid)]]) : [null];
  const user = toObject(flat);
  if (!(await checkPassword(b.password, user.pw))) {
    if (uid) await redis([['INCR', fails], ['EXPIRE', fails, 3600]]);
    return res.status(401).json(user.google && !user.pw ? { error: 'This account signs in with Google. Use the Google button.' } : wrong);
  }
  res.setHeader('Set-Cookie', [await startSession(req, uid)]);
  return res.status(200).json({ user: publicUser(uid, user) });
}

async function finish(req, res, b) {
  const pending = await pendingSignIn(req);
  if (!pending) return res.status(400).json({ error: 'That sign-in expired. Sign in with Google again.' });
  const problem = usernameProblem(b.username);
  if (problem) return res.status(400).json({ error: problem, field: 'username' });
  if (await limited(req)) return res.status(429).json({ error: 'Too many tries. Try again in an hour.' });
  const [already] = await redis([['GET', K.google(pending.sub)]]);
  if (already) return res.status(409).json({ error: 'This Google account already has a Mellion account. Sign in again.' });
  const uid = await createUser(b.username, { google: pending.sub, email: pending.email, ...(pending.cmu ? { cmu: '1' } : {}) });
  if (!uid) return res.status(409).json(nameTaken);
  const [ok] = await redis([['SET', K.google(pending.sub), uid, 'NX']]);
  if (!ok) { // the same Google account finished in another tab a moment ago
    await redis([['DEL', K.user(uid), K.username(b.username)]]);
    return res.status(409).json({ error: 'This Google account already has a Mellion account. Sign in again.' });
  }
  await redis([['DEL', pending.key], ['SADD', K.googles(uid), pending.sub]]);
  res.setHeader('Set-Cookie', [await startSession(req, uid), clearCookie(req, PENDING_COOKIE)]);
  const [flat] = await redis([['HGETALL', K.user(uid)]]);
  return res.status(200).json({ user: publicUser(uid, toObject(flat)) });
}

async function logout(req, res) {
  const me = await currentUser(req);
  if (me) await redis([['DEL', K.session(me.session)], ['SREM', K.sessions(me.uid), me.session]]);
  res.setHeader('Set-Cookie', [clearCookie(req, SESSION_COOKIE)]);
  return res.status(200).json({ user: null });
}

async function remove(req, res, b) {
  const me = await currentUser(req);
  if (!me) return res.status(401).json({ error: 'Not signed in.' });
  if (typeof b.confirm !== 'string' || usernameKey(b.confirm) !== usernameKey(me.user.name)) return res.status(400).json({ error: 'Type your username to confirm.', field: 'confirm' });
  const [sessions, days, googles] = await redis([['SMEMBERS', K.sessions(me.uid)], ['HGETALL', K.days(me.uid)], ['SMEMBERS', K.googles(me.uid)]]);
  const dayNums = Object.keys(toObject(days));
  await redis([
    ['DEL', K.user(me.uid), K.username(me.user.name), K.sessions(me.uid), K.googles(me.uid), K.days(me.uid), K.runs(me.uid), K.unlimited(me.uid), ...(sessions ?? []).map(K.session)],
    ...[...new Set([...(googles ?? []), me.user.google].filter(Boolean))].map((sub) => ['DEL', K.google(sub)]),
    ['ZREM', K.boardUnlimited, me.uid],
    ['ZREM', K.boardTotal, me.uid],
    ...dayNums.map((d) => ['ZREM', K.boardDay(d), me.uid]),
  ]);
  res.setHeader('Set-Cookie', [clearCookie(req, SESSION_COOKIE)]);
  return res.status(200).json({ user: null, deleted: true });
}

const ACTIONS = { signup, login, finish, logout, delete: remove, cancel: null };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  req.query ??= {};
  if (!storeReady()) {
    if (req.method === 'GET' && (req.query.start || req.query.code)) return go(res, back(safeNext(req.query.next), 'unavailable'));
    return res.status(503).json({ error: 'Accounts aren’t available right now.' });
  }
  try {
    if (req.method === 'GET') {
      if (req.query.code || req.query.error) return await callback(req, res);
      if (req.query.start) return start(req, res);
      return await status(req, res);
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'method not allowed' }); }
    if (!sameOrigin(req)) return res.status(403).json({ error: 'cross-site request' });
    const b = body(req);
    const action = b && typeof b === 'object' && Object.hasOwn(ACTIONS, b.action) ? b.action : null;
    if (!action) return res.status(400).json({ error: 'bad request' });
    if (action === 'cancel') {
      const pending = await pendingSignIn(req);
      if (pending) await redis([['DEL', pending.key]]);
      res.setHeader('Set-Cookie', [clearCookie(req, PENDING_COOKIE)]);
      return res.status(200).json({ pending: null });
    }
    return await ACTIONS[action](req, res, b);
  } catch {
    return res.status(502).json({ error: 'Accounts aren’t available right now. Try again in a bit.' });
  }
}
