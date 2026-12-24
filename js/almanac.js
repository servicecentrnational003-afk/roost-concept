// Sun and moon over Nashville. Good to a minute or two, which is all a show needs.
const LAT = 36.1627, LON = -86.7816, RAD = Math.PI / 180, DAY = 864e5, J0 = Date.UTC(2000, 0, 1, 12);
const days = ms => (ms - J0) / DAY, sin = d => Math.sin(d * RAD), cos = d => Math.cos(d * RAD);
function high(ra, dec, d) {                                             // altitude and azimuth in degrees
  const h = (280.46062 + 360.98564737 * d + LON - ra), alt = Math.asin(sin(LAT) * sin(dec) + cos(LAT) * cos(dec) * cos(h)) / RAD;
  const az = Math.atan2(-sin(h) * cos(dec), sin(dec) * cos(LAT) - cos(dec) * cos(h) * sin(LAT)) / RAD; return [alt, (az + 360) % 360];
}
function place(lon, lat) { const e = 23.4393; return [Math.atan2(sin(lon) * cos(e) - Math.tan(lat * RAD) * sin(e), cos(lon)) / RAD, Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) / RAD]; }
function sunLon(d) { const g = 357.529 + .98560028 * d; return 280.459 + .98564736 * d + 1.915 * sin(g) + .02 * sin(2 * g); }
export function sunHigh(ms) { const d = days(ms); return high(...place(sunLon(d), 0), d)[0]; }
export function moonAt(ms) {
  const d = days(ms), L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, D = 297.85 + 12.190749 * d, S = 357.529 + .98560028 * d;
  const lon = L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + .658 * sin(2 * D) - .186 * sin(S) - .114 * sin(2 * F), lat = 5.128 * sin(F) + .28 * sin(M + F);
  const phase = ((lon - sunLon(d)) % 360 + 360) % 360, [alt, az] = high(...place(lon, lat), d); return { phase: phase * RAD, lit: (1 - cos(phase)) / 2, alt: alt - .95 * cos(alt), az };
}
/** When the sun has gone down by so many degrees on the evening of a calendar day (y, m from 0, d). */
export function evening(y, m, d, below) {
  let a = Date.UTC(y, m, d, 18), b = Date.UTC(y, m, d + 1, 5); for (let i = 0; i < 28; i++) { const c = (a + b) / 2; if (sunHigh(c) > -below) a = c; else b = c; } return a;
}
const F = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
export const clock = ms => F.format(ms).replace(' AM', ' am').replace(' PM', ' pm').replace(/\u202f/g, ' ').replace('AM', 'am').replace('PM', 'pm');
const P = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: 'numeric', hour12: false });
export const minutes = ms => { const q = P.formatToParts(ms); return (+q.find(x => x.type === 'hour').value % 24) * 60 + +q.find(x => x.type === 'minute').value + (ms / 1000 % 60) / 60; };
