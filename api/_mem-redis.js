// A tiny in-memory Redis: only the commands the game's functions send, answering the way Upstash's REST API does
// (strings for values, null for missing keys, flat lists for hashes). The local server and the tests use it as the
// whole store; the Postgres store (api/_pg.js) seeds a fresh one per pipeline with the keys it touches (load), runs
// the commands on it, and writes back what changed (dump), so both stores share these semantics.
// Expiry is honoured lazily (a key past its time reads as missing), which is all sessions and sign-ins need.
// As in Redis, a hash, set, sorted set or list that loses its last element no longer exists.

const TYPES = ['string', 'hash', 'set', 'zset', 'list', 'hll'];
const MAKE = { hash: () => Object.create(null), zset: () => Object.create(null), set: () => new Set(), hll: () => new Set(), list: () => [] };
const size = (v) => (v instanceof Set ? v.size : Array.isArray(v) ? v.length : Object.keys(v).length);

// Redis index ranges (LRANGE, LTRIM, ZRANGE): negative counts from the end, stop is inclusive, out of range clamps.
// Returns [from, to) for Array.prototype.slice.
export function span(len, start, stop) {
  let s = Number(start);
  let e = Number(stop);
  if (!Number.isInteger(s) || !Number.isInteger(e)) throw new Error('ERR value is not an integer or out of range');
  if (s < 0) s = Math.max(len + s, 0);
  if (e < 0) e = len + e;
  if (e >= len) e = len - 1;
  return s > e ? [0, 0] : [s, e + 1];
}

// Redis glob patterns (SCAN MATCH): * any run, ? any one character, [abc] [^abc] [a-z] classes, \x a literal x.
// Walks the pattern once, handing each piece to the caller's builders.
function walkGlob(glob, { any, one, cls, lit }) {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '\\' && i + 1 < glob.length) out += lit(glob[++i]);
    else if (c === '*') out += any();
    else if (c === '?') out += one();
    else if (c === '[') {
      let j = i + 1;
      const negate = glob[j] === '^';
      if (negate) j++;
      const items = [];
      while (j < glob.length && glob[j] !== ']') {
        let a = glob[j];
        if (a === '\\' && j + 1 < glob.length) a = glob[++j];
        if (glob[j + 1] === '-' && j + 2 < glob.length && glob[j + 2] !== ']') {
          let b = glob[j + 2];
          j += 2;
          if (b === '\\' && j + 1 < glob.length) b = glob[++j];
          items.push(a <= b ? [a, b] : [b, a]);
        } else items.push([a, a]);
        j++;
      }
      out += cls(items, negate); // an unclosed [ runs to the end of the pattern, as in Redis
      i = j;
    } else out += lit(c);
  }
  return out;
}
const reLit = (c) => c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const reCls = (c) => c.replace(/[\\\]\[^-]/g, '\\$&');
export const globRegExp = (glob) => new RegExp(`^${walkGlob(String(glob), {
  any: () => '[\\s\\S]*',
  one: () => '[\\s\\S]',
  cls: (items, negate) => (items.length ? `[${negate ? '^' : ''}${items.map(([a, b]) => (a === b ? reCls(a) : `${reCls(a)}-${reCls(b)}`)).join('')}]` : negate ? '[\\s\\S]' : '(?!)'),
  lit: reLit,
})}$`, 'u');
// The same pattern as a SQL LIKE (backslash escapes) that matches at least everything the glob does: a class becomes
// "any one character", so a caller filters the rows with globRegExp to be exact.
export const globLike = (glob) => walkGlob(String(glob), { any: () => '%', one: () => '_', cls: () => '_', lit: (c) => c.replace(/[\\%_]/g, '\\$&') });

// The SCAN options after the cursor: MATCH pattern, COUNT n, TYPE t.
export function scanOptions(a) {
  const o = { match: '*', count: 10, type: null };
  for (let i = 0; i < a.length; i += 2) {
    const opt = String(a[i]).toUpperCase();
    if (opt === 'MATCH') o.match = String(a[i + 1]);
    else if (opt === 'COUNT') o.count = Math.max(1, Number(a[i + 1]) || 10);
    else if (opt === 'TYPE') o.type = String(a[i + 1]).toLowerCase();
    else throw new Error(`ERR syntax error (SCAN ${a[i]})`);
  }
  if (o.type === 'string' || o.type === null) return o;
  if (!TYPES.includes(o.type) || o.type === 'hll') throw new Error(`memRedis: SCAN TYPE ${o.type}`);
  return o;
}
// What TYPE (and SCAN's TYPE filter) calls a key: a HyperLogLog is a string to Redis.
export const redisType = (type) => (type === 'hll' ? 'string' : type);

export function createMemRedis(now = () => Date.now()) {
  const mem = new Map(); // key -> string | hash/zset object | Set | array
  const kinds = new Map(); // key -> 'string' | 'hash' | 'set' | 'zset' | 'list' | 'hll'
  const ttl = new Map(); // key -> ms when it expires
  const drop = (key) => { mem.delete(key); kinds.delete(key); ttl.delete(key); };
  const live = (key) => {
    if (ttl.has(key) && ttl.get(key) <= now()) drop(key);
    return mem.has(key);
  };
  const read = (key) => (live(key) ? mem.get(key) : undefined);
  const get = (key, type) => {
    if (!live(key)) { mem.set(key, MAKE[type]()); kinds.set(key, type); }
    return mem.get(key);
  };
  const putString = (key, v) => { mem.set(key, String(v)); kinds.set(key, 'string'); }; // keeps any TTL, as INCR does
  const prune = (key) => { if (mem.has(key) && kinds.get(key) !== 'string' && size(mem.get(key)) === 0) drop(key); };
  const str = (v) => (v === undefined || v === null ? null : String(v));
  const num = (v) => { const n = Number(v); if (!Number.isFinite(n)) throw new Error('ERR value is not a valid float'); return n; };
  const int = (v) => { const n = Number(v); if (!Number.isSafeInteger(n)) throw new Error('ERR value is not an integer or out of range'); return n; };
  // Sorted-set order: score, then member, as Redis (highest first for ZREVRANGE).
  const zasc = (key) => Object.entries(read(key) ?? {}).sort((x, y) => x[1] - y[1] || (x[0] > y[0]) - (x[0] < y[0]));
  const zdesc = (key) => zasc(key).reverse();
  const withScores = (rows, flag) => rows.flatMap(([m, s]) => (flag ? [m, String(s)] : [m]));

  function run([cmd, key, ...a]) {
    switch (String(cmd).toUpperCase()) {
      case 'GET': return kinds.get(key) === 'hll' && live(key) ? null : str(read(key)); // a HyperLogLog's bytes aren't kept
      case 'MGET': return [key, ...a].map((k) => (live(k) && kinds.get(k) === 'string' ? mem.get(k) : null));
      case 'SET': {
        const opts = a.slice(1).map((x) => String(x).toUpperCase());
        if (opts.includes('NX') && live(key)) return null;
        drop(key);
        putString(key, a[0]);
        const ex = opts.indexOf('EX');
        if (ex >= 0) ttl.set(key, now() + int(a[ex + 2]) * 1000);
        return 'OK';
      }
      case 'DEL': return [key, ...a].filter((k) => { const had = live(k); drop(k); return had; }).length;
      case 'EXPIRE': if (!live(key)) return 0; ttl.set(key, now() + int(a[0]) * 1000); return 1;
      case 'INCR': { const v = int(read(key) ?? 0) + 1; putString(key, v); return v; }
      case 'PFADD': { // members are kept exactly, so PFCOUNT is exact where Redis estimates
        const fresh = !live(key);
        const st = get(key, 'hll');
        let changed = 0;
        for (const m of a) if (!st.has(String(m))) { st.add(String(m)); changed = 1; }
        return fresh ? 1 : changed;
      }
      case 'PFCOUNT': return new Set([key, ...a].flatMap((x) => (kinds.get(x) === 'hll' && live(x) ? [...mem.get(x)] : []))).size;
      case 'HSET': { const h = get(key, 'hash'); let added = 0; for (let i = 0; i < a.length; i += 2) { if (!(a[i] in h)) added++; h[a[i]] = String(a[i + 1]); } return added; }
      case 'HSETNX': { const h = get(key, 'hash'); if (a[0] in h) return 0; h[a[0]] = String(a[1]); return 1; }
      case 'HGET': return str(read(key)?.[a[0]]);
      case 'HMGET': return a.map((f) => str(read(key)?.[f]));
      case 'HGETALL': return Object.entries(read(key) ?? {}).flat().map(String);
      case 'HDEL': { const h = read(key) ?? {}; const n = a.filter((f) => { const had = f in h; delete h[f]; return had; }).length; prune(key); return n; }
      case 'HINCRBY': { const h = get(key, 'hash'); h[a[0]] = String(int(h[a[0]] ?? 0) + int(a[1])); return Number(h[a[0]]); }
      case 'SADD': { const st = get(key, 'set'); return a.filter((m) => !st.has(String(m)) && st.add(String(m))).length; }
      case 'SREM': { const st = read(key) ?? new Set(); const n = a.filter((m) => st.delete(String(m))).length; prune(key); return n; }
      case 'SCARD': return (read(key) ?? new Set()).size;
      case 'SMEMBERS': return [...(read(key) ?? new Set())];
      case 'SISMEMBER': return (read(key) ?? new Set()).has(String(a[0])) ? 1 : 0;
      case 'ZADD': { // ZADD key [NX|GT] [CH] score member
        const flags = [];
        while (['NX', 'GT', 'XX', 'LT', 'CH'].includes(String(a[0]).toUpperCase())) flags.push(String(a.shift()).toUpperCase());
        const [score, member] = [num(a[0]), String(a[1])];
        if (flags.includes('XX') && !live(key)) return 0;
        const z = get(key, 'zset');
        const had = member in z;
        if ((flags.includes('NX') && had) || (flags.includes('XX') && !had)) return 0;
        if (had && ((flags.includes('GT') && score <= z[member]) || (flags.includes('LT') && score >= z[member]))) return 0;
        const changed = !had || z[member] !== score;
        z[member] = score;
        return flags.includes('CH') ? Number(changed) : had ? 0 : 1;
      }
      case 'ZCARD': return Object.keys(read(key) ?? {}).length;
      case 'ZCOUNT': { // ZCOUNT key min max, where min or max may be "(n" (exclusive) or +inf / -inf
        const bound = (b, low) => { const t = String(b); const v = Number(t.replace(/^\(/, '').replace(/^\+?inf$/i, 'Infinity').replace(/^-inf$/i, '-Infinity')); return t.startsWith('(') ? (x) => (low ? x > v : x < v) : (x) => (low ? x >= v : x <= v); };
        const [lo, hi] = [bound(a[0], true), bound(a[1], false)];
        return Object.values(read(key) ?? {}).filter((x) => lo(x) && hi(x)).length;
      }
      case 'ZINCRBY': { const z = get(key, 'zset'); const m = String(a[1]); z[m] = num((z[m] ?? 0) + num(a[0])); return String(z[m]); }
      case 'ZSCORE': return str(read(key)?.[a[0]]);
      case 'ZREM': { const z = read(key) ?? {}; const n = a.filter((m) => { const had = m in z; delete z[m]; return had; }).length; prune(key); return n; }
      case 'ZRANGE': { // ZRANGE key start stop [REV] [WITHSCORES]: by index only
        const opts = a.slice(2).map((x) => String(x).toUpperCase());
        const bad = opts.find((o) => o !== 'REV' && o !== 'WITHSCORES');
        if (bad) throw new Error(`memRedis: ZRANGE ${bad}`);
        const rows = opts.includes('REV') ? zdesc(key) : zasc(key);
        return withScores(rows.slice(...span(rows.length, a[0], a[1])), opts.includes('WITHSCORES'));
      }
      case 'ZREVRANGE': { const rows = zdesc(key); return withScores(rows.slice(...span(rows.length, a[0], a[1])), String(a[2]).toUpperCase() === 'WITHSCORES'); }
      case 'LPUSH': { const l = get(key, 'list'); for (const v of a) l.unshift(String(v)); return l.length; }
      case 'LTRIM': { const l = read(key); if (!l) return 'OK'; const kept = l.slice(...span(l.length, a[0], a[1])); l.splice(0, l.length, ...kept); prune(key); return 'OK'; }
      case 'LRANGE': { const l = read(key) ?? []; return l.slice(...span(l.length, a[0], a[1])); }
      case 'LLEN': return (read(key) ?? []).length;
      case 'LREM': { // LREM key count element: count > 0 from the head, < 0 from the tail, 0 every match
        const l = read(key);
        if (!l) return 0;
        const count = int(a[0]);
        const v = String(a[1]);
        let removed = 0;
        if (count >= 0) {
          for (let i = 0; i < l.length && (count === 0 || removed < count);) if (l[i] === v) { l.splice(i, 1); removed++; } else i++;
        } else {
          for (let i = l.length - 1; i >= 0 && removed < -count; i--) if (l[i] === v) { l.splice(i, 1); removed++; }
        }
        prune(key);
        return removed;
      }
      case 'SCAN': { // SCAN cursor [MATCH p] [COUNT n] [TYPE t]: the cursor is an offset into the keys in order
        const o = scanOptions(a);
        const keys = [...mem.keys()].filter(live).sort();
        const from = Number(key) || 0;
        const page = keys.slice(from, from + o.count);
        const re = globRegExp(o.match);
        const next = from + o.count >= keys.length ? '0' : String(from + o.count);
        return [next, page.filter((k) => re.test(k) && (!o.type || redisType(kinds.get(k)) === o.type))];
      }
      default: throw new Error(`memRedis: ${cmd}`);
    }
  }

  // Put a key in as the Postgres store keeps it (mellion.kv: type, JSON value, expires_at in epoch ms or null).
  function load(key, type, value, expiresAt = null) {
    drop(key);
    let v;
    if (type === 'string') v = String(value);
    else if (type === 'hash') v = Object.assign(Object.create(null), Object.fromEntries(Object.entries(value).map(([f, x]) => [f, String(x)])));
    else if (type === 'zset') v = Object.assign(Object.create(null), Object.fromEntries(Object.entries(value).map(([m, s]) => [m, num(s)])));
    else if (type === 'set' || type === 'hll') v = new Set(value.map(String));
    else if (type === 'list') v = value.map(String);
    else throw new Error(`memRedis: load type ${type}`);
    mem.set(key, v);
    kinds.set(key, type);
    if (expiresAt !== null && expiresAt !== undefined) ttl.set(key, Number(expiresAt));
  }
  // A key as the Postgres store keeps it, or null if it doesn't exist (missing, expired or emptied).
  function dump(key) {
    if (!live(key)) return null;
    const type = kinds.get(key);
    const v = mem.get(key);
    if (type !== 'string' && size(v) === 0) return null;
    const value = type === 'string' ? v : v instanceof Set || Array.isArray(v) ? [...v] : { ...v };
    return { type, value, expiresAt: ttl.has(key) ? ttl.get(key) : null };
  }
  return Object.assign(run, { mem, load, dump });
}
