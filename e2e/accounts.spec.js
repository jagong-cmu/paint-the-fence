// Optional accounts in the browser, against the local server (its in-memory account store).
// Real time here, not a fake clock: the server's "today" and the page's must agree.
import { test as base, expect } from '@playwright/test';
import PROMPTS from '../prompts.js';
import { TIERS, dayNumber } from '../logic.js';

const uniq = () => `p_${Math.random().toString(36).slice(2, 10)}`;
const PASSWORD = 'plaid-forever';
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

async function signUp(page, name, from = '#account-btn') {
  await page.locator(from).click();
  await page.locator('#acct-mode-signup').check();
  await page.locator('#acct-username').fill(name);
  await page.locator('#acct-password').fill(PASSWORD);
  await page.locator('#acct-submit').click();
  await expect(page.locator('#account-title')).toHaveText(name);
}

test('accounts are optional: the game starts without one, and the sign-in button sits in the HUD', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#account-btn')).toHaveText('Sign in');
  await expect(page.locator('#start .account-line')).toContainText('(optional)');
  await page.locator('#begin').click(); // no sign-in needed to play
  await expect(page.locator('#play')).toBeVisible();
  await expect(page.locator('#account-btn')).toBeHidden(); // and no detours mid-prompt
});

test('create an account with a username and password, sign out, sign back in', async ({ page }) => {
  const name = uniq();
  await page.goto('/');
  await signUp(page, name);
  await expect(page.locator('#acct-daily')).toContainText('Daily climbs');
  await page.locator('#acct-close').click();
  await expect(page.locator('#account-btn')).toHaveText(name);

  await page.reload(); // the session cookie keeps you signed in
  await expect(page.locator('#account-btn')).toHaveText(name);

  await page.locator('#account-btn').click();
  await page.locator('#acct-logout').click();
  await expect(page.locator('#account-btn')).toHaveText('Sign in');
  await page.locator('#acct-username').fill(name);
  await page.locator('#acct-password').fill('wrong-password');
  await page.locator('#acct-submit').click();
  await expect(page.locator('#acct-status')).toHaveText('Wrong username or password.');
  await page.locator('#acct-password').fill(PASSWORD);
  await page.locator('#acct-submit').click();
  await expect(page.locator('#account-title')).toHaveText(name);
});

test('sign-up problems are explained before anything is sent; a taken name is refused', async ({ page }) => {
  const name = uniq();
  await page.goto('/');
  await signUp(page, name);
  await page.locator('#acct-logout').click();
  await page.locator('#acct-mode-signup').check();
  await page.locator('#acct-username').fill('a b');
  await page.locator('#acct-password').fill(PASSWORD);
  await page.locator('#acct-submit').click();
  await expect(page.locator('#acct-status')).toContainText('letters, numbers and _');
  await page.locator('#acct-username').fill(uniq());
  await page.locator('#acct-password').fill('short');
  await page.locator('#acct-submit').click();
  await expect(page.locator('#acct-status')).toContainText('at least 8');
  await page.locator('#acct-username').fill(name.toUpperCase());
  await page.locator('#acct-password').fill(PASSWORD);
  await page.locator('#acct-submit').click();
  await expect(page.locator('#acct-status')).toContainText('taken');
});

test('a day played before signing up goes into the account, and another device picks it up', async ({ page, browser }) => {
  const name = uniq();
  const today = dayNumber(new Date());
  await page.addInitScript(([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value); }, [`ptf-day-${today}`, JSON.stringify(FINISHED)]);
  await page.goto('/');
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#summary .account-line')).toContainText('Sign in');
  await signUp(page, name, '#summary .account-line button'); // the end screen's own link (on phones its card covers the HUD)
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
  await phone.locator('#account-btn').click();
  await phone.locator('#acct-username').fill(name);
  await phone.locator('#acct-password').fill(PASSWORD);
  await phone.locator('#acct-submit').click();
  await expect(phone.locator('#summary')).toBeVisible(); // the page reloaded into the finished day
  await expect(phone.locator('#final-score')).toHaveText(String(FINISHED_SCORE));
  await other.close();
});

test('answers played while signed in are saved as you go', async ({ page }) => {
  const name = uniq();
  await page.goto('/');
  await signUp(page, name);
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

test('Google sign-in is only offered when it is set up; coming back from it explains what happened', async ({ page }) => {
  await page.goto('/?auth=not-cmu'); // as if Google had sent back a personal account from "Sign in with Andrew ID"
  await expect(page.locator('#account')).toBeVisible();
  await expect(page.locator('#acct-status')).toContainText('wasn’t an Andrew account');
  await expect(page.locator('#acct-providers')).toBeHidden(); // the local server has no GOOGLE_CLIENT_ID
  await expect(page).toHaveURL(/\/$/); // the message isn't replayed on reload
});

test('with no account server (GitHub Pages, an outage) there is no sign-in button and the game plays as before', async ({ page }) => {
  await page.route('**/api/auth**', (rt) => rt.fulfill({ status: 404, body: 'not found' }));
  await page.goto('/');
  await expect(page.locator('#begin')).toBeEnabled();
  await expect(page.locator('#account-btn')).toBeHidden();
  await expect(page.locator('.account-line').first()).toBeHidden();
});
