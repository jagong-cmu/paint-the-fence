// Renders the Arcade wordmark into the PNGs the site and README use: `node scripts/render-brand.js`.
// The wordmark is set in Press Start 2P, which an <img> of an SVG can't load, so the raster versions
// are drawn here in Chromium (Playwright, already a dev dependency) and committed under brand/.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const out = (name) => fileURLToPath(new URL(`../brand/${name}`, import.meta.url));

const RED = '#c41230', DEEP = '#6b0a1b', EDGE = '#050508', PANEL = '#15151f', GOLD = '#fdb515', INK = '#f3ecdf';
const tartanStrip = `repeating-linear-gradient(90deg, ${RED} 0 8px, #1d3b2a 8px 14px, ${RED} 14px 18px, ${INK} 18px 20px, ${RED} 20px 24px)`;
const tartanBand = `repeating-linear-gradient(0deg, transparent 0 8px, rgba(0,0,0,0.5) 8px 14px, transparent 14px 18px), repeating-linear-gradient(90deg, ${RED} 0 8px, #1d3b2a 8px 14px, ${RED} 14px 18px, ${GOLD} 18px 20px, ${RED} 20px 24px)`;

// The full lockup: ONE IN A / MELLION / tartan strip / tagline. `s` scales everything.
const lockup = (s, tagline = true) => `
  <div style="display:flex;flex-direction:column;align-items:center;gap:${18 * s}px">
    <span style="font-family:'Press Start 2P';font-size:${14 * s}px;color:${GOLD};letter-spacing:0.2em">ONE IN A</span>
    <span style="font-family:'Press Start 2P';font-size:${66 * s}px;line-height:1;color:${RED};text-shadow:0 ${6 * s}px 0 ${DEEP},0 ${12 * s}px 0 ${EDGE}">MELLION</span>
    <div style="width:${470 * s}px;height:${14 * s}px;margin-top:${10 * s}px;background:${tartanStrip}"></div>
    ${tagline ? `<span style="font-family:'VT323';font-size:${30 * s}px;color:${INK};margin-top:${4 * s}px">the daily CMU trivia climb</span>` : ''}
  </div>`;

const page = (w, h, body) => `<!doctype html><html><head>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap">
  <style>html,body{margin:0}body{width:${w}px;height:${h}px;background:${PANEL};display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}</style>
  </head><body>${body}</body></html>`;

const shots = [
  // Social share card (Open Graph / Twitter).
  { file: 'og.png', w: 1200, h: 630, html: page(1200, 630, `${lockup(1.6)}
      <div style="position:absolute;left:0;right:0;top:0;height:24px;background:${tartanBand}"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:24px;background:${tartanBand}"></div>`) },
  // README header.
  { file: 'logo.png', w: 960, h: 400, html: page(960, 400, lockup(1.3)) },
  // iOS home screen (iOS rounds the corners itself).
  { file: 'apple-touch-icon.png', w: 180, h: 180, html: page(180, 180, `
      <span style="font-family:'Press Start 2P';font-size:76px;color:${RED};text-shadow:0 7px 0 ${DEEP},0 14px 0 ${EDGE};margin-top:-26px">M</span>
      <div style="position:absolute;left:0;right:0;bottom:0;height:20px;background:${RED}"></div>`) },
];

const browser = await chromium.launch();
const tab = await browser.newPage({ deviceScaleFactor: 1 });
for (const { file, w, h, html } of shots) {
  await tab.setViewportSize({ width: w, height: h });
  await tab.setContent(html, { waitUntil: 'networkidle' });
  await tab.evaluate(() => document.fonts.ready);
  if (!(await tab.evaluate(() => document.fonts.check("16px 'Press Start 2P'")))) throw new Error('Press Start 2P did not load (offline?)');
  await tab.screenshot({ path: out(file) });
  console.log(`brand/${file} ${w}x${h}`);
}
await browser.close();
