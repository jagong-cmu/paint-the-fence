// Mellion quality pipeline: decides which researched prompts and answers go live.
//
//   node scripts/pipeline.js            dry run: writes research/pipeline-report.md, changes nothing else
//   node scripts/pipeline.js --only x6,x7   consider only the runs with these category prefixes
//   node scripts/pipeline.js --apply    also writes prompts.js, marks shipped prompts, records retired ones
//   node scripts/pipeline.js --existing-only   ship answers to live prompts only; new prompts wait (they reshuffle the daily set)
//
// Gates
//   answer  : every answer a reviewer has not rejected; single-source and unverified ones ship one tier
//             rarer (research-db shippable / shipTier)
//   prompt  : a new prompt needs MIN_ANSWERS+ shippable answers, at least one Freshman answer
//             and exactly one One in a Mellion gem; rejected (cut) prompts never pass
//   merge   : an expansion's shippable answers merge into its live prompt; duplicates are skipped and
//             the live gem is kept (a second gem drops to Tenured)
//   bank    : every prompt in the game, live ones included, needs MIN_ANSWERS+ answers or it is retired
//             (saved to research/retired.json so it can be restored)
//   matching: aliases that would make two answers collide (same text, or one typo apart) are dropped
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIER_ORDER, entries, judge, norm } from '../logic.js';
import { loadDb, shippable, shipTier } from './research-db.js';

export const MIN_ANSWERS = 16; // "more than 15"
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const apply = process.argv.includes('--apply');
const oi = process.argv.indexOf('--only');
const existingOnly = process.argv.includes('--existing-only');
const only = oi >= 0 ? process.argv[oi + 1].split(',') : null; // category prefixes: other runs stay as they are
const status = (a) => a.humanStatus || a.verification;
const countOf = (p) => TIER_ORDER.reduce((n, t) => n + [].concat(p[t] ?? []).length, 0);
const quote = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const { default: LIVE } = await import(`../prompts.js?${Date.now()}`);
const bank = LIVE.map((p) => JSON.parse(JSON.stringify(p)));
const dbs = loadDb();
const report = { passed: [], merged: [], failed: [], retired: [], dropped: [] };

function keysOf(p) {
  return new Set(entries(JSON.parse(JSON.stringify(p))).map((e) => e.key));
}

// Add one answer string to a prompt unless any of its names is already taken there.
function addAnswer(p, tier, canonical, aliases) {
  const taken = keysOf(p);
  if (taken.has(norm(canonical))) return false;
  const names = [canonical, ...aliases.filter((a) => norm(a) && !taken.has(norm(a)))];
  const s = [...new Set(names)].join('|');
  if (tier === 'scotty') p.scotty = s;
  else (p[tier] ??= []).push(s);
  return true;
}

// Remove aliases (never a canonical name unless it is the only option) until no typo or duplicate collides.
// Works on and returns a copy: entries() caches per object, so every pass uses a fresh clone.
function deCollide(src) {
  let p = JSON.parse(JSON.stringify(src));
  for (let pass = 0; pass < 5; pass++) {
    p = JSON.parse(JSON.stringify(p));
    const all = entries(p);
    const seen = new Map();
    const bad = new Set();
    for (const e of all) {
      const prev = seen.get(e.key);
      if (prev && prev !== e.answer) bad.add(`${e.answer}\u0000${e.key}`);
      seen.set(e.key, e.answer);
    }
    const keys = new Set(all.map((e) => e.key));
    for (const e of all) {
      if (e.key.length < 6 || /\d/.test(e.key)) continue;
      for (const typo of [e.key.slice(0, -1), e.key.slice(0, 2) + e.key.slice(3)]) {
        const got = judge(p, typo);
        if (got.tier && got.answer !== e.answer && !keys.has(typo)) bad.add(`${e.answer}\u0000${e.key}`);
      }
    }
    if (!bad.size) return p;
    for (const item of bad) {
      const [answer, key] = item.split('\u0000');
      for (const t of TIER_ORDER) {
        const list = [].concat(p[t] ?? []);
        const i = list.findIndex((s) => s.split('|')[0] === answer);
        if (i < 0) continue;
        const names = list[i].split('|');
        const keep = names.filter((n, j) => j === 0 || norm(n) !== key);
        if (norm(names[0]) === key && names.length === 1) {
          // the canonical itself collides and has no other name: drop this answer (never the gem)
          if (t === 'scotty') continue;
          list.splice(i, 1);
          report.dropped.push(`${p.q}: dropped "${answer}" (collides with another answer)`);
        } else if (norm(names[0]) === key) {
          list[i] = names.slice(1).join('|');
          report.dropped.push(`${p.q}: "${answer}" now listed as "${names[1]}" (its name collided)`);
        } else {
          list[i] = keep.join('|');
          report.dropped.push(`${p.q}: dropped alias "${names.find((n) => norm(n) === key)}" of "${answer}"`);
        }
        if (t === 'scotty') p.scotty = list[0];
        else p[t] = list;
      }
    }
  }
  return p;
}

const shipped = [];
for (const { data } of dbs) {
  if (only && !only.some((o) => data.category.startsWith(o))) continue;
  for (const p of data.prompts) {
    if (p.status === 'rejected') { report.failed.push({ id: p.id, q: p.q, why: 'cut on review' }); continue; }
    if (p.status === 'shipped') continue;
    // Group-specific prompts (one major or course) wait until the game can show them only to that group.
    if (p.audience) { report.failed.push({ id: p.id, q: p.q, why: `group-specific (${(p.audience.groups || []).join('/')}): waits for a major filter` }); continue; }
    if (existingOnly && !p.existingPrompt) continue;
    const ok = p.answers.filter(shippable);
    const unverified = ok.filter((a) => status(a) !== 'verified').length; // shipped, one tier rarer
    if (p.existingPrompt) {
      const target = bank.find((x) => x.q === p.existingPrompt);
      if (!target) { report.failed.push({ id: p.id, q: p.q, why: `live prompt "${p.existingPrompt}" not in the bank` }); continue; }
      let added = 0;
      for (const a of ok) {
        let t = shipTier(a);
        if (t === 'scotty' && target.scotty) t = 'tenured';
        if (addAnswer(target, t, a.canonical, a.aliases || [])) added++;
      }
      report.merged.push({ id: p.id, q: p.existingPrompt, added, unverified });
      shipped.push(p);
      continue;
    }
    const tiers = Object.fromEntries(TIER_ORDER.map((t) => [t, ok.filter((a) => shipTier(a) === t)]));
    const why = [];
    if (ok.length < MIN_ANSWERS) why.push(`${ok.length} answers (needs ${MIN_ANSWERS})`);
    if (!tiers.freshman.length) why.push('no Freshman answer');
    if (tiers.scotty.length !== 1) why.push(`${tiers.scotty.length} gems (needs 1)`);
    if (bank.some((x) => x.q === p.q)) why.push('a live prompt already has this text');
    if (why.length) { report.failed.push({ id: p.id, q: p.q, why: why.join('; '), verified: ok.length }); continue; }
    const np = { q: p.q, ...(p.scope === 'pgh' || p.pgh ? { pgh: true } : {}) };
    for (const t of TIER_ORDER) for (const a of tiers[t]) addAnswer(np, t, a.canonical, a.aliases || []);
    bank.push(np);
    report.passed.push({ id: p.id, q: p.q, answers: ok.length, unverified });
    shipped.push(p);
  }
}

// Clean matching, then apply the bank gate to every prompt, live ones included.
for (let i = 0; i < bank.length; i++) bank[i] = deCollide(bank[i]);
const kept = [];
for (const p of bank) {
  if (countOf(p) < MIN_ANSWERS || !p.scotty || !p.freshman?.length) report.retired.push({ q: p.q, answers: countOf(p), prompt: p });
  else kept.push(p);
}

// ---- report ----
const L = [];
L.push(`# Pipeline report`, '', `Run ${new Date().toISOString().slice(0, 10)}${apply ? ' (applied)' : ' (dry run)'}. Gate: ${MIN_ANSWERS}+ answers not rejected on review (single-source and unverified ones count and ship one tier rarer), a Freshman answer and exactly one gem.`, '');
L.push(`**Bank after the run:** ${kept.length} prompts (${kept.filter((p) => p.pgh).length} Pittsburgh), ${kept.reduce((n, p) => n + countOf(p), 0)} answers.`, '');
L.push(`## New prompts that passed (${report.passed.length})`, '', ...report.passed.map((r) => `- \`${r.id}\` ${r.q}: ${r.answers} answers${r.unverified ? ` (${r.unverified} single-source/unverified, shipped one tier rarer)` : ''}`), '');
L.push(`## Merged into live prompts (${report.merged.length})`, '', ...report.merged.map((r) => `- \`${r.id}\` → ${r.q}: +${r.added}${r.unverified ? ` (${r.unverified} single-source/unverified, shipped one tier rarer)` : ''}`), '');
L.push(`## Did not pass (${report.failed.length})`, '', ...report.failed.map((r) => `- \`${r.id}\` ${r.q}: ${r.why}`), '');
L.push(`## Live prompts retired by the bank gate (${report.retired.length})`, '', ...report.retired.map((r) => `- ${r.q}: ${r.answers} answers`), '');
L.push(`## Matching fixes (${report.dropped.length})`, '', ...report.dropped.map((d) => `- ${d}`), '');
fs.writeFileSync(path.join(ROOT, 'research', 'pipeline-report.md'), L.join('\n') + '\n');
console.log(`passed ${report.passed.length}, merged ${report.merged.length}, failed ${report.failed.length}, retired ${report.retired.length}, matching fixes ${report.dropped.length}`);
console.log(`bank: ${kept.length} prompts, ${kept.reduce((n, p) => n + countOf(p), 0)} answers → research/pipeline-report.md`);

if (apply) {
  const head = fs.readFileSync(path.join(ROOT, 'prompts.js'), 'utf8').split('export default [')[0];
  const body = kept.map((p) => {
    const lines = [`  {`, `    q: ${quote(p.q)},`];
    if (p.pgh) lines.push(`    pgh: true,`);
    for (const t of TIER_ORDER) {
      if (t === 'scotty') lines.push(`    scotty: ${quote(p.scotty)},`);
      else if (p[t]?.length) lines.push(`    ${t}: [${p[t].map(quote).join(', ')}],`);
    }
    return lines.concat('  },').join('\n');
  }).join('\n');
  fs.writeFileSync(path.join(ROOT, 'prompts.js'), `${head}export default [\n${body}\n];\n`);
  for (const p of shipped) p.status = 'shipped';
  for (const { file, data } of dbs) fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  const retiredFile = path.join(ROOT, 'research', 'retired.json');
  const prev = fs.existsSync(retiredFile) ? JSON.parse(fs.readFileSync(retiredFile, 'utf8')) : [];
  fs.writeFileSync(retiredFile, JSON.stringify([...prev, ...report.retired.map((r) => ({ retiredAt: new Date().toISOString().slice(0, 10), reason: `${r.answers} answers (needs ${MIN_ANSWERS})`, prompt: r.prompt }))], null, 2) + '\n');
  console.log('applied: prompts.js rewritten, shipped prompts marked, retired prompts saved to research/retired.json');
}
