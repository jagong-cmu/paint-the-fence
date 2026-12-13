// Account rules (accounts.js) and the account functions (api/auth.js, api/account.js) end to end, on the in-memory
// store the local server uses. Google is stood in for by a fake token endpoint.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TIERS, dayNumber } from '../logic.js';
import { usernameProblem, passwordProblem, cleanDay, cleanResult, mergeDay, computeStats, isCmuDomain, K } from '../accounts.js';
import { createMemRedis } from '../scripts/mem-redis.js';

process.env.GOOGLE_CLIENT_ID = 'client-id';
process.env.GOOGLE_CLIENT_SECRET = 'client-secret';
const { useLocalStore } = await import('../api/_lib.js');
const { default: auth, AUTH_PER_HOUR, FAILS_PER_HOUR } = await import('../api/auth.js');
const { default: account } = await import('../api/account.js');
const { checkPassword, hashPassword, safeNext } = await import('../api/_auth.js');

const r = (tier, answer = 'x') => ({ tier, answer, points: tier ? TIERS[tier].points : 0, gem: 'Gem' });
const day7 = (tier = 'upper') => Array.from({ length: 7 }, () => r(tier));
const TODAY = dayNumber(new Date());
const OLD = Math.max(1, TODAY - 10); // a day played long enough ago that it no longer goes on a board

// ---- pure rules ----
test('usernames: 3-20 letters, digits and _; reserved names refused', () => {
  for (const ok of ['scotty_dog', 'abc', 'A1_b2', 'x'.repeat(20)]) assert.equal(usernameProblem(ok), '', ok);
  for (const bad of ['ab', 'x'.repeat(21), 'has space', 'émile', 'a-b', 'Admin', 'Scotty', 'm_e_l_l_i_o_n', null, 5]) assert.notEqual(usernameProblem(bad), '', String(bad));
});

test('passwords: at least 8 characters and not the username', () => {
  assert.equal(passwordProblem('longenough'), '');
  assert.notEqual(passwordProblem('short'), '');
  assert.notEqual(passwordProblem('ScottyDog1', 'scottydog1'), '');
  assert.notEqual(passwordProblem(undefined), '');
});

test('CMU domains: andrew.cmu.edu and cmu.edu only', () => {
  assert.ok(isCmuDomain('andrew.cmu.edu'));
  assert.ok(isCmuDomain('CMU.EDU'));
  for (const no of [undefined, '', 'gmail.com', 'pitt.edu', 'andrew.cmu.edu.evil.com']) assert.ok(!isCmuDomain(no), String(no));
});

test('saved answers: points must match the tier; extra fields dropped', () => {
  assert.deepEqual(cleanResult({ ...r('scotty'), extra: 1 }), r('scotty'));
  assert.equal(cleanResult({ ...r('scotty'), points: 700 }), null);
  assert.equal(cleanResult({ tier: 'god', points: 0 }), null);
  assert.equal(cleanResult({ tier: null, points: 5 }), null);
  assert.equal(cleanDay([]), null);
  assert.equal(cleanDay([...day7(), r('upper')]), null); // 8 answers in a 7-prompt day
  assert.equal(cleanDay([r('upper'), 'x']), null);
  assert.equal(cleanDay(day7()).length, 7);
});

test('mergeDay: the copy that got further wins, but never by rewriting an answer already given', () => {
  const two = [r('upper'), r(null)];
  const three = [...two, r('scotty')];
  assert.equal(mergeDay(undefined, two), two);
  assert.equal(mergeDay(two, three), three);
  assert.equal(mergeDay(three, two), three);
  const reroll = [r('scotty'), r('scotty'), r('scotty')]; // got further, but changed answer 1 and 2
  assert.equal(mergeDay(two, reroll), two);
});

test('stats: averages, best, streaks and tier counts from finished days only', () => {
  const days = { [TODAY]: day7('scotty'), [TODAY - 1]: day7('upper'), [TODAY - 2]: day7('upper'), [TODAY - 5]: day7(null), [TODAY - 6]: [r('upper')] };
  const s = computeStats(days, TODAY, { runs: '2', best: '340', points: '500', prompts: '20', mellions: '1' });
  assert.equal(s.daily.played, 4); // the unfinished day doesn't count
  assert.equal(s.daily.best.score, 700);
  assert.equal(s.daily.streak, 3);
  assert.equal(s.daily.longestStreak, 3);
  assert.equal(s.daily.average, Math.round((700 + 210 + 210 + 0) / 4));
  assert.equal(s.daily.tiers.scotty, 7);
  assert.equal(s.daily.tiers.miss, 7);
  assert.equal(s.daily.recent[0].day, TODAY);
  assert.deepEqual(s.unlimited, { runs: 2, best: 340, total: 500, prompts: 20, mellions: 1 });
  // Today not played yet: yesterday's streak is still alive.
  assert.equal(computeStats({ [TODAY - 1]: day7() }, TODAY).daily.streak, 1);
  assert.equal(computeStats({ [TODAY - 2]: day7() }, TODAY).daily.streak, 0);
});

test('passwords are salted scrypt hashes that check in either direction', async () => {
  const a = await hashPassword('hunter2hunter2');
  assert.notEqual(a, await hashPassword('hunter2hunter2'));
  assert.ok(await checkPassword('hunter2hunter2', a));
  assert.ok(!(await checkPassword('hunter2hunter3', a)));
  assert.ok(!(await checkPassword('anything', undefined))); // unknown user: still runs scrypt, still false
});

test('safeNext: only the game\'s own pages', () => {
  for (const ok of ['/', '/?unlimited', '/?day=4']) assert.equal(safeNext(ok), ok);
  for (const bad of ['//evil.com', 'https://evil.com', '/admin.html', '/?day=1&x=<y>', undefined]) assert.equal(safeNext(bad), '/');
});

// ---- the functions, with a cookie jar ----
function client(ip = '10.0.0.1') {
  const jar = {};
  async function call(handler, { method = 'GET', query = {}, body, headers = {} } = {}) {
    const out = { headers: {}, status: 200 };
    const res = {
      statusCode: 200,
      setHeader(k, v) { out.headers[k.toLowerCase()] = v; },
      status(c) { out.status = c; return this; },
      json(b) { out.body = b; return this; },
      end() { out.status = this.statusCode === 200 ? out.status : this.statusCode; return this; },
    };
    const cookie = Object.entries(jar).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('; ');
    await handler({ method, query, body, headers: { host: 'mellion.test', 'x-forwarded-for': ip, cookie, ...headers } }, res);
    for (const line of [].concat(out.headers['set-cookie'] ?? [])) {
      const [pair] = line.split(';');
      const [k, v] = pair.split('=');
      if (/Max-Age=0/.test(line)) delete jar[k]; else jar[k] = decodeURIComponent(v);
    }
    return out;
  }
  return { jar, call, post: (handler, body, headers) => call(handler, { method: 'POST', body, headers }) };
}
function freshStore(t) {
  const store = createMemRedis();
  useLocalStore(store);
  t.after(() => useLocalStore(null));
  return store;
}
// Google's token endpoint, answering with an id_token for these claims.
function fakeGoogle(t, claims) {
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.equal(String(url), 'https://oauth2.googleapis.com/token');
    const payload = Buffer.from(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'client-id', exp: Date.now() / 1000 + 600, email_verified: true, ...claims })).toString('base64url');
    return { ok: true, json: async () => ({ id_token: `h.${payload}.s` }) };
  };
  t.after(() => { globalThis.fetch = real; });
}
async function googleSignIn(c, provider = 'google', next = '/') {
  const start = await c.call(auth, { query: { start: provider, next } });
  assert.equal(start.status, 302);
  const to = new URL(start.headers.location);
  assert.equal(to.host, 'accounts.google.com');
  return { to, back: await c.call(auth, { query: { code: 'c0de', state: to.searchParams.get('state') } }) };
}

test('password accounts: sign up, stay signed in, sign out, sign in; names are unique ignoring case', async (t) => {
  freshStore(t);
  const a = client();
  const up = await a.post(auth, { action: 'signup', username: 'Scotty_Dog', password: 'plaidplaid' });
  assert.equal(up.status, 200);
  assert.equal(up.body.user.username, 'Scotty_Dog');
  assert.ok(a.jar.mellion_session);
  assert.match(up.headers['set-cookie'][0], /HttpOnly; SameSite=Lax/);
  assert.equal((await a.call(auth)).body.user.username, 'Scotty_Dog');

  const b = client('10.0.0.2');
  assert.equal((await b.post(auth, { action: 'signup', username: 'scotty_DOG', password: 'otherother' })).status, 409);
  assert.equal((await b.post(auth, { action: 'signup', username: 'ok_name', password: 'short' })).status, 400);

  await a.post(auth, { action: 'logout' });
  assert.equal((await a.call(auth)).body.user, null);
  assert.equal((await a.post(auth, { action: 'login', username: 'scotty_dog', password: 'wrongwrong' })).status, 401);
  assert.equal((await a.post(auth, { action: 'login', username: 'scotty_dog', password: 'plaidplaid' })).status, 200);
  assert.equal((await a.call(auth)).body.user.username, 'Scotty_Dog');
});

test('password sign-in: wrong passwords for one account are capped per hour', async (t) => {
  freshStore(t);
  const a = client();
  await a.post(auth, { action: 'signup', username: 'target', password: 'rightright' });
  for (let i = 0; i < FAILS_PER_HOUR; i++) {
    assert.equal((await client(`10.1.0.${i}`).post(auth, { action: 'login', username: 'target', password: 'wrongwrong' })).status, 401);
  }
  assert.equal((await client('10.2.0.1').post(auth, { action: 'login', username: 'target', password: 'rightright' })).status, 429);
});

test('sign-ups from one address are capped per hour', async (t) => {
  freshStore(t);
  const a = client('10.9.9.9');
  for (let i = 0; i < AUTH_PER_HOUR; i++) await a.post(auth, { action: 'signup', username: `user_${i}`, password: 'passpass1' });
  assert.equal((await a.post(auth, { action: 'signup', username: 'one_more', password: 'passpass1' })).status, 429);
});

test('requests from another site are refused', async (t) => {
  freshStore(t);
  const res = await client().post(auth, { action: 'signup', username: 'abc_def', password: 'passpass1' }, { origin: 'https://evil.example' });
  assert.equal(res.status, 403);
});

test('Google: a new player picks a username, then comes back signed in', async (t) => {
  freshStore(t);
  fakeGoogle(t, { sub: 'g-1', email: 'a@gmail.com' });
  const c = client();
  const { to, back } = await googleSignIn(c, 'google', '/?unlimited');
  assert.equal(to.searchParams.get('hd'), null);
  assert.equal(back.headers.location, '/?unlimited&auth=choose');
  assert.deepEqual((await c.call(auth)).body.pending, { email: 'a@gmail.com', cmu: false });
  const done = await c.post(auth, { action: 'finish', username: 'gmail_person' });
  assert.equal(done.status, 200);
  assert.equal(done.body.user.google, true);
  assert.equal(done.body.user.cmu, false);
  assert.equal(done.body.user.password, false);

  const later = client('10.0.0.3');
  const again = await googleSignIn(later);
  assert.equal(again.back.headers.location, '/?auth=signed-in');
  assert.equal((await later.call(auth)).body.user.username, 'gmail_person');
  // No password on this account: the password form says to use Google.
  assert.match((await later.post(auth, { action: 'login', username: 'gmail_person', password: 'whatever1' })).body.error, /Google/);
});

test('Andrew sign-in: asks Google for andrew.cmu.edu, marks the account CMU, and turns away other accounts', async (t) => {
  freshStore(t);
  fakeGoogle(t, { sub: 'g-cmu', email: 'tartan@andrew.cmu.edu', hd: 'andrew.cmu.edu' });
  const c = client();
  const { to, back } = await googleSignIn(c, 'cmu');
  assert.equal(to.searchParams.get('hd'), 'andrew.cmu.edu');
  assert.equal(back.headers.location, '/?auth=choose');
  assert.equal((await c.post(auth, { action: 'finish', username: 'tartan' })).body.user.cmu, true);
});

test('Andrew sign-in with a personal Google account is refused', async (t) => {
  freshStore(t);
  fakeGoogle(t, { sub: 'g-2', email: 'b@gmail.com' }); // no hd: the hd=andrew hint was stripped from the URL
  const { back } = await googleSignIn(client(), 'cmu');
  assert.equal(back.headers.location, '/?auth=not-cmu');
});

test('Google callback: a state this browser did not start is refused', async (t) => {
  freshStore(t);
  fakeGoogle(t, { sub: 'g-3' });
  const c = client();
  await c.call(auth, { query: { start: 'google' } });
  const back = await c.call(auth, { query: { code: 'c0de', state: 'forged' } });
  assert.equal(back.headers.location, '/?auth=error');
  assert.equal((await client().call(auth, { query: { code: 'c0de', state: 'x' } })).headers.location, '/?auth=error'); // no cookie at all
});

test('a password account can add an Andrew account later and becomes CMU', async (t) => {
  freshStore(t);
  fakeGoogle(t, { sub: 'g-link', email: 'x@andrew.cmu.edu', hd: 'andrew.cmu.edu' });
  const c = client();
  await c.post(auth, { action: 'signup', username: 'linker', password: 'passpass1' });
  const { back } = await googleSignIn(c, 'cmu');
  assert.equal(back.headers.location, '/?auth=linked');
  const me = (await c.call(auth)).body.user;
  assert.equal(me.cmu, true);
  assert.equal(me.password, true);
  // And the Andrew account now signs in to it.
  const other = client('10.0.0.4');
  await googleSignIn(other, 'cmu');
  assert.equal((await other.call(auth)).body.user.username, 'linker');
});

test('progress: days merge across devices, finished days reach the leaderboard once, stats come back', async (t) => {
  const store = freshStore(t);
  const phone = client();
  await phone.post(auth, { action: 'signup', username: 'climber', password: 'passpass1' });
  const laptop = client('10.0.0.5');
  await laptop.post(auth, { action: 'login', username: 'climber', password: 'passpass1' });

  // The phone plays three answers today; the laptop, behind, can't overwrite them or reroll them.
  const three = [r('scotty'), r('upper'), r(null)];
  assert.deepEqual((await phone.post(account, { daily: { [TODAY]: three } })).body.days[TODAY], three);
  assert.deepEqual((await laptop.post(account, { daily: { [TODAY]: [r('upper')] } })).body.days[TODAY], three);
  assert.deepEqual((await laptop.post(account, { daily: { [TODAY]: [r('grad'), r('grad'), r('grad'), r('grad')] } })).body.days[TODAY], three);

  const full = [...three, r('grad'), r('grad'), r('tenured'), r('freshman')];
  await laptop.post(account, { daily: { [TODAY]: full, [OLD]: day7('upper'), 0: day7(), bogus: day7(), [TODAY + 5]: day7() } });
  const got = (await phone.call(account)).body;
  assert.deepEqual(Object.keys(got.days).map(Number).sort((a, b) => a - b), [OLD, TODAY]);
  assert.equal(got.stats.daily.played, 2);
  assert.equal(got.stats.daily.best.score, 100 + 30 + 0 + 60 + 60 + 80 + 10);

  const uid = got.user.id;
  assert.equal(store(['ZSCORE', K.boardDay(TODAY), uid]), '340');
  assert.equal(store(['ZSCORE', K.boardDay(OLD), uid]), null); // brought in late: stats yes, old board no
  await phone.post(account, { daily: { [TODAY]: full } }); // sending it again changes nothing
  assert.equal(store(['ZSCORE', K.boardTotal, uid]), '340');
});

test('progress: unlimited runs keep counts, a best, and a short history', async (t) => {
  freshStore(t);
  const c = client();
  await c.post(auth, { action: 'signup', username: 'endless', password: 'passpass1' });
  await c.post(account, { unlimited: [r('scotty'), r('upper')] });
  const res = await c.post(account, { unlimited: [r('upper')] });
  assert.deepEqual(res.body.stats.unlimited, { runs: 2, best: 130, total: 160, prompts: 3, mellions: 1 });
  assert.equal((await c.post(account, { unlimited: [{ tier: 'scotty', points: 9999 }] })).status, 400);
  assert.equal((await c.call(account)).body.runs[0].score, 30);
});

test('progress needs a signed-in player', async (t) => {
  freshStore(t);
  assert.equal((await client().call(account)).status, 401);
  assert.equal((await client().post(account, { daily: { 1: day7() } })).status, 401);
});

test('deleting an account removes it, its sign-ins and its places on the boards', async (t) => {
  const store = freshStore(t);
  fakeGoogle(t, { sub: 'g-del', email: 'd@andrew.cmu.edu', hd: 'andrew.cmu.edu' });
  const c = client();
  await googleSignIn(c, 'cmu');
  const { user } = (await c.post(auth, { action: 'finish', username: 'leaving' })).body;
  await c.post(account, { daily: { [TODAY]: day7() } });
  assert.equal((await c.post(auth, { action: 'delete', confirm: 'nope' })).status, 400);
  assert.equal((await c.post(auth, { action: 'delete', confirm: 'LEAVING' })).status, 200);
  assert.equal((await c.call(auth)).body.user, null);
  assert.equal(store(['ZSCORE', K.boardDay(TODAY), user.id]), null);
  assert.equal(store(['GET', K.google('g-del')]), null);
  assert.equal(store(['GET', K.username('leaving')]), null);
  // The name is free again, and the Andrew account starts fresh.
  const again = await googleSignIn(client('10.0.0.6'), 'cmu');
  assert.equal(again.back.headers.location, '/?auth=choose');
});

test('without a store, accounts say so and sign-in links come straight back', async () => {
  useLocalStore(null);
  const c = client();
  assert.equal((await c.call(auth)).status, 503);
  assert.equal((await c.call(auth, { query: { start: 'google', next: '/?unlimited' } })).headers.location, '/?unlimited&auth=unavailable');
  assert.equal((await c.call(account)).status, 503);
});

test('usernames: slurs, sexual terms and hate references are refused, disguised or not; ordinary words that contain them are fine', async () => {
  const { offensiveName } = await import('../names.js');
  const bad = ['fuck', 'FuUuUck_you', 'sh1t_head', 'big_ass', 'a55', 'asss', 'n1gger', 'niggger', 'h1tler', 'xx_porn_xx', 'dumbass99',
    'f4gg0t', 'kys', 'cum_dumpster', 'pedo_bear', 'peacock_cock', 's3xy_tartan', 'nazi_scotty', 'killyourself'];
  const ok = ['peacock', 'assassin', 'class_of_2027', 'scotty_dog', 'hancock', 'cockatoo', 'Scunthorpe', 'therapist', 'titanic',
    'document', 'dickens_fan', 'cuckoo', 'torpedo', 'grape_ape', 'analysis', 'assistant', 'passion', 'glass_house', 'cocoon',
    'raccoon', 'sussex', 'tartan_pride', 'fence_painter', 'thorny_rose', 'pittsburgh', 'hunt_library', 'bass_player', 'japan',
    'niger_river_fan', 'shell_scripter'];
  assert.deepEqual(bad.filter((n) => !offensiveName(n)), [], 'let through');
  assert.deepEqual(ok.filter((n) => offensiveName(n)), [], 'wrongly refused');
  assert.match(usernameProblem('big_ass'), /isn’t allowed/);
});
