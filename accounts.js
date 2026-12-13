// Shared rules for player accounts: used by the Vercel functions (api/auth.js, api/account.js), by the local server
// and by the game. Accounts are optional: everything here only ever adds to a game that works without one.
// Pure: no DOM, no store, so `node --test` covers all of it.
import { ROUNDS, TIERS } from './logic.js';
import { offensiveName } from './names.js';

// ---- Usernames and passwords ----
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;
const USERNAME = /^[A-Za-z0-9_]+$/;
// Names a player could use to pass for the game itself (they will show on the leaderboard).
const RESERVED = new Set(['admin', 'administrator', 'mellion', 'scotty', 'moderator', 'mod', 'staff', 'support', 'root', 'system', 'cmu', 'carnegiemellon', 'anonymous', 'guest', 'null', 'undefined', 'me', 'you']);

export const usernameKey = (name) => String(name).toLowerCase(); // "Scotty_Dog" and "scotty_dog" are the same account

// Returns an error message for the player, or '' when the name is fine.
export function usernameProblem(name) {
  if (typeof name !== 'string') return 'Pick a username.';
  if (name.length < USERNAME_MIN || name.length > USERNAME_MAX) return `Usernames are ${USERNAME_MIN}–${USERNAME_MAX} characters.`;
  if (!USERNAME.test(name)) return 'Use letters, numbers and _ only.';
  if (RESERVED.has(usernameKey(name).replace(/_/g, ''))) return 'That username is reserved. Try another.';
  if (offensiveName(name)) return 'That username isn’t allowed. Pick something else.'; // names.js: it will be shown on public leaderboards
  return '';
}

export function passwordProblem(password, username = '') {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN) return `Passwords need at least ${PASSWORD_MIN} characters.`;
  if (password.length > PASSWORD_MAX) return `Passwords can be at most ${PASSWORD_MAX} characters.`;
  if (username && password.toLowerCase() === String(username).toLowerCase()) return 'Your password can’t be your username.';
  return '';
}

// ---- Andrew accounts: CMU runs Google Workspace for @andrew.cmu.edu, and Google sends those sign-ins through CMU's own
// login page (Andrew ID + Duo). Google's id_token names the Workspace domain in `hd`, which only Workspace accounts carry,
// so it can't be faked with a personal Gmail.
export const CMU_DOMAINS = ['andrew.cmu.edu', 'cmu.edu'];
export const isCmuDomain = (hd) => typeof hd === 'string' && CMU_DOMAINS.includes(hd.toLowerCase());

// ---- Saved games ----
const MAX_TEXT = 120;
const cleanText = (s, max = MAX_TEXT) => (typeof s === 'string' ? s.slice(0, max) : '');

// One answer as the game stores it ({ tier, answer, points, gem, tried? }), checked and trimmed to those fields.
// Points must be what the tier is worth, so a hand-edited score can't be saved.
export function cleanResult(r) {
  if (r === null || typeof r !== 'object') return null;
  const tier = r.tier ?? null;
  if (tier !== null && !Object.hasOwn(TIERS, tier)) return null;
  if (r.points !== (tier ? TIERS[tier].points : 0)) return null;
  const out = { tier, answer: cleanText(r.answer, 80), points: r.points, gem: cleanText(r.gem) };
  if (typeof r.tried === 'string' && r.tried) out.tried = cleanText(r.tried, 80);
  return out;
}

// A day's answers so far (1 to 7 of them), or null if anything in it is not something the game writes.
export function cleanDay(results) {
  if (!Array.isArray(results) || !results.length || results.length > ROUNDS) return null;
  const out = results.map(cleanResult);
  return out.every(Boolean) ? out : null;
}

// An unlimited run: any number of answers, kept only as tiers (the run is random, so the answers mean little later).
export const MAX_UNLIMITED = 500;
export function cleanRun(results) {
  if (!Array.isArray(results) || !results.length || results.length > MAX_UNLIMITED) return null;
  const out = results.map(cleanResult);
  return out.every(Boolean) ? out : null;
}

export const validDay = (day, today) => Number.isInteger(day) && day >= 1 && day <= today + 1; // as scores.js: the player's clock may run a day ahead
export const dayScore = (results) => results.reduce((s, r) => s + r.points, 0);
export const complete = (results) => Array.isArray(results) && results.length === ROUNDS;

const sameAnswer = (a, b) => a.tier === b.tier && a.points === b.points;
// Two copies of one day (this device and the account): the one that got further wins, but only if it continues the
// other. An answer once given can't be replaced from another device, so switching phones never rerolls a prompt.
// Returns the copy to keep.
export function mergeDay(kept, incoming) {
  if (!kept?.length) return incoming;
  if (!incoming?.length) return kept;
  if (incoming.length <= kept.length) return kept;
  return kept.every((r, i) => sameAnswer(r, incoming[i])) ? incoming : kept;
}

// ---- Stats, from every saved day plus the unlimited counters ----
export function computeStats(days, today, unlimited = {}) {
  const tiers = Object.fromEntries([...Object.keys(TIERS), 'miss'].map((t) => [t, 0]));
  const done = [];
  for (const [d, results] of Object.entries(days ?? {})) {
    if (!complete(results)) continue;
    done.push({ day: Number(d), score: dayScore(results) });
    for (const r of results) tiers[r.tier ?? 'miss'] += 1;
  }
  done.sort((a, b) => a.day - b.day);
  const played = new Set(done.map((g) => g.day));
  // Streak: finished days in a row, up to today (yesterday counts while today isn't played yet).
  let current = 0;
  for (let d = played.has(today) ? today : today - 1; played.has(d); d--) current += 1;
  let longest = 0;
  let run = 0;
  for (let i = 0; i < done.length; i++) {
    run = i && done[i].day === done[i - 1].day + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  const best = done.reduce((b, g) => (!b || g.score > b.score ? g : b), null);
  const total = done.reduce((s, g) => s + g.score, 0);
  return {
    daily: {
      played: done.length,
      total,
      average: done.length ? Math.round(total / done.length) : 0,
      best: best ? { day: best.day, score: best.score } : null,
      streak: current,
      longestStreak: longest,
      tiers,
      recent: done.slice(-14).reverse(), // the last two weeks of finished days, newest first
    },
    unlimited: {
      runs: Number(unlimited.runs) || 0,
      best: Number(unlimited.best) || 0,
      total: Number(unlimited.points) || 0,
      prompts: Number(unlimited.prompts) || 0,
      mellions: Number(unlimited.mellions) || 0,
    },
  };
}

// ---- Store keys (Upstash Redis). The leaderboard sets are filled now so the board has history from day one. ----
export const K = {
  user: (uid) => `mellion:user:${uid}`, // hash: name, created, pw?, google?, email?, cmu?
  username: (name) => `mellion:username:${usernameKey(name)}`, // -> uid
  google: (sub) => `mellion:google:${sub}`, // -> uid
  googles: (uid) => `mellion:googles:${uid}`, // set of the Google accounts (subs) that sign in to uid: a Gmail, then an Andrew one
  session: (hash) => `mellion:session:${hash}`, // -> uid (expires)
  sessions: (uid) => `mellion:sessions:${uid}`, // set of that user's session hashes, to sign out everywhere / delete
  pending: (hash) => `mellion:pending:${hash}`, // a Google sign-in waiting for its username (expires)
  days: (uid) => `mellion:days:${uid}`, // hash: day -> JSON results
  runs: (uid) => `mellion:runs:${uid}`, // list of recent unlimited runs (JSON), newest first
  unlimited: (uid) => `mellion:unlimited:${uid}`, // hash: runs, points, prompts, mellions, best
  boardDay: (day) => `mellion:board:day:${day}`, // sorted set: uid -> that day's score, first finish only
  boardUnlimited: 'mellion:board:unlimited', // sorted set: uid -> best unlimited run
  boardTotal: 'mellion:board:daily-total', // sorted set: uid -> all daily points
};
export const KEEP_RUNS = 50;
