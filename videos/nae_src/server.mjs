import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
export function serve(port) {
  return new Promise(r => { const s = http.createServer((q, a) => {
    const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(p, (e, d) => { if (e) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); a.end(d); });
  }); s.listen(port, () => r(s)); });
}
