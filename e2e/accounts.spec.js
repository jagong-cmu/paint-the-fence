// Optional accounts in the browser, against the local server (its in-memory account store). Accounts are Google-only;
// the local server stands in for Google (FAKE_GOOGLE, set in playwright.config.js): its page takes any email.
// Real time here, not a fake clock: the server's "today" and the page's must agree.
import { test as base, expect } from '@playwright/test';
import PROMPTS from '../prompts.js';
import { TIERS, dayNumber } from '../logic.js';

const uniq = () => `p_${Math.random().toString(36).slice(2, 10)}`;
const r = (tier) => ({ tier, answer: tier ? 'Something' : '', points: tier ? TIERS[tier].points : 0, gem: 'Gem' });
const FINISHED = [r('scotty'), r('upper'), r(null), r('grad'), r('grad'), r('tenured'), r('freshman')];
const FINISHED_SCORE = FINISHED.reduce((s, x) => s + x.points, 0);

const test = base.extend({
  errors: [async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && !/\b(401|404|409)\b/.test(m.text()) /* refusals the tests ask for */ && errors.push(m.text()));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (rt) => rt.fulfill({ contentType: 'text/css', body: '' }));
    await page.route('**/api/scores**', (rt) => rt.fulfill({ json: { buckets: Array(15).fill(0), total: 0 } }));
    await page.route('**/api/schedule**', (rt) => rt.fulfill({ json: { picks: null } }));
    await page.route('**/api/event', (rt) => rt.fulfill({ status: 204 }));
    await page.route('**/api/learned', (rt) => rt.fulfill({ json: { answers: [] } }));
    await use(errors);
    expect(errors, 'console errors').toEqual([]);
  }, { auto: true }],
});

// Through the dialog's Google (or Andrew) button and the stand-in Google page, back to the game. A new player then
// picks a username in the dialog, which opens on its own.
async function signIn(page, email, { username, via = '#account-btn', andrew = false } = {}) {
  await page.locator(via).click();
  await page.locator(andrew ? '#acct-andrew' : '#acct-google').click();
  await page.locator('input[name="email"]').fill(email);
  await page.locator('form button').click();
  if (username) {
    await expect(page.locator('#account-title')).toHaveText('Pick a username');
    await page.locator('#acct-choose-name').fill(username);
    await page.locator('#acct-choose-save').click();
    await expect(page.locator('#account-title')).toHaveText(username);
  }
}

test('accounts are optional: the game starts without one, and the sign-in button sits in the HUD', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#account-btn')).toHaveText('Sign in');
  await expect(page.locator('#start .account-line')).toContainText('(optional)');
  await page.locator('#begin').click(); // no sign-in needed to play
  await expect(page.locator('#play')).toBeVisible();
  await expect(page.locator('#account-btn')).toBeHidden(); // and no detours mid-prompt
});

test('sign-in is Google or Andrew ID only: no username or password form', async ({ page }) => {
  await page.goto('/');
  await page.locator('#account-btn').click();
  await expect(page.locator('#acct-andrew')).toBeVisible();
  await expect(page.locator('#acct-google')).toBeVisible();
  await expect(page.locator('#account input[type="password"]')).toHaveCount(0);
});

test('Google: a new player picks a username; stays signed in; signs out and back in to the same account', async ({ page }) => {
  const name = uniq();
  await page.goto('/');
  await signIn(page, `${name}@gmail.com`, { username: name });
  await expect(page.locator('#acct-how')).toHaveText(`Signs in with Google (${name}@gmail.com).`);
  await expect(page.locator('#acct-cmu-badge')).toBeHidden();
  await page.locator('#acct-close').click();
  await expect(page.locator('#account-btn')).toHaveText(name);

  await page.reload(); // the session cookie keeps you signed in
  await expect(page.locator('#account-btn')).toHaveText(name);

  await page.locator('#account-btn').click();
  await page.locator('#acct-logout').click();
  await expect(page.locator('#account-btn')).toHaveText('Sign in');
  await page.locator('#acct-close').click();
  await signIn(page, `${name}@gmail.com`); // returning: no username step
  await expect(page.locator('#account-btn')).toHaveText(name);
});

test('Andrew ID: marked CMU; a personal Google account through that button is turned away', async ({ page }) => {
  await page.goto('/');
  await signIn(page, `${uniq()}@gmail.com`, { andrew: true });
  await expect(page.locator('#account')).toBeVisible();
  await expect(page.locator('#acct-status')).toContainText('wasn’t an Andrew account');
  await expect(page).toHaveURL(/\/$/); // the message isn't replayed on reload
  await page.locator('#acct-close').click();

  const name = uniq();
  await signIn(page, `${name}@andrew.cmu.edu`, { andrew: true, username: name });
  await expect(page.locator('#acct-cmu-badge')).toBeVisible();
  await expect(page.locator('#acct-how')).toContainText('your Andrew account');
});

test('username problems are explained before anything is sent; a taken name is refused', async ({ page }) => {
  const name = uniq();
  await page.goto('/');
  await signIn(page, `${name}@gmail.com`, { username: name });
  await page.locator('#acct-logout').click();
  await page.locator('#acct-close').click();
  await signIn(page, `${uniq()}@gmail.com`);
  await expect(page.locator('#account-title')).toHaveText('Pick a username');
  for (const [bad, said] of [['a b', 'letters, numbers and _'], ['big_ass', 'isn’t allowed'], [name.toUpperCase(), 'taken']]) {
    await page.locator('#acct-choose-name').fill(bad);
    await page.locator('#acct-choose-save').click();
    await expect(page.locator('#acct-choose-status')).toContainText(said);
  }
});

test('a day played before signing up goes into the account, and another device picks it up', async ({ page, browser }) => {
  const name = uniq();
  const today = dayNumber(new Date());
  await page.addInitScript(([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value); }, [`ptf-day-${today}`, JSON.stringify(FINISHED)]);
  await page.goto('/');
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#summary .account-line')).toContainText('Sign in');
  // The end screen's own link (on phones its card covers the HUD).
  await signIn(page, `${name}@gmail.com`, { username: name, via: '#summary .account-line button:text-is("Sign in")' });
  await expect(page.locator('#acct-daily')).toContainText(`${FINISHED_SCORE} ft`);
  await expect(page.locator('#acct-tiers')).toContainText('One in a Mellion × 1');
  await page.locator('#acct-close').click();
  await expect(page.locator('#summary .account-line')).toContainText(`Saved to your account, ${name}`);

  // A fresh browser: nothing saved on it. Signing in brings today's finished climb over.
  const other = await browser.newContext();
  const phone = await other.newPage();
  await phone.route(/fonts\.(googleapis|gstatic)\.com/, (rt) => rt.fulfill({ contentType: 'text/css', body: '' }));
  await phone.route('**/api/scores**', (rt) => rt.fulfill({ json: { buckets: Array(15).fill(0), total: 0 } }));
  await phone.goto('/');
  await expect(phone.locator('#start')).toBeVisible();
  await signIn(phone, `${name}@gmail.com`);
  await expect(phone.locator('#summary')).toBeVisible(); // back from Google straight into the finished day
  await expect(phone.locator('#final-score')).toHaveText(String(FINISHED_SCORE));
  await other.close();
});

test('answers played while signed in are saved as you go', async ({ page }) => {
  const name = uniq();
  await page.goto('/');
  await signIn(page, `${name}@gmail.com`, { username: name });
  await page.locator('#acct-close').click();
  await page.locator('#begin').click();
  const q = await page.locator('#prompt').textContent();
  const answer = PROMPTS.find((x) => x.q === q).freshman[0].split('|')[0];
  const saved = page.waitForRequest((req) => req.url().endsWith('/api/account') && req.method() === 'POST');
  await page.locator('#answer').fill(answer);
  await page.locator('#answer').press('Enter');
  const body = (await saved).postDataJSON();
  expect(Object.values(body.daily)[0]).toEqual([expect.objectContaining({ tier: 'freshman', points: 10 })]);
});

test('without Google set up (a preview, local play) there is no sign-in button, since Google is the only way in', async ({ page }) => {
  await page.route('**/api/auth', (rt) => rt.fulfill({ json: { user: null, pending: null, providers: { google: false, cmu: false } } }));
  await page.goto('/');
  await expect(page.locator('#begin')).toBeEnabled();
  await expect(page.locator('#account-btn')).toBeHidden();
  await expect(page.locator('.account-line').first()).toBeHidden();
});

test('with no account server (GitHub Pages, an outage) there is no sign-in button and the game plays as before', async ({ page }) => {
  await page.route('**/api/auth**', (rt) => rt.fulfill({ status: 404, body: 'not found' }));
  await page.goto('/');
  await expect(page.locator('#begin')).toBeEnabled();
  await expect(page.locator('#account-btn')).toBeHidden();
  await expect(page.locator('.account-line').first()).toBeHidden();
});
