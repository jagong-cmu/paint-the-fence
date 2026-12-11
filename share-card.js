// Shareable images, drawn on a canvas in the game's pixel style.
//   roundCard: one round's question, answer and rarity, painted on the Fence (square, 1080x1080).
//   dayCard:   the day's stats with no answers, so it never spoils the climb for anyone (1080x1350): a dusk
//              scene of your climb up Walking to the Sky, Scotty's verdict, your rarities and the Fence.
// shareImage hands the PNG to the phone's share sheet, or downloads it where that is not available.
import { TIERS, TIER_ORDER, MISS } from './logic.js';
import { STUDENT, SCOTTY, outlined } from './sprites.js';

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

// --- The day card: a pixel postcard of your climb ---

// Draws a sprite (one string per row, '.' transparent) with s-pixel squares; pal maps each letter to a colour.
function pixels(g, rows, x, y, s, pal) {
  rows.forEach((row, j) => {
    for (const m of row.matchAll(/([^.])\1*/g)) {
      if (!pal[m[1]]) continue;
      g.fillStyle = pal[m[1]];
      g.fillRect(x + m.index * s, y + j * s, m[0].length * s, s);
    }
  });
}

const STUDENT_PAL = (C) => ({
  o: C.edge, H: '#3a2a1e', s: '#e9c9a8', E: C.edge, r: C.red, R: '#8f0d23', w: C.ink,
  b: C.gold, B: '#c98a0a', p: C.edge, j: '#3b5b9a', J: '#2c4475', k: C.ink,
});
const SCOTTY_PAL = (C) => ({ W: C.ink, k: '#14141c', T: '#14141c', o: '#fff', r: C.red, y: C.gold });

// The same sky every time for the same day, so two players' cards match.
function seeded(text) {
  let a = [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A four-point pixel sparkle, for the One in a Mellions.
function sparkle(g, x, y, s, color) {
  g.fillStyle = color;
  g.fillRect(x - s / 2, y - 2.5 * s, s, 5 * s);
  g.fillRect(x - 2.5 * s, y - s / 2, 5 * s, s);
  g.fillStyle = '#fff';
  g.fillRect(x - s / 2, y - s / 2, s, s);
}

// What Scotty says about your best answer of the day.
const BARK = { scotty: 'WOOF!!', tenured: 'WOW!', grad: 'OOH!', upper: 'NICE!', tryhard: 'OK.', freshman: 'HM.' };

// The scene: dusk over campus, the Cathedral of Learning on the skyline, and Walking to the Sky painted in the
// colours of the day's answers, with you standing as high as they took you. Scotty sits on the Cut and barks.
function scene(g, box, { results, score, total, best, label }, C) {
  const { x: X, y: Y, w: SW, h: SH } = box;
  const P = 6; // one art pixel
  const rand = seeded(`mellion ${label}`);
  g.save();
  g.beginPath();
  g.rect(X, Y, SW, SH);
  g.clip();

  // Dusk, in hard bands.
  const ground = Y + SH - 130;
  const bands = ['#0d0e2a', '#14143a', '#1d1a4a', '#2a2160', '#3d2a72', '#55327c', '#74397f', '#97437c', '#bd5373', '#e07264'];
  bands.forEach((c, i) => {
    g.fillStyle = c;
    const y0 = Y + Math.floor(((ground - Y) * i) / bands.length);
    g.fillRect(X, y0, SW, Math.ceil((ground - Y) / bands.length) + 1);
  });
  for (let i = 0; i < 90; i++) { // stars, thinning toward the horizon
    const sx = X + Math.floor(rand() * SW / P) * P;
    const sy = Y + Math.floor(((ground - Y) * 0.6 * rand() ** 1.5) / P) * P;
    g.fillStyle = rand() > 0.8 ? C.gold : 'rgba(255,255,255,0.8)';
    g.fillRect(sx, sy, rand() > 0.85 ? P : P / 2, rand() > 0.85 ? P : P / 2);
  }
  // A pixel moon over the skyline, clear of the pole and the score.
  const mx = X + 96;
  const my = Y + 96;
  g.fillStyle = 'rgba(255,224,138,0.18)';
  g.fillRect(mx - 66, my - 54, 132, 108);
  g.fillRect(mx - 54, my - 66, 108, 132);
  g.fillStyle = '#ffe08a';
  g.fillRect(mx - 48, my - 36, 96, 72);
  g.fillRect(mx - 36, my - 48, 72, 96);
  g.fillStyle = '#f1c96a';
  g.fillRect(mx - 18, my - 18, 12, 12);
  g.fillRect(mx + 12, my + 6, 18, 12);

  // Hills, then the Cathedral of Learning and a row of campus buildings with their lights on.
  g.fillStyle = '#2a1f4f';
  for (let x = X; x < X + SW; x += P) {
    const t = ground - 60 - Math.round((14 * Math.sin((x - X) / 90) + 8 * Math.sin((x - X) / 33 + 2)) / P) * P;
    g.fillRect(x, t, P, ground - t);
  }
  const cx = X + 150;
  let cy = ground - 24;
  g.fillStyle = '#1c1538';
  for (const [w, h] of [[120, 60], [90, 150], [78, 108], [60, 66], [42, 36], [24, 24], [6, 30]]) {
    cy -= h;
    g.fillRect(cx - w / 2, cy, w, h);
  }
  g.fillStyle = 'rgba(253,181,21,0.75)';
  for (let wy = ground - 210; wy < ground - 40; wy += 24) for (const dx of [-30, -12, 6, 24]) if (rand() > 0.35) g.fillRect(cx + dx, wy, 6, 12);
  for (let x = X - 10, k = 0; x < X + SW; k++) {
    const bw = 66 + Math.floor(rand() * 8) * 12;
    const bh = 36 + Math.floor(rand() * 7) * 12;
    if (Math.abs(x + bw / 2 - cx) > 90) {
      g.fillStyle = k % 2 ? '#241b45' : '#2c2152';
      g.fillRect(x, ground - bh, bw, bh);
      g.fillStyle = '#161029';
      g.fillRect(x - 6, ground - bh, bw + 12, 6);
      g.fillStyle = 'rgba(253,181,21,0.8)';
      for (let wy = ground - bh + 18; wy < ground - 12; wy += 24) for (let wx = x + 12; wx < x + bw - 12; wx += 24) if (rand() > 0.55) g.fillRect(wx, wy, 6, 6);
    }
    x += bw + 6;
  }

  // The Cut.
  g.fillStyle = '#2f7d3f';
  g.fillRect(X, ground, SW, Y + SH - ground);
  g.fillStyle = '#4fa25a';
  g.fillRect(X, ground, SW, P);
  g.fillStyle = '#c9b98f';
  g.fillRect(X, ground + 70, SW, P * 2);
  g.fillStyle = '#3f9350';
  for (let i = 0; i < 70; i++) g.fillRect(X + Math.floor(rand() * SW / P) * P, ground + P + Math.floor(rand() * 110 / P) * P, P, P);

  // Walking to the Sky, leaning into the dusk. Each answer paints its stretch of the pole in its rarity.
  const base = { x: X + 250, y: ground + 46 };
  const tip = { x: X + 380, y: Y + 150 }; // low enough that you still fit on top after a perfect day
  const along = (t) => ({ x: base.x + (tip.x - base.x) * t, y: base.y + (tip.y - base.y) * t });
  const ends = [];
  let sum = 0;
  for (const r of results) { sum += r.points; ends.push({ to: sum / total, tier: r.tier }); }
  const colorAt = (t) => {
    if (t > score / total) return '#8c93a3';
    const seg = ends.find((e) => t <= e.to + 1e-9);
    return seg?.tier ? C.tier(seg.tier) : '#8c93a3';
  };
  const half = 12;
  for (let y = tip.y; y < base.y; y += P) {
    const t = (base.y - y) / (base.y - tip.y);
    const x = Math.round(along(t).x / P) * P;
    g.fillStyle = C.edge;
    g.fillRect(x - half - 6, y - 3, 2 * half + 12, P + 6);
  }
  for (let y = tip.y; y < base.y; y += P) {
    const t = (base.y - y) / (base.y - tip.y);
    const x = Math.round(along(t).x / P) * P;
    g.fillStyle = colorAt(t);
    g.fillRect(x - half, y, 2 * half, P);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fillRect(x - half + 6, y, 6, P);
  }
  g.fillStyle = C.edge; // the concrete footing
  g.fillRect(base.x - 60, base.y - 6, 120, 30);
  g.fillStyle = '#b9b2a4';
  g.fillRect(base.x - 54, base.y, 108, 18);
  g.fillStyle = '#d8d1c3';
  g.fillRect(base.x - 54, base.y, 108, 6);

  // A gold sign every 100 ft, and a flag on top.
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  setFont(g, 16, PIXEL);
  for (let ft = 100; ft <= total; ft += 100) {
    const m = along(ft / total);
    const x = Math.round(m.x / P) * P + half + 12;
    const y = Math.round(m.y);
    const tw = g.measureText(String(ft)).width;
    g.fillStyle = C.edge;
    g.fillRect(x - 3, y - 15, tw + 18, 30);
    g.fillStyle = C.gold;
    g.fillRect(x, y - 12, tw + 12, 24);
    g.fillStyle = C.edge;
    g.fillText(String(ft), x + 6, y + 1);
  }
  const top = along(1);
  g.fillStyle = C.edge;
  g.fillRect(top.x - 3, top.y - 54, 6, 54);
  g.fillStyle = C.red;
  g.fillRect(top.x + 3, top.y - 54, 42, 24);
  g.fillStyle = C.gold;
  g.fillRect(top.x + 3, top.y - 42, 42, 6);

  // Where the day's answers met: a notch on the pole, and a sparkle for each One in a Mellion.
  if (results.length <= 14) {
    sum = 0;
    for (const r of results) {
      sum += r.points;
      if (!r.points) continue;
      const m = along(sum / total);
      const x = Math.round(m.x / P) * P;
      g.fillStyle = C.edge;
      g.fillRect(x - half - 6, Math.round(m.y) - 2, 2 * half + 12, 4);
      if (r.tier === 'scotty') sparkle(g, x - half - 30, Math.round(m.y) + 20, 6, C.gold);
    }
  }

  // You, as high as you got.
  const me = outlined(STUDENT.stand);
  const s = 5;
  const at = along(Math.min(1, score / total));
  pixels(g, me, Math.round(at.x - 7 * s), Math.round(at.y) - me.length * s + 4, s, STUDENT_PAL(C));
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  setFont(g, 16, PIXEL);
  say(g, 'YOU', Math.round(at.x - s), Math.round(at.y) - me.length * s - 8, C.red, C.ink, 2);

  // Scotty on the lawn, hopping if the day had a Mellion, with something to say.
  const dog = outlined(SCOTTY, 'W');
  const ds = 8;
  const hop = best === 'scotty' ? 24 : 0;
  const dx = X + SW - dog[0].length * ds - 30;
  const dy = Y + SH - dog.length * ds - 14 - hop;
  if (hop) {
    g.fillStyle = 'rgba(0,0,0,0.3)';
    g.fillRect(dx + 40, Y + SH - 18, dog[0].length * ds - 70, 8);
  }
  pixels(g, dog, dx, dy, ds, SCOTTY_PAL(C)); // facing the pole
  const bark = best ? BARK[best] : '...';
  setFont(g, 26, PIXEL);
  const bw = g.measureText(bark).width + 36;
  const bx = dx - bw + 20;
  const by = dy - 64;
  g.fillStyle = C.edge;
  g.fillRect(bx - 6, by - 6, bw + 12, 60);
  g.fillRect(bx + bw - 36, by + 48, 24, 18);
  g.fillStyle = C.ink;
  g.fillRect(bx, by, bw, 48);
  g.fillRect(bx + bw - 30, by + 48, 12, 12);
  g.textAlign = 'center';
  g.fillStyle = best === 'scotty' ? C.red : C.panel;
  g.fillText(bark, bx + bw / 2, by + 38);

  g.restore();
  g.strokeStyle = C.edge;
  g.lineWidth = 8;
  g.strokeRect(X - 4, Y - 4, SW + 8, SH + 8);
  return along;
}

// The score and a tally of the rarities you found, on the sky beside the pole.
function tally(g, x, y, w, { results, score, topFt, label }, C) {
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  const s = String(score);
  let size = 104;
  setFont(g, size, PIXEL);
  while (size > 56 && g.measureText(s).width > w - 120) setFont(g, (size -= 8), PIXEL);
  const sw = g.measureText(s).width;
  say(g, s, x, y, C.gold, C.edge, 6);
  setFont(g, 44, PIXEL);
  say(g, 'FT', x + sw + 18, y, C.ink, C.edge, 3);
  setFont(g, 38, BODY);
  say(g, label === '∞' ? `${results.length} prompts, no ceiling` : `of ${topFt} up Walking to the Sky`, x, y + 52, C.ink, C.edge, 2);

  const counts = [...TIER_ORDER].reverse().map((t) => [t, results.filter((r) => r.tier === t).length]);
  counts.push([null, results.filter((r) => !r.tier).length]);
  let row = y + 112;
  for (const [t, n] of counts) {
    if (!n) continue;
    g.fillStyle = C.edge;
    g.fillRect(x - 4, row - 34, 42, 42);
    g.fillStyle = t ? C.tier(t) : '#3a3a48';
    g.fillRect(x, row - 30, 34, 34);
    if (t === 'scotty') sparkle(g, x + 34, row - 30, 4, C.gold);
    const name = `${n}× ${t ? TIERS[t].name : MISS.name}`;
    setFont(g, fit(g, name, w - 56, 40, BODY, 28), BODY);
    say(g, name, x + 54, row, t ? C.ink : C.muted, C.edge, 2);
    row += 50;
  }
}

// The Fence, one board per prompt, each painted in that answer's coat: the rarities in order, never the answers.
function boards(g, x, y, w, h, results, C) {
  const n = Math.max(results.length, 1);
  const gap = n > 14 ? 4 : 14;
  const bw = (w - gap * (n - 1)) / n;
  const peak = Math.min(30, bw / 3);
  g.fillStyle = C.edge; // the rails behind the boards
  g.fillRect(x - 10, y + h * 0.28, w + 20, 30);
  g.fillRect(x - 10, y + h * 0.68, w + 20, 30);
  g.fillStyle = '#5a4632';
  g.fillRect(x - 6, y + h * 0.28 + 6, w + 12, 18);
  g.fillRect(x - 6, y + h * 0.68 + 6, w + 12, 18);
  results.forEach((r, i) => {
    const bx = Math.round(x + i * (bw + gap));
    const coat = r.tier ? C.tier(r.tier) : C.bare;
    const step = (dx, inset) => { // a pointed top, in pixel steps
      for (let k = 0; k < 3; k++) g.fillRect(bx + inset + (k * bw) / 6, y + peak - (k + 1) * (peak / 3) + inset, bw - 2 * inset - (k * bw) / 3, peak / 3 + 1);
    };
    g.fillStyle = C.edge;
    g.fillRect(bx - 5, y + peak - 5, bw + 10, h - peak + 10);
    step(0, -5);
    g.fillStyle = coat;
    g.fillRect(bx, y + peak, bw, h - peak);
    step(0, 0);
    g.fillStyle = 'rgba(0,0,0,0.12)'; // wood grain
    g.fillRect(bx + bw * 0.3, y + peak + 10, 4, h - peak - 30);
    g.fillRect(bx + bw * 0.7, y + peak + 30, 4, h - peak - 50);
    if (r.tier) { // a drip of paint off the bottom
      g.fillStyle = coat;
      g.fillRect(bx + bw * 0.55, y + h, 10, 14 + (i % 3) * 8);
    }
    if (n <= 14) {
      g.textAlign = 'center';
      const text = r.tier ? '#fff' : C.panel;
      const shadow = r.tier ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)';
      setFont(g, fit(g, `+${r.points}`, bw - 16, 24, PIXEL, 12), PIXEL);
      say(g, `+${r.points}`, bx + bw / 2, y + peak + 50, text, shadow, 2);
      const short = (r.tier ? TIERS[r.tier].short : MISS.name).toUpperCase();
      setFont(g, fit(g, short, bw - 14, 34, BODY, 20), BODY);
      say(g, short, bx + bw / 2, y + h - 30, text, shadow, 2);
      if (r.tier === 'scotty') { sparkle(g, bx + 10, y + 10, 5, C.gold); sparkle(g, bx + bw - 6, y + peak + 18, 4, '#fff'); }
    }
  });
}

// The day's stats with no answers: the climb up Walking to the Sky, Scotty's verdict, the rarities you found and
// the Fence painted one board per prompt. top: the sculpture's height in feet.
export async function dayCard({ results, label, score, top: topFt, url }) {
  await fontsReady();
  const W = 1080;
  const H = 1350;
  const [c, g] = canvas(W, H);
  const C = colors();
  frame(g, W, H, C);
  header(g, W, C, label === '∞' ? `Unlimited run · ${results.length} prompts` : `Daily climb ${label}`);

  const best = [...TIER_ORDER].reverse().find((t) => results.some((r) => r.tier === t));
  const total = Math.max(topFt, Math.ceil(score / 100) * 100);
  const box = { x: 64, y: 282, w: W - 128, h: 742 };
  scene(g, box, { results, score, total, best, label }, C);
  tally(g, box.x + 470, box.y + 130, box.w - 490, { results, score, topFt, label }, C);
  boards(g, 96, 1054, W - 192, 176, results, C);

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
