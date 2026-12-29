// Décors et accessoires de « Naé et la cloche » : village dans la brume, clocher, grande porte, Creux, cloche, lanterne
import { THREE, M, T, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, texPlane, canvasTex, clamp, ease, lerp, setCharTint } from './engine.js';
import { ENV } from './envs.js';
const INK = '#141016';
const st = (g, f, lw = 10) => { if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); } };
const wood = (c = '#7A5A40', d = '#3E2A1C', r = [1, 2]) => M.lam('#E8DCD0', T.wood(c, d, r));

// ----- brume : nappes douces qui glissent
export function fog(S, o = {}) {
  const r = rng(o.seed || 5), n = o.n || 14;
  for (let i = 0; i < n; i++) {
    const s = glowSprite(S, o.color || '#9FC4C4', 1, 0, 0, 0, (o.op ?? 0.2) * (0.6 + r() * 0.7)); s.material.blending = THREE.NormalBlending;
    const w = (o.s || 5) * (0.7 + r() * 0.9); s.scale.set(w * 1.7, w * 0.6, 1);
    const x = (r() - 0.5) * (o.w || 12), v = (r() - 0.5) * 0.5; s.position.set(x, (o.y ?? 0.4) + r() * (o.h ?? 1.2), (o.z0 ?? 0) - r() * (o.d ?? 9));
    onUpdate(lt => { s.position.x = x + v * lt; });
  }
}
// ----- les Creux : grands corps pâles, sans yeux, oreilles immenses, bouche fendue
function creuxBody(g, kind) {
  const P = '#D6DCD2', Q = '#A9B4AA', D = '#6E7C76';
  const limb = (pts, w) => { for (const [lw, c] of [[w + 13, INK], [w, P]]) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } };
  const claw = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(k * 20 - 11, 0); g.quadraticCurveTo(k * 32, 50, k * 40, 104); g.quadraticCurveTo(k * 26 + 14, 44, k * 20 + 11, 0); g.closePath(); st(g, '#2E3A3A', 6); } g.restore(); };
  // jambes
  limb([[460, 1010], [410, 1210], [440, 1450]], 40); limb([[564, 1010], [620, 1210], [588, 1450]], 40);
  for (const x of [430, 598]) { g.beginPath(); g.ellipse(x, 1468, 56, 24, 0, 0, 7); st(g, P, 8); }
  // bras derrière le corps
  if (kind === 'reach') { limb([[400, 640], [220, 560], [130, 330]], 38); claw(126, 320, Math.PI * 0.95); limb([[624, 640], [810, 560], [900, 330]], 38); claw(902, 320, -Math.PI * 0.95); }
  else { limb([[400, 640], [300, 880], [330, 1170]], 38); claw(330, 1172, 0.05); limb([[624, 640], [724, 880], [694, 1170]], 38); claw(694, 1172, -0.05); }
  // torse creux
  g.beginPath(); g.moveTo(372, 610); g.quadraticCurveTo(512, 540, 652, 610); g.quadraticCurveTo(640, 820, 590, 1040); g.quadraticCurveTo(512, 1090, 434, 1040); g.quadraticCurveTo(384, 820, 372, 610); g.closePath(); st(g, P, 12);
  g.beginPath(); g.ellipse(512, 800, 62, 128, 0, 0, 7); st(g, '#0C1414', 9);
  g.strokeStyle = D; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(512 + s * 84, 690 + k * 62); g.quadraticCurveTo(512 + s * 112, 672 + k * 62, 512 + s * (122 - k * 7), 706 + k * 62); g.stroke(); }
  g.beginPath(); g.rect(474, 500, 76, 100); st(g, Q, 10);
}
function creuxHead(g, open) {
  const P = '#DEE4DA', D = '#7E8C86';
  for (const s of [-1, 1]) { // oreilles
    g.beginPath(); g.moveTo(512 + s * 150, 200); g.quadraticCurveTo(512 + s * 330, 10, 512 + s * 420, 60); g.quadraticCurveTo(512 + s * 420, 270, 512 + s * 150, 370); g.closePath(); st(g, P, 12);
    g.beginPath(); g.moveTo(512 + s * 190, 230); g.quadraticCurveTo(512 + s * 320, 90, 512 + s * 380, 100); g.quadraticCurveTo(512 + s * 370, 230, 512 + s * 190, 322); g.closePath(); st(g, '#8E5A62', 7);
  }
  g.beginPath(); g.moveTo(512, 40); g.bezierCurveTo(720, 40, 740, 260, 690, 390); g.bezierCurveTo(650, 500, 590, 560, 512, 560); g.bezierCurveTo(434, 560, 374, 500, 334, 390); g.bezierCurveTo(284, 260, 304, 40, 512, 40); g.closePath(); st(g, P, 13);
  // là où devraient être les yeux : peau lisse, juste un creux
  for (const s of [-1, 1]) { g.save(); g.translate(512 + s * 86, 222); g.rotate(s * 0.18); g.beginPath(); g.ellipse(0, 0, 54, 34, 0, 0, 7); g.fillStyle = 'rgba(40,56,54,0.55)'; g.fill(); g.restore(); }
  g.strokeStyle = D; g.lineWidth = 7; g.lineCap = 'round'; for (const [a, b, c, d] of [[512, 60, 500, 130], [470, 66, 440, 120], [560, 70, 590, 128]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  // bouche
  const y = 400, W = open ? 118 : 128, H = open ? 122 : 30;
  g.beginPath(); g.ellipse(512, y + (open ? 16 : 10), W, H, 0, 0, 7); st(g, '#2A0A10', 11);
  g.save(); g.beginPath(); g.ellipse(512, y + (open ? 16 : 10), W - 5, H - 5, 0, 0, 7); g.clip(); g.fillStyle = '#F4F0DC'; g.strokeStyle = INK; g.lineWidth = 4;
  for (let k = -5; k <= 5; k++) for (const u of [-1, 1]) { const x = 512 + k * 24, yy = y + (open ? 16 : 10) + u * Math.sqrt(Math.max(0, 1 - (k * 24 / W) ** 2)) * H, L = open ? 54 : 26; g.beginPath(); g.moveTo(x - 12, yy + u * 6); g.lineTo(x, yy - u * L); g.lineTo(x + 12, yy + u * 6); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
export function creux(S, o = {}) {
  const h = o.h || 2.7, kind = o.kind || 'idle', open = o.open ?? (kind === 'reach');
  const m = texPlane(S, 'creux' + kind + open, h * 2 / 3, h, (g, w) => { g.scale(w / 1024, w / 1024); creuxBody(g, kind); creuxHead(g, open); }, { x: o.x || 0, y: (o.y || 0) + h / 2, z: o.z || 0, pw: 1024, ph: 1536, alphaTest: 0.35, color: o.tint || '#BECABF', opacity: o.opacity ?? 1 });
  if (o.flip) m.scale.x = -1;
  const ph = (o.x || 0) * 3 + (o.z || 0), y0 = m.position.y; m.userData.sway = 1;
  onUpdate(lt => { m.rotation.z = Math.sin(lt * (o.sp || 1.7) + ph) * (o.sway ?? 0.03); m.position.y = y0 + Math.abs(Math.sin(lt * (o.sp || 1.7) * 2 + ph)) * (o.hop || 0); }); return m;
}
// tête seule, très gros plan
export function creuxFace(S, o = {}) {
  const s = o.s || 2; const mk = open => texPlane(S, 'creuxF' + open, s, s * 0.66, (g, w) => { g.scale(w / 1024, w / 1024); g.translate(0, 30); creuxHead(g, open); }, { x: o.x || 0, y: o.y ?? 1.4, z: o.z || 0, pw: 2048, ph: 1352, alphaTest: 0.35, color: o.tint || '#fff' });
  const a = mk(false), b = mk(true); const t0 = o.openAt ?? 99; onUpdate(lt => { a.visible = lt < t0; b.visible = lt >= t0; if (o.grow && lt > t0) b.scale.setScalar(1 + (lt - t0) * o.grow); a.rotation.z = b.rotation.z = Math.sin(lt * 3) * 0.03; }); return [a, b];
}
// ----- cloche en bronze (3D), se balance : o.swing amplitude
export function bell(S, o = {}) {
  const G = new THREE.Group(), s = o.s || 1; G.position.set(o.x || 0, o.y ?? 2, o.z || 0); G.scale.setScalar(s); S.add(G);
  const mt = new THREE.MeshStandardMaterial({ color: o.color || '#D89A3A', emissive: o.emissive || '#6A3E0C', emissiveIntensity: 0.55, metalness: 0.45, roughness: 0.4, side: THREE.DoubleSide });
  const pr = [[0.02, 0], [0.16, -0.02], [0.24, -0.1], [0.27, -0.3], [0.31, -0.5], [0.4, -0.66], [0.47, -0.74], [0.45, -0.78], [0.38, -0.74]].map(p => new THREE.Vector2(...p));
  const add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; G.add(q); return q; };
  add(new THREE.LatheGeometry(pr, 28), mt, 0, 0, 0);
  const dk = M.lam(o.moss ? '#4E7A4A' : '#8A5416');
  for (const [y, R] of [[-0.14, 0.255], [-0.56, 0.35], [-0.72, 0.465]]) { const t = add(new THREE.TorusGeometry(R, 0.018, 8, 32), dk, 0, y, 0); t.rotation.x = Math.PI / 2; }
  const lp = add(new THREE.TorusGeometry(0.08, 0.03, 8, 20), dk, 0, 0.06, 0);
  const cl = new THREE.Group(); G.add(cl); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62), M.lam('#2A2020')); c1.position.y = -0.42; cl.add(c1); const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), M.lam('#3A2A20')); c2.position.y = -0.78; cl.add(c2);
  if (o.moss) { const r = rng(3); for (let i = 0; i < 26; i++) { const a = r() * 6.3, k = r(), yy = -0.05 - k * 0.65, q = add(new THREE.SphereGeometry(0.03 + r() * 0.05, 6, 5), M.lam('#5E8E4E'), Math.cos(a) * (0.24 + k * k * 0.2), yy, Math.sin(a) * (0.24 + k * k * 0.2)); q.scale.y = 0.6; } }
  const t0 = o.t0 || 0; onUpdate(lt => { const k = lt < t0 ? 0 : 1; G.rotation.z = (o.rz || 0) + k * Math.sin((lt - t0) * (o.sp || 7)) * (o.swing || 0); cl.rotation.z = -G.rotation.z * 1.5; }); return G;
}
// cercles de son dorés
export function sound(S, x, y, z, o = {}) {
  for (let i = 0; i < (o.n || 3); i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.color || '#FFC850').multiplyScalar(1.7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: !o.nd, side: THREE.DoubleSide, fog: false })); m.position.set(x, y, z); S.add(m);
    onUpdate(lt => { const T0 = o.every ?? 0.35, q = (lt - (o.t0 || 0) - i * T0), per = (o.n || 3) * T0, k = q < 0 ? -1 : o.once ? q / per : (q % per) / per; m.visible = k >= 0 && k < 1; if (m.visible) { m.scale.setScalar(0.1 + (o.R || 3) * k); m.material.opacity = (1 - k) * (o.op ?? 0.9); } }); }
}
export function lamp(S, o = {}) {
  const s = o.s || 0.34, m = texPlane(S, 'lampN', s, s * 1.4, (g, w, h) => { g.beginPath(); g.arc(w / 2, 120, 74, Math.PI, 0); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.roundRect(110, 190, w - 220, 390, 50); st(g, '#FFD76A', 24); g.beginPath(); g.ellipse(w / 2, 420, 58, 104, 0, 0, 7); g.fillStyle = '#FFF8D8'; g.fill(); g.beginPath(); g.roundRect(80, 130, w - 160, 84, 24); st(g, '#5A4634', 22); g.beginPath(); g.roundRect(80, 560, w - 160, 84, 24); st(g, '#5A4634', 22); g.lineWidth = 18; g.beginPath(); g.moveTo(w / 2, 214); g.lineTo(w / 2, 300); g.moveTo(110, 390); g.lineTo(170, 390); g.moveTo(w - 110, 390); g.lineTo(w - 170, 390); g.stroke(); }, { x: o.x || 0, y: o.y ?? 0.8, z: o.z || 0.1, pw: 512, ph: 717, alphaTest: 0.3, fog: false });
  const gl = glowSprite(S, '#FFB84A', s * 4.6, m.position.x, m.position.y, m.position.z - 0.02, 0.4); gl.material.depthTest = false; const l = new THREE.PointLight('#FFB050', o.li ?? 5, 6, 1.4); l.position.copy(m.position); S.add(l);
  onUpdate(lt => { gl.material.opacity = 0.38 + Math.sin(lt * 9) * 0.06; }); if (o.swing) onUpdate(lt => { m.rotation.z = Math.sin(lt * 4) * o.swing; }); m.userData.glow = gl; return m;
}
function hut(S, x, z, ry, k = 1, lit = true, seed = 1) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; G.scale.setScalar(k); S.add(G);
  const add = (geo, m, px, py, pz, rx = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(px, py, pz); q.rotation.set(rx, 0, rz); q.castShadow = q.receiveShadow = true; G.add(q); return q; };
  add(new THREE.BoxGeometry(2.6, 1.0, 2.4), M.lam('#A8A8A4', T.stone('#8E8C88', [2, 1])), 0, 0.5, 0); add(new THREE.BoxGeometry(2.5, 1.1, 2.3), wood('#8E6C4C', '#4A3222', [1, 1]), 0, 1.5, 0);
  const rf = add(new THREE.ConeGeometry(2.45, 2.1, 4), M.lam('#8A7A5A', T.grass('#7E6E4C', [6, 3])), 0, 3.0, 0); rf.rotation.y = Math.PI / 4;
  add(new THREE.BoxGeometry(0.7, 1.4, 0.06), wood('#5A3E2A', '#2A1A10', [0.5, 1]), -0.55, 0.75, 1.21);
  const w = add(new THREE.PlaneGeometry(0.6, 0.6), lit ? M.emis('#FFB860', 1.2) : M.lam('#1A2224'), 0.6, 1.5, 1.22); for (const [a, b] of [[0.6, 0.06], [0.06, 0.6]]) add(new THREE.BoxGeometry(a, b, 0.03), M.lam('#2A1C12'), 0.6, 1.5, 1.24);
  return G;
}
function palisade(S, z, w = 22, gap = 0, h = 3.4) { const mt = wood('#6E543C', '#3A281C', [0.4, 2]), r = rng(8); for (let x = -w / 2; x <= w / 2; x += 0.42) { if (Math.abs(x) < gap) continue; const hh = h * (0.92 + r() * 0.16); box(S, 0.38, hh, 0.36, mt, x, hh / 2, z); const c = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 4), mt); c.position.set(x, hh + 0.24, z); c.rotation.y = Math.PI / 4; S.add(c); } }
function tower(S, x, z, k = 1, o = {}) {
  const w = wood('#6A4E38', '#36241A', [0.4, 4]); for (const a of [-1, 1]) for (const b of [-1, 1]) box(S, 0.22 * k, 7 * k, 0.22 * k, w, x + a * 0.8 * k, 3.5 * k, z + b * 0.8 * k);
  for (let i = 0; i < 4; i++) { const q = box(S, 2.2 * k, 0.12 * k, 0.1 * k, w, x, (0.9 + i * 1.25) * k, z + 0.85 * k); q.rotation.z = (i % 2 ? 1 : -1) * 0.62; }
  box(S, 2.4 * k, 0.16 * k, 2.4 * k, w, x, 5.0 * k, z); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.9 * k, 1.7 * k, 4), M.lam('#4A5A60', T.roof('#3E4E56'))); rf.position.set(x, 7.8 * k, z); rf.rotation.y = Math.PI / 4; rf.castShadow = true; S.add(rf);
  if (!o.empty) bell(S, { x, y: 6.75 * k, z, s: 1.25 * k, swing: o.swing || 0 }); glowSprite(S, '#FFC060', 3.4 * k, x, 6.2 * k, z + 0.3, 0.4);
}
const MOOD = {
  jour: { top: '#5E7E86', bot: '#C6D6CC', hemi: ['#E0F0EA', '#4A5450', 1.5], sun: ['#FFF0D0', 1.3], fog: '#A9C0BA', tint: '#E4E6DC', br: '#D4E2DC' },
  nuit: { top: '#071218', bot: '#2C5058', hemi: ['#8AC0C8', '#14201E', 1.1], sun: ['#A8D8E8', 0.9], fog: '#21404A', tint: '#B4CCCE', br: '#7FAEB2' },
  rouge: { top: '#140204', bot: '#A0201C', hemi: ['#FF8A70', '#2A0808', 1.1], sun: ['#FF7050', 1.2], fog: '#5A1212', tint: '#EBA59A', br: '#C84838' },
  aube: { top: '#3A4A6A', bot: '#FFC08A', hemi: ['#FFD8B8', '#4A4048', 1.4], sun: ['#FFB070', 1.8], fog: '#D8A48C', tint: '#F4D6BC', br: '#FFD8B8' },
  or: { top: '#2A1C10', bot: '#C88A3A', hemi: ['#FFE0A8', '#3A2818', 1.3], sun: ['#FFD080', 1.6], fog: '#8A5E2C', tint: '#F6DDB0', br: '#F0C080' },
};
function base(S, md, near = 7, far = 26, gr = '#4C5E50') { const m = MOOD[md]; setCharTint(m.tint); sky(S, m.top, m.bot); lights(S, { hemi: m.hemi, sun: [...m.sun, [4, 9, 7]], fog: [m.fog, near, far], shadowSize: 9 }); ground(S, M.lam('#D0D4CC', T.dirt(gr, [30, 30]))); return m; }
Object.assign(ENV, {
  bourg(S, o = {}) { // au cœur du village
    const m = base(S, o.mood || 'jour', 7, 24, '#6E6A58'); const lit = (o.mood || 'jour') !== 'jour';
    hut(S, -2.9, -3.4, 0.5, 1, lit); hut(S, 2.9, -4.0, -0.5, 1.05, lit); hut(S, -3.6, -8.5, 0.35, 1.1, lit); hut(S, 3.8, -9, -0.35, 1.1, lit); if (o.tower !== false) tower(S, 0, -10.5, 1.0, { empty: o.empty }); palisade(S, -14, 26);
    fog(S, { color: m.br, op: o.fog ?? 0.22, z0: -2, d: 10, y: 0.2 }); return S;
  },
  dehors(S, o = {}) { // la brume, hors du village
    const m = base(S, o.mood || 'nuit', o.near ?? 4, o.far ?? 17, '#3E5048'); const r = rng(o.seed || 21), tm = M.lam('#1E2A28');
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (1.9 + r() * 4), z = -1.5 - r() * 12, h = 3 + r() * 3, t = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.17, h, 6), tm); t.position.set(x, h / 2, z); t.rotation.z = (r() - 0.5) * 0.25; S.add(t); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 1.1, 5), tm); b.position.set(x + (k % 2 ? 0.35 : -0.35), h * (0.5 + k * 0.13), z); b.rotation.z = k % 2 ? -0.95 : 0.95; S.add(b); } }
    if (o.fog !== 0) fog(S, { color: m.br, op: o.fog ?? 0.26, n: 18, z0: o.fz ?? 0.4, d: 10, y: 0, h: 2.4 }); return S;
  },
  clocher(S, o = {}) { // plateforme en haut de la tour
    const md = o.mood || 'nuit', m = MOOD[md]; setCharTint(m.tint); sky(S, m.top, m.bot); if (md === 'nuit') { stars(S, 220, 4); moon(S, 16, 34, -90, 5, '#DDF4F4'); }
    lights(S, { hemi: m.hemi, sun: [...m.sun, [3, 6, 7]], fog: [m.fog, 10, 60], shadowSize: 6 }); const w = wood('#7E5E44', '#3E2A1E', [2, 2]), p = wood('#6A4E38', '#36241A', [0.4, 2]);
    box(S, 4.4, 0.16, 4.2, w, 0, -0.08, 0); for (const x of [-1.25, 1.25]) for (const z of [-1.5, 1.7]) if (z < 0 || o.front) box(S, 0.16, 3.6, 0.16, p, x, 1.8, z);
    for (const y of [0.42, 0.85]) box(S, 4.2, 0.1, 0.1, p, 0, y, -1.5); box(S, 4.2, 0.2, 0.2, p, 0, 3.05, -0.35); box(S, 5, 0.14, 4, M.lam('#4A5A60', T.roof('#3E4E56')), 0, 3.5, -0.2);
    const r = rng(6); for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 16, z = -9 - r() * 12, q = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.6, 4), M.lam('#54624E')); q.position.set(x, -4.6, z); q.rotation.y = Math.PI / 4; S.add(q); glowSprite(S, '#FFB050', 1.1, x, -5.0, z + 1.4, 0.5); }
    fog(S, { color: m.br, op: 0.42, n: 26, s: 9, w: 34, y: -6.4, h: 2.4, z0: -7, d: 26 });
    if (o.bell !== false) { bell(S, { y: 2.98, z: -0.35, s: o.bs || 1.15, swing: o.swing || 0, sp: o.sp || 6.5 }); if (o.rope !== false) box(S, 0.035, o.rl || 1.2, 0.035, M.lam('#C8A878'), 0.0 + (o.rx || 0), 2.1 - (o.rl || 1.2) / 2, -0.3, 0, false); } return S;
  },
  porte(S, o = {}) { // la grande porte ; o.close / o.open = instant du mouvement
    const m = base(S, o.mood || 'nuit', 8, 26, '#5A5A4C'); palisade(S, -3, 22, 1.55); const p = wood('#5E4632', '#2E2018', [0.5, 3]);
    for (const s of [-1, 1]) box(S, 0.5, 4.6, 0.5, p, s * 1.72, 2.3, -3); box(S, 4.4, 0.45, 0.6, p, 0, 4.5, -3);
    for (const s of [-1, 1]) { const G = new THREE.Group(); G.position.set(s * 1.48, 0, -3); S.add(G); box(G, 1.46, 4.1, 0.16, wood('#7A5A3E', '#3A281A', [1, 1]), -s * 0.73, 2.05, 0); for (const y of [0.9, 2.1, 3.3]) box(G, 1.4, 0.14, 0.05, M.lam('#3A3E42'), -s * 0.73, y, 0.1);
      const a = 1.45 * s; onUpdate(lt => { G.rotation.y = o.close !== undefined ? a * (1 - ease(clamp((lt - o.close) / 0.55, 0, 1))) : o.open !== undefined ? a * ease(clamp((lt - o.open) / 0.55, 0, 1)) : o.ajar ? a : 0; }); }
    for (const s of [-1, 1]) lamp(S, { x: s * 1.72, y: 3.1, z: -2.6, s: 0.4, li: 4 });
    glowSprite(S, m.br, 7, 0, 1.6, -7, 0.55); fog(S, { color: m.br, op: 0.3, z0: -3.4, d: 5, n: 12 }); return S;
  },
  rempart(S, o = {}) { // en haut du mur : vu d'en face, ou de dos (o.dos) avec la brume devant
    const m = base(S, o.mood || 'nuit', 6, 22, '#3E5048');
    if (o.dos) { palisade(S, -0.6, 22, 0, 1.0); fog(S, { color: m.br, op: 0.4, n: 24, s: 7, w: 24, y: -0.2, h: 2, z0: -2, d: 14 }); box(S, 22, 0.14, 2.4, wood('#6A4E38', '#36241A', [10, 1]), 0, -0.07, 0.6); }
    else { palisade(S, 0.25, 22, 0, 0.4); box(S, 22, 0.14, 2.4, wood('#6A4E38', '#36241A', [10, 1]), 0, -0.07, -1); glowSprite(S, '#FFB050', 6, 0, 1.6, -3, 0.35); for (const x of [-2.4, 2.4]) lamp(S, { x, y: 1.5, z: -0.6, s: 0.32, li: 5 }); fog(S, { color: m.br, op: 0.2, z0: -3, d: 6 }); }
    return S;
  },
  hutte(S, o = {}) { // intérieur
    setCharTint('#F2D4B0'); lights(S, { hemi: ['#FFD0A0', '#3A2A24', 1.9], sun: null, fog: ['#1E1410', 7, 20] }); ground(S, wood('#7E5E44', '#3E2A1E', [6, 8]), 30); plane(S, 9, 5, wood('#8E6C4C', '#4A3222', [3, 2]), 0, 2.5, -2.2); for (const s of [-1, 1]) plane(S, 7, 5, wood('#7A5A40', '#3E2A1C', [2, 2]), s * 2.3, 2.5, 0, 0, -s * Math.PI / 2);
    plane(S, 0.9, 0.9, M.emis('#5A9AA4', 0.9), 0.9, 2.0, -2.15); box(S, 0.06, 0.9, 0.05, M.lam('#2A1C12'), 0.9, 2.0, -2.12); box(S, 0.9, 0.06, 0.05, M.lam('#2A1C12'), 0.9, 2.0, -2.12);
    if (o.lamp !== false) lamp(S, { x: -0.95, y: 1.9, z: -1.7, s: 0.42, li: 14 }); return S;
  },
});
export { ENV };
