// Applies researchers' fixes to LIVE prompts: re-tiers, removals and alias edits.
// The pipeline only adds new answers; this handles changes to answers already in prompts.js.
//
//   node scripts/apply-suggestions.js           dry run: prints what would change
//   node scripts/apply-suggestions.js --apply   rewrites prompts.js
//
// Reads, from every research/db/*.json prompt that has `existingPrompt` and status ready or shipped
// (proposed entries wait for the review board; fixes unticked there carry humanReject and are skipped):
//   retierSuggestions: [{ answer, from, to, why, evidence }]   to = a tier key, or "remove"
//   aliasSuggestions:  [{ answer, add?: [..], remove?: [..], evidence }]
// A suggestion is skipped when its answer cannot be found, when it would empty a tier the prompt
// needs (freshman, scotty), or when an added alias is already taken by another answer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIER_ORDER, norm } from '../logic.js';
import { loadDb } from './research-db.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const apply = process.argv.includes('--apply');
const quote = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const { default: LIVE } = await import(`../prompts.js?${Date.now()}`);
const bank = LIVE.map((p) => JSON.parse(JSON.stringify(p)));
const log = [];

function locate(p, name) {
  const k = norm(name);
  for (const t of TIER_ORDER) {
    const list = t === 'scotty' ? [p.scotty] : p[t] ?? [];
    for (let i = 0; i < list.length; i++) {
      const names = String(list[i]).split('|');
      if (names.some((n) => norm(n) === k)) return { tier: t, i, names };
    }
  }
  // Fall back to a course-number prefix ("73-102" for "73-102 Principles of Microeconomics").
  const num = name.match(/^\d\d-\d{3}/)?.[0];
  return num && num !== name ? locate(p, num) : null;
}
const takenKeys = (p) => new Set(TIER_ORDER.flatMap((t) => (t === 'scotty' ? [p.scotty] : p[t] ?? []).flatMap((s) => String(s).split('|').map(norm))));
function setAt(p, at, value) {
  if (at.tier === 'scotty') p.scotty = value;
  else if (value === null) p[at.tier].splice(at.i, 1);
  else p[at.tier][at.i] = value;
}

for (const { data } of loadDb()) {
  for (const sp of data.prompts) {
    if (!sp.existingPrompt) continue;
    // Only fixes a reviewer has approved: the prompt was kept on the board (ready) or already shipped.
    if (!['ready', 'shipped'].includes(sp.status)) continue;
    const p = bank.find((x) => x.q === sp.existingPrompt);
    if (!p) continue;
    for (const s of sp.retierSuggestions ?? []) {
      if (s.from === s.to || s.humanReject) continue; // no-op notes, and fixes unticked on the board
      const at = locate(p, s.answer);
      if (!at) { log.push(`SKIP (not found) ${p.q} :: ${s.answer}`); continue; }
      // Applied once: if the answer has since moved (by this script or by a reviewer), leave it.
      if (s.to !== 'remove' && at.tier !== s.from) continue;
      // A removed duplicate is usually re-added as an alias of the answer it duplicated; matching
      // that alias must not delete the surviving answer, so removal needs the answer's own name.
      if (s.to === 'remove' && norm(at.names[0]) !== norm(s.answer)) continue;
      if (at.tier === 'scotty' || (at.tier === 'freshman' && p.freshman.length === 1)) { log.push(`SKIP (protected tier) ${p.q} :: ${s.answer}`); continue; }
      if (s.to !== 'remove' && !TIER_ORDER.includes(s.to)) { log.push(`SKIP (bad tier ${s.to}) ${p.q} :: ${s.answer}`); continue; }
      if (s.to === 'scotty') { log.push(`SKIP (no new gems) ${p.q} :: ${s.answer}`); continue; }
      const str = at.names.join('|');
      setAt(p, at, null);
      if (s.to === 'remove') log.push(`REMOVE ${p.q} :: ${s.answer} (${s.why})`);
      else { (p[s.to] ??= []).push(str); log.push(`RETIER ${p.q} :: ${s.answer} ${at.tier} -> ${s.to}`); }
    }
    for (const s of sp.aliasSuggestions ?? []) {
      if (s.humanReject) continue;
      const at = locate(p, s.answer);
      if (!at) { log.push(`SKIP (not found) ${p.q} :: alias for ${s.answer}`); continue; }
      if (at.tier === 'scotty' && s.add?.length) { log.push(`SKIP (gem aliases need a human) ${p.q} :: ${s.add.join(', ')}`); continue; }
      let names = [...at.names];
      for (const r of s.remove ?? []) if (names.length > 1 && norm(r) !== norm(names[0])) names = names.filter((n) => norm(n) !== norm(r));
      const taken = takenKeys(p);
      for (const a of s.add ?? []) {
        if (taken.has(norm(a)) || !norm(a)) { log.push(`SKIP (alias taken) ${p.q} :: ${a}`); continue; }
        names.push(a);
        taken.add(norm(a));
      }
      if (names.join('|') === at.names.join('|')) continue; // already applied
      setAt(p, at, names.join('|'));
      log.push(`ALIAS ${p.q} :: ${names[0]} +[${(s.add ?? []).join(', ')}] -[${(s.remove ?? []).join(', ')}]`);
    }
  }
}

console.log(log.join('\n'));
console.log(`${log.filter((l) => !l.startsWith('SKIP')).length} changes, ${log.filter((l) => l.startsWith('SKIP')).length} skipped`);
if (apply) {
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
  fs.writeFileSync(path.join(ROOT, 'research', 'suggestions-applied.md'), `# Suggestions applied ${new Date().toISOString().slice(0, 10)}\n\n${log.map((l) => `- ${l}`).join('\n')}\n`);
  console.log('applied: prompts.js rewritten, log in research/suggestions-applied.md');
}
