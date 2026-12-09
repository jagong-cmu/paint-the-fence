// Shareable images, drawn on a canvas in the game's pixel style.
//   roundCard: one round's question, answer and rarity, painted on the Fence (square, 1080x1080).
//   dayCard:   the day's stats with no answers, so it never spoils the climb for anyone (1080x1350).
// shareImage hands the PNG to the phone's share sheet, or downloads it where that is not available.
import { TIERS, MISS } from './logic.js';

const PIXEL = '"Press Start 2P", ui-monospace, monospace';
const BODY = '"VT323", ui-monospace, monospace';
const css = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const colors = () => ({
  panel: css('--panel', '#15151f'), edge: css('--edge', '#050508'), ink: css('--ink', '#f3ecdf'),
  gold: css('--gold', '#fdb515'), red: css('--red', '#c41230'), muted: '#9a9aa8',
  bare: css('--fence-base', '#e6dccb'),
  tier: (t) => (t ? css(`--${t}`, '#888') : css('--fence-base', '#e6dccb')),
});

async function fontsReady() {
  try {
    await Promise.race([
      Promise.all([document.fonts.load(`32px ${PIXEL}`), document.fonts.load(`32px ${BODY}`)]),
      new Promise((r) => setTimeout(r, 1500)), // offline or blocked fonts: draw with the fallbacks
    ]);
  } catch { /* fallbacks are fine */ }
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

// The tartan frame and the dark panel inside it.
function frame(g, w, h, C) {
  const B = 28;
  g.fillStyle = C.red;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d3b2a';
  for (let x = 0; x < Math.max(w, h); x += 48) { g.fillRect(x + 8, 0, 6, h); g.fillRect(0, x + 8, w, 6); }
  g.fillStyle = C.ink;
  for (let x = 0; x < Math.max(w, h); x += 48) { g.fillRect(x + 18, 0, 2, h); g.fillRect(0, x + 18, w, 2); }
  g.fillStyle = C.edge;
  g.fillRect(B - 6, B - 6, w - 2 * B + 12, h - 2 * B + 12);
  g.fillStyle = C.panel;
  g.fillRect(B, B, w - 2 * B, h - 2 * B);
}

function setFont(g, size, family) { g.font = `${size}px ${family}`; }

// Largest size (down to min) at which the text fits on one line.
function fit(g, text, maxW, size, family, min = 18) {
  for (; size > min; size -= 2) { setFont(g, size, family); if (g.measureText(text).width <= maxW) break; }
  return size;
}

function wrap(g, text, maxW) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxW) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// Text with the game's hard pixel drop shadow.
function say(g, text, x, y, color, shadow = 'rgba(0,0,0,0.55)', d = 4) {
  g.fillStyle = shadow;
  g.fillText(text, x + d, y + d);
  g.fillStyle = color;
  g.fillText(text, x, y);
}

function header(g, w, C, line) {
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  setFont(g, 22, PIXEL);
  say(g, 'ONE IN A', w / 2, 112, C.gold, C.edge, 3);
  setFont(g, 64, PIXEL);
  say(g, 'MELLION', w / 2, 196, C.red, C.edge, 5);
  setFont(g, 40, BODY);
  say(g, line, w / 2, 252, C.muted, C.edge, 2);
}

function footer(g, w, h, C, url) {
  g.textAlign = 'center';
  setFont(g, 20, PIXEL);
  say(g, url, w / 2, h - 66, C.gold, C.edge, 3);
}

// The Fence: two rails and three posts, like the in-game sprite, in the round's coat.
function fence(g, x, y, w, h, coat, C) {
  const post = w * 0.085;
  const railTop = y + h * 0.16;
  const railH = h * 0.62;
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.fillRect(x + 10, y + h + 4, w - 20, 10);
  g.fillStyle = C.edge;
  g.fillRect(x - 6, railTop - 6, w + 12, railH + 12);
  for (const px of [x + w * 0.04, x + w / 2 - post / 2, x + w * 0.96 - post]) g.fillRect(px - 6, y - 6, post + 12, h + 12);
  g.fillStyle = coat;
  g.fillRect(x, railTop, w, railH);
  for (const px of [x + w * 0.04, x + w / 2 - post / 2, x + w * 0.96 - post]) g.fillRect(px, y, post, h);
  g.fillStyle = 'rgba(0,0,0,0.15)'; // the groove between the boards
  g.fillRect(x, railTop + railH / 2, w, 4);
  g.fillStyle = 'rgba(255,255,255,0.3)'; // paint lumps
  g.fillRect(x + w * 0.16, railTop + 14, w * 0.09, 6);
  g.fillRect(x + w * 0.58, railTop + railH - 22, w * 0.12, 6);
}

export async function roundCard({ q, answer, tier, points, label, round, url }) {
  await fontsReady();
  const W = 1080;
  const [c, g] = canvas(W, W);
  const C = colors();
  frame(g, W, W, C);
  header(g, W, C, label === '∞' ? `Unlimited · prompt ${round}` : `Daily climb ${label} · prompt ${round} of 7`);

  // The question, up to three lines.
  setFont(g, 54, BODY);
  let lines = wrap(g, q, W - 180);
  let qSize = 54;
  if (lines.length > 3) { qSize = 44; setFont(g, qSize, BODY); lines = wrap(g, q, W - 180).slice(0, 3); }
  lines.forEach((l, i) => say(g, l, W / 2, 340 + i * (qSize + 6), C.gold, C.edge, 3));

  // The Fence, painted with the result.
  const fy = 340 + lines.length * (qSize + 6) + 40;
  const fh = Math.min(430, W - 150 - fy);
  fence(g, 90, fy, W - 180, fh, C.tier(tier), C);
  const name = tier ? TIERS[tier].name : MISS.name;
  const text = tier ? '#fff' : C.panel;
  const shadow = tier ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.5)';
  const mid = fy + fh * 0.47;
  setFont(g, fit(g, name.toUpperCase(), W - 300, 40, PIXEL), PIXEL);
  say(g, name.toUpperCase(), W / 2, mid - fh * 0.16, text, shadow, 4);
  const said = answer ? `“${answer}”` : '(no answer)';
  setFont(g, fit(g, said, W - 300, 96, BODY, 36), BODY);
  say(g, said, W / 2, mid + fh * 0.07, text, shadow, 4);
  setFont(g, 44, PIXEL);
  say(g, `+${points} FT`, W / 2, mid + fh * 0.27, text, shadow, 4);

  footer(g, W, W, C, url);
  return c;
}

// The height you climbed (every point is a foot) and one bar per answer. top: the sculpture's height in feet.
// heights: how far one answer of each tier climbs (0..1), from game.js.
export async function dayCard({ results, label, score, top: topFt, heights, url }) {
  await fontsReady();
  const W = 1080;
  const H = 1350;
  const [c, g] = canvas(W, H);
  const C = colors();
  frame(g, W, H, C);
  header(g, W, C, label === '∞' ? `Unlimited run · ${results.length} prompts` : `Daily climb ${label}`);

  // "420 FT", then what it means.
  setFont(g, 120, PIXEL);
  const s = String(score);
  const sw = g.measureText(s).width;
  setFont(g, 52, PIXEL);
  const fw = g.measureText('FT').width;
  g.textAlign = 'left';
  setFont(g, 120, PIXEL);
  say(g, s, (W - sw - fw - 24) / 2, 440, C.gold, C.edge, 6);
  setFont(g, 52, PIXEL);
  say(g, 'FT', (W + sw - fw + 24) / 2, 440, C.ink, C.edge, 3);
  g.textAlign = 'center';
  const sub = label === '∞' ? 'climbed up Walking to the Sky' : `climbed up Walking to the Sky (the top is ${topFt} ft)`;
  setFont(g, fit(g, sub, W - 160, 50, BODY), BODY);
  say(g, sub, W / 2, 540, C.ink, C.edge, 3);

  // The climb: one bar per round, as high as that answer took you.
  const top = 660;
  const base = H - 210;
  const left = 110;
  const width = W - 2 * left;
  const n = Math.max(results.length, 1);
  const gap = n > 14 ? 4 : 18;
  const bw2 = Math.max(6, (width - gap * (n - 1)) / n);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fillRect(left - 20, top - 10, width + 40, base - top + 10);
  g.fillStyle = C.edge;
  g.fillRect(left - 20, base, width + 40, 8);
  results.forEach((r, i) => {
    const x = left + i * (bw2 + gap);
    const h = r.tier ? (base - top - 70) * heights[r.tier] : 10;
    g.fillStyle = C.edge;
    g.fillRect(x - 4, base - h - 4, bw2 + 8, h + 4);
    g.fillStyle = r.tier ? C.tier(r.tier) : '#3a3a48';
    g.fillRect(x, base - h, bw2, h);
    if (n <= 14) {
      g.textAlign = 'center';
      setFont(g, 22, PIXEL);
      say(g, `+${r.points}`, x + bw2 / 2, base - h - 22, r.tier ? C.ink : C.muted, C.edge, 2);
      setFont(g, 34, BODY);
      say(g, `${i + 1}`, x + bw2 / 2, base + 46, C.muted, C.edge, 2);
    }
  });

  footer(g, W, H, C, url);
  return c;
}

// Phones and tablets get the share sheet; a computer downloads the PNG (desktop browsers can share files too, but
// people there expect a download).
export const canShareSheet = () => matchMedia('(hover: none) and (pointer: coarse)').matches && 'share' in navigator;

// Returns a short status for the button: 'shared', 'saved' or '' (the player closed the share sheet).
export async function shareImage(c, filename, text) {
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const file = new File([blob], filename, { type: 'image/png' });
  if (canShareSheet() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return '';
      // fall through to a download
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'saved';
}
