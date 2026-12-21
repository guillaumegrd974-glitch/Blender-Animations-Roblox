// Décors Naruto (Obito) : forêt, grotte, caverne de Madara, Konoha, champ de bataille, Tsukuyomi
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, canvasTex, texPlane, clamp, ease } from './engine.js';
import { ENV } from './envs_ds.js';

function tree(S, x, z, s = 1, night = false, seed = 1) {
  const r = rng(seed);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.3 * s, 4 * s, 7), M.lam(night ? '#2A2420' : '#5A3E2A')); t.position.set(x, 2 * s, z); t.castShadow = true; S.add(t);
  const col = night ? ['#14281E', '#1A3426'] : ['#2E6A2E', '#3E8A36', '#4E9A3A'];
  for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry((1.3 - k * 0.25) * s, 0), M.std(col[k % col.length])); f.position.set(x + (r() - 0.5) * 0.6 * s, (3.6 + k * 0.9) * s, z + (r() - 0.5) * 0.6 * s); f.castShadow = true; S.add(f); }
}
export function rockMesh(S, x, y, z, s = 1, color = '#7A6A58', seed = 1) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M.std(color)); const r = rng(seed);
  m.position.set(x, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.set(1, 0.8 + r() * 0.4, 1); m.castShadow = m.receiveShadow = true; S.add(m); return m;
}
export function konohaHouse(S, x, z, ry = 0, o = {}) {
  const { w = 3, h = 2.4, d = 3, wall = '#E8D8B8', roof = '#C8602A', night = false, seed = 1 } = o;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.lam(wall)); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.85, 1.0, 4), M.lam(roof)); rf.position.y = h + 0.5; rf.rotation.y = Math.PI / 4; rf.scale.z = d / w; rf.castShadow = true; g.add(rf);
  const r = rng(seed);
  for (let i = 0; i < 2; i++) { const on = night && r() > 0.3; const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), on ? M.emis('#FFC070', 1.2) : M.lam('#5A6A8A')); wn.position.set(-w / 4 + i * w / 2, h * 0.62, d / 2 + 0.01); g.add(wn); }
  return g;
}
Object.assign(ENV, {
  forest(S, o = {}) {
    const { night = false, mood = 'day', moonBig = false, n = 26 } = o;
    if (night) {
      setCharTint('#A8B8E8');
      sky(S, '#0A1430', '#2A3E78', '#1A2A58');
      lights(S, { hemi: ['#7A90D8', '#101428', 0.9], sun: ['#B8C8FF', 0.9, [-4, 8, -8]], fog: ['#1A2850', 10, 50], shadowSize: 14 });
      if (moonBig) moon(S, 0, 9, -40, 9, '#EAF0FF'); else { stars(S, 300); moon(S, -8, 26, -70, 5, '#EAF0FF'); }
    } else {
      const sunset = mood === 'sunset';
      setCharTint(sunset ? '#F8D8C0' : '#F2F0EA');
      sky(S, sunset ? '#E87A50' : '#5A9AE8', sunset ? '#FFD8A0' : '#D8ECFA');
      lights(S, { hemi: ['#FFF4E0', '#3A5A2A', 1.1], sun: [sunset ? '#FFB070' : '#FFF8E8', 2.0, [6, 10, 5]], fog: [sunset ? '#F0B888' : '#C8E0F0', 18, 60], shadowSize: 14 });
    }
    ground(S, M.lam(night ? '#1E3020' : '#4E8A3A', T.grass(night ? '#22382A' : '#4A8A38', [16, 16])));
    const r = rng(o.seed || 5);
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 30, z = -3 - r() * 24; if (Math.abs(x) < 2.2 && z > -7) continue; tree(S, x, z, 0.9 + r() * 0.6, night, i + 3); }
    particles(S, { n: 70, box: [12, 5, 10], center: [0, 0, -2], color: night ? '#7AC8FF' : '#8ACB5A', size: night ? 0.05 : 0.1, vel: [0.2, -0.15, 0], wobble: 0.5, tex: night ? 'dot' : 'petal', additive: night, opacity: 0.8 });
    return S;
  },
  cave(S, o = {}) {
    const { collapse = false, dark = false } = o;
    setCharTint(dark ? '#B8A898' : '#F0DCC4');
    sky(S, '#1A140E', '#3A2A1E');
    lights(S, { hemi: ['#E8C8A0', '#1A120A', dark ? 0.6 : 1.0], sun: ['#FFE0B0', 1.4, [2, 10, 3]], fog: ['#2A2018', 6, 30], shadowSize: 10 });
    ground(S, M.lam('#7A6450', T.dirt('#7A6450', [10, 10])));
    const r = rng(9);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 1.2 + Math.PI * 0.9; const R = 6 + r() * 3; rockMesh(S, Math.cos(a) * R, r() * 4, Math.sin(a) * R - 2, 1.6 + r() * 1.6, i % 2 ? '#6A5A48' : '#5A4A3A', i + 1); }
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.3, 12, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#FFE8B0', transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); b.position.set(-3 + i * 2, 5, -4 - r() * 3); b.rotation.z = 0.15; S.add(b); }
    particles(S, { n: 220, box: [10, 5, 8], center: [0, 0, -1], color: '#D8C0A0', size: 0.05, vel: [0.05, collapse ? -0.6 : 0.05, 0], wobble: 0.3, opacity: 0.6, additive: false });
    if (collapse) {
      const rocks = []; for (let i = 0; i < 10; i++) rocks.push([rockMesh(S, (r() - 0.5) * 5, 8, -1 - r() * 4, 0.25 + r() * 0.4, '#6A5A48', 40 + i), r() * 1.5, 2 + r() * 4]);
      onUpdate(lt => { for (const [m, d, v] of rocks) { const t = Math.max(0, lt - d); m.position.y = Math.max(0.3, 8 - v * t * t * 2); m.rotation.x += 0.05; } });
    }
    return S;
  },
  madaraCave(S) {
    setCharTint('#C8E8E0');
    sky(S, '#04100E', '#0E2A28');
    lights(S, { hemi: ['#6AC8B8', '#06100E', 0.9], sun: ['#A8FFE8', 1.0, [3, 8, 4]], fog: ['#082220', 5, 28], shadowSize: 10 });
    ground(S, new THREE.MeshStandardMaterial({ color: '#1A2A2E', roughness: 0.4, metalness: 0.3 }));
    // énorme arbre et racines
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 14, 10), M.std('#3A2E3A')); tr.position.set(0, 7, -7); S.add(tr);
    const r = rng(21);
    for (let i = 0; i < 12; i++) { const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.35, 6 + r() * 4, 6), M.std(i % 2 ? '#4A3A48' : '#3A3040')); rt.position.set((r() - 0.5) * 12, 3 + r() * 3, -3 - r() * 5); rt.rotation.z = (r() - 0.5) * 1.4; rt.rotation.x = (r() - 0.5) * 0.6; S.add(rt); }
    // lit de pierre
    box(S, 2.4, 0.5, 1.2, M.std('#8A9AA0'), 0, 0.25, -0.6);
    const gl = new THREE.PointLight('#5AFFD0', 14, 12, 1.4); gl.position.set(1, 2.5, 0); S.add(gl);
    glowSprite(S, '#5AFFD0', 6, 2, 3, -3, 0.35);
    particles(S, { n: 200, box: [10, 5, 8], center: [0, 0, -2], color: '#8AFFE0', size: 0.05, vel: [0, 0.2, 0], wobble: 0.4, opacity: 0.8 });
    return S;
  },
  konoha(S, o = {}) {
    const { night = false, fire = false } = o;
    if (fire) {
      setCharTint('#FFC8A8'); sky(S, '#1A0404', '#C83A1A', '#6A1408');
      lights(S, { hemi: ['#FF9A6A', '#200808', 1.0], sun: ['#FFB080', 1.2, [-6, 8, -6]], fog: ['#4A1408', 12, 60], shadowSize: 16 });
    } else if (night) {
      setCharTint('#B8C0E0'); sky(S, '#0A1024', '#2A3460'); stars(S, 300); moon(S, 10, 28, -70, 5);
      lights(S, { hemi: ['#6A7AB8', '#141020', 0.9], sun: ['#A8B8F0', 0.8, [6, 12, -8]], fog: ['#1A2040', 14, 60], shadowSize: 16 });
    } else {
      setCharTint('#F4F0E8'); sky(S, '#5A9AE8', '#E0F0FA');
      lights(S, { hemi: ['#FFF4E0', '#5A4A3A', 1.1], sun: ['#FFF4E0', 2.0, [8, 12, 5]], fog: ['#D0E4F2', 30, 120], shadowSize: 16 });
    }
    ground(S, M.lam('#B8A888', T.dirt('#B0A080', [14, 14])));
    const r = rng(7); const walls = ['#E8D8B8', '#F0E4C8', '#D8C8A8', '#E8C8A8'], roofs = ['#C8602A', '#B84A2A', '#D87A3A', '#5A7AA8'];
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) konohaHouse(S, s * (4.6 + r() * 1.5), 4 - i * 4, s * -Math.PI / 2 + (r() - 0.5) * 0.3, { wall: walls[(i + (s > 0)) % 4], roof: roofs[(i * 3 + (s > 0)) % 4], night: night || fire, seed: i * 2 + (s > 0) });
    // falaise des Hokage au fond
    const cl = new THREE.Mesh(new THREE.BoxGeometry(40, 14, 4), M.std(fire ? '#5A2A1A' : '#A89078')); cl.position.set(0, 7, -32); S.add(cl);
    for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1.8, 8, 6), M.std(fire ? '#6A3A2A' : '#B8A088')); h.position.set(-6 + i * 4, 9, -30); h.scale.z = 0.5; S.add(h); }
    if (fire) {
      for (let i = 0; i < 10; i++) { const x = (r() - 0.5) * 14, z = -4 - r() * 20; const g = glowSprite(S, i % 2 ? '#FF5A1A' : '#FFA03A', 3 + r() * 3, x, 1.5, z, 0.75); onUpdate(lt => { g.scale.y = 4 * (1 + 0.2 * Math.sin(lt * 9 + i)); }); }
      const lf = new THREE.PointLight('#FF6A2A', 20, 30, 1.2); lf.position.set(0, 3, -6); S.add(lf); onUpdate(lt => { lf.intensity = 20 + Math.sin(lt * 13) * 4; });
      particles(S, { n: 400, box: [16, 8, 24], center: [0, 0, -6], color: '#FF8040', size: 0.08, vel: [0.1, 0.8, 0], wobble: 0.4 });
    } else particles(S, { n: 60, box: [12, 5, 14], center: [0, 0, -3], color: '#8ACB5A', size: 0.1, vel: [0.2, -0.15, 0], wobble: 0.5, tex: 'petal', additive: false, opacity: 0.8 });
    return S;
  },
  memorial(S) {
    ENV.forest(S, { mood: 'sunset', n: 14 });
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.9, 3.2, 4), M.std('#4A5068')); st.position.set(0, 1.6, -1); st.rotation.y = Math.PI / 4; st.castShadow = true; S.add(st);
    texPlane(S, 'stoneNames', 0.7, 1.6, (g, w, h) => { g.fillStyle = 'rgba(220,230,255,0.6)'; g.font = '900 30px serif'; g.textAlign = 'center'; for (let c = 0; c < 4; c++) for (let k = 0; k < 9; k++) g.fillText('一ニ三十木口日'[(c * 3 + k) % 7], 60 + c * 130, 40 + k * 100); g.font = '900 110px Mont'; g.fillStyle = '#FFE0A0'; g.shadowColor = '#FFB040'; g.shadowBlur = 20; g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.fillText('OBITO', 0, 40); g.restore(); }, { x: 0, y: 1.3, z: -0.42, pw: 512, ph: 1170 });
    return S;
  },
  redWar(S, o = {}) {
    setCharTint('#FFB8A8');
    sky(S, '#1A0204', '#B8301A', '#5A0A0A');
    lights(S, { hemi: ['#FF8A6A', '#1A0606', 1.0], sun: ['#FF9A7A', 1.4, [-5, 9, -8]], fog: ['#3A0808', 10, 60], shadowSize: 16 });
    ground(S, M.lam('#4A2A22', T.dirt('#4A2A22', [20, 20])));
    const m = moon(S, 0, o.moonY || 14, -60, o.moonR || 9, '#FF3A2A');
    if (o.tsuki) { texPlane(S, 'tsukiEye', 14, 14, (g, w, h) => { g.translate(w / 2, h / 2); g.strokeStyle = '#4A0408'; g.lineWidth = 10; for (const k of [0.18, 0.34, 0.5, 0.66, 0.82]) { g.beginPath(); g.arc(0, 0, w / 2 * k * 0.9, 0, 7); g.stroke(); } for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9; g.beginPath(); g.arc(Math.cos(a) * w * 0.25, Math.sin(a) * w * 0.25, 16, 0, 7); g.fillStyle = '#4A0408'; g.fill(); } }, { x: 0, y: o.moonY || 14, z: -59.5, pw: 1024, ph: 1024, fog: false }); }
    const r = rng(13); for (let i = 0; i < 14; i++) rockMesh(S, (r() - 0.5) * 30, 0.3, -6 - r() * 25, 0.6 + r() * 1.5, '#3A2220', i + 9);
    particles(S, { n: 260, box: [16, 8, 14], center: [0, 0, -3], color: '#FF6A40', size: 0.07, vel: [0.1, 0.4, 0], wobble: 0.4 });
    return S;
  },
  whiteLight(S) {
    setCharTint('#F4EEE8');
    sky(S, '#E8D8C8', '#FFF4E4');
    lights(S, { hemi: ['#FFFFFF', '#C8B8A8', 1.0], sun: ['#FFF8F0', 1.0, [2, 8, 6]], fog: ['#F4E8D8', 14, 60], shadowSize: 8 });
    ground(S, new THREE.MeshStandardMaterial({ color: '#D8CCBE', roughness: 0.6 }));
    glowSprite(S, '#FFF0D0', 8, 0, 5, -30, 0.3);
    particles(S, { n: 160, box: [8, 5, 6], center: [0, 0, -1], color: '#FFE8B0', size: 0.06, vel: [0, 0.3, 0], wobble: 0.4 });
    return S;
  },
  speed(S, o = {}) {
    ENV.void(S, { top: o.top || '#0A0A14', bottom: o.bottom || '#2A1A30', light: o.light || '#FFFFFF' });
    return S;
  },
});
export { ENV };
