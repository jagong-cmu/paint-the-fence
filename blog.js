// The blog page's pixel decorations: Scotty (from the shared sprite) and a buggy.
import { SCOTTY } from './sprites.js';

const NS = 'http://www.w3.org/2000/svg';
const COLORS = { k: '#14140f', o: '#f3ecdf', r: '#c41230', y: '#fdb515', T: '#14140f' };

function pixels(rows, colors) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${rows[0].length} ${rows.length}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || !colors[ch]) return;
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: 1.02, height: 1.02, fill: colors[ch] }).forEach(([k, v]) => r.setAttribute(k, v));
    svg.append(r);
  }));
  return svg;
}

// A Sweepstakes buggy: a red shell, a gold stripe, three wheels.
const BUGGY = [
  '..........rrrrrr......',
  '.......rrrrrrrrrrrr...',
  '....rrrrrrrrrrrrrrrrr.',
  '..ryyyyyyyyyyyyyyyyyrr',
  '.rrrrrrrrrrrrrrrrrrrr.',
  '..rrrrrrrrrrrrrrrrrr..',
  '...kk..........kk.....',
  '..kwwk........kwwk....',
  '...kk..........kk.....',
];

document.querySelectorAll('[data-scotty]').forEach((e) => e.append(pixels(SCOTTY, COLORS)));
document.querySelectorAll('[data-buggy]').forEach((e) => e.append(pixels(BUGGY, { r: '#c41230', y: '#fdb515', k: '#14140f', w: '#a39fb3' })));
document.querySelectorAll('[data-parade]').forEach((e) => {
  for (let i = 0; i < 12; i++) {
    const dog = document.createElement('span');
    dog.className = 'parade-dog';
    dog.append(pixels(SCOTTY, COLORS));
    e.append(dog);
  }
});
