// Pixel sprites shared by the game (drawn as SVG) and the share cards (drawn on a canvas).
// One string per row, '.' is transparent.

// You: a student in profile, facing up the pole. H hair, s skin, E eye, r/R hoodie (CMU red, and its shade),
// w drawstring, b/B backpack (gold, and its shade), p strap, j/J jeans, k sneakers. Drawn at one art pixel per
// pixel, with a dark outline added around the shape (see student()) so it reads on sky and lawn alike.
export const STUDENT_HEAD = [
  '...HHHH....',
  '..HHHHHHH..',
  '..HHHHHHHH.',
  '..HHHsssss.',
  '..HHssssEs.',
  '...Hssssss.',
  '....ssss...',
];
export const STUDENT = {
  stand: [...STUDENT_HEAD,
    '...rrrrr...',
    '.bbrrrrr...',
    'bbbprRrrr..',
    'bBbprRrwr..',
    'bBbprRrrr..',
    'bBbprRrrr..',
    '.bbrrsrrr..',
    '...jjjjj...',
    '...jjjjj...',
    '...jjJjj...',
    '...jj.jj...',
    '...jj.jj...',
    '...kkk.kkk.',
  ],
  stride: [...STUDENT_HEAD,
    '...rrrrr...',
    '.bbrrrrr...',
    'bbbprrrrr..',
    'bBbprrrwRR.',
    'bBbprrrrrRs',
    'bBbprrrrr..',
    '.bbrrrrrr..',
    '...jjjjj...',
    '...jj.jjj..',
    '..jj...jj..',
    '..jj....jj.',
    '.jj.....jj.',
    'kkk.....kkk',
  ],
};

// Scotty, 18x11: k body, o eye, r/y scarf, T tail. In the game the head and the tail are groups so they can move.
export const SCOTTY = [
  '....k.k...........',
  '....kkk.........T.',
  '..kkkkkk........TT',
  '.kokkkkk........TT',
  'kkkkkkkkrrkkkkkkkT',
  'kkkkkkkkyrkkkkkkkk',
  'kkkkkkk.rrkkkkkkkk',
  '.kkkk...kkkkkkkkkk',
  '..kk....kkkkkkkkk.',
  '........kk.kk.kk.k',
  '........kk.kk.kk.k',
];

// Pads a sprite by one pixel and outlines it: every empty pixel next to (not diagonal to) a filled one
// becomes `edge`.
export function outlined(rows, edge = 'o') {
  const w = rows[0].length + 2;
  const grid = ['.'.repeat(w), ...rows.map((r) => `.${r}.`), '.'.repeat(w)];
  const at = (x, y) => grid[y]?.[x] ?? '.';
  return grid.map((row, y) => [...row].map((ch, x) => (ch !== '.' ? ch
    : [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some((n) => n !== '.') ? edge : '.')).join(''));
}
