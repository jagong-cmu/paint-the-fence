// The leaderboards in the browser, against the local server (its in-memory store, and its stand-in for Google).
// Players are signed in through the real flow; their finished games are sent straight to the account API.
import { test, expect } from '@playwright/test';
import PROMPTS from '../prompts.js';
import { TIERS, judge, dayNumber, dailyPrompts } from '../logic.js';

test.describe.configure({ timeout: 60_000 }); // these sign in and play prompts in real time: slow when the whole suite runs at once
const uniq = () => `p_${Math.random().toString(36).slice(2, 10)}`;
const TODAY = dayNumber(new Date());
function real(p, want) { // a real answer to p at tier `want`, or its first tier that has one
  for (const t of [want, ...Object.keys(TIERS)]) {
    for (const raw of [].concat(p[t] ?? [])) {
      const j = judge(p, raw.split('|')[0]);
      if (j.tier === t) return { tier: t, answer: j.answer, points: j.points, gem: p.scotty.split('|')[0], q: p.q };
    }
  }
  throw new Error(p.q);
}
const sum = (rs) => rs.reduce((s, r) => s + r.points, 0);

async function quiet(page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (rt) => rt.fulfill({ contentType: 'text/css', body: '' }));
  await page.route('**/api/scores**', (rt) => rt.fulfill({ json: { buckets: Array(15).fill(0), total: 0 } }));
  await page.route('**/api/event', (rt) => rt.fulfill({ status: 204 }));
}
async function newPlayer(browser, username) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await quiet(page);
  await page.goto('/');
  await page.locator('#account-btn').click();
  await page.locator('#acct-google').click();
  await page.locator('input[name="email"]').fill(`${username}@gmail.com`);
  await page.locator('form button').click();
  await page.locator('#acct-choose-name').fill(username);
  await page.locator('#acct-choose-save').click();
  await expect(page.locator('#account-title')).toHaveText(username);
  await page.locator('#acct-close').click();
  return { context, page };
}

test('daily and unlimited boards: players ranked, you highlighted, anyone can look', async ({ browser, page }, info) => {
  const set = dailyPrompts(PROMPTS, TODAY);
  const top = uniq();
  const me = uniq();
  const high = set.map((p) => real(p, 'scotty'));
  const low = set.map((p) => real(p, 'freshman'));
  const a = await newPlayer(browser, top);
  expect((await a.page.request.post('/api/account', { data: { daily: { [TODAY]: high } } })).ok()).toBe(true);
  expect((await a.page.request.post('/api/account', { data: { unlimited: PROMPTS.slice(0, 9).map((p) => real(p, 'grad')) } })).ok()).toBe(true);
  const b = await newPlayer(browser, me);
  expect((await b.page.request.post('/api/account', { data: { daily: { [TODAY]: low } } })).ok()).toBe(true);

  // Signed in, today's climb done: the results card has today's board, with this player's row marked.
  await b.page.reload();
  const card = b.page.locator('#summary-board');
  await expect(card).toBeVisible();
  await expect(b.page.locator('#summary-board-title')).toHaveText('Today’s leaderboard');
  await expect(card.locator('.board-row.me')).toContainText(me);
  await expect(card.locator('.board-row', { hasText: top })).toContainText(`${sum(high)} ft`);
  await card.scrollIntoViewIfNeeded();
  await b.page.screenshot({ path: info.outputPath('in-card.png'), fullPage: true });
  await b.page.locator('#summary .account-line button', { hasText: 'Leaderboard' }).click(); // goes to it, no dialog
  await expect(b.page.locator('#summary-board-title')).toBeFocused();
  await expect(b.page.locator('#board')).toBeHidden();
  // Every board: the dialog, with its tabs and days.
  await b.page.locator('#summary-board-all').click();
  await expect(b.page.locator('#board-day')).toContainText(`#${TODAY}`);
  const mine = b.page.locator('#board-rows .board-row.me');
  await expect(mine).toContainText(me);
  await expect(mine).toContainText(`${sum(low)} ft`);
  await expect(b.page.locator('#board-rows .board-row', { hasText: top })).toContainText(`${sum(high)} ft`);
  await expect(b.page.locator('#board-next')).toBeDisabled();
  await b.page.screenshot({ path: info.outputPath('daily.png') });
  // Unlimited: this player has no run yet, so it says how to get on.
  await b.page.locator('#board-tab-unlimited').click();
  await expect(b.page.locator('#board-tab-unlimited')).toHaveAttribute('aria-selected', 'true');
  await expect(b.page.locator('#board-rows .board-row', { hasText: top })).toContainText('9 prompts');
  await expect(b.page.locator('#board-join')).toContainText('unlimited run');
  await expect(b.page.locator('#board-day-nav')).toBeHidden();
  await b.page.screenshot({ path: info.outputPath('unlimited.png') });

  // Signed out: the board is there to look at, with a way to join.
  await quiet(page);
  await page.goto('/?unlimited');
  await page.locator('#board-btn').click();
  await expect(page.locator('#board-tab-unlimited')).toHaveAttribute('aria-selected', 'true'); // opens on the mode being played
  await page.locator('#board-tab-daily').click();
  await expect(page.locator('#board-rows .board-row', { hasText: top })).toBeVisible();
  await expect(page.locator('#board-rows .board-row.me')).toHaveCount(0);
  await page.locator('#board-join button').click();
  await expect(page.locator('#account')).toBeVisible();
  await expect(page.locator('#board')).toBeHidden();
  await a.context.close();
  await b.context.close();
});

// Plays the prompt on screen with a real answer and waits for the reveal to finish.
async function playPrompt(page, tier = 'grad') {
  const q = await page.locator('#prompt').textContent();
  const p = PROMPTS.find((x) => x.q === q);
  await page.locator('#answer').fill(real(p, tier).answer);
  await page.locator('#answer').press('Enter');
  await expect(page.locator('#next')).toBeEnabled({ timeout: 20_000 });
}

test('finishing the daily climb signed out: a popup invites the player onto the board, once', async ({ page }, info) => {
  await quiet(page);
  const six = dailyPrompts(PROMPTS, TODAY).slice(0, 6).map((p) => { const { q, ...r } = real(p, 'upper'); return r; });
  await page.addInitScript(([d, saved]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(`ptf-day-${d}`, saved); sessionStorage.setItem('seeded', '1'); } }, [TODAY, JSON.stringify(six)]);
  await page.goto('/');
  await page.locator('#begin').click();
  await playPrompt(page);
  await page.locator('#next').click(); // "See your climb"
  await expect(page.locator('#join')).toBeVisible();
  await expect(page.locator('#join-text')).toContainText('today’s leaderboard');
  await expect(page.locator('#join-andrew')).toBeFocused();
  await page.screenshot({ path: info.outputPath('join-daily.png') });
  await page.locator('#join-board').click(); // a look at the board first: the one in the results card
  await expect(page.locator('#join')).toBeHidden();
  await expect(page.locator('#summary-board-title')).toBeFocused();
  await expect(page.locator('#summary-board-join')).toContainText('Sign in to join');
  // Already finished: a reload shows the climb without asking again.
  await page.reload();
  await expect(page.locator('#summary')).toBeVisible();
  await page.waitForTimeout(2500);
  await expect(page.locator('#join')).toBeHidden();
});

test('ending an unlimited run signed out: sign in from the popup and the run goes on the board', async ({ page }, info) => {
  await quiet(page);
  await page.goto('/?unlimited');
  await page.locator('#begin').click();
  await playPrompt(page, 'grad');
  await page.locator('#next').click();
  await playPrompt(page, 'scotty');
  await page.locator('#next').click();
  await page.locator('#play .stop-run').click(); // mid-prompt: this one doesn't count
  await expect(page.locator('#join')).toBeVisible();
  await expect(page.locator('#join-text')).toContainText('in 2 prompts');
  await expect(page.locator('#join-text')).toContainText('unlimited leaderboard');
  await page.screenshot({ path: info.outputPath('join-unlimited.png') });
  const score = Number(await page.locator('#final-score').textContent());

  const name = uniq();
  await page.locator('#join-google').click();
  await page.locator('input[name="email"]').fill(`${name}@gmail.com`);
  await page.locator('form button').click();
  await expect(page).toHaveURL(/\?unlimited/);
  await page.locator('#acct-choose-name').fill(name);
  await page.locator('#acct-choose-save').click();
  await expect(page.locator('#account-title')).toHaveText(name);
  await expect.poll(async () => (await (await page.request.get('/api/leaderboard?board=unlimited')).json()).me).toMatchObject({ username: name, score, prompts: 2 });
});

test('signed in, finishing a game asks nothing', async ({ browser }) => {
  const { context, page } = await newPlayer(browser, uniq());
  await page.goto('/?unlimited');
  await page.locator('#begin').click();
  await playPrompt(page);
  await page.locator('#next').click();
  await page.locator('#play .stop-run').click();
  await expect(page.locator('#summary')).toBeVisible();
  await page.waitForTimeout(2500);
  await expect(page.locator('#join')).toBeHidden();
  await context.close();
});
