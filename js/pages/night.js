// One evening on one field, from the van to the last landing. The page scrolls through the hours.
import { stage, form, murmur, land, clamp, mix, soft, calm, TAU } from '../stage.js';
import { lay } from '../words.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const HOURS = [960, 1050, 1185, 1256, 1275, 1290], LIMIT = 22;
let s, state, cloud, wind, blow, step;

const say = m => { const h = Math.floor(m / 60) % 12 || 12; return `${h}:${String(Math.floor(m % 60)).padStart(2, '0')} pm`; };
function number(quick) {
  const v = stage.goal; cloud = lay([`${wind} MPH`, ''], v, { tall: .2, share: .52, room: v.small ? .86 : .52 }); stage.reach = cloud.unit * 6.5;
  form(cloud.points.map(q => [v.off * .4 + q[0] * cloud.unit, v.mid + .01 - q[1] * cloud.unit]), { quick, spacing: cloud.unit * cloud.step, down: 'home' });
}
function want() {
  const next = s < 3.5 ? 'down' : s < 4.5 ? 'flock' : wind > LIMIT ? 'wait' : 'number'; if (next === state) return;
  const was = state; state = next;
  if (next === 'down' || next === 'wait') land(); else if (next === 'flock') murmur(d => (was === 'down' ? (59 - Math.floor((d.row * 50 + d.col) / 10)) * .022 : 0) + Math.random() * .3); else number();
}
function gust(first) {
  wind = +$('#wind').value; const up = wind <= LIMIT;
  $('#blow').textContent = wind <= 14 ? 'Calm enough. We fly.' : up ? 'We fly, with wider gaps between the drones.' : 'Above 22 mph we stay down and move your night at no charge.';
  $('#wind').setAttribute('aria-valuetext', `${wind} miles per hour. ${$('#blow').textContent}`);
  if (first) return; const was = state; want(); if (state === 'number' && was === 'number') number(true);
}
function read() {
  s = clamp(scrollY / innerHeight, 0, 5); const i = Math.min(4, Math.floor(s)), m = mix(HOURS[i], HOURS[i + 1], soft(.15, .85, s - i));
  $('#clock').textContent = say(m); const k = Math.round(s);
  if (k !== step) { step = k; $$('.copy article').forEach((a, j) => { a.classList.toggle('on', j === k); a.inert = j !== k; }); }
  stage.base = m < 1215 ? ['field-day', 'field-dusk', soft(1110, 1212, m)] : ['field-dusk', 'field-dark', soft(1216, 1256, m)];
  stage.dayTo = 1 - soft(1140, 1250, m); want();
}

export default {
  scene: 'field',
  mount(first, sig) {
    s = 0; state = 'down'; step = -1; blow = 0; cloud = null; $('#wind').value = 9; gust(true); read(); if (state === 'down') land(); stage.reach = .3;
    addEventListener('scroll', read, { passive: true, ...sig }); $('#wind').addEventListener('input', () => gust(), sig);
  },
  unmount() { stage.dayTo = 0; },
  resize() { read(); if (state === 'number') number(true); },
  tick(t, dt) { blow += (wind - blow) * (1 - Math.exp(-dt * 2)); },
  shown(d, t) { const n = 59 - Math.floor((d.row * 50 + d.col) / 10); return soft(0, 1, (s - .42) * 75 - (59 - n)); },          // laid out from the far end towards us
  led(d, t) {                                                                                                  // the check before the start
    const k = soft(2.55, 2.9, s) * (s < 3.6 ? 1 : 0); if (!k) return 0; const n = Math.floor((d.row * 50 + d.col) / 10); return k * (.10 + 1.1 * Math.max(0, Math.sin(t * 2.2 - n * .14)) ** 6);
  },
  figure(d, t, out) {
    const q = cloud?.points[d.slot]; if (!q) return; const v = stage.goal, k = (blow / LIMIT) ** 2, x = q[0] * cloud.unit, y = q[1] * cloud.unit, g = calm ? 0 : 1;
    out[0] = v.off * .4 + x + g * k * (.012 * Math.sin(t * 1.3 + x * 3) + .008 * Math.sin(t * 3.1 + x * 8 + y * 9) + .004 * Math.sin(t * 9 + d.seed)) + k * .012;
    out[1] = v.mid + .01 - y + g * k * (.007 * Math.sin(t * 2.3 + x * 6) + .004 * Math.cos(t * 8 + d.seed * 2)) + .001 * Math.sin(t * 1.7 + d.seed * 3);
  },
};
