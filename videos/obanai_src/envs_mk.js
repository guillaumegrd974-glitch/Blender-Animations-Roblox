// Décors et accessoires Mitsuri Kanroji : pont aux cerisiers, porte aux glycines, sabre-ruban, mochis, bols, pierre, miroir
import { THREE, M, T, box, plane, particles, glowSprite, rng, onUpdate, texPlane, clamp, ease, lerp } from './engine.js';
import { ENV, flies, sting, colorArc, demonEyes } from './envs_sh.js';
import { drawCharacter } from './chars.js';
const INK = '#141016';
const st = (g, f, lw = 10) => { g.fillStyle = f; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };

export function heartPath(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.15, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); g.closePath(); }
export function hearts(S, n = 8, o = {}) {
  const r = rng(o.seed || 4);
  for (let i = 0; i < n; i++) {
    const sz = (o.size || 0.26) * (0.6 + r() * 0.8), c = i % 3 ? '#FF6A9E' : '#FF9CC0';
    const m = texPlane(S, 'heart' + c, sz, sz, (g, w) => { heartPath(g, w / 2, w / 2, w * 0.33); st(g, c, 14); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(w * 0.34, w * 0.36, w * 0.06, w * 0.04, -0.6, 0, 7); g.fill(); }, { pw: 256, ph: 256, alphaTest: 0.2, fog: false });
    const x = (r() - 0.5) * (o.w || 1.8), y = (o.y0 ?? 0.8) + r() * (o.h || 1.4), z = (o.z ?? -0.3) + (r() - 0.5) * 0.5, p = r() * 6;
    onUpdate(lt => { const t = lt - (o.t0 || 0); m.visible = t >= 0; m.position.set(x + Math.sin(lt * 2 + p) * 0.06, y + t * 0.3, z); m.scale.setScalar(ease(clamp((t - i * 0.03) / 0.2, 0, 1)) * (1 + 0.1 * Math.sin(lt * 7 + p)) + 0.001); m.rotation.z = Math.sin(lt * 2.4 + p) * 0.25; });
  }
}
// ruban qui se déroule le long d'une courbe
export function ribbon(S, f, o = {}) {
  const N = 160, layers = [[o.width || 0.13, INK, 0], [(o.width || 0.13) * 0.72, o.color || '#FF6AA6', 0.004], [(o.width || 0.13) * 0.2, '#FFF0F6', 0.008]];
  for (const [w, col, dz] of layers) {
    const pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = f(u), b = f(Math.min(1, u + 0.002)), c = f(Math.max(0, u - 0.002)); let tx = b[0] - c[0], ty = b[1] - c[1]; const L = Math.hypot(tx, ty) || 1; const k = w * 0.5 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.5 || 0.35); pos.push(a[0] - ty / L * k, a[1] + tx / L * k, (a[2] || 0) + dz, a[0] + ty / L * k, a[1] - tx / L * k, (a[2] || 0) + dz); if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.position.set(o.x || 0, o.y || 1.2, o.z ?? 0.3); m.frustumCulled = false; S.add(m);
    onUpdate(lt => { const k = ease(clamp((lt - (o.t0 || 0)) / (o.dur || 0.5), 0, 1)); geo.setDrawRange(0, Math.floor(k * N) * 6); });
  }
}
export const heartCurve = (s = 0.055) => u => { const a = u * Math.PI * 2; return [16 * Math.sin(a) ** 3 * s, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s, 0]; };
export const loopCurve = (w = 0.85, h = 0.9) => u => [Math.sin(u * 14) * w * (0.4 + 0.6 * u), lerp(-h, h, u) + Math.cos(u * 14) * 0.25, 0];
export const whipCurve = u => [lerp(0.2, -0.95, u) + Math.sin(u * 16) * 0.05, Math.sin(u * 15) * 0.42 * (0.3 + u) + u * 0.3, 0];

export function mochi(S, o = {}) {
  const m = texPlane(S, 'mochi', o.s || 1.3, (o.s || 1.3) * 0.85, (g, w, h) => {
    g.beginPath(); g.ellipse(w * 0.5, h * 0.5, w * 0.36, h * 0.34, 0, 0, 7); st(g, '#FBB6CE', 12);
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = (i / 26) ** 0.5; g.beginPath(); g.ellipse(w * 0.5 + Math.cos(a) * r * w * 0.3, h * 0.45 + Math.sin(a) * r * h * 0.26, 11, 7, a, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(w * 0.1, h * 0.55); g.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.5, h * 0.6); g.quadraticCurveTo(w * 0.72, h * 0.5, w * 0.92, h * 0.5); g.quadraticCurveTo(w * 0.86, h * 0.9, w * 0.5, h * 0.92); g.quadraticCurveTo(w * 0.16, h * 0.92, w * 0.1, h * 0.55); g.closePath(); st(g, '#7FB24A', 12);
    g.strokeStyle = '#4E7E2A'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.14, h * 0.62); g.quadraticCurveTo(w * 0.5, h * 0.82, w * 0.88, h * 0.58); for (const x of [0.3, 0.45, 0.6, 0.74]) { g.moveTo(w * x, h * 0.72); g.lineTo(w * (x + 0.05), h * 0.86); } g.stroke();
  }, { x: o.x || 0, y: o.y ?? 1.4, z: o.z || 0, pw: 512, ph: 435, alphaTest: 0.2, fog: false });
  if (o.spin !== false) onUpdate(lt => { m.rotation.z = Math.sin(lt * 2.6 + (o.p || 0)) * 0.1; }); return m;
}
export function mochiRain(S, n = 30, o = {}) { const r = rng(6); for (let i = 0; i < n; i++) { const m = mochi(S, { s: 0.28 + r() * 0.2, x: (r() - 0.5) * 2.4, z: (o.z ?? -0.6) + (r() - 0.5) * 1.6, spin: false }), y = r() * 3.4, v = 1.4 + r() * 0.9, w = (r() - 0.5) * 6; onUpdate(lt => { m.position.y = 3.2 - ((y + lt * v) % 3.4); m.rotation.z = lt * w; }); } }
export function bowls(S, x, z, n = 6, s = 1, o = {}) {
  for (let i = 0; i < n; i++) { const m = texPlane(S, 'bowl', 0.42 * s, 0.24 * s, (g, w, h) => { g.beginPath(); g.moveTo(w * 0.05, h * 0.2); g.lineTo(w * 0.95, h * 0.2); g.quadraticCurveTo(w * 0.88, h * 0.8, w * 0.66, h * 0.84); g.lineTo(w * 0.64, h * 0.95); g.lineTo(w * 0.36, h * 0.95); g.lineTo(w * 0.34, h * 0.84); g.quadraticCurveTo(w * 0.12, h * 0.8, w * 0.05, h * 0.2); g.closePath(); st(g, '#F6F2EA', 12); g.strokeStyle = '#3A6AC0'; g.lineWidth = 12; g.beginPath(); g.moveTo(w * 0.12, h * 0.42); g.quadraticCurveTo(w * 0.5, h * 0.56, w * 0.88, h * 0.42); g.stroke(); }, { x: x + Math.sin(i * 2.1) * 0.025 * s, y: (o.y || 0) + (0.12 + i * 0.13) * s, z: z + i * 0.002, pw: 420, ph: 240, alphaTest: 0.2 }); const q = i; onUpdate(lt => { m.position.x = x + Math.sin(q * 2.1) * 0.025 * s + Math.sin(lt * 2.2) * 0.006 * q * s; }); }
}
export function stone(S, o = {}) {
  const s = o.s || 1; return texPlane(S, 'stone15', 1.1 * s, 0.85 * s, (g, w, h) => {
    g.beginPath(); [[0.08, 0.62], [0.16, 0.26], [0.4, 0.08], [0.68, 0.1], [0.92, 0.36], [0.94, 0.7], [0.74, 0.93], [0.26, 0.94]].forEach(([a, b], i) => i ? g.lineTo(a * w, b * h) : g.moveTo(a * w, b * h)); g.closePath(); st(g, '#8A8E98', 14); g.save(); g.clip();
    g.fillStyle = '#A8ACB6'; g.beginPath(); g.moveTo(w * 0.16, h * 0.26); g.lineTo(w * 0.4, 0); g.lineTo(w * 0.7, h * 0.05); g.lineTo(w * 0.5, h * 0.4); g.closePath(); g.fill(); g.fillStyle = '#6E727E'; g.beginPath(); g.moveTo(w * 0.94, h * 0.4); g.lineTo(w * 0.7, h * 0.6); g.lineTo(w * 0.74, h); g.lineTo(w, h); g.closePath(); g.fill(); g.restore();
  }, { x: o.x || 0, y: o.y ?? 0.4, z: o.z || 0, pw: 512, ph: 396, alphaTest: 0.2 });
}
export function sumo(S, o = {}) {
  const h = o.h || 2, m = texPlane(S, 'sumo' + (o.expr || 'pained'), h * 0.8, h, (g, w, H) => {
    const sk = '#F0CFAE', el = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x * w, y * H, a * w, b * H, r, 0, 7); st(g, sk, 11); };
    el(0.32, 0.88, 0.15, 0.1); el(0.68, 0.88, 0.15, 0.1); el(0.12, 0.58, 0.09, 0.17, 0.25); el(0.88, 0.58, 0.09, 0.17, -0.25); el(0.5, 0.6, 0.37, 0.27);
    g.beginPath(); g.moveTo(0.16 * w, 0.72 * H); g.quadraticCurveTo(0.5 * w, 0.84 * H, 0.84 * w, 0.72 * H); g.lineTo(0.8 * w, 0.8 * H); g.quadraticCurveTo(0.5 * w, 0.92 * H, 0.2 * w, 0.8 * H); g.closePath(); st(g, o.belt || '#3A4AA0', 11); g.beginPath(); g.rect(0.43 * w, 0.78 * H, 0.14 * w, 0.17 * H); st(g, o.belt || '#3A4AA0', 11);
    g.strokeStyle = '#A8785A'; g.lineWidth = 9; g.beginPath(); g.arc(0.36 * w, 0.46 * H, 0.09 * w, 0.2, 2.6); g.stroke(); g.beginPath(); g.arc(0.64 * w, 0.46 * H, 0.09 * w, 0.5, 2.9); g.stroke();
    g.drawImage(drawCharacter('sumo', { expr: o.expr || 'pained', headOnly: true, res: 2 }), 0, 0, 1024, 1024, 0.2 * w, -0.01 * H, 0.6 * w, 0.6 * w);
  }, { x: o.x || 0, y: (o.y || 0) + h / 2, z: o.z || 0, pw: 820, ph: 1024, alphaTest: 0.3 }); if (o.rz) m.rotation.z = o.rz; return m;
}
export function mirror(S, name, expr, o = {}) {
  return texPlane(S, 'mir' + name + expr, 1.0 * (o.s || 1), 1.3 * (o.s || 1), (g, w, h) => {
    const e = (k) => { g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.47 * k, h * 0.47 * k, 0, 0, 7); }; e(1); st(g, '#8A4A2A', 12); e(0.88); st(g, '#DCEAF4', 8); g.save(); g.clip(); g.drawImage(drawCharacter(name, { expr, res: 2 }), 0, 60, 1024, 1330, 0, h * 0.08, w, h); g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(w * 0.1, h * 0.5); g.lineTo(w * 0.5, 0); g.lineTo(w * 0.66, 0); g.lineTo(w * 0.1, h * 0.72); g.fill(); g.restore();
  }, { x: o.x || 0, y: o.y ?? 1.3, z: o.z || 0, pw: 768, ph: 1000, alphaTest: 0.2 });
}
// teinture noire qui coule depuis le haut (deux versions du même personnage, coupées à une hauteur mobile)
export function wipe(m1, m2, t0, dur, yTop, yBot) { // m2 remplace m1 du haut vers le bas
  const p1 = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99), p2 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 99); m1.material.clippingPlanes = [p1]; m2.material.clippingPlanes = [p2];
  onUpdate(lt => { const y = lerp(yTop, yBot, ease(clamp((lt - t0) / dur, 0, 1))); p1.constant = y; p2.constant = -y; });
}
Object.assign(ENV, {
  bridge(S, o = {}) {
    ENV.sakura(S); const rd = M.lam('#C83A30'), wd = M.lam('#A8703E', T.wood('#B07A48', '#6E4626', [1, 5]));
    box(S, 3.0, 0.1, 13, wd, 0, 0, -3.4);
    for (const x of [-1.35, 1.35]) { box(S, 0.1, 0.12, 13, rd, x, 0.95, -3.4); box(S, 0.07, 0.08, 13, rd, x, 0.55, -3.4); for (let i = 0; i < 8; i++) { box(S, 0.14, 1.15, 0.14, rd, x, 0.55, 2.6 - i * 1.7); } }
    for (const x of [-6.6, 6.6]) plane(S, 9.8, 16, new THREE.MeshStandardMaterial({ color: '#4AA0D8', roughness: 0.15, metalness: 0.3 }), x, 0.04, -3, -Math.PI / 2);
    if (o.grey) S.fog = new THREE.Fog('#7A8498', 4, 26); return S;
  },
});
export { ENV, flies, sting, colorArc, demonEyes };
