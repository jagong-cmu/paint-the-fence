// Downloads player reports from the live store and writes research/reports.json, grouped by prompt.
//   KV_REST_API_URL=... KV_REST_API_TOKEN=... node scripts/pull-reports.js
// (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN; `vercel env pull` puts them in .env.local)
// Running against the local server instead: node scripts/pull-reports.js --local [port]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KINDS } from '../reports.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
let reports;
if (args[0] === '--local') {
  const r = await fetch(`http://localhost:${Number(args[1]) || 8080}/api/reports`);
  reports = await r.json();
} else {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('set KV_REST_API_URL and KV_REST_API_TOKEN (see the comment at the top)');
  const r = await fetch(`${url}/lrange/mellion:reports/0/-1`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`store answered ${r.status}`);
  reports = (await r.json()).result.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}

// Group by prompt, then by what was said, so ten people suggesting the same answer read as one line with a count.
const byPrompt = {};
for (const r of reports) {
  const p = (byPrompt[r.q] ??= {});
  const k = `${r.kind}\u0000${r.answer.toLowerCase()}`;
  const g = (p[k] ??= { kind: r.kind, answer: r.answer, count: 0, notes: [], last: r.at });
  g.count++;
  if (r.note) g.notes.push(r.note);
  if (r.at > g.last) g.last = r.at;
}
const out = Object.entries(byPrompt)
  .map(([q, groups]) => ({ q, total: Object.values(groups).reduce((n, g) => n + g.count, 0), items: Object.values(groups).sort((a, b) => b.count - a.count) }))
  .sort((a, b) => b.total - a.total);
fs.writeFileSync(path.join(ROOT, 'research', 'reports.json'), JSON.stringify({ pulledAt: new Date().toISOString(), count: reports.length, prompts: out }, null, 2) + '\n');

console.log(`${reports.length} reports on ${out.length} prompts → research/reports.json`);
for (const p of out.slice(0, 15)) {
  console.log(`\n${p.q} (${p.total})`);
  for (const g of p.items.slice(0, 8)) console.log(`  ${String(g.count).padStart(3)}× ${KINDS[g.kind]}${g.answer ? `: "${g.answer}"` : ''}${g.notes.length ? ` — ${g.notes[0].slice(0, 80)}` : ''}`);
}
