// A plucked string: a burst of noise going round a short loop.
let ac, wet; const cache = new Map();
export function wake() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
    wet = ac.createGain(); wet.gain.value = .5; const d = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = .31; f.gain.value = .34; lp.frequency.value = 1500;
    wet.connect(ac.destination); wet.connect(d); d.connect(lp); lp.connect(f); f.connect(d); f.connect(ac.destination); }           // the far bank answers
  if (ac.state === 'suspended') ac.resume();
}
function string(freq) {
  if (cache.has(freq)) return cache.get(freq);
  const sr = ac.sampleRate, n = Math.floor(sr * 2.8), buf = ac.createBuffer(1, n, sr), o = buf.getChannelData(0), len = Math.round(sr / freq), ring = new Float32Array(len);
  let s = 0; for (let i = 0; i < len; i++) { s = s * .45 + (Math.random() * 2 - 1) * .55; ring[i] = s; }
  const keep = freq < 120 ? .9975 : .9965; for (let i = 0, k = 0; i < n; i++) { const j = (k + 1) % len; o[i] = ring[k] * Math.min(1, (n - i) / 4000); ring[k] = (ring[k] + ring[j]) * .5 * keep; k = j; }
  cache.set(freq, buf); return buf;
}
export function pluck(freq, force) { if (!ac || ac.state !== 'running') return; const b = ac.createBufferSource(), g = ac.createGain(); b.buffer = string(freq); g.gain.value = .22 + force * .45; b.connect(g).connect(wet); b.start(); }
