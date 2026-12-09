// Replays every answer the live store logged through the current matcher (logic.js), with the
// learned answers merged in as the game does, to check a change to matching against what players
// really typed:
//   - bounces and timeouts the matcher would now accept, and what as (read these: are they right?)
//   - logged hits that would now score a different answer, or none
//   - the bounces still missed that it now calls vague ("More than one answer fits")
//   KV_REST_API_URL=... KV_REST_API_TOKEN=... node scripts/autocorrect-report.js
// (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_READ_ONLY_TOKEN: it only reads.
// `vercel env pull` puts them in .env.local.) Typed text is kept for KEEP_DAYS (stats.js), top answers only.
import PROMPTS from '../prompts.js';
import { judge } from '../logic.js';
import { learnedList, mergeLearned, LEARNED_KEY } from '../learned.js';

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_READ_ONLY_TOKEN ?? process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url || !token) throw new Error('set KV_REST_API_URL and KV_REST_API_TOKEN (see the comment at the top)');
async function redis(commands) {
  const res = await fetch(`${url}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(commands) });
  if (!res.ok) throw new Error(`store answered ${res.status}`);
  return (await res.json()).map((r) => r.result);
}

const keys = [];
let cursor = '0';
do {
  const [[next, found]] = await redis([['SCAN', cursor, 'MATCH', 'mellion:stats:*', 'COUNT', 1000]]);
  cursor = next;
  keys.push(...found.filter((k) => /:(typed|bounced)$/.test(k)));
} while (cursor !== '0');
const [learned, ...sets] = await redis([['HGETALL', LEARNED_KEY], ...keys.map((k) => ['ZRANGE', k, 0, -1, 'WITHSCORES'])]);

const prompts = PROMPTS.map((p) => structuredClone(p));
mergeLearned(prompts, learnedList(learned));
const byQ = new Map(prompts.map((p) => [p.q, p]));

const SEP = '\u0001';
const tally = new Map(); // q + text -> { q, text, hit, failed }
keys.forEach((k, i) => {
  const flat = sets[i] ?? [];
  for (let j = 0; j < flat.length; j += 2) {
    const [q, text, result] = flat[j].split(SEP);
    const t = tally.get(q + SEP + text) ?? tally.set(q + SEP + text, { q, text, hit: 0, failed: 0, tiers: new Set() }).get(q + SEP + text);
    if (k.endsWith('bounced') || result === 'miss') t.failed += Number(flat[j + 1]);
    else { t.hit += Number(flat[j + 1]); t.tiers.add(result); }
  }
});

const accepted = [];
const changed = [];
const vague = [];
let failed = 0;
for (const t of tally.values()) {
  const p = byQ.get(t.q);
  if (!p) continue;
  const now = judge(p, t.text);
  if (t.hit && !(now.tier && t.tiers.has(now.tier))) changed.push(`${t.q}: "${t.text}" (scored ${[...t.tiers].join('/')}) → ${now.tier ? `${now.answer} (${now.tier})` : 'miss'}`);
  if (!t.failed) continue;
  failed += t.failed;
  if (now.tier) accepted.push([t.failed, `${t.q}: "${t.text}" → ${now.answer} (${now.tier})`]);
  else if (now.vague) vague.push([t.failed, `${t.q}: "${t.text}"`]);
}
const list = (rows) => rows.sort((a, b) => b[0] - a[0]).map(([n, s]) => `  ${String(n).padStart(3)}× ${s}`).join('\n');
const sum = (rows) => rows.reduce((n, [c]) => n + c, 0);
console.log(`${failed} bounced or timed-out answers logged in ${keys.length / 2} days.`);
console.log(`\nNow accepted: ${sum(accepted)} (check each one is right)\n${list(accepted)}`);
console.log(`\nStill missed, but now "be more specific": ${sum(vague)}\n${list(vague)}`);
console.log(`\nLogged hits that would score differently: ${changed.length}\n${changed.map((s) => `  ${s}`).join('\n')}`);
