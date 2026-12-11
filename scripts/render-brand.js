// Renders the brand images the site and README use: `node scripts/render-brand.js`.
// - brand/icon.svg: the favicon, drawn from the SCOTTY sprite in sprites.js (no font needed, so it stays an SVG).
// - PNG/ICO icons (Google results, iOS home screen, Android/PWA) are rasterised from that same SVG.
// - og.png and logo.png use the wordmark, set in Press Start 2P, which an <img> of an SVG can't load, so they're
//   drawn in Chromium (Playwright, already a dev dependency). Everything is committed under brand/ (favicon.ico at the root).
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SCOTTY, outlined } from '../sprites.js';

const out = (name) => fileURLToPath(new URL(`../${name.includes('/') ? name : `brand/${name}`}`, import.meta.url));

const RED = '#c41230', DEEP = '#6b0a1b', EDGE = '#050508', PANEL = '#15151f', GOLD = '#fdb515', INK = '#f3ecdf', DOG = '#14141c';
const tartanStrip = `repeating-linear-gradient(90deg, ${RED} 0 8px, #1d3b2a 8px 14px, ${RED} 14px 18px, ${INK} 18px 20px, ${RED} 20px 24px)`;
const tartanBand = `repeating-linear-gradient(0deg, transparent 0 8px, rgba(0,0,0,0.5) 8px 14px, transparent 14px 18px), repeating-linear-gradient(90deg, ${RED} 0 8px, #1d3b2a 8px 14px, ${RED} 14px 18px, ${GOLD} 18px 20px, ${RED} 20px 24px)`;

// Scotty as SVG rects: the game's sprite, outlined in cream so the black dog reads on the dark tile.
// Same palette as the HUD dog (style.css .dog-*): black coat, white eye, red collar, gold tag.
const FILL = { k: DOG, T: DOG, o: '#fff', r: RED, y: GOLD, e: INK };
function scottyRects(x0, y0) {
  const rows = outlined(SCOTTY, 'e');
  const byFill = {};
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    (byFill[FILL[ch]] ??= []).push(`M${x0 + x} ${y0 + y}h1v1h-1z`);
  }));
  return Object.entries(byFill).map(([fill, d]) => `<path fill="${fill}" d="${d.join('')}"/>`).join('');
}
const DOG_W = SCOTTY[0].length + 2, DOG_H = SCOTTY.length + 2; // 20 x 13 once outlined

// The favicon: Scotty's solid black silhouette (no outline, so it holds up at 16px) on a gold tile, standing on a
// Carnegie Red strip. Rounded corners clip everything, the strip included.
const ICON_SIZE = 20, TILE = GOLD;
function dogRects(x0, y0) {
  const byFill = {};
  SCOTTY.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    (byFill[FILL[ch]] ??= []).push(`M${x0 + x} ${y0 + y}h1v1h-1z`);
  }));
  return Object.entries(byFill).map(([fill, d]) => `<path fill="${fill}" d="${d.join('')}"/>`).join('');
}
const iconSvg = (rounded = true) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ICON_SIZE} ${ICON_SIZE}" shape-rendering="crispEdges">
  <!-- Mellion favicon: Scotty (the SCOTTY sprite in sprites.js) on a gold tile, on a Carnegie Red strip. Made by scripts/render-brand.js. -->
  <clipPath id="tile"><rect width="${ICON_SIZE}" height="${ICON_SIZE}" rx="${rounded ? 3.5 : 0}"/></clipPath>
  <g clip-path="url(#tile)">
    <rect width="${ICON_SIZE}" height="${ICON_SIZE}" fill="${TILE}"/>
    <rect y="${ICON_SIZE - 3}" width="${ICON_SIZE}" height="3" fill="${RED}"/>
    ${dogRects(1, ICON_SIZE - 3 - SCOTTY.length)}
  </g>
</svg>
`;
writeFileSync(out('icon.svg'), iconSvg(true));
console.log('brand/icon.svg');

// The full lockup: ONE IN A / MELLION / tartan strip / tagline. `s` scales everything.
const lockup = (s, tagline = true) => `
  <div style="display:flex;flex-direction:column;align-items:center;gap:${18 * s}px">
    <span style="font-family:'Press Start 2P';font-size:${14 * s}px;color:${GOLD};letter-spacing:0.2em">ONE IN A</span>
    <span style="font-family:'Press Start 2P';font-size:${66 * s}px;line-height:1;color:${RED};text-shadow:0 ${6 * s}px 0 ${DEEP},0 ${12 * s}px 0 ${EDGE}">MELLION</span>
    <div style="width:${470 * s}px;height:${14 * s}px;margin-top:${10 * s}px;background:${tartanStrip}"></div>
    ${tagline ? `<span style="font-family:'VT323';font-size:${30 * s}px;color:${INK};margin-top:${4 * s}px">the daily CMU trivia climb</span>` : ''}
  </div>`;

// Scotty at `px` screen pixels per art pixel, for the share card.
const dogImg = (px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${DOG_W} ${DOG_H}" width="${DOG_W * px}" height="${DOG_H * px}" shape-rendering="crispEdges">${scottyRects(0, 0)}</svg>`;

const page = (w, h, body, bg = PANEL) => `<!doctype html><html><head>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap">
  <style>html,body{margin:0}body{width:${w}px;height:${h}px;background:${bg};display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}</style>
  </head><body>${body}</body></html>`;
// An icon at w x w: the favicon SVG filling the page (square corners: iOS and Android mask it themselves).
const iconPage = (w, rounded = false) => page(w, w, `<div style="width:${w}px;height:${w}px">${iconSvg(rounded).replace('<svg ', `<svg width="${w}" height="${w}" `)}</div>`, 'transparent');

const shots = [
  // Social share card (Open Graph / Twitter): the lockup, with Scotty trotting along the bottom band.
  { file: 'og.png', w: 1200, h: 630, font: true, html: page(1200, 630, `${lockup(1.6)}
      <div style="position:absolute;left:0;right:0;top:0;height:24px;background:${tartanBand}"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:24px;background:${tartanBand}"></div>
      <div style="position:absolute;right:70px;bottom:24px;line-height:0">${dogImg(8)}</div>`) },
  // README header.
  { file: 'logo.png', w: 960, h: 400, font: true, html: page(960, 400, lockup(1.3)) },
  // iOS home screen (iOS rounds the corners itself).
  { file: 'apple-touch-icon.png', w: 180, h: 180, html: iconPage(180) },
  // Android / installed web app (site.webmanifest), and Google's search-result favicon (a multiple of 48px).
  { file: 'icon-192.png', w: 192, h: 192, html: iconPage(192) },
  { file: 'icon-512.png', w: 512, h: 512, html: iconPage(512) },
  { file: 'favicon-48.png', w: 48, h: 48, html: iconPage(48, true), transparent: true },
];

const browser = await chromium.launch();
const tab = await browser.newPage({ deviceScaleFactor: 1 });
const png = {};
for (const { file, w, h, html, transparent, font } of shots) {
  await tab.setViewportSize({ width: w, height: h });
  await tab.setContent(html, { waitUntil: 'networkidle' });
  await tab.evaluate(() => document.fonts.ready);
  if (font && !(await tab.evaluate(() => document.fonts.check("16px 'Press Start 2P'")))) throw new Error('Press Start 2P did not load (offline?)');
  png[file] = await tab.screenshot({ path: out(file), omitBackground: Boolean(transparent) });
  console.log(`brand/${file} ${w}x${h}`);
}
// /favicon.ico for crawlers and old browsers that ask for it by name: 16, 32 and 48px PNGs in one ICO.
const ico = [];
for (const s of [16, 32, 48]) {
  await tab.setViewportSize({ width: s, height: s });
  await tab.setContent(iconPage(s, true), { waitUntil: 'load' });
  ico.push([s, await tab.screenshot({ omitBackground: true })]);
}
await browser.close();
const head = Buffer.alloc(6 + 16 * ico.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(ico.length, 4);
let offset = head.length;
ico.forEach(([s, data], i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(s, at); head.writeUInt8(s, at + 1); head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(data.length, at + 8); head.writeUInt32LE(offset, at + 12);
  offset += data.length;
});
writeFileSync(out('./favicon.ico'), Buffer.concat([head, ...ico.map(([, d]) => d)]));
console.log('favicon.ico 16/32/48');
