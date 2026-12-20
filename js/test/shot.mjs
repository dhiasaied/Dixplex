// Quick look at pages side by side.
// node js/test/shot.mjs outDir "name|page|width|height|script" …
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../JSON/package.json', import.meta.url))('playwright-core');
const [dir, ...jobs] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all(jobs.map(async j => {
  const [name, url, w, h, js] = j.split('|'); // in scripts, set(id, value) moves a slider
  const p = await b.newPage({ viewport: { width: +w || 1440, height: +h || 900 } });
  p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && console.log(name, m.type(), m.text().slice(0, 300)));
  p.on('pageerror', e => console.log(name, 'PAGEERROR', e.stack.slice(0, 400)));
  await p.goto('file:///' + process.cwd().replace(/\\/g, '/') + '/' + url); await p.waitForTimeout(900);
  await p.evaluate(() => { window.set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; window.tap = q => document.querySelector(q).click(); });
  if (js) { console.log(name, JSON.stringify(await p.evaluate(js)) ?? ''); await p.waitForTimeout(1100); }
  const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (x > 0) console.log(name, 'OVERFLOW', x);
  await p.screenshot({ path: `${dir}/${name}.png`, fullPage: true }); await p.close();
}));
await b.close();
