// milieu de chaque plan (pour contact.sh) : node mids.mjs [fraction]
import { createRequire } from 'module'; import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = await serve(8771), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.error(m.text()));
await p.goto('http://localhost:8771/index.html?w=54&h=96'); await p.waitForFunction('window.ready', null, { timeout: 60000 });
const [t, e] = await p.evaluate(() => [window.shotTimes, window.END]), f = +(process.argv[2] || 0.55);
console.error('plans', t.length, 'fin', e, 'durées min/max', ...[Math.min, Math.max].map(g => g(...t.map((x, i) => (t[i + 1] ?? e) - x)).toFixed(2)));
console.log(t.map((x, i) => (x + ((t[i + 1] ?? e) - x) * f).toFixed(2)).join(' ')); await b.close(); s.close();
