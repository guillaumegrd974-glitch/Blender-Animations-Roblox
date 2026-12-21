// rend quelques images clés pour vérification : node preview.mjs out.jpg w h t1 t2 ...
import { createRequire } from 'module'; import fs from 'fs'; import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [,, out, w, h, ...ts] = process.argv;
const s = await serve(+(process.env.PORT||8766)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 200, height: 200 } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
await p.goto(`http://localhost:${process.env.PORT||8766}/index.html?w=${w}&h=${h}`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
let i = 0;
for (const t of ts) { const t0 = Date.now(); const d = await p.evaluate(t => window.renderAt(t), +t); fs.writeFileSync(out.replace('.jpg', `_${String(i++).padStart(2, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); console.log(t, Date.now() - t0, 'ms'); }
await b.close(); s.close();
