import { write } from './letters.js';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Where a level line at height y crosses the strokes of a word. */
function crossings(word, y, step) {
  const out = [];
  for (const [x1, y1, x2, y2] of word.lines) {
    if ((y1 - y) * (y2 - y) <= 0 && y1 !== y2) out.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
  }
  for (const d of word.dots) if (Math.abs(d[1] - y) < step * .16) out.push(d[0]);   // level strokes
  return out;
}

/**
 * One cloud of points that reads as word A from the front and as word B from the side.
 * A drone at (x, y, z) shows (x, y) to one shore and (z, y) to the other, so x must lie on a stroke of A
 * and z on a stroke of B, both at the same height y.
 */
export function pair(A, B, step) {
  seed = 7;
  const a = write(A, step), b = write(B, step);
  const left = new Set(b.dots.map((_, i) => i));
  const out = [];
  for (const [x, y] of shuffle(a.dots.slice())) {
    const cand = crossings(b, y, step);
    let z = null, hit = -1, best = 1e9;
    for (const i of left) {
      const q = b.dots[i];
      if (Math.abs(q[1] - y) > step * .5) continue;
      for (const c of cand) { const d = Math.hypot(c - q[0], q[1] - y); if (d < best && d < step * .6) { best = d; z = c; hit = i; } }
    }
    if (hit >= 0) left.delete(hit);
    else if (cand.length) z = cand[Math.floor(rnd() * cand.length)];
    else z = b.dots.reduce((m, q) => Math.abs(q[1] - y) < Math.abs(m[1] - y) ? q : m)[0];
    out.push([x, y, z]);
  }
  for (const i of left) {
    const [z, y] = b.dots[i];
    const cand = crossings(a, y, step);
    const x = cand.length ? cand[Math.floor(rnd() * cand.length)] : a.dots.reduce((m, q) => Math.abs(q[1] - y) < Math.abs(m[1] - y) ? q : m)[0];
    out.push([x, y, z]);
  }
  return { points: out, wa: a.width, wb: b.width };
}
