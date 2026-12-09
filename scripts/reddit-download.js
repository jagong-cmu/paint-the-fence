// Downloads a subreddit's posts and comments from the Arctic Shift archive (arctic-shift.photon-reddit.com),
// because reddit.com refuses automated requests. Resumable: rerun it and it picks up after the newest item it has.
//
//   node scripts/reddit-download.js                          r/cmu since 2020
//   node scripts/reddit-download.js pittsburgh --since 2024-01-01 --kind comments
//
// Writes research/data/reddit/<sub>/{posts,comments}.jsonl (gitignored: raw data, rebuildable).
// Keeps only what counting needs: id, time, score, text and the thread id. No usernames.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://arctic-shift.photon-reddit.com/api';
const args = process.argv.slice(2);
const sub = (args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--')) ?? 'cmu').toLowerCase();
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const sinceArg = opt('--since', '2020-01-01');
const onlyKind = opt("--kind", null); // posts or comments only. Do not run two at once: the archive refuses concurrent requests
const DIR = path.join(ROOT, 'research', 'data', 'reddit', sub);
const KINDS = {
  posts: 'id,created_utc,score,title,selftext,num_comments,link_flair_text',
  comments: 'id,created_utc,score,body,link_id',
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Newest timestamp already on disk, and the ids at that exact second (so a resume does not duplicate them).
function resumePoint(file) {
  if (!fs.existsSync(file)) return { after: Math.floor(Date.parse(sinceArg) / 1000), ids: new Set() };
  const lines = fs.readFileSync(file, 'utf8').trimEnd().split('\n').filter(Boolean);
  if (!lines.length) return { after: Math.floor(Date.parse(sinceArg) / 1000), ids: new Set() };
  const last = JSON.parse(lines.at(-1)).created_utc;
  const ids = new Set();
  for (let i = lines.length - 1; i >= 0; i--) {
    const x = JSON.parse(lines[i]);
    if (x.created_utc !== last) break;
    ids.add(x.id);
  }
  return { after: last - 1, ids }; // -1: `after` is exclusive, and more items may share that second
}

// Queries over a long range make the archive time out ("Timeout. Maybe slow down a bit"), and an open-ended
// `after` with no `before` fails every time. One month at a time answers in a second or two.
async function page(kind, after, before) {
  const url = `${API}/${kind}/search?subreddit=${sub}&sort=asc&limit=100&after=${after}&before=${before}&fields=${KINDS[kind]}`;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'mellion-research/0.1 (trivia answer research)' },
        signal: AbortSignal.timeout(60_000),
      });
      const left = res.headers.get('x-ratelimit-remaining'); // often absent; absent is not zero
      const remaining = left === null ? Infinity : Number(left);
      const resetIn = Number(res.headers.get('x-ratelimit-reset')) || 5;
      const body = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(body.data)) {
        if (remaining < 3) await sleep(resetIn * 1000);
        return body.data;
      }
      throw new Error(`${res.status} ${body.error ?? ''}`.trim());
    } catch (e) {
      // The archive answers "Timeout. Maybe slow down a bit" when busy; a short pause usually clears it.
      if (attempt >= 12) throw e;
      const wait = Math.min(30, 2 * 1.5 ** attempt);
      process.stderr.write(`  ${kind}: ${e.message}; retrying in ${wait.toFixed(0)}s\n`);
      await sleep(wait * 1000);
    }
  }
}

fs.mkdirSync(DIR, { recursive: true });
for (const kind of Object.keys(KINDS).filter((k) => !onlyKind || k === onlyKind)) {
  const file = path.join(DIR, `${kind}.jsonl`);
  let { after, ids } = resumePoint(file);
  let total = 0;
  const now = Math.floor(Date.now() / 1000);
  const monthEnd = (t) => {
    const d = new Date(t * 1000);
    return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) / 1000);
  };
  for (;;) {
    const before = Math.min(monthEnd(after + 1), now + 86400);
    const items = (await page(kind, after, before)).filter((x) => !ids.has(x.id));
    if (!items.length) {
      if (before > now) break; // reached the present
      after = before - 1; // this month is done; next month
      ids = new Set();
      continue;
    }
    fs.appendFileSync(file, items.map((x) => JSON.stringify(x)).join('\n') + '\n');
    total += items.length;
    const last = items.at(-1).created_utc;
    ids = new Set(items.filter((x) => x.created_utc === last).map((x) => x.id));
    after = last - 1;
    if (total % 1000 < items.length) console.log(`  r/${sub} ${kind}: +${total} (up to ${new Date(last * 1000).toISOString().slice(0, 10)})`);
    await sleep(150); // one request at a time: parallel requests get "slow down" refusals
  }
  console.log(`r/${sub} ${kind}: ${total} new, saved to ${path.relative(ROOT, file)}`);
}
