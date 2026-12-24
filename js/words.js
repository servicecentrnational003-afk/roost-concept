import { known, write } from './letters.js';
import { pair } from './formation.js';
import { N, clamp } from './stage.js';

export const clean = s => [...s.toUpperCase().replace(/\s+/g, ' ').trimStart()].filter(known).join('');

/** Two words in one cloud, fitted into the sky of a view. Points in letter units; unit: window heights per letter unit. */
export function lay(words, v, { tall = .165, share = .46, room = v.room, most = N } = {}) {
  const [a, b] = [words[0] || words[1], words[1] || words[0]].map(w => w.trim());
  if (!a) return { points: [], unit: 0, step: 1 };
  const wide = Math.max(write(a, 1).width, write(b, 1).width, 1);
  const unit = Math.min(Math.min(tall * v.ph / v.h, v.horizon * share) / 10, v.wide * room / wide);
  let step = clamp(5.2 / (unit * v.h), .78, 1.9), f = pair(a, b, step);
  while (f.points.length > most) { step *= 1.07; f = pair(a, b, step); }
  return { points: f.points, unit, step };
}
