// Makes the pictures used on the home page: npm run covers --prefix JSON
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../JSON/package.json', import.meta.url))('playwright-core');
const root = new URL('../../', import.meta.url), b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all(['graftline', 'dhifaf', 'halfword', 'wingnote', 'quayshift', 'noonmark#shadow', 'underfoot', 'flapline', 'markwell', 'whumpf'].map(async n => {
  const [s, h = ''] = n.split('#'), p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(new URL(`${s}/index.html${h && '#' + h}`, root).href); await p.waitForTimeout(1800);
  await p.screenshot({ path: decodeURIComponent(new URL(`covers/${s}.jpg`, root).pathname).replace(/^\/(\w:)/, '$1'), type: 'jpeg', quality: 86 }); await p.close();
}));
await b.close();
