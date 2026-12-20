// Opens every view of every product at three sizes and checks it: npm test --prefix JSON
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../JSON/package.json', import.meta.url))('playwright-core');
const root = new URL('../../', import.meta.url), P = ['graftline', 'dhifaf', 'halfword', 'wingnote', 'quayshift', 'noonmark', 'underfoot', 'flapline', 'markwell', 'whumpf'], bad = [];
for (const d of ['css/', 'js/src/']) for (const f of readdirSync(new URL(d, root))) if (/gradient\(|createLinearGradient|createRadialGradient/.test(readFileSync(new URL(d + f, root), 'utf8'))) bad.push(`${d + f}: gradient`);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const look = () => {
  const out = [], seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 2, cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; }, lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const name = e => (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || e.title || e.querySelector('img')?.alt || '').trim(), id = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className?.baseVal ?? e.className).split(' ')[0]} "${name(e).slice(0, 24)}"`;
  if (document.documentElement.scrollWidth > innerWidth) out.push('scrolls sideways by ' + (document.documentElement.scrollWidth - innerWidth));
  if (![...document.querySelectorAll('p,small,span')].some(e => e.textContent.trim() === '© Dhia Eddine Saied — All Rights Reserved' && seen(e))) out.push('copyright not visible');
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id); new Set(ids.filter((x, i) => ids.indexOf(x) !== i)).forEach(x => out.push('double id ' + x));
  document.querySelectorAll('a,button,input,select,textarea').forEach(e => { if (!seen(e) || e.classList.contains('skip')) return; if (!name(e)) out.push('no name: ' + id(e)); const r = e.getBoundingClientRect(); if (r.height < 24 || r.width < 24) { if (!e.closest('p,footer,aside,nav') && e.type !== 'checkbox' && e.type !== 'radio') out.push(`small target ${r.width | 0}x${r.height | 0}: ` + id(e)); } });
  document.querySelectorAll('img:not([alt])').forEach(e => out.push('no alt: ' + e.src)); if (document.querySelectorAll('h1').length === 0) out.push('no h1');
  const w = document.createTreeWalker(document.body, 4), done = new Set(); while (w.nextNode()) {
    const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || done.has(e) || !seen(e) || e.closest('.sr,.skip,svg,script,:disabled,[aria-hidden=true],.sub')) continue; done.add(e); let n = e, bg = null, over = false; while (n) { const s = getComputedStyle(n), c = rgb(s.backgroundColor); if (c[3] > 250) { bg = c; break; } if (c[3] > 5 || s.position === 'absolute' && n.parentElement?.querySelector(':scope>.stage')) over = true; n = n.parentElement; }
    if (over) continue; bg ||= [255, 255, 255]; const s = getComputedStyle(e), f = rgb(s.color), a = lum(f.slice(0, 3)), z = lum(bg.slice(0, 3)), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), px = parseFloat(s.fontSize), big = px >= 24 || px >= 18.6 && +s.fontWeight >= 700; if (k < (big ? 3 : 4.5)) out.push(`contrast ${k.toFixed(2)}: ${id(e)}`); if (px < 12.9) out.push(`text ${px}px: ${id(e)}`);
  } return [...new Set(out)];
};
let count = 0; const todo = ['', ...P];
const work = async () => { for (let s; (s = todo.shift()) !== undefined;) {
  for (const [w, h] of [[1440, 900], [820, 1100], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), say = m => bad.push(`${s || 'home'} ${w}${at}: ${m}`); let at = ''; p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && say(m.text().slice(0, 160))); p.on('pageerror', e => say(e.message));
    await p.goto(new URL(s ? `${s}/index.html` : 'index.html', root).href); await p.waitForTimeout(700); await p.evaluate(() => { window.print = () => {}; HTMLAnchorElement.prototype.click = () => {}; });
    for (const v of await p.$$eval('[data-view]', e => e.map(x => x.dataset.view)).then(v => v.length ? v : [''])) {
      at = v && '#' + v; if (v) { await p.evaluate(v => location.hash = v, v); await p.waitForTimeout(250); } (await p.evaluate(look)).forEach(say); count++;
      if (w === 1440 && v) { await p.evaluate(v => { const n = document.querySelectorAll(`[data-view="${v}"] button`).length; for (let i = 0; i < n; i++) { const x = document.querySelectorAll(`[data-view="${v}"] button`)[i]; if (x && !x.disabled) x.click(); } document.querySelectorAll(`[data-view="${v}"] input[type=range]`).forEach(r => { for (const q of [r.min, r.max]) { r.value = q; r.dispatchEvent(new Event('input', { bubbles: true })); } }); }, v); await p.waitForTimeout(150); if (await p.evaluate(v => location.hash !== '#' + v, v)) await p.evaluate(v => location.hash = v, v); await p.waitForTimeout(120); (await p.evaluate(look)).forEach(m => say('after use, ' + m)); }
    } await p.close();
  }
} };
await Promise.all(Array.from({ length: 6 }, work));
await b.close(); console.log(`${count} screens checked, ${bad.length} problems`); console.log([...new Set(bad)].sort().join('\n')); process.exitCode = bad.length ? 1 : 0;
