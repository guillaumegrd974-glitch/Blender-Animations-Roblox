// Décors Giyu Tomioka : maison, montagne de Sagiri + cascade, mont Fujikasane (glycines), ville en ruine, aube, cerisiers
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, canvasTex, texPlane, clamp, ease } from './engine.js';
import { ENV, rockMesh } from './envs_aot.js';
import { cabin } from './envs_tk.js';

function blossomTree(S, x, z, s, cols, seed = 1, trunk = '#4A3A34') {
  const r = rng(seed);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.32 * s, 3.4 * s, 7), M.lam(trunk)); t.position.set(x, 1.7 * s, z); t.rotation.z = (r() - 0.5) * 0.2; t.castShadow = true; S.add(t);
  for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry((0.8 + r() * 0.5) * s, 0), M.std(cols[k % cols.length])); f.position.set(x + (r() - 0.5) * 2.2 * s, (3.2 + r() * 1.2) * s, z + (r() - 0.5) * 1.6 * s); f.castShadow = true; S.add(f); }
}
// gerbe d'eau stylisée (Souffle de l'Eau), façon estampe
export function waterArc(S, o = {}) {
  const m = texPlane(S, 'waterArc', o.w || 3.4, o.w || 3.4, (g, w) => {
    g.translate(w / 2, w / 2); g.lineCap = 'round';
    const arc = (R, lw, c, a0, a1) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, R, a0, a1); g.stroke(); };
    const A0 = Math.PI * 0.85, A1 = Math.PI * 2.1;
    arc(370, 150, '#0E2A6A', A0, A1); arc(370, 126, '#2A6AD0', A0, A1); arc(340, 44, '#5AB0F0', A0, A1); arc(400, 22, '#9ADCFF', A0 + 0.1, A1 - 0.1); arc(372, 10, '#FFFFFF', A0 + 0.2, A1 - 0.05); arc(322, 8, '#DFF6FF', A0 + 0.3, A1 - 0.2);
    for (let k = 0; k < 24; k++) { const a = A0 + (A1 - A0) * k / 23, R = 440 + (k % 3) * 14, r = 16 + (k * 7) % 14; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, r, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#0E2A6A'; g.stroke(); }
    for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(Math.cos(A1) * (320 + k * 28), Math.sin(A1) * (320 + k * 28), 28, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); g.stroke(); }
  }, { x: o.x || 0, y: o.y || 1.2, z: o.z || 0.2, pw: 1024, ph: 1024, fog: false });
  const t0 = o.t0 || 0, d = o.dur || 0.35, a0 = o.a0 ?? -2.2, a1 = o.a1 ?? 0.6;
  if (o.flip) m.scale.x = -1;
  onUpdate(lt => { const k = ease(clamp((lt - t0) / d, 0, 1)); m.visible = lt >= t0; m.rotation.z = a0 + (a1 - a0) * k + (lt - t0) * 0.15; const s = 0.6 + 0.4 * k; m.scale.set(o.flip ? -s : s, s, 1); m.material.opacity = 1 - clamp((lt - t0 - d - (o.hold ?? 0.3)) / 0.3, 0, 1); });
  return m;
}
export function demonEyes(S, n = 9, seed = 19, o = {}) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * (o.w || 6), y = 0.7 + r() * 2.4, z = -2.5 - r() * 5, c = i % 3 ? '#FF2030' : '#FFC030'; for (const d of [-0.12, 0.12]) { const g = glowSprite(S, c, 0.26, x + d, y, z, 0.95); onUpdate(lt => { g.material.opacity = Math.sin(lt * 1.7 + i) > -0.92 ? 0.95 : 0; }); } }
}
Object.assign(ENV, {
  home(S, o = {}) {
    ENV.room(S, { mood: o.mood || 'sunset' });
    if (o.kimono) {
      // kimono de mariage sur son portant
      box(S, 2.6, 0.08, 0.08, M.lam('#2A1A14'), 0, 2.45, -1.2); for (const x of [-1.2, 1.2]) box(S, 0.08, 2.5, 0.08, M.lam('#2A1A14'), x, 1.25, -1.25);
      texPlane(S, 'wedding', 2.3, 2.2, (g, w, h) => {
        g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#141016'; g.fillStyle = '#F8F4EE';
        g.beginPath(); g.moveTo(20, 40); g.lineTo(w - 20, 40); g.lineTo(w - 20, 430); g.lineTo(w * 0.72, 430); g.lineTo(w * 0.72, 330); g.lineTo(w * 0.76, h - 30); g.lineTo(w * 0.24, h - 30); g.lineTo(w * 0.28, 330); g.lineTo(w * 0.28, 430); g.lineTo(20, 430); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = '#C8283A'; g.lineWidth = 26; g.beginPath(); g.moveTo(w * 0.42, 44); g.lineTo(w * 0.54, 420); g.moveTo(w * 0.58, 44); g.lineTo(w * 0.46, 420); g.stroke();
        for (const [x, y, k] of [[150, 300, 1], [w - 150, 300, 1], [w * 0.36, 720, 1.3], [w * 0.62, 820, 1.4], [w * 0.55, 600, 0.9]]) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.05) * 30 * k, y + Math.sin(i * 1.05) * 30 * k, 22 * k, 0, 7); g.fillStyle = i % 2 ? '#E8485A' : '#F2A0A8'; g.fill(); }
        g.fillStyle = '#E8C050'; for (const [x, y] of [[150, 300], [w - 150, 300], [w * 0.36, 720], [w * 0.62, 820]]) { g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); }
      }, { y: 1.42, z: -1.12, pw: 1024, ph: 980, alphaTest: 0.2 });
    }
    return S;
  },
  sagiri(S, o = {}) { // montagne d'Urokodaki
    ENV.mountain(S, { mood: o.mood || 'day', cab: o.cab ?? false, night: !!o.night, cx: 1.4, cz: -5 });
    const r = rng(4); for (let i = 0; i < 12; i++) { const g = glowSprite(S, '#F4F8FF', 4 + r() * 4, (r() - 0.5) * 10, 0.4 + r() * 1.6, -3 - r() * 7, o.fog ?? 0.28); g.material.blending = THREE.NormalBlending; const x0 = g.position.x; onUpdate(lt => { g.position.x = x0 + lt * 0.25; }); }
    return S;
  },
  waterfall(S, o = {}) {
    ENV.forest(S, { mood: o.mood || 'day', n: 12, seed: 8 });
    for (let i = 0; i < 16; i++) { const r = rng(i + 3); rockMesh(S, -5 + (i % 8) * 1.45 + r() * 0.4, (i >> 3) * 2.6 + 1 + r(), -7.5 - r() * 0.8, 1.7 + r() * 0.5, i % 2 ? '#6A7278' : '#59626A', i + 1); }
    const wt = canvasTex('fallTex', 256, 512, (g, w, h) => { g.fillStyle = '#7AC0EE'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.75)' : 'rgba(40,110,200,0.4)'; g.fillRect(r() * w, r() * h, 3 + r() * 8, 60 + r() * 160); } }, [1, 2]);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 9), new THREE.MeshBasicMaterial({ map: wt })); f.position.set(0, 4.3, -5.7); S.add(f); onUpdate(lt => { wt.offset.y = lt * 1.1; });
    plane(S, 9, 4.6, new THREE.MeshStandardMaterial({ color: '#3A86C8', roughness: 0.15, metalness: 0.4 }), 0, 0.03, -4.6, -Math.PI / 2);
    for (let i = 0; i < 6; i++) { const g = glowSprite(S, '#FFFFFF', 2.2, -1.4 + i * 0.55, 0.5, -5.2, 0.5); g.material.blending = THREE.NormalBlending; }
    particles(S, { n: 160, box: [5, 3, 3], center: [0, 0, -4.6], color: '#FFFFFF', size: 0.07, vel: [0, 0.8, 0], wobble: 0.4, additive: false, opacity: 0.8 });
    return S;
  },
  wisteria(S, o = {}) { // mont Fujikasane
    setCharTint(o.dawn ? '#F4DCD0' : '#BCB4EA');
    if (o.dawn) sky(S, '#6A6AB8', '#FFD0A0', '#F0A0A0'); else { sky(S, '#0C0A2A', '#4A3478', '#261C54'); stars(S, 300); moon(S, 5, 24, -70, 3.2, '#E8DCFF'); }
    lights(S, { hemi: [o.dawn ? '#FFE0D0' : '#A890F0', '#1A1030', o.dawn ? 1.2 : 1.0], sun: [o.dawn ? '#FFD0A0' : '#D0C0FF', o.dawn ? 1.8 : 1.0, [4, 9, -6]], fog: [o.dawn ? '#E8B0B0' : '#2E2258', 10, 50], shadowSize: 14 });
    ground(S, M.lam(o.dawn ? '#6A7A5A' : '#3A3458', T.dirt(o.dawn ? '#6E7A5C' : '#3E3860', [14, 14])));
    const mt = new THREE.Mesh(new THREE.ConeGeometry(16, 16, 7), M.std(o.dawn ? '#6A5A8A' : '#241C48')); mt.position.set(0, 5, -36); S.add(mt);
    const cols = o.dawn ? ['#C89AE8', '#B080DC', '#DCB8F2'] : ['#8A5AD0', '#A878E8', '#7444B8'];
    const r = rng(12); for (let i = 0; i < 16; i++) { const s2 = i % 2 ? 1 : -1; blossomTree(S, s2 * (2.4 + r() * 5), -1 - i * 1.3, 0.9 + r() * 0.5, cols, i + 2); }
    if (o.gate) { for (const x of [-1.3, 1.3]) box(S, 0.26, 4, 0.26, M.lam('#A8302A'), x, 2, -6); box(S, 3.6, 0.28, 0.34, M.lam('#A8302A'), 0, 3.9, -6); box(S, 3, 0.2, 0.26, M.lam('#A8302A'), 0, 3.3, -6); }
    particles(S, { n: 170, box: [9, 6, 12], center: [0, 0, -3], color: o.dawn ? '#E0B8FF' : '#C89AFF', size: 0.11, vel: [0.12, -0.35, 0], wobble: 0.5, tex: 'petal', additive: false });
    return S;
  },
  demonWoods(S, o = {}) {
    setCharTint('#A8A8E0');
    sky(S, '#04030E', '#221A48'); if (o.moon !== false) moon(S, -5, 19, -60, 2.6, '#D8CCFF');
    lights(S, { hemi: ['#9088E0', '#2A2050', 1.3], sun: ['#B8B0FF', 0.9, [-4, 9, -7]], fog: ['#120E2C', 6, 28], shadowSize: 10 });
    ground(S, M.lam('#6A649A', T.dirt('#6A649A', [16, 16])));
    const r = rng(31); for (let i = 0; i < 34; i++) { const x = (r() - 0.5) * 20, z = -2 - r() * 18; if (Math.abs(x) < 1.3 && z > -5) continue; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 9, 6), M.lam('#141024')); t.position.set(x, 4.5, z); t.rotation.z = (r() - 0.5) * 0.12; S.add(t); }
    if (o.eyes !== 0) demonEyes(S, o.eyes || 9);
    return S;
  },
  ruins(S, o = {}) { // Tokyo ravagée, bataille finale
    const d = !!o.dawn;
    setCharTint(d ? '#FFE0C4' : '#C8BCD8');
    if (d) sky(S, '#4A5AA0', '#FFC880', '#F08A6A'); else { sky(S, '#14102A', '#A8483A', '#5A2438'); stars(S, 120); }
    lights(S, { hemi: d ? ['#FFD8B8', '#4A3438', 1.2] : ['#D0A0C0', '#4A2430', 1.6], sun: [d ? '#FFC080' : '#FF9070', d ? 2.2 : 1.0, [-4, 6, -12]], fog: [d ? '#E89A78' : '#6A2C34', 10, 55], shadowSize: 14 });
    ground(S, M.lam(d ? '#8A7468' : '#4A4048', T.stone(d ? '#8E7A6E' : '#4E444E', [16, 16])));
    const r = rng(17), wall = d ? '#8A6A5E' : '#3E3038';
    for (let i = 0; i < 12; i++) { const s2 = i % 2 ? 1 : -1, x = s2 * (3.6 + r() * 3), z = 1 - i * 2.4, h = 2 + r() * 5; const b = box(S, 2.6 + r(), h, 2.4, M.lam(wall, T.stone(wall, [2, 3])), x, h / 2 - 0.2, z, r() * 0.4); b.rotation.z = (r() - 0.5) * 0.22; if (!d && r() > 0.4) glowSprite(S, '#FF6A2A', 2.4, x - s2 * 1.2, 0.8, z + 1, 0.55); }
    for (let i = 0; i < 24; i++) { const x = (r() - 0.5) * 11, z = -1.5 - r() * 12; const b = box(S, 0.3 + r() * 0.9, 0.2 + r() * 0.6, 0.3 + r() * 0.8, M.lam(i % 3 ? wall : '#5A2E26'), x, 0.15, z, r() * 3); b.rotation.x = r() * 0.6; }
    if (d) { glowSprite(S, '#FFE8B0', 26, 0, 4, -58, 0.95); particles(S, { n: 160, box: [9, 5, 9], center: [0, 0, -2], color: '#FFE0A0', size: 0.06, vel: [0.05, 0.25, 0], wobble: 0.4 }); }
    else particles(S, { n: 260, box: [11, 6, 12], center: [0, 0, -3], color: '#FF8040', size: 0.07, vel: [0.15, 0.6, 0], wobble: 0.4 });
    return S;
  },
  sakura(S, o = {}) {
    setCharTint('#FFF2EE'); sky(S, '#6AB0F0', '#FFE4EC');
    lights(S, { hemi: ['#FFF4F0', '#6A8A5A', 1.2], sun: ['#FFF4E0', 2.1, [5, 10, 6]], fog: ['#FAD8E4', 16, 60], shadowSize: 14 });
    ground(S, M.lam('#6AA84E', T.grass('#6CA850', [16, 16])));
    plane(S, 2.2, 40, M.lam('#D8C4A0', T.dirt('#D8C4A0', [2, 20])), 0, 0.02, -14, -Math.PI / 2);
    const r = rng(9); for (let i = 0; i < 18; i++) { const s2 = i % 2 ? 1 : -1; blossomTree(S, s2 * (2.6 + r() * 4), 0.5 - i * 1.5, 1 + r() * 0.5, ['#FFB8D0', '#FFD0E0', '#F89ABC'], i + 5, '#5A4038'); }
    if (o.cabin) cabin(S, 0.4, -9, -0.1, { open: true, light: true });
    particles(S, { n: 200, box: [8, 6, 10], center: [0, 0, -1.5], color: '#FFB0CC', size: 0.12, vel: [0.25, -0.4, 0], wobble: 0.6, tex: 'petal', additive: false });
    return S;
  },
  deadCalm(S) { // « Accalmie » : eau parfaitement immobile
    setCharTint('#D8ECFF'); sky(S, '#02081E', '#2A6AB8', '#0E2C66');
    lights(S, { hemi: ['#A8D8FF', '#081430', 1.0], sun: ['#E0F4FF', 1.2, [3, 9, 4]], fog: ['#17428A', 12, 60], shadowSize: 10 });
    ground(S, new THREE.MeshStandardMaterial({ color: '#1A4E98', roughness: 0.08, metalness: 0.7 }));
    glowSprite(S, '#BFE8FF', 16, 0, 1.5, -30, 0.7);
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 72), new THREE.MeshBasicMaterial({ color: '#CFF0FF', transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; S.add(m); onUpdate(lt => { const p = ((lt * 0.6 + k / 3) % 1); m.scale.setScalar(0.3 + p * 4); m.material.opacity = 0.8 * (1 - p); }); }
    return S;
  },
});
export { ENV, rockMesh };
