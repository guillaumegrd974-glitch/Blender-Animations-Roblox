// Décors Shinobu Kocho : Domaine des Papillons, toit au clair de lune, salle aux lotus de Doma, jardin de glycines
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, canvasTex, texPlane, clamp, ease } from './engine.js';
import { ENV, rockMesh, waterArc, demonEyes } from './envs_gy.js';
import { butterfly } from './chars.js';

// papillons qui volettent
export function flies(S, n = 8, o = {}) {
  const r = rng(o.seed || 5), cols = o.cols || [['#B48AF0', '#5AD0C8'], ['#F2A0D0', '#B48AF0'], ['#7AC8F0', '#C8A8F6']];
  for (let i = 0; i < n; i++) {
    const [a, b] = cols[i % cols.length], sz = (o.size || 0.26) * (0.7 + r() * 0.7);
    const m = texPlane(S, 'bfly' + a + b, sz, sz, (g, w, h) => butterfly(g, w / 2, h / 2, 1.75, 0, a, b, 5), { pw: 256, ph: 256, alphaTest: 0.2, fog: false });
    const x = (r() - 0.5) * (o.w || 3), y = (o.y0 ?? 0.5) + r() * (o.h || 2), z = (o.z ?? -0.4) + (r() - 0.5) * (o.d || 1.6), p = r() * 9, vx = (o.vx || 0) + (r() - 0.5) * 0.3, vy = (o.vy || 0) * (0.6 + r() * 0.8), tilt = (r() - 0.5) * 0.9;
    onUpdate(lt => { const t = Math.max(0, lt - (o.t0 || 0)); m.visible = lt >= (o.t0 || 0); const e = o.burst ? 1 + t * o.burst : 1; m.position.set((o.cx || 0) + x * e * (o.burst ? 0.4 : 1) + vx * t + Math.sin(lt * 1.6 + p) * 0.1, y + vy * t + Math.sin(lt * 2.3 + p) * 0.09, z); m.scale.x = 0.35 + 0.65 * Math.abs(Math.cos(lt * 11 + p)); m.rotation.z = tilt; });
  }
}
// estocade violette (Souffle de l'Insecte)
export function sting(S, o = {}) {
  const m = texPlane(S, 'sting' + (o.c || ''), o.w || 3.6, 0.7, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(140,80,255,0)'); gr.addColorStop(0.7, o.c || '#A868FF'); gr.addColorStop(1, '#FFFFFF');
    g.fillStyle = gr; g.shadowColor = o.c || '#A868FF'; g.shadowBlur = 30; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w * 0.86, h * 0.3); g.lineTo(w, h / 2); g.lineTo(w * 0.86, h * 0.7); g.closePath(); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(w * 0.2, h / 2); g.lineTo(w * 0.9, h * 0.44); g.lineTo(w * 0.98, h / 2); g.lineTo(w * 0.9, h * 0.56); g.fill();
  }, { x: o.x || 0, y: o.y || 1.1, z: o.z || 0.4, pw: 1024, ph: 200, fog: false });
  const a = o.a || 0, t0 = o.t0 || 0; m.rotation.z = a;
  onUpdate(lt => { const k = (lt - t0) / 0.14; m.visible = k >= 0 && k < 3; const e = ease(clamp(k, 0, 1)); m.scale.x = 0.2 + 0.8 * e; m.position.x = (o.x || 0) - Math.cos(a) * (1 - e) * 1.4; m.position.y = (o.y || 1.1) - Math.sin(a) * (1 - e) * 1.4; m.material.opacity = 1 - clamp((k - 1.4) / 1.6, 0, 1); });
  return m;
}
// arc de pétales (Souffle de la Fleur) / de glace
export function colorArc(S, kind, o = {}) {
  const P = { flamme: ['#7A1408', '#E8481A', '#FFA030', '#FFF0B0'], amour: ['#7A1448', '#F0589A', '#A6DC62', '#FFE4F0'], fleur: ['#5A0E3A', '#E8508A', '#F8A0C0', '#FFE0EC'], glace: ['#1A4A7A', '#7AC8F0', '#C8F0FF', '#FFFFFF'] }[kind];
  const m = texPlane(S, 'arc' + kind, o.w || 3, o.w || 3, (g, w) => {
    g.translate(w / 2, w / 2); g.lineCap = 'round'; const A0 = Math.PI * 0.9, A1 = Math.PI * 2.05;
    [[110, 0], [88, 1], [40, 2], [10, 3]].forEach(([lw, i]) => { g.lineWidth = lw; g.strokeStyle = P[i]; g.beginPath(); g.arc(0, 0, 370, A0 + i * 0.04, A1 - i * 0.03); g.stroke(); });
    for (let k = 0; k < 22; k++) { const a = A0 + (A1 - A0) * k / 21, R = 430 + (k % 3) * 22; g.save(); g.translate(Math.cos(a) * R, Math.sin(a) * R); g.rotate(a + k); g.fillStyle = P[k % 2 ? 2 : 3]; g.strokeStyle = P[0]; g.lineWidth = 4; g.beginPath(); if (kind === 'fleur') g.ellipse(0, 0, 24, 13, 0, 0, 7); else { g.moveTo(0, -30); g.lineTo(11, 0); g.lineTo(0, 30); g.lineTo(-11, 0); g.closePath(); } g.fill(); g.stroke(); g.restore(); }
  }, { x: o.x || 0, y: o.y || 1.1, z: o.z || 0.3, pw: 1024, ph: 1024, fog: false });
  const t0 = o.t0 || 0; onUpdate(lt => { const k = ease(clamp((lt - t0) / 0.3, 0, 1)); m.visible = lt >= t0; m.rotation.z = -2 + 2.4 * k; const s = 0.6 + 0.4 * k; m.scale.set(o.flip ? -s : s, s, 1); m.material.opacity = 1 - clamp((lt - t0 - 0.3 - (o.hold ?? 0.3)) / 0.3, 0, 1); });
  return m;
}
function lotus(S, x, y, z, s = 1, c = '#F2A0C8') {
  return texPlane(S, 'lotus' + c, 1.2 * s, 0.8 * s, (g, w, h) => {
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#3A1430'; const pet = (a, L, W, f) => { g.save(); g.translate(w / 2, h * 0.86); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-W, -L * 0.6, 0, -L); g.quadraticCurveTo(W, -L * 0.6, 0, 0); g.fillStyle = f; g.fill(); g.stroke(); g.restore(); };
    for (const a of [-1.25, 1.25]) pet(a, 210, 60, '#D8709E'); for (const a of [-0.8, 0.8]) pet(a, 240, 72, c); for (const a of [-0.4, 0.4]) pet(a, 262, 74, '#F8BCD8'); pet(0, 275, 74, '#FFE0EE');
  }, { x, y: y + 0.32 * s, z, pw: 512, ph: 340, alphaTest: 0.3 });
}
Object.assign(ENV, {
  estate(S, o = {}) {
    ENV.courtyard(S); if (o.sunset) { setCharTint('#FFE4CC'); }
    flies(S, o.n ?? 8, { size: 0.24, w: 3, z: -0.8 });
    particles(S, { n: 90, box: [9, 5, 9], center: [0, 0, -2], color: '#E0B8FF', size: 0.1, vel: [0.2, -0.3, 0], wobble: 0.5, tex: 'petal', additive: false });
    return S;
  },
  roofNight(S, o = {}) {
    setCharTint('#C8CCF0'); sky(S, '#070A24', '#4A4A90', '#1E2258'); stars(S, 420);
    moon(S, -6.5, 17, -60, 3.4, '#E8DCB0');
    lights(S, { hemi: ['#8A9AE0', '#1A1830', 1.1], sun: ['#D8E0FF', 1.0, [2, 8, -6]], fog: ['#1E2250', 14, 60], shadowSize: 10 });
    const rf = plane(S, 24, 9, M.lam('#4A5074', T.roof('#4A5074', [16, 6])), 0, -0.3, -0.6, -Math.PI / 2 + 0.12);
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 24, 10), M.lam('#343A5A')); ridge.rotation.z = Math.PI / 2; ridge.position.set(0, 0.32, -4.4); S.add(ridge);
    flies(S, 5, { size: 0.2, w: 3, z: -1 }); return S;
  },
  lotusHall(S, o = {}) { // salle de Doma, Forteresse infinie
    ENV.infinity(S); setCharTint(o.tint || '#E4DCEC'); S.add(new THREE.HemisphereLight('#A8D8F0', '#5A3A6A', 1.5));
    plane(S, 60, 40, new THREE.MeshStandardMaterial({ color: '#1E6A78', roughness: 0.12, metalness: 0.55 }), 0, 0.03, -8, -Math.PI / 2);
    // panneau doré au fond
    const pan = canvasTex('goldPan', 512, 256, (g, w, h) => { g.fillStyle = '#B8892E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7A5414'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) g.strokeRect(i * 128, 0, 128, h); g.fillStyle = '#F2D890'; for (let i = 0; i < 4; i++) for (let k = -2; k <= 2; k++) { g.save(); g.translate(64 + i * 128, 170); g.rotate(k * 0.45); g.beginPath(); g.ellipse(0, -44, 13, 46, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } });
    plane(S, 14, 6, new THREE.MeshBasicMaterial({ map: pan, color: '#A8947A' }), 0, 3, -11);
    // passerelles
    const wd = M.lam('#7A4E30', T.wood('#8A5A38', '#4A2E1E', [1, 6])); box(S, 2.6, 0.12, 9, wd, 0, 0.02 - 0.02, -0.4); box(S, 12, 0.12, 1.2, wd, 0, -0.02, -6);
    const r = rng(8); for (let i = 0; i < 16; i++) { const s2 = i % 2 ? 1 : -1; lotus(S, s2 * (1.75 + r() * 2.4), 0, 0.6 - i * 0.5, 0.75 + r() * 0.5, i % 3 ? '#F2A0C8' : '#C8A0F2'); }
    for (const x of [-3.2, 3.2]) glowSprite(S, '#FFC870', 5, x, 2.6, -9, 0.5);
    if (o.ice !== false) particles(S, { n: 200, box: [8, 5, 8], center: [0, 0, -1.5], color: '#DFF8FF', size: 0.07, vel: [0.1, -0.12, 0], wobble: 0.5, tex: 'flake', additive: false, opacity: 0.9 });
    return S;
  },
});
export { ENV, rockMesh, waterArc, demonEyes, lotus };
