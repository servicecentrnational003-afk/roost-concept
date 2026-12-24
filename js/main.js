// Opens the sky once and changes pages under it.
import { stage, open, run, arrive, travel, measure } from './stage.js';
import { write } from './letters.js';
import lake, { paint } from './pages/lake.js';
import shows from './pages/shows.js';
import night from './pages/night.js';
import book from './pages/book.js';

const $ = s => document.querySelector(s), pages = { lake, shows, night, book };
let live, off;
const wait = ms => new Promise(r => setTimeout(r, ms));
const sceneOf = p => (typeof p.scene === 'function' ? p.scene() : p.scene);

function begin(first) {
  const name = document.body.dataset.page; off = new AbortController(); live = pages[name];
  document.querySelectorAll('.links a').forEach(a => { if (a.dataset.to === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (!first) travel(sceneOf(live)); stage.page = live; live.mount(first, { signal: off.signal });
}
async function turnTo(url, push) {
  const html = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
  document.body.classList.add('leaving');
  let doc; try { [doc] = await Promise.all([html, wait(260)]); } catch { location.href = url; return; }
  doc = new DOMParser().parseFromString(doc, 'text/html');
  live.unmount?.(); off.abort();
  if (push) history.pushState({}, '', url);
  document.title = doc.title; $('header h1').innerHTML = doc.querySelector('header h1').innerHTML;
  document.querySelectorAll('.stay').forEach(e => e.remove()); $('main').replaceWith(...doc.querySelectorAll('main, .stay'));
  document.body.dataset.page = doc.body.dataset.page; scrollTo(0, 0); measure(); begin(false);
  setTimeout(() => document.body.classList.remove('leaving'), 700);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-to]'); if (!a || !live || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault(); if (document.body.classList.contains('leaving') || (a.dataset.to === document.body.dataset.page)) return; turnTo(a.getAttribute('href'), true);
});
let here = location.pathname;
addEventListener('popstate', () => { if (location.pathname !== here) turnTo(location.href, false); here = location.pathname; });
document.addEventListener('click', () => setTimeout(() => { here = location.pathname; }, 400));

(async () => {
  const { dots, width } = write('ROOST', 1.75);
  $('#logo').innerHTML = `<svg viewBox="${-width / 2 - .7} -5.7 ${width + 1.4} 11.4" aria-hidden="true">${dots.map(d => `<circle cx="${d[0].toFixed(2)}" cy="${(-d[1]).toFixed(2)}" r=".62"/>`).join('')}</svg>`;
  history.scrollRestoration = 'manual';
  const canvas = $('#sky'), first = pages[document.body.dataset.page];
  let ok = false; try { ok = await open(canvas); if (ok) await arrive(sceneOf(first)); } catch (e) { ok = false; console.error(e); }
  if (!ok) { document.body.classList.add('still'); return; }
  paint(stage.tint);
  let w = innerWidth, h = innerHeight;
  addEventListener('resize', () => { const real = innerWidth !== w || Math.abs(innerHeight - h) > 110; if (!real) return; w = innerWidth; h = innerHeight; measure(); live.resize?.(); });
  begin(true); canvas.classList.add('on'); run();
})();
if (location.hostname === 'localhost') window.roost = { stage, turnTo };
