// Tiny static server for local play and e2e tests: `node scripts/serve.js [port]`.
// It also stands in for the score API (api/scores.js on Vercel), keeping counts in memory:
// they last until the server stops and only ever include games played against this server.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bucketOf, distribution, validSubmission } from '../scores.js';
import { dayNumber } from '../logic.js';
import { cleanReport, cleanSuggestion, rateKey, SUGGEST_PER_HOUR, limitKey, REPORTS_PER_HOUR, EVENTS_PER_HOUR } from '../reports.js';
import { listed, SHOW, sender } from '../api/reports.js';
import PROMPTS from '../prompts.js';
import { cleanPicks, publicDay, daySet, MAX_RANGE, scheduleKey } from '../schedule.js';
import { BANK_KEY, decodeEdits, retired, nextEdit, saveCommands, bulkEdits } from '../bank.js';
import { cleanEvent, eventCommands, statsQuery } from '../stats.js';
import { createMemRedis } from '../api/_mem-redis.js';
import { useLocalStore } from '../api/_lib.js';
import auth from '../api/auth.js';
import account from '../api/account.js';
import leaderboard from '../api/leaderboard.js';
import { LEARN_AT, LEARNED_KEY, CANDIDATES_KEY, BLOCKED_KEY, learnable, learnCommands, promoteCheck, promoteCommands, learnedList, removeCommands, cleanAdd, addCommands } from '../learned.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.argv[2]) || 8080;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
const days = new Map(); // day -> { bucket: count }

async function scores(req, res, url) {
  const send = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
  if (req.method === 'GET') {
    const day = Number(url.searchParams.get('day'));
    return Number.isInteger(day) && day >= 1 ? send(200, distribution(days.get(day))) : send(400, { error: 'bad day' });
  }
  if (req.method !== 'POST') return send(405, { error: 'method not allowed' });
  let body = '';
  for await (const chunk of req) body += chunk;
  let sub;
  try { sub = JSON.parse(body); } catch { sub = null; }
  sub = sub && typeof sub === 'object' ? sub : {}; // "null" or a bare string is a bad submission, not a crash
  if (!validSubmission(sub.day, sub.score, dayNumber(new Date()))) return send(400, { error: 'bad submission' });
  const counts = days.get(sub.day) ?? {};
  counts[bucketOf(sub.score)] = (counts[bucketOf(sub.score)] ?? 0) + 1;
  days.set(sub.day, counts);
  return send(200, distribution(counts));
}

// Stand-in for api/reports.js: keeps reports (and, with ?list=suggestions, the suggestion box) in memory as the
// stored strings; GET and DELETE need the admin password. Suggestions are limited per sender per hour, as on Vercel.
const reportList = [];
const suggestionList = [];
const suggestRate = new Map(); // rateKey -> count
const rates = new Map(); // limitKey -> count, for reports and events (as api/reports.js and api/event.js)
const over = (what, req, max) => { const k = limitKey(what, sender(req)); rates.set(k, (rates.get(k) ?? 0) + 1); return rates.get(k) > max; };
const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
async function reports(req, res, url) {
  const send = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return send(405, { error: 'method not allowed' });
  if (req.method !== 'POST' && req.headers['x-admin-key'] !== ADMIN) return send(401, { error: 'wrong password' });
  const suggestions = url.searchParams.get('list') === 'suggestions';
  const list = suggestions ? suggestionList : reportList;
  if (req.method === 'GET') return send(200, { [suggestions ? 'suggestions' : 'reports']: listed(list.slice(0, SHOW)), total: list.length });
  let body = '';
  for await (const chunk of req) body += chunk;
  let parsed;
  try { parsed = JSON.parse(body); } catch { parsed = null; }
  if (req.method === 'DELETE') {
    const i = typeof parsed?.raw === 'string' ? list.indexOf(parsed.raw) : -1;
    if (i >= 0) list.splice(i, 1);
    return send(200, { removed: i >= 0 ? 1 : 0 });
  }
  if (suggestions) {
    const s = cleanSuggestion(parsed);
    if (!s) return send(400, { error: 'bad suggestion' });
    const rate = rateKey(sender(req));
    suggestRate.set(rate, (suggestRate.get(rate) ?? 0) + 1);
    if (suggestRate.get(rate) > SUGGEST_PER_HOUR) return send(429, { error: 'too many suggestions, try again later' });
    suggestionList.unshift(JSON.stringify(s));
    console.log(`suggestion: ${s.kind} · ${s.message.slice(0, 80)}`);
    return send(200, { ok: true });
  }
  const report = cleanReport(parsed, QUESTIONS);
  if (!report) return send(400, { error: 'bad report' });
  if (over('report', req, REPORTS_PER_HOUR)) return send(429, { error: 'too many reports, try again later' });
  reportList.unshift(JSON.stringify(report));
  console.log(`report: ${report.kind} · ${report.q} · ${report.answer} ${report.note}`);
  return send(200, { ok: true });
}

// Stand-in for api/schedule.js: picks kept in memory; the admin password is ADMIN_PASSWORD, or "local".
const picked = new Map(); // day -> [q...]
const ADMIN = process.env.ADMIN_PASSWORD || 'local';
async function schedule(req, res, url) {
  const send = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
  const p = Object.fromEntries(url.searchParams);
  if (req.method !== 'GET' || p.check || p.from) {
    if (req.headers['x-admin-key'] !== ADMIN) return send(401, { error: 'wrong password' });
    if (p.check) return send(200, { ok: true, store: true });
  }
  if (req.method === 'GET' && p.from) {
    const from = Number(p.from);
    const to = Number(p.to);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from || to - from >= MAX_RANGE) return send(400, { error: 'bad range' });
    return send(200, { days: Object.fromEntries([...picked].filter(([d]) => d >= from && d <= to)) });
  }
  if (req.method === 'GET') {
    const day = Number(p.day);
    return publicDay(day, dayNumber(new Date())) ? send(200, { day, picks: picked.get(day) ?? null, set: daySet(PROMPTS, day, Object.fromEntries(picked), retired(bankEdits())) }) : send(400, { error: 'bad day' });
  }
  if (req.method === 'POST') {
    let body = '';
    for await (const chunk of req) body += chunk;
    let b;
    try { b = JSON.parse(body); } catch { b = null; }
    b = b && typeof b === 'object' ? b : {};
    const picks = cleanPicks(b.picks, QUESTIONS);
    if (!Number.isInteger(b.day) || b.day < 1 || !picks) return send(400, { error: 'bad picks' });
    picked.set(b.day, picks);
    memRedis(['SET', scheduleKey(b.day), JSON.stringify(picks)]); // where api/account.js looks, to judge a day again
    return send(200, { day: b.day, picks });
  }
  if (req.method === 'DELETE') {
    const day = Number(p.day);
    if (!Number.isInteger(day) || day < 1) return send(400, { error: 'bad day' }); // as api/schedule.js
    picked.delete(day);
    memRedis(['DEL', scheduleKey(day)]);
    return send(200, { day, picks: null });
  }
  return send(405, { error: 'method not allowed' });
}

// The in-memory Redis (api/_mem-redis.js) behind the stats stand-ins, and handed to the real account functions
// (api/auth.js, api/account.js), which run here unchanged. Accounts last until the server stops.
const memRedis = createMemRedis();
useLocalStore(memRedis);
// Runs a Vercel function on a plain Node request: the query, a parsed JSON body, and res.status().json().
async function vercel(handler, req, res, url) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  req.query = Object.fromEntries(url.searchParams);
  try { req.body = raw ? JSON.parse(raw) : undefined; } catch { req.body = raw; }
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify(b)); };
  return handler(req, res);
}

// FAKE_GOOGLE=1: sign in without Google, for local play and the e2e tests (playwright.config.js turns it on).
// Sign-in goes to /fake-google instead of accounts.google.com: type any email (an @andrew.cmu.edu one counts as an
// Andrew account) and it comes back to /api/auth exactly as Google would, through the real callback. The token
// exchange is answered here too. Only this local server can do this: it is not part of what Vercel runs.
const FAKE_GOOGLE = process.env.FAKE_GOOGLE === '1';
if (FAKE_GOOGLE) {
  process.env.GOOGLE_CLIENT_ID ||= 'fake-client';
  process.env.GOOGLE_CLIENT_SECRET ||= 'fake-secret';
  const real = globalThis.fetch;
  globalThis.fetch = async (u, init) => {
    if (String(u) !== 'https://oauth2.googleapis.com/token') return real(u, init);
    const claims = JSON.parse(Buffer.from(new URLSearchParams(String(init.body)).get('code') ?? '', 'base64url').toString() || '{}');
    const token = Buffer.from(JSON.stringify({ iss: 'https://accounts.google.com', aud: process.env.GOOGLE_CLIENT_ID, exp: Date.now() / 1000 + 600, email_verified: true, ...claims })).toString('base64url');
    return new Response(JSON.stringify({ id_token: `h.${token}.s` }), { headers: { 'Content-Type': 'application/json' } });
  };
}
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function fakeGoogle(req, res, url) {
  const q = url.searchParams;
  const email = (q.get('email') ?? '').trim().toLowerCase();
  if (email) { // back to the game, as Google would
    const hd = email.endsWith('@andrew.cmu.edu') ? { hd: 'andrew.cmu.edu' } : {};
    const code = Buffer.from(JSON.stringify({ sub: `fake-${email}`, email, ...hd })).toString('base64url');
    return res.writeHead(302, { Location: `/api/auth?code=${code}&state=${encodeURIComponent(q.get('state') ?? '')}` }).end();
  }
  const andrew = q.get('hd') === 'andrew.cmu.edu';
  res.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!DOCTYPE html><title>Fake Google sign-in</title>
<h1>Fake Google sign-in (local only)</h1><p>${andrew ? 'Andrew ID button: use an @andrew.cmu.edu address.' : 'Any email.'}</p>
<form><input type="hidden" name="state" value="${esc(q.get('state') ?? '')}">
<input name="email" type="email" required placeholder="${andrew ? 'you@andrew.cmu.edu' : 'you@gmail.com'}" autofocus>
<button>Sign in</button></form>`);
}
async function event(req, res) {
  let body = '';
  for await (const chunk of req) body += chunk;
  let e;
  try { e = JSON.parse(body); } catch { e = null; }
  const ev = cleanEvent(e, QUESTIONS);
  if (!ev) return res.writeHead(400).end();
  if (over('event', req, EVENTS_PER_HOUR)) return res.writeHead(429).end();
  const base = eventCommands(ev, dayNumber(new Date()), Date.now());
  const out = [...base, ...learnCommands(ev)].map(memRedis);
  if (learnable(ev) && out[base.length + 1] >= LEARN_AT && !promoteCheck(ev).map(memRedis)[0]) promoteCommands(ev).forEach(memRedis);
  return res.writeHead(204).end();
}
async function learned(req, res, url) {
  const send = (status, b) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(b === undefined ? undefined : JSON.stringify(b));
  const admin = req.headers['x-admin-key'] != null;
  if (admin && req.headers['x-admin-key'] !== ADMIN) return send(401, { error: 'wrong password' });
  const list = () => learnedList(memRedis(['HGETALL', LEARNED_KEY]));
  if (req.method === 'GET') {
    if (!admin) return send(200, { answers: list().map(({ q, a, tier }) => ({ q, a, tier })) });
    return send(200, { answers: list(), candidates: learnedList(memRedis(['HGETALL', CANDIDATES_KEY])).map(({ q, a, key }) => ({ q, a, key })), blocked: memRedis(['SMEMBERS', BLOCKED_KEY]) });
  }
  if (req.method === 'POST' && admin) {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let b;
    try { b = JSON.parse(raw); } catch { b = null; }
    const add = cleanAdd(b, QUESTIONS);
    if (!add) return send(400, { error: 'bad answer' });
    addCommands(add).forEach(memRedis);
    return send(200, add);
  }
  if (req.method === 'DELETE' && admin) {
    const key = url.searchParams.get('key') ?? '';
    if (!key || key.length > 400) return send(400, { error: 'bad key' }); // as api/learned.js
    removeCommands(key).forEach(memRedis);
    return send(204);
  }
  return send(admin ? 405 : 401, { error: 'not allowed' });
}
// Stand-in for api/bank.js: the admin's edits to the question bank, in the in-memory store.
const bankEdits = () => decodeEdits(memRedis(['HGETALL', BANK_KEY]));
async function bank(req, res) {
  const send = (status, b) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(b));
  const admin = req.headers['x-admin-key'] != null;
  if (admin && req.headers['x-admin-key'] !== ADMIN) return send(401, { error: 'wrong password' });
  if (req.method === 'GET') return send(200, { edits: bankEdits() });
  if (req.method !== 'POST' || !admin) return send(admin ? 405 : 401, { error: 'not allowed' });
  let raw = '';
  for await (const chunk of req) raw += chunk;
  let b;
  try { b = JSON.parse(raw); } catch { b = null; }
  if (Array.isArray(b?.qs)) { // many at once, as api/bank.js
    const bulk = bulkEdits(b, new Map(PROMPTS.map((p) => [p.q, p])), bankEdits(), dayNumber(new Date()));
    if (bulk.error) return send(400, { error: bulk.error });
    bulk.changes.flatMap(saveCommands).forEach(memRedis);
    return send(200, bulk);
  }
  const next = nextEdit(b, PROMPTS.find((p) => p.q === b?.q), bankEdits()[b?.q], dayNumber(new Date()));
  if (next.error) return send(400, { error: next.error });
  saveCommands(next).forEach(memRedis);
  return send(200, next);
}
function stats(req, res, url) {
  const send = (status, b) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(b));
  if (req.headers['x-admin-key'] !== ADMIN) return send(401, { error: 'wrong password' });
  const query = statsQuery(Object.fromEntries(url.searchParams), dayNumber(new Date())); // the same query shapes as api/stats.js
  if (query.error) return send(400, { error: query.error });
  return send(200, query.build(query.commands.map(memRedis)));
}

// One bad request must never take the server (and an e2e run) down with it.
createServer((req, res) => handle(req, res).catch((e) => {
  console.error(e);
  if (!res.headersSent) res.writeHead(500);
  res.end();
})).listen(port, () => console.log(`Mellion on http://localhost:${port}`));

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/scores') return scores(req, res, url);
  if (url.pathname === '/api/reports') return reports(req, res, url);
  if (url.pathname === '/api/schedule') return schedule(req, res, url);
  if (url.pathname === '/api/event') return event(req, res);
  if (url.pathname === '/api/stats') return stats(req, res, url);
  if (url.pathname === '/api/learned') return learned(req, res, url);
  if (url.pathname === '/api/bank') return bank(req, res);
  if (url.pathname === '/api/auth') {
    if (FAKE_GOOGLE) { // send the browser to /fake-google instead of Google
      const setHeader = res.setHeader.bind(res);
      res.setHeader = (k, v) => setHeader(k, k.toLowerCase() === 'location' && String(v).startsWith('https://accounts.google.com/') ? `/fake-google?${new URL(v).searchParams}` : v);
    }
    return vercel(auth, req, res, url);
  }
  if (FAKE_GOOGLE && url.pathname === '/fake-google') return fakeGoogle(req, res, url);
  if (url.pathname === '/api/account') return vercel(account, req, res, url);
  if (url.pathname === '/api/leaderboard') return vercel(leaderboard, req, res, url);
  let path;
  try { path = normalize(decodeURIComponent(url.pathname)).replace(/^[/\\]+/, ''); } catch { return res.writeHead(400).end('bad path'); }
  if (path.startsWith('..')) return res.writeHead(403).end();
  const file = path || 'index.html';
  try {
    const body = await readFile(join(root, file));
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}
