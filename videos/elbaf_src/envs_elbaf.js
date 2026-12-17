// Décors de l'arc Elbaf : navire des géants, chambre géante, arbre-monde, souterrain, village, bibliothèque, salle du trône, ciel
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, canvasTex, texPlane, clamp, ease } from './engine.js';
import { ENV, ship, dinghy, barrel, chest, sea, jollyTex } from './envs_op.js';
import { konohaHouse } from './envs_nt.js';

const bark = (c = '#6A4A30') => canvasTex('bark' + c, 256, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(0,0,0,${0.15 + r() * 0.2})`; g.lineWidth = 3 + r() * 6; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, h / 3, x - 20, h * 2 / 3, x + 10, h); g.stroke(); } }, [6, 3]);
function bigTree(S, x, z, r = 14, h = 120, o = {}) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 1.2, h, 16), M.std('#6A4A30', bark())); t.position.set(x, h / 2 - 2, z); t.castShadow = true; S.add(t);
  const rr = rng(o.seed || 3);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + rr() * 0.3; const root = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.08, r * 0.25, r * 1.6, 8), M.std('#5A3E28', bark('#5A3E28'))); root.position.set(x + Math.cos(a) * r * 1.4, r * 0.25, z + Math.sin(a) * r * 1.4); root.rotation.z = Math.cos(a) * 1.1; root.rotation.x = -Math.sin(a) * 1.1; S.add(root); }
  if (o.canopy !== false) for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (1.4 + rr()), 1), M.std(['#3E8A36', '#4E9A3A', '#2E7A2E'][i % 3])); c.position.set(x + (rr() - 0.5) * r * 5, h - 4 + rr() * 16, z + (rr() - 0.5) * r * 4); S.add(c); }
  return t;
}
function vikingHouse(S, x, z, s = 1, ry = 0, c = '#8A6A4A') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); S.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 6), M.std(c, T.wood(c, '#4A3020', [2, 1]))); b.position.y = 1.2; b.castShadow = true; g.add(b);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.4, 2.2, 3, 1), M.std('#5A7A3A')); rf.rotation.z = Math.PI / 2; rf.rotation.y = Math.PI / 2; rf.position.y = 3.2; rf.scale.set(1, 3.1, 0.8); g.add(rf);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6), M.lam('#3A2414')); d.position.set(0, 0.8, 3.01); g.add(d);
  return g;
}
export function mug(S, x, y, z, s = 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4 * s, 0.35 * s, 0.9 * s, 12), M.std('#8A5A30', T.wood('#8A5A30', '#5A3A1A', [2, 1]))); m.position.set(x, y + 0.45 * s, z); m.castShadow = true; S.add(m); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.38 * s, 0.38 * s, 0.1 * s, 12), M.lam('#F4EEDC')); f.position.set(x, y + 0.9 * s, z); S.add(f); return m; }
export function chainLine(S, x0, y0, z0, x1, y1, z1, n = 20, s = 0.18) {
  const g = new THREE.Group(); S.add(g); const mat = M.std('#8A9098', null, { metalness: 0.6, roughness: 0.4 });
  for (let k = 0; k <= n; k++) { const t = k / n; const l = new THREE.Mesh(new THREE.TorusGeometry(s, s * 0.3, 6, 12), mat); l.position.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 0.3, z0 + (z1 - z0) * t); l.rotation.y = k % 2 ? Math.PI / 2 : 0; l.lookAt(x1, y1, z1); if (k % 2) l.rotateZ(Math.PI / 2); g.add(l); }
  return g;
}
export function hammer(S, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); S.add(g);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), M.std('#5A3A1A')); h.position.y = 1.1; g.add(h);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.7), M.std('#8A8E98', null, { metalness: 0.6, roughness: 0.35 })); hd.position.y = 2.3; hd.castShadow = true; g.add(hd);
  for (const sx of [-0.61, 0.61]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.75), M.emis('#8AD8FF', 1.2)); r.position.set(sx, 2.3, 0); g.add(r); }
  return g;
}
export function imuDemon(S, x, y, z, s = 1) {
  const m = texPlane(S, 'imuDemon', 10 * s, 12 * s, (g, w, h) => {
    g.fillStyle = '#06040A'; g.beginPath(); g.moveTo(512, 120); g.bezierCurveTo(820, 160, 980, 600, 900, 1228); g.lineTo(124, 1228); g.bezierCurveTo(44, 600, 204, 160, 512, 120); g.fill();
    for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(512 + s2 * 120, 200); g.quadraticCurveTo(512 + s2 * 330, 100, 512 + s2 * 300, -20); g.quadraticCurveTo(512 + s2 * 260, 120, 512 + s2 * 70, 170); g.fill(); }
    g.beginPath(); g.moveTo(380, 520); g.lineTo(512, 900); g.lineTo(644, 520); g.fill();
    g.shadowColor = '#FF1020'; g.shadowBlur = 50; g.fillStyle = '#FF2A30'; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(512 + s2 * 40, 380); g.lineTo(512 + s2 * 160, 340); g.lineTo(512 + s2 * 140, 400); g.closePath(); g.fill(); }
    g.beginPath(); g.ellipse(512, 250, 30, 46, 0, 0, 7); g.fill();
    g.shadowBlur = 0; g.strokeStyle = '#2A1030'; g.lineWidth = 10; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(240 + k * 70, 700); g.quadraticCurveTo(250 + k * 70, 950, 200 + k * 80, 1220); g.stroke(); }
  }, { x, y, z, pw: 1024, ph: 1228, alphaTest: 0.1 });
  m.material.toneMapped = false;
  glowSprite(S, '#FF1020', 6 * s, x, y + 1.5 * s, z + 0.2, 0.35);
  return m;
}
export function shadowFigure(S, x, y, z, s = 1, eyes = true) {
  const m = texPlane(S, 'imuSil', 2 * s, 4 * s, (g, w, h) => { g.fillStyle = '#050308'; g.beginPath(); g.ellipse(256, 230, 120, 140, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(140, 300); g.lineTo(70, 1024); g.lineTo(442, 1024); g.lineTo(372, 300); g.fill(); for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(256 + s2 * 60, 120); g.lineTo(256 + s2 * 90, 30); g.lineTo(256 + s2 * 110, 130); g.fill(); } if (eyes) { g.shadowColor = '#FF1020'; g.shadowBlur = 30; g.fillStyle = '#FF2A30'; for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(256 + s2 * 50, 230, 26, 12, s2 * 0.3, 0, 7); g.fill(); } } }, { x, y: y + 2 * s, z, pw: 512, ph: 1024, alphaTest: 0.1 });
  m.material.toneMapped = false; return m;
}

Object.assign(ENV, {
  giantDeck(S, o = {}) {
    ENV.ocean(S, { mood: o.mood || 'sunset' });
    const d = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 60), M.lam('#A8865A', T.wood('#A8865A', '#6A4A2A', [12, 12]))); d.position.set(0, -0.5, -10); d.receiveShadow = true; S.add(d);
    for (let i = 0; i < 4; i++) mug(S, -8 + i * 5.5, 0, -9 - (i % 2) * 4, 4);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, 6), M.lam('#7A5A3A', T.wood('#7A5A3A', '#4A3020', [6, 2]))); tb.position.set(0, 3, -16); S.add(tb);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 60, 10), M.lam('#4A3020')); mast.position.set(-14, 30, -22); S.add(mast);
    for (let i = 0; i < 6; i++) glowSprite(S, '#FFB050', 5, -12 + i * 5, 8, -18, 0.5);
    return S;
  },
  toyRoom(S) {
    setCharTint('#FFE8D0'); sky(S, '#3A2A20', '#6A4A30');
    lights(S, { hemi: ['#FFE0C0', '#3A2A1A', 1.1], sun: ['#FFE8C0', 1.6, [8, 14, 6]], fog: ['#5A4030', 20, 90], shadowSize: 20 });
    ground(S, M.lam('#B08A5A', T.wood('#B08A5A', '#7A5A3A', [6, 6])));
    const r = rng(9); const cols = ['#D8402A', '#3A7AD8', '#E8C040', '#4AA84A'];
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 5), M.std(cols[i % 4])); b.position.set((r() - 0.5) * 30, 2.5 + (i === 3 ? 5 : 0), -8 - r() * 20); b.rotation.y = r(); b.castShadow = true; S.add(b); }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 14), M.std('#E85A8A')); ball.position.set(9, 4, -6); ball.castShadow = true; S.add(ball);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(4, 30, 4), M.std('#7A4A24')); leg.position.set(-12, 15, -12); S.add(leg);
    const bear = new THREE.Group(); bear.position.set(-4, 0, -14); S.add(bear); const bm = M.std('#B8864A'); for (const [x, y, z, rr2] of [[0, 4, 0, 4], [0, 9.5, 0, 2.8], [-2, 11.8, 0, 1], [2, 11.8, 0, 1]]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(rr2, 16, 12), bm); sp.position.set(x, y, z); sp.castShadow = true; bear.add(sp); }
    const win = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), M.emis('#FFF0C8', 1.2)); win.position.set(6, 16, -40); S.add(win);
    particles(S, { n: 120, box: [20, 10, 20], center: [0, 0, -8], color: '#FFE8B0', size: 0.08, vel: [0.05, 0.1, 0], wobble: 0.4, opacity: 0.6 });
    return S;
  },
  treeWorld(S, o = {}) {
    setCharTint('#F4F0E8'); sky(S, '#3A8AE8', '#E0F2FA');
    lights(S, { hemi: ['#FFF4E0', '#3A5A2A', 1.1], sun: ['#FFF4E0', 2.0, [20, 40, 10]], fog: ['#C8E0F0', 80, 400], shadowSize: 60 });
    sea(S, { y: -6, color: '#2A7AB8', foam: '#7AC0E8' });
    const isl = new THREE.Mesh(new THREE.CylinderGeometry(70, 90, 12, 24), M.std('#5A8A3A', T.grass('#5A8A3A', [20, 20]))); isl.position.set(0, -6, -120); S.add(isl);
    bigTree(S, 0, -120, 26, 220, { seed: 5 });
    for (let i = 0; i < 6; i++) vikingHouse(S, -40 + i * 16, -70, 2, 0.2 * i);
    glowSprite(S, '#FFF8D0', 60, 60, 120, -300, 0.6);
    return S;
  },
  elbafVillage(S, o = {}) {
    const sunset = o.mood === 'sunset';
    setCharTint(sunset ? '#FFDCC8' : '#F4F0E8'); sky(S, sunset ? '#E87A50' : '#4A9AE8', sunset ? '#FFD8A0' : '#E0F2FA');
    lights(S, { hemi: ['#FFF4E0', '#5A6A3A', 1.1], sun: [sunset ? '#FFB070' : '#FFF4E0', 2.0, [10, 16, 6]], fog: [sunset ? '#F0B888' : '#D0E8F6', 40, 200], shadowSize: 22 });
    ground(S, M.lam('#7AAA4A', T.grass('#7AAA4A', [20, 20])), 300);
    const r = rng(o.seed || 6); for (let i = 0; i < 8; i++) vikingHouse(S, (i % 2 ? 1 : -1) * (10 + r() * 6), -6 - i * 7, 2.2, (i % 2 ? -1 : 1) * 1.3, ['#8A6A4A', '#7A5A3A', '#9A7A5A'][i % 3]);
    bigTree(S, 0, -140, 30, 260, { seed: 2 });
    if (o.fire) { for (let i = 0; i < 10; i++) { const g = glowSprite(S, i % 2 ? '#FF5A1A' : '#FFA03A', 8 + r() * 6, (r() - 0.5) * 40, 3, -10 - r() * 40, 0.8); onUpdate(lt => { g.scale.y = 10 * (1 + 0.2 * Math.sin(lt * 9 + i)); }); } particles(S, { n: 300, box: [40, 15, 40], center: [0, 0, -15], color: '#FF8040', size: 0.15, vel: [0.1, 1.2, 0], wobble: 0.5 }); }
    particles(S, { n: 60, box: [30, 8, 30], center: [0, 0, -10], color: '#FFFFFF', size: 0.15, vel: [0.3, 0.1, 0], wobble: 0.6, tex: 'petal', additive: false, opacity: 0.5 });
    return S;
  },
  underworld(S, o = {}) {
    setCharTint('#D0DCE8'); sky(S, '#04101A', '#1A3448');
    lights(S, { hemi: ['#9AB8D8', '#1A2A3A', 1.4], sun: ['#C8E0F8', 1.4, [4, 14, 6]], fog: ['#0A1C2A', 15, 90], shadowSize: 20 });
    ground(S, M.lam('#3A3C46', T.stone('#3A3C46', [20, 20])));
    const r = rng(8); for (let i = 0; i < 18; i++) { const root = new THREE.Mesh(new THREE.CylinderGeometry(0.4 + r(), 1 + r() * 2, 40, 8), M.std('#3A2A20', bark('#3A2A20'))); root.position.set((r() - 0.5) * 60, 25, -10 - r() * 40); root.rotation.z = (r() - 0.5) * 0.6; S.add(root); }
    for (let i = 0; i < 20; i++) glowSprite(S, i % 2 ? '#5AE8C8' : '#8AA8FF', 1 + r() * 2, (r() - 0.5) * 40, 0.5 + r() * 4, -5 - r() * 40, 0.6);
    particles(S, { n: 200, box: [30, 12, 30], center: [0, 0, -10], color: '#8AE8FF', size: 0.07, vel: [0, 0.15, 0], wobble: 0.5 });
    if (o.wall !== false) { const w = new THREE.Mesh(new THREE.BoxGeometry(60, 40, 2), M.std('#3A3A44', T.stone('#3A3A44', [8, 6]))); w.position.set(0, 20, -12); w.receiveShadow = true; S.add(w); }
    return S;
  },
  library(S) {
    setCharTint('#FFE4C8'); sky(S, '#2A1A10', '#4A3020');
    lights(S, { hemi: ['#FFD8A8', '#2A1A10', 1.0], sun: ['#FFE8C0', 1.2, [3, 10, 6]], fog: ['#3A2414', 15, 60], shadowSize: 12 });
    ground(S, M.lam('#7A5434', T.wood('#7A5434', '#4A2E14', [10, 10])), 60);
    const books = canvasTex('books', 512, 512, (g, w, h) => { g.fillStyle = '#3A2414'; g.fillRect(0, 0, w, h); const r = rng(12); for (let row = 0; row < 4; row++) { let x = 6; while (x < w - 10) { const bw = 12 + r() * 18; g.fillStyle = ['#8A2A2A', '#2A5A8A', '#3A7A3A', '#C8A040', '#6A3A8A', '#A86A3A'][Math.floor(r() * 6)]; g.fillRect(x, row * 128 + 14 + r() * 10, bw, 110); g.fillStyle = 'rgba(255,230,160,0.4)'; g.fillRect(x + 2, row * 128 + 40, bw - 4, 4); x += bw + 2; } g.fillStyle = '#5A3A1E'; g.fillRect(0, row * 128 + 120, w, 8); } }, [3, 3]);
    for (const [x, z, ry] of [[0, -8, 0], [-9, 0, Math.PI / 2], [9, 0, -Math.PI / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(18, 22, 1), M.lam('#FFFFFF', books)); b.position.set(x, 11, z); b.rotation.y = ry; S.add(b); }
    for (let i = 0; i < 6; i++) glowSprite(S, '#FFB050', 3, -6 + i * 2.4, 7, -6, 0.5);
    particles(S, { n: 160, box: [14, 8, 12], center: [0, 0, -2], color: '#FFE0A0', size: 0.05, vel: [0.02, 0.12, 0], wobble: 0.4, opacity: 0.8 });
    return S;
  },
  throne(S, o = {}) {
    setCharTint(o.sepia ? '#F0D8B0' : '#F0E8E0'); sky(S, '#1A1008', '#4A3420');
    lights(S, { hemi: ['#FFE0B0', '#2A1A0A', 1.0], sun: ['#FFE8C0', 1.4, [4, 14, 8]], fog: ['#3A2814', 20, 80], shadowSize: 18 });
    ground(S, M.lam('#6A6058', T.stone('#6A6058', [12, 12])), 80);
    const carpet = plane(S, 4, 40, M.lam('#8A1A2A'), 0, 0.02, -5, -Math.PI / 2);
    for (let i = 0; i < 5; i++) for (const s2 of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 16, 10), M.std('#8A8070')); p.position.set(s2 * 6, 8, -i * 6); p.castShadow = true; S.add(p); const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5), M.lam('#6A1A8A')); bn.position.set(s2 * 5.1, 9, -i * 6); bn.rotation.y = s2 * -Math.PI / 2; S.add(bn); }
    const th = new THREE.Mesh(new THREE.BoxGeometry(5, 8, 2), M.std('#C8A040')); th.position.set(0, 4, -26); S.add(th);
    if (o.sepia) onUpdate(() => {});
    return S;
  },
  skyShip(S, o = {}) {
    ENV.ocean(S, { mood: o.mood || 'sunset' });
    const sh = ship(S, 0, 2, -20, { s: 2.5, ry: 0.9, flag: 'skull', sailMark: null, hull: '#E8E4D8', sail: '#F4F2EA' });
    onUpdate(lt => { sh.position.y = 2 + lt * 2.2; });
    for (let i = 0; i < 8; i++) glowSprite(S, '#FFFFFF', 20, (i - 4) * 14, 10 + (i % 3) * 6, -60, 0.4);
    return sh;
  },
  flood(S) {
    setCharTint('#C8D0E0'); sky(S, '#2A3450', '#7A8AAA');
    lights(S, { hemi: ['#A8B4C8', '#2A2C34', 1.3], sun: ['#C8D0E0', 1.4, [6, 12, 5]], fog: ['#2A3448', 30, 200], shadowSize: 30 });
    ground(S, M.lam('#5A6A3A', T.grass('#5A6A3A', [20, 20])), 300);
    const r = rng(3); for (let i = 0; i < 12; i++) konohaHouse(S, (r() - 0.5) * 60, -10 - r() * 30, r() * 3, { wall: '#C8C0B0', roof: '#6A5A4A', seed: i });
    const wave = texPlane(S, 'wave', 200, 60, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#E8F4FF'); gr.addColorStop(0.15, '#4A8AC8'); gr.addColorStop(1, '#0A2A5A'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, 40 + Math.sin(x * 0.05) * 20); g.lineTo(w, h); g.fill(); }, { x: 0, y: 0, z: -80, pw: 1024, ph: 300 });
    onUpdate(lt => { wave.position.y = -22 + lt * 9; wave.position.z = -70 + lt * 14; });
    return S;
  },
});
export { ENV, ship, dinghy, barrel, chest, sea, jollyTex };
