// node alerte_spoiler.mjs dossier_sortie nb_images
import { createRequire } from 'module'; import fs from 'fs'; import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const [,, dir, n] = process.argv; fs.mkdirSync(dir, { recursive: true });
const s = await serve(8790), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8790/alerte_spoiler.html'); await p.waitForFunction('window.ready');
for (let i = 0; i < +n; i++) fs.writeFileSync(`${dir}/a${String(i).padStart(5, '0')}.jpg`, Buffer.from((await p.evaluate(t => window.draw(t), i / 30)).split(',')[1], 'base64'));
await b.close(); s.close();
