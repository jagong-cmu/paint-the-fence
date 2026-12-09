// Applies decisions made on the Mellion review board (research/review-board.html) to the repo.
// 1. Claude dumps the board's "reviews" collection to JSON files (ArtifactData list with out_dir).
// 2. node scripts/apply-review.js <dir-with-review-json-files> [--promote]
//    - live prompts: edits are written straight into prompts.js (cut = removed from the bank)
//    - researched prompts: tiers, removals, additions and notes go into research/db as human* fields
//    - --promote: researched prompts marked Keep are added to prompts.js (or merged into the live
//      prompt they expand) and marked "shipped"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIER_ORDER } from '../logic.js';
import { loadDb, finalTier, validate } from './research-db.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BOARD = 'https://claude.ai/artifact/3QsY2AHttFUqMAirj8j5o4';
const slug = (q) => 'live-' + q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const quote = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const [dir, ...flags] = process.argv.slice(2);
if (!dir) throw new Error('usage: node scripts/apply-review.js <dir> [--promote]');
const promote = flags.includes('--promote');

const reviews = {};
for (const f of fs.readdirSync(dir, { recursive: true })) {
  if (!String(f).endsWith('.json')) continue;
  const doc = JSON.parse(fs.readFileSync(path.join(dir, String(f)), 'utf8'));
  reviews[path.basename(String(f), '.json')] = doc.data ?? doc;
}

const { default: LIVE } = await import(`../prompts.js?${Date.now()}`);
let bank = LIVE.map((p) => ({ ...p }));
const log = [];

// ---- live prompts ----
for (const p of [...bank]) {
  const r = reviews[slug(p.q)];
  if (!r) continue;
  if (r.decision === 'cut') { bank = bank.filter((x) => x !== p); log.push(`cut live: ${p.q}`); continue; }
  const next = { q: r.q || p.q };
  if (r.scope === 'pgh') next.pgh = true;
  for (const t of TIER_ORDER) next[t] = [];
  for (const a of r.answers) if (!a.x) next[a.t].push([a.c, ...(a.a || [])].join('|'));
  if (next.scotty.length !== 1) log.push(`WARNING ${p.q}: ${next.scotty.length} gems; keeping the first, others → tenured`);
  next.tenured.push(...next.scotty.slice(1));
  next.scotty = next.scotty[0] ?? p.scotty;
  if (!next.freshman.length) log.push(`WARNING ${next.q}: no Plaid (freshman) answer left; npm test will fail until one is added on the board`);
  for (const t of TIER_ORDER) if (Array.isArray(next[t]) && !next[t].length) delete next[t];
  Object.keys(p).forEach((k) => delete p[k]);
  Object.assign(p, next);
  log.push(`edited live: ${p.q}`);
}

// ---- researched prompts ----
const dbs = loadDb();
for (const { data } of dbs) {
  for (const p of data.prompts) {
    const r = reviews[p.id];
    if (!r) continue;
    p.q = r.q || p.q;
    p.status = r.decision === 'keep' ? 'ready' : r.decision === 'cut' ? 'rejected' : p.status === 'shipped' ? 'shipped' : 'proposed';
    if (r.note) p.reviewNote = r.note;
    if (r.scope === 'pgh') p.scope = 'pgh'; else delete p.scope;
    // Fixes the reviewer unticked on the board are kept but marked, so apply-suggestions skips them.
    const off = new Set(r.fixesOff || []);
    (p.retierSuggestions || []).forEach((s, i) => { if (off.has('r' + i)) s.humanReject = true; else delete s.humanReject; });
    (p.aliasSuggestions || []).forEach((s, i) => { if (off.has('s' + i)) s.humanReject = true; else delete s.humanReject; });
    for (const ra of r.answers) {
      const i = /^a\d+$/.test(ra.id) ? +ra.id.slice(1) : -1;
      let a = p.answers[i];
      if (!a) {
        a = { canonical: ra.c, aliases: ra.a || [], verification: 'single-source', prevalence: {}, suggestedTier: ra.t,
          tierRationale: 'Added by a reviewer on the review board.', evidence: [{ url: BOARD, type: 'reviewer', date: new Date().toISOString().slice(0, 10), note: 'added by reviewer' }],
          humanTier: null, humanStatus: 'verified', humanNotes: ra.n || 'added by reviewer' };
        p.answers.push(a);
      }
      a.canonical = ra.c; a.aliases = ra.a || [];
      a.humanTier = ra.t !== a.suggestedTier ? ra.t : null;
      a.humanStatus = ra.x ? 'reject' : a.humanStatus === 'reject' ? null : a.humanStatus;
      if (ra.n) a.humanNotes = ra.n;
    }
    const gem = p.answers.find((a) => a.humanStatus !== 'reject' && finalTier(a) === 'scotty');
    if (gem) p.gem = gem.canonical;
    log.push(`reviewed research: ${p.id} (${p.status})`);

    if (promote && p.status === 'ready') {
      const keep = p.answers.filter((a) => (a.humanStatus || a.verification) !== 'reject' && (a.humanStatus === 'verified' || (!a.humanStatus && a.verification === 'verified')));
      const target = p.existingPrompt && bank.find((x) => x.q === p.existingPrompt);
      if (p.existingPrompt && !target) { log.push(`SKIP ${p.id}: live prompt "${p.existingPrompt}" not found`); continue; }
      const dest = target || { q: p.q, ...(p.scope === 'pgh' ? { pgh: true } : {}) };
      for (const a of keep) {
        let t = finalTier(a);
        if (t === 'scotty' && dest.scotty) t = 'tenured'; // a merge never replaces the live gem; do that on the board
        const entry = [a.canonical, ...(a.aliases || [])].join('|');
        if (t === 'scotty') dest.scotty = entry; else (dest[t] ??= []).push(entry);
      }
      if (!target) bank.push(dest);
      p.status = 'shipped';
      log.push(`promoted: ${p.id} → ${target ? 'merged into ' + target.q : 'new prompt'} (${keep.length} answers)`);
    }
  }
}

// ---- write ----
const head = fs.readFileSync(path.join(ROOT, 'prompts.js'), 'utf8').split('export default [')[0];
const body = bank.map((p) => {
  const lines = [`  {`, `    q: ${quote(p.q)},`];
  if (p.pgh) lines.push(`    pgh: true,`);
  for (const t of TIER_ORDER) {
    if (t === 'scotty') lines.push(`    scotty: ${quote(p.scotty)},`);
    else if (p[t]?.length) lines.push(`    ${t}: [${p[t].map(quote).join(', ')}],`);
  }
  return lines.concat('  },').join('\n');
}).join('\n');
fs.writeFileSync(path.join(ROOT, 'prompts.js'), `${head}export default [\n${body}\n];\n`);
for (const { file, data } of dbs) fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(log.join('\n') || 'no reviews to apply');
const errors = validate();
if (errors.length) console.log(`\nresearch db problems:\n  ${errors.join('\n  ')}`);
console.log('\nNext: npm test (and npm run test:e2e if the prompt count changed), then node scripts/review-data.js and republish the board.');
