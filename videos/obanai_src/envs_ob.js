// Décors et accessoires Obanai Iguro : cage en bois, démon serpent, Kaburamaru, épingle, chaussettes, or
import { THREE, M, T, box, plane, ground, lights, particles, glowSprite, rng, onUpdate, texPlane, clamp, ease, lerp, setCharTint, sky, moon, stars } from './engine.js';
import { ENV, demonEyes } from './envs_zn.js';
import { drawCharacter, kabuHead, snakeStroke } from './chars.js';
const INK = '#141016';
const st = (g, f, lw = 10) => { g.fillStyle = f; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };

// barreaux de bois (grille japonaise) ; o.fallAt = il tombe
export function bars(S, z = 0.8, o = {}) {
  const wd = M.lam(o.color || '#C89A70', T.wood('#9A6A44', '#5A3A22', [0.3, 2])), w = o.w || 3.6, step = o.step || 0.36, h = o.h || 3, G = new THREE.Group(); S.add(G);
  const mid = o.mid || o.fallAt !== undefined, n = Math.floor(w / step / 2); // sans barreau devant le visage, sauf mid
  for (let i = -n; i <= n; i++) {
    const m = box(G, 0.1, h, 0.1, wd, (i + (mid ? 0 : 0.5)) * step, h / 2, z);
    
    if (i === 0 && o.fallAt !== undefined) onUpdate(lt => { const k = clamp((lt - o.fallAt) / 0.4, 0, 1); m.rotation.x = k * k * 1.5; m.position.y = h / 2 - k * k * (h / 2 - 0.1); m.position.z = z + k * 0.9; });
  }
  for (const y of o.rails || [0.12, 2.35]) box(G, w, 0.12, 0.13, wd, 0, y, z + 0.01);
  return G;
}
// serpent blanc : dressé ('up'), enroulé ('coil') ou qui rampe ('crawl')
export function kabu(S, o = {}) {
  const s = o.s || 1, kind = o.kind || 'up';
  const m = texPlane(S, 'kabu' + kind + (o.open ? 'o' : ''), s, s, (g, w) => {
    g.scale(w / 512, w / 512);
    if (kind === 'crawl') { snakeStroke(g, c => { c.moveTo(20, 420); c.bezierCurveTo(90, 330, 130, 470, 210, 410); c.bezierCurveTo(290, 340, 320, 460, 390, 380); }, 44); kabuHead(g, 420, 360, 1.35, 1, o.open); }
    else { g.beginPath(); for (const [y, r, W] of [[450, 150, 46], [410, 120, 44], [372, 88, 42]]) snakeStroke(g, c => { c.ellipse(240, y, r, 30, 0, 0, 6.3); }, W);
      snakeStroke(g, c => { c.moveTo(300, 366); c.bezierCurveTo(360, 300, 170, 260, 230, 160); }, 42); kabuHead(g, 250, 142, 1.5, 1, o.open); }
  }, { x: o.x || 0, y: (o.y || 0) + s / 2, z: o.z || 0, pw: 1024, ph: 1024, alphaTest: 0.3, fog: false });
  if (o.flip) m.scale.x = -1;
  const x0 = m.position.x, y0 = m.position.y; onUpdate(lt => { m.rotation.z = Math.sin(lt * 2.6) * 0.04; m.position.y = y0 + Math.sin(lt * 2) * 0.01; if (o.vx) m.position.x = x0 + o.vx * lt; }); return m;
}
// démon serpent : buste de femme, corps de serpent enroulé
export function naga(S, o = {}) {
  const h = o.h || 3.4, ex = o.expr || 'evil';
  const m = texPlane(S, 'naga' + ex + (o.pose || 'down') + (o.dark ? 'd' : ''), h, h, (g, w) => {
    g.scale(w / 1024, w / 1024); g.lineCap = 'round';
    const tail = (f, W) => { for (const [lw, c] of [[W, INK], [W - 16, '#5E8A72']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); f(); g.stroke(); } g.save(); g.setLineDash([5, 24]); g.lineCap = 'butt'; g.lineWidth = W - 40; g.strokeStyle = 'rgba(20,50,40,0.45)'; g.beginPath(); f(); g.stroke(); g.restore(); g.save(); g.lineWidth = W * 0.16; g.strokeStyle = 'rgba(210,235,200,0.4)'; g.beginPath(); f(); g.stroke(); g.restore(); };
    tail(() => { g.moveTo(980, 560); g.bezierCurveTo(1010, 760, 860, 800, 760, 850); }, 60);
    tail(() => { g.moveTo(760, 850); g.bezierCurveTo(500, 990, 80, 960, 150, 820); }, 120);
    tail(() => { g.moveTo(150, 820); g.bezierCurveTo(230, 690, 800, 760, 760, 880); }, 130);
    tail(() => { g.moveTo(760, 880); g.bezierCurveTo(700, 990, 330, 960, 380, 800); g.bezierCurveTo(400, 720, 512, 720, 512, 590); }, 150);
    g.save(); g.beginPath(); g.rect(0, 0, 1024, 640); g.clip(); g.drawImage(drawCharacter('naga', { expr: ex, pose: o.pose || 'down', res: 2 }), 0, 0, 1024, 1500, 512 - 220, 0, 440, 645); g.restore();
  }, { x: o.x || 0, y: (o.y || 0) + h / 2 - h * 0.02, z: o.z || 0, pw: 1536, ph: 1536, alphaTest: 0.3, color: o.tint || '#fff', opacity: o.opacity ?? 1 });
  if (o.flip) m.scale.x = -1;
  onUpdate(lt => { m.rotation.z = Math.sin(lt * 1.6) * 0.025; }); return m;
}
// queue de serpent géante qui glisse au fond (menace dans le noir)
export function tailPass(S, o = {}) {
  const m = texPlane(S, 'tailPass', 7, 1.8, (g, w, h) => { const f = () => { g.moveTo(-40, h * 0.6); for (let i = 0; i <= 6; i++) g.quadraticCurveTo(w * (i + 0.5) / 6, h * (i % 2 ? 0.95 : 0.12), w * (i + 1) / 6, h * 0.55); }; g.lineCap = 'round'; for (const [lw, c] of [[150, '#08080E'], [126, o.color || '#2E4A42']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); f(); g.stroke(); } g.setLineDash([6, 34]); g.lineCap = 'butt'; g.lineWidth = 96; g.strokeStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); f(); g.stroke(); }, { y: o.y ?? 0.75, z: o.z ?? -1.6, pw: 2048, ph: 526, alphaTest: 0.2 });
  onUpdate(lt => { m.position.x = (o.x0 ?? -2.5) + lt * (o.v ?? 1.6); }); return m;
}
export function hairpin(S, o = {}) {
  const m = texPlane(S, 'hairpin', o.s || 1.4, (o.s || 1.4) * 0.35, (g, w, h) => { g.lineCap = 'round'; for (const [lw, c] of [[34, INK], [20, '#F0C84A']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(w * 0.24, h * 0.42); g.lineTo(w * 0.94, h * 0.46); g.moveTo(w * 0.24, h * 0.58); g.lineTo(w * 0.94, h * 0.54); g.stroke(); } for (let i = 0; i < 5; i++) { const a = i * 1.257; g.beginPath(); g.ellipse(w * 0.15 + Math.cos(a) * 42, h * 0.5 + Math.sin(a) * 42, 38, 28, a, 0, 7); st(g, '#E84A6A', 9); } g.beginPath(); g.arc(w * 0.15, h * 0.5, 22, 0, 7); st(g, '#F8E08A', 8); }, { x: o.x || 0, y: o.y ?? 1.3, z: o.z ?? 0.3, pw: 1024, ph: 358, alphaTest: 0.3, fog: false });
  m.rotation.z = o.rz || 0; return m;
}
export function socks(S, o = {}) {
  const s = o.s || 1.1; const m = texPlane(S, 'socks', s, s, (g, w) => { g.scale(w / 512, w / 512);
    for (const [dx, a] of [[-70, -0.12], [70, 0.1]]) { g.save(); g.translate(256 + dx, 250); g.rotate(a); const P = () => { g.beginPath(); g.moveTo(-52, -210); g.lineTo(52, -210); g.lineTo(46, 110); g.quadraticCurveTo(110, 130, 112, 176); g.quadraticCurveTo(108, 214, 40, 214); g.lineTo(-20, 210); g.quadraticCurveTo(-56, 200, -50, 120); g.closePath(); }; P(); st(g, '#D8F2C8', 14); g.save(); P(); g.clip(); g.fillStyle = '#4EAE5A'; for (let y = -190; y < 210; y += 44) g.fillRect(-140, y, 280, 20); g.restore(); P(); g.lineWidth = 14; g.stroke(); g.restore(); } }, { x: o.x || 0, y: o.y ?? 1.3, z: o.z ?? 0.3, pw: 1024, ph: 1024, alphaTest: 0.3, fog: false });
  onUpdate(lt => { m.rotation.z = Math.sin(lt * 3) * 0.05; }); return m;
}
export function plainLetter(S, o = {}) { const m = texPlane(S, 'plainL', o.w || 0.5, (o.w || 0.5) * 1.25, (g, w, h) => { poly(g, [[20, 26], [w - 24, 14], [w - 14, h - 24], [26, h - 14]]); st(g, '#FFF6E8', 14); g.strokeStyle = '#5A5068'; g.lineWidth = 9; g.lineCap = 'round'; for (let c = 0; c < 5; c++) { g.setLineDash([26, 16]); g.beginPath(); g.moveTo(w - 90 - c * 80, 80); g.lineTo(w - 90 - c * 80, h - 100 - (c % 2) * 110); g.stroke(); } }, { x: o.x || 0, y: o.y || 1, z: o.z || 0.2, pw: 512, ph: 640, alphaTest: 0.3, fog: false }); m.rotation.z = o.rz || 0; return m; }
// lange (suggéré, sans visage)
export function bundle(S, o = {}) {
  return texPlane(S, 'bundle', o.s || 0.6, (o.s || 0.6) * 0.75, (g, w, h) => { g.beginPath(); g.ellipse(w * 0.5, h * 0.55, w * 0.42, h * 0.34, -0.12, 0, 7); st(g, '#F4E8D8', 13); g.strokeStyle = '#B8A088'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.2, h * 0.36); g.quadraticCurveTo(w * 0.5, h * 0.62, w * 0.84, h * 0.4); g.moveTo(w * 0.14, h * 0.6); g.quadraticCurveTo(w * 0.5, h * 0.86, w * 0.88, h * 0.58); g.stroke(); }, { x: o.x || 0, y: o.y ?? 0.9, z: o.z ?? 0.3, pw: 512, ph: 384, alphaTest: 0.3 });
}
export function goldPile(S, o = {}) {
  const r = rng(4), G = new THREE.Group(); G.position.set(o.x || 0, 0, o.z || 0); G.scale.setScalar(o.s || 1); S.add(G); const mt = new THREE.MeshStandardMaterial({ color: '#F6C63A', emissive: '#8A5A08', emissiveIntensity: 0.6, metalness: 0.5, roughness: 0.35, flatShading: true });
  for (let i = 0; i < 90; i++) { const a = r() * 6.3, R = Math.sqrt(r()) * 1.0, m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 10), mt); m.position.set(Math.cos(a) * R, (1 - R) * 0.75 * r() + 0.03, Math.sin(a) * R * 0.6); m.rotation.set(r() * 0.8, r() * 3, r() * 0.8); G.add(m); }
  glowSprite(S, '#FFC84A', 2.4 * (o.s || 1), o.x || 0, 0.4, (o.z || 0) + 0.2, 0.35); return G;
}
// feuilles qui flottent = noms remplacés ; bougies éteintes pour les cinquante
export function candles(S, n = 50, o = {}) {
  const cols = 10; for (let i = 0; i < n; i++) { const x = ((i % cols) - 4.5) * 0.26 + ((i / cols | 0) % 2) * 0.1, z = 0.9 - (i / cols | 0) * 0.75; box(S, 0.07, 0.26, 0.07, M.lam('#F4EEDD'), x, 0.13, z, 0, false); const g = glowSprite(S, '#FFB25A', 0.42, x, 0.36, z, 0.95); const t = (o.out ?? 99) + i * 0.022; onUpdate(lt => { g.material.opacity = lt > t ? 0 : 0.85 + Math.sin(lt * 11 + i) * 0.1; }); }
}
Object.assign(ENV, {
  cell(S, o = {}) {
    setCharTint(o.warm ? '#F0D4B4' : '#B4B8DC');
    lights(S, { hemi: [o.warm ? '#FFD0A0' : '#7A88C8', '#3A3448', o.warm ? 2.6 : 3.0], sun: null, fog: ['#14142A', 7, 24] });
    ground(S, M.lam('#7A6A5A', T.wood('#7A6250', '#3A2A20', [6, 8])), 30);
    plane(S, 12, 6, M.lam('#A89CA8', T.wood('#8A7468', '#4A3A36', [4, 2])), 0, 3, -2.6);
    for (const x of [-2.6, 2.6]) plane(S, 8, 6, M.lam('#4A3C38', T.wood('#4E3E38', '#261C1A', [3, 2])), x, 3, 0, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    const col = o.warm ? '#FFB060' : '#9AB0FF';
    const win = plane(S, 0.9, 0.7, M.emis(o.warm ? '#FFC888' : '#A8BCFF', 1.1), 0.9, 2.75, -2.55); for (let i = -1; i <= 1; i++) box(S, 0.05, 0.7, 0.05, M.lam('#1A1214'), 0.9 + i * 0.24, 2.75, -2.5);
    const l = new THREE.PointLight(col, 26, 9, 1.3); l.position.set(0.9, 2.6, -1); S.add(l); const l2 = new THREE.PointLight(col, 14, 8, 1.3); l2.position.set(-0.8, 1.6, 2.4); S.add(l2);
    particles(S, { n: 70, box: [4, 3, 3], center: [0, 0, -0.6], color: '#D0D8FF', size: 0.03, vel: [0.01, 0.04, 0], wobble: 0.2, opacity: 0.6 }); return S;
  },
});
export { ENV };
