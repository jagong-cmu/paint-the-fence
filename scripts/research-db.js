// Mellion research database tool. See research/README.md.
// Usage: node scripts/research-db.js validate | report | import-review | export <prompt-id>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIER_ORDER } from '../logic.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DB_DIR = path.join(ROOT, 'research', 'db');
const CSV = path.join(ROOT, 'research', 'review.csv');

const VERIFICATION = ['verified', 'single-source', 'unverified'];
const HUMAN_STATUS = [...VERIFICATION, 'reject'];
const PROMPT_STATUS = ['proposed', 'ready', 'shipped', 'rejected'];
const SOURCE_TYPES = ['official', 'studentPress', 'reddit', 'social', 'news', 'archive', 'reference'];
const WEIGHTS = { reddit: 1.5, social: 1.3, studentPress: 1.2, official: 1.0, news: 0.8, reference: 0.6, archive: 0.3 };

export function loadDb() {
  if (!fs.existsSync(DB_DIR)) return [];
  return fs
    .readdirSync(DB_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: path.join(DB_DIR, f), data: JSON.parse(fs.readFileSync(path.join(DB_DIR, f), 'utf8')) }));
}

export function prevalenceScore(p = {}) {
  let s = 0;
  for (const t of SOURCE_TYPES) s += WEIGHTS[t] * Math.log2(1 + (Number(p[t]) || 0));
  return Math.round((s + (p.firstMonth ? 2 : 0)) * 100) / 100;
}

// Percentile tiers within one prompt: top 15% freshman, next 35% upper, next 30% grad, rest tenured.
export function computedTiers(prompt) {
  const ranked = prompt.answers
    .map((a, i) => ({ i, s: prevalenceScore(a.prevalence) }))
    .sort((x, y) => y.s - x.s);
  const n = ranked.length;
  const out = new Array(n);
  ranked.forEach(({ i }, rank) => {
    const pct = (rank + 0.5) / n;
    out[i] = pct < 0.15 ? 'freshman' : pct < 0.5 ? 'upper' : pct < 0.8 ? 'grad' : 'tenured';
  });
  return out;
}

export const finalTier = (a) => a.humanTier || a.suggestedTier;
export const finalStatus = (a) => a.humanStatus || a.verification;

// What reaches the game. Every answer ships unless a reviewer rejected it: single-source and unverified
// answers ship too (the user would rather have a plausible answer score than a correct one score 0).
// They ship one tier rarer than suggested, since fewer players will think of them, unless a reviewer set
// the tier. They never move into or out of the gem slot.
export const shippable = (a) => finalStatus(a) !== 'reject';
const RARER = { freshman: 'upper', tryhard: 'upper', upper: 'grad', grad: 'tenured', tenured: 'tenured', scotty: 'scotty' };
export function shipTier(a) {
  if (a.humanTier || finalStatus(a) === 'verified') return finalTier(a);
  return RARER[a.suggestedTier] || a.suggestedTier;
}

export function validate(dbs = loadDb()) {
  const errors = [];
  const ids = new Set();
  for (const { file, data } of dbs) {
    const where = path.basename(file);
    if (!data.category || !Array.isArray(data.prompts)) {
      errors.push(`${where}: needs "category" and "prompts"`);
      continue;
    }
    for (const p of data.prompts) {
      const at = `${where} ${p.id}`;
      if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) errors.push(`${at}: bad id`);
      if (ids.has(p.id)) errors.push(`${at}: duplicate id`);
      ids.add(p.id);
      if (!p.q) errors.push(`${at}: missing q`);
      if (!PROMPT_STATUS.includes(p.status)) errors.push(`${at}: bad status ${p.status}`);
      if (!Array.isArray(p.answers) || !p.answers.length) {
        // An expansion of a live prompt may carry only retier/alias fixes for scripts/apply-suggestions.js.
        const fixesOnly = p.existingPrompt && Array.isArray(p.answers) && (p.retierSuggestions?.length || p.aliasSuggestions?.length);
        if (!fixesOnly) errors.push(`${at}: no answers`);
        continue;
      }
      const names = new Set();
      for (const a of p.answers) {
        const aat = `${at} "${a.canonical}"`;
        if (!a.canonical) errors.push(`${at}: answer without canonical`);
        if (names.has(a.canonical)) errors.push(`${aat}: duplicate answer`);
        names.add(a.canonical);
        if (!Array.isArray(a.aliases)) errors.push(`${aat}: aliases must be an array`);
        if (!VERIFICATION.includes(a.verification)) errors.push(`${aat}: bad verification ${a.verification}`);
        if (!TIER_ORDER.includes(a.suggestedTier)) errors.push(`${aat}: bad suggestedTier ${a.suggestedTier}`);
        if (a.humanTier && !TIER_ORDER.includes(a.humanTier)) errors.push(`${aat}: bad humanTier`);
        if (a.humanStatus && !HUMAN_STATUS.includes(a.humanStatus)) errors.push(`${aat}: bad humanStatus`);
        if (!a.prevalence || typeof a.prevalence !== 'object') errors.push(`${aat}: missing prevalence`);
        if (!Array.isArray(a.evidence) || !a.evidence.length) errors.push(`${aat}: no evidence`);
        else for (const e of a.evidence) if (!/^https?:\/\//.test(e.url || '')) errors.push(`${aat}: evidence without url`);
      }
      const live = p.answers.filter((a) => finalStatus(a) !== 'reject');
      const gems = live.filter((a) => finalTier(a) === 'scotty');
      // An expansion of a live prompt keeps the live gem, so it may carry none of its own.
      if (p.existingPrompt ? gems.length > 1 : gems.length !== 1) errors.push(`${at}: needs exactly one scotty answer, has ${gems.length}`);
      if (p.gem && gems[0] && gems[0].canonical !== p.gem && !p.answers.some((a) => a.humanTier)) {
        errors.push(`${at}: gem "${p.gem}" is not the scotty answer "${gems[0].canonical}"`);
      }
    }
  }
  return errors;
}

const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell), rows.push(row), (row = []), (cell = '');
    } else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows.filter((r) => r.some((x) => x !== ''));
}

const COLS = ['category', 'promptId', 'q', 'promptStatus', 'canonical', 'aliases', 'verification', 'score',
  'computedTier', 'suggestedTier', 'humanTier', 'humanStatus', 'humanNotes', 'tierRationale',
  ...SOURCE_TYPES, 'firstMonth', 'evidenceUrls'];

function report() {
  const dbs = loadDb();
  const lines = [COLS.join(',')];
  const flags = [];
  for (const { data } of dbs) {
    for (const p of data.prompts) {
      const computed = computedTiers(p);
      p.answers.forEach((a, i) => {
        const pv = a.prevalence || {};
        const row = {
          category: data.category, promptId: p.id, q: p.q, promptStatus: p.status, canonical: a.canonical,
          aliases: (a.aliases || []).join('|'), verification: a.verification, score: prevalenceScore(pv),
          computedTier: computed[i], suggestedTier: a.suggestedTier, humanTier: a.humanTier || '',
          humanStatus: a.humanStatus || '', humanNotes: a.humanNotes || '', tierRationale: a.tierRationale || '',
          ...Object.fromEntries(SOURCE_TYPES.map((t) => [t, pv[t] ?? 0])), firstMonth: pv.firstMonth ? 'yes' : 'no',
          evidenceUrls: (a.evidence || []).map((e) => e.url).join(' '),
        };
        lines.push(COLS.map((c) => csvCell(row[c])).join(','));
        const ft = finalTier(a);
        if (!['tryhard', 'scotty'].includes(ft) && Math.abs(TIER_ORDER.indexOf(ft) - TIER_ORDER.indexOf(computed[i])) >= 2) {
          flags.push(`${p.id}: "${a.canonical}" is ${ft}, prevalence says ${computed[i]} (score ${row.score})`);
        }
      });
    }
  }
  fs.writeFileSync(CSV, lines.join('\n') + '\n');
  const nPrompts = dbs.reduce((n, d) => n + d.data.prompts.length, 0);
  console.log(`Wrote ${path.relative(ROOT, CSV)}: ${lines.length - 1} answers across ${nPrompts} prompts.`);
  if (flags.length) console.log(`\nTier vs prevalence disagreements (2+ steps):\n  ${flags.join('\n  ')}`);
}

function importReview() {
  const [head, ...rows] = parseCsv(fs.readFileSync(CSV, 'utf8'));
  const col = Object.fromEntries(head.map((h, i) => [h, i]));
  const dbs = loadDb();
  const byKey = new Map();
  for (const { data } of dbs) for (const p of data.prompts) for (const a of p.answers) byKey.set(`${p.id}\u0000${a.canonical}`, a);
  let changed = 0;
  for (const r of rows) {
    const a = byKey.get(`${r[col.promptId]}\u0000${r[col.canonical]}`);
    if (!a) continue;
    const next = { humanTier: r[col.humanTier] || null, humanStatus: r[col.humanStatus] || null, humanNotes: r[col.humanNotes] || '' };
    if (next.humanTier !== (a.humanTier || null) || next.humanStatus !== (a.humanStatus || null) || next.humanNotes !== (a.humanNotes || '')) {
      Object.assign(a, next);
      changed++;
    }
  }
  for (const { file, data } of dbs) fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  console.log(`Imported ${changed} reviewed answers.`);
  const errors = validate();
  if (errors.length) console.log(`Validation problems after import:\n  ${errors.join('\n  ')}`);
}

function exportPrompt(id) {
  const p = loadDb().flatMap((d) => d.data.prompts).find((x) => x.id === id);
  if (!p) throw new Error(`no prompt ${id}`);
  const tiers = Object.fromEntries(TIER_ORDER.map((t) => [t, []]));
  for (const a of p.answers) {
    if (!shippable(a)) continue;
    tiers[shipTier(a)].push([a.canonical, ...(a.aliases || [])].join('|'));
  }
  const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const out = [`  {`, `    q: ${q(p.q)},`];
  if (p.pgh) out.push(`    pgh: true,`);
  for (const t of TIER_ORDER) {
    if (t === 'scotty') out.push(`    scotty: ${tiers.scotty[0] ? q(tiers.scotty[0]) : "'' /* TODO: no gem */"},`);
    else if (tiers[t].length) out.push(`    ${t}: [${tiers[t].map(q).join(', ')}],`);
  }
  out.push(`  },`);
  console.log(out.join('\n'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'validate') {
    const errors = validate();
    console.log(errors.length ? errors.join('\n') : 'research db OK');
    process.exitCode = errors.length ? 1 : 0;
  } else if (cmd === 'report') report();
  else if (cmd === 'import-review') importReview();
  else if (cmd === 'export') exportPrompt(arg);
  else console.log('usage: node scripts/research-db.js validate | report | import-review | export <prompt-id>');
}
