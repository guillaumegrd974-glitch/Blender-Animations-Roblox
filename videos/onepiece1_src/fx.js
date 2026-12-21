// Outils de montage partagés (One Piece) : caméras, effets, textes
import { W, H, THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, rng } from './engine.js';
export { THREE, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, rng };

export const C = (S, name, o = {}) => { const m = charMesh(S, name, o); if (o.wide) m.scale.x *= o.wide; return m; };
// têtes : h=2 adulte (tête ~1.42), enfant h=1.5 (tête ~1.07)
export const KH = 1.5, KY = 1.065;
export const cu = (x = 0, z = 0, d = 1.2, y = 1.42) => ({ from: [x, y + 0.02, z + d * 1.35], to: [x, y + 0.02, z + d * 1.18], look: [x, y, z], fov: 38 });
export const cuIn = (x = 0, z = 0, d = 1.5, y = 1.42) => ({ from: [x, y, z + d * 1.35], to: [x, y, z + d * 0.95], look: [x, y, z], fov: 38 });
export const cuOut = (x = 0, z = 0, d = 1.2, y = 1.42) => ({ from: [x, y, z + d * 0.95], to: [x, y, z + d * 1.3], look: [x, y, z], fov: 38 });
export const med = (x = 0, z = 0, d = 2.6, y = 1.35) => ({ from: [x, y + 0.05, z + d], to: [x, y + 0.03, z + d * 0.88], look: [x, y - 0.05, z], fov: 38 });
export const low = (x = 0, z = 0, d = 3.2, ly = 1.5) => ({ from: [x, 0.35, z + d], to: [x, 0.5, z + d * 0.85], look: [x, ly, z], fov: 46 });
export const kcu = (x = 0, z = 0, d = 0.95) => cu(x, z, d, KY);
export const kcuIn = (x = 0, z = 0, d = 1.2) => cuIn(x, z, d, KY);
export const tintC = (c, k) => onUpdate(() => { overlay.tint = k; overlay.tintColor = c; });
export const lines = (k = 1, color = '255,255,255', t0 = 0, t1 = 99) => onUpdate(lt => { overlay.lines = lt >= t0 && lt < t1 ? k : 0; overlay.linesColor = color; });
export function flashAt(t0, dur = 0.35, color = '255,255,255', peak = 1) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } }); }
export function shakeAt(t0, dur = 0.5, amp = 0.05) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) overlay.shake = amp * (1 - k); else if (k > 1 && k < 1.3) overlay.shake = 0; }); }
export function impactAt(t0, dur = 0.07) { onUpdate(lt => { overlay.impact = lt >= t0 && lt < t0 + dur ? 1 : 0; }); }
export function hit(t0, amp = 0.04, color = '255,255,255') { impactAt(t0); flashAt(t0 + 0.02, 0.3, color, 0.8); shakeAt(t0, 0.45, amp); }
export function showAt(m, t0, t1 = 1e9) { onUpdate(lt => { m.visible = lt >= t0 && lt < t1; }); return m; }
export function fall(m, t0, dur = 0.4, back = 1) { onUpdate(lt => { const k = ease(clamp((lt - t0) / dur, 0, 1)); m.rotation.x = -back * k * 1.45; }); return m; }
export function walk(m, vz, vx = 0, speed = 7) { const zz = m.position.z, xx = m.position.x, yy = m.position.y; onUpdate(lt => { m.position.z = zz + lt * vz; m.position.x = xx + lt * vx; m.position.y = yy + Math.abs(Math.sin(lt * speed)) * 0.06; }); return m; }
export function fadeOut(m, t0, dur = 1) { m.material.transparent = true; onUpdate(lt => { m.material.opacity = 1 - clamp((lt - t0) / dur, 0, 1); }); }
export function fadeEnd(t0, dur = 0.5, to = 1) { onUpdate(lt => { overlay.fade = clamp((lt - t0) / dur, 0, 1) * to; }); }
export function fadeIn(dur = 0.5) { onUpdate(lt => { overlay.fade = 1 - clamp(lt / dur, 0, 1); }); }
export function ring(S, x, y, z, t0, color = '#FFFFFF', maxR = 6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); S.add(m);
  onUpdate(lt => { const k = clamp((lt - t0) / 0.6, 0, 1); m.scale.setScalar(0.01 + maxR * ease(k)); m.material.opacity = k > 0 ? 1 - k : 0; });
  return m;
}
// gros titre en 3D (style manga : jaune/rouge, contour noir)
export function bigText(S, txt, o = {}) {
  const fs = o.fs || 200;
  const m = texPlane(S, 'txt' + txt + (o.color || '') + fs, o.w || 6, (o.w || 6) * 0.25, (g, w, h) => {
    g.font = `900 ${fs}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const sc = Math.min(1, (w - 40) / g.measureText(txt).width); g.save(); g.translate(w / 2, h / 2 + 8); g.scale(sc, sc);
    g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = o.stroke || '#120A04'; g.strokeText(txt, 0, 0);
    g.shadowColor = o.glow || '#FF8A1A'; g.shadowBlur = 30; g.fillStyle = o.color || '#FFD21E'; g.fillText(txt, 0, 0);
    g.restore();
  }, { x: o.x || 0, y: o.y ?? 2.4, z: o.z ?? -1, pw: 2048, ph: 512, fog: false });
  m.material.toneMapped = false;
  if (H > W) m.scale.x = 0.62; const sx = m.scale.x;
  if (o.pop !== false) { const t0 = o.t0 || 0; m.visible = false; onUpdate(lt => { m.visible = lt >= t0; const k = clamp((lt - t0) / 0.18, 0, 1); const q = 1.6 - 0.6 * ease(k); m.scale.set(q * sx, q, q); }); }
  return m;
}
export function crowd(S, names, n, o = {}) {
  const r = rng(o.seed || 3); const out = [];
  for (let i = 0; i < n; i++) { const x = (o.x || 0) + (r() - 0.5) * (o.w || 10), z = (o.z0 ?? -3) - r() * (o.d || 8); out.push(C(S, names[i % names.length], { x, z, h: o.h || 2, expr: o.expr || 'angry', pose: o.pose || (i % 3 ? 'down' : 'fist'), tint: o.tint, seed: i, flip: r() > 0.5, back: o.back })); }
  return out;
}
// éclats / débris / éclaboussures
export function burst(S, x, y, z, t0, o = {}) {
  const { n = 120, color = '#FFFFFF', size = 0.08, spread = 1.5, additive = true } = o;
  const r = rng(o.seed || 5); const dirs = [], pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, u = r() * 2 - 1, s = Math.sqrt(1 - u * u), sp = 0.4 + r() * 0.8; dirs.push(Math.cos(a) * s * sp, Math.abs(u) * sp + (o.up || 0), Math.sin(a) * s * sp); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  const p = new THREE.Points(g, mat); p.frustumCulled = false; S.add(p);
  onUpdate(lt => { const age = lt - t0; for (let i = 0; i < n; i++) { if (age < 0) { pos.set([0, -99, 0], i * 3); continue; } const e = 1 - Math.exp(-age * 3); pos.set([x + dirs[i * 3] * spread * e, y + dirs[i * 3 + 1] * spread * e - age * age * (o.grav ?? 2), z + dirs[i * 3 + 2] * spread * e], i * 3); } g.attributes.position.needsUpdate = true; mat.opacity = clamp(1.6 - age, 0, 1); });
  return p;
}
export function splash(S, x, y, z, t0, s = 1) { return burst(S, x, y, z, t0, { n: 200, color: '#D8F0FF', size: 0.1 * s, spread: 1.6 * s, additive: false, up: 1.2, grav: 3 }); }
