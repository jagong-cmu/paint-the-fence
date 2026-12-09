// Saves posts captured from social platforms (read in Orca's browser or a desktop app) for scripts/corpus.js.
//
//   node scripts/social-capture.js <file.json|file.jsonl|->     add captured items (- reads stdin)
//   node scripts/social-capture.js --stats                      what has been captured so far
//
// Each item: { platform, source, text, url?, postedAt? }
//   platform  instagram | linkedin | sidechat | tiktok | other
//   source    where it was read: an account (@cmu.dining), a hashtag (#cmu), a feed (sidechat:CMU hot)
//   text      the caption or post text, as written
//   url       the post's link, when it has one; it also identifies the post for de-duplication
//   postedAt  ISO date if shown
//
// Writes research/data/social/<platform>.jsonl (gitignored: raw text stays on this machine; only the
// counts derived from it are committed). Before saving, it removes @handles, email addresses and phone
// numbers. Sidechat posts are by anonymous classmates, so Sidechat items never keep a URL either.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'research', 'data', 'social');
const PLATFORMS = ['instagram', 'linkedin', 'sidechat', 'tiktok', 'other'];

export function scrub(text) {
  return String(text)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
    .replace(/(^|[^\w])@[\w.]{2,30}/g, '$1@[handle]')
    .replace(/(\+1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/g, '[phone]') // US numbers; leaves "15-112 15-122" alone
    .replace(/[ \t]+/g, ' ')
    .trim();
}

export function normalizeItem(raw, now = new Date().toISOString()) {
  const platform = String(raw.platform || '').toLowerCase();
  if (!PLATFORMS.includes(platform)) throw new Error(`unknown platform "${raw.platform}" (use ${PLATFORMS.join(', ')})`);
  const text = scrub(raw.text || '');
  if (text.length < 3) return null;
  const url = platform === 'sidechat' ? undefined : raw.url || undefined;
  const id = crypto.createHash('sha1').update(url || `${platform}\u0000${text}`).digest('hex').slice(0, 16);
  return { id, platform, source: String(raw.source || 'unknown'), url, postedAt: raw.postedAt || undefined, capturedAt: now, text };
}

function readInput(arg) {
  const s = arg === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(arg, 'utf8');
  const t = s.trim();
  if (t.startsWith('[')) return JSON.parse(t);
  return t.split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

function stats() {
  if (!fs.existsSync(DIR)) return console.log('Nothing captured yet.');
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.jsonl'))) {
    const items = fs.readFileSync(path.join(DIR, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    const bySource = {};
    for (const i of items) bySource[i.source] = (bySource[i.source] || 0) + 1;
    console.log(`${f.replace('.jsonl', '')}: ${items.length} posts`);
    for (const [s, n] of Object.entries(bySource).sort((a, b) => b[1] - a[1])) console.log(`  ${s}: ${n}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const arg = process.argv[2];
  if (!arg) {
    console.log('usage: node scripts/social-capture.js <file.json|file.jsonl|-> | --stats');
    process.exit(1);
  }
  if (arg === '--stats') stats();
  else {
    fs.mkdirSync(DIR, { recursive: true });
    // A later capture of the same post (e.g. a screenshot transcript after a caption-only
    // read) replaces the stored one when it carries more text.
    const added = {};
    let dupes = 0, updated = 0;
    const files = new Map(); // file -> Map(id -> item)
    for (const raw of readInput(arg)) {
      const item = normalizeItem(raw);
      if (!item) continue;
      const file = path.join(DIR, `${item.platform}.jsonl`);
      if (!files.has(file)) files.set(file, new Map((fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : []).map((l) => { const o = JSON.parse(l); return [o.id, o]; })));
      const items = files.get(file);
      const old = items.get(item.id);
      if (old) {
        // Same post captured twice (e.g. a screenshot transcript and a caption-only read): keep
        // the text that contains the other, or both when each has something the other lacks.
        const squash = (s) => s.replace(/\s+/g, ' ').trim();
        const a = squash(old.text), b = squash(item.text);
        if (a.includes(b)) { dupes++; continue; }
        const have = new Set(old.text.split(/\n\s*\n/).map(squash));
        const extra = item.text.split(/\n\s*\n/).filter((p) => p.trim() && !have.has(squash(p)) && !a.includes(squash(p)));
        const text = b.includes(a) ? item.text : [old.text, ...extra].join('\n\n');
        items.set(item.id, { ...old, text, postedAt: old.postedAt || item.postedAt });
        updated++;
        continue;
      }
      items.set(item.id, item);
      added[item.platform] = (added[item.platform] || 0) + 1;
    }
    for (const [file, items] of files) fs.writeFileSync(file, [...items.values()].map((o) => JSON.stringify(o)).join('\n') + '\n');
    console.log(`added ${JSON.stringify(added)}; ${updated} merged with an earlier capture; ${dupes} already captured`);
  }
}
