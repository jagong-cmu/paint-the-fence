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
import { cleanPicks, publicDay, daySet, MAX_RANGE } from '../schedule.js';
import { BANK_KEY, decodeEdits, retired, nextEdit, saveCommands } from '../bank.js';
import { cleanEvent, eventCommands, statsQuery } from '../stats.js';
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
    return send(200, { day: b.day, picks });
  }
  if (req.method === 'DELETE') {
    const day = Number(p.day);
    if (!Number.isInteger(day) || day < 1) return send(400, { error: 'bad day' }); // as api/schedule.js
    picked.delete(day);
    return send(200, { day, picks: null });
  }
  return send(405, { error: 'method not allowed' });
}

// A tiny in-memory Redis for the stats stand-ins: just the commands stats.js uses, answering like Upstash.
const mem = new Map();
const get = (key, make) => (mem.has(key) ? mem.get(key) : (mem.set(key, make()), mem.get(key)));
function memRedis([cmd, key, ...a]) {
  switch (cmd) {
    case 'PFADD': get(key, () => new Set()).add(a[0]); return 1;
    case 'PFCOUNT': return new Set([key, ...a].flatMap((x) => [...(mem.get(x) ?? [])])).size;
    case 'HINCRBY': { const h = get(key, () => ({})); h[a[0]] = (h[a[0]] ?? 0) + Number(a[1]); return h[a[0]]; }
    case 'HGETALL': return Object.entries(mem.get(key) ?? {}).flat().map(String);
    case 'ZINCRBY': { const z = get(key, () => ({})); z[a[1]] = (z[a[1]] ?? 0) + Number(a[0]); return z[a[1]]; }
    case 'ZREVRANGE': return Object.entries(mem.get(key) ?? {}).sort((x, y) => y[1] - x[1]).slice(Number(a[0]), Number(a[1]) + 1).flat().map(String);
    case 'LPUSH': { const l = get(key, () => []); l.unshift(a[0]); return l.length; }
    case 'LTRIM': { const l = get(key, () => []); l.splice(Number(a[1]) + 1); return 'OK'; }
    case 'LRANGE': return (mem.get(key) ?? []).slice(Number(a[0]), Number(a[1]) + 1);
    case 'EXPIRE': return 1;
    case 'SADD': { const st = get(key, () => new Set()); const had = st.has(a[0]); st.add(a[0]); return had ? 0 : 1; }
    case 'SCARD': return (mem.get(key) ?? new Set()).size;
    case 'SMEMBERS': return [...(mem.get(key) ?? new Set())];
    case 'SISMEMBER': return (mem.get(key) ?? new Set()).has(a[0]) ? 1 : 0;
    case 'HSETNX': { const h = get(key, () => ({})); if (a[0] in h) return 0; h[a[0]] = a[1]; return 1; }
    case 'HSET': { const h = get(key, () => ({})); h[a[0]] = a[1]; return 1; }
    case 'SREM': { const st = get(key, () => new Set()); return st.delete(a[0]) ? 1 : 0; }
    case 'HDEL': { const h = get(key, () => ({})); const had = a[0] in h; delete h[a[0]]; return had ? 1 : 0; }
    default: throw new Error(`memRedis: ${cmd}`);
  }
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
