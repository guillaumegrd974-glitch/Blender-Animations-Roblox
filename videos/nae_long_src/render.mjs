// node render.mjs startFrame endFrame outdir port
import { createRequire } from 'module'; import fs from 'fs'; import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [,, a, b, dir, port] = process.argv; const FPS = 30;
fs.mkdirSync(dir, { recursive: true });
const s = await serve(+port); const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 200, height: 200 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${port}/index.html?w=${process.env.VW||1920}&h=${process.env.VH||1080}`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
const t0 = Date.now();
for (let f = +a; f < +b; f++) {
  const out = `${dir}/f${String(f).padStart(5, '0')}.jpg`;
  if (fs.existsSync(out)) continue;
  const d = await p.evaluate(t => window.renderAt(t), f / FPS);
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  if (f % 100 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
console.log('DONE', a, b); await br.close(); s.close();
