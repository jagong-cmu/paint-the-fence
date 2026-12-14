// A tiny in-memory Redis for the local server and the tests: only the commands the game's functions send,
// answering the way Upstash's REST API does (strings for values, null for missing keys, flat lists for hashes).
// Expiry is honoured lazily (a key past its time reads as missing), which is all sessions and sign-ins need.
export function createMemRedis(now = () => Date.now()) {
  const mem = new Map();
  const ttl = new Map(); // key -> ms when it expires
  const live = (key) => {
    if (ttl.has(key) && ttl.get(key) <= now()) { mem.delete(key); ttl.delete(key); }
    return mem.has(key);
  };
  const read = (key) => (live(key) ? mem.get(key) : undefined);
  const get = (key, make) => (live(key) ? mem.get(key) : (mem.set(key, make()), mem.get(key)));
  const str = (v) => (v === undefined || v === null ? null : String(v));
  const zsorted = (key) => Object.entries(read(key) ?? {}).sort((x, y) => y[1] - x[1] || (y[0] > x[0]) - (y[0] < x[0])); // ties: member, highest first, as Redis

  function run([cmd, key, ...a]) {
    switch (String(cmd).toUpperCase()) {
      case 'GET': return str(read(key));
      case 'MGET': return [key, ...a].map((k) => (typeof read(k) === 'string' ? read(k) : null));
      case 'SET': {
        const opts = a.slice(1).map((x) => String(x).toUpperCase());
        if (opts.includes('NX') && live(key)) return null;
        mem.set(key, String(a[0]));
        ttl.delete(key);
        const ex = opts.indexOf('EX');
        if (ex >= 0) ttl.set(key, now() + Number(a[ex + 2]) * 1000);
        return 'OK';
      }
      case 'DEL': return [key, ...a].filter((k) => { const had = live(k); mem.delete(k); ttl.delete(k); return had; }).length;
      case 'EXPIRE': if (!live(key)) return 0; ttl.set(key, now() + Number(a[0]) * 1000); return 1;
      case 'INCR': { const v = Number(read(key) ?? 0) + 1; mem.set(key, String(v)); return v; }
      case 'PFADD': get(key, () => new Set()).add(a[0]); return 1;
      case 'PFCOUNT': return new Set([key, ...a].flatMap((x) => [...(read(x) ?? [])])).size;
      case 'HSET': { const h = get(key, () => ({})); let added = 0; for (let i = 0; i < a.length; i += 2) { if (!(a[i] in h)) added++; h[a[i]] = String(a[i + 1]); } return added; }
      case 'HSETNX': { const h = get(key, () => ({})); if (a[0] in h) return 0; h[a[0]] = String(a[1]); return 1; }
      case 'HGET': return str(read(key)?.[a[0]]);
      case 'HMGET': return a.map((f) => str(read(key)?.[f]));
      case 'HGETALL': return Object.entries(read(key) ?? {}).flat().map(String);
      case 'HDEL': { const h = read(key) ?? {}; return a.filter((f) => { const had = f in h; delete h[f]; return had; }).length; }
      case 'HINCRBY': { const h = get(key, () => ({})); h[a[0]] = String(Number(h[a[0]] ?? 0) + Number(a[1])); return Number(h[a[0]]); }
      case 'SADD': { const st = get(key, () => new Set()); const had = st.has(a[0]); st.add(a[0]); return had ? 0 : 1; }
      case 'SREM': { const st = read(key) ?? new Set(); return st.delete(a[0]) ? 1 : 0; }
      case 'SCARD': return (read(key) ?? new Set()).size;
      case 'SMEMBERS': return [...(read(key) ?? new Set())];
      case 'SISMEMBER': return (read(key) ?? new Set()).has(a[0]) ? 1 : 0;
      case 'ZADD': { // ZADD key [NX|GT] [CH] score member
        const flags = [];
        while (['NX', 'GT', 'XX', 'LT', 'CH'].includes(String(a[0]).toUpperCase())) flags.push(String(a.shift()).toUpperCase());
        const z = get(key, () => ({}));
        const [score, member] = [Number(a[0]), String(a[1])];
        const had = member in z;
        if (flags.includes('NX') && had) return 0;
        if (flags.includes('GT') && had && score <= z[member]) return 0;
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
      case 'ZINCRBY': { const z = get(key, () => ({})); z[a[1]] = (z[a[1]] ?? 0) + Number(a[0]); return String(z[a[1]]); }
      case 'ZSCORE': return str(read(key)?.[a[0]]);
      case 'ZREM': { const z = read(key) ?? {}; const had = a[0] in z; delete z[a[0]]; return had ? 1 : 0; }
      case 'ZREVRANGE': return zsorted(key).slice(Number(a[0]), Number(a[1]) === -1 ? undefined : Number(a[1]) + 1).flatMap(([m, s]) => (String(a[2]).toUpperCase() === 'WITHSCORES' ? [m, String(s)] : [m]));
      case 'LPUSH': { const l = get(key, () => []); l.unshift(a[0]); return l.length; }
      case 'LTRIM': { const l = get(key, () => []); l.splice(Number(a[1]) + 1); return 'OK'; }
      case 'LRANGE': return (read(key) ?? []).slice(Number(a[0]), Number(a[1]) === -1 ? undefined : Number(a[1]) + 1);
      default: throw new Error(`memRedis: ${cmd}`);
    }
  }
  return Object.assign(run, { mem });
}
