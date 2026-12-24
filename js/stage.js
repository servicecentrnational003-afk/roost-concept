// One sky for the whole site: 600 drones, one camera, one canvas. Pages come and go, the drones stay in the air.
// Places of drones are in window heights: x from the middle, y down from the top, z towards you.
import { makeSky } from './sky.js';
import { scenes, ASPECT } from './scenes.js';

export const N = 600, TAU = Math.PI * 2;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = t => t * t * t * (t * (6 * t - 15) + 10);
export const mix = (a, b, t) => a + (b - a) * t;
export const soft = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.5);
export const COLORS = [['Warm white', '#ffe0b0'], ['Rose', '#ff6f8d'], ['Amber', '#ffa13d'], ['Mint', '#62f0ae'], ['Blue', '#7ba6ff']];
export const price = n => Math.round((6800 + 45 * Math.max(100, n)) / 100) * 100;
export const money = n => '$' + n.toLocaleString('en-US');

const names = (key, s) => [`${key}-dark`, `${key}-lit`, ...(s.mask ? [s.mask] : []), ...(s.more || [])];
const idle = { figure(d, t, out) { out[0] = d.p[0]; out[1] = d.p[1]; } };

export const stage = {
  canvas: null, sky: null, page: idle, scene: 'lake', view: null, clock: 0, spacing: .01, reach: .3,
  words: ['WILL YOU', 'MARRY ME'], tint: 0, turn: 0, tilt: 0,
  ink: rgb(COLORS[0][1]), inkTo: rgb(COLORS[0][1]), ink2: rgb('#ffa13d'),
  base: null,                                  // [photo, photo, how much of the second]: only the field changes with the hour
  day: 0, dayTo: 0, moon: [0, 0, 1, 0], moonTo: null, moonPhase: 0,
  drones: Array.from({ length: N }, (_, i) => {
    const r = Math.random, u = r() * 2 - 1, a = r() * TAU, k = Math.cbrt(r()), q = Math.sqrt(1 - u * u);
    return { i, row: Math.floor(i / 50), col: i % 50, slot: -1, p: [0, 2, 0], v: [0, 0, 0], from: [0, 0, 0], vel: [0, 0, 0], t0: -99, wait: 0, dur: 1, seed: r() * TAU,
      job: 'home', was: 'home', blob: [q * Math.cos(a) * k, u * k, q * Math.sin(a) * k], glow: 0, hue: 0, size: 0 };
  }),
};

// ---------- what a window sees of a place
export function look(key) {
  const S = scenes[key], w = innerWidth, h = innerHeight, small = w < 900, desk = stage.desk;
  const bottom = h - desk * (small ? .84 : .5);
  let ph = Math.max(bottom, w * 1.05 / ASPECT);
  const low = S.high * h - (bottom - ph + S.hor * ph);           // how far the horizon is above where it should be
  const cut = clamp(low / ph, 0, S.cut);
  if (ph * (1 - cut) < bottom) ph = bottom / (1 - cut);
  let y = bottom - ph * (1 - cut); y += clamp(S.high * h - (y + S.hor * ph), 0, .2 * h);
  const horizon = (y + S.hor * ph) / h, pw = ph * ASPECT;
  return { w, h, small, wide: w / h, x: (w - pw) / 2, y, pw, ph, cut, horizon, field: Math.min(1, w / ph / (small ? 1.02 : .84)),
    mid: small ? Math.max(horizon * .62, .2) : horizon * .5, room: small ? .9 : .665, off: small ? 0 : w / h * .078, foot: Math.min(desk, 158) };
}
export function measure() {
  stage.dpr = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 2 : 1.75);
  stage.desk = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--desk'));
  stage.view = look(stage.scene); stage.goal = stage.trip ? look(stage.trip.to) : stage.view;
  stage.sky.resize(Math.round(innerWidth * stage.dpr), Math.round(innerHeight * stage.dpr));
}

// ---------- orders
export function send(d, job, wait, dur) {
  d.was = d.job; d.job = job; d.t0 = stage.clock; d.wait = calm ? 0 : wait; d.dur = calm ? .01 : dur;
  for (let i = 0; i < 3; i++) { d.from[i] = d.p[i]; d.vel[i] = clamp(d.v[i], -1.2, 1.2); }
}
export const rest = () => (scenes[stage.trip ? stage.trip.to : stage.scene].home ? 'home' : 'dark');

/** Gives every place [x, y] of a new figure to the nearest drone: first those in the air, then those that are down. */
export function form(places, { quick = false, spacing = .01, down = rest() } = {}) {
  stage.spacing = spacing;
  const up = stage.drones.filter(d => d.job === 'figure' || d.job === 'flock'), others = stage.drones.filter(d => d.job === 'home' || d.job === 'dark');
  const take = (list, x, y) => {
    let k = -1, best = 1e9;
    for (let i = 0; i < list.length; i++) { const p = list[i].p, e = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (e < best) { best = e; k = i; } }
    return k < 0 ? null : list.splice(k, 1)[0];
  };
  const order = places.map((_, i) => i).sort(() => Math.random() - .5);
  for (const i of order) {
    const [x, y] = places[i]; let d = take(up, x, y); const air = !!d; d = d || take(others, x, y); if (!d) break;
    const far = Math.hypot(d.p[0] - x, d.p[1] - y), same = d.job === 'figure' && far < .002; d.slot = i;
    if (!same) send(d, 'figure', air ? Math.random() * (quick ? .12 : .7) : Math.random() * .5, air ? (quick ? .65 : 1.4) + Math.min(far, 1) * 1.5 : 1.5 + Math.random() * .5);
  }
  for (const d of up) { d.slot = -1; send(d, down, Math.random() * .4, down === 'dark' ? .6 : 1.7 + Math.random() * .6); }
  for (const d of others) if (down === 'home' && d.job === 'dark') send(d, 'home', Math.random() * .4, 1.8);
}
export function murmur(wait = d => Math.random() * .5) { for (const d of stage.drones) if (d.job !== 'flock') send(d, 'flock', wait(d), d.job === 'home' ? 2.3 + Math.random() * .5 : 1.6 + Math.random() * .6); }
export function land() { for (const d of stage.drones) if (d.job !== 'home') { d.slot = -1; send(d, 'home', Math.random() * .7, 1.9 + Math.random() * .8); } }

/** The camera follows the drones up into the empty sky and comes down over another place. */
export function travel(to) {
  stage.sky.need(names(to, scenes[to]));
  if (stage.trip) { if (stage.trip.p >= 1 && stage.trip.to !== to) stage.trip.p = 2 - stage.trip.p; stage.trip.to = to; }
  else if (stage.scene !== to) stage.trip = { to, p: 0 };
  stage.goal = look(to);
}
export async function arrive(to) { stage.scene = to; await stage.sky.need(names(to, scenes[to])); stage.grad = stage.sky.tone.get(`${to}-dark`).map(c => c.slice()); measure(); }

// ---------- every frame
const dots = new Float32Array(N * 8), bodies = new Float32Array(N * 8), bins = new Float32Array(8), before = new Float32Array(8), out = [0, 0, 0, 0, 1], spot = [0, 0, 0];
let last = 0;
function flock(d, t) {
  const v = stage.goal, [a, b, c] = d.blob, W = Math.min(1, v.wide / 1.5), roll = 1.5 * Math.sin(t * .55 + a * 1.3);
  let x = a * (.60 + .12 * Math.sin(t * .8)), y = b * .17 + .04 * Math.sin(a * 5 + t * 1.9), z = c * .34;
  const y1 = y * Math.cos(roll) - z * .46 * Math.sin(roll); z = z * Math.cos(roll) + y * Math.sin(roll);
  x += .08 * Math.sin(y1 * 14 - t * 1.4 + c * 2); y = y1 + .06 * Math.sin(x * 5 + t * 1.1);
  out[0] = v.off * .6 + (x + .22 * Math.sin(t * .72)) * W; out[1] = v.mid + .015 + (y * .78 + .03 * Math.sin(t * 1.05 + 1)) * v.horizon / .47; out[2] = z;
}
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = clamp((ms - last) / 1000, .001, .05); last = ms; stage.clock += dt;
  const t = stage.clock, trip = stage.trip, sky = stage.sky;
  if (trip) {
    const before = trip.p; let p = before + dt / (calm ? .05 : 1.25);
    if (before < 1 && p >= 1) { if (sky.has(names(trip.to, scenes[trip.to]))) { stage.scene = trip.to; stage.view = look(trip.to); stage.page.arrived?.(); } else p = .9999; }
    trip.p = p; if (p >= 2) { stage.trip = null; stage.tilt = 0; } else stage.tilt = Math.sin(p * Math.PI / 2) ** 2;
  }
  stage.page.tick?.(t, dt);
  const v = stage.view, S = scenes[stage.scene], dpr = stage.dpr, H = v.h * dpr, W = v.w * dpr;
  const lift = stage.tilt * (1.02 - v.horizon + .13 * v.ph / v.h);                        // in window heights
  const goal = sky.tone.get(`${trip ? trip.to : stage.scene}-dark`); let [ka, kb, kk] = stage.base && stage.scene === 'field' ? stage.base : [];
  const tone = ka && sky.tone.get(ka) && sky.tone.get(kb) && !(trip && trip.to !== 'field') ? sky.tone.get(ka).map((c, i) => c.map((q, j) => mix(q, sky.tone.get(kb)[i][j], kk))) : goal;
  if (tone) stage.grad.forEach((c, i) => c.forEach((_, j) => { c[j] += (tone[i][j] - c[j]) * (1 - Math.exp(-dt * 3)); }));
  for (let i = 0; i < 3; i++) stage.ink[i] += (stage.inkTo[i] - stage.ink[i]) * (1 - Math.exp(-dt * 5));

  if (stage.scene === 'field' || trip) stage.day += (stage.dayTo * (stage.scene === 'field' ? 1 : 0) - stage.day) * (1 - Math.exp(-dt * 6));
  if (stage.moonTo) { const m = stage.moon, k = m[3] < .02 ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 3; i++) m[i] += (stage.moonTo[i] - m[i]) * k; m[3] += (stage.moonTo[3] - m[3]) * (1 - Math.exp(-dt * 3)); }

  const { ink, ink2 } = stage, slide = stage.turn, base = clamp(stage.spacing * H * .24, 1.25 * dpr, 3 * dpr);
  let nd = 0, nb = 0; bins.fill(0);
  for (const d of stage.drones) {
    out[0] = d.p[0]; out[1] = d.p[1]; out[2] = 0; out[3] = 0; out[4] = 1;
    let size = 0;
    if (d.job === 'flock') { flock(d, t); out[4] = .42 + (.5 + .5 * Math.sin(d.blob[0] * 4 + d.blob[2] * 2 - t * 2.4)) ** 2; }
    else if (d.job === 'figure') { out[4] = 1; stage.page.figure(d, t, out); out[4] *= 1 + out[2] * .85; }
    if (S.home) { S.home(d, v, spot); size = spot[2] * v.ph / v.h; }
    if (d.job === 'home') {
      if (S.home) { const g = spot[1] - S.hor; out[0] = (spot[0] * v.ph + slide * (.006 + .045 * g) * v.pw) / v.h; out[1] = (v.y + (spot[1] - v.cut) * v.ph) / v.h + lift; } else out[1] = 1.3;
      out[2] = 0; out[4] = 0;
    } else if (d.job === 'dark') { out[4] = 0; out[1] = Math.min(out[1], 1.1); }
    const ox = out[0], oy = out[1], oz = out[2], hue = out[3], shine = out[4];
    const s = clamp((t - d.t0 - d.wait) / d.dur), e = ease(s), glide = .35 * (1 - Math.exp(-(t - d.t0) / .35));
    const rise = d.was === 'home' && d.job !== 'home', down = d.job === 'home';
    const ey = rise ? ease(clamp(s * 1.25)) : down ? ease(clamp(s * 1.3 - .3)) : e, ex = rise ? ease(clamp(s * 1.25 - .25)) : down ? ease(clamp(s * 1.3)) : e;
    const amp = s < 1 ? Math.sin(Math.PI * s) * clamp(Math.hypot(ox - d.from[0], oy - d.from[1])) * .13 : 0;
    const x0 = d.p[0], y0 = d.p[1], z0 = d.p[2];
    d.p[0] = mix(d.from[0] + d.vel[0] * glide, ox, ex) + amp * Math.sin(d.seed + s * 5);
    d.p[1] = mix(d.from[1] + d.vel[1] * glide * (rise ? 0 : 1), oy, ey) + amp * .6 * Math.cos(d.seed * 2 + s * 4);
    d.p[2] = mix(d.from[2], oz, e);
    d.v[0] = (d.p[0] - x0) / dt; d.v[1] = (d.p[1] - y0) / dt; d.v[2] = (d.p[2] - z0) / dt;
    d.hue += (hue - d.hue) * (1 - Math.exp(-dt * 6));

    const ground = down ? (d.was === 'home' ? 1 : ease(clamp(s * 1.6 - .6))) : rise ? 1 - ease(clamp(s * 2.4)) : 0;
    const led = down && stage.page.led ? stage.page.led(d, t) * ground : 0;
    let glow = d.job === 'dark' ? 0 : down && !led ? 1 - ground : down ? led + 1 - ground : shine * (1 - ground);
    d.glow += (Math.max(0, glow) - d.glow) * (1 - Math.exp(-dt * 7));
    const x = W / 2 + d.p[0] * H, y = d.p[1] * H, depth = Math.max(.3, 1 + d.p[2] * .9), near = clamp(x / W) * 7;
    if (d.glow > .01 && y < H * 1.1) {
      const o = nd++ * 8, dim = down ? clamp(size * 26, .35, 1) : 1;
      dots[o] = x; dots[o + 1] = y - ground * size * H * .1; dots[o + 2] = base * depth * (rise ? mix(1, 1.6, ground) : 1) * dim; dots[o + 3] = d.glow * 1.25;
      for (let i = 0; i < 3; i++) dots[o + 4 + i] = mix(ink[i], ink2[i], d.hue); dots[o + 7] = 1;
      for (let i = 0; i < 8; i++) bins[i] += Math.min(d.glow, 1.6) * Math.exp(-((i - near) ** 2) * .11);
    }
    if (S.home && ground > .02) {
      const shown = down && stage.page.shown ? stage.page.shown(d, t) : 1; if (shown < .01) continue;
      const o = nb++ * 8, z = size * mix(.35, 1, ground) * H, l = Math.min(1.1, before[near | 0]) * .55;
      bodies[o] = x; bodies[o + 1] = y - z * .22 - (1 - shown) * z * .5; bodies[o + 2] = z; bodies[o + 3] = Math.min(1, ground * 1.4) * shown;
      bodies[o + 4] = ink[0] * l; bodies[o + 5] = ink[1] * l; bodies[o + 6] = ink[2] * l;
    }
  }
  for (let i = 0; i < 8; i++) before[i] = bins[i] = 1.15 * (1 - Math.exp(-bins[i] / 125)) * (1 - stage.day) * (S.lamp || 1);
  const depth = (S.water === 1 ? (v.h - v.foot * 1.25) / v.h - v.horizon : (S.water - v.cut - S.hor) * v.ph / v.h) * .97;
  sky.draw({
    dark: ka || `${stage.scene}-dark`, other: kb || `${stage.scene}-dark`, k: kk || 0, lit: `${stage.scene}-lit`, mask: S.mask,
    frame: [v.x * dpr, v.y * dpr + lift * H, v.pw * dpr, v.ph * dpr], hor: S.hor, band: S.band, cut: v.cut, foot: v.foot * dpr, up: stage.tilt,
    fold: Math.max(1, (v.horizon - v.mid + stage.reach) / Math.max(.05, depth)), turn: -slide, time: t, bins, color: ink,
    top: stage.grad[0], low: stage.grad[1], snow: (S.snow || 0) * (1 - stage.tilt * .4), moon: [stage.moon[0] * dpr, (stage.moon[1]) * dpr + lift * H * .12, stage.moon[2] * dpr, stage.moon[3]], phase: stage.moonPhase,
    day: stage.day, dots, nDots: nd, bodies, nBodies: nb,
  });
  stage.page.after?.(t);
}
export async function open(canvas) {
  stage.canvas = canvas; stage.desk = 112;
  stage.sky = await makeSky(canvas, Math.min(innerWidth, innerHeight) < 700);
  return !!stage.sky;
}
export function run() { last = performance.now(); requestAnimationFrame(frame); }
