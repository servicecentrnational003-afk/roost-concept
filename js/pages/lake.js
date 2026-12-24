// The first screen: one sky, two words.
import { stage, form, murmur, clamp, calm, N, COLORS, rgb } from '../stage.js';
import { lay, clean } from '../words.js';

const $ = s => document.querySelector(s);
let theta, goal, face, held, cloud, story, touched, A, B, dial, hint, count, hintTimer, shown;

function say(text, ms = 0) { clearTimeout(hintTimer); if (text) hint.textContent = text; hint.classList.toggle('on', !!text); if (ms) hintTimer = setTimeout(() => say(''), ms); }
function at(q, t, out) {
  const v = stage.goal, u = cloud.unit, c = Math.cos(theta), s = Math.sin(theta), near = Math.sin(theta * 2) ** 2;
  const x = (q[0] * c + q[2] * s) * u, z = (q[2] * c - q[0] * s) * u, k = 1 / (1 - z * .48 * near);
  out[0] = v.off + x * k; out[1] = v.mid - q[1] * u * k + z * .08 * near; out[2] = z * near * .75;
}
function compose(quick) {
  const v = stage.goal, spot = [0, 0, 0];
  cloud = lay(stage.words, v); stage.reach = cloud.unit * 6.5;
  form(cloud.points.map(q => { at(q, 0, spot); return [spot[0], spot[1]]; }), { quick, spacing: cloud.unit * cloud.step });
  const n = cloud.points.length; stage.need = n;
  hint.style.top = Math.round((v.mid + cloud.unit * 7) * v.h) + 'px'; hint.style.left = Math.round(v.w / 2 + v.off * v.h) + 'px';
  count.textContent = n ? `${n} drones in the air, ${N - n} on the grass` : 'All 600 drones are on the grass';
}
function stand(side, snap = true) {
  face = side; if (snap) goal = side * Math.PI / 2;
  document.querySelectorAll('.side').forEach(l => l.classList.toggle('now', +l.dataset.side === side));
  dial.setAttribute('aria-valuetext', side ? 'On the water' : 'On the lawn');
}
function act() { if (touched) return; touched = true; story.forEach(clearTimeout); if (stage.drones.some(d => d.job === 'flock') || !cloud) compose(); }
const link = () => location.href.split('#')[0] + '#' + new URLSearchParams({ lawn: stage.words[0], water: stage.words[1], light: stage.tint });
const keep = () => history.replaceState(history.state, '', link());
function type(i, el) {
  act(); const raw = el.value.toUpperCase().replace(/\s+/g, ' ').trimStart(), ok = clean(el.value);
  if (ok !== raw) say('The drones have not learned that sign yet', 2600); else if (hint.textContent.startsWith('Drag')) say('');
  if (ok !== el.value) { const c = el.selectionStart; el.value = ok; el.setSelectionRange(c, c); }
  stage.words[i] = ok; if (face !== i) stand(i); compose(true); keep();
}
function drag(el, per, sig) {
  el.addEventListener('pointerdown', e => { if (e.button) return; act(); el.setPointerCapture(e.pointerId); held = { x: e.clientX, th: theta, moved: false }; el.classList.add('held'); }, sig);
  el.addEventListener('pointermove', e => {
    if (!held) return; const dx = e.clientX - held.x; if (Math.abs(dx) > 4) held.moved = true;
    const v = held.th + dx / per() * Math.PI / 2, over = v < 0 ? v : Math.max(0, v - Math.PI / 2);
    goal = v - over + over * .12; stand(goal > Math.PI / 4 ? 1 : 0, false);
  }, sig);
  const up = e => {
    if (!held) return; const h = held, dx = e.clientX - h.x; held = null; el.classList.remove('held');
    stand(h.moved ? (Math.abs(dx) > per() * .16 ? (dx > 0 ? 1 : 0) : (h.th > Math.PI / 4 ? 1 : 0)) : el === dial ? 1 - face : face);
    if (h.moved) say('');
  };
  el.addEventListener('pointerup', up, sig); el.addEventListener('pointercancel', up, sig);
}
export function paint(i) {
  stage.tint = i; stage.inkTo = rgb(COLORS[i][1]); document.documentElement.style.setProperty('--led', COLORS[i][1]);
  const r = document.querySelectorAll('.lights input')[i]; if (r) r.checked = true;
}

export default {
  scene: 'lake',
  mount(first, sig) {
    [A, B, dial, hint, count] = ['#a', '#b', '#dial', '#hint', '#count'].map($);
    theta = goal = 0; held = null; cloud = null; story = []; touched = false; shown = -1;
    COLORS.forEach(([name, c], i) => {
      const l = document.createElement('label'); l.title = name; l.innerHTML = `<input type="radio" name="light" aria-label="${name}" style="--c:${c}">`;
      l.firstChild.addEventListener('change', () => { act(); paint(i); keep(); }, sig); $('.lights').append(l);
    });
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.has('lawn') || h.has('water')) stage.words = [h.get('lawn') || '', h.get('water') || ''].map(w => clean(w).slice(0, 12));
    paint(h.has('light') ? clamp(parseInt(h.get('light'), 10) || 0, 0, COLORS.length - 1) : stage.tint); if (first) stage.ink = stage.inkTo.slice();
    A.value = stage.words[0]; B.value = stage.words[1]; stand(0);
    [A, B].forEach((el, i) => {
      el.addEventListener('input', () => type(i, el), sig);
      el.addEventListener('focus', () => { act(); stand(i); el.select(); }, sig);
      el.addEventListener('keydown', e => { if (e.key === 'Enter') el.blur(); }, sig);
    });
    addEventListener('keydown', e => {
      if (e.target.matches('.side input') || e.ctrlKey || e.metaKey || e.altKey) return;
      const radio = e.target.type === 'radio', link = e.target.closest?.('a, button');
      if (!radio && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { act(); stand(e.key === 'ArrowRight' ? 1 : 0); e.preventDefault(); }
      else if (e.key.length === 1 && e.key !== ' ' && !link) (face ? B : A).focus();        // the key itself lands in the field
    }, sig);
    $('#share').addEventListener('click', async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(link()); b.textContent = 'Link copied'; } catch { keep(); b.textContent = 'Link is in the address bar'; }
      setTimeout(() => { b.textContent = 'Copy this sky'; }, 2200);
    }, sig);
    drag(stage.canvas, () => Math.min(520, innerWidth * .55), sig); drag(dial, () => 108, sig);

    const later = (f, s) => story.push(setTimeout(f, s * 1000));
    if (calm) { compose(); say('Type your own words, or drag the sky'); return; }
    if (first) { murmur(d => .3 + Math.abs(d.col - 24.5) * .035 + (12 - d.row) * .05 + Math.random() * .25); later(compose, 6); later(() => stand(1), 10.2); later(() => say('Drag the sky to walk round it, or type your own words'), 13.6); }
    else { compose(); later(() => say('Drag the sky to walk round it, or type your own words'), 5); }
  },
  unmount() { story.forEach(clearTimeout); clearTimeout(hintTimer); stage.turn = 0; stage.canvas.classList.remove('held'); },
  resize() { if (cloud) compose(true); },
  tick(t, dt) {
    theta += (goal - theta) * (1 - Math.exp(-dt * (held ? 16 : calm ? 99 : 2.6))); if (Math.abs(goal - theta) < 1e-4) theta = goal;
    stage.turn = theta / (Math.PI / 2);
    const deg = theta * 180 / Math.PI; if (Math.abs(deg - shown) < .05) return; shown = deg;
    const a = Math.PI * (1 - deg / 90), you = $('#you'); if (!you) return;
    you.setAttribute('cx', 66 + 54 * Math.cos(a)); you.setAttribute('cy', 64 - 54 * Math.sin(a)); dial.setAttribute('aria-valuenow', Math.round(deg));
  },
  figure(d, t, out) { const q = cloud.points[d.slot]; if (!q) return; at(q, t, out); out[0] += .0012 * Math.sin(t * 1.3 + d.seed); out[1] += .0014 * Math.sin(t * 1.7 + d.seed * 3); },
};
