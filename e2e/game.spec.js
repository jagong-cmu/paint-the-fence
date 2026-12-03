// End-to-end flows. A fake clock drives the timer and the paint/climb animations so runs are fast and deterministic.
import { test as base, expect } from '@playwright/test';
import PROMPTS from '../prompts.js';
import { dailyPrompts, judge, norm, shareText, TIERS } from '../logic.js';

const NOW = new Date(2026, 11, 3, 12, 0, 0); // daily fence #3
const TODAY = 3;
const first = (answer) => answer.split('|')[0];
const pick = (p, tier) => (tier === 'scotty' ? first(p.scotty) : first(p[tier][0]));

// Every test: fixed clock, fonts stubbed (works offline), and zero console errors allowed.
const test = base.extend({
  errors: [async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await page.clock.install({ time: NOW });
    await use(errors);
    expect(errors, 'console errors').toEqual([]);
  }, { auto: true }],
});

const currentPrompt = async (page) => {
  const q = await page.locator('#prompt').textContent();
  const p = PROMPTS.find((x) => x.q === q);
  expect(p, `prompt "${q}" exists in the bank`).toBeTruthy();
  return p;
};
const meY = async (page) => Number((await page.locator('#me').getAttribute('transform')).match(/translate\(\S+ (\S+)\)/)[1]);

async function submit(page, text) {
  await page.locator('#answer').fill(text);
  await page.locator('#answer').press('Enter');
}
async function finishPaint(page) {
  await page.clock.runFor(2000);
  await expect(page.locator('#next')).toBeVisible();
}

test('start screen: HUD, legend, pips, world, untouched fence', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Paint the Fence');
  await expect(page.locator('#subtitle')).toContainText(`#${TODAY}`);
  await expect(page.locator('#legend .badge')).toHaveCount(6);
  await expect(page.locator('#pips li')).toHaveCount(7);
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#feet')).toHaveText('0');
  await expect(page.locator('#begin')).toHaveText('Start climbing');
  await expect(page.locator('#old-label text').last()).toHaveText('PAINT ME');
  await expect(page.locator('#brush')).toHaveAttribute('visibility', 'hidden');
  expect(await page.locator('#world > *').count()).toBeGreaterThan(8);
  await expect(page.locator('#me')).toHaveCount(1);
});

test('full daily game: every tier, paint before result, HUD, pips, summary, no replay', async ({ page }) => {
  await page.goto('/');
  const expected = dailyPrompts(PROMPTS, TODAY);
  const plan = ['freshman', 'tryhard', 'upper', 'grad', 'tenured', 'scotty', null];
  let score = 0;
  await page.locator('#begin').click();

  for (const [i, tier] of plan.entries()) {
    await expect(page.locator('#round')).toHaveText(`Prompt ${i + 1} of 7`);
    await expect(page.locator('#prompt')).toHaveText(expected[i].q);
    await expect(page.locator('#answer')).toBeFocused();
    const p = await currentPrompt(page);
    const y0 = await meY(page);
    await submit(page, tier ? pick(p, tier) : 'zzzz not an answer');

    // The Fence paints first; the result waits for it.
    await expect(page.locator('#painting')).toBeVisible();
    await expect(page.locator('#next')).toBeHidden();
    await expect(page.locator('#reveal-answer')).toHaveText('');
    await expect(page.locator('#brush')).toHaveAttribute('visibility', 'visible');
    await page.clock.runFor(900);
    const wet = Number(await page.locator('#wet-edge').getAttribute('width'));
    if (tier) expect(wet).toBeGreaterThan(0), expect(wet).toBeLessThan(160);
    else expect(wet).toBe(0); // dry brush on a miss

    await finishPaint(page);
    const points = tier ? TIERS[tier].points : 0;
    score += points;
    await expect(page.locator('#painting')).toBeHidden();
    await expect(page.locator('#brush')).toHaveAttribute('visibility', 'hidden');
    await expect(page.locator('#reveal-tier')).toHaveText(tier ? TIERS[tier].name : 'Off the Fence');
    await expect(page.locator('#reveal-points')).toHaveText(`+${points}`);
    await expect(page.locator('#score')).toHaveText(String(score));
    await expect(page.locator('#pips li').nth(i)).toHaveClass(new RegExp(tier ?? 'miss'));
    if (tier) {
      expect(await page.locator('#new-coat').evaluate((e) => e.style.fill)).toBe(`var(--${tier})`);
      await expect(page.locator('#new-label text').last()).toHaveText(TIERS[tier].name.toUpperCase());
    }
    if (tier === 'scotty') await expect(page.locator('#fence')).toHaveClass(/gem/);

    await page.clock.runFor(2500); // the climb
    if (points) expect(await meY(page)).toBeLessThan(y0);
    else expect(await meY(page)).toBe(y0);
    await expect(page.locator('#next')).toBeFocused();
    await expect(page.locator('#next')).toHaveText(i === 6 ? 'See your climb' : 'Next prompt');
    await page.keyboard.press('Enter');
  }

  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#final-score')).toHaveText(String(score));
  await expect(page.locator('#final-band')).toHaveText('Grad Student'); // 295 lands in 251–350
  await expect(page.locator('#recap li')).toHaveCount(7);
  await expect(page.locator('#recap li').first()).toContainText("Scotty's Pick:");
  await expect(page.locator('#feet')).toHaveText(String(Math.round((score / 700) * 100)));

  // One climb a day: a reload goes straight to the summary.
  await page.reload();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#final-score')).toHaveText(String(score));
  await expect(page.locator('#score')).toHaveText(String(score));
  await expect(page.locator('#start')).toBeHidden();
});

test('reload mid-game resumes at the next prompt with progress kept', async ({ page }) => {
  await page.goto('/');
  const expected = dailyPrompts(PROMPTS, TODAY);
  await page.locator('#begin').click();
  for (let i = 0; i < 2; i++) {
    await submit(page, pick(await currentPrompt(page), 'upper'));
    await finishPaint(page);
    await page.locator('#next').click();
  }
  await page.reload();
  await expect(page.locator('#begin')).toHaveText('Keep climbing');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#pips li.upper')).toHaveCount(2);
  await expect(page.locator('#old-label text').last()).toHaveText('UPPERCLASSMAN');
  await page.locator('#begin').click();
  await expect(page.locator('#prompt')).toHaveText(expected[2].q);
  await expect(page.locator('#round')).toHaveText('Prompt 3 of 7');
});

test('timer: empty answer misses at 0s, typed-but-unsent answer still counts', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await page.clock.runFor(10_000);
  await expect(page.locator('#clock')).toHaveText('15');
  await page.clock.runFor(15_100);
  await finishPaint(page);
  await expect(page.locator('#reveal-tier')).toHaveText('Off the Fence');
  await expect(page.locator('#reveal-blurb')).toHaveText('The clock beat you to it.');
  await expect(page.locator('#reveal-answer')).toHaveText('(no answer)');

  await page.locator('#next').click();
  const p = await currentPrompt(page);
  await page.locator('#answer').fill(pick(p, 'grad'));
  await page.clock.runFor(25_100);
  await finishPaint(page);
  await expect(page.locator('#reveal-tier')).toHaveText('Grad Student');
});

test('input rules: blank is blocked, typos forgiven, wrong answers miss', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await expect(page.locator('#paint')).toBeDisabled();
  await page.locator('#answer').fill('   ');
  await expect(page.locator('#paint')).toBeDisabled();
  await page.locator('#answer').press('Enter');
  await expect(page.locator('#play')).toBeVisible();

  // A one-letter typo of a long answer still lands on that answer.
  const p = await currentPrompt(page);
  const candidates = ['upper', 'grad', 'tenured'].flatMap((t) => p[t] ?? []).map(first).filter((a) => norm(a).length >= 9 && !/\d/.test(a));
  const target = candidates.find((a) => judge(p, a.slice(0, 3) + a.slice(4)).answer === a);
  test.skip(!target, 'no long answer on this prompt');
  await submit(page, target.slice(0, 3) + target.slice(4));
  await finishPaint(page);
  await expect(page.locator('#reveal-answer')).toHaveText(`“${target}”`);

  await page.locator('#next').click();
  await submit(page, 'Definitely Not A Real Answer');
  await finishPaint(page);
  await expect(page.locator('#reveal-tier')).toHaveText('Off the Fence');
  await expect(page.locator('#reveal-blurb')).toHaveText("Not on our list. The paint didn't stick.");
});

test('mashing Enter and double-clicking Next never skips a prompt', async ({ page }) => {
  await page.goto('/?day=2');
  const expected = dailyPrompts(PROMPTS, 2);
  await page.locator('#begin').dblclick();
  await page.locator('#answer').fill(pick(await currentPrompt(page), 'freshman'));
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await finishPaint(page);
  await page.locator('#next').dblclick();
  await expect(page.locator('#prompt')).toHaveText(expected[1].q);
  await page.clock.runFor(30_000); // let the timer run out on prompt 2 as well
  await finishPaint(page);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ptf-day-2')));
  expect(saved.map((r) => r.tier)).toEqual(['freshman', null]);
  expect(await page.evaluate(() => localStorage.getItem('ptf-day-3'))).toBeNull(); // archive days keep their own save
});

test('unlimited mode: nothing saved, full round, another-round link', async ({ page }) => {
  await page.goto('/?unlimited');
  await expect(page.locator('#subtitle')).toContainText('Unlimited');
  await expect(page.locator('#start .alt-mode')).toHaveText("Play today's climb");
  await page.locator('#begin').click();
  for (let i = 0; i < 7; i++) {
    await submit(page, pick(await currentPrompt(page), 'freshman'));
    await finishPaint(page);
    await page.locator('#next').click();
  }
  await expect(page.locator('#final-score')).toHaveText('70');
  await expect(page.locator('#summary a')).toHaveText('Another round ∞');
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('ptf-')))).toEqual([]);
});

test('archive: ?day=N plays that day, future and junk clamp to today', async ({ page }) => {
  for (const [query, day] of [['?day=1', 1], ['?day=2', 2], ['?day=9999', TODAY], ['?day=abc', TODAY], ['?day=-4', 1]]) {
    await page.goto(`/${query}`);
    await expect(page.locator('#subtitle')).toContainText(`#${day}`);
    await page.locator('#begin').click();
    await expect(page.locator('#prompt')).toHaveText(dailyPrompts(PROMPTS, day)[0].q);
  }
});

const SEEDED = [
  { tier: 'scotty', answer: 'Mill 19', points: 100, gem: 'Mill 19' },
  ...Array.from({ length: 6 }, () => ({ tier: null, answer: 'nope', points: 0, gem: 'x' })),
];
const seed = (page) => page.addInitScript((r) => localStorage.setItem('ptf-day-3', JSON.stringify(r)), SEEDED);

test('share copies the emoji grid', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await seed(page);
  await page.goto('/');
  await expect(page.locator('#summary')).toBeVisible();
  await page.locator('#share').click();
  await expect(page.locator('#share-status')).toHaveText('Copied! Paste it anywhere.');
  const url = new URL('/', page.url()).href;
  // The Windows clipboard hands text back with CRLF line endings.
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
  expect(copied).toBe(shareText('#3', SEEDED, url));
});

test('share falls back to showing the text when the clipboard is blocked', async ({ page }) => {
  await seed(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) } });
  });
  await page.goto('/');
  await page.locator('#share').click();
  await expect(page.locator('#share-status')).toContainText('Paint the Fence #3 · 100/700 coats');
});

test('reduced motion: the Fence still paints, just faster', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'tenured'));
  await expect(page.locator('#painting')).toBeVisible();
  await page.clock.runFor(350);
  expect(Number(await page.locator('#wet-edge').getAttribute('width'))).toBeGreaterThan(0);
  await page.clock.runFor(600);
  await expect(page.locator('#reveal-tier')).toHaveText('Tenured');
  await expect(page.locator('#splats rect')).toHaveCount(0);
});

test('layout: no sideways scroll, HUD clear, card and Fence on screen without overlap', async ({ page }) => {
  await page.goto('/');
  const vw = await page.evaluate(() => innerWidth);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
  const title = await page.locator('h1').boundingBox();
  for (const panel of await page.locator('.hud-panel').all()) {
    const b = await panel.boundingBox();
    const overlap = b.x < title.x + title.width && title.x < b.x + b.width && b.y < title.y + title.height && title.y < b.y + b.height;
    expect(overlap, 'HUD panel overlaps title').toBe(false);
  }
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'grad'));
  await finishPaint(page);
  const card = await page.locator('.card').boundingBox();
  const fence = await page.locator('#fence').boundingBox();
  const vh = await page.evaluate(() => innerHeight);
  expect(fence.y + fence.height).toBeLessThanOrEqual(vh);
  expect(fence.x).toBeGreaterThanOrEqual(-1);
  expect(fence.x + fence.width).toBeLessThanOrEqual(vw + 1);
  expect(card.y + card.height).toBeLessThanOrEqual(fence.y + 1);
  await expect(page.locator('#next')).toBeInViewport();
});

test('short screens hide the Fence but the game still plays', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/no-stage/);
  await expect(page.locator('#fence')).toBeHidden();
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'upper'));
  await finishPaint(page);
  await expect(page.locator('#reveal-tier')).toHaveText('Upperclassman');
  await expect(page.locator('#next')).toBeInViewport();
});

test('resize mid-game rebuilds the world and keeps the climber where it was', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'scotty'));
  await finishPaint(page);
  await page.clock.runFor(2500);
  const before = await page.locator('#world').getAttribute('viewBox');
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.clock.runFor(300);
  expect(await page.locator('#world').getAttribute('viewBox')).not.toBe(before);
  await expect(page.locator('#score')).toHaveText('100');
  // 100/700 of the way up: above the pole's base, below the top.
  const me = await page.locator('#me').boundingBox();
  const pole = await page.locator('.pole').first().boundingBox();
  expect(me.y + me.height).toBeLessThan(pole.y + pole.height - 4);
  expect(me.y).toBeGreaterThan(pole.y);
});

test('blocked storage (private mode) still plays', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage blocked'); } });
  });
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'freshman'));
  await finishPaint(page);
  await expect(page.locator('#reveal-tier')).toHaveText('Freshman');
});

test('static assets and 404s', async ({ request }) => {
  for (const [path, type] of [['/', 'text/html'], ['/index.html', 'text/html'], ['/style.css', 'text/css'], ['/game.js', 'text/javascript'], ['/logic.js', 'text/javascript'], ['/prompts.js', 'text/javascript']]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()['content-type'], path).toBe(type);
  }
  expect((await request.get('/nope.js')).status()).toBe(404);
});
