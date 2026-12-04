// Tiny static server for local play and e2e tests: `node scripts/serve.js [port]`.
// It also stands in for the score API (api/scores.js on Vercel), keeping counts in memory:
// they last until the server stops and only ever include games played against this server.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bucketOf, distribution, validSubmission } from '../scores.js';
import { dayNumber } from '../logic.js';
import { cleanReport } from '../reports.js';
import PROMPTS from '../prompts.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.argv[2]) || 8080;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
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
  try { sub = JSON.parse(body); } catch { sub = {}; }
  if (!validSubmission(sub.day, sub.score, dayNumber(new Date()))) return send(400, { error: 'bad submission' });
  const counts = days.get(sub.day) ?? {};
  counts[bucketOf(sub.score)] = (counts[bucketOf(sub.score)] ?? 0) + 1;
  days.set(sub.day, counts);
  return send(200, distribution(counts));
}

// Stand-in for api/reports.js: keeps reports in memory, and (local only) lists them on GET.
const reportList = [];
const QUESTIONS = new Set(PROMPTS.map((p) => p.q));
async function reports(req, res) {
  const send = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
  if (req.method === 'GET') return send(200, reportList);
  if (req.method !== 'POST') return send(405, { error: 'method not allowed' });
  let body = '';
  for await (const chunk of req) body += chunk;
  let parsed;
  try { parsed = JSON.parse(body); } catch { parsed = null; }
  const report = cleanReport(parsed, QUESTIONS);
  if (!report) return send(400, { error: 'bad report' });
  reportList.unshift(report);
  console.log(`report: ${report.kind} · ${report.q} · ${report.answer} ${report.note}`);
  return send(200, { ok: true });
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/scores') return scores(req, res, url);
  if (url.pathname === '/api/reports') return reports(req, res);
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^[/\\]+/, '');
  if (path.startsWith('..')) return res.writeHead(403).end();
  const file = path || 'index.html';
  try {
    const body = await readFile(join(root, file));
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => console.log(`Mellion on http://localhost:${port}`));
