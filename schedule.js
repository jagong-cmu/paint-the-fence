// Hand-picked daily climbs. An admin picks the 7 prompts for a day on /admin.html; the picks are stored
// by question text (api/schedule.js). Every day's set comes from dailySchedule (logic.js), which plays a
// day's picks first and fills the rest with the least recently played prompts, so nothing repeats within
// NO_REPEAT_DAYS days while the bank allows it. A pick whose question has since left the bank is skipped.
// The server works out the day's set (daySet) so players never see picks for days that haven't started.
// Shared by the game, the admin page, the Vercel function and the local server.
import { ROUNDS, dailyPrompts } from './logic.js';

export const EPOCH_UTC = Date.UTC(2026, 11, 1); // day #1, as in logic.js
export const MAX_RANGE = 2000; // days per admin listing: the admin page loads every day from #1
export const scheduleKey = (day) => `mellion:schedule:${day}`; // the store's copy of a day's picks (JSON list of questions)

// Picks as the store keeps them: up to ROUNDS distinct question texts that exist in the bank, or null.
export function cleanPicks(picks, questions) {
  if (!Array.isArray(picks)) return null;
  const out = [];
  for (const q of picks) if (typeof q === 'string' && questions.has(q) && !out.includes(q)) out.push(q);
  return out.length ? out.slice(0, ROUNDS) : null;
}

// The question texts day `day` plays, given every picked day up to it ({ N: [q...] }).
// `retired`: questions the admin took out of the bank, from the day they go (bank.js).
export const daySet = (all, day, picked, retired = {}) => dailyPrompts(all, day, picked, retired).map((p) => p.q);

// The calendar date of daily climb #n (local date parts, for display).
export function dateOfDay(n) {
  const d = new Date(EPOCH_UTC + (n - 1) * 864e5);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

// Players may read a day's picks only once it has started somewhere (today, plus one for time zones ahead).
export const publicDay = (day, today) => Number.isInteger(day) && day >= 1 && day <= today + 1;
