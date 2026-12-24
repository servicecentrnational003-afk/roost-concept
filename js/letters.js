// The house alphabet: every letter is a single line, so a row of drones can stand on it.
// Units: capital height is 10, y grows downwards. "|" separates strokes. [width, strokes]
const O = 'M5 0A5 5 0 1 1 4.99 0';
const P = 'M0 10V0H3.6A2.8 2.8 0 0 1 3.6 5.6H0';
const I_ = 'M0 0V10L7 0V10';
const G = {
  A: [8, 'M0 10L4 0L8 10|M1.7 6.6H6.3'],
  B: [6.7, 'M0 0V10H4.1A2.6 2.6 0 0 0 4.1 4.8H0|M3.7 4.8A2.4 2.4 0 0 0 3.7 0H0'],
  C: [8.9, 'M8.94 1.92A5 5 0 1 0 8.94 8.08'],
  D: [8, 'M0 0V10H3A5 5 0 0 0 3 0H0'],
  E: [6, 'M6 0H0V10H6|M0 4.9H5'],
  F: [6, 'M6 0H0V10|M0 4.9H5'],
  G: [10, 'M8.94 1.92A5 5 0 1 0 9.98 5.4H6'],
  H: [7, 'M0 0V10|M7 0V10|M0 4.9H7'],
  I: [0, 'M0 0V10'],
  J: [5.2, 'M5.2 0V7.4A2.6 2.6 0 0 1 0 7.4'],
  K: [6.8, 'M0 0V10|M6.4 0L0 6.2|M2.5 3.9L6.8 10'],
  L: [5.6, 'M0 0V10H5.6'],
  M: [9.2, 'M0 10V0L4.6 7L9.2 0V10'],
  N: [7.2, 'M0 10V0L7.2 10V0'],
  O: [10, O],
  P: [6.4, P],
  Q: [10, O + '|M6.4 6.6L9.8 10.4'],
  R: [6.6, P + '|M3.4 5.6L6.6 10'],
  S: [6.6, 'M6.2 1.8C5.6 .6 4.6 0 3.3 0C1.6 0 .3 1 .3 2.5C.3 5.8 6.6 4 6.6 7.4C6.6 9 5.2 10 3.4 10C1.8 10 .6 9.3 0 8'],
  T: [7.4, 'M0 0H7.4|M3.7 0V10'],
  U: [7, 'M0 0V6.4A3.5 3.6 0 0 0 7 6.4V0'],
  V: [8, 'M0 0L4 10L8 0'],
  W: [12, 'M0 0L3 10L6 1.6L9 10L12 0'],
  X: [7, 'M0 0L7 10|M7 0L0 10'],
  Y: [7.6, 'M0 0L3.8 5L7.6 0|M3.8 5V10'],
  Z: [7, 'M.2 0H6.8L0 10H7'],
  0: [6.6, 'M3.3 0A3.3 5 0 1 1 3.29 0'],
  1: [2.6, 'M0 2L2.6 0V10'],
  2: [6.5, 'M.2 2.8A3 2.8 0 0 1 6.2 2.9C6.2 5 2.6 7 0 10H6.5'],
  3: [6.2, 'M.4 1.5A2.8 2.4 0 1 1 2.9 4.7A3.1 2.65 0 1 1 0 8.3'],
  4: [6.6, 'M5 10V0L0 7H6.6'],
  5: [6.2, 'M5.7 0H1L.5 4.7A3.2 3.1 0 1 1 0 8.4'],
  6: [6.4, 'M5.2 0C2.4 1.8 0 4.2 0 6.8A3.2 3.2 0 1 0 6.4 6.8A3.2 3.2 0 0 0 .4 5.4'],
  7: [6.4, 'M0 0H6.4L2 10'],
  8: [6.2, 'M3.1 0A2.5 2.35 0 1 1 3.09 0|M3.1 4.7A3.1 2.65 0 1 1 3.09 4.7'],
  9: [6.4, 'M1.2 10C4 8.2 6.4 5.8 6.4 3.2A3.2 3.2 0 1 0 0 3.2A3.2 3.2 0 0 0 6 4.6'],
  '!': [0, 'M0 0V6.8|M0 9.9V10'],
  '?': [5.6, 'M0 2.4A2.8 2.5 0 1 1 3.6 4.9C2.9 5.3 2.8 5.8 2.8 6.9|M2.8 9.9V10'],
  '.': [0, 'M0 9.9V10'],
  ',': [.6, 'M.6 9.4L0 11.4'],
  "'": [0, 'M0 0V2'],
  '-': [3.6, 'M0 5.2H3.6'],
  '+': [5, 'M0 5.2H5|M2.5 2.7V7.7'],
  ':': [0, 'M0 3.2V3.3|M0 8.4V8.5'],
  '/': [4.4, 'M0 10L4.4 0'],
  '&': [7.8, 'M7.8 10L1.7 3.4A2 2 0 1 1 5 2.2C5 4.4 0 4.8 0 7.6A2.6 2.5 0 0 0 5.2 8.8L7.6 5.6'],
  '♥': [9, 'M4.5 9.8C1 6.7 0 4.7 0 2.9C0 1.2 1.2 .1 2.5 .1C3.6 .1 4.2 .8 4.5 1.7C4.8 .8 5.4 .1 6.5 .1C7.8 .1 9 1.2 9 2.9C9 4.7 8 6.7 4.5 9.8'],
  // Cyrillic letters that Latin does not have
  'Б': [6.4, 'M5.8 0H0V10H3.6A2.8 2.8 0 0 0 3.6 4.4H0'],
  'Г': [5.6, 'M5.6 0H0V10'],
  'Д': [8.4, 'M0 11.4V9H8.4V11.4|M1.2 9L3 0H7V9'],
  'Ж': [10, 'M5 0V10|M.4 0L5 5L9.6 0|M0 10L5 5L10 10'],
  'З': [6.2, 'M.4 1.5A2.8 2.4 0 1 1 2.9 4.7A3.1 2.65 0 1 1 0 8.3'],
  'И': [7, 'M0 0V10L7 0V10'],
  'Л': [7, 'M0 10C1.6 9.6 1.8 7.4 2 0H7V10'],
  'П': [7, 'M0 10V0H7V10'],
  'У': [7.4, 'M0 0L3.9 6.4|M7.4 0L3.4 8.4C2.8 9.7 1.9 10.1 .6 9.8'],
  'Ф': [9, 'M4.5 0V10|M4.5 1.8A4.5 3.2 0 1 1 4.49 1.8'],
  'Ц': [7.8, 'M0 0V9H7.8V11.4|M6.8 0V9'],
  'Ч': [6.4, 'M0 0V2.8A3 2.8 0 0 0 3 5.6H6.4|M6.4 0V10'],
  'Ш': [9.6, 'M0 0V10H9.6V0|M4.8 0V10'],
  'Щ': [10.6, 'M0 0V9H10.6V11.4|M4.8 0V9|M9.6 0V9'],
  'Ъ': [7.8, 'M0 0H2V10H5A2.8 2.8 0 0 0 5 4.4H2'],
  'Ы': [8.6, 'M0 0V10H3A2.8 2.8 0 0 0 3 4.4H0|M8.6 0V10'],
  'Ь': [6, 'M0 0V10H3.2A2.8 2.8 0 0 0 3.2 4.4H0'],
  'Э': [8.9, 'M0 1.92A5 5 0 1 1 0 8.08|M8.9 5H3.6'],
  'Ю': [11.6, 'M0 0V10|M0 5H2.6|M7.1 0A4.5 5 0 1 1 7.09 0'],
  'Я': [6.6, 'M6.6 10V0H3A2.8 2.8 0 0 0 3 5.6H6.6|M3.2 5.6L0 10'],
  'ß': [6.4, 'M0 10V2.8A2.8 2.8 0 0 1 5.6 2.8C5.6 4 4.6 4.6 3 4.7A3.1 2.65 0 1 1 2.4 10'],
  'Ø': [10, O + '|M1.2 10.6L8.8 -.6'],
  'Ł': [5.6, 'M0 0V10H5.6|M-1.4 6L2.4 3.8'],
  'Æ': [11, 'M0 10L5 0H11|M5.8 0V10H11|M5.8 4.9H10|M1.8 6.6H5.8']
};
const SAME = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'І': 'I', '’': "'", '‘': "'", '–': '-', '—': '-', '❤': '♥', 'Œ': 'O' };
// marks above and below, drawn round x = 0
const MARK = {
  '\u0301': 'M-.7 -1.6L.9 -3.2', '\u0300': 'M.7 -1.6L-.9 -3.2', '\u0302': 'M-1.5 -1.6L0 -3L1.5 -1.6', '\u030c': 'M-1.5 -3L0 -1.6L1.5 -3',
  '\u0308': 'M-1.5 -2.1V-2|M1.5 -2.1V-2', '\u0303': 'M-1.8 -1.8C-1 -3.2 .8 -.9 1.8 -2.4', '\u030a': 'M0 -3.4A1 1 0 1 1 -.01 -3.4',
  '\u0306': 'M-1.6 -2.9A1.7 1.5 0 0 0 1.6 -2.9', '\u0327': 'M.3 10V11.2L-.7 12.2', '\u0304': 'M-1.6 -2.2H1.6', '\u0307': 'M0 -2.1V-2'
};

const cache = new Map();
/** Polyline points of one stroke, evenly spaced along the line. */
function walk(d, step) {
  const key = d + step;
  if (cache.has(key)) return cache.get(key);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const len = p.getTotalLength();
  const a = p.getPointAtLength(0), b = p.getPointAtLength(len);
  const closed = len > 1 && Math.hypot(a.x - b.x, a.y - b.y) < .1;
  const n = Math.max(1, Math.round(len / step));
  const out = [];
  for (let i = 0; i < (closed ? n : len < .3 ? 1 : n + 1); i++) {
    const q = p.getPointAtLength(len * i / n);
    out.push([q.x, q.y]);
  }
  cache.set(key, out);
  return out;
}

export function known(ch) {
  if (ch === ' ') return true;
  const base = ch.normalize('NFD');
  return !!(G[ch] || SAME[ch] || (G[SAME[base[0]] || base[0]] && [...base.slice(1)].every(m => MARK[m])));
}

function glyph(ch) {
  if (G[ch]) return { w: G[ch][0], d: G[ch][1].split('|') };
  const base = ch.normalize('NFD');
  const g = G[SAME[ch] || SAME[base[0]] || base[0]];
  return { w: g[0], d: g[1].split('|'), marks: [...base.slice(1)].flatMap(m => MARK[m].split('|')) };
}

/** One line of text. dots: evenly spaced places for drones; lines: the strokes themselves, as short pieces [x1,y1,x2,y2]. Centred, y up. */
export function write(text, step) {
  const GAP = 3.1, SPACE = 5;
  const dots = [], lines = [];
  let x = 0;
  for (const ch of text) {
    if (ch === ' ') { x += SPACE; continue; }
    const g = glyph(ch), here = [];
    const stroke = (d, dx) => {
      for (const q of walk(d, step)) here.push([q[0] + dx, q[1]]);
      const f = walk(d, .3);
      for (let i = 1; i < f.length; i++) lines.push([f[i - 1][0] + dx + x, 5 - f[i - 1][1], f[i][0] + dx + x, 5 - f[i][1]]);
      const a = f[0], b = f[f.length - 1];
      if (f.length > 8 && Math.hypot(a[0] - b[0], a[1] - b[1]) < .5) lines.push([b[0] + dx + x, 5 - b[1], a[0] + dx + x, 5 - a[1]]);
    };
    g.d.forEach(d => stroke(d, 0));
    (g.marks || []).forEach(d => stroke(d, g.w / 2));
    // two strokes that meet would put two drones in one place
    const kept = [];
    for (const q of here) if (!kept.some(k => Math.hypot(k[0] - q[0], k[1] - q[1]) < step * .55)) kept.push(q);
    for (const q of kept) dots.push([q[0] + x, 5 - q[1]]);
    x += g.w + GAP;
  }
  const width = Math.max(0, x - GAP), h = width / 2;
  dots.forEach(p => { p[0] -= h; });
  lines.forEach(l => { l[0] -= h; l[2] -= h; });
  return { dots, lines, width };
}
