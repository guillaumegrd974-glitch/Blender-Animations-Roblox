import { renderer, camera, W, H, newScene, renderScene, camMove, overlay } from './engine.js';
const RED = /^(mensonge\.|abandonné|mort|corps\.|marteau,|effacé|impossible\.|disparu\.|mère\.|dix\.|vingt\.|cinquante|tremble|cauchemar\.|cours\.|tombe\.|silence|gorge\.|voix\.|voix|répond\.|répond|centaines|effacés\.|reconnaît|pas\.|dévorent|attrapent,|orsan|meurt\.|jamais\.|creux\.|yeux\.|bruit,|dévorent\.|silence\.|taire\.|cloche[.,]?|disparu|traîtresse\.|rentré\.|dizaines|crie|revoir\.|frère…|cent|trahi|enfant,?|elle\.|sonne[.,]?|foncent|vivant\.|sauvé\.|rien\.|autre|mère\.|suite|quarante|maro|lise|bastien|anouk|solenne|tiam|noms?\.|oublier\.|monstres\.|coups?|dehors\.|deux\.|ouvert\.|merci\.|grandi\.|rentrer\.|tues\.|non\.|tuer\.|couteau\.|l’inverse\.|peur\.|frère|éloigne\.|vide,|troisième|nom)$/i;
import { SHOTS, END } from './shots.js';

const out = document.createElement('canvas'); out.width = W; out.height = H;
const g = out.getContext('2d');
let words = [], chunks = [];
const fix = {};

function buildChunks(ws) {
  // fusionne les apostrophes / traits d'union
  const m = [];
  for (const w of ws) {
    let t = (fix[w.w] || w.w).replace(/"/g, '');
    if (m.length && /^[:;!?]$/.test(t)) { m[m.length - 1].w += '\u00a0' + t; m[m.length - 1].e = w.e; continue; }
    if (m.length && (t.startsWith("'") || t.startsWith('-'))) { m[m.length - 1].w += t.replace("'", '’'); m[m.length - 1].e = w.e; continue; }
    m.push({ w: t, s: w.s, e: w.e });
  }
  for (const x of m) x.w = x.w.replace("'", '’');
  const ch = []; let cur = [];
  const flush = () => { if (cur.length) ch.push(cur); cur = []; };
  for (const x of m) {
    const len = cur.reduce((a, b) => a + b.w.length + 1, 0);
    if (cur.length >= (W > H ? 5 : 3) || len + x.w.length > (W > H ? 26 : 19)) flush();
    cur.push(x);
    if (/[,.?!:]$/.test(x.w)) flush();
  }
  flush();
  return ch.map((c, i) => ({ words: c, s: c[0].s - 0.05, e: i + 1 < ch.length ? Math.min(ch[i + 1][0].s - 0.05, c[c.length - 1].e + 0.9) : c[c.length - 1].e + 1.0 }));
}

function drawSubs(t) {
  const c = chunks.find(c => t >= c.s && t < c.e); if (!c) return;
  const fs = Math.round(Math.min(W, H) * (W > H ? 0.07 : 0.064));
  g.font = `800 ${fs}px Mont`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const space = fs * 0.28;
  const widths = c.words.map(w => g.measureText(w.w).width);
  const total = widths.reduce((a, b) => a + b, 0) + space * (c.words.length - 1);
  let x = W / 2 - total / 2; const y = H * (W > H ? 0.86 : 0.73);
  // pop d'apparition
  const k = Math.min(1, (t - c.s) / 0.12); const sc = 0.85 + 0.15 * k;
  g.save(); g.translate(W / 2, y); g.scale(sc, sc); g.translate(-W / 2, -y);
  c.words.forEach((w, i) => {
    g.lineWidth = fs * 0.16; g.strokeStyle = '#000'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = fs * 0.15; g.shadowOffsetY = fs * 0.05;
    g.strokeText(w.w, x, y); g.shadowColor = 'transparent';
    const on = t >= w.s; const pk = on ? Math.max(0, 1 - (t - w.s) / 0.15) : 0;
    g.save(); g.translate(x + widths[i] / 2, y); g.scale(1 + 0.1 * pk, 1 + 0.1 * pk); g.translate(-x - widths[i] / 2, -y);
    if (pk > 0) { g.lineWidth = fs * 0.16; g.strokeText(w.w, x, y); }
    g.fillStyle = RED.test(w.w) ? (on ? '#FF2A2A' : '#FFB0A8') : (on ? '#FFD21E' : '#FFFFFF'); g.fillText(w.w, x, y); g.restore();
    x += widths[i] + space;
  });
  g.restore();
}

let INTRO = null; // Shorts : phrase de contexte en haut de l'écran au début
function drawIntro(t) {
  if (!INTRO || t > 4.2) return; const fs = Math.round(W * 0.05); g.save(); g.globalAlpha = Math.min(1, t / 0.15, (4.2 - t) / 0.3); g.font = `800 ${fs}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.max(...INTRO.map(x => g.measureText(x).width)) + fs * 1.4, h = fs * 1.35 * INTRO.length + fs * 0.9, y0 = H * 0.13; g.fillStyle = 'rgba(4,14,18,0.82)'; g.strokeStyle = '#FFD21E'; g.lineWidth = fs * 0.08; g.beginPath(); g.roundRect(W / 2 - w / 2, y0, w, h, fs * 0.5); g.fill(); g.stroke();
  g.fillStyle = '#FFFFFF'; INTRO.forEach((x, i) => g.fillText(x, W / 2, y0 + fs * 0.45 + fs * 1.35 * (i + 0.5))); g.restore();
}

let curShot = -1, cam = null;
window.renderAt = (t) => {
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].t > t) i--;
  if (i !== curShot) { overlay.lines = 0; overlay.impact = 0; const S = newScene(); cam = SHOTS[i].build(S); curShot = i; }
  const start = SHOTS[i].t, end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END;
  const lt = t - start;
  camMove(cam, lt, end - start);
  // dynamisme : petit coup de zoom à chaque coupe + caméra à l'épaule
  const kk = Math.min(1, lt / 0.22), kick = (1 - kk) * (1 - kk);
  camera.fov *= 1 + (cam.kick ?? 0.16) * kick; camera.updateProjectionMatrix();
  const hh = cam.hand ?? 1; camera.rotateZ(Math.sin(t * 1.1) * 0.008 * hh); camera.rotateX(Math.sin(t * 1.7 + 1) * 0.004 * hh); camera.rotateY(Math.cos(t * 1.3) * 0.005 * hh);
  renderScene(lt);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(renderer.domElement, 0, 0, W, H);
  if (overlay.tint > 0) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${overlay.tintColor},${overlay.tint})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  // vignette
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${overlay.vignette})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (overlay.slash > 0) {
    g.save(); g.strokeStyle = '#FFFFFF'; g.shadowColor = '#7FD8FF'; g.shadowBlur = 40; g.lineWidth = W * 0.02; g.lineCap = 'round';
    const x0 = W * 0.05, y0 = H * 0.3, x1 = W * 0.95, y1 = H * 0.45, k = overlay.slash;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); g.stroke(); g.restore();
  }
  if (overlay.lines > 0) {
    let s = (Math.floor(t * 30) * 9301 + 49297) % 233280; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.save(); g.fillStyle = `rgba(${overlay.linesColor || '255,255,255'},${0.55 * overlay.lines})`;
    for (let k = 0; k < 70; k++) { const a = rnd() * Math.PI * 2, w2 = 0.004 + rnd() * 0.012, r0 = Math.max(W, H) * (0.32 + rnd() * 0.18), r1 = Math.max(W, H) * 1.1;
      g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); g.lineTo(W / 2 + Math.cos(a - w2) * r1, H / 2 + Math.sin(a - w2) * r1); g.lineTo(W / 2 + Math.cos(a + w2) * r1, H / 2 + Math.sin(a + w2) * r1); g.closePath(); g.fill(); }
    g.restore();
  }
  if (overlay.impact > 0) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  if (overlay.flash > 0) { g.fillStyle = `rgba(${overlay.flashColor},${overlay.flash})`; g.fillRect(0, 0, W, H); }
  drawSubs(t); drawIntro(t);
  if (overlay.fade > 0) { g.fillStyle = `rgba(0,0,0,${overlay.fade})`; g.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.shotTimes = SHOTS.map(s => s.t); window.END = END;
(async () => {
  for (const [w, u] of [['800', '/font800.woff2'], ['900', '/font900.woff2']]) { const f = new FontFace('Mont', `url(${u})`, { weight: w }); await f.load(); document.fonts.add(f); }
  words = await (await fetch('/words.json')).json(); chunks = buildChunks(words); INTRO = (await (await fetch('/cards.json')).json()).intro || null;
  window.chunks = chunks; window.ready = true;
})();
