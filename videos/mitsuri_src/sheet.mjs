import { createRequire } from 'module'; import fs from 'fs'; import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [,, out, spec] = process.argv;
const s = await serve(8770); const b = await chromium.launch(); const p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:8770/sheet.html#${encodeURIComponent(spec)}`); await p.waitForFunction('window.done', null, { timeout: 30000 });
const d = await p.evaluate(() => window.done); fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await b.close(); s.close();
