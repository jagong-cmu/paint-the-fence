// Builds the data file for the Mellion review board (the human-in-the-loop artifact):
// every live prompt from prompts.js plus every researched prompt from research/db.
// Usage: node scripts/review-data.js [out.json] [--only <category-prefix>]
// --only keeps just the research prompts whose category starts with the prefix (or one of several, x6,x7; no live prompts), so the
// board shows one research run; research/<prefix>-banner.md, if present, is shown as a banner above it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PROMPTS from '../prompts.js';
import { TIER_ORDER } from '../logic.js';
import { loadDb, computedTiers, prevalenceScore, shipTier } from './research-db.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const oi = args.indexOf('--only');
const only = oi >= 0 ? args.splice(oi, 2)[1] : null;
const out = args[0] || path.join(ROOT, 'research', 'review-data.json');
const pghOf = Object.fromEntries(PROMPTS.map((p) => [p.q, !!p.pgh]));

export const slug = (q) => 'live-' + q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

// Generic Pittsburgh prompts with little CMU angle: flagged so a reviewer can retire them.
const RETIRE = /Steelers|Penguins|Pirates|Mister Rogers|Warhol|Kennywood|suburb|highway|mall or shopping|day trip|mayor|college team nickname|hospital|TV or radio|headquartered|skyscraper|stadium or arena|sports team|sports moment|concert hall|Pittsburgher/;

const rows = [];
for (const p of only ? [] : PROMPTS) {
  const answers = [];
  for (const t of TIER_ORDER) for (const s of [].concat(p[t] ?? [])) {
    const [c, ...a] = s.split('|');
    answers.push({ id: 'a' + answers.length, c, a, t });
  }
  rows.push({ id: slug(p.q), src: 'live', q: p.q, scope: p.pgh ? 'pgh' : 'cmu', cat: p.pgh ? 'pittsburgh' : 'live-cmu', suggest: p.pgh && RETIRE.test(p.q) ? 'retire' : null, answers });
}
for (const { data } of loadDb()) {
  if (only && !only.split(',').some((p) => data.category.startsWith(p))) continue;
  for (const p of data.prompts) {
    if (p.status === 'shipped') continue; // already in prompts.js, shown as a live prompt
    const ct = computedTiers(p);
    rows.push({
      id: p.id, src: 'research', q: p.q, scope: pghOf[p.existingPrompt] ? 'pgh' : 'cmu', cat: data.category, flags: p.liveFlags || [], status: p.status,
      expands: p.existingPrompt ? slug(p.existingPrompt) : null, rule: p.inclusionRule || '',
      // Retier and alias fixes to the live prompt (scripts/apply-suggestions.js); ids r<i> / s<i>.
      fixes: [
        ...(p.retierSuggestions || []).map((s, i) => ({ id: 'r' + i, kind: 'retier', answer: s.answer, from: s.from, to: s.to, why: s.why || '' }))
          .filter((x) => x.from !== x.to),
        ...(p.aliasSuggestions || []).map((s, i) => ({ id: 's' + i, kind: 'alias', answer: s.answer, add: s.add || [], remove: s.remove || [], why: s.why || '' })),
      ],
      answers: p.answers.map((a, i) => ({
        id: 'a' + i, c: a.canonical, a: a.aliases || [], t: shipTier(a), v: a.humanStatus || a.verification,
        s: prevalenceScore(a.prevalence), ct: ct[i], r: a.tierRationale || '',
        pv: Object.fromEntries(Object.entries(a.prevalence || {}).filter(([, n]) => n)),
        ev: (a.evidence || []).map((e) => ({ url: e.url, type: e.type, date: e.date, note: e.note })),
      })),
    });
  }
}
const bannerFiles = only ? only.split(',').reverse().map((p) => path.join(ROOT, 'research', p + '-banner.md')).filter((f) => fs.existsSync(f)) : [];
const banner = bannerFiles.length ? bannerFiles.map((f) => fs.readFileSync(f, 'utf8').trim()).join('\n\n') : null;
fs.writeFileSync(out, JSON.stringify(banner ? { banner, rows } : rows));
console.log(`${rows.length} prompts${only ? ' (only ' + only + ')' : ''}, ${rows.reduce((n, r) => n + r.answers.length, 0)} answers → ${out} (${(fs.statSync(out).size / 1e6).toFixed(2)} MB)`);
