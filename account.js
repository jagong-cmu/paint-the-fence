// Optional accounts, in the browser: the Account button in the HUD, its dialog (sign in with Google or an Andrew
// account, pick a username the first time, your stats), and keeping this device's saved days in step with the account.
// Nothing here is needed to play: with no account, or no account server (GitHub Pages, an outage), the button just
// isn't shown and the game is exactly as before. Google is the only way in, so no Google set-up means no button. The server side is api/auth.js and api/account.js.
import { TIERS } from './logic.js';
import { mergeDay, cleanDay, usernameProblem } from './accounts.js';
import { initBoard, goToBoard, showInlineBoard } from './board.js';

const $ = (id) => document.getElementById(id);
const DAY_KEY = /^ptf-day-(\d+)$/; // how game.js saves each daily climb
let me = null; // the signed-in player (api/auth.js publicUser), or null
let pending = null; // a Google sign-in waiting for a username
let providers = {};
let available = false;
let opts = { onDaysChanged: () => {} };
let snapshot = null; // the last GET /api/account: stats and recent runs
let settled; // resolves once we know whether anyone is signed in
let from = null; // what had focus before the dialog opened

async function api(url, init = {}, ms = 4000) {
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), ms);
  try {
    const res = await fetch(url, {
      credentials: 'same-origin',
      ...init,
      headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: stop.signal,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  } finally {
    clearTimeout(t);
  }
}

// ---- This device's saved days <-> the account ----
function localDays() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const m = DAY_KEY.exec(localStorage.key(i));
      if (!m) continue;
      const r = cleanDay(JSON.parse(localStorage.getItem(m[0])));
      if (r) out[m[1]] = r;
    }
  } catch { /* private mode: nothing saved here */ }
  return out;
}
// Brings the account's days onto this device and this device's days into the account. Returns the days whose
// saved answers changed here (another device got further), so the game can pick them up.
async function sync() {
  const got = await api('./api/account');
  if (!got.ok) return [];
  snapshot = got.data;
  const server = got.data.days ?? {};
  const local = localDays();
  const changed = [];
  const push = {};
  for (const d of new Set([...Object.keys(server), ...Object.keys(local)])) {
    const keep = mergeDay(local[d], server[d]);
    if (keep !== local[d] && keep?.length > (local[d]?.length ?? 0)) {
      try { localStorage.setItem(`ptf-day-${d}`, JSON.stringify(keep)); changed.push(Number(d)); } catch { /* not kept */ }
    }
    if (local[d] && mergeDay(server[d], local[d]) === local[d] && local[d] !== server[d] && local[d].length > (server[d]?.length ?? 0)) push[d] = local[d];
  }
  if (Object.keys(push).length) {
    await api('./api/account', { method: 'POST', body: { daily: push } });
    const again = await api('./api/account');
    if (again.ok) snapshot = again.data;
  }
  render();
  return changed;
}

// The game saved a daily answer: keep the account up to date (silently; a failure is fixed by the next sync).
// Resolves once it's saved, so the end screen's leaderboard can wait for the last answer.
export async function saveDay(day, results) {
  await settled;
  if (!me || !results.length) return;
  const r = await api('./api/account', { method: 'POST', body: { daily: { [day]: results } }, keepalive: true });
  if (r.ok && results.length === 7) refresh();
}
// An unlimited run ended.
export async function recordRun(results) {
  await settled;
  if (!me || !results.length) return;
  const r = await api('./api/account', { method: 'POST', body: { unlimited: results }, keepalive: true });
  if (r.ok && snapshot) { snapshot.stats = r.data.stats; render(); }
}
async function refresh() {
  const got = await api('./api/account');
  if (got.ok) { snapshot = got.data; render(); }
}

// ---- After a game, signed out: a popup inviting the player onto the leaderboards ----
// A finished daily climb is saved on this device, so signing in afterwards brings it into the account and onto the
// day's board (sync). An unlimited run isn't saved anywhere, so the popup keeps it here while the player goes off to
// Google, and the account picks it up when they come back (sendHeldRun).
const JOIN_OFF = 'mellion-join-off'; // "Don't ask again"
const HELD_RUN = 'mellion-held-run';
const HOLD_FOR = 30 * 60 * 1000; // long enough to sign in and pick a username
let joinRun = null;
export async function suggestJoin({ unlimited = false, score = 0, prompts = 0, results = [] } = {}) {
  await settled;
  if (!available || !providers.google || me || pending) return;
  try { if (localStorage.getItem(JOIN_OFF) === '1') return; } catch { /* private mode: ask */ }
  joinRun = unlimited ? results : null;
  $('join-text').textContent = unlimited
    ? `You climbed ${score} ft in ${prompts} prompt${prompts === 1 ? '' : 's'}. Create a free account and this run goes on the unlimited leaderboard.`
    : `You climbed ${score} ft today. Create a free account and your score goes on today’s leaderboard, with your streak saved on every device.`;
  $('join-andrew').href = signInUrl('cmu');
  $('join-google').href = signInUrl('google');
  if (!$('join').open) { from = document.activeElement; $('join').showModal(); }
  $('join-andrew').focus();
}
async function sendHeldRun() {
  let held = null;
  try { held = JSON.parse(localStorage.getItem(HELD_RUN)); localStorage.removeItem(HELD_RUN); } catch { /* nothing held */ }
  if (held?.results?.length && Date.now() - held.at < HOLD_FOR) await recordRun(held.results);
}

// ---- The HUD button, the end screen's line, and the dialog ----
const nextPage = () => {
  const p = new URLSearchParams(location.search);
  if (p.has('unlimited')) return '/?unlimited';
  if (p.get('day')) return `/?day=${encodeURIComponent(p.get('day'))}`;
  return '/';
};
const signInUrl = (provider) => `./api/auth?start=${provider}&next=${encodeURIComponent(nextPage())}`;

function render() {
  const btn = $('account-btn');
  btn.hidden = !available || !providers.google;
  btn.textContent = me ? me.username : 'Sign in';
  btn.classList.toggle('signed-in', Boolean(me));
  btn.setAttribute('aria-label', me ? `Your account: ${me.username}${me.cmu ? ', CMU' : ''}` : 'Sign in or create an account (optional)');
  btn.title = me ? 'Your stats' : 'Optional: save your stats across devices';
  for (const line of document.querySelectorAll('.account-line')) {
    line.hidden = !available || !providers.google;
    if (me) {
      line.textContent = `Saved to your account, ${me.username}. `;
      line.append(link('See your stats', () => open('profile')), ' · ', link('Leaderboard', goToBoard));
    } else {
      line.replaceChildren(link('Sign in', () => open('signin')), ' (optional) to keep your stats and streak and get on the ', link('leaderboards', goToBoard), '.');
    }
  }
  for (const b of document.querySelectorAll('.open-board')) b.hidden = !available || !providers.google; // the boards live on the account server
  if ($('account').open) fill();
}
function link(text, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'link-btn';
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

let view = 'signin';
function show(v) {
  view = v;
  for (const id of ['acct-signin', 'acct-choose', 'acct-profile']) $(id).hidden = id !== `acct-${v}`;
  $('account-title').textContent = { signin: 'Sign in', choose: 'Pick a username', profile: me?.username ?? 'Your account' }[v];
  fill();
}
function say(id, text, field) {
  $(id).textContent = text;
  if (field) field.focus();
}

function fill() {
  if (view === 'signin') {
    $('acct-andrew').href = signInUrl('cmu');
    $('acct-google').href = signInUrl('google');
  }
  if (view === 'choose') $('acct-choose-who').textContent = pending ? `Signed in with ${pending.cmu ? 'your Andrew account' : 'Google'}${pending.email ? ` (${pending.email})` : ''}. One last step: the name other players will see.` : '';
  if (view === 'profile' && me) drawProfile();
}

function stat(label, value) {
  const d = document.createElement('div');
  d.className = 'acct-stat';
  const b = document.createElement('b');
  b.textContent = value;
  const s = document.createElement('span');
  s.textContent = label;
  d.append(b, s);
  return d;
}
function drawProfile() {
  $('acct-cmu-badge').hidden = !me.cmu;
  $('acct-how').textContent = `Signs in with ${me.cmu ? 'your Andrew account' : 'Google'}${me.email ? ` (${me.email})` : ''}.`;
  $('acct-link-andrew').hidden = me.cmu || !providers.google;
  $('acct-link-andrew').href = signInUrl('cmu');
  const s = snapshot?.stats;
  if (!s) { $('acct-daily').replaceChildren(stat('Loading your stats…', '…')); $('acct-unlimited').replaceChildren(); $('acct-tiers').replaceChildren(); return; }
  const d = s.daily;
  $('acct-daily').replaceChildren(
    stat('Daily climbs', d.played),
    stat('Average', `${d.average} ft`),
    stat('Best', d.best ? `${d.best.score} ft` : '—'),
    stat('Streak', d.streak),
    stat('Longest streak', d.longestStreak),
  );
  $('acct-tiers').replaceChildren(...[...Object.keys(TIERS).reverse(), 'miss'].map((t) => {
    const li = document.createElement('li');
    const badge = document.createElement('span');
    badge.className = `badge ${t}`;
    badge.textContent = t === 'miss' ? 'Miss' : TIERS[t].name;
    li.append(badge, ` × ${d.tiers[t] ?? 0}`);
    return li;
  }));
  const u = s.unlimited;
  $('acct-unlimited').replaceChildren(stat('Unlimited runs', u.runs), stat('Best run', `${u.best} ft`), stat('Prompts', u.prompts), stat('Mellions', u.mellions));
}

export function open(v = me ? 'profile' : pending ? 'choose' : 'signin', message = '') {
  from = document.activeElement;
  $('acct-delete-row').hidden = true;
  for (const id of ['acct-status', 'acct-choose-status', 'acct-profile-status']) $(id).textContent = '';
  if (!$('account').open) $('account').showModal();
  show(v);
  if (message) say(v === 'profile' ? 'acct-profile-status' : v === 'choose' ? 'acct-choose-status' : 'acct-status', message);
  if (v === 'signin') $('acct-andrew').focus();
  if (v === 'choose') $('acct-choose-name').focus();
  if (v === 'profile') { $('acct-close').focus(); refresh(); }
}

async function signedIn(user) {
  me = user;
  pending = null;
  render();
  show('profile');
  const changed = await sync();
  if (changed.length) opts.onDaysChanged(changed);
  await sendHeldRun();
  redrawBoard();
}
// The end screen's leaderboard, drawn again when who is signed in changes (your row, the line under it).
const redrawBoard = () => { if (!$('summary').hidden) showInlineBoard(); };

function wire() {
  $('account-btn').addEventListener('click', () => open());
  $('acct-close').addEventListener('click', () => $('account').close());
  $('account').addEventListener('close', () => { from?.focus?.(); from = null; });
  $('account').addEventListener('click', (e) => { // a click on the backdrop (outside the box) closes it
    const r = $('account').getBoundingClientRect();
    if (e.target === $('account') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) $('account').close();
  });
  $('acct-choose-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = $('acct-choose-name').value.trim();
    const problem = usernameProblem(username);
    if (problem) return say('acct-choose-status', problem, $('acct-choose-name'));
    $('acct-choose-save').disabled = true;
    say('acct-choose-status', 'Saving…');
    const r = await api('./api/auth', { method: 'POST', body: { action: 'finish', username } });
    $('acct-choose-save').disabled = false;
    if (!r.ok) return say('acct-choose-status', r.data.error || 'Couldn’t reach the server. Try again in a bit.', $('acct-choose-name'));
    await signedIn(r.data.user);
  });
  $('acct-choose-cancel').addEventListener('click', async () => {
    await api('./api/auth', { method: 'POST', body: { action: 'cancel' } });
    pending = null;
    $('account').close();
  });

  $('acct-logout').addEventListener('click', async () => {
    await api('./api/auth', { method: 'POST', body: { action: 'logout' } });
    me = null;
    snapshot = null;
    render();
    show('signin');
    say('acct-status', 'Signed out. Your games stay saved on this device and in your account.');
    redrawBoard();
  });
  $('acct-delete').addEventListener('click', () => {
    $('acct-delete-row').hidden = false;
    $('acct-delete-confirm').value = '';
    $('acct-delete-confirm').focus();
  });
  $('acct-delete-go').addEventListener('click', async () => {
    const r = await api('./api/auth', { method: 'POST', body: { action: 'delete', confirm: $('acct-delete-confirm').value.trim() } });
    if (!r.ok) return say('acct-profile-status', r.data.error || 'Couldn’t delete it. Try again in a bit.', $('acct-delete-confirm'));
    me = null;
    snapshot = null;
    render();
    show('signin');
    say('acct-status', 'Your account and everything saved with it are deleted. Games on this device stay here.');
  });

  // The popup after a game (suggestJoin).
  $('join').addEventListener('close', () => { from?.focus?.(); from = null; });
  $('join').addEventListener('click', (e) => { // a click on the backdrop closes it
    const r = $('join').getBoundingClientRect();
    if (e.target === $('join') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) $('join').close();
  });
  for (const id of ['join-andrew', 'join-google']) {
    $(id).addEventListener('click', () => {
      if (!joinRun) return;
      try { localStorage.setItem(HELD_RUN, JSON.stringify({ at: Date.now(), results: joinRun })); } catch { /* not kept: the run just won't count */ }
    });
  }
  $('join-later').addEventListener('click', () => $('join').close());
  $('join-board').addEventListener('click', () => { $('join').close(); goToBoard(); });
  $('join-never').addEventListener('click', () => {
    try { localStorage.setItem(JOIN_OFF, '1'); } catch { /* private mode */ }
    $('join').close();
  });
}

// What Google's round trip came back with (?auth=…): opens the dialog where there's something to say or do.
const RETURNS = {
  choose: ['choose'],
  linked: ['profile', 'Andrew account added. You’re marked as CMU.'],
  'linked-elsewhere': [null, 'That Google account already belongs to another Mellion account.'],
  'not-cmu': ['signin', 'That wasn’t an Andrew account. Use “Sign in with Andrew ID”, or continue with Google instead.'],
  error: [null, 'Signing in didn’t work. Try again.'],
  unavailable: ['signin', 'Accounts aren’t available right now. You can keep playing without one.'],
};

// Starts it all; resolves (within about 2.5s, however slow the server) with the days another device moved on.
export function initAccount(o = {}) {
  opts = { ...opts, ...o };
  wire();
  initBoard({ signedIn: () => me, signIn: () => open('signin'), ready: () => settled.then(() => available && Boolean(providers.google)) });
  const params = new URLSearchParams(location.search);
  const came = params.get('auth');
  if (came) { // tidy the address bar: a reload shouldn't replay the message
    params.delete('auth');
    history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  }
  let late = false;
  const work = (async () => {
    const r = await api('./api/auth');
    available = r.ok;
    me = r.data.user ?? null;
    pending = r.data.pending ?? null;
    providers = r.data.providers ?? {};
    render();
    const changed = me ? await sync() : [];
    if (late && changed.length) opts.onDaysChanged(changed);
    if (me) sendHeldRun(); // back from Google into an existing account with an unlimited run held for it
    const [v, msg] = RETURNS[came] ?? [];
    if (came && RETURNS[came] && available) {
      // Run after the game has drawn its first screen (initAccount is awaited before that).
      setTimeout(() => open(v ?? (me ? 'profile' : 'signin'), msg ?? ''), 0);
    }
    return changed;
  })();
  settled = work.catch(() => []);
  return Promise.race([settled, new Promise((done) => setTimeout(() => { late = true; done([]); }, 2500))]);
}
