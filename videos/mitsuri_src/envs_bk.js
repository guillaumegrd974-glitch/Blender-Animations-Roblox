// Décors Berserk : champ de bataille, camp, château, cachot, neige, éclipse…
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, shade, texPlane, canvasTex, onUpdate, rain } from './engine.js';
import { ENV } from './envs.js';

function deadTree(S, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g);
  const m = M.lam('#1E1814');
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 4, 7), m); tk.position.y = 2; tk.castShadow = true; g.add(tk);
  [[0.9, 3.2, 0.9], [-0.8, 3.5, -0.8], [0.4, 3.9, 0.3], [-0.5, 2.8, -1.1]].forEach(([dx, y, rz]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.8, 5), m); b.position.set(dx * 0.6, y, 0); b.rotation.z = rz; b.castShadow = true; g.add(b); });
  return g;
}
function tent(S, x, z, ry = 0, c = '#8A7A5E') {
  const t = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.4, 4), M.lam(c)); t.position.set(x, 1.2, z); t.rotation.y = ry + Math.PI / 4; t.castShadow = t.receiveShadow = true; S.add(t); return t;
}
function fire(S, x, z, k = 1) {
  for (let i = 0; i < 5; i++) { const l = box(S, 0.08, 0.08, 0.7, M.lam('#3A2618'), x, 0.05, z, i * 0.7, false); }
  glowSprite(S, '#FF8A30', 1.6 * k, x, 0.4, z, 0.9); glowSprite(S, '#FFD070', 0.7 * k, x, 0.3, z, 1);
  const l = new THREE.PointLight('#FF8A40', 12 * k, 10, 1.4); l.position.set(x, 0.8, z); l.castShadow = true; S.add(l);
  onUpdate(lt => { l.intensity = 12 * k + Math.sin(lt * 13) * 2 + Math.sin(lt * 7.1) * 1.5; });
  particles(S, { n: 70, box: [0.6, 2.5, 0.6], center: [x, 0.2, z], color: '#FFA040', size: 0.06, vel: [0, 0.9, 0], wobble: 0.15 });
}
function spears(S, n, seed, area = [12, 8], cz = -3) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 5), M.lam('#3A2E22')); sp.position.set((r() - 0.5) * area[0], 0.9, cz - r() * area[1]); sp.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8); sp.castShadow = true; S.add(sp); }
}
function crows(S, n = 12, seed = 3, center = [0, 6, -8]) {
  const r = rng(seed); const birds = [];
  for (let i = 0; i < n; i++) {
    const b = texPlane(S, 'crow', 0.5, 0.25, (g, w, h) => { g.fillStyle = '#0A0808'; g.beginPath(); g.moveTo(0, h * 0.3); g.quadraticCurveTo(w * 0.3, h * 0.9, w / 2, h * 0.6); g.quadraticCurveTo(w * 0.7, h * 0.9, w, h * 0.3); g.quadraticCurveTo(w * 0.7, h * 0.6, w / 2, h); g.quadraticCurveTo(w * 0.3, h * 0.6, 0, h * 0.3); g.fill(); }, { pw: 128, ph: 64 });
    const p = [center[0] + (r() - 0.5) * 12, center[1] + r() * 4, center[2] + (r() - 0.5) * 8, r() * 6]; birds.push([b, p]);
  }
  onUpdate(lt => birds.forEach(([b, p]) => { b.position.set(p[0] + Math.sin(lt * 0.4 + p[3]) * 3, p[1] + Math.sin(lt * 2 + p[3]) * 0.3, p[2] + Math.cos(lt * 0.4 + p[3]) * 2); b.scale.y = 0.6 + Math.abs(Math.sin(lt * 7 + p[3])) * 0.6; }));
}
export const behelitTex = () => canvasTex('behelit', 256, 320, (g, w, h) => {
  const gr = g.createRadialGradient(110, 120, 10, 128, 160, 150); gr.addColorStop(0, '#FF5A5A'); gr.addColorStop(1, '#7A0A14'); g.fillStyle = gr;
  g.beginPath(); g.ellipse(128, 165, 108, 145, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2A0006'; g.stroke();
  g.fillStyle = '#2A0006'; [[70, 110, 18, 10], [150, 200, 20, 12], [110, 250, 28, 8]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0.3, 0, Math.PI * 2); g.fill(); });
  g.beginPath(); g.moveTo(128, 140); g.lineTo(118, 180); g.lineTo(134, 182); g.fill();
});
export function brandTex(color = '#FF1A2A') {
  return canvasTex('brand' + color, 256, 256, (g, w, h) => {
    g.translate(128, 128); g.strokeStyle = color; g.lineWidth = 20; g.lineCap = 'round'; g.shadowColor = color; g.shadowBlur = 30;
    g.beginPath(); g.moveTo(0, -80); g.lineTo(0, 100); g.moveTo(0, -20); g.quadraticCurveTo(-60, -40, -70, -105); g.moveTo(0, -20); g.quadraticCurveTo(60, -40, 70, -105); g.moveTo(-30, 40); g.lineTo(30, 40); g.stroke();
  });
}

Object.assign(ENV, {
  battlefield(S, o = {}) {
    const { mood = 'red', rainy = false } = o;
    const P = { red: ['#2A0A0C', '#C04A30', '#7A2A24', '#F0B0A0'], grey: ['#1A1C22', '#7A7C80', '#4A4C52', '#C8CCD8'], night: ['#05060C', '#2A2E40', '#1A1C28', '#A0A8C8'] }[mood];
    setCharTint(P[3]);
    sky(S, P[0], P[1], P[2]);
    lights(S, { hemi: [P[3], '#1A1210', 0.9], sun: [P[3], 1.5, [-6, 8, -6]], fog: [P[2], 10, 60], shadowSize: 16 });
    ground(S, M.lam('#4A3A2E', T.dirt('#4E3E30', [20, 20])));
    spears(S, 26, 5);
    const r = rng(11); for (let i = 0; i < 10; i++) box(S, 0.5 + r() * 0.4, 0.25, 0.3, M.lam('#3A3632'), (r() - 0.5) * 10, 0.12, -2 - r() * 8, r() * 3, true);
    deadTree(S, -3.5, -4, 1.1);
    crows(S, 10, 4);
    particles(S, { n: 200, box: [16, 6, 14], center: [0, 0, -3], color: mood === 'red' ? '#FF8050' : '#C8C8D0', size: 0.06, vel: [0.1, 0.25, 0], wobble: 0.4, opacity: 0.6 });
    if (rainy) rain(S, { center: [0, 0, 0] });
    return S;
  },
  hangTree(S) {
    setCharTint('#E8A898');
    sky(S, '#1A0406', '#D0502A', '#6A1A18');
    lights(S, { hemi: ['#FF9A80', '#1A0808', 0.8], sun: ['#FF8A60', 1.6, [-8, 4, -10]], fog: ['#6A1A18', 10, 50], shadowSize: 12 });
    ground(S, M.lam('#3A2A22', T.dirt('#3E2E24', [20, 20])));
    deadTree(S, 0, -1.5, 1.4);
    // ombre suggérée d'une corde, sans corps
    box(S, 0.02, 1.4, 0.02, M.lam('#1A1410'), 0.75, 4.2, -1.5, 0, false);
    spears(S, 18, 9);
    crows(S, 14, 7, [0, 7, -6]);
    glowSprite(S, '#FF6030', 40, 0, 4, -60, 0.6);
    return S;
  },
  camp(S, o = {}) {
    const { night = true } = o;
    setCharTint(night ? '#E8B898' : '#ECE2D4');
    if (night) { sky(S, '#05060C', '#1A1E30'); stars(S, 300); moon(S, 20, 40, -90, 4); }
    else sky(S, '#7AA0D0', '#E8E0D0');
    lights(S, { hemi: night ? ['#5A6898', '#1A1210', 0.7] : ['#FFF0DC', '#5A4A3A', 1.1], sun: night ? ['#8A9AD0', 0.5, [6, 10, -6]] : ['#FFF0D8', 2.0, [6, 10, 4]], fog: [night ? '#0A0C18' : '#C8C8C0', 12, 50], shadowSize: 14 });
    ground(S, M.lam('#4A4630', T.grass('#4A4A2E', [20, 20])));
    tent(S, -3, -3, 0.3); tent(S, 3.2, -4, -0.2, '#7A6A50'); tent(S, -1, -7, 0.1, '#9A8A6A'); tent(S, 5, -9, 0.4);
    if (night) fire(S, 0, -0.8);
    // bannière du faucon
    box(S, 0.06, 4, 0.06, M.lam('#3A2E22'), 2.0, 2, -2.2, 0, false);
    texPlane(S, 'hawkbanner', 1.0, 1.4, (g, w, h) => { g.fillStyle = '#E8E2D2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2A2A34'; g.beginPath(); g.moveTo(w / 2, h * 0.2); g.lineTo(w * 0.15, h * 0.45); g.lineTo(w * 0.4, h * 0.45); g.lineTo(w / 2, h * 0.8); g.lineTo(w * 0.6, h * 0.45); g.lineTo(w * 0.85, h * 0.45); g.closePath(); g.fill(); }, { x: 2.55, y: 3.2, z: -2.2, pw: 256, ph: 360 });
    return S;
  },
  hall(S) {
    setCharTint('#F2D8C0');
    lights(S, { hemi: ['#FFE0B0', '#3A2418', 1.0], sun: null, fog: ['#2A1810', 10, 34] });
    ground(S, M.lam('#7A5A40', T.stone('#8A7058', [10, 10])), 40);
    plane(S, 16, 8, M.lam('#8A6A50', T.stone('#9A7A5E', [6, 4])), 0, 4, -5);
    for (const x of [-3, 3]) { box(S, 0.6, 8, 0.6, M.lam('#6A5040'), x, 4, -3, 0, true); }
    for (const x of [-1.5, 1.5]) { const w = plane(S, 1.2, 3, M.emis('#5A7AD0', 0.9), x, 4, -4.95); }
    for (const [x, z] of [[-2.2, -1], [2.2, -1]]) { glowSprite(S, '#FFB060', 1.2, x, 2.2, z, 0.9); const l = new THREE.PointLight('#FFA050', 10, 8, 1.4); l.position.set(x, 2.2, z); S.add(l); }
    box(S, 3, 0.05, 2, M.lam('#8A1A24'), 0, 0.03, -1, 0, false);
    return S;
  },
  dungeon(S) {
    setCharTint('#9A9AB0');
    lights(S, { hemi: ['#3A4060', '#080608', 0.6], sun: null, fog: ['#06060A', 6, 22] });
    ground(S, M.lam('#3A3A42', T.stone('#3E3E48', [8, 8])), 30);
    plane(S, 12, 6, M.lam('#3A3A44', T.stone('#44444E', [5, 3])), 0, 3, -2.5);
    for (const x of [-0.6, 0.6]) { for (let k = 0; k < 8; k++) { const ln = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 10), M.std('#5A5A62', null, { metalness: 0.7, roughness: 0.4 })); ln.position.set(x, 3.2 - k * 0.12, -2.4); ln.rotation.y = k % 2 ? Math.PI / 2 : 0; S.add(ln); } }
    const l = new THREE.PointLight('#8AA0E0', 6, 6, 1.4); l.position.set(1.5, 3.5, 0); S.add(l);
    glowSprite(S, '#8AA0E0', 3, 1.5, 4.2, -2.3, 0.4);
    particles(S, { n: 60, box: [5, 4, 3], center: [0, 0, -1], color: '#AAB0D0', size: 0.03, vel: [0.01, 0.03, 0], wobble: 0.2, opacity: 0.5 });
    return S;
  },
  snow(S) {
    setCharTint('#D8E0F0');
    sky(S, '#2A3248', '#B8C4D8');
    lights(S, { hemi: ['#C8D4F0', '#3A4050', 1.0], sun: ['#E8F0FF', 1.0, [5, 8, 4]], fog: ['#A8B4C8', 8, 40], shadowSize: 12 });
    ground(S, M.lam('#E8EEF6'));
    const r = rng(6); for (let i = 0; i < 18; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.8 + r(), 3 + r() * 2, 6), M.lam('#2A3438')); t.position.set((r() - 0.5) * 30, 1.8, -8 - r() * 20); S.add(t); }
    particles(S, { n: 500, box: [14, 8, 14], center: [0, 0, -2], color: '#FFFFFF', size: 0.07, vel: [0.08, -0.4, 0], wobble: 0.3, opacity: 0.9 });
    return S;
  },
  eclipse(S, o = {}) {
    setCharTint('#F0A0A0');
    sky(S, '#0A0004', '#7A0A10', '#3A0408');
    lights(S, { hemi: ['#FF7070', '#100004', 0.9], sun: ['#FF5050', 1.4, [0, 10, -10]], fog: ['#3A0408', 10, 60], shadowSize: 14 });
    ground(S, M.lam('#2A1A1E', T.stone('#3A2428', [12, 12])));
    // soleil noir cerclé de feu
    const sun = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ color: '#000000', fog: false })); sun.position.set(0, 26, -90); S.add(sun);
    const halo = new THREE.Mesh(new THREE.RingGeometry(6, 7.5, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF6040').multiplyScalar(2.2), fog: false })); halo.position.set(0, 26, -89.9); S.add(halo);
    glowSprite(S, '#FF3020', 60, 0, 26, -92, 0.7);
    const r = rng(15); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(2 + r() * 3, 6 + r() * 10, 5), M.lam('#1A0A0E')); m.position.set((r() - 0.5) * 60, 3, -20 - r() * 30); S.add(m); }
    particles(S, { n: 280, box: [16, 8, 14], center: [0, 0, -3], color: '#FF5040', size: 0.07, vel: [0.05, 0.5, 0], wobble: 0.4 });
    return S;
  },
  forest(S) {
    setCharTint('#E0A888');
    sky(S, '#020306', '#0E1220');
    lights(S, { hemi: ['#3A4868', '#080608', 0.5], sun: null, fog: ['#04060C', 6, 26] });
    ground(S, M.lam('#2A2A22', T.dirt('#2E2E26', [16, 16])));
    const r = rng(19); for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 24, z = -2 - r() * 18; if (Math.abs(x) < 1.5 && z > -4) continue; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 7, 6), M.lam('#141210')); t.position.set(x, 3.5, z); S.add(t); }
    fire(S, 0, -0.6, 0.9);
    // yeux de démons dans le noir
    for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 10, y = 0.8 + r() * 2.2, z = -4 - r() * 6; for (const d of [-0.12, 0.12]) glowSprite(S, '#FF2030', 0.25, x + d, y, z, 0.9); }
    return S;
  },
});
export { ENV };
