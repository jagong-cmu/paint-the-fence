// End-to-end flows. A fake clock drives the timer and the climb/paint animations so runs are fast and deterministic.
import { test as base, expect } from '@playwright/test';
import PROMPTS from '../prompts.js';
import { dailyPrompts, dayNumber, judge, norm, shareText, TIERS } from '../logic.js';
import { CONTACT_EMAIL, SUGGEST_PER_HOUR } from '../reports.js';
import { LEARN_AT } from '../learned.js';
import { answersOf } from '../bank.js';

const NOW = new Date(2026, 11, 3, 12, 0, 0); // daily climb #3
const TODAY = 3;
const feetFor = (score) => Math.min(score, 700); // every point is a foot; the top of the sculpture is 700 ft
const climbMs = (feet) => Math.min(4500, 1100 + 14 * feet); // climbMs in game.js
const PAINT_ENTER = 450; // PAINT_ENTER in game.js; the buckets then take about 3.5s
const OTHERS = [1, 2, 4, 6, 8, 7, 5, 3, 2, 1, 1, 0, 0, 0, 0]; // players per 50-point bar
const first = (answer) => answer.split('|')[0];
const pick = (p, tier) => (tier === 'scotty' ? first(p.scotty) : first(p[tier][0]));
const uniq = () => Math.random().toString(36).slice(2, 10).replace(/\d/g, (d) => 'qwxzjkvbfg'[d]); // random letters: two runs' markers mustn't be a typo apart

// Every test: fixed clock, fonts stubbed (works offline), and zero console errors allowed.
const test = base.extend({
  errors: [async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    // Other players: a fixed day of 40 finished games, so the graph does not depend on what else has hit the server.
    await page.route('**/api/scores**', (r) => r.fulfill({ json: { buckets: OTHERS, total: OTHERS.reduce((a, b) => a + b, 0) } }));
    // No hand-picked days unless a test opts in (the admin test talks to the local server's store).
    await page.route('**/api/schedule**', (r) => r.fulfill({ json: { picks: null } }));
    await page.route('**/api/event', (r) => r.fulfill({ status: 204 })); // play stats: only the stats test sends them
    await page.route('**/_vercel/insights/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' })); // Vercel Analytics exists only on Vercel
    await page.route('**/api/learned', (r) => r.fulfill({ json: { answers: [] } })); // learned answers: only their test uses the server's
    await page.route('**/api/bank', (r) => r.fulfill({ json: { edits: {} } })); // bank edits: only their test uses the server's
    await page.clock.install({ time: NOW.getTime() - 60_000 });
    await page.clock.pauseAt(NOW); // time moves only when a test says so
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
const camY = (page) => page.locator('#world').evaluate((w) => new DOMMatrix(getComputedStyle(w).transform).m42);
const painted = async (page) => Number(await page.locator('#fence').getAttribute('data-painted')); // % of the Fence under the new coat

async function submit(page, text) {
  await page.locator('#answer').fill(text);
  await page.locator('#answer').press('Enter');
}
async function finishReveal(page) {
  await page.clock.runFor(11_000);
  await expect(page.locator('#next')).toBeFocused();
}

test('start screen: HUD, legend, pips, climber at the base with the top of the pole out of view', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Mellion');
  await expect(page.locator('#subtitle')).toContainText(`#${TODAY}`);
  await expect(page.locator('.signs .plate')).toHaveCount(7); // a sign every 100 ft
  await expect(page.locator('#pips li')).toHaveCount(7);
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#feet')).toHaveText('0');
  await expect(page.locator('#begin')).toHaveText('Start climbing');
  await expect(page.locator('#reveal')).toBeHidden();
  await expect(page.locator('#me')).toBeInViewport();
  await expect(page.locator('.signs text').last()).toHaveText('700 FT');
  await expect(page.locator('.signs text').last()).not.toBeInViewport(); // the top is cropped off at the start
  expect(await camY(page)).toBeLessThan(0); // the camera starts at the bottom of a taller world
  // Walking to the Sky is centre stage, with the panel docked below it.
  const vw = await page.evaluate(() => innerWidth);
  const me = await page.locator('#me').boundingBox();
  expect(Math.abs(me.x + me.width / 2 - vw / 2)).toBeLessThan(vw * 0.08);
  expect(me.y + me.height).toBeLessThanOrEqual((await page.locator('main .card').boundingBox()).y);
});

test('full daily game: result is instant, the climb adds up over the game, the Fence takes over', async ({ page }) => {
  test.setTimeout(60_000); // seven full reveals and a reload: close to the default 30s when the whole suite runs at once
  await page.goto('/');
  const expected = dailyPrompts(PROMPTS, TODAY);
  const plan = ['freshman', 'tryhard', 'upper', 'grad', 'tenured', 'scotty', null];
  const baseY = await meY(page);
  let score = 0;
  let lastY = baseY;
  await page.locator('#begin').click();
  const baseCam = await camY(page); // the play dock is shorter than the start panel, so frame from here

  for (const [i, tier] of plan.entries()) {
    await expect(page.locator('#round')).toHaveText(`Prompt ${i + 1} of 7`);
    await expect(page.locator('#prompt')).toHaveText(expected[i].q);
    await expect(page.locator('#answer')).toBeFocused();
    const p = await currentPrompt(page);
    if (tier) await submit(page, pick(p, tier));
    else { // the only way to miss: the clock runs out. Step to the exact moment it does.
      while (await page.locator('#reveal').isHidden()) await page.clock.runFor(100);
    }
    const points = tier ? TIERS[tier].points : 0;
    score += points;

    // No waiting: the result and score are up the moment the answer goes in.
    await expect(page.locator('#reveal-tier')).toHaveText(tier ? TIERS[tier].name : 'Miss');
    await expect(page.locator('#reveal-points')).toHaveText(`+${points}`);
    await expect(page.locator('#reveal-answer')).toHaveText(tier ? `“${pick(p, tier)}”` : '(no answer)');
    await expect(page.locator('#score')).toHaveText(String(score));
    await expect(page.locator('#pips li').nth(i)).toHaveClass(new RegExp(tier ?? 'miss'));
    await expect(page.locator('#next')).toBeVisible();
    await expect(page.locator('#next')).not.toBeFocused();

    // Then the Fence slides up and buckets of paint land on it, in patches.
    await page.clock.runFor((tier ? climbMs(points) : 0) + PAINT_ENTER + 700); // a few throws in
    await expect(page.locator('#takeover')).toHaveClass(/up/);
    const mid = await painted(page);
    if (tier) expect(mid, 'partly painted').toBeGreaterThan(0), expect(mid).toBeLessThan(100);
    else expect(mid).toBe(0); // a miss leaves the old coat
    await expect(page.locator('#hud')).toHaveAttribute('data-mood', tier ? /idle|wag|jump/ : 'sad'); // Scotty has an opinion

    await finishReveal(page);
    await expect(page.locator('#paint-in > *'), 'no flashes left behind').toHaveCount(0);
    if (!tier) await expect(page.locator('#reveal-note')).toContainText('Miss');
    if (!tier) { // a miss shows bare wood and the miss itself, never an earlier round's coat and answer
      expect(await page.locator('#old-coat').evaluate((e) => e.style.fill)).toBe('var(--fence-base)');
      await expect(page.locator('#old-label text').first()).toHaveText((await page.locator('#reveal-tier').textContent()).toUpperCase());
    }
    await expect(page.locator('#feet')).toHaveText(String(feetFor(score))); // as high as the running score
    await expect(page.locator('#rail .rail-mark')).toHaveCount(7);
    if (tier) {
      expect(await painted(page), 'fully painted').toBe(100);
      expect(await page.locator('#new-coat').evaluate((e) => e.style.fill)).toBe(`var(--${tier})`);
      // The result is written on the Fence: the tier, the answer and the points.
      const written = (await page.locator('#new-label text:not(.shadow)').allTextContents()).join(' ');
      expect(written).toContain(TIERS[tier].name.toUpperCase());
      expect(written.replace(/ /g, '')).toContain(pick(p, tier).toUpperCase().replace(/ /g, ''));
      expect(written).toContain(`+${points}`);
      await expect(page.locator('#fence')).toHaveClass(tier === 'scotty' ? /gem/ : /thud/); // the jolt as the coat lands
      const y = await meY(page);
      expect(y, 'every answer climbs on from the last').toBeLessThan(lastY);
      lastY = y;
    } else {
      expect(await meY(page), 'a miss stays put').toBe(lastY);
    }
    if (tier === 'scotty') {
      await expect(page.locator('#fence')).toHaveClass(/gem/);
      expect(await camY(page), 'the camera follows the climb up').toBeGreaterThan(baseCam);
    }
    await expect(page.locator('#next')).toHaveText(i === 6 ? 'See your climb' : 'Next prompt');
    await page.keyboard.press('Enter');
    if (i < 6) {
      await page.clock.runFor(1600);
      expect(await meY(page), 'no falling back down: the next prompt starts where this one ended').toBe(lastY);
    }
  }

  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#takeover')).not.toHaveClass(/up/);
  await expect(page.locator('#final-score')).toHaveText(String(score));
  await expect(page.locator('#final-max')).toHaveText(' ft'); // no rating: just the height
  await expect(page.locator('#final-sub')).toHaveText('up Walking to the Sky. The top is 700 ft.');
  await expect(page.locator('#recap li')).toHaveCount(7);
  await expect(page.locator('#recap li').first()).toContainText('One in a Mellion:');
  await page.clock.runFor(4500);
  await expect(page.locator('#feet')).toHaveText(String(score)); // the summary stands you as high as your score: 295 ft

  // One climb a day: a reload goes straight to the summary.
  // The page waits up to 1.5s for its startup fetches, which can queue behind the last page's stats events; with the
  // clock paused that wait would never end, so let it pass as it would in a real browser.
  await page.waitForLoadState('networkidle'); // the last stats events (sent with keepalive) are done before the page goes
  await page.reload({ waitUntil: 'commit' });
  await expect(async () => {
    await page.clock.runFor(500);
    await expect(page.locator('#summary')).toBeVisible({ timeout: 250 });
  }).toPass();
  await expect(page.locator('#final-score')).toHaveText(String(score));
  await expect(page.locator('#score')).toHaveText(String(score));
  await expect(page.locator('#start')).toBeHidden();
});

test('answers not on the list are bounced back, and the clock keeps running', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await expect(page.locator('#paint')).toBeDisabled();
  await page.locator('#answer').fill('   ');
  await expect(page.locator('#paint')).toBeDisabled();
  await page.locator('#answer').press('Enter');
  await expect(page.locator('#play')).toBeVisible();

  await submit(page, 'Definitely Not A Real Answer');
  await expect(page.locator('#play')).toBeVisible();
  await expect(page.locator('#nope')).toHaveText('Not on the list. Try another answer.');
  await expect(page.locator('#answer')).toBeFocused();
  await page.locator('#paint').click();
  await expect(page.locator('#play')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ptf-day-3'))).toBeNull();
  await page.clock.runFor(5000);
  await expect(page.locator('#clock')).toHaveText('20');
  await page.locator('#answer').pressSequentially('x');
  await expect(page.locator('#nope')).toHaveText(''); // typing clears the warning

  // A one-letter typo of a long answer is still on the list: it is corrected in the box first, and a second Enter paints it.
  const p = await currentPrompt(page);
  const candidates = ['upper', 'grad', 'tenured'].flatMap((t) => p[t] ?? []).map(first).filter((a) => norm(a).length >= 9 && !/\d/.test(a));
  const target = candidates.find((a) => judge(p, a.slice(0, 3) + a.slice(4)).answer === a);
  test.skip(!target, 'no long answer on this prompt');
  const typo = target.slice(0, 3) + target.slice(4);
  await submit(page, typo);
  await expect(page.locator('#play')).toBeVisible();
  await expect(page.locator('#answer')).toHaveValue(target);
  await expect(page.locator('#nope')).toHaveText(`Did you mean “${target}”? Press Enter to paint it, or keep typing.`);
  await page.locator('#answer').press('Escape'); // not what they meant: back to what they typed
  await expect(page.locator('#answer')).toHaveValue(typo);
  await expect(page.locator('#nope')).toHaveText('');
  await page.locator('#answer').press('Enter');
  await expect(page.locator('#answer')).toHaveValue(target);
  await page.locator('#answer').press('Enter');
  await expect(page.locator('#reveal-answer')).toHaveText(`“${target}”`);
});

test('an answer typed as listed paints on the first Enter; a correction still waiting counts when time runs out', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  await submit(page, pick(p, 'upper'));
  await expect(page.locator('#reveal-answer')).toHaveText(`“${pick(p, 'upper')}”`);
  await finishReveal(page);

  await page.locator('#next').click();
  const q = await currentPrompt(page);
  const names = ['freshman', 'upper', 'grad', 'tenured'].flatMap((t) => q[t] ?? []).map(first).filter((a) => norm(a).length >= 9 && !/\d/.test(a));
  const target = names.find((a) => judge(q, a.slice(0, 3) + a.slice(4)).answer === a);
  test.skip(!target, 'no long answer on this prompt');
  await submit(page, target.slice(0, 3) + target.slice(4));
  await expect(page.locator('#answer')).toHaveValue(target);
  await page.clock.runFor(25_100);
  await expect(page.locator('#reveal-answer')).toHaveText(`“${target}”`);
});

test('timer: at 0s an empty or off-list answer misses, an on-list one counts', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await page.clock.runFor(10_000);
  await expect(page.locator('#clock')).toHaveText('15');
  await page.clock.runFor(15_100);
  await expect(page.locator('#reveal-tier')).toHaveText('Miss');
  await expect(page.locator('#reveal-blurb')).toHaveText('The clock beat you to it.');
  await expect(page.locator('#reveal-answer')).toHaveText('(no answer)');
  await finishReveal(page);

  await page.locator('#next').click();
  await page.locator('#answer').fill('not a real answer at all');
  await page.clock.runFor(25_100);
  await expect(page.locator('#reveal-tier')).toHaveText('Miss');
  await finishReveal(page);

  await page.locator('#next').click();
  await page.locator('#answer').fill(pick(await currentPrompt(page), 'grad'));
  await page.clock.runFor(25_100);
  await expect(page.locator('#reveal-tier')).toHaveText('Fence-worthy');
});

test('the reveal cannot be skipped: Enter, taps and the Next button do nothing until the paint is done', async ({ page }) => {
  await page.goto('/?day=2');
  const expected = dailyPrompts(PROMPTS, 2);
  await page.locator('#begin').dblclick();
  await page.locator('#answer').fill(pick(await currentPrompt(page), 'tenured'));
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await page.clock.runFor(400);
  const vp = page.viewportSize();
  await page.mouse.click(vp.width / 2, vp.height * 0.3); // a tap on the climb itself
  await page.keyboard.press('Enter');
  await page.clock.runFor(400);
  await expect(page.locator('#reveal')).toBeVisible();
  await expect(page.locator('#next')).toBeDisabled();
  expect(Number(await page.locator('#feet').textContent()), 'still climbing').toBeLessThan(80);
  expect(await painted(page), 'no paint yet').toBe(0);
  await page.locator('#next').click({ force: true }); // a locked button goes nowhere
  await expect(page.locator('#reveal')).toBeVisible();

  await finishReveal(page);
  await expect(page.locator('#next')).toBeEnabled();
  expect(await painted(page), 'fully painted').toBe(100);
  await expect(page.locator('#feet')).toHaveText('80');
  await page.locator('#next').dblclick();
  await expect(page.locator('#prompt')).toHaveText(expected[1].q);

  await submit(page, pick(await currentPrompt(page), 'freshman'));
  await finishReveal(page);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ptf-day-2')));
  expect(saved.map((r) => r.tier)).toEqual(['tenured', 'freshman']);
  expect(await page.evaluate(() => localStorage.getItem('ptf-day-3'))).toBeNull(); // archive days keep their own save
});

test('reload mid-game resumes at the next prompt with progress kept', async ({ page }) => {
  await page.goto('/');
  const expected = dailyPrompts(PROMPTS, TODAY);
  await page.locator('#begin').click();
  for (let i = 0; i < 2; i++) {
    await submit(page, pick(await currentPrompt(page), 'upper'));
    await finishReveal(page);
    await page.locator('#next').click();
  }
  await page.reload();
  await expect(page.locator('#begin')).toHaveText('Keep climbing');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#pips li.upper')).toHaveCount(2);
  await page.locator('#begin').click();
  await expect(page.locator('#prompt')).toHaveText(expected[2].q);
  await expect(page.locator('#round')).toHaveText('Prompt 3 of 7');
});

test('unlimited mode: keeps going past 7 with no repeats, stop shows the score, nothing saved', async ({ page }) => {
  await page.goto('/?unlimited');
  await expect(page.locator('#subtitle')).toContainText('Unlimited');
  await expect(page.locator('#start .alt-mode')).toHaveText("Play today's climb");
  await expect(page.locator('#play .stop-run')).toBeHidden();
  await page.locator('#begin').click();
  const asked = [];
  for (let i = 0; i < 9; i++) {
    await expect(page.locator('#round')).toHaveText(`Prompt ${i + 1} · ∞`);
    const p = await currentPrompt(page);
    asked.push(p.q);
    await submit(page, pick(p, 'freshman'));
    await finishReveal(page);
    await expect(page.locator('#next')).toHaveText('Next prompt'); // never "See your climb": it doesn't end on its own
    await expect(page.locator('#takeover .stop-run')).toBeVisible();
    await page.locator('#next').click();
  }
  expect(new Set(asked).size).toBe(9);
  await expect(page.locator('#pips li')).toHaveCount(7); // the last six rounds and this one
  await expect(page.locator('#pips li.current')).toHaveCount(1);
  await page.locator('#play .stop-run').click(); // stop mid-prompt: that one doesn't count
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#final-score')).toHaveText('90');
  await expect(page.locator('#final-max')).toHaveText(' ft');
  await expect(page.locator('#recap li')).toHaveCount(9);
  await page.clock.runFor(4500);
  await expect(page.locator('#feet')).toHaveText('90'); // 90 points is 90 ft
  await expect(page.locator('#summary .links a')).toHaveText('Another round ∞');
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

test("end screen: the pole enlarged with a chip per round, and where you stand among today's players", async ({ page }) => {
  await seed(page);
  const calls = [];
  page.on('request', (q) => q.url().includes('/api/scores') && calls.push(q.method()));
  await page.goto('/');
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#rail')).toBeHidden(); // the corner rail gives way to the big one
  await expect(page.locator('#climb .climb-chip')).toHaveCount(7);
  // A Mellion, then six misses: the climb never moved again, so all seven chips sit together at 100 points.
  await expect(page.locator('#climb .climb-level.step.scotty .climb-chip')).toHaveText(['1', '2', '3', '4', '5', '6', '7']);
  await expect(page.locator('#climb .climb-level:not(.step) .climb-name')).toHaveText(['100 ft', '200 ft', '300 ft', '400 ft', '500 ft', '600 ft', '700 ft']); // a line every 100 ft, no rarity zones
  await expect(page.locator('#dist-bars .dist-col')).toHaveCount(15);
  await expect(page.locator('#dist-bars .dist-col.mine')).toHaveCount(1);
  await expect(page.locator('#dist-bars .dist-col').nth(2)).toHaveClass(/mine/); // 100 points sits in the 100-149 bar
  await expect(page.locator('#dist-line')).toHaveText('You scored higher than 8% of the 39 other players so far.'); // 3 of 39 are in lower bars
  await page.locator('#dist-bars .dist-col').nth(4).focus();
  await expect(page.locator('#dist-read')).toHaveText('200–249 points: 8 players');
  expect(calls).toEqual(['POST']); // this game is counted once
  await page.reload();
  await expect(page.locator('#dist-bars .dist-col')).toHaveCount(15);
  expect(calls).toEqual(['POST', 'GET']); // a reload only reads
  const vw = await page.evaluate(() => innerWidth);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
});

test('end screen: if the scores cannot be reached the rest still shows', async ({ page, errors }) => {
  await seed(page);
  await page.route('**/api/scores**', (r) => r.fulfill({ status: 503, json: { error: 'down' } }));
  await page.goto('/');
  await expect(page.locator('#dist-line')).toHaveText("Other players' scores aren't available right now.");
  await expect(page.locator('#dist-bars .dist-col')).toHaveCount(0);
  await expect(page.locator('#final-score')).toHaveText('100');
  await expect(page.locator('#climb .climb-chip')).toHaveCount(7);
  expect(errors).toEqual([expect.stringContaining('503')]); // the browser logs the failed request, and nothing else
  errors.length = 0;
});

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
  await expect(page.locator('#share-status')).toContainText('Mellion #3 · climbed 100 ft of 700');
});

test('share images: a round card from the reveal and a stats card from the end screen; a computer always downloads the PNG', async ({ page }, info) => {
  // Desktop browsers can share files too; on a computer the button should still just download.
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = () => Promise.reject(new Error('no share sheet here')); // a phone falls back to the download
  });
  const isPng = async (d) => {
    const bytes = await (await import('node:fs/promises')).readFile(await d.path());
    expect(bytes.subarray(1, 4).toString()).toBe('PNG');
    expect(bytes.length).toBeGreaterThan(10_000);
  };
  await page.goto('/');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  await submit(page, pick(p, 'grad'));
  await finishReveal(page);
  if (info.project.name === 'desktop') await expect(page.locator('#share-round')).toHaveText('Download PNG');
  else await expect(page.locator('#share-round')).toHaveText('Share');
  const [round] = await Promise.all([page.waitForEvent('download'), page.locator('#share-round').click()]);
  expect(round.suggestedFilename()).toBe('mellion-3-prompt-1.png');
  await isPng(round);
  await expect(page.locator('#share-round')).toHaveText('Saved!');

  await seed(page);
  await page.goto('/');
  await expect(page.locator('#summary')).toBeVisible();
  const [day] = await Promise.all([page.waitForEvent('download'), page.locator('#share-image').click()]);
  expect(day.suggestedFilename()).toBe('mellion-3.png');
  await isPng(day);
});

test('reduced motion: no flight, but the Fence still paints', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'tenured'));
  await page.clock.runFor(50);
  await expect(page.locator('#feet')).toHaveText('80'); // jumped straight there
  await page.clock.runFor(250);
  expect(await painted(page)).toBeGreaterThan(0);
  await page.clock.runFor(400);
  await expect(page.locator('#next')).toBeFocused();
  await expect(page.locator('#splats rect')).toHaveCount(0);
});

test('layout: no sideways scroll, nothing overlaps, the Fence fills the bottom of the screen', async ({ page }) => {
  await page.goto('/');
  const vw = await page.evaluate(() => innerWidth);
  const vh = await page.evaluate(() => innerHeight);
  const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
  const title = await page.locator('h1').boundingBox();
  for (const panel of await page.locator('.hud-panel').all()) expect(overlaps(await panel.boundingBox(), title), 'HUD panel overlaps title').toBe(false);

  await page.locator('#begin').click();
  const dock = await page.locator('main .card').boundingBox();
  expect(dock.height, 'the typing panel stays small').toBeLessThan(vh * 0.3);
  expect(dock.y + dock.height).toBeGreaterThan(vh * 0.85); // docked at the bottom
  await submit(page, pick(await currentPrompt(page), 'scotty'));
  await finishReveal(page);
  await expect.poll(() => page.locator('#takeover').evaluate((e) => e.getAnimations().length)).toBe(0); // the grow is a CSS transition, on real time
  const band = await page.locator('#takeover').boundingBox();
  const fence = await page.locator('#fence').boundingBox();
  const me = await page.locator('#me').boundingBox();
  expect(band.y + band.height).toBeLessThanOrEqual(vh + 1);
  expect(band.height).toBeGreaterThan(vh * 0.25); // a takeover, not a footnote
  expect(Math.abs(fence.x + fence.width / 2 - vw / 2)).toBeLessThan(6); // centered (phones crop both ends evenly); the gem shake moves it ±4px
  expect(me.y + me.height, 'climber hidden behind the Fence').toBeLessThanOrEqual(band.y + 1);
  await expect(page.locator('main')).toBeHidden(); // the dock gives way to the Fence
  await expect(page.locator('#me')).toBeInViewport();
  await expect(page.locator('#next')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
});

test('short screens still show the result and the Next button', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'upper'));
  await finishReveal(page);
  await expect(page.locator('#reveal-tier')).toHaveText('Piping');
  await expect(page.locator('#next')).toBeInViewport();
});

test('resize mid-game rebuilds the world and keeps the climber in view', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'scotty'));
  await finishReveal(page);
  const before = await page.locator('#world').getAttribute('viewBox');
  await page.setViewportSize({ width: 1000, height: 700 });
  await expect.poll(async () => { // the resize event can land after a runFor, so keep stepping until the rebuild
    await page.clock.runFor(200);
    return page.locator('#world').getAttribute('viewBox');
  }).not.toBe(before);
  await expect(page.locator('#me')).toBeInViewport();
  await expect(page.locator('#feet')).toHaveText('100');
  await expect(page.locator('#score')).toHaveText('100');
});

test('sound toggle: off sticks across reloads, on by default, nothing breaks either way', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#sound')).toHaveText('SFX on');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'grad')); // plays the climb and paint sounds
  await finishReveal(page);
  await page.locator('#sound').click();
  await expect(page.locator('#sound')).toHaveText('SFX off');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(page.locator('#sound')).toHaveText('SFX off');
});

test('blocked storage (private mode) still plays', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage blocked'); } });
  });
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'freshman'));
  await expect(page.locator('#reveal-tier')).toHaveText('Plaid');
});

test('static assets and 404s', async ({ request }) => {
  for (const [path, type] of [['/', 'text/html'], ['/index.html', 'text/html'], ['/style.css', 'text/css'], ['/game.js', 'text/javascript'], ['/logic.js', 'text/javascript'], ['/share-card.js', 'text/javascript'], ['/prompts.js', 'text/javascript']]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()['content-type'], path).toBe(type);
  }
  expect((await request.get('/nope.js')).status()).toBe(404);
});

test('report form: after a round, suggest the answer that bounced; also from the end screen', async ({ page }) => {
  const sent = [];
  await page.route('**/api/reports', async (r) => { sent.push(r.request().postDataJSON()); await r.fulfill({ json: { ok: true } }); });
  await page.goto('/?unlimited');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  await submit(page, 'Definitely Not An Answer');
  await expect(page.locator('#nope')).toContainText('Not on the list');
  await submit(page, pick(p, 'freshman'));
  await finishReveal(page);

  await page.locator('#report-round').click();
  await expect(page.locator('#report')).toBeVisible();
  await expect(page.locator('#report-q')).toHaveText(p.q);
  await expect(page.locator('#report-answer')).toHaveValue('Definitely Not An Answer'); // what they tried is offered
  await page.locator('#report-note').fill('Students call it this');
  await page.locator('#report-send').click();
  await expect(page.locator('#report-status')).toContainText('Thanks');
  expect(sent).toEqual([{ kind: 'missing', q: p.q, answer: 'Definitely Not An Answer', note: 'Students call it this', day: null }]);
  await page.clock.runFor(1500);
  await expect(page.locator('#report')).toBeHidden();
  await expect(page.locator('#next')).toBeEnabled(); // the game carries on

  // Flagging the question hides the answer box and needs a note.
  await page.locator('#report-round').click();
  await page.locator('input[name="kind"][value="question"]').check();
  await expect(page.locator('#report-answer')).toBeHidden();
  await page.locator('#report-send').click();
  await expect(page.locator('#report-status')).toContainText('what’s wrong');
  expect(sent).toHaveLength(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('#report')).toBeHidden();

  // Every prompt on the end screen has its own report button.
  for (let n = 1; n < 7; n++) {
    await page.locator('#next').click();
    await submit(page, pick(await currentPrompt(page), 'freshman'));
    await finishReveal(page);
  }
  await page.locator('#takeover .stop-run').click(); // unlimited: stop to see the end screen
  await expect(page.locator('.recap-report')).toHaveCount(7);
  await page.locator('.recap-report').first().click();
  await expect(page.locator('#report-q')).toHaveText(p.q);
});

test('report endpoint: keeps real reports, refuses junk', async ({ request }) => {
  const q = PROMPTS[0].q;
  expect((await request.post('/api/reports', { data: { kind: 'missing', q, answer: 'Something new', note: '' } })).status()).toBe(200);
  expect((await request.post('/api/reports', { data: { kind: 'missing', q: 'Not a prompt', answer: 'x' } })).status()).toBe(400);
  expect((await request.post('/api/reports', { data: { kind: 'missing', q, answer: '' } })).status()).toBe(400);
  expect((await request.post('/api/reports', { data: 'not json' })).status()).toBe(400);
});

test('admin: wrong password is refused; picks saved for today are what the game plays', async ({ page, errors }) => {
  await page.unroute('**/api/schedule**');
  await page.goto('/admin.html');
  await page.locator('#pw').fill('nope');
  await page.locator('#unlock button').click();
  await expect(page.locator('#lock-status')).toHaveText('Wrong password.');
  expect(errors).toEqual([expect.stringContaining('401')]); // the browser logs the refused request, and nothing else
  errors.length = 0;
  await page.locator('#pw').fill('local'); // scripts/serve.js's password when ADMIN_PASSWORD is unset
  await page.locator('#unlock button').click();
  await expect(page.locator('#days .day[aria-pressed=true]')).toContainText('TODAY');

  // Every day comes prefilled with the set it will play; the coming days are listed below.
  const auto = dailyPrompts(PROMPTS, TODAY);
  await expect(page.locator('#slots .slot .q')).toHaveText(auto.map((p) => p.q));
  await expect(page.locator('#day-title')).toContainText('automatic');
  await expect(page.locator('#save')).toHaveText('Lock this set');
  await expect(page.locator('#upcoming .up-day')).toHaveCount(28);
  const tomorrow = dailyPrompts(PROMPTS, TODAY + 1);
  await expect(page.locator('#upcoming .up-day').nth(1).locator('.up-qs li')).toHaveText(tomorrow.map((p) => new RegExp(`${p.pgh ? 'PGH' : 'CMU'} ${p.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)));
  await page.locator('#upcoming .up-day').nth(1).locator('.up-head').click();
  await expect(page.locator('#slots .slot .q')).toHaveText(tomorrow.map((p) => p.q));
  await page.locator('#days .day.today').click();
  await expect(page.locator('#slots .slot .q')).toHaveText(auto.map((p) => p.q));
  await page.locator('#slots .slot').first().getByRole('button', { name: /^Remove/ }).click();
  const swapIn = PROMPTS.find((p) => !auto.includes(p) && !p.pgh);
  await page.locator('#search').fill(swapIn.q);
  await page.locator('#bank .item').filter({ hasText: swapIn.q }).first().getByRole('button', { name: /^Add/ }).click();
  await page.locator('#slots .slot').last().getByRole('button', { name: /^Move up/ }).click();
  await page.locator('#save').click();
  await expect(page.locator('#status')).toContainText('Saved');
  await expect(page.locator('#days .day[aria-pressed=true]')).toContainText('picked');

  try {
    await page.goto('/');
    await page.locator('#begin').click();
    await expect(page.locator('#prompt')).toHaveText(auto[1].q); // the first automatic prompt was removed
  } finally {
    await page.request.delete(`/api/schedule?day=${TODAY}`, { headers: { 'x-admin-key': 'local' } });
  }
});

test('admin stats: a game played shows up as a player, its answers, and what bounced', async ({ page }) => {
  await page.unroute('**/api/event');
  const marker = `zz-${uniq()}`; // a bounced answer only this run could have typed
  await page.goto('/?unlimited');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  await submit(page, marker);
  await expect(page.locator('#nope')).toContainText('Not on the list');
  await submit(page, pick(p, 'freshman'));
  await finishReveal(page);
  await page.locator('#takeover .stop-run').click();
  await expect(page.locator('#summary')).toBeVisible();

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Stats' }).click();
  await expect(page.locator('#stats-status')).toContainText('Updated');
  await expect(page.locator('#kpis .kpi').first()).toContainText('Players');
  expect(Number((await page.locator('#kpis .kpi strong').first().textContent()).replace(/,/g, ''))).toBeGreaterThan(0);
  await expect(page.locator(`#table-bounced input[value="${marker}"]`)).toHaveCount(1); // listed under missed answers, ready to add
  await expect(page.locator('#table-recent tbody tr').filter({ hasText: marker }).first()).toContainText('Not on list');
  await expect(page.locator('#table-recent')).toContainText(pick(p, 'freshman'));
});

test('admin stats: hourly charts, and a player, a prompt and a day in detail', async ({ page }) => {
  const pid = `${uniq()}${uniq()}`; // a player only this run could be
  const short = pid.slice(0, 8);
  const p = PROMPTS[2];
  const marker = `zzdrill${uniq()}`;
  const send = (data) => page.request.post('/api/event', { data: { pid, mode: 'daily', ...data } });
  for (const ev of [{ type: 'start' }, { type: 'answer', q: p.q, text: marker, result: 'bounce', secs: 4 }, { type: 'answer', q: p.q, text: pick(p, 'freshman'), result: 'freshman', secs: 7 }, { type: 'finish', score: 10, rounds: 7, ms: 125000 }]) {
    expect((await send(ev)).status()).toBe(204);
  }

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Stats' }).click();
  await expect(page.locator('#stats-status')).toContainText('Updated');
  await expect(page.locator('#chart-hod .bar')).toHaveCount(24); // hour of day, in the viewer's time
  await expect(page.locator('#chart-hourly .bar')).toHaveCount(7 * 24); // hour by hour over the 7 days
  await page.locator('#hour-metric').getByRole('button', { name: 'Players' }).click();
  await expect(page.locator('#chart-hourly .bar')).toHaveCount(7 * 24);
  await expect(page.locator('.tz-name').first()).toContainText('UTC');

  // A player: their totals and every answer they typed.
  await page.locator('#player-sort').getByRole('button', { name: 'Latest' }).click();
  await page.locator('#table-players').getByRole('link', { name: `Player ${short} in detail` }).click();
  await expect(page.locator('#detail-status')).toContainText('Updated');
  await expect(page.locator('#detail h2').first()).toHaveText(`Player ${short}`);
  const history = page.locator('#detail tr').filter({ hasText: marker });
  await expect(history).toContainText('Not on list');
  await expect(page.locator('#detail')).toContainText('Finished: 10 points in 7 prompts, 2m 05s');

  // From there, the prompt: its answers, and the bounce ready to add.
  await history.getByRole('link', { name: p.q }).click();
  await expect(page.locator('#detail h2').first()).toHaveText(p.q);
  await expect(page.locator(`#detail input[value="${marker}"]`)).toHaveCount(1);
  await expect(page.locator('#detail table').filter({ hasText: 'Share' })).toContainText(pick(p, 'freshman').toLowerCase());

  // Back to the player, back to the overview, then today in detail.
  await page.locator('#detail-back').click();
  await expect(page.locator('#detail h2').first()).toHaveText(`Player ${short}`);
  await page.locator('#detail-back').click();
  await expect(page.locator('#stats-overview')).toBeVisible();
  await page.locator('#table-days a').first().click();
  await expect(page.locator('#detail h2').first()).toContainText('Day #');
  await expect(page.locator('#detail .bar')).not.toHaveCount(0);
  await expect(page.locator('#detail').getByRole('link', { name: `Player ${short} in detail` })).toHaveCount(1);
});

test('admin: player reports are listed by kind; a missing answer can be added from one, the rest dismissed', async ({ page, request }) => {
  await page.unroute('**/api/learned');
  const q = PROMPTS[1].q;
  const tag = uniq();
  const missing = `zzreport${tag}`;
  const note = `The wording is off ${tag}`;
  expect((await request.get('/api/reports')).status()).toBe(401); // reading them needs the password
  expect((await request.post('/api/reports', { data: { kind: 'missing', q, answer: missing, note: 'It is a real place', day: 3 } })).status()).toBe(200);
  expect((await request.post('/api/reports', { data: { kind: 'question', q, answer: '', note } })).status()).toBe(200);

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Reports' }).click();
  const noteRow = page.locator('#table-reports tbody tr').filter({ hasText: note });
  await expect(noteRow).toContainText('Question problem');
  await expect(noteRow).toContainText(q);
  const missingRow = page.locator('#table-reports tbody tr').filter({ has: page.locator(`input[value="${missing}"]`) });
  await expect(missingRow).toContainText('It is a real place');

  await page.locator('#report-kinds').getByRole('button', { name: /Question problem/ }).click(); // filter by kind
  await expect(missingRow).toHaveCount(0);
  await noteRow.getByRole('button', { name: /^Dismiss / }).click();
  await expect(noteRow).toHaveCount(0);
  await page.locator('#report-kinds').getByRole('button', { name: /All/ }).click();

  await missingRow.locator('select').selectOption('tenured');
  await missingRow.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('#reports-status')).toContainText(`Added "${missing}"`);
  await expect(missingRow).toHaveCount(0); // adding it clears the report
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.locator('#table-reports')).not.toContainText(note); // gone for good
  await expect(page.locator('#table-reports')).not.toContainText('It is a real place');
  const added = (await (await page.request.get('/api/learned')).json()).answers;
  expect(added.some((x) => x.q === q && x.a === missing && x.tier === 'tenured')).toBe(true);
});

test('admin question bank: respell an answer and undo it; remove a question from tomorrow and put it back', async ({ page }, info) => {
  await page.unroute('**/api/bank');
  page.on('dialog', (d) => d.accept());
  const p = PROMPTS[info.project.name === 'phone' ? 5 : 4]; // each project edits its own question: they share the server
  const a = answersOf(p).find((x) => x.tier === 'freshman');
  const alias = `zzalias${uniq()}`;
  const edits = async () => (await (await page.request.get('/api/bank')).json()).edits[p.q] ?? {};
  expect((await page.request.post('/api/bank', { data: { q: p.q, op: 'remove' } })).status()).toBe(401); // changes need the password

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Question bank' }).click();
  await page.locator('#qb-search').fill(p.q);
  await page.getByRole('button', { name: `Edit ${p.q}`, exact: true }).click();
  await page.locator('#qb-find').fill(a.name); // the finder narrows a long list
  const spell = page.getByLabel(`Spellings of ${a.name}`, { exact: true });
  await spell.fill(`${a.s}|${alias}`);
  await page.getByLabel(`Rarity of ${a.name}`, { exact: true }).selectOption('grad');
  await page.getByRole('button', { name: `Save ${a.name}`, exact: true }).click();
  await expect(page.locator('#qb-status')).toContainText('Saved');
  expect(await edits()).toMatchObject({ text: { [a.name]: `${a.s}|${alias}` }, tier: { [a.name]: 'grad' } });

  await page.getByRole('button', { name: `Undo edits to ${a.name}`, exact: true }).click();
  await expect(page.locator('#qb-status')).toContainText('back as written');
  expect(await edits()).toEqual({});

  await page.getByRole('button', { name: `Remove ${p.q} from the game`, exact: true }).click();
  await expect(page.locator('#qb-status')).toContainText(`day #${TODAY + 1}`);
  expect(await edits()).toEqual({ off: dayNumber(new Date()) + 1 }); // the server goes by the real date, the page by its fake clock
  await page.locator('#qb-back').click();
  await page.locator('#qb-filter button', { hasText: 'Removed' }).click();
  await expect(page.locator('#qb-list tbody tr').filter({ hasText: p.q })).toHaveCount(1);
  await page.getByRole('button', { name: `Edit ${p.q}`, exact: true }).click();
  await page.getByRole('button', { name: `Put ${p.q} back in the game`, exact: true }).click();
  await expect(page.locator('#qb-status')).toContainText('Put back');
  expect(await edits()).toEqual({});
});

test('admin question bank: tick several questions and remove them at once, then put them back', async ({ page }, info) => {
  await page.unroute('**/api/bank');
  page.on('dialog', (d) => d.accept());
  const qs = PROMPTS.slice(info.project.name === 'phone' ? 30 : 20).slice(0, 3).map((x) => x.q); // shared server: own questions
  const edits = async () => (await (await page.request.get('/api/bank')).json()).edits;
  expect((await page.request.post('/api/bank', { data: { qs, op: 'remove' } })).status()).toBe(401); // needs the password

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Question bank' }).click();
  await expect(page.locator('#qb-bulk')).toBeHidden();
  for (const q of qs) await page.getByLabel(`Select ${q}`, { exact: true }).check();
  await expect(page.locator('#qb-picked')).toHaveText('3 selected');
  await expect(page.locator('#qb-bulk-restore')).toBeDisabled(); // none of them is out yet
  await page.locator('#qb-bulk-remove').click();
  await expect(page.locator('#qb-status')).toContainText(`Removed 3 questions from day #${TODAY + 1}`);
  await expect(page.locator('#qb-bulk')).toBeHidden(); // done: the ticks are cleared
  const off = dayNumber(new Date()) + 1; // the server goes by the real date
  const after = await edits();
  for (const q of qs) expect(after[q]).toEqual({ off });
  for (const q of qs) await expect(page.locator('#qb-list tbody tr').filter({ hasText: q }).first()).toContainText('Removed from');

  // Put them back the same way: the search narrows the list, the header box ticks everything it shows.
  await page.locator('#qb-search').fill(qs[0]);
  await page.getByLabel('Select every question shown').check();
  await page.locator('#qb-search').fill('');
  for (const q of qs.slice(1)) await page.getByLabel(`Select ${q}`, { exact: true }).check();
  await expect(page.locator('#qb-picked')).toHaveText('3 selected');
  await page.locator('#qb-bulk-restore').click();
  await expect(page.locator('#qb-status')).toContainText('Put back 3 questions');
  const back = await edits();
  for (const q of qs) expect(back[q]).toBeUndefined();
});

// The suggestion box is limited per sender per hour: each test sends as its own made-up address so they don't share a budget.
const fakeIp = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250) + 1).join('.')}`;

test('suggestion box: opens from the start screen; each kind is sent; Esc and Cancel close it', async ({ page }) => {
  const sent = [];
  const ip = fakeIp();
  await page.route(/\/api\/reports\?list=suggestions/, async (r) => {
    sent.push(r.request().postDataJSON());
    await r.continue({ headers: { ...r.request().headers(), 'x-forwarded-for': ip } }); // to the real (local) store
  });
  await page.goto('/');
  const open = page.locator('#start .open-suggest');
  await expect(open).toBeVisible();
  await expect(open).toHaveText('Open the suggestion box');

  // Esc closes it, and focus goes back to the button that opened it.
  await open.click();
  await expect(page.locator('#suggest')).toBeVisible();
  await expect(page.locator('#suggest input[value="feature"]')).toBeFocused();
  await expect(page.locator('#suggest .contact-email')).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
  await expect(page.locator('#suggest .contact-email')).toHaveText(CONTACT_EMAIL);
  await page.keyboard.press('Escape');
  await expect(page.locator('#suggest')).toBeHidden();
  await expect(open).toBeFocused();

  // Nothing written: it asks for a message. A bad email: it asks again.
  await open.click();
  await page.locator('#suggest-send').click();
  await expect(page.locator('#suggest-status')).toContainText('Write a few words');
  await expect(page.locator('#suggest-message')).toBeFocused();
  await page.locator('#suggest-message').fill('A dark mode please');
  await page.locator('#suggest-contact').fill('not-an-email');
  await page.locator('#suggest-send').click();
  await expect(page.locator('#suggest-status')).toContainText('doesn’t look right');
  expect(sent).toHaveLength(0);
  await page.locator('#suggest-cancel').click();
  await expect(page.locator('#suggest')).toBeHidden();

  const tag = uniq();
  const cases = [
    { kind: 'feature', message: `A dark mode please ${tag}`, examples: '', contact: 'scotty@andrew.cmu.edu' },
    { kind: 'prompt', message: `Name a building on the Cut ${tag}`, examples: 'Hunt, Doherty', contact: '' },
    { kind: 'bug', message: `The timer froze on my phone ${tag}`, examples: '', contact: '' },
    { kind: 'other', message: `Love the game ${tag}`, examples: '', contact: '' },
  ];
  for (const c of cases) {
    await open.click();
    await page.locator(`#suggest input[name="kind"][value="${c.kind}"]`).check();
    await expect(page.locator('#suggest-examples')).toBeVisible({ visible: c.kind === 'prompt' }); // example answers: question ideas only
    await page.locator('#suggest-message').fill(c.message);
    if (c.examples) await page.locator('#suggest-examples').fill(c.examples);
    await page.locator('#suggest-contact').fill(c.contact);
    await page.locator('#suggest-send').click();
    await expect(page.locator('#suggest-status')).toContainText('Thanks');
    if (c.contact) await expect(page.locator('#suggest-status')).toContainText('write back');
    await page.clock.runFor(1600);
    await expect(page.locator('#suggest')).toBeHidden();
    await expect(page.locator('#suggest-message')).toHaveValue(''); // a sent suggestion leaves an empty box for the next
  }
  expect(sent).toEqual(cases);

  // They reached the store, ready for the admin page.
  const stored = (await (await page.request.get('/api/reports?list=suggestions', { headers: { 'x-admin-key': 'local' } })).json()).suggestions;
  for (const c of cases) expect(stored.some((x) => x.kind === c.kind && x.message === c.message && x.examples === c.examples && x.contact === c.contact)).toBe(true);
});

test('suggestion box and contact: in the footer anywhere but mid-prompt, and on the end screen', async ({ page }) => {
  await page.route(/\/api\/reports\?list=suggestions/, (r) => r.fulfill({ json: { ok: true } }));
  await page.goto('/');
  const footerBox = page.locator('footer .open-suggest');
  const footerContact = page.locator('footer .contact-link');
  await expect(footerBox).toBeVisible();
  await expect(footerContact).toBeVisible();
  await expect(footerContact).toHaveText('Contact');
  await expect(footerContact).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
  await expect(footerContact).toBeInViewport();
  await footerBox.click();
  await expect(page.locator('#suggest')).toBeVisible();
  await page.keyboard.press('Escape');

  // The links step aside while a prompt's clock runs, and come back after.
  await page.locator('#begin').click();
  await expect(footerBox).toBeHidden();
  await submit(page, pick(await currentPrompt(page), 'freshman'));
  await finishReveal(page);
  await expect(footerBox).toBeVisible();
  for (let n = 1; n < 7; n++) {
    await page.locator('#next').click();
    await submit(page, pick(await currentPrompt(page), 'freshman'));
    await finishReveal(page);
  }
  await page.locator('#next').click();
  await expect(page.locator('#summary')).toBeVisible();
  const endContact = page.locator('#summary .contact-link');
  await endContact.scrollIntoViewIfNeeded();
  await expect(endContact).toBeVisible();
  await expect(endContact).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
  await page.locator('#summary .open-suggest').click();
  await expect(page.locator('#suggest')).toBeVisible();
  await expect(page.locator('#suggest .contact-email')).toBeVisible();
  // It fits the screen (phones too): the Send button is reachable.
  await page.locator('#suggest-send').scrollIntoViewIfNeeded();
  await expect(page.locator('#suggest-send')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('suggestion endpoint: keeps real suggestions, refuses junk, and turns away a flood', async ({ request }) => {
  const headers = { 'x-forwarded-for': fakeIp() };
  const post = (data) => request.post('/api/reports?list=suggestions', { data, headers });
  expect((await request.get('/api/reports?list=suggestions')).status()).toBe(401); // reading them needs the password
  expect((await post({ kind: 'feature', message: 'Hints after a miss' })).status()).toBe(200);
  expect((await post({ kind: 'missing', message: 'Not a suggestion kind' })).status()).toBe(400);
  expect((await post({ kind: 'feature', message: '' })).status()).toBe(400);
  expect((await post({ kind: 'feature', message: 'Hints', contact: 'nope' })).status()).toBe(400);
  expect((await post('not json')).status()).toBe(400);
  for (let n = 1; n < SUGGEST_PER_HOUR; n++) expect((await post({ kind: 'other', message: `Note number ${n}` })).status()).toBe(200);
  expect((await post({ kind: 'other', message: 'One too many' })).status()).toBe(429);
  // Someone else is not held up by it, and reports about prompts are a separate list.
  expect((await request.post('/api/reports?list=suggestions', { data: { kind: 'bug', message: 'Still works' }, headers: { 'x-forwarded-for': fakeIp() } })).status()).toBe(200);
  const reports = (await (await request.get('/api/reports', { headers: { 'x-admin-key': 'local' } })).json()).reports;
  expect(reports.some((r) => r.message)).toBe(false);
});

test('admin: suggestions have their own tab, filter by kind, and can be marked handled', async ({ page, request }) => {
  const tag = uniq();
  const headers = { 'x-forwarded-for': fakeIp() };
  const feature = `Show a streak counter ${tag}`;
  const idea = `Name a Pittsburgh bridge ${tag}`;
  expect((await request.post('/api/reports?list=suggestions', { data: { kind: 'feature', message: feature, contact: 'fan@cmu.edu' }, headers })).status()).toBe(200);
  expect((await request.post('/api/reports?list=suggestions', { data: { kind: 'prompt', message: idea, examples: 'Hot Metal, Smithfield' }, headers })).status()).toBe(200);

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Suggestions' }).click();
  await expect(page.locator('#view-picks')).toBeHidden();
  const featureRow = page.locator('#table-suggestions tbody tr').filter({ hasText: feature });
  const ideaRow = page.locator('#table-suggestions tbody tr').filter({ hasText: idea });
  await expect(featureRow).toContainText('Feature idea');
  await expect(featureRow.getByRole('link', { name: 'fan@cmu.edu' })).toHaveAttribute('href', /^mailto:fan@cmu\.edu/);
  await expect(ideaRow).toContainText('Question idea');
  await expect(ideaRow).toContainText('Hot Metal, Smithfield');
  await expect(ideaRow).toContainText('anonymous');

  await page.locator('#suggestion-kinds').getByRole('button', { name: /Question idea/ }).click(); // filter by kind
  await expect(featureRow).toHaveCount(0);
  await expect(ideaRow).toHaveCount(1);
  await ideaRow.getByRole('button', { name: /Mark handled/ }).click();
  await expect(ideaRow).toHaveCount(0);
  await page.locator('#suggestion-kinds').getByRole('button', { name: /All/ }).click();
  await expect(featureRow).toHaveCount(1);
  await page.locator('#suggestions-refresh').click();
  await expect(featureRow).toHaveCount(1);
  await expect(page.locator('#table-suggestions')).not.toContainText(idea); // gone for good

  // The other tabs still hide it.
  await page.getByRole('button', { name: 'Reports' }).click();
  await expect(page.locator('#view-suggestions')).toBeHidden();
  await expect(page.locator('#view-reports')).toBeVisible();
});

test('learned answers: enough different players typing an unlisted answer puts it up for approval; added, it scores; dismissed, it stays out', async ({ page }) => {
  await page.unroute('**/api/learned');
  await page.goto('/');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  const [approve, dismiss] = [`zzlearn${uniq()}`, `zzdismiss${uniq()}`];
  const bounce = (pid, text) => page.request.post('/api/event', { data: { pid, type: 'answer', mode: 'daily', q: p.q, text, result: 'bounce', secs: 2 } });
  for (let i = 0; i < 4; i++) expect((await bounce('sameplayer01', approve)).status()).toBe(204); // one player, many tries: one vote
  // One player, however many tries, is not enough to put it up for approval...
  let admin = await (await page.request.get('/api/learned', { headers: { 'x-admin-key': 'local' } })).json();
  expect(admin.candidates.some((x) => x.a === approve)).toBe(false);
  for (let i = 1; i <= LEARN_AT; i++) { await bounce(`learnplayer0${i}`, approve); await bounce(`learnplayer0${i}`, dismiss); }

  // ...and even then they don't change the game on their own (player ids are made up by the browser).
  await page.reload();
  await page.locator('#begin').click();
  await submit(page, approve);
  await expect(page.locator('#nope')).toContainText('Not on the list');
  expect((await (await page.request.get('/api/learned')).json()).answers.some((x) => x.a === approve)).toBe(false);

  // The admin sees both waiting, adds one at a rarity and dismisses the other.
  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Stats' }).click();
  const waiting = (text) => page.locator('#table-review tr').filter({ has: page.locator(`input[value="${text}"]`) });
  await expect(waiting(approve)).toContainText(p.q);
  await waiting(approve).locator('select').selectOption('upper');
  await waiting(approve).getByRole('button', { name: /^Add/ }).click();
  await expect(page.locator('#missed-status')).toContainText('Added');
  await expect(waiting(approve)).toHaveCount(0);
  await expect(page.locator('#table-learned tr').filter({ hasText: approve })).toContainText(TIERS.upper.name);
  await waiting(dismiss).getByRole('button', { name: /^Dismiss / }).click();
  await expect(page.locator('#missed-status')).toContainText("won't be listed again");
  await expect(waiting(dismiss)).toHaveCount(0);
  await bounce('learnplayer09', dismiss); // blocked: more players don't bring it back
  admin = await (await page.request.get('/api/learned', { headers: { 'x-admin-key': 'local' } })).json();
  expect(admin.candidates.some((x) => x.a === dismiss || x.a === approve)).toBe(false);

  // The approved one now scores, at the rarity the admin chose.
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, approve);
  await expect(page.locator('#reveal-tier')).toHaveText(TIERS.upper.name);

  // And removing it takes it out for good. (The admin page remembers the password: no lock this time.)
  await page.goto('/admin.html');
  await page.getByRole('button', { name: 'Stats' }).click();
  await page.locator('#table-learned tr').filter({ hasText: approve }).getByRole('button', { name: 'Remove' }).click();
  await expect(page.locator('#learned-status')).toContainText("won't be learned again");
  expect((await (await page.request.get('/api/learned')).json()).answers.some((x) => x.a === approve)).toBe(false);
});

test('admin: a missed answer in the latest answers can be added from there', async ({ page }) => {
  await page.unroute('**/api/learned');
  await page.goto('/');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  const marker = `zzrecent${uniq()}`;
  expect((await page.request.post('/api/event', { data: { pid: 'recentplayer1', type: 'answer', mode: 'daily', q: p.q, text: marker, result: 'bounce', secs: 9 } })).status()).toBe(204);

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Stats' }).click();
  const row = page.locator('#table-recent tbody tr').filter({ hasText: marker }).first();
  await expect(row).toContainText('Not on list');
  await expect(page.locator('#table-recent tbody tr').filter({ hasText: pick(p, 'freshman') }).getByRole('button', { name: /^Add/ })).toHaveCount(0); // a hit has nothing to add
  await row.getByRole('button', { name: `Add ${marker} to the answers for ${p.q}` }).click();
  const form = page.locator('#table-recent tr.add-under'); // the form opens in a row of its own, under the answer
  await expect(form.locator('input')).toHaveValue(marker);
  await form.locator('select').selectOption('grad');
  await form.getByRole('button', { name: `Add ${marker} to ${p.q}` }).click();
  await expect(page.locator('#recent-status')).toContainText(`Added "${marker}" as`);
  await expect(page.locator('#table-recent tbody tr').filter({ hasText: marker }).getByRole('button')).toHaveCount(0); // it counts now
  await expect(page.locator('#table-learned tr').filter({ hasText: marker })).toHaveCount(1);
});

test('admin: missed answers (bounces and out-of-time) can be added with one click, at a chosen rarity, and then score', async ({ page }) => {
  await page.unroute('**/api/learned');
  await page.goto('/');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  const bounced = `zzbounce${uniq()}`;
  const timedOut = `zzlate${uniq()}`;
  const send = (text, result) => page.request.post('/api/event', { data: { pid: 'missedplayer1', type: 'answer', mode: 'daily', q: p.q, text, result, secs: 25 } });
  expect((await send(bounced, 'bounce')).status()).toBe(204);
  expect((await send(timedOut, 'miss')).status()).toBe(204);

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Stats' }).click();
  const missedRow = (text) => page.locator('#table-bounced tr').filter({ has: page.locator(`input[value="${text}"]`) });
  const row = missedRow(bounced);
  await expect(row).toContainText('Not on list');
  await expect(missedRow(timedOut)).toContainText('Out of time');
  await expect(row.locator('input')).toHaveValue(bounced);
  await row.locator('input').fill(bounced.toUpperCase()); // fix the spelling before adding
  await row.locator('select').selectOption('upper');
  await row.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('#missed-status')).toContainText(`Added "${bounced.toUpperCase()}" as Piping`);
  await expect(missedRow(bounced)).toHaveCount(0); // it moves to the added list
  await expect(page.locator('#table-learned tr').filter({ hasText: bounced.toUpperCase() })).toContainText('Piping');

  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, bounced);
  await expect(page.locator('#reveal-tier')).toHaveText('Piping');
  await expect(page.locator('#reveal-answer')).toHaveText(`“${bounced.toUpperCase()}”`); // as spelled on the admin page
});

// ---- Regressions from the Dec 11 bug sweep ----

test('archive by URL: ?day= takes whole days only', async ({ page }) => {
  await page.goto('/?day=2.5');
  await expect(page.locator('#subtitle')).toContainText('#2 ');
  await page.locator('#begin').click();
  await expect(page.locator('#prompt')).toHaveText(dailyPrompts(PROMPTS, 2)[0].q);
});

test('saved progress the game could not have written starts the day over instead of breaking the page', async ({ page }) => {
  const result = { tier: 'freshman', points: 10, answer: 'x', gem: 'g' };
  for (const saved of ['{"a":1}', '"hello"', '[1,2,3]', JSON.stringify([result, null]), JSON.stringify([{ ...result, tier: 'nope' }]), JSON.stringify(Array(9).fill(result))]) {
    await page.goto('/');
    await page.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [`ptf-day-${TODAY}`, saved]);
    await page.reload();
    await expect(page.locator('#begin'), saved).toHaveText('Start climbing');
    await page.locator('#begin').click();
    await expect(page.locator('#round'), saved).toHaveText('Prompt 1 of 7');
  }
  // Real progress still loads.
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [`ptf-day-${TODAY}`, JSON.stringify([result, { tier: null, points: 0, answer: '', gem: 'g' }])]);
  await page.reload();
  await expect(page.locator('#begin')).toHaveText('Keep climbing');
  await expect(page.locator('#score')).toHaveText('10');
});

test('dialogs: a click on the backdrop closes them, but selecting text and letting go outside does not', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a mouse drag');
  await page.goto('/');
  await page.locator('#start .open-suggest').click();
  const box = page.locator('#suggest');
  await page.locator('#suggest-message').fill('An idea I typed carefully');
  const field = await page.locator('#suggest-message').boundingBox();
  await page.mouse.move(field.x + 10, field.y + 10);
  await page.mouse.down();
  await page.mouse.move(10, 10, { steps: 5 }); // out over the backdrop
  await page.mouse.up();
  await expect(box).toBeVisible();
  const d = await box.boundingBox();
  await page.mouse.click(d.x + 3, d.y + d.height / 2); // the box's own padding
  await expect(box).toBeVisible();
  await page.mouse.click(10, 10);
  await expect(box).toBeHidden();
  await expect(page.locator('#suggest-message')).toHaveValue('An idea I typed carefully'); // the draft is kept
});

test('the sound button mid-prompt hands the keyboard straight back to the answer box', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await page.locator('#sound').click();
  await expect(page.locator('#answer')).toBeFocused();
  await page.keyboard.type('abc');
  await expect(page.locator('#answer')).toHaveValue('abc');
});

test('a finished daily game is counted when the last answer lands, even if the page closes before the end screen', async ({ page }) => {
  test.setTimeout(60_000);
  const finishes = [];
  await page.unroute('**/api/event');
  await page.route('**/api/event', (r) => {
    if (r.request().postDataJSON().type === 'finish') finishes.push(r.request().postDataJSON());
    return r.fulfill({ status: 204 });
  });
  await page.goto('/');
  await page.locator('#begin').click();
  for (let i = 0; i < 7; i++) {
    await submit(page, pick(await currentPrompt(page), 'freshman'));
    if (i < 6) {
      await finishReveal(page);
      await page.locator('#next').click();
    }
  }
  await expect.poll(() => finishes.length).toBe(1);
  expect(finishes[0]).toMatchObject({ score: 70, rounds: 7, mode: 'daily' });
  await page.reload(); // straight to the end screen: not counted a second time
  await expect(page.locator('#summary')).toBeVisible();
  expect(finishes).toHaveLength(1);
});

test('admin: a reply address cannot smuggle extra fields into the mailto link', async ({ page, request }) => {
  const tag = uniq();
  const message = `Reply test ${tag}`;
  const res = await request.post('/api/reports?list=suggestions', { data: { kind: 'other', message, contact: 'a@b.co?bcc=evil%40x.co&body=hi' }, headers: { 'x-forwarded-for': fakeIp() } });
  expect(res.status()).toBe(200); // the address check lets it through: the link must still be safe
  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Suggestions' }).click();
  const href = await page.locator('#table-suggestions tbody tr').filter({ hasText: message }).locator('a').getAttribute('href');
  const url = new URL(href);
  expect([...url.searchParams.keys()]).toEqual(['subject']);
  expect(decodeURIComponent(url.pathname)).toBe('a@b.co?bcc=evil%40x.co&body=hi');
});

test('the local server turns away malformed requests without going down', async ({ request }) => {
  expect((await request.post('/api/scores', { data: 'null', headers: { 'Content-Type': 'application/json' } })).status()).toBe(400);
  expect((await request.post('/api/schedule', { data: 'null', headers: { 'Content-Type': 'application/json', 'x-admin-key': 'local' } })).status()).toBe(400);
  expect((await request.delete('/api/schedule?day=abc', { headers: { 'x-admin-key': 'local' } })).status()).toBe(400);
  expect((await request.delete('/api/learned', { headers: { 'x-admin-key': 'local' } })).status()).toBe(400);
  expect((await request.get('/%E0%A4%A')).status()).toBe(400);
  expect((await request.get('/')).status()).toBe(200); // still up
});

test('reload mid-prompt: the same prompt comes back with only the time that was left', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  const q = await page.locator('#prompt').textContent();
  await page.clock.runFor(10_000);
  await expect(page.locator('#clock')).toHaveText('15');
  await page.reload();
  await expect(page.locator('#begin')).toHaveText('Keep climbing');
  await page.clock.runFor(4_000); // still counting on the start screen: the question was already seen
  await page.locator('#begin').click();
  await expect(page.locator('#prompt')).toHaveText(q);
  await expect(page.locator('#round')).toHaveText('Prompt 1 of 7');
  await expect(page.locator('#clock')).toHaveText('11');
  await submit(page, pick(await currentPrompt(page), 'upper')); // answering clears it: a reload goes on to prompt 2
  await finishReveal(page);
  await page.reload();
  await page.locator('#begin').click();
  await expect(page.locator('#round')).toHaveText('Prompt 2 of 7');
  await expect(page.locator('#clock')).toHaveText('25');
});

test('reload after the clock ran out on a prompt: that prompt is a miss', async ({ page }) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await page.goto('about:blank'); // the tab is closed, and the clock keeps running
  await page.clock.runFor(30_000);
  await page.goto('/');
  await expect(page.locator('#cta-title')).toHaveText('Time ran out on prompt 1 while you were away.');
  await expect(page.locator('#begin')).toHaveText('Keep climbing');
  await expect(page.locator('#pips li.miss')).toHaveCount(1);
  await page.locator('#begin').click();
  await expect(page.locator('#round')).toHaveText('Prompt 2 of 7');
  await expect(page.locator('#clock')).toHaveText('25');
});

test('report form: a flood of reports is turned away politely', async ({ page, errors }) => {
  await page.route('**/api/reports', (r) => r.fulfill({ status: 429, json: { error: 'too many reports' } }));
  await page.goto('/');
  await page.locator('#begin').click();
  await submit(page, pick(await currentPrompt(page), 'freshman'));
  await finishReveal(page);
  await page.locator('#report-round').click();
  await page.locator('#report-answer').fill('Something');
  await page.locator('#report-send').click();
  await expect(page.locator('#report-status')).toHaveText('That’s a lot of reports for one hour. Try again later.');
  await expect(page.locator('#report-send')).toBeEnabled();
  errors.splice(0, errors.length, ...errors.filter((e) => !/status of 429/.test(e))); // the browser logs the refused request itself
});

test('admin: missed answers count different players; 2 or more go up for review; Dismiss hides one for good', async ({ page }) => {
  await page.unroute('**/api/learned');
  await page.goto('/');
  await page.locator('#begin').click();
  const p = await currentPrompt(page);
  const [shared, single] = [`zzshared${uniq()}`, `zzsingle${uniq()}`];
  const send = (pid, text, result) => page.request.post('/api/event', { data: { pid, type: 'answer', mode: 'daily', q: p.q, text, result, secs: 25 } });
  for (let i = 0; i < 3; i++) await send('reviewplayer1', shared, 'bounce'); // one player, three tries
  await send('reviewplayer2', shared, 'miss'); // a second player, out of time
  for (let i = 0; i < 4; i++) await send('reviewplayer3', single, 'bounce'); // four tries, one player

  await page.goto('/admin.html');
  await page.locator('#pw').fill('local');
  await page.locator('#unlock button').click();
  await page.getByRole('button', { name: 'Stats' }).click();
  const row = (where, text) => page.locator(`${where} tr`).filter({ has: page.locator(`input[value="${text}"]`) });
  await expect(row('#table-review', shared).locator('td').nth(2)).toHaveText('2'); // players, not tries
  await expect(row('#table-review', shared)).toContainText('Not on list, Out of time');
  await expect(row('#table-bounced', single).locator('td').nth(2)).toHaveText('1');
  await expect(row('#table-review', single)).toHaveCount(0);

  await row('#table-bounced', single).getByRole('button', { name: /^Dismiss / }).click();
  await expect(page.locator('#missed-status')).toContainText(`Dismissed "${single}"`);
  await expect(row('#table-bounced', single)).toHaveCount(0);
  await page.reload(); // still gone, and nothing was added to the game
  await page.getByRole('button', { name: 'Stats' }).click();
  await expect(row('#table-review', shared)).toHaveCount(1);
  await expect(row('#table-bounced', single)).toHaveCount(0);
  expect((await (await page.request.get('/api/learned')).json()).answers.some((x) => x.a === single || x.a === shared)).toBe(false);
});
