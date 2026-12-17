// Décors One Piece (arc Romance Dawn) : mer, navires, Fuchsia, bar, échafaud, pont d'Alvida, base de la Marine
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, canvasTex, texPlane, clamp, ease } from './engine.js';
import { ENV, konohaHouse, rockMesh } from './envs_nt.js';

// ---------------------------------------------------------------- textures
const seaTex = (c1, c2) => canvasTex('sea' + c1 + c2, 512, 512, (g, w, h) => {
  g.fillStyle = c1; g.fillRect(0, 0, w, h); const r = rng(17);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 30; g.strokeStyle = r() > 0.5 ? c2 : 'rgba(255,255,255,0.35)'; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); }
}, [30, 30]);
export function jollyTex(kind = 'skull') {
  return canvasTex('jolly' + kind, 512, 384, (g, w, h) => {
    g.fillStyle = '#121014'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(256, 190); g.strokeStyle = '#F2F0EA'; g.lineCap = 'round';
    g.lineWidth = 34; g.beginPath(); g.moveTo(-130, -110); g.lineTo(130, 110); g.moveTo(130, -110); g.lineTo(-130, 110); g.stroke();
    g.fillStyle = '#F2F0EA'; g.beginPath(); g.arc(0, -16, 84, 0, 7); g.fill(); g.fillRect(-46, 40, 92, 50);
    g.fillStyle = '#121014'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 32, -16, 20, 24, 0, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(0, 14); g.lineTo(-10, 32); g.lineTo(10, 32); g.fill();
    g.fillRect(-24, 62, 8, 28); g.fillRect(-4, 62, 8, 28); g.fillRect(16, 62, 8, 28);
    if (kind === 'straw') { g.fillStyle = '#EAC35A'; g.beginPath(); g.ellipse(0, -78, 120, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -96, 64, 40, 0, Math.PI, 0); g.fill(); g.fillStyle = '#C8242C'; g.fillRect(-64, -100, 128, 18); }
    if (kind === 'shanks') { g.strokeStyle = '#C8242C'; g.lineWidth = 8; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(14 + k * 14, -60); g.lineTo(26 + k * 14, 26); g.stroke(); } }
    if (kind === 'alvida') { g.fillStyle = '#E8608A'; g.beginPath(); g.arc(0, -96, 40, 0, 7); g.fill(); }
    if (kind === 'bandit') { g.fillStyle = '#121014'; g.fillRect(-100, -120, 200, 26); }
    g.restore();
  });
}

// ---------------------------------------------------------------- éléments
export function sea(S, o = {}) {
  const { color = '#1E6AA8', foam = '#6AB4E0', y = 0, speed = 0.02, size = 400 } = o;
  const t = seaTex(color, foam);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 1, 1), new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: t, roughness: 0.35, metalness: 0.1 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; S.add(m);
  onUpdate(lt => { t.offset.set(lt * speed, lt * speed * 0.6); });
  return m;
}
export function ship(S, x, y, z, o = {}) {
  const { s = 1, hull = '#6A3E22', sail = '#F2ECDC', flag = 'skull', ry = 0, masts = 2, rock = true, sailMark = null, figure = null } = o;
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); S.add(g);
  const hg = new THREE.CylinderGeometry(1.4, 1.0, 8, 8, 1, false, 0, Math.PI); const h = new THREE.Mesh(hg, M.std(hull)); h.rotation.set(0, 0, Math.PI / 2); h.rotation.x = Math.PI / 2; h.rotation.z = Math.PI / 2; h.scale.set(1, 1, 1);
  const hull3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 8), M.std(hull, T.wood(hull, '#3A2010', [2, 2]))); hull3.position.y = 0.4; hull3.castShadow = true; g.add(hull3);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 4), M.std(hull)); bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(0, 0.4, 5.1); bow.scale.set(1, 1, 0.6); g.add(bow);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 7.6), M.lam('#A8865A')); deck.position.y = 1.12; g.add(deck);
  const stern = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 1.8), M.std(hull)); stern.position.set(0, 1.6, -3.1); g.add(stern);
  for (let i = 0; i < masts; i++) {
    const mz = masts === 1 ? 0.6 : 1.8 - i * 3;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 7, 6), M.lam('#4A3020')); mast.position.set(0, 4.5, mz); g.add(mast);
    const st = canvasTex('sail' + sail + (sailMark || '') + i, 256, 256, (c, w, hh) => { c.fillStyle = sail; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 3; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64, hh); c.stroke(); } if (sailMark && i === 0) { c.drawImage(jollyTex(sailMark).image, 28, 50, 200, 150); } });
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.8, 6, 4), new THREE.MeshLambertMaterial({ map: st, side: THREE.DoubleSide }));
    const pos = sl.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { const px = pos.getX(k); pos.setZ(k, 0.45 * (1 - (px / 1.7) ** 2)); }
    sl.position.set(0, 4.8, mz + 0.18); sl.castShadow = true; g.add(sl);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.8, 5), M.lam('#4A3020')); yard.rotation.z = Math.PI / 2; yard.position.set(0, 6.25, mz + 0.1); g.add(yard);
  }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9, 6, 1), new THREE.MeshBasicMaterial({ map: jollyTex(flag), side: THREE.DoubleSide }));
  fl.position.set(0, 8.4, (masts === 1 ? 0.6 : 1.8) - 0.6); fl.rotation.y = Math.PI / 2; g.add(fl);
  const fp = fl.geometry.attributes.position; const fx0 = Array.from({ length: fp.count }, (_, k) => fp.getX(k));
  if (figure) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), M.std(figure)); f.position.set(0, 1.5, 5.8); g.add(f); }
  const ph = x * 0.3;
  onUpdate(lt => {
    if (rock) { g.rotation.z = Math.sin(lt * 1.1 + ph) * 0.035; g.rotation.x = Math.sin(lt * 0.8 + ph) * 0.02; g.position.y = y + Math.sin(lt * 1.3 + ph) * 0.06 * s; }
    for (let k = 0; k < fp.count; k++) fp.setZ(k, Math.sin(lt * 6 + fx0[k] * 4) * 0.08 * (fx0[k] + 0.6));
    fp.needsUpdate = true;
  });
  return g;
}
export function dinghy(S, x, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; S.add(g);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 2.4), M.std('#8A5A30', T.wood('#8A5A30', '#5A3A1A', [1, 1]))); hull.position.y = 0.12; hull.castShadow = true; g.add(hull);
  const in1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 2.2), M.lam('#6A4220')); in1.position.y = 0.3; g.add(in1);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.3), M.lam('#A87A4A')); bench.position.set(0, 0.36, -0.5); g.add(bench);
  if (o.mast) { const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2, 5), M.lam('#4A3020')); mast.position.set(0, 1.2, 0.5); g.add(mast); const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshLambertMaterial({ color: '#F2ECDC', side: THREE.DoubleSide })); sl.position.set(0, 1.4, 0.55); g.add(sl); }
  onUpdate(lt => { g.rotation.z = Math.sin(lt * 1.6) * 0.06; g.position.y = Math.sin(lt * 1.9) * 0.04; });
  return g;
}
export function barrel(S, x, z, y = 0, s = 1) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.32 * s, 0.8 * s, 12), M.lam('#8A5A30', T.wood('#8A5A30', '#5A3A1A', [2, 1]))); b.position.set(x, y + 0.4 * s, z); b.castShadow = true; S.add(b);
  for (const k of [-0.28, 0.28]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.33 * s, 0.025 * s, 4, 16), M.lam('#3A3A40')); r.rotation.x = Math.PI / 2; r.position.set(x, y + (0.4 + k) * s, z); S.add(r); }
  return b;
}
export function gomuFruit(S, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); S.add(g);
  const t = canvasTex('gomuTex', 512, 256, (c, w, h) => { c.fillStyle = '#7A3AA8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4A1A70'; c.lineWidth = 9; for (let k = 0; k < 8; k++) { c.save(); c.translate(32 + k * 64, 128); c.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 4, R = i * 0.6; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.stroke(); c.restore(); } });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 16), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); b.scale.y = 0.9; g.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.14, 6), M.lam('#3A6A2A')); st.position.y = 0.27; st.rotation.z = 0.3; g.add(st);
  const lf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M.lam('#4A9A3A')); lf.scale.set(1.6, 0.3, 0.8); lf.position.set(0.08, 0.32, 0); g.add(lf);
  return g;
}
export function chest(S, x, y, z, s = 1, open = true) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); S.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.6, 0.6), M.lam('#7A4A24', T.wood('#7A4A24', '#4A2A10', [1, 1]))); b.position.y = 0.3; b.castShadow = true; g.add(b);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 12, 1, false, 0, Math.PI), M.lam('#7A4A24')); lid.rotation.z = Math.PI / 2; lid.position.set(0, 0.6, open ? -0.3 : 0); if (open) lid.rotation.x = -1.2; g.add(lid);
  for (const k of [-0.35, 0.35]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.62), M.lam('#C8A040')); band.position.set(k, 0.3, 0); g.add(band); }
  return g;
}
export function seaKing(S, x, y, z, s = 1, open = 1) {
  const m = texPlane(S, 'seaKing' + open, 10 * s, 10 * s, (g, w, h) => {
    g.lineJoin = 'round';
    g.beginPath(); g.moveTo(330, 1024); g.bezierCurveTo(260, 760, 300, 520, 420, 420); g.lineTo(700, 420); g.bezierCurveTo(780, 560, 760, 800, 700, 1024); g.closePath(); g.fillStyle = '#3A7A6A'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#0A1A18'; g.stroke();
    g.fillStyle = '#E8D8A0'; g.beginPath(); g.moveTo(420, 1024); g.bezierCurveTo(390, 800, 420, 620, 500, 520); g.lineTo(600, 520); g.bezierCurveTo(660, 700, 640, 860, 620, 1024); g.fill();
    const jaw = 140 * open;
    g.beginPath(); g.moveTo(300, 450); g.quadraticCurveTo(512, 120, 760, 430); g.lineTo(780, 480); g.quadraticCurveTo(512, 400 - jaw * 0.2, 280, 500); g.closePath(); g.fillStyle = '#3A7A6A'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#0A1A18'; g.stroke();
    g.beginPath(); g.moveTo(280, 500); g.quadraticCurveTo(512, 420 + jaw, 780, 480); g.quadraticCurveTo(512, 640 + jaw, 300, 560); g.closePath(); g.fillStyle = '#2E6458'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(296, 506); g.quadraticCurveTo(512, 440, 772, 486); g.quadraticCurveTo(512, 420 + jaw, 296, 506); g.fillStyle = '#5A0A10'; g.fill();
    g.fillStyle = '#F4F0E0'; for (let k = 0; k < 12; k++) { const xx = 310 + k * 40; g.beginPath(); g.moveTo(xx, 470 - Math.sin(k / 11 * Math.PI) * 40); g.lineTo(xx + 14, 520 - Math.sin(k / 11 * Math.PI) * 40); g.lineTo(xx + 28, 470 - Math.sin(k / 11 * Math.PI) * 40); g.fill(); }
    for (const sx of [400, 640]) { g.beginPath(); g.ellipse(sx, 330, 40, 30, 0, 0, 7); g.fillStyle = '#F2D23A'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0A1A18'; g.stroke(); g.beginPath(); g.ellipse(sx, 330, 9, 24, 0, 0, 7); g.fillStyle = '#0A1A18'; g.fill(); }
    g.strokeStyle = '#22584C'; g.lineWidth = 8; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(330 + k * 10, 640 + k * 60); g.lineTo(690 - k * 6, 640 + k * 60); g.stroke(); }
  }, { x, y, z, pw: 1024, ph: 1024, alphaTest: 0.2 });
  return m;
}
export function windmill(S, x, z, s = 1) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9 * s, 1.4 * s, 6 * s, 8), M.std('#F2ECDC')); t.position.set(x, 3 * s, z); t.castShadow = true; S.add(t);
  const r = new THREE.Mesh(new THREE.ConeGeometry(1.3 * s, 1.6 * s, 8), M.std('#B84A2A')); r.position.set(x, 6.8 * s, z); S.add(r);
  const hub = new THREE.Group(); hub.position.set(x, 5.6 * s, z + 1.2 * s); S.add(hub);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s, 3.4 * s, 0.05), M.lam('#E8DCC0')); b.position.y = 1.8 * s; const arm = new THREE.Group(); arm.rotation.z = k * Math.PI / 2; arm.add(b); hub.add(arm); }
  onUpdate(lt => { hub.rotation.z = lt * 0.6; });
}
function marineBuilding(S, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 5), M.std('#ECECEE')); b.position.y = 3; b.castShadow = true; g.add(b);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 11, 10), M.std('#F2F2F4')); tw.position.set(0, 5.5, 1); g.add(tw);
  const top = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.8, 10), M.std('#2A5AA8')); top.position.set(0, 11.9, 1); g.add(top);
  for (let i = 0; i < 6; i++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), M.lam('#3A5A8A')); wn.position.set(-3 + i * 1.2, 3.6, 2.51); g.add(wn); }
  const sign = texPlane(S, 'marineSign', 3, 0.8, (c, w, h) => { c.fillStyle = '#2A5AA8'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFFFF'; c.font = '900 90px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MARINE', w / 2, h / 2 + 4); }, { pw: 512, ph: 136 });
  sign.position.set(0, 8.5, 2.65); g.add(sign);
  const gull = texPlane(S, 'gullMark', 1.4, 1.4, (c, w, h) => { c.fillStyle = '#2A5AA8'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 6, 0, 7); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 150); c.quadraticCurveTo(128, 70, 196, 150); c.stroke(); }, { pw: 256, ph: 256 });
  gull.position.set(0, 10, 2.62); g.add(gull);
  return g;
}

// ---------------------------------------------------------------- décors
Object.assign(ENV, {
  ocean(S, o = {}) {
    const { mood = 'day', night = false } = o;
    if (night) { setCharTint('#B8C0E0'); sky(S, '#0A1024', '#2A3A70'); stars(S, 300); moon(S, 14, 22, -70, 5); lights(S, { hemi: ['#6A7AB8', '#141020', 0.9], sun: ['#A8B8F0', 0.8, [6, 12, -8]], fog: ['#1A2448', 20, 120], shadowSize: 16 }); sea(S, { color: '#0E2A58', foam: '#2A4A88' }); }
    else if (mood === 'sunset') { setCharTint('#FFD8C0'); sky(S, '#E86A40', '#FFD890', '#F29A5A'); lights(S, { hemi: ['#FFD8B0', '#3A2A3A', 1.0], sun: ['#FFB070', 2.0, [-8, 6, -10]], fog: ['#F0A878', 30, 150], shadowSize: 16 }); sea(S, { color: '#C86A4A', foam: '#F2B890' }); glowSprite(S, '#FFD070', 30, -20, 6, -120, 0.7); }
    else if (mood === 'storm') { setCharTint('#C8CCD8'); sky(S, '#1A2030', '#5A6478'); lights(S, { hemi: ['#8A94A8', '#141820', 0.9], sun: ['#C8D0E0', 0.9, [6, 12, 5]], fog: ['#3A4458', 15, 90], shadowSize: 16 }); sea(S, { color: '#1E3448', foam: '#5A7A90', speed: 0.05 }); }
    else { setCharTint('#F4F0E8'); sky(S, '#3A8AE8', '#D8F0FF'); lights(S, { hemi: ['#FFF4E0', '#2A5A8A', 1.1], sun: ['#FFF4E0', 2.0, [8, 12, 5]], fog: ['#C8E4F8', 40, 180], shadowSize: 16 }); sea(S, {}); }
    if (o.clouds !== false && !night) { const r = rng(3); for (let i = 0; i < 8; i++) glowSprite(S, '#FFFFFF', 18 + r() * 14, (r() - 0.5) * 160, 18 + r() * 20, -110 - r() * 30, mood === 'storm' ? 0.15 : 0.45); }
    return S;
  },
  underwater(S, o = {}) {
    setCharTint('#9AC8E8');
    sky(S, '#0A3A6A', '#020814', '#062448');
    lights(S, { hemi: ['#6AB0E8', '#020814', 1.0], sun: ['#A8E0FF', 1.0, [0, 12, 2]], fog: ['#04203A', 4, 30], shadowSize: 8 });
    for (let k = 0; k < 6; k++) { const ray = texPlane(S, 'ray', 1.2, 16, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(180,230,255,0.5)'); gr.addColorStop(1, 'rgba(180,230,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { x: -6 + k * 2.4, y: 4, z: -6 - (k % 3) * 2, additive: true, pw: 64, ph: 512, fog: false }); ray.rotation.z = 0.25; }
    particles(S, { n: 160, box: [10, 8, 8], center: [0, -2, -1], color: '#CFEFFF', size: 0.08, vel: [0, 0.6, 0], wobble: 0.2 });
    return S;
  },
  village(S, o = {}) {
    const { mood = 'day' } = o;
    if (mood === 'sunset') { setCharTint('#FFDCC8'); sky(S, '#E87A50', '#FFD8A0'); lights(S, { hemi: ['#FFE0C0', '#3A3A2A', 1.1], sun: ['#FFB070', 2.0, [6, 8, 5]], fog: ['#F0B888', 30, 110], shadowSize: 18 }); }
    else { setCharTint('#F4F0E8'); sky(S, '#4A9AE8', '#E0F2FA'); lights(S, { hemi: ['#FFF4E0', '#5A6A3A', 1.1], sun: ['#FFF4E0', 2.0, [8, 12, 5]], fog: ['#D0E8F6', 40, 140], shadowSize: 18 }); }
    ground(S, M.lam('#7AAA4A', T.grass('#7AAA4A', [16, 16])), 120);
    const path = plane(S, 3, 60, M.lam('#C8B088', T.dirt('#C8B088', [2, 20])), 0, 0.01, -10, -Math.PI / 2);
    const r = rng(11); const walls = ['#F2E8D0', '#E8D8B8', '#F4ECDC', '#E0D0B0'], roofs = ['#C8482A', '#5A7AB8', '#D8783A', '#8A5A3A'];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) konohaHouse(S, s * (4.2 + r() * 1.6), 2 - i * 4.5, s * -Math.PI / 2 + (r() - 0.5) * 0.3, { wall: walls[(i + (s > 0)) % 4], roof: roofs[(i * 3 + (s > 0)) % 4], seed: i * 2 + (s > 0) });
    windmill(S, -9, -24, 1.2);
    const s2 = sea(S, { y: -0.3 }); s2.position.z = -230;
    for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + r(), 0), M.std('#3E8A36')); tr.position.set((r() - 0.5) * 40, 2.4, -14 - r() * 20); S.add(tr); const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 2.4, 6), M.lam('#5A3E2A')); tk.position.set(tr.position.x, 1.2, tr.position.z); S.add(tk); }
    if (o.ship) ship(S, 6, -0.3, -34, { s: 1.4, ry: -1.2, flag: 'shanks', sailMark: 'shanks', hull: '#8A2A1E' });
    particles(S, { n: 40, box: [12, 5, 14], center: [0, 0, -3], color: '#FFFFFF', size: 0.12, vel: [0.3, 0.1, 0], wobble: 0.6, tex: 'petal', additive: false, opacity: 0.6 });
    return S;
  },
  harbor(S, o = {}) {
    ENV.ocean(S, o);
    const dock = new THREE.Mesh(new THREE.BoxGeometry(4, 0.3, 14), M.lam('#8A6A4A', T.wood('#8A6A4A', '#5A3A1A', [2, 6]))); dock.position.set(0, 0.5, 2); dock.receiveShadow = true; S.add(dock);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2, 6), M.lam('#5A3A1A')); p.position.set(s * 1.9, 0, 8 - k * 2.6); S.add(p); }
    const land = new THREE.Mesh(new THREE.BoxGeometry(80, 1, 20), M.lam('#7AAA4A', T.grass('#7AAA4A', [16, 4]))); land.position.set(0, 0.2, 18); S.add(land);
    return S;
  },
  bar(S, o = {}) {
    setCharTint('#FFE4C8');
    sky(S, '#2A1A10', '#4A3020');
    lights(S, { hemi: ['#FFD8A8', '#2A1A10', 0.9], sun: ['#FFE0B0', 1.0, [3, 8, 5]], fog: ['#3A2414', 12, 40], shadowSize: 10 });
    ground(S, M.lam('#8A6440', T.wood('#8A6440', '#5A3A1E', [10, 10])), 40);
    box(S, 16, 6, 0.3, M.lam('#A87A4A', T.wood('#A87A4A', '#6A4A2A', [4, 2])), 0, 3, -4);
    for (const s of [-1, 1]) box(S, 0.3, 6, 14, M.lam('#9A6A3E', T.wood('#9A6A3E', '#6A4A2A', [4, 2])), s * 7, 3, 2);
    box(S, 6, 1.1, 0.8, M.lam('#6A4220', T.wood('#6A4220', '#3A2210', [2, 1])), 1.5, 0.55, -2.3);
    box(S, 6.2, 0.12, 1.0, M.lam('#4A2A14'), 1.5, 1.14, -2.3);
    for (let k = 0; k < 3; k++) box(S, 5, 0.08, 0.4, M.lam('#5A3A1E'), 1.5, 2.2 + k * 0.8, -3.75);
    const r = rng(5); const bc = ['#3A8A4A', '#8A3A2A', '#C8A040', '#3A5A8A'];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.4, 6), M.emis(bc[(i + k) % 4], 0.7)); b.position.set(-0.6 + i * 0.5 + r() * 0.1, 2.46 + k * 0.8, -3.7); S.add(b); }
    for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), M.emis('#FFE8B0', 1.1)); w.position.set(-6.84, 2.6, -1 + i * 2.8); w.rotation.y = Math.PI / 2; S.add(w); }
    barrel(S, -4.5, -3.2); barrel(S, -5.3, -3.0); barrel(S, -4.9, -2.3, 0, 0.9);
    for (const [x, z] of [[-2.5, 1], [3.5, 2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 12), M.lam('#7A4A24')); t.position.set(x, 0.85, z); S.add(t); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.85, 6), M.lam('#5A3A1A')); l.position.set(x, 0.42, z); S.add(l); }
    for (const x of [-3, 0, 3]) { const lp = glowSprite(S, '#FFB050', 1.6, x, 4.2, -1, 0.7); const l = new THREE.PointLight('#FFB060', 6, 8, 1.5); l.position.set(x, 4, -1); S.add(l); }
    particles(S, { n: 60, box: [10, 4, 8], center: [0, 0.5, -1], color: '#FFD8A0', size: 0.04, vel: [0.05, 0.08, 0], wobble: 0.3, opacity: 0.6 });
    return S;
  },
  scaffold(S, o = {}) {
    setCharTint('#D8D4D8');
    sky(S, '#2A2A38', '#8A8A98', '#4A4A5A');
    lights(S, { hemi: ['#C8C8D8', '#202028', 1.0], sun: ['#E8E8F0', 1.2, [5, 12, 6]], fog: ['#5A5A6A', 18, 80], shadowSize: 16 });
    ground(S, M.lam('#7A7478', T.stone('#7A7478', [20, 20])));
    const pf = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 4), M.std('#6A4A30', T.wood('#6A4A30', '#3A2414', [3, 2]))); pf.position.set(0, 1.5, -2); pf.castShadow = true; S.add(pf);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3), M.lam('#4A3020')); p.position.set(s * 2.6, 5, -3.4); S.add(p); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 0.3), M.lam('#4A3020')); beam.position.set(0, 7, -3.4); S.add(beam);
    for (let k = 0; k < 6; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2, 0.25, 0.5), M.lam('#5A3A22')); st.position.set(0, 0.25 + k * 0.5, 0.3 + (5 - k) * 0.5 - 0.5); S.add(st); }
    const r = rng(5); for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3 + r() * 2, 6 + r() * 6, 3), M.std(['#8A7A6A', '#9A8A78', '#6A5A4A'][i % 3])); b.position.set((i < 5 ? -1 : 1) * (9 + (i % 5) * 4), 4, -8 - r() * 8); S.add(b); }
    return S;
  },
  deck(S, o = {}) {
    ENV.ocean(S, { mood: o.mood || 'day' });
    const d = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 16), M.lam('#A8865A', T.wood('#A8865A', '#6A4A2A', [4, 6]))); d.position.set(0, 0.0, -2); d.receiveShadow = true; S.add(d);
    for (const s of [-1, 1]) { box(S, 0.25, 1, 16, M.lam('#6A3E22'), s * 5, 0.5, -2); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 14, 8), M.lam('#4A3020')); mast.position.set(0, 7, -5); S.add(mast);
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshLambertMaterial({ map: canvasTex('alvSail', 256, 192, (c, w, h) => { c.fillStyle = '#F2ECDC'; c.fillRect(0, 0, w, h); c.drawImage(jollyTex(o.flag || 'alvida').image, 64, 40, 128, 96); }), side: THREE.DoubleSide })); sl.position.set(0, 8.5, -4.8); S.add(sl);
    barrel(S, -3.5, -4); barrel(S, -4.1, -3.4); barrel(S, 3.6, -6);
    onUpdate(lt => { S.rotation.z = Math.sin(lt * 0.9) * 0.012; });
    return S;
  },
  marineTown(S, o = {}) {
    setCharTint('#F4F0E8'); sky(S, '#3A8AE8', '#E0F2FA');
    lights(S, { hemi: ['#FFF4E0', '#5A4A3A', 1.1], sun: ['#FFF8E8', 2.2, [8, 14, 5]], fog: ['#D0E8F6', 40, 140], shadowSize: 18 });
    ground(S, M.lam('#C8B898', T.stone('#C8B898', [20, 20])));
    marineBuilding(S, 0, -22, 1.2);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(30, 3.2, 0.6), M.std('#E4E0D8')); wall.position.set(0, 1.6, -12); S.add(wall);
    const r = rng(19); const walls = ['#F2E8D0', '#E8D8B8', '#F4ECDC'], roofs = ['#2A5AA8', '#C8482A', '#5A7AB8'];
    if (!o.noHouses) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) konohaHouse(S, s * (5 + r() * 1.5), 2 - i * 3.6, s * -Math.PI / 2, { wall: walls[i % 3], roof: roofs[(i + (s > 0)) % 3], seed: i * 2 + (s > 0) });
    return S;
  },
  yard(S, o = {}) {
    setCharTint('#FFF0D8'); sky(S, '#2A7AD8', '#F8F0D0');
    lights(S, { hemi: ['#FFF4E0', '#6A5A3A', 1.2], sun: ['#FFF0C8', 2.6, [3, 14, 4]], fog: ['#F0E8D0', 30, 110], shadowSize: 12 });
    ground(S, M.lam('#C8A878', T.dirt('#C8A878', [14, 14])));
    for (const [x, z, ry, w] of [[0, -6, 0, 16], [-8, 2, Math.PI / 2, 16], [8, 2, Math.PI / 2, 16]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 3.4, 0.5), M.std('#E8E2D4')); m.position.set(x, 1.7, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; S.add(m); }
    marineBuilding(S, 6, -18, 0.9);
    if (o.post !== false) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), M.lam('#6A4A2A')); p.position.set(0, 1.3, -0.15); p.castShadow = true; S.add(p); const c = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.18, 0.2), M.lam('#6A4A2A')); c.position.set(0, 1.75, -0.15); S.add(c); }
    glowSprite(S, '#FFF8D0', 14, 8, 30, -60, 0.8);
    return S;
  },
});
export { ENV, rockMesh };
