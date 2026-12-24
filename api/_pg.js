// The store on Supabase Postgres: one row per Redis key in mellion.kv (key, type, value jsonb, expires_at epoch ms).
// A pipeline runs in one transaction: lock every key it touches (advisory locks, so a key that doesn't exist yet is
// locked too), read those rows, run the commands on a fresh in-memory Redis seeded with them (api/_mem-redis.js,
// the same code the local server and the tests use), then write back only the keys that changed. Each pipeline is
// therefore atomic, which is stronger than Upstash, where only each command was.
//   string -> JSON string   hash -> object   set -> array   zset -> object member -> score   list -> array
//   hll    -> array of the members PFADD was given (counted exactly, where Redis estimates)
import postgres from 'postgres';
import { createMemRedis, globLike, globRegExp, scanOptions, redisType } from './_mem-redis.js';

const MULTI_KEY = new Set(['DEL', 'MGET', 'PFCOUNT', 'EXISTS', 'UNLINK']);
const isScan = (c) => String(c[0]).toUpperCase() === 'SCAN';
// The keys one command reads or writes.
export const keysOf = (c) => (isScan(c) ? [] : MULTI_KEY.has(String(c[0]).toUpperCase()) ? c.slice(1) : c.slice(1, 2)).map(String);

// Postgres text and jsonb take neither U+0000 nor half of a surrogate pair (a string cut through an emoji), both of
// which Redis would keep as bytes. Every argument is cleaned before it runs (U+FFFD in their place), so keys and
// values are the same in memory as in the table.
export const clean = (v) => (typeof v === 'string' ? v.toWellFormed().replaceAll('\u0000', '\uFFFD') : v);

// SCAN in one page (cursor 0 in, cursor 0 out): what the SQL for it should match, as a LIKE pattern.
export function scanQuery(c) {
  if (String(c[1]) !== '0') throw new Error('SCAN: this store answers in one page, so the cursor is always 0');
  const o = scanOptions(c.slice(2));
  return { ...o, like: globLike(o.match), re: globRegExp(o.match) };
}

// The part with no database in it, so the tests can run it: given the rows the pipeline's keys have (rows: [{ key,
// type, value, expires_at }]) and, for each SCAN, the live rows its LIKE matched (scanRows[i]: [{ key, type }]), run
// the commands and say what to write: { results, upserts: [{ key, type, value, expires_at }], deletes: [key] }.
export function runPipeline(commands, rows, { now, scanRows = [] }) {
  const keys = [...new Set(commands.flatMap(keysOf))];
  const existing = new Set(); // keys with a row, live or not
  const store = createMemRedis(() => now); // one clock for the whole pipeline
  for (const r of rows) {
    existing.add(r.key);
    const expiresAt = r.expires_at === null || r.expires_at === undefined ? null : Number(r.expires_at);
    if (expiresAt === null || expiresAt > now) store.load(r.key, r.type, r.value, expiresAt);
  }
  const snap = (k) => JSON.stringify(store.dump(k));
  const before = new Map(keys.map((k) => [k, snap(k)]));

  // SCAN looks past the keys this pipeline touches, so it starts from the table's rows and overlays the pipeline's own.
  const scan = (c, found) => {
    const q = scanQuery(c);
    const out = new Map((found ?? []).filter((r) => q.re.test(r.key)).map((r) => [r.key, r.type]));
    for (const k of keys) { const d = store.dump(k); if (d && q.re.test(k)) out.set(k, d.type); else out.delete(k); }
    return ['0', [...out].filter(([, t]) => !q.type || redisType(t) === q.type).map(([k]) => k).sort()];
  };
  const results = commands.map((c, i) => (isScan(c) ? scan(c, scanRows[i]) : store(c)));

  const upserts = [];
  const deletes = [];
  for (const k of keys) {
    const after = store.dump(k);
    if (!after) { if (existing.has(k)) deletes.push(k); continue; } // gone, or a leftover expired row
    if (snap(k) !== before.get(k) || !existing.has(k)) upserts.push({ key: k, type: after.type, value: after.value, expires_at: after.expiresAt });
  }
  return { results, upserts, deletes };
}

export const connect = (url, options = {}) => postgres(url, {
  prepare: false, // Supabase's transaction pooler (port 6543) can't keep prepared statements
  max: 2,
  idle_timeout: 20,
  connect_timeout: 10,
  onnotice: () => {},
  ...options,
});

const SWEEP_EVERY = 50; // about one pipeline in this many also clears out some expired rows
const SWEEP_ROWS = 500;

// Runs one pipeline of Redis commands and returns their results as Upstash's REST API would.
// now (ms) is the pipeline's clock; by default it is read once the locks are held, so a wait doesn't age it.
export async function pgPipeline(sql, pipeline, { now: clock, sweep = Math.random() < 1 / SWEEP_EVERY } = {}) {
  const commands = pipeline.map((c) => c.map(clean));
  const keys = [...new Set(commands.flatMap(keysOf))];
  let now;
  const results = await sql.begin(async (tx) => {
    let rows = [];
    if (keys.length) {
      // In hash order, so two pipelines sharing keys always lock them in the same order and can't deadlock.
      await tx`select pg_advisory_xact_lock(h) from (select distinct hashtextextended(k, 0) as h from unnest(${keys}::text[]) as k order by h) as l`;
      now = clock ?? Date.now();
      rows = await tx`select key, type, value, expires_at from mellion.kv where key = any(${keys}::text[])`;
    }
    now ??= clock ?? Date.now();
    const scanRows = [];
    for (const [i, c] of commands.entries()) {
      if (!isScan(c)) continue;
      scanRows[i] = await tx`select key, type from mellion.kv where key like ${scanQuery(c).like} and (expires_at is null or expires_at > ${now}::bigint)`;
    }
    const { results: out, upserts, deletes } = runPipeline(commands, rows, { now, scanRows });
    if (deletes.length) await tx`delete from mellion.kv where key = any(${deletes}::text[])`;
    if (upserts.length) {
      await tx`insert into mellion.kv (key, type, value, expires_at)
        select r.key, r.type, r.value, r.expires_at from jsonb_to_recordset(${tx.json(upserts)}::jsonb) as r(key text, type text, value jsonb, expires_at bigint)
        on conflict (key) do update set type = excluded.type, value = excluded.value, expires_at = excluded.expires_at`;
    }
    return out;
  });
  // Expired keys nobody touches again (hourly rate limits, old stats days) would stay as rows forever. Rows being
  // written right now are skipped, so this never waits on (or deadlocks with) a pipeline, and each row's expiry is
  // rechecked as it is deleted, so a key a pipeline just renewed stays.
  if (sweep) {
    await sql`delete from mellion.kv where key in (select key from mellion.kv where expires_at <= ${now}::bigint limit ${SWEEP_ROWS}::int for update skip locked)`.catch(() => {});
  }
  return results;
}
