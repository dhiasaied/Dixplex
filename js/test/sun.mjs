// Checks Noonmark's sun against known noon heights, and lists dates that fit the clip.
const LAT = 38.708, LON = -9.137, D = Math.PI / 180;
const dst = n => n >= 89 && n < 299; // Portugal in 2025, from 30 March to 26 October
function sun(n, min) {
  const utc = min - (dst(n) ? 60 : 0), g = 2 * Math.PI / 365 * (n - 1 + (utc / 60 - 12) / 24);
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const ha = ((utc + eq + 4 * LON) / 4 - 180) * D, el = Math.asin(Math.sin(LAT * D) * Math.sin(de) + Math.cos(LAT * D) * Math.cos(de) * Math.cos(ha));
  const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(LAT * D) - Math.tan(de) * Math.cos(LAT * D)) + Math.PI;
  return { el, az, v: [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)] }; // x east, z south
}

const noon = (n) => Math.max(...Array.from({ length: 1440 }, (_, i) => sun(n, i).el)) / D;
console.log('Lisbon noon height, expected 74.7, 27.9, 51.3 near:', noon(172).toFixed(1), noon(355).toFixed(1), noon(79).toFixed(1));
const T = sun(287, 910), L = 9.4 / Math.tan(T.el); console.log('clip sun', (T.az / D).toFixed(1), (T.el / D).toFixed(1), 'shadow', L.toFixed(2));
const ok = new Set(); for (let n = 1; n < 366; n++) for (let m = 480; m < 1140; m += 5) { const p = sun(n, m); if (p.el > .05 && Math.abs((p.az - T.az) / D) < 1.8 && Math.abs(9.4 / Math.tan(p.el) - L) < .36) ok.add(new Date(Date.UTC(2025, 0, n)).toISOString().slice(5, 10)); } console.log([...ok].join(' '));
