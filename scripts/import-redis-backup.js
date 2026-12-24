// Copies the game's keys from an Upstash Redis backup (JSON) into the Postgres store, mellion.kv (see api/_pg.js):
//   DATABASE_URL=... node scripts/import-redis-backup.js path/to/redis-backup.json [--dry-run] [--prune]
// Only keys starting with "mellion:" are copied, all in one transaction. Each key is upserted, so running it again
// (at cutover, from a fresher backup) overwrites what an earlier run wrote. Keys the backup doesn't have are left
// alone, unless --prune: then every other "mellion:" row is deleted, so the table matches the backup exactly (a
// session signed out, an account deleted or a report dismissed since the last import is gone too). Only prune while
// nothing but Upstash takes writes: it would also delete keys the live site wrote to Postgres. Keys already expired
// are skipped. Prints counts only: the backup holds accounts and sessions.
// Backup format: { takenAt, keyCount, byType, data: { [key]: { type, pttl, value?, text?, base64?, pfcount? } } }:
// hash and zset values are objects (zset scores as strings), set and list values arrays, strings have text (UTF-8)
// and base64; HyperLogLogs are strings with base64 and pfcount but no text.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { connect, clean } from '../api/_pg.js';

const PREFIX = 'mellion:';
const BATCH = 200;

// One backup entry as a mellion.kv row, or null to skip it. Throws on anything it doesn't know how to keep.
export function toRow(key, e, takenAt) {
  const expires = e.pttl > 0 ? takenAt + e.pttl : null;
  if (e.pttl === -2 || (expires !== null && expires <= Date.now())) return null; // gone already
  let type = e.type;
  let value;
  if (e.type === 'hash') value = Object.fromEntries(Object.entries(e.value).map(([f, v]) => [f, String(v)]));
  else if (e.type === 'zset') value = Object.fromEntries(Object.entries(e.value).map(([m, s]) => [m, Number(s)]));
  else if (e.type === 'set' || e.type === 'list') value = e.value.map(String);
  else if (e.type === 'string' && typeof e.text === 'string') value = e.text;
  else if (e.type === 'string' && Number.isInteger(e.pfcount)) {
    // A HyperLogLog. Redis keeps only a sketch, so the players it counted can't be recovered: this stores pfcount
    // placeholder members, so PFCOUNT carries on from the old count. APPROXIMATE: a player counted before the import
    // who comes back is counted again (they are not among the placeholders), and Redis's own count was an estimate.
    type = 'hll';
    value = Array.from({ length: e.pfcount }, (_, i) => `~import:${i + 1}`);
  } else throw new Error(`a ${e.type} key the import can't read (no text or pfcount)`);
  if (type === 'zset' && Object.values(value).some((s) => !Number.isFinite(s))) throw new Error('a sorted set with a score JSON cannot hold');
  // As api/_pg.js writes them: no U+0000 or lone surrogates, which Postgres can't hold.
  const deep = (v) => (typeof v === 'string' ? clean(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([f, x]) => [clean(f), deep(x)])) : v);
  return { key: clean(key), type, value: deep(value), expires_at: expires };
}

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const dry = args.includes('--dry-run');
  const prune = args.includes('--prune');
  if (!file) throw new Error('usage: node scripts/import-redis-backup.js path/to/redis-backup.json [--dry-run] [--prune]');
  const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
  const takenAt = Date.parse(backup.takenAt);
  if (!Number.isFinite(takenAt)) throw new Error('the backup has no takenAt');

  const rows = [];
  const counts = {};
  let skipped = 0;
  let others = 0;
  for (const [key, e] of Object.entries(backup.data)) {
    if (!key.startsWith(PREFIX)) { others++; continue; }
    const row = toRow(key, e, takenAt);
    if (!row) { skipped++; continue; }
    rows.push(row);
    counts[row.type] = (counts[row.type] ?? 0) + 1;
  }
  console.log(`backup taken ${backup.takenAt}: ${Object.keys(backup.data).length} keys, ${others} outside ${PREFIX}, ${skipped} expired (skipped)`);
  console.log(`to write: ${rows.length}`, counts);
  if (dry) return;

  if (!process.env.DATABASE_URL) throw new Error('set DATABASE_URL');
  const sql = connect(process.env.DATABASE_URL);
  try {
    const keys = rows.map((r) => r.key);
    const pruned = await sql.begin(async (tx) => {
      for (let i = 0; i < rows.length; i += BATCH) {
        await tx`insert into mellion.kv (key, type, value, expires_at)
          select r.key, r.type, r.value, r.expires_at from jsonb_to_recordset(${tx.json(rows.slice(i, i + BATCH))}::jsonb) as r(key text, type text, value jsonb, expires_at bigint)
          on conflict (key) do update set type = excluded.type, value = excluded.value, expires_at = excluded.expires_at`;
      }
      if (!prune) return null;
      return (await tx`delete from mellion.kv where key like 'mellion:%' and not (key = any(${keys}::text[]))`).count;
    });
    if (prune) console.log(`pruned: ${pruned} mellion: rows the backup doesn't have`);
    const got = await sql`select type, count(*)::int as n from mellion.kv where key = any(${keys}::text[]) group by type order by type`;
    console.log('in mellion.kv now (these keys):', Object.fromEntries(got.map((r) => [r.type, r.n])));
    const [all] = await sql`select count(*)::int as n from mellion.kv`;
    console.log(`mellion.kv rows in all: ${all.n}`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
