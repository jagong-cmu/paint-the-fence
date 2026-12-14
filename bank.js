// The admin's edits to the question bank, made on the admin page without a code change (api/bank.js). prompts.js
// stays the source; an edit sits on top of it, per question:
//   { off: N }                 the question leaves play from day N on (removing one takes effect tomorrow, so
//                              today's climb is never pulled out from under a player)
//   { drop: [name] }           answers taken out
//   { tier: { name: tier } }   answers moved to another rarity; moving one to the gem makes the old gem Deep
//   { text: { name: text } }   answers respelled: "Name|alias|alias", as in prompts.js
// `name` is always the answer's name in prompts.js, so an edit still finds its answer after a respelling. Answers
// the admin adds are learned answers (learned.js), merged in after these edits.
// Shared by api/bank.js, the local server, the game and the admin page.
import { norm, forgetEntries, TIER_ORDER } from './logic.js';

export const BANK_KEY = 'mellion:bank'; // hash: question -> edit as JSON
export const nameOf = (s) => s.split('|')[0].trim();
const GEM = 'scotty';
const MAX_TEXT = 300;

// HGETALL result -> { q: edit }, skipping anything unreadable.
export function decodeEdits(hgetall) {
  const flat = Array.isArray(hgetall) ? hgetall : Object.entries(hgetall ?? {}).flat();
  const out = {};
  for (let i = 0; i < flat.length; i += 2) {
    try {
      const e = JSON.parse(flat[i + 1]);
      if (e && typeof e === 'object') out[String(flat[i])] = e;
    } catch { /* skip */ }
  }
  return out;
}

// { q: day } for every question taken out of play, from the day it goes.
export function retired(edits) {
  const out = {};
  for (const [q, e] of Object.entries(edits ?? {})) if (Number.isInteger(e?.off)) out[q] = e.off;
  return out;
}
export const inPlay = (p, retiredMap, day) => !(retiredMap?.[p.q] <= day);

// A prompt's answers as one list: [{ s, tier, name }] in tier order, gem last.
export function answersOf(p) {
  return TIER_ORDER.flatMap((tier) => [].concat(p[tier] ?? []).map((s) => ({ s, tier, name: nameOf(s) })));
}

// The prompt with its edit applied, as a new object (the original is left alone).
export function edited(p, e) {
  if (!e || !(e.drop?.length || Object.keys(e.tier ?? {}).length || Object.keys(e.text ?? {}).length)) return p;
  const drop = new Set(e.drop ?? []);
  const list = answersOf(p).filter((a) => !drop.has(a.name)).map((a) => ({
    ...a,
    s: e.text?.[a.name] ?? a.s,
    tier: TIER_ORDER.includes(e.tier?.[a.name]) ? e.tier[a.name] : a.tier,
  }));
  // One gem: an answer moved to it replaces the one prompts.js has, which drops to Deep.
  const gems = list.filter((a) => a.tier === GEM);
  if (gems.length > 1) for (const a of gems) if (e.tier?.[a.name] !== GEM) a.tier = 'tenured';
  const out = { q: p.q, ...(p.pgh ? { pgh: true } : {}) };
  for (const tier of TIER_ORDER) {
    const here = list.filter((a) => a.tier === tier).map((a) => a.s);
    if (tier === GEM) out.scotty = here[0] ?? '';
    else if (here.length) out[tier] = here;
  }
  return out;
}

// The game and admin page: each prompt's answers as edited, in place (the prompt objects stay the same, so lists
// that hold them keep working).
export function applyEdits(prompts, edits) {
  let changed = 0;
  for (const p of prompts) {
    const e = edits?.[p.q];
    const next = edited(p, e);
    if (next === p) continue;
    for (const t of TIER_ORDER) delete p[t];
    Object.assign(p, next);
    forgetEntries(p); // judge caches each prompt's answers
    changed++;
  }
  return changed;
}

// Why the edited prompt can't be played, or null: it needs a gem, and two answers can't share a spelling.
export function problem(p) {
  if (!p.scotty) return 'every question needs a gem: make another answer the gem first';
  const seen = new Map();
  for (const a of answersOf(p)) {
    for (const alias of a.s.split('|')) {
      const k = norm(alias);
      if (!k) return `"${a.s}" has an empty spelling`;
      if (seen.has(k) && seen.get(k) !== a.name) return `"${alias.trim()}" is already a spelling of "${seen.get(k)}"`;
      seen.set(k, a.name);
    }
  }
  return null;
}

const clean = (s) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f]/g, ' ').split('|').map((x) => x.trim()).filter(Boolean).join('|') : '');
const tidy = (e) => {
  const out = {};
  if (Number.isInteger(e.off)) out.off = e.off;
  if (e.drop?.length) out.drop = [...new Set(e.drop)];
  if (Object.keys(e.tier ?? {}).length) out.tier = e.tier;
  if (Object.keys(e.text ?? {}).length) out.text = e.text;
  return out;
};

// An admin request -> { q, edit } (edit null: back to prompts.js), or { error }. `base` is the question as prompts.js
// has it, `current` its stored edit, `today` the day number. Requests:
//   { q, op: 'remove' }                                  out of play from tomorrow
//   { q, op: 'restore' }                                 back in play
//   { q, op: 'answer', name, text?, tier?, drop?, reset? } change one answer (reset: as prompts.js has it)
export function nextEdit(body, base, current, today) {
  if (!base) return { error: 'no such question' };
  const e = { ...(current ?? {}), drop: [...(current?.drop ?? [])], tier: { ...(current?.tier ?? {}) }, text: { ...(current?.text ?? {}) } };
  if (body?.op === 'remove') e.off = Math.max(today + 1, 1);
  else if (body?.op === 'restore') delete e.off;
  else if (body?.op === 'answer') {
    const name = String(body.name ?? '');
    if (!answersOf(base).some((a) => a.name === name)) return { error: 'no such answer' };
    if (body.reset) {
      e.drop = e.drop.filter((n) => n !== name);
      delete e.tier[name];
      delete e.text[name];
    } else if (body.drop) {
      if (!e.drop.includes(name)) e.drop.push(name);
    } else {
      if (body.text != null) {
        const text = clean(body.text);
        if (!text || text.length > MAX_TEXT) return { error: 'bad answer text' };
        const original = answersOf(base).find((a) => a.name === name).s;
        if (text === original) delete e.text[name];
        else e.text[name] = text;
      }
      if (body.tier != null) {
        if (!TIER_ORDER.includes(body.tier)) return { error: 'bad rarity' };
        const original = answersOf(base).find((a) => a.name === name).tier;
        // A new gem replaces any gem chosen before; prompts.js's own gem then drops to Deep (see edited).
        if (body.tier === GEM) for (const [n, t] of Object.entries(e.tier)) if (t === GEM) delete e.tier[n];
        if (body.tier === original) delete e.tier[name];
        else e.tier[name] = body.tier;
        // Moving the only gem away leaves none: problem() refuses that below.
      }
    }
  } else return { error: 'bad request' };
  const out = tidy(e);
  const why = problem(edited(base, out));
  if (why) return { error: why };
  return { q: base.q, edit: Object.keys(out).length ? out : null };
}

// Redis commands to store it (one hash field per question; none left means the question is as prompts.js has it).
export const saveCommands = ({ q, edit }) => (edit ? [['HSET', BANK_KEY, q, JSON.stringify(edit)]] : [['HDEL', BANK_KEY, q]]);

// Many questions at once, from the admin page's checkboxes: { qs: [q...], op: 'remove' | 'restore' }. `byQ` maps a
// question to its prompts.js entry, `current` holds the stored edits ({ q: edit }). Returns { changes: [{ q, edit }] }
// for the questions it changes, or { error } (and changes nothing) if any question is unknown. A question already
// out is left as it is when removing (removing it again would move its day and put it back in play until then),
// and one in play is left as it is when restoring.
export const BULK_MAX = 200;
export function bulkEdits(body, byQ, current, today) {
  const op = body?.op;
  if (!['remove', 'restore'].includes(op) || !Array.isArray(body.qs) || !body.qs.length || body.qs.length > BULK_MAX) return { error: 'bad request' };
  const changes = [];
  for (const q of new Set(body.qs.map(String))) {
    const out = Number.isInteger(current?.[q]?.off);
    if (op === 'remove' ? out : !out) {
      if (!byQ.get(q)) return { error: `no such question: ${q}` };
      continue;
    }
    const next = nextEdit({ q, op }, byQ.get(q), current?.[q], today);
    if (next.error) return { error: `${next.error}: ${q}` };
    changes.push(next);
  }
  return { changes };
}
