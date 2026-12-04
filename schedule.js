// Hand-picked daily climbs. An admin picks the 7 prompts for a day on /admin.html; the picks are stored
// by question text (api/schedule.js) and the game plays them that day. A day without picks, or a pick
// whose question has since been removed from the bank, falls back to the automatic set (dailyPrompts).
// Shared by the game, the admin page, the Vercel function and the local server.
import { ROUNDS, dailyPrompts } from './logic.js';

export const EPOCH_UTC = Date.UTC(2026, 11, 1); // day #1, as in logic.js
export const MAX_RANGE = 62; // days per admin listing

// Picks as the store keeps them: up to ROUNDS distinct question texts that exist in the bank, or null.
export function cleanPicks(picks, questions) {
  if (!Array.isArray(picks)) return null;
  const out = [];
  for (const q of picks) if (typeof q === 'string' && questions.has(q) && !out.includes(q)) out.push(q);
  return out.length ? out.slice(0, ROUNDS) : null;
}

// The day's 7 prompts: the picks in order, any empty or missing slots filled from the automatic set.
export function resolveDay(all, day, picks) {
  const byQ = new Map(all.map((p) => [p.q, p]));
  const chosen = (picks ?? []).map((q) => byQ.get(q)).filter(Boolean).slice(0, ROUNDS);
  for (const p of dailyPrompts(all, day)) if (chosen.length < ROUNDS && !chosen.includes(p)) chosen.push(p);
  for (const p of all) if (chosen.length < ROUNDS && !chosen.includes(p)) chosen.push(p);
  return chosen;
}

// The calendar date of daily climb #n (local date parts, for display).
export function dateOfDay(n) {
  const d = new Date(EPOCH_UTC + (n - 1) * 864e5);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

// Players may read a day's picks only once it has started somewhere (today, plus one for time zones ahead).
export const publicDay = (day, today) => Number.isInteger(day) && day >= 1 && day <= today + 1;
