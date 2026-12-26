// Décors et accessoires Zenitsu Agatsuma : éclairs, dragon de foudre, boîte de Nezuko, lettre, moineau, pièces, rivière aux lycoris
import { THREE, M, T, box, plane, particles, glowSprite, rng, onUpdate, texPlane, clamp, ease, lerp, charMesh, setCharTint } from './engine.js';
import { ENV, flies, sting, colorArc, demonEyes, hearts, ribbon, wipe, bowls } from './envs_mk.js';
const INK = '#141016';
const st = (g, f, lw = 10) => { g.fillStyle = f; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };

// éclair vertical (w x h), 3 tracés qui alternent ; rz pour l'incliner. pal 'or' (Zenitsu) ou 'noir' (Kaigaku)
const BP = { or: ['#B86A08', '#FFD21E', '#FFFBE0'], noir: ['#4AC8F0', '#0A0812', '#2A2440'], blanc: ['#5A8AF0', '#CFE4FF', '#FFFFFF'] };
export function bolt(S, o = {}) {
  const pal = o.pal || 'or', P = BP[pal], g0 = new THREE.Group(), v = [];
  for (let s = 0; s < 3; s++) {
    const m = texPlane(g0, 'bolt' + pal + s, o.w || 1.4, o.h || 4, (g, w, h) => {
      const r = rng(11 + s * 7), pts = [[w / 2, -10]]; const n = 9; for (let i = 1; i <= n; i++) pts.push([w / 2 + (i === n ? 0 : (i % 2 ? 1 : -1) * (30 + r() * 80)), h * i / n + 10]);
      const br = []; for (let i = 2; i < n; i += 2) { const q = pts[i], d = i % 4 ? 1 : -1; br.push([q, [q[0] + d * (60 + r() * 40), q[1] + 50], [q[0] + d * (70 + r() * 60), q[1] + 130]]); }
      const L = (p, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'miter'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
      g.shadowColor = P[0]; g.shadowBlur = 30; L(pts, 46, P[0]); br.forEach(b => L(b, 20, P[0])); g.shadowBlur = 0; L(pts, 30, P[1]); br.forEach(b => L(b, 11, P[1])); L(pts, 11, P[2]);
    }, { pw: 512, ph: 1280, fog: false }); m.material.toneMapped = false; m.material.depthWrite = false; v.push(m);
  }
  g0.position.set(o.x || 0, o.y ?? 2, o.z ?? 0.2); g0.rotation.z = o.rz || 0; S.add(g0);
  const t0 = o.t0 || 0, d = o.dur ?? 0.45;
  onUpdate(lt => { const t = lt - t0; g0.visible = t >= 0 && t < d; const i = Math.floor(Math.max(0, t) / 0.05) % 3; v.forEach((m, k) => { m.visible = k === i; }); g0.scale.y = o.grow ? clamp(t / 0.08, 0.05, 1) : 1; });
  return g0;
}
// petits arcs électriques autour d'un perso
export function sparks(S, n = 6, o = {}) { const r = rng(o.seed || 5); for (let i = 0; i < n; i++) { const a = r() * 6.3, R = 0.45 + r() * 0.5; const b = bolt(S, { pal: o.pal, w: 0.3, h: 0.7 + r() * 0.5, x: (o.x || 0) + Math.cos(a) * R, y: (o.y || 1) + Math.sin(a) * R * 1.3, z: (o.z ?? 0.12) + (i % 2 ? -0.35 : 0), rz: a + 1.2, t0: (o.t0 || 0) + r() * 0.2, dur: 99 }); const p = r() * 5; onUpdate(lt => { if (lt >= (o.t0 || 0) && Math.sin(lt * 17 + p * 3) < -0.1) b.visible = false; }); } }
// dragon de foudre (7e forme)
export function dragon(S, o = {}) {
  const f = u => [Math.sin(u * 9.5) * 0.62 * (1 - u * 0.35), lerp(-1.1, 1.25, u), Math.cos(u * 9.5) * 0.001];
  const t0 = o.t0 || 0, D = o.dur || 0.55;
  ribbon(S, f, { t0, dur: D, x: 0, y: 1.3, z: o.z ?? 0.3, width: 0.34, color: '#FFC81E' });
  const hd = texPlane(S, 'dragonHead', 1.15, 1.15, (g, w) => {
    g.translate(w / 2, w / 2); g.lineJoin = 'round';
    poly(g, [[-170, -120], [-330, -300], [-110, -210]]); st(g, '#FFF2B0', 14); poly(g, [[170, -120], [330, -300], [110, -210]]); st(g, '#FFF2B0', 14);
    poly(g, [[-200, -40], [-360, -40], [-250, 40], [-340, 130], [-190, 110], [-150, 230], [0, 330], [150, 230], [190, 110], [340, 130], [250, 40], [360, -40], [200, -40], [120, -210], [0, -170], [-120, -210]]); st(g, '#FFC81E', 16);
    for (const s of [-1, 1]) { poly(g, [[s * 40, -10], [s * 150, -70], [s * 130, 30]]); st(g, '#FFFFFF', 10); g.fillStyle = '#D02A10'; g.beginPath(); g.arc(s * 104, -14, 17, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(s * 34, 140, 13, 0, 7); g.fill(); }
    poly(g, [[-140, 190], [140, 190], [0, 300]]); st(g, '#7A1408', 10); g.fillStyle = '#FFF'; for (const x of [-100, -45, 45, 100]) { poly(g, [[x - 20, 188], [x + 20, 188], [x, 236]]); st(g, '#FFF', 6); }
  }, { pw: 1024, ph: 1024, z: (o.z ?? 0.3) + 0.05, alphaTest: 0.2, fog: false });
  hd.material.toneMapped = false;
  onUpdate(lt => { const k = ease(clamp((lt - t0) / D, 0, 1)), p = f(k); hd.visible = lt >= t0; hd.position.x = p[0]; hd.position.y = 1.3 + p[1]; hd.rotation.z = Math.cos(k * 9.5) * 0.35; hd.scale.setScalar(0.5 + 0.6 * k); });
  glowSprite(S, '#FFC020', 5, 0, 1.4, -0.5, 0.55); return hd;
}
// boîte en bois de Nezuko (portes qui s'ouvrent à o.open)
export function nezBox(S, o = {}) {
  const s = o.s || 1, G = new THREE.Group(); G.position.set(o.x || 0, o.y || 0, o.z || 0); G.scale.setScalar(s); S.add(G);
  const face = (key, w, h, door) => new THREE.MeshBasicMaterial({ map: texPlane(new THREE.Group(), key, 1, 1, (g, W, H) => { g.fillStyle = '#A8683A'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8A5028'; g.lineWidth = 5; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(i * W / 7, 0); g.lineTo(i * W / 7 + 6, H); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 26; g.strokeRect(0, 0, W, H); g.strokeStyle = '#5A3418'; g.lineWidth = 16; g.strokeRect(34, 34, W - 68, H - 68); if (door) { g.beginPath(); g.arc(W - 74, H / 2, 20, 0, 7); st(g, '#D8B04A', 8); } }, { pw: 512, ph: 700 }).material.map, side: THREE.DoubleSide });
  const mk = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); return m; };
  const wd = new THREE.MeshBasicMaterial({ color: '#7E4A26' }), dk = new THREE.MeshBasicMaterial({ color: '#1A0E10', side: THREE.DoubleSide });
  mk(0.9, 1.15, dk, 0, 0.6, -0.42); for (const x of [-0.45, 0.45]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 0.86), wd); m.position.set(x, 0.6, 0); G.add(m); } for (const y of [0.02, 1.19]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 0.92), new THREE.MeshBasicMaterial({ color: '#8E5630' })); m.position.set(0, y, 0); G.add(m); }
  const doors = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.45, 0.6, 0.44); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 1.12), face('boxDoor', 0.45, 1.12, true)); m.position.x = -sd * 0.225; if (sd > 0) m.scale.x = -1; p.add(m); G.add(p); return [p, sd]; });
  if (o.open !== undefined) onUpdate(lt => { const k = ease(clamp((lt - o.open) / 0.35, 0, 1)); doors.forEach(([p, sd]) => { p.rotation.y = sd * k * 2.0; }); });
  return G;
}
export function letter(S, o = {}) {
  const m = texPlane(S, 'letterZ', o.w || 1.3, (o.w || 1.3) * 1.25, (g, w, h) => { poly(g, [[20, 26], [w - 24, 14], [w - 14, h - 24], [26, h - 14]]); st(g, '#F6EED8', 12); g.fillStyle = '#2A2228'; g.font = '700 58px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const r = rng(3), K = '獪岳鬼成師範切腹雷門弟子責任無念'; for (let c = 0; c < 5; c++) for (let l = 0; l < 7 - (c === 4 ? 3 : 0); l++) g.fillText(K[(c * 7 + l) % K.length], w - 76 - c * 86, 82 + l * 74); }, { x: o.x || 0, y: o.y || 1.3, z: o.z || 0, pw: 512, ph: 640, alphaTest: 0.3 });
  m.rotation.z = o.rz || 0; return m;
}
// Chuntaro, le moineau
export function sparrow(S, o = {}) {
  const m = texPlane(S, 'sparrow', o.s || 0.8, o.s || 0.8, (g, w) => { g.scale(w / 512, w / 512); g.lineJoin = 'round'; poly(g, [[390, 300], [498, 250], [480, 340]]); st(g, '#6A4426', 10); g.beginPath(); g.ellipse(270, 290, 150, 130, 0, 0, 7); st(g, '#F4E8D4', 12); g.beginPath(); g.ellipse(250, 200, 128, 96, 0, Math.PI, 0); g.closePath(); st(g, '#8A5A32', 12); g.beginPath(); g.moveTo(290, 250); g.quadraticCurveTo(430, 210, 440, 330); g.quadraticCurveTo(350, 390, 290, 250); st(g, '#7A4E2A', 10); g.fillStyle = '#5A3A22'; g.beginPath(); g.arc(168, 262, 26, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(196, 222, 16, 0, 7); g.arc(296 - 40, 222, 0, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(191, 216, 6, 0, 7); g.fill(); poly(g, [[132, 226], [78, 246], [134, 262]]); st(g, '#3A3440', 8); g.strokeStyle = '#A86A3A'; g.lineWidth = 12; for (const x of [230, 300]) { g.beginPath(); g.moveTo(x, 412); g.lineTo(x, 462); g.lineTo(x - 26, 470); g.stroke(); } }, { x: o.x || 0, y: o.y || 1, z: o.z || 0, pw: 512, ph: 512, alphaTest: 0.3 });
  const y0 = m.position.y; onUpdate(lt => { m.position.y = y0 + Math.abs(Math.sin(lt * 6)) * 0.07; }); return m;
}
// pluie de pièces
export function coins(S, n = 26, o = {}) {
  const r = rng(o.seed || 8); for (let i = 0; i < n; i++) { const s = 0.16 + r() * 0.1, m = texPlane(S, 'coinZ', s, s, (g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w * 0.44, 0, 7); st(g, '#F2C23A', 26); g.beginPath(); g.arc(w / 2, w / 2, w * 0.31, 0, 7); g.lineWidth = 12; g.strokeStyle = '#A87414'; g.stroke(); g.fillStyle = INK; g.fillRect(w * 0.4, w * 0.4, w * 0.2, w * 0.2); }, { pw: 256, ph: 256, alphaTest: 0.3 });
    const x = (o.x || 0) + (r() - 0.5) * (o.w || 1.6), z = (o.z ?? 0.3) + (r() - 0.5) * 0.7, p = r() * 2.6, sp = 1.4 + r(); onUpdate(lt => { m.position.set(x, 2.6 - ((p + lt * sp) % 2.7), z); m.rotation.y = lt * 6 + i; }); }
}
// arbre où il se cache (grosse branche à y=1.55)
export function hideTree(S, o = {}) {
  const wd = M.lam('#5A3E2A'), t = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 5, 8), wd); t.position.set(o.x ?? 0.75, 2.5, -0.35); t.castShadow = true; S.add(t);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 2.4, 7), wd); b.rotation.z = Math.PI / 2 - 0.08; b.position.set(-0.25, 1.5, -0.12); S.add(b);
  const r = rng(6); for (let i = 0; i < 15; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + r() * 0.5, 0), M.std(i % 2 ? '#3E6A3A' : '#2E5430')); f.position.set((r() - 0.5) * 3.6, 3.1 + r() * 1.5, -0.7 - r()); S.add(f); }
}
Object.assign(ENV, {
  // bord du Sanzu : eau sombre, lycoris rouges
  lilies(S, o = {}) {
    ENV.void(S, { top: '#1A1430', bottom: '#B0688A', floor: '#2A2440', light: '#FFE8F0', hemi: 1.15 });
    const wt = plane(S, 40, 5.2, new THREE.MeshStandardMaterial({ color: '#4A6AB8', roughness: 0.15, metalness: 0.5 }), 0, 0.03, -3.4, -Math.PI / 2); wt.material.emissive = new THREE.Color('#1A2A60');
    for (let i = 0; i < 16; i++) { const m = plane(S, 0.7 + (i % 3) * 0.5, 0.035, new THREE.MeshBasicMaterial({ color: '#C8DCFF', transparent: true, opacity: 0.6 }), (i % 5 - 2) * 0.8, 0.05, -1.4 - (i % 8) * 0.5, -Math.PI / 2); const x0 = m.position.x; onUpdate(lt => { m.position.x = x0 + Math.sin(lt + i) * 0.2; }); }
    const r = rng(9); const put = (x, z, k) => { const m = texPlane(S, 'lycoris', 0.62 * k, 0.95 * k, (g, w, h) => { g.lineCap = 'round'; const L = (c, lw, f) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); f(); g.stroke(); }; for (const [c, lw] of [[INK, 26], ['#3E8A4A', 14]]) L(c, lw, () => { g.moveTo(w / 2, h - 6); g.lineTo(w / 2, h * 0.34); }); for (const [c, lw] of [[INK, 30], ['#E0202C', 19]]) for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.02 + i * 0.137); L(c, lw, () => { g.moveTo(w / 2, h * 0.33); g.quadraticCurveTo(w / 2 + Math.cos(a) * 130, h * 0.33 + Math.sin(a) * 90, w / 2 + Math.cos(a) * 205, h * 0.33 + Math.sin(a) * 190 - 20 + Math.abs(Math.cos(a)) * 70); }); } for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + i * 0.11); L('#FF7A7A', 6, () => { g.moveTo(w / 2, h * 0.33); g.lineTo(w / 2 + Math.cos(a) * 170, h * 0.33 + Math.sin(a) * 215); }); } }, { x, y: 0.47 * k, z, pw: 512, ph: 780, alphaTest: 0.3 }); const p = r() * 6; onUpdate(lt => { m.rotation.z = Math.sin(lt * 1.4 + p) * 0.06; }); };
    for (let i = 0; i < 26; i++) put((i % 2 ? 1 : -1) * (0.55 + r() * 1.6), 0.2 + r() * 1.3 - (i % 3 ? 0 : 0.6), 0.6 + r() * 0.35); for (let i = 0; i < 30; i++) put((r() - 0.5) * 7, -6.1 - r() * 1.4, 0.8 + r() * 0.4);
    particles(S, { n: 90, box: [6, 4, 8], center: [0, 0, -2], color: '#FFD8A0', size: 0.06, vel: [0.05, 0.25, 0], wobble: 0.4 });
    return S;
  },
});
export { ENV, flies, sting, colorArc, demonEyes, hearts, ribbon, wipe, bowls };
