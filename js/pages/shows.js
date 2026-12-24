// Three places, three pictures that answer the hand.
import { stage, form, travel, clamp, mix, soft, calm, TAU, N } from '../stage.js';
import { guitar, martin, flake, STRING } from '../figures.js';
import { wake, pluck } from '../sound.js';

const $$ = s => [...document.querySelectorAll(s)];
const ORDER = ['river', 'farm', 'snow'], NOTES = [98, 123.47, 146.83, 196, 246.94, 392];
const hand = { x: 0, y: 0, on: false, down: false, t: -99 };
let now, G, notes, B, birds, arms, own, spin, sway, timers, fresh;

const G_ = () => { const v = stage.goal; return { s: Math.min(v.horizon * .66, v.wide * (v.small ? .92 : v.wide < 1.7 ? .64 : .74) / 3.0), a: .10, cx: v.small ? 0 : v.wide < 1.7 ? .11 : v.off * .45, cy: v.mid - .014 }; };
const show = {
  river: {
    enter() {
      G = guitar(); notes = NOTES.map(() => ({ t: -99, a: 0 })); const g = G_(); stage.reach = g.s * .75;
      form(G.map(q => { const o = [0, 0]; put(q.x, q.y, 0, g, 0, o); return o; }), { spacing: g.s * .038 });
      timers.push(setTimeout(() => { if (now === 0) for (let i = 0; i < 6; i++) timers.push(setTimeout(() => ring(i, .7), i * 90)); }, calm ? 100 : 4300));
    },
    figure(d, t, out) {
      const q = G[d.slot]; if (!q) return; const g = G_(), turn = calm ? 0 : .16 * Math.sin(t * .5); let y = q.y;
      if (q.string !== undefined) { const n = notes[q.string], e = t - n.t, a = n.a * Math.exp(-e * 1.9); y += a * .055 * Math.sin(Math.PI * q.f) * Math.sin(e * 38 + q.string); out[3] = 1; out[4] = .62 + a * 1.9 * Math.sin(Math.PI * q.f); }
      const z = put(q.x, y, turn, g, t, out); out[2] = z; if (q.string === undefined) { out[3] = 0; out[4] = .85; }
      out[0] += .0010 * Math.sin(t * 1.3 + d.seed); out[1] += .0011 * Math.sin(t * 1.7 + d.seed * 3);
    },
    move(p, q) {
      const g = G_(), local = r => { const x = (r.x - g.cx) / g.s, y = -(r.y - g.cy) / g.s, c = Math.cos(-g.a), s = Math.sin(-g.a); return [x * c - y * s + .22, x * s + y * c]; };
      const [ax, ay] = local(p), [bx, by] = local(q); if (Math.max(ax, bx) < -.95 || Math.min(ax, bx) > 1.32) return;
      const hits = []; for (let i = 0; i < 6; i++) { const a = ay - STRING.y(i, clamp(ax, -.74, 1.3)), b = by - STRING.y(i, clamp(bx, -.74, 1.3)); if (a * b < 0) hits.push(i); }
      if (by > ay) hits.reverse(); const force = clamp(Math.hypot(bx - ax, by - ay) * 2.2, .35, 1);
      hits.forEach((i, k) => ring(i, force, hand.down, k * 18));
    },
  },
  farm: {
    enter() {
      B = martin(); const v = stage.goal; stage.reach = .28;
      birds = [0, 1].map(i => ({ x: v.off + (i ? .2 : -.2), y: v.mid + (i ? .04 : -.02), vx: i ? -.2 : .2, vy: 0, dir: i ? Math.PI : 0, ph: i * 1.9 }));
      const o = [0, 0, 0, 0, 1]; form([0, 1].flatMap(i => B.map((_, k) => { bird(birds[i], B[k], 0, o); return [o[0], o[1]]; })), { spacing: .012 });
    },
    tick(t, dt) {
      const v = stage.goal, lead = hand.on && t - hand.t < 5 && hand.y < v.horizon + .08 && hand.y > .09;
      birds.forEach((b, i) => {
        const a = t * (i ? .62 : .5) + i * 2.6, W = Math.min(v.wide * .33, .62);
        let tx = v.off * .5 + W * Math.sin(a), ty = v.mid + v.horizon * .20 * Math.sin(a * 2 + i);
        if (lead) { tx = hand.x + (i ? .34 : .06) * Math.cos(t * 1.1 + i * 3); ty = hand.y + (i ? .16 : .05) * Math.sin(t * 1.1 + i * 3); }
        const pull = lead ? 3.4 : 2.2, sp0 = Math.hypot(b.vx, b.vy) || .01, o = birds[1 - i], gx = b.x - o.x, gy = b.y - o.y, gap = Math.hypot(gx, gy) || .01, room = v.small ? .24 : .40;
        if (gap < room) { const f = (room - gap) * 9 * dt / gap; b.vx += gx * f; b.vy += gy * f; }
        b.vx += clamp((tx - b.x) * pull - b.vx * 1.5, -1.1, 1.1) * dt; b.vy += clamp((ty - b.y) * pull - b.vy * 1.5, -.9, .9) * dt;
        if (b.y > v.horizon - .10) b.vy -= dt * 1.4; if (b.y < (v.small ? .22 : .07)) b.vy += dt * (v.small ? 2.4 : 1.4);
        const sp = Math.hypot(b.vx, b.vy), k = clamp(sp, .10, .62) / (sp || 1); b.vx *= k; b.vy *= k;
        b.x += b.vx * dt; b.y += b.vy * dt; b.ph += dt * (5.2 + (b.vy < 0 ? 4 : 0) + sp0 * 3); const go = Math.atan2(-b.vy, b.vx), da = Math.atan2(Math.sin(go - b.dir), Math.cos(go - b.dir)); b.dir += da * (1 - Math.exp(-dt * 3.2));
      });
    },
    figure(d, t, out) { const b = birds[d.slot < B.length ? 0 : 1], q = B[d.slot % B.length]; if (!q) return; bird(b, q, t, out); out[3] = d.slot < B.length ? 0 : .55; },
  },
  snow: {
    enter() { own = null; spin = 0; sway = 1; arms = flake(); lay(false); note(''); },
    tick(t, dt) { const still = hand.down || (own && t - hand.t < 1.2); if (!still) spin += dt * .07; sway += ((still ? 0 : 1) - sway) * (1 - Math.exp(-dt * 5)); },
    figure(d, t, out) { const q = arms[d.slot]; if (!q) return; const z = polar(q, t, out); out[2] = z; out[4] = .85 + .35 * Math.sin(t * 1.4 - q[0] * 5); out[3] = 0; },
    down(p) { if (!own) { own = []; arms = []; stage.drones.forEach(d => { d.slot = -1; }); note('Keep drawing'); } this.move(p, p); },
    move(p, q) {
      if (!hand.down || !own) return; const k = F_(), n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / k.s / .03)); let added = false;
      for (let i = 1; i <= n; i++) {
        const x = (mix(p.x, q.x, i / n) - k.cx) / k.s, y = -(mix(p.y, q.y, i / n) - k.cy) / k.s, r = Math.hypot(x, y); if (r > 1.25 || r < .04) continue;
        let a = ((Math.atan2(y, x) - spin) % (TAU / 6) + TAU / 6) % (TAU / 6); if (a > TAU / 12) a = TAU / 6 - a;
        const c = [r * Math.cos(a), r * Math.sin(a)]; if (c[1] < .028) { c[1] = 0; }
        if (own.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < .058)) continue;
        if (all(own).length + (c[1] ? 12 : 6) > N) { note('All 600 are up. Start a new flake.'); break; }
        own.push(c); added = true;
      }
      if (added) { arms = all(own); lay(true); note(`${arms.length} drones, ${N - arms.length} left`); }
    },
  },
};
function put(x, y, turn, g, t, out) {
  const c = Math.cos(g.a), s = Math.sin(g.a); x -= .22; const X = x * c - y * s, Y = x * s + y * c, z = X * Math.sin(turn) * .5, k = 1 / (1 - z * .45);
  out[0] = g.cx + X * Math.cos(turn) * g.s * k; out[1] = g.cy - Y * g.s * k; return z;
}
function ring(i, a, loud, late = 0) { notes[i] = { t: stage.clock + late / 1000, a }; if (loud) setTimeout(() => pluck(NOTES[i], a), late); }
function bird(b, q, t, out) {                                 // seen from below, the way a martin crosses a yard
  const v = stage.goal, S = v.small ? .12 : Math.min(.175, v.horizon * .38), w = Math.abs(q[1]), side = Math.sign(q[1]), flap = q[2] ? .78 * Math.sin(b.ph - w * 1.25) + .10 : 0;
  const x = q[0] - (q[2] ? .10 * Math.sin(b.ph - .5) * w : 0), y = q[2] ? side * (.08 + (w - .08) * Math.cos(flap)) * .96 : q[1], z = q[2] ? (w - .08) * Math.sin(flap) : 0;
  const c = Math.cos(b.dir), n = Math.sin(b.dir), X = x * c - y * n, Y = x * n + y * c + z * .34, k = 1 / (1 - z * .10);
  out[0] = b.x + X * S * k; out[1] = b.y - Y * S * k; out[2] = z * .4; out[4] = .9;
}
const F_ = () => { const v = stage.goal; return { s: Math.min(v.horizon * (v.small ? .37 : .43), v.wide * .44), cx: v.small ? 0 : v.off * .45, cy: v.mid + (v.small ? .03 : .012) }; };
function polar(q, t, out) { const k = F_(), a = q[1] + spin, x = q[0] * Math.cos(a), y = q[0] * Math.sin(a), w = calm ? 0 : .55 * sway * Math.sin(t * .45), z = x * Math.sin(w), p = 1 / (1 - z * .22); out[0] = k.cx + x * Math.cos(w) * k.s * p; out[1] = k.cy - y * k.s * p; return z * .5; }
function all(pts) { const o = []; for (const [x, y] of pts) { const r = Math.hypot(x, y), a = Math.atan2(y, x); for (let i = 0; i < 6; i++) { o.push([r, a + i * TAU / 6]); if (y) o.push([r, -a + i * TAU / 6]); } } return o; }
function lay(quick) {
  if (!own) { arms = all(flake().map(([r, a]) => [r * Math.cos(a), Math.abs(a) < 1e-6 ? 0 : r * Math.sin(a)])); }
  const k = F_(), o = [0, 0]; stage.reach = k.s; form(arms.map(q => { polar(q, stage.clock, o); return [o[0], o[1]]; }), { quick, spacing: k.s * .058, down: 'dark' });
}
function note(text) { const n = document.querySelector('#flake'), b = document.querySelector('#again'); if (n) n.textContent = text; if (b) b.hidden = !own; }

function pick(i) {
  if (i === now) return; now = i; const key = ORDER[i]; timers.forEach(clearTimeout); timers = [];
  $$('.copy article').forEach((a, k) => { a.classList.toggle('on', k === i); a.inert = k !== i; });
  $$('.tabs a').forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  travel(key); show[key].enter();
}
const where = () => clamp(Math.round(scrollY / innerHeight), 0, 2);

export default {
  scene: () => ORDER[where()],
  mount(first, sig) {
    now = -1; timers = []; hand.on = hand.down = false;
    stage.ink2 = [1, .5, .16];
    const start = ORDER.indexOf(stage.scene), at = ['town', 'two', 'winter'].indexOf(location.hash.slice(1)); if (at > 0) scrollTo(0, at * innerHeight);
    pick(where());
    addEventListener('scroll', () => pick(where()), { passive: true, ...sig });
    const read = e => ({ x: (e.clientX - innerWidth / 2) / innerHeight, y: e.clientY / innerHeight });
    addEventListener('pointermove', e => {
      const p = { x: hand.x, y: hand.y }, q = read(e), was = hand.on; Object.assign(hand, q, { on: true, t: stage.clock });
      if (was && !stage.trip) show[ORDER[now]].move?.(p, q);
    }, sig);
    addEventListener('pointerdown', e => {
      if (e.target.closest('a, button, .desk')) return; Object.assign(hand, read(e), { on: true, down: true, t: stage.clock }); wake();
      if (!stage.trip) show[ORDER[now]].down?.(hand);
    }, sig);
    const up = e => { hand.down = false; if (e.pointerType !== 'mouse') hand.on = false; };
    addEventListener('pointerup', up, sig); addEventListener('pointercancel', up, sig);
    document.querySelector('#again').addEventListener('click', () => { own = null; lay(false); note(''); }, sig);
    $$('.tabs a').forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: i * innerHeight, behavior: 'instant' }); pick(i); }, sig));
    ORDER.forEach(k => stage.sky.need([`${k}-dark`, `${k}-lit`]));
  },
  unmount() { timers.forEach(clearTimeout); },
  resize() { scrollTo({ top: now * innerHeight, behavior: 'instant' }); if (ORDER[now] === 'river') show.river.enter(); else if (ORDER[now] === 'snow') lay(true); },
  tick(t, dt) { show[ORDER[now]].tick?.(t, dt); },
  figure(d, t, out) { show[ORDER[now]].figure(d, t, out); },
};
