// The coming year as a line of lights: every light is one night, its height is the hour at which the sky is dark enough.
import { stage, form, clamp, mix, calm, price, money, N } from '../stage.js';
import { evening, moonAt, clock, minutes } from '../almanac.js';
import { lay } from '../words.js';

const $ = s => document.querySelector(s), MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], COUNT = 365, NIGHT = 9;
let nights, now, cloud, low, high, held, word;

function year() {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(Date.now()).split('-').map(Number), out = [];
  for (let i = 1; i <= COUNT; i++) {
    const q = new Date(Date.UTC(y, m - 1, d + i)), Y = q.getUTCFullYear(), M = q.getUTCMonth(), D = q.getUTCDate(), week = q.getUTCDay(), dark = evening(Y, M, D, NIGHT);
    let r = Math.sin(Y * 3 + M * 91.7 + D * 47.3) * 43758.5; r -= Math.floor(r);
    out.push({ Y, M, D, week, dark, min: minutes(dark), taken: r < (week === 6 ? .42 : week === 5 ? .26 : .05) || (M === 6 && D === 4) || (M === 11 && D === 31) });
  }
  return out;
}
const at = i => { const v = stage.goal, f = (nights[i].min - low) / (high - low); return [(i / (COUNT - 1) - .5) * v.wide * (v.small ? .90 : .88), mix(v.horizon - (v.small ? .10 : .075), v.small ? .24 : v.wide < 1.7 ? .175 : .125, f)]; };
function layout(quick) {
  const v = stage.goal, n = nights[now], arch = at(182)[1] < (at(0)[1] + at(364)[1]) / 2;
  cloud = lay([`${MON[n.M]} ${n.D}`, ''], v, { tall: .12, share: .24, room: v.small ? .50 : .34, most: N - COUNT });
  word = arch ? mix(at(182)[1], v.horizon - .05, v.small ? .84 : .56) : Math.min(at(0)[1], at(364)[1]) + .1;
  stage.reach = v.horizon - .3; const p = nights.map((_, i) => at(i)); cloud.points.forEach(q => p.push([q[0] * cloud.unit, word - q[1] * cloud.unit]));
  form(p, { quick, spacing: Math.min(cloud.unit * cloud.step, .011), down: 'dark' });
}
const long = n => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(Date.UTC(n.Y, n.M, n.D));
function moonWords(m) { const p = Math.round(m.lit * 100); return p < 3 ? 'no moon' : p > 97 ? `a full moon${m.alt > 0 ? '' : ', not up yet'}` : `a moon ${p}% lit${m.alt > 0 ? '' : ', below the hills'}`; }
function choose(i, quick = true, first) {
  i = clamp(Math.round(i), 0, COUNT - 1); if (nights[i].taken) { for (let k = 1; k < 40; k++) { if (nights[i + k] && !nights[i + k].taken) { i += k; break; } if (nights[i - k] && !nights[i - k].taken) { i -= k; break; } } }
  if (i === now && !first) return; now = i; const n = nights[i], m = moonAt(n.dark), v = stage.goal;
  $('#date').textContent = long(n); $('#sky-notes').textContent = `Dark enough at ${clock(n.dark)}, with ${moonWords(m)}.`; $('#night').value = i; $('#night').setAttribute('aria-valuetext', long(n));
  stage.moonTo = [v.w / 2 + clamp((m.az - 180) / 105, -1, 1) * v.w * .44, v.h * mix(v.horizon - .05, .09, clamp(m.alt / 72)), v.h * .030, m.alt > 0 ? .95 : 0]; stage.moonPhase = m.phase;
  layout(quick);
}
function cost() { const n = +$('#many').value; $('#many-is').textContent = `${n} drones`; $('#price').textContent = money(price(n)); $('#minutes').textContent = `for ${n < 200 ? 8 : n < 400 ? 11 : 13} minutes, with the crew, the insurance and the airspace paperwork`; }

export default {
  scene: 'boat',
  mount(first, sig) {
    nights = nights || year(); low = Math.min(...nights.map(n => n.min)); high = Math.max(...nights.map(n => n.min)); held = false; now = -1; stage.ink2 = [1, .42, .10];
    $('#many').value = clamp(Math.ceil((stage.need || 300) / 20) * 20, 100, 600); cost();
    let i = nights.findIndex((n, k) => k > 80 && n.week === 6 && !n.taken); choose(i < 0 ? 120 : i, false, true);
    $('#night').addEventListener('input', e => choose(+e.target.value), sig); $('#many').addEventListener('input', cost, sig);
    const to = e => { const v = stage.goal, x = (e.clientX - v.w / 2) / v.h / (v.wide * (v.small ? .90 : .88)) + .5; choose(x * (COUNT - 1)); };
    stage.canvas.addEventListener('pointerdown', e => { held = true; stage.canvas.setPointerCapture(e.pointerId); to(e); }, sig);
    stage.canvas.addEventListener('pointermove', e => { if (held) to(e); }, sig);
    for (const k of ['pointerup', 'pointercancel']) stage.canvas.addEventListener(k, () => { held = false; }, sig);
    for (const b of document.querySelectorAll('[data-by]')) b.addEventListener('click', () => { const by = +b.dataset.by; let k = now + by; while (nights[k]?.taken) k += by; if (nights[k]) choose(k); }, sig);
    const box = $('#ask'), f = $('#ask form');
    $('#open').addEventListener('click', () => {
      $('#ask-date').textContent = `${long(nights[now])}, ${$('#many-is').textContent}, ${$('#price').textContent}`;
      f.hidden = false; $('#done').hidden = true; const say = [...new Set(stage.words.filter(Boolean))].join(' / '); if (!f.words.value) f.words.value = say; box.showModal();
    }, sig);
    f.addEventListener('submit', e => { e.preventDefault(); f.hidden = true; $('#done').hidden = false; $('#done button').focus(); }, sig);
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-close]')) box.close(); }, sig);
  },
  unmount() { stage.moonTo = [...stage.moon.slice(0, 3), 0]; $('#ask')?.close?.(); },
  resize() { const i = now; now = -1; choose(i); },
  figure(d, t, out) {
    const i = d.slot;
    if (i < COUNT) { const p = at(i), n = nights[i], me = i === now; out[0] = p[0]; out[1] = p[1] + (calm ? 0 : .0012 * Math.sin(t * 1.5 + i * .16)) - (me ? .016 : 0); out[2] = me ? 1.5 : 0; out[4] = me ? 1.3 : n.taken ? .10 : .50 + .16 * Math.sin(t * 1.1 - i * .09); out[3] = me ? .8 : 0; return; }
    const q = cloud.points[i - COUNT]; if (!q) return; out[0] = q[0] * cloud.unit; out[1] = word - q[1] * cloud.unit + .0011 * Math.sin(t * 1.7 + d.seed * 3); out[3] = 0;
  },
};
