// The leaderboards, in the browser. The end screen shows the board for the game just played, in the results card
// (the top 10 and your own place). A dialog with two tabs has the rest: Daily ranks one daily climb's
// players by score (today's by default, with arrows back through earlier days); Unlimited ranks everyone's best
// unlimited run, for all time. Anyone can look; players with accounts are on them. account.js shows the buttons that
// open them (only when the account server is there) and hands over who is signed in. The server is api/leaderboard.js.
import { dayNumber } from './logic.js';
import { dateOfDay } from './schedule.js';

const $ = (id) => document.getElementById(id);
let tab = 'daily';
let day = 1;
let today = 1;
let from = null; // what had focus before the dialog opened
let asked = 0; // the latest request, so a slow answer for another tab or day never draws over the current one
let opts = { signedIn: () => null, signIn: () => {}, ready: async () => false };
export const INLINE_ROWS = 10;

async function get(url, ms = 5000) {
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), ms);
  try {
    const res = await fetch(url, { credentials: 'same-origin', signal: stop.signal });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const dayName = (d) => (d === today ? 'Today' : d === today - 1 ? 'Yesterday' : d === today + 1 ? 'Tomorrow' : DATE.format(dateOfDay(d)));

function row(r, which = tab) {
  const li = el('li', `board-row${r.me ? ' me' : ''}${r.rank <= 3 ? ` top${r.rank}` : ''}`);
  const name = el('span', 'board-name');
  name.append(el('span', 'board-user', r.username));
  if (r.cmu) name.append(el('span', 'acct-cmu', 'CMU'));
  if (r.me) name.append(el('span', 'board-you', 'you'));
  const score = el('span', 'board-score', `${r.score.toLocaleString()} ft`);
  if (which === 'unlimited' && r.prompts) score.append(el('small', '', ` · ${r.prompts} prompt${r.prompts === 1 ? '' : 's'}`));
  li.append(el('span', 'board-rank', `#${r.rank}`), name, score);
  li.setAttribute('aria-label', `Rank ${r.rank}: ${r.username}${r.cmu ? ', CMU' : ''}${r.me ? ' (you)' : ''}, ${r.score} feet${which === 'unlimited' && r.prompts ? ` in ${r.prompts} prompts` : ''}`);
  return li;
}

// Under a board: how to get on it, for a player who isn't.
function joinLine(line, data, which, d) {
  line.replaceChildren();
  if (!opts.signedIn()) {
    line.append('Only players with accounts go on the boards. ');
    const b = el('button', 'link-btn', 'Sign in to join');
    b.type = 'button';
    b.addEventListener('click', () => { if ($('board').open) $('board').close(); opts.signIn(); });
    line.append(b);
  } else if (!data.me) {
    line.textContent = which === 'unlimited'
      ? 'Finish an unlimited run while signed in and your best one goes up here.'
      : d >= today ? 'Finish today’s climb while signed in to get on this board.' : 'You didn’t finish this climb while signed in.';
  }
  line.hidden = !line.childNodes.length;
}
const playersLine = (data, shown) => (data.players
  ? `${data.players} player${data.players === 1 ? '' : 's'}${data.players > shown ? `, top ${shown} shown` : ''}`
  : 'Nobody is on this board yet. Be the first.');
// The rows to draw: the top `limit`, then the player's own row under a gap when it isn't among them.
function rowsOf(data, which, limit = Infinity) {
  const top = data.rows.slice(0, limit);
  const out = top.map((r) => row(r, which));
  if (data.me && !top.some((r) => r.me)) out.push(el('li', 'board-gap', '⋯'), row(data.me, which));
  return out;
}
const boardUrl = (which, d) => `./api/leaderboard?board=${which}${which === 'daily' ? `&day=${d}` : ''}`;
function playedNow() { // the board for the game on screen, as game.js picks the day
  const params = new URLSearchParams(location.search);
  today = Math.max(today, dayNumber(new Date()));
  const which = params.has('unlimited') ? 'unlimited' : 'daily';
  return { which, d: Math.min(Math.max(1, Math.floor(Number(params.get('day'))) || today), today) };
}

// ---- In the results card (the end screen) ----
let inlineAsked = 0;
let inlineWait = null;
// Draws the board for the game just played into the end screen. `wait`: the save of that game, so it's on the board.
export async function showInlineBoard(wait = null) {
  const n = ++inlineAsked;
  inlineWait = wait ?? inlineWait;
  const box = $('summary-board');
  if (!(await opts.ready())) { box.hidden = true; return; }
  const { which, d } = playedNow();
  $('summary-board-title').textContent = which === 'unlimited' ? 'Unlimited leaderboard' : d === today ? 'Today’s leaderboard' : `Leaderboard · #${d}`;
  $('summary-board-sub').textContent = which === 'unlimited' ? 'Best single run, all time.' : 'Highest scores on this climb. First finishes count.';
  box.hidden = false;
  await Promise.resolve(inlineWait).catch(() => {});
  const data = await get(boardUrl(which, d));
  if (n !== inlineAsked) return;
  if (!data) {
    $('summary-board-rows').replaceChildren();
    $('summary-board-status').textContent = 'Couldn’t load the leaderboard. Try again in a bit.';
    return;
  }
  $('summary-board-rows').replaceChildren(...rowsOf(data, which, INLINE_ROWS));
  $('summary-board-status').textContent = playersLine(data, Math.min(INLINE_ROWS, data.rows.length));
  joinLine($('summary-board-join'), data, which, d);
}
// The way to the leaderboard from any link: on the end screen, the board in the results card; elsewhere, the dialog.
export function goToBoard() {
  const box = $('summary-board');
  if (box && !box.hidden && !$('summary').hidden) {
    box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    $('summary-board-title').focus({ preventScroll: true });
  } else openBoard();
}

async function load() {
  const n = ++asked;
  const daily = tab === 'daily';
  $('board-tab-daily').setAttribute('aria-selected', String(daily));
  $('board-tab-unlimited').setAttribute('aria-selected', String(!daily));
  $('board-day-nav').hidden = !daily;
  $('board-day').textContent = `#${day} · ${dayName(day)}`;
  $('board-prev').disabled = day <= 1;
  $('board-next').disabled = day >= today;
  $('board-sub').textContent = daily ? 'Highest scores on this daily climb. Your first finish counts.' : 'Best single unlimited run, all time.';
  $('board-status').textContent = 'Loading…';
  $('board-rows').replaceChildren();
  $('board-join').hidden = true;
  const data = await get(boardUrl(tab, day));
  if (n !== asked) return;
  if (!data) { $('board-status').textContent = 'Couldn’t load the leaderboard. Try again in a bit.'; return; }
  if (daily && data.today) today = Math.max(today, data.today);
  $('board-next').disabled = day >= today;
  $('board-rows').replaceChildren(...rowsOf(data, tab));
  $('board-status').textContent = playersLine(data, data.rows.length);
  joinLine($('board-join'), data, tab, day);
}

export function openBoard(which) {
  const now = playedNow();
  tab = which ?? now.which;
  day = now.d;
  from = document.activeElement;
  if (!$('board').open) $('board').showModal();
  $(`board-tab-${tab}`).focus();
  load();
}

export function initBoard(o = {}) {
  opts = { ...opts, ...o };
  for (const b of document.querySelectorAll('.open-board')) b.addEventListener('click', () => goToBoard());
  $('summary-board-all').addEventListener('click', () => openBoard());
  $('board-close').addEventListener('click', () => $('board').close());
  $('board').addEventListener('close', () => { from?.focus?.(); from = null; });
  $('board').addEventListener('click', (e) => { // a click on the backdrop (outside the box) closes it
    const r = $('board').getBoundingClientRect();
    if (e.target === $('board') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) $('board').close();
  });
  for (const t of ['daily', 'unlimited']) {
    $(`board-tab-${t}`).addEventListener('click', () => { if (tab !== t) { tab = t; load(); } });
  }
  // Arrow keys move between the two tabs, as tabs do.
  $('board-tabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    tab = tab === 'daily' ? 'unlimited' : 'daily';
    $(`board-tab-${tab}`).focus();
    load();
  });
  $('board-prev').addEventListener('click', () => { if (day > 1) { day -= 1; load(); } });
  $('board-next').addEventListener('click', () => { if (day < today) { day += 1; load(); } });
}
