// Pictures made of drones. Every maker returns places in its own units, y up.
export function resample(pts, n, closed) {
  const p = closed ? [...pts, pts[0]] : pts, len = [0];
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(...p[i].map((c, j) => c - p[i - 1][j])));
  const total = len[len.length - 1], out = [];
  for (let k = 0, i = 1; k < n; k++) {
    const s = total * k / (closed ? n : Math.max(1, n - 1)); while (i < p.length - 1 && len[i] < s) i++;
    const f = (s - len[i - 1]) / (len[i] - len[i - 1] || 1); out.push(p[i].map((c, j) => p[i - 1][j] + (c - p[i - 1][j]) * f));
  }
  return out;
}
export function curve(pts, per = 14) {                   // a smooth line through the given places
  const out = [], g = i => pts[Math.min(pts.length - 1, Math.max(0, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(pts[pts.length - 1]); return out;
}

export const STRING = { from: -.74, to: 1.30, n: 34, y: (i, x) => (2.5 - i) * (.054 - (x + .74) / 2.04 * .029) };
export function guitar() {
  const half = [[-1.25, 0], [-1.225, .19], [-1.09, .395], [-.86, .505], [-.62, .47], [-.42, .355], [-.27, .315], [-.1, .345], [.06, .385], [.2, .345], [.295, .21], [.32, .085]];
  const top = curve(half), out = [];
  const put = (list, extra = {}) => list.forEach(([x, y]) => out.push({ x, y, ...extra }));
  put(resample([...top, ...top.slice(1).reverse().map(([x, y]) => [x, -y])], 124));
  put(resample(Array.from({ length: 48 }, (_, i) => [-.13 + .165 * Math.cos(i * Math.PI / 24), .165 * Math.sin(i * Math.PI / 24)]), 26, true));
  for (const x of [-.76, -.82]) put(resample([[x, -.2], [x, .2]], 10));
  for (const s of [1, -1]) put(resample([[.36, s * .085], [1.30, s * .075]], 22));
  put(resample([[1.30, .075], [1.36, .115], [1.70, .10], [1.73, 0], [1.70, -.10], [1.36, -.115], [1.30, -.075]], 26));
  for (const x of [1.42, 1.53, 1.64]) put([[x, .165], [x, -.165]]);
  for (let i = 0; i < 6; i++) for (let k = 0; k < STRING.n; k++) { const f = (k + .5) / STRING.n, x = STRING.from + (STRING.to - STRING.from) * f; out.push({ x, y: STRING.y(i, x), string: i, f }); }
  return out;
}
export function martin() {                                // forward, sideways; wings know how far out they are
  const out = [], put = (list, wing) => list.forEach(([x, y]) => out.push([x, y, wing ? 1 : 0]));
  for (const s of [1, -1]) {
    put(resample(curve([[.46, 0], [.36, .055 * s], [.16, .085 * s], [-.14, .062 * s], [-.34, .035 * s]]), 17));
    put(resample([[-.34, .035 * s], [-.80, .20 * s]], 10)); put(resample([[-.80, .20 * s], [-.50, .0]], 7));
    const lead = curve([[.20, .08 * s], [.31, .30 * s], [.26, .52 * s], [.02, .86 * s], [-.36, 1.20 * s]]), trail = curve([[-.12, .07 * s], [-.10, .30 * s], [-.14, .52 * s], [-.24, .84 * s], [-.36, 1.20 * s]]);
    const a = resample(lead, 24), b = resample(trail, 21); put(a, 1); put(b.slice(1, -1), 1);
    for (const [i, j] of [[5, 4], [9, 7], [13, 11]]) put(resample([a[i], b[j]], 5).slice(1, -1), 1);
  }
  return out;
}
export function flake() {                                 // one twelfth: [radius, angle], the rest is mirrored
  const out = [], put = (x, y) => out.push([Math.hypot(x, y), Math.atan2(y, x)]);
  for (let r = .10; r <= 1.0; r += .064) put(r, 0);
  for (const [r, l] of [[.30, .22], [.50, .33], [.70, .22], [.86, .11]]) for (let k = 1; k * .064 <= l + .01; k++) put(r + k * .064 * .5, k * .064 * .866);
  return out;
}
