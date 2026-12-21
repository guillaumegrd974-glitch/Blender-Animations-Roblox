// Décors L'Attaque des Titans (Livaï) : Ville souterraine, chambre, murs et plaine, forêt géante, Shiganshina ; Titans dessinés
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, rain, canvasTex, texPlane, clamp, ease, lantern, camera } from './engine.js';
import { ENV, rockMesh } from './envs_bl.js';

const stoneT = (c, rep) => T.stone(c, rep);
function house(S, x, y, z, o = {}) {
  const { w = 2.4, h = 2.2, d = 2.4, wall = '#8A7A68', roof = '#4A3A30', lit = false, seed = 1, ry = 0 } = o;
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.lam(wall, T.plaster(wall, [2, 1]))); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.78, 1.4, 4), M.lam(roof, T.roof(roof, [4, 2]))); rf.position.y = h + 0.7; rf.rotation.y = Math.PI / 4; rf.scale.z = d / w; rf.castShadow = true; g.add(rf);
  const r = rng(seed);
  for (let i = 0; i < 2; i++) { const on = lit && r() > 0.35; const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.6), on ? M.emis('#FFB860', 1.4) : M.lam('#2A2A34')); wn.position.set(-w / 4 + i * w / 2, h * 0.6, d / 2 + 0.01); g.add(wn); }
  // colombages
  const beam = M.lam('#3A2A20');
  for (const xx of [-w / 2 + 0.05, w / 2 - 0.05]) { const bm = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.05), beam); bm.position.set(xx, h / 2, d / 2 + 0.02); g.add(bm); }
  const bh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.05), beam); bh.position.set(0, h * 0.45, d / 2 + 0.02); g.add(bh);
  return g;
}
export function wall(S, z = -60, o = {}) {
  const { h = 50, w = 400, color = '#9A9488', gate = false } = o;
  const m = M.lam(color, stoneT(color, [40, 5]));
  box(S, w, h, 8, m, 0, h / 2, z, 0, false);
  box(S, w, 1.5, 9, M.lam('#6A665E'), 0, h + 0.7, z, 0, false);
  if (gate) { const gm = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), M.lam('#3A3630')); gm.position.set(o.gx || 0, 6, z + 4.05); S.add(gm); }
  return m;
}
Object.assign(ENV, {
  // ----- la Ville souterraine : caverne immense, maisons entassées, un puits de lumière tout en haut
  underground(S, o = {}) {
    const { shaft = true, dark = false } = o;
    setCharTint(dark ? '#9A92A0' : '#C8B8A8');
    sky(S, '#08070A', '#1E1A1C');
    lights(S, { hemi: ['#9A8AA0', '#1A1414', dark ? 0.75 : 1.0], sun: shaft ? ['#E8E0C8', 1.2, [2, 20, -6]] : null, fog: ['#14110F', 8, 55], shadowSize: 14 });
    ground(S, M.lam('#4A4038', T.dirt('#4A4038', [14, 14])));
    // plafond de roche
    const ceil = plane(S, 200, 200, M.lam('#2A2420', T.dirt('#2A2420', [10, 10])), 0, 34, 0, Math.PI / 2); ceil.material.side = THREE.DoubleSide;
    const r = rng(o.seed || 4);
    for (let i = 0; i < 38; i++) { const x = (r() - 0.5) * 40, z = -5 - r() * 30; if (Math.abs(x) < 3 && z > -9) continue; const tall = 1 + Math.floor(r() * 3);
      for (let k = 0; k < tall; k++) house(S, x, k * 2.6, z, { w: 2 + r(), h: 2.4, d: 2 + r(), wall: ['#6A5E54', '#7A6E60', '#5A524C'][i % 3], roof: '#2E2622', lit: true, seed: i * 3 + k, ry: (r() - 0.5) * 0.4 }); }
    for (let i = 0; i < 10; i++) lantern(S, (r() - 0.5) * 14, 2.5 + r() * 2, -3 - r() * 14, '#FFAA50', i < 3, 0.5);
    // stalactites
    for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.8 + r() * 1.5, 4 + r() * 8, 6), M.std('#2E2824')); c.rotation.x = Math.PI; c.position.set((r() - 0.5) * 60, 30, -4 - r() * 40); S.add(c); }
    if (shaft) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 7, 36, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#FFF0C8', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      b.position.set(o.sx ?? 4, 17, o.sz ?? -18); b.rotation.z = 0.08; S.add(b);
      glowSprite(S, '#FFF4D8', 10, (o.sx ?? 4) + 1.4, 33, o.sz ?? -18, 0.9);
    }
    particles(S, { n: 260, box: [16, 10, 16], center: [0, 0, -4], color: '#C8B898', size: 0.04, vel: [0.04, 0.05, 0], wobble: 0.3, opacity: 0.55, additive: false });
    return S;
  },
  // ----- petite chambre sombre (Kuchel)
  dimRoom(S, o = {}) {
    setCharTint(o.tint || '#B8A8A0');
    sky(S, '#0A0808', '#1A1414');
    lights(S, { hemi: ['#9A8A90', '#2A2020', 1.0], sun: null, fog: ['#0E0A0A', 6, 22] });
    ground(S, M.lam('#4A3A30', T.wood('#4A3A30', '#2A1E16', [4, 4])), 30);
    const wm = M.lam('#5A5048', T.plaster('#5A5048', [3, 1]));
    plane(S, 12, 5, wm, 0, 2.5, -3); plane(S, 12, 5, wm, -3, 2.5, 0, 0, Math.PI / 2); plane(S, 12, 5, wm, 3, 2.5, 0, 0, -Math.PI / 2);
    // lit
    box(S, 2.6, 0.45, 1.3, M.lam('#4A3424'), o.bx ?? -0.4, 0.22, o.bz ?? -1.6);
    box(S, 2.5, 0.12, 1.2, M.lam('#B8ACA0'), o.bx ?? -0.4, 0.5, o.bz ?? -1.6);
    // fenêtre haute (lumière froide)
    const win = plane(S, 0.9, 0.6, M.emis('#8A9AB8', 1.2), 1.2, 3.1, -2.98); glowSprite(S, '#9AAAD0', 3, 1.2, 3.1, -2.9, 0.4);
    const l = new THREE.PointLight('#FFB060', o.candle === false ? 0 : 6, 6, 1.6); l.position.set(1.2, 1.2, -1); S.add(l);
    if (o.candle !== false) ENV.candle(S, 1.2, 0.0, -1.4);
    particles(S, { n: 80, box: [5, 3, 4], center: [0, 0.2, -1], color: '#D8C8B0', size: 0.03, vel: [0.02, 0.04, 0], wobble: 0.2, opacity: 0.5, additive: false });
    return S;
  },
  // ----- plaine hors des murs (jour, pluie, coucher de soleil)
  plain(S, o = {}) {
    const { mood = 'day', wallZ = -90, rainy = mood === 'rain' } = o;
    const P = {
      day: { tint: '#F2EEE6', top: '#5A90D8', bot: '#D8E8F4', hemi: ['#FFF4E0', '#4A6A3A', 1.1], sun: ['#FFF4E0', 2.0], fog: ['#C8DCEC', 25, 140], grass: '#5A8A44' },
      rain: { tint: '#A8B2C0', top: '#3A4250', bot: '#7A8494', hemi: ['#A8B4C8', '#2A3028', 0.9], sun: ['#C8D0E0', 0.7], fog: ['#6A7484', 8, 50], grass: '#3E5A38' },
      sunset: { tint: '#F8D0B0', top: '#C85A3A', bot: '#FFC890', hemi: ['#FFC8A0', '#4A3028', 1.0], sun: ['#FFA060', 1.8], fog: ['#E8A078', 20, 110], grass: '#6A7A3A' },
      dusk: { tint: '#C8A8B8', top: '#2A2448', bot: '#C86A5A', hemi: ['#C8A0B0', '#2A1A20', 0.9], sun: ['#FF8A6A', 1.2], fog: ['#7A4A50', 15, 90], grass: '#3A4A30' },
    }[mood];
    setCharTint(P.tint); sky(S, P.top, P.bot);
    lights(S, { hemi: P.hemi, sun: [P.sun[0], P.sun[1], [6, 12, 4]], fog: P.fog, shadowSize: 16 });
    ground(S, M.lam(P.grass, T.grass(P.grass, [30, 30])), 400);
    if (wallZ) wall(S, wallZ, { color: rainy ? '#6A6A68' : '#A89E8E', gate: o.gate });
    const r = rng(o.seed || 8);
    for (let i = 0; i < 10; i++) rockMesh(S, (r() - 0.5) * 40, 0.1, -8 - r() * 40, 0.3 + r() * 0.6, '#7A7468', i + 3);
    if (rainy) rain(S, { n: 1400, area: [18, 12, 18], center: [0, 0, -2], speed: 16, opacity: 0.5 });
    if (mood === 'sunset') glowSprite(S, '#FFD08A', 40, -10, 6, -120, 0.9);
    return S;
  },
  // ----- forêt des arbres géants
  giantForest(S, o = {}) {
    setCharTint('#C8D0B8');
    sky(S, '#2A4A30', '#8AA87A');
    lights(S, { hemi: ['#C8E0B0', '#1A2414', 0.85], sun: ['#FFF0C8', 1.4, [4, 30, 2]], fog: ['#4A6A48', 10, 70], shadowSize: 18 });
    ground(S, M.lam('#3A5030', T.grass('#3A5030', [30, 30])), 300);
    const r = rng(o.seed || 6); const bark = M.lam('#5A4030', T.wood('#5A4030', '#3A2A1E', [2, 10]));
    for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 60, z = -6 - r() * 50; if (Math.abs(x) < 5 && z > -12) continue; const R = 2.2 + r() * 2;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 1.2, 90, 12), bark); t.position.set(x, 45, z); t.castShadow = true; S.add(t);
      for (let k = 0; k < 3; k++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 10, 6), bark); br.position.set(x + 4, 22 + k * 10, z); br.rotation.z = 1.2; S.add(br); } }
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.4, 60, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#FFF4C8', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); b.position.set(-12 + i * 6, 30, -14 - r() * 20); b.rotation.z = 0.2; S.add(b); }
    particles(S, { n: 120, box: [16, 8, 14], center: [0, 0, -3], color: '#C8E890', size: 0.06, vel: [0.1, -0.1, 0], wobble: 0.5, opacity: 0.6 });
    return S;
  },
  // ----- Shiganshina : toits, mur derrière, poussière
  shiganshina(S, o = {}) {
    const { mood = 'sunset' } = o;
    const dark = mood === 'dusk';
    setCharTint(dark ? '#C8A8A8' : '#F8D8C0');
    sky(S, dark ? '#1A1430' : '#B8502A', dark ? '#B85A48' : '#FFC890', dark ? '#5A2A48' : '#E88A50');
    lights(S, { hemi: [dark ? '#C890A0' : '#FFC8A0', '#3A2420', 1.0], sun: [dark ? '#FF8A6A' : '#FFB070', 1.7, [-6, 12, -4]], fog: [dark ? '#4A2A3A' : '#D8946A', 18, 110], shadowSize: 18 });
    ground(S, M.lam('#8A7460', T.stone('#8A7460', [30, 30])), 300);
    const r = rng(o.seed || 12);
    for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 50, z = -6 - r() * 40; if (Math.abs(x) < 4 && z > -12) continue; house(S, x, 0, z, { w: 3 + r() * 2, h: 3 + r() * 3, d: 3 + r() * 2, wall: ['#C8B8A0', '#B8A890', '#D8C8B0'][i % 3], roof: ['#8A4A3A', '#6A3A30'][i % 2], seed: i, ry: (r() - 0.5) * 0.3 }); }
    wall(S, -70, { color: '#A89E8E', h: 50 });
    if (o.rubble !== false) for (let i = 0; i < 14; i++) rockMesh(S, (r() - 0.5) * 20, 0.3, -3 - r() * 16, 0.3 + r() * 0.9, '#7A6E62', i + 30);
    particles(S, { n: 240, box: [18, 8, 16], center: [0, 0, -4], color: '#D8B898', size: 0.08, vel: [0.25, 0.08, 0], wobble: 0.5, opacity: 0.55, additive: false });
    if (o.rocks) {
      const rocks = []; for (let i = 0; i < 16; i++) rocks.push([rockMesh(S, (r() - 0.5) * 24, 40, -6 - r() * 20, 0.5 + r() * 1.2, '#6A5E52', 60 + i), r() * 1.0, 18 + r() * 10, (r() - 0.5) * 6]);
      onUpdate(lt => { for (const [m, d, v, vx] of rocks) { const t = Math.max(0, lt - d); m.position.y = Math.max(0.6, 40 - v * t); m.rotation.x += 0.08; } });
    }
    return S;
  },
});

// ------------------------------------------------------------- Titans (dessinés à plat, comme les persos)
const INK = '#141016';
function sp(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); }
function fs(g, fill, lw = 10) { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
export function titanTex(kind, o = {}) {
  return canvasTex('titan' + kind + (o.var || ''), 512, 1024, (g, w, h) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'beast') {
      const fur = '#7A5A3A', furD = '#5A3E26', skin = '#C8A888';
      // jambes et bras très longs, couverts de poils
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 60, 640); g.lineTo(256 + s * 90, 1010); g.lineWidth = 80; g.strokeStyle = INK; g.stroke(); g.lineWidth = 66; g.strokeStyle = fur; g.stroke(); }
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 110, 330); g.quadraticCurveTo(256 + s * 220, 600, 256 + s * 200, 900); g.lineWidth = 74; g.strokeStyle = INK; g.stroke(); g.lineWidth = 60; g.strokeStyle = fur; g.stroke(); g.beginPath(); g.ellipse(256 + s * 200, 920, 42, 50, 0, 0, 7); fs(g, skin, 8); }
      sp(g, [[150, 300], [362, 300], [380, 520], [330, 680], [182, 680], [132, 520]]); fs(g, fur);
      g.strokeStyle = furD; g.lineWidth = 6; const r = rng(7); for (let i = 0; i < 80; i++) { const x = 140 + r() * 230, y = 300 + r() * 380; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y + 22); g.stroke(); }
      // tête : crinière + visage humain
      g.beginPath(); g.ellipse(256, 210, 130, 140, 0, 0, 7); fs(g, fur);
      g.beginPath(); g.ellipse(256, 230, 78, 92, 0, 0, 7); fs(g, skin, 8);
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 30, 210, 16, 8, 0, 0, 7); g.fillStyle = '#F2E8C0'; g.fill(); g.beginPath(); g.arc(256 + s * 30, 210, 5, 0, 7); g.fillStyle = INK; g.fill(); }
      g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(236, 192); g.lineTo(220, 186); g.moveTo(276, 192); g.lineTo(292, 186); g.stroke();
      g.beginPath(); g.moveTo(220, 280); g.quadraticCurveTo(256, 300, 292, 280); g.stroke();
      return;
    }
    const female = kind === 'female';
    const skin = female ? '#E8B8A8' : o.skin || '#E2B898', mus = '#C84A4A';
    // jambes
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 52, 640); g.lineTo(256 + s * 66, 1000); g.lineWidth = female ? 72 : 90; g.strokeStyle = INK; g.stroke(); g.lineWidth = female ? 58 : 76; g.strokeStyle = skin; g.stroke(); }
    // bras
    const armY = o.armsUp ? 120 : 640;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 110, 330); g.lineTo(256 + s * (o.armsUp ? 200 : 170), armY); g.lineWidth = 64; g.strokeStyle = INK; g.stroke(); g.lineWidth = 50; g.strokeStyle = skin; g.stroke(); g.beginPath(); g.arc(256 + s * (o.armsUp ? 200 : 170), armY + (o.armsUp ? -10 : 18), 36, 0, 7); fs(g, skin, 8); }
    // torse (ventre rond pour le titan « sourire »)
    if (female) { sp(g, [[160, 310], [352, 310], [340, 470], [310, 660], [202, 660], [172, 470]]); fs(g, skin); }
    else { g.beginPath(); g.moveTo(160, 310); g.lineTo(352, 310); g.quadraticCurveTo(420, 520, 330, 670); g.lineTo(182, 670); g.quadraticCurveTo(92, 520, 160, 310); g.closePath(); fs(g, skin); }
    if (female) { g.strokeStyle = 'rgba(200,74,74,0.45)'; g.lineWidth = 4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(176 + k * 20, 320); g.quadraticCurveTo(190 + k * 16, 480, 210 + k * 12, 650); g.stroke(); } }
    else { g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 560); g.quadraticCurveTo(256, 600, 312, 560); g.stroke(); }
    // tête
    const hr = female ? 96 : 128;
    g.beginPath(); g.ellipse(256, 196, hr * 0.9, hr, 0, 0, 7); fs(g, skin);
    if (female) {
      g.save(); g.beginPath(); g.ellipse(256, 196, hr * 0.9, hr, 0, 0, 7); g.clip(); g.fillStyle = '#F2D272'; g.fillRect(0, 0, 512, 150); g.restore();
      g.beginPath(); g.moveTo(166, 150); for (let k = 0; k <= 8; k++) g.lineTo(166 + k * 22.5, 150 + (k % 2 ? 40 : 10)); g.lineTo(346, 110); g.lineTo(166, 110); g.closePath(); fs(g, '#F2D272', 6);
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 32, 200, 22, 11, 0, 0, 7); g.fillStyle = '#FFF'; g.fill(); g.beginPath(); g.arc(256 + s * 32, 200, 8, 0, 7); g.fillStyle = '#3A7AD0'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.ellipse(256 + s * 32, 200, 22, 11, 0, 0, 7); g.stroke(); }
      g.strokeStyle = mus; g.lineWidth = 5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(206 + k * 20, 240); g.lineTo(210 + k * 18, 282); g.stroke(); }
      g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(232, 262); g.lineTo(280, 262); g.stroke();
    } else {
      // cheveux clairsemés + grand sourire inquiétant
      g.fillStyle = o.hair || '#4A3A2A'; g.beginPath(); g.ellipse(256, 100, 96, 40, 0, Math.PI, 0); g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.arc(256 + s * 38, 180, 14, 0, 7); g.fillStyle = '#FFF'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(256 + s * 38, 182, 5, 0, 7); g.fillStyle = INK; g.fill(); }
      g.beginPath(); g.moveTo(150, 236); g.quadraticCurveTo(256, 330, 362, 236); g.quadraticCurveTo(256, 280, 150, 236); g.closePath(); fs(g, '#F6F2EA', 7);
      g.lineWidth = 3; for (let k = 0; k < 12; k++) { const x = 168 + k * 16; g.beginPath(); g.moveTo(x, 244 + Math.sin(k / 11 * Math.PI) * 14); g.lineTo(x, 262 + Math.sin(k / 11 * Math.PI) * 30); g.stroke(); }
    }
  });
}
export function titan(S, kind, o = {}) {
  const { x = 0, z = -6, h = 10, flip = false, tint = null } = o;
  const mat = new THREE.MeshBasicMaterial({ map: titanTex(kind, o), alphaTest: 0.5, side: THREE.DoubleSide, color: tint || '#D0C0B4' });
  const geo = new THREE.PlaneGeometry(h / 2, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, o.y || 0, z); if (flip) m.scale.x = -1; m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.5 });
  S.add(m);
  const ph = o.seed || 0;
  onUpdate(lt => { m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); if (o.sway !== false) m.rotation.z = Math.sin(lt * 1.2 + ph) * 0.03; });
  return m;
}
// vapeur blanche (titans tranchés)
export function steam(S, x, y, z, o = {}) {
  return particles(S, { n: o.n || 260, box: o.box || [2.4, 4, 1.2], center: [x, y, z], color: '#F4F2EE', size: o.size || 0.35, vel: [0.1, 0.9, 0], wobble: 0.5, opacity: 0.35, additive: false, seed: o.seed || 5 });
}
export { ENV, rockMesh, house };
