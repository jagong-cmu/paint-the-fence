// Painting the Fence: buckets of paint are thrown at it in irregular splashes until it is covered.
// Everything is whole pixels on the Fence's 160x66 grid. Each layer is a bitmap drawn by ONE <path>,
// so a run adds a handful of DOM nodes however messy the paint gets.

const W = 160;
const H = 66;
const NS = 'http://www.w3.org/2000/svg';
// The Fence's silhouette: the same rects as #fence-shape in index.html.
const SHAPE = [[5, 11, 150, 38], [6, 10, 148, 40], [11, 1, 13, 61], [12, 0, 11, 62], [73, 1, 13, 61], [74, 0, 11, 62], [136, 1, 13, 61], [137, 0, 11, 62]];
const IN = new Uint8Array(W * H);
for (const [x, y, w, h] of SHAPE) for (let j = y; j < y + h; j++) IN.fill(1, j * W + x, j * W + x + w);
const AREA = IN.reduce((n, v) => n + v, 0);
const inPost = (x) => (x >= 11 && x < 24) || (x >= 73 && x < 86) || (x >= 136 && x < 149);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MAX_SPARKS = 48;

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Layer {
  constructor(path) {
    this.g = new Uint8Array(W * H);
    this.path = path;
    this.dirty = false;
  }
  rect(x, y, w, h, v = 1) {
    const [x1, y1, x2, y2] = [Math.max(0, x), Math.max(0, y), Math.min(W, x + w), Math.min(H, y + h)];
    if (x2 <= x1 || y2 <= y1) return;
    for (let j = y1; j < y2; j++) this.g.fill(v, j * W + x1, j * W + x2);
    this.dirty = true;
  }
  cells(arr, v = 1) {
    for (const i of arr) this.g[i] = v;
    if (arr.length) this.dirty = true;
  }
  clear() {
    this.g.fill(0);
    this.dirty = true;
  }
  // Rows with the same runs are merged into one tall rect each, which keeps the path short.
  flush() {
    if (!this.dirty) return;
    this.dirty = false;
    const g = this.g;
    let d = '';
    let prev = null;
    let prevKey = '';
    let y0 = 0;
    for (let y = 0; y <= H; y++) {
      let runs = null;
      let key = '';
      if (y < H) {
        runs = [];
        const o = y * W;
        for (let x = 0; x < W; x++) {
          if (!g[o + x]) continue;
          const s = x;
          while (x < W && g[o + x]) x++;
          runs.push(s, x - s);
        }
        key = runs.join();
      }
      if (key !== prevKey || y === H) {
        if (prev) for (let i = 0; i < prev.length; i += 2) d += `M${prev[i]} ${y0}h${prev[i + 1]}v${y - y0}h${-prev[i + 1]}z`;
        [prev, prevKey, y0] = [runs, key, y];
      }
    }
    this.path.setAttribute('d', d);
  }
}

const bare = (g) => {
  let n = 0;
  for (let i = 0; i < g.length; i++) if (IN[i] && !g[i]) n++;
  return n;
};

// --- The schedules. Each only books events with c.at(ms, fn); one rAF loop fires them. ---

// Thrown blobs with lobes, spikes, loose drops and runs, aimed loosely at whatever is still bare.
// Returns the time by which the whole Fence is covered.
function splashes(c, T) {
  const plan = new Uint8Array(W * H); // what will be covered once everything booked so far has landed
  const flash = c.layer(c.inside, '#fff', 0.45);
  const RINGS = [0.45, 0.72, 0.9, 1]; // a blob spreads outward in four steps

  function blob(cx, cy, R, small) {
    const ctrl = Array.from({ length: 12 }, () => c.rf(0.7, 1.12));
    const st = [[], [], [], []];
    const put = (s, x, y, w, h) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && i < W && j >= 0 && j < H) st[s].push(j * W + i);
    };
    const [ex, ey] = [Math.ceil(R * 1.4), Math.ceil(R * 1.15)];
    for (let y = Math.max(0, cy - ey); y <= Math.min(H - 1, cy + ey); y++) {
      for (let x = Math.max(0, cx - ex); x <= Math.min(W - 1, cx + ex); x++) {
        const [dx, dy] = [(x - cx) / 1.2, y - cy];
        const a = ((Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1) * 12;
        const [i0, fr] = [Math.floor(a) % 12, a - Math.floor(a)];
        const f = Math.hypot(dx, dy) / (R * (ctrl[i0] * (1 - fr) + ctrl[(i0 + 1) % 12] * fr));
        if (f <= 1) st[RINGS.findIndex((r) => f <= r)].push(y * W + x);
      }
    }
    for (let n = small ? c.ri(2, 4) : c.ri(4, 7); n > 0; n--) { // rays thrown out of the impact, each ending in a loose drop
      const [ang, len] = [c.rf(0, Math.PI * 2), R * c.rf(1.25, 1.9)];
      const [ca, sa] = [Math.cos(ang) * 1.2, Math.sin(ang)];
      for (let s = R * 0.75; s < len; s += 0.8) {
        const thick = s < R * 1.15 ? 2 : 1;
        put(s < (R * 0.75 + len) / 2 ? 2 : 3, Math.round(cx + ca * s), Math.round(cy + sa * s), thick, thick);
      }
      const drop = small ? 2 : c.ri(2, 3);
      put(3, Math.round(cx + ca * (len + 3)), Math.round(cy + sa * (len + 3)), drop, drop);
    }
    for (let n = c.ri(3, 6); n > 0; n--) {
      const [ang, dist] = [c.rf(0, Math.PI * 2), R * c.rf(1.4, 2.1)];
      put(3, Math.round(cx + Math.cos(ang) * dist * 1.2), Math.round(cy + Math.sin(ang) * dist), c.ri(1, 2), 1);
    }
    return st;
  }

  function throwAt(t, cx, cy, R, small) {
    const st = blob(cx, cy, R, small);
    for (const ring of st) for (const i of ring) plan[i] = 1;
    [0, 50, 110, 190].forEach((delay, s) => c.at(t + delay, () => {
      c.mask.cells(st[s]);
      if (s === 0) flash.cells(st[0]); // the impact flashes white for two steps
      if (s === 1) { flash.cells(st[0], 0); flash.cells(st[1]); }
      if (s === 2) flash.cells(st[1], 0);
    }));
    c.at(t, () => {
      c.on.throw?.(small);
      for (let n = small ? 3 : 7; n > 0; n--) {
        const [ang, speed] = [c.rf(-Math.PI, 0.3), c.rf(40, 100)];
        c.spark({ x: cx, y: cy, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 20, g: 260, life: c.ri(350, 550), size: c.ri(1, 2) });
      }
    });
    for (let n = small ? c.ri(0, 1) : c.ri(1, 3); n > 0; n--) { // runs from the belly of the blob
      const x = cx + c.ri(Math.round(-R * 0.7), Math.round(R * 0.7));
      const y0 = cy + Math.floor(R * c.rf(0.5, 0.85));
      const [len, w] = [c.ri(5, 16), c.r() < 0.4 ? 2 : 1];
      for (let i = 0; i < len; i++) {
        const y = y0 + i;
        if (x >= 0 && x < W && y >= 0 && y < H) plan[y * W + x] = 1;
        c.at(t + 305 + i * 45, () => {
          c.mask.rect(x, y, w, 1);
          if (y0 <= 50 && y >= 50 && y < 60 && !inPost(x) && x >= 6 && x < 154) c.drips.rect(x, y, w, 1); // drips off the bottom rail
        });
      }
    }
  }

  const bareIn = (cx, cy, rx, ry, round) => {
    let n = 0;
    for (let y = Math.max(0, cy - ry); y <= Math.min(H - 1, cy + ry); y++) {
      for (let x = Math.max(0, cx - rx); x <= Math.min(W - 1, cx + rx); x++) {
        if (round && ((x - cx) / 1.2) ** 2 + (y - cy) ** 2 > ry * ry) continue;
        if (IN[y * W + x] && !plan[y * W + x]) n++;
      }
    }
    return n;
  };

  for (let n = 0; n < 9; n++) { // the big throws, in an irregular rhythm
    const R = c.ri(14, 20);
    const spots = Array.from({ length: 14 }, () => {
      const [x, y] = [c.ri(8, 152), c.ri(6, 56)];
      return { x, y, s: bareIn(x, y, Math.round(R * 1.2), R, true) };
    }).sort((a, b) => b.s - a.s);
    const p = spots[n === 0 ? c.ri(0, 13) : c.ri(0, 2)]; // the first lands anywhere
    throwAt(T, p.x, p.y, R, false);
    T += c.r() < 0.55 ? c.ri(50, 120) : c.ri(180, 330);
  }
  for (let guard = 0; bare(plan) > 70 && guard < 9; guard++) { // smaller slaps at the largest bare patches
    const open = [];
    for (let i = 0; i < plan.length; i++) if (IN[i] && !plan[i]) open.push(i);
    let best = null;
    for (let k = 0; k < 80; k++) {
      const i = open[c.ri(0, open.length - 1)];
      const [x, y] = [i % W, Math.floor(i / W)];
      const s = bareIn(x, y, 8, 7, false);
      if (!best || s > best.s) best = { x, y, s };
    }
    T += c.ri(60, 110);
    throwAt(T, best.x, best.y, clamp(Math.round(4 + Math.sqrt(best.s) * 0.6), 6, 12), true);
  }
  T += 160;
  for (let safety = 0; safety < 80; safety++) { // wet edges creep over the last specks, a pixel per step
    const edge = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!IN[i] || plan[i]) continue;
        if ((x > 0 && plan[i - 1]) || (x < W - 1 && plan[i + 1]) || (y > 0 && plan[i - W]) || (y < H - 1 && plan[i + W])) edge.push(i);
      }
    }
    if (!edge.length) break;
    for (const i of edge) plan[i] = 1;
    T += 40;
    c.at(T, () => c.mask.cells(edge));
  }
  c.at(T + 1, () => { // belt and braces: nothing is ever left bare
    c.mask.rect(0, 0, W, H);
    flash.clear();
  });
  return T + 120;
}

// `wet` is the <path> inside the clip that reveals the new coat; `inside` is a group clipped to the
// Fence (the white flash of each impact); `outside` holds drips below the rail; `sparks` holds loose flecks.
export function createPainter({ fence, wet, inside, outside, sparks }) {
  const mask = new Layer(wet);
  const drips = new Layer(outside.appendChild(document.createElementNS(NS, 'path')));
  const pool = [];
  let run = 0;

  function report() {
    fence.dataset.painted = Math.round((1 - bare(mask.g) / AREA) * 100); // % of the Fence under the new coat
  }
  function reset() {
    run++;
    mask.clear();
    drips.clear();
    mask.flush();
    drips.flush();
    inside.replaceChildren();
    for (const p of pool) {
      p.alive = false;
      p.el.setAttribute('visibility', 'hidden');
    }
    report();
  }

  // opts: color (CSS color of the new coat; null for a miss), flake (the old coat's color), reduce
  // (reduced motion), delay (ms before the first throw), on: { throw(small) }.
  function paint({ color, flake = '#e6dccb', reduce = false, delay = 0, on = {} }, done) {
    reset();
    const id = run;
    const r = mulberry32((Math.random() * 2 ** 32) >>> 0);
    const events = [];
    const layers = [mask, drips];
    drips.path.style.fill = color ?? 'none';
    const c = {
      r, color, on, mask, drips, inside, now: 0,
      ri: (a, b) => a + Math.floor(r() * (b - a + 1)),
      rf: (a, b) => a + r() * (b - a),
      at: (t, fn) => events.push({ t, fn, i: events.length }),
      layer(parent, fill, opacity) {
        const path = parent.appendChild(document.createElementNS(NS, 'path'));
        path.style.fill = fill;
        path.style.opacity = opacity;
        const layer = new Layer(path);
        layers.push(layer);
        return layer;
      },
      spark(o) { // pooled flecks that fly and fall in stepped motion
        let p = pool.find((s) => !s.alive);
        if (!p) {
          if (pool.length >= MAX_SPARKS) return;
          p = { el: sparks.appendChild(document.createElementNS(NS, 'rect')) };
          pool.push(p);
        }
        Object.assign(p, { alive: true, t0: c.now, color }, o);
        p.el.setAttribute('width', p.size);
        p.el.setAttribute('height', p.size);
        p.el.style.fill = p.color;
      },
    };

    let end;
    if (!color) { // a miss: no paint, just a few flakes of the old coat shaken loose
      if (!reduce) {
        c.at(delay + 250, () => {
          for (let n = 0; n < 10; n++) {
            const x = c.ri(8, 152);
            c.spark({ x, y: c.ri(14, 46), vx: c.rf(-14, 14), vy: c.rf(-30, 0), g: 240, life: c.ri(450, 750), size: c.ri(1, 2), color: flake });
          }
        });
      }
      end = delay + (reduce ? 500 : 1100);
    } else if (reduce) { // reduced motion: one short pass in four plain steps, nothing flying
      for (let k = 1; k <= 4; k++) c.at(delay + k * 120, () => mask.rect(0, 0, k * 40, H));
      end = delay + 500;
    } else {
      end = splashes(c, delay + 120);
    }

    events.sort((a, b) => a.t - b.t || a.i - b.i);
    const start = performance.now();
    let next = 0;
    const frame = (now) => {
      if (id !== run) return; // a newer coat, or a reset, took over
      const t = now - start;
      while (next < events.length && events[next].t <= t) {
        c.now = events[next].t;
        events[next++].fn();
      }
      let flying = false;
      for (const p of pool) {
        if (!p.alive) continue;
        const dt = t - p.t0;
        if (dt > p.life) {
          p.alive = false;
          p.el.setAttribute('visibility', 'hidden');
          continue;
        }
        flying = true;
        const q = (Math.floor(dt / 50) * 50) / 1000;
        p.el.setAttribute('x', Math.round(p.x + p.vx * q));
        p.el.setAttribute('y', Math.round(p.y + p.vy * q + 0.5 * p.g * q * q));
        p.el.setAttribute('visibility', 'visible');
      }
      const repainted = mask.dirty;
      for (const layer of layers) layer.flush();
      if (repainted) report();
      if (t < end || flying || next < events.length) {
        requestAnimationFrame(frame);
        return;
      }
      inside.replaceChildren();
      done?.();
    };
    requestAnimationFrame(frame);
  }

  return { paint, reset };
}
