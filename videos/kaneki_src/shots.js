import { THREE, charMesh, texPlane, particles, rain, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, plane, setExpr, canvasTex, T, lyingMesh } from './engine.js';
import { ENV, beam, cup } from './envs_tg.js';

const C = (S, name, o) => charMesh(S, name, o);
const cu = (x = 0, z = 0, d = 1.2, y = 1.48) => ({ from: [x, y + 0.02, z + d], to: [x, y + 0.02, z + d * 0.88], look: [x, y, z], fov: 38 });
const med = (x = 0, z = 0, d = 2.6, y = 1.35) => ({ from: [x, y + 0.05, z + d], to: [x, y + 0.03, z + d * 0.9], look: [x, y - 0.05, z], fov: 38 });
const eyeCam = (d0 = 0.55, d1 = 0.38) => ({ from: [0.117, 1.48, d0], to: [0.117, 1.478, d1], look: [0.117, 1.477, 0], fov: 38 });
const sepia = () => onUpdate(() => { overlay.tint = 0.45; overlay.tintColor = '200,150,90'; });
const tintC = (c, k) => onUpdate(() => { overlay.tint = k; overlay.tintColor = c; });

function flashAt(t0, dur = 0.35, color = '255,255,255', peak = 1) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } }); }
function shakeAt(t0, dur = 0.5, amp = 0.05) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) overlay.shake = amp * (1 - k); else if (k > 1 && k < 1.2) overlay.shake = 0; }); }
function fadeIn(m, t0 = 0, dur = 0.6, to = 1) { m.material.transparent = true; onUpdate(lt => { m.material.opacity = to * ease(clamp((lt - t0) / dur, 0, 1)); }); }
function showAt(m, t0, t1 = 1e9) { onUpdate(lt => { m.visible = lt >= t0 && lt < t1; }); return m; }
function fall(m, t0, dur = 0.4, back = 1) { onUpdate(lt => { const k = ease(clamp((lt - t0) / dur, 0, 1)); m.rotation.x = -back * k * 1.45; }); return m; }
function slashAt(t0, dur = 0.25) { onUpdate(lt => { const k = (lt - t0) / dur; overlay.slash = k >= 0 && k <= 1 ? k : 0; }); }
function walk(m, vz, vx = 0) { const zz = m.position.z, xx = m.position.x; onUpdate(lt => { m.position.z = zz + lt * vz; m.position.x = xx + lt * vx; m.position.y = Math.abs(Math.sin(lt * 7)) * 0.05; }); return m; }
function ring(S, x, y, z, t0, color = '#FF3040', maxR = 6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); S.add(m);
  onUpdate(lt => { const k = clamp((lt - t0) / 0.7, 0, 1); m.scale.setScalar(0.01 + maxR * ease(k)); m.material.opacity = k > 0 ? 1 - k : 0; });
  return m;
}
function bigText(S, txt, o = {}) {
  return texPlane(S, 'txt' + txt + (o.color || '') + (o.fs || 300), o.w || 4, (o.w || 4) * 0.5, (g, w, h) => {
    g.font = `900 ${o.fs || 300}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.fillStyle = o.color || '#FF3A2A'; g.fillText(txt, w / 2, h / 2 + 10);
    g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = '#2A0000'; g.strokeText(txt, w / 2, h / 2 + 10);
  }, { x: o.x || 0, y: o.y || 3, z: o.z || -3, pw: 1024, ph: 512, fog: false });
}
// gros chiffre centré devant la caméra
function count(S, txt, o = {}) {
  ENV.void(S, { top: '#000000', bottom: '#1A0204', light: '#FF6060', floor: '#0A0202' });
  const m = bigText(S, txt, { y: 1.5, z: 0, w: 2.2, fs: o.fs || 230 });
  onUpdate(lt => { const k = ease(clamp(lt / 0.25, 0, 1)); m.scale.setScalar(1.35 - 0.35 * k); m.material.opacity = o.fade ? clamp(1 - (lt - o.fade) / 1.0, 0, 1) : 1; });
  flashAt(0, 0.25, '255,30,30', 0.6); shakeAt(0, 0.3, 0.015);
  particles(S, { n: 120, box: [4, 4, 2], center: [0, 0, -1], color: '#FF3030', size: 0.03, vel: [0, 0.2, 0], wobble: 0.2, opacity: 0.6 });
  return { from: [0, 1.5, 2.3], to: [0, 1.5, 2.0], look: [0, 1.5, 0], fov: 40 };
}
// main en gros plan (ongles noirs ou normaux)
function hand(S, o = {}) {
  const { black = false, x = 0, y = 1.3, z = 0, s = 1 } = o;
  return texPlane(S, 'hand' + black, 0.9 * s, 1.1 * s, (g, w, h) => {
    const skin = '#F2E2D6', INK = '#1A1418'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = INK;
    const fingers = [[150, 330, 70, 300], [230, 250, 70, 380], [310, 230, 70, 400], [390, 260, 66, 370], [460, 420, 60, 250]];
    for (const [fx, fy, fw, fh] of fingers) {
      g.save(); if (fx > 440) { g.translate(fx, fy + 120); g.rotate(0.6); g.translate(-fx, -fy - 120); }
      g.beginPath(); g.roundRect(fx - fw / 2, fy, fw, fh, fw / 2); g.fillStyle = skin; g.fill(); g.stroke();
      g.beginPath(); g.roundRect(fx - fw / 2 + 12, fy + 10, fw - 24, 56, 18); g.fillStyle = black ? '#0C0A10' : '#F8E8E0'; g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 10;
      g.restore();
    }
    g.beginPath(); g.roundRect(110, 560, 380, 330, 120); g.fillStyle = skin; g.fill(); g.stroke();
    g.fillStyle = skin; g.fillRect(122, 560, 356, 60);
  }, { x, y, z, pw: 600, ph: 1000, alphaTest: 0.3 });
}
function pliers(S, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = -0.5; S.add(g);
  const mt = M.std('#9AA0A8', null, { metalness: 0.9, roughness: 0.3 }), rd = M.lam('#B01818');
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.02), mt); a.position.set(s * 0.02, 0.12, 0); a.rotation.z = s * 0.1; g.add(a); const h = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.03), rd); h.position.set(s * 0.05, -0.08, 0); h.rotation.z = -s * 0.25; g.add(h); }
  return g;
}
function chains(S, x, y, z) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 12), M.std('#9A9AA0', null, { metalness: 0.8, roughness: 0.4 })); r.position.set(x + s * (0.12 + i * 0.07), y - i * 0.02, z); r.rotation.y = i % 2 ? Math.PI / 2 : 0; S.add(r); } }

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.cafe(S, { books: true }); C(S, 'kaneki', { x: 0.1, z: 0, expr: 'smile', pose: 'hold' }); return { from: [0.6, 1.3, 3.2], to: [0.4, 1.35, 2.7], look: [0.1, 1.2, 0], fov: 40 }; } },
  { t: 2.47, build(S) { ENV.cafe(S, { books: true }); C(S, 'kaneki', { expr: 'smileClosed', pose: 'hold', res: 4 }); return { from: [0, 1.3, 1.6], to: [0, 1.4, 1.3], look: [0, 1.35, 0], fov: 40 }; } },
  { t: 4.5, build(S) { ENV.void(S, { top: '#05040A', bottom: '#2A0A10', light: '#FFB0B0' }); C(S, 'kaneki', { expr: 'shock', res: 4 }); tintC('120,40,50', 0.3); return cu(0, 0, 1.25); } },
  { t: 5.75, build(S) { ENV.alley(S, { red: true }); C(S, 'kanekiMask', { z: -0.3, expr: 'cold' }); setBloom(0.8); flashAt(0, 0.4, '255,30,30'); shakeAt(0, 0.4, 0.03);
      return { from: [0, 0.4, 3.2], to: [0, 0.6, 2.6], look: [0, 1.4, -0.3], fov: 46 }; } },
  { t: 7.16, build(S) { ENV.rooftop(S); C(S, 'kanekiWhite', { z: -3.6, back: true }); return { from: [0.6, 1.6, 0.4], to: [0.3, 1.8, -0.6], look: [0, 1.4, -12], fov: 46 }; } },
  // ===== LA MÈRE
  { t: 9.5, build(S) { ENV.room(S, { mood: 'day' }); C(S, 'mom', { x: -0.45, expr: 'smile' }); C(S, 'kanekiKid', { x: 0.45, z: 0.3, h: 1.25, expr: 'smile' }); sepia();
      return { from: [0, 1.2, 3.4], to: [0, 1.2, 3.0], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 10.92, build(S) { ENV.room(S, { mood: 'night' }); ENV.candle(S, 0.5, 0, -0.6); C(S, 'kanekiKid', { h: 1.25, expr: 'cry', res: 4 }); sepia(); return { from: [0, 0.95, 1.5], to: [0, 0.93, 1.2], look: [0, 0.9, 0], fov: 40 }; } },
  { t: 12.62, build(S) { ENV.room(S, { mood: 'day' }); C(S, 'mom', { expr: 'smile', res: 4 }); sepia(); setBloom(0.8); return cu(0, 0, 1.3); } },
  { t: 14.69, build(S) { ENV.room(S, { mood: 'day' }); C(S, 'kanekiKid', { h: 1.25, expr: 'sad', res: 4 }); sepia(); return cu(0, 0, 0.85, 0.92); } },
  { t: 16.3, build(S) { ENV.room(S, { mood: 'sunset' }); C(S, 'mom', { x: -0.35, expr: 'smileClosed', pose: 'reach' }); C(S, 'kanekiKid', { x: 0.35, z: 0.2, h: 1.25, expr: 'smile' }); sepia();
      return { from: [0, 1.1, 2.8], to: [0, 1.1, 2.4], look: [0, 1.0, 0], fov: 40 }; } },
  // ===== RIZE
  { t: 18.28, build(S) { ENV.cafe(S, { books: true }); C(S, 'rize', { x: 0, z: -0.4, expr: 'smile', pose: 'hold' }); setBloom(0.8); return { from: [-0.5, 1.3, 3.0], to: [-0.2, 1.35, 2.4], look: [0, 1.2, -0.4], fov: 40 }; } },
  { t: 20.25, build(S) { ENV.cafe(S, { books: true }); C(S, 'kaneki', { x: -0.42, expr: 'blush', pose: 'hold' }); C(S, 'rize', { x: 0.42, expr: 'smile', pose: 'hold' }); return { from: [0, 1.35, 2.9], to: [0, 1.35, 2.5], look: [0, 1.25, 0], fov: 40 }; } },
  { t: 21.22, build(S) { ENV.cafe(S, { books: true }); C(S, 'kaneki', { expr: 'blush', res: 4 }); return cu(0, 0, 1.2); } },
  { t: 22.59, build(S) { ENV.cafe(S, { night: true, books: true }); C(S, 'rize', { expr: 'smile', res: 4 }); setBloom(0.9, 0.6, 0.8); return cu(0, 0, 1.3); } },
  { t: 24.41, build(S) { ENV.alley(S); const r = C(S, 'rize', { x: 0.3, z: -1, back: true }); const k = C(S, 'kaneki', { x: -0.3, z: -0.8, back: true }); walk(r, -0.7); walk(k, -0.7);
      return { from: [0, 1.5, 2.6], to: [0, 1.5, 2.0], look: [0, 1.1, -5], fov: 42 }; } },
  { t: 26.91, build(S) { ENV.alley(S, { red: true }); C(S, 'rizeGhoul', { expr: 'evil', res: 4 }); flashAt(0.3, 0.4, '255,20,30'); shakeAt(0.3, 0.5, 0.04); setBloom(0.9); return cu(0, 0, 1.4); } },
  { t: 28.22, build(S) { ENV.alley(S, { red: true }); C(S, 'rizeGhoul', { z: -0.3, expr: 'laugh', pose: 'wide' }); setBloom(0.8);
      return { from: [0, 0.4, 3.4], to: [0, 0.6, 2.9], look: [0, 1.4, -0.3], fov: 46 }; } },
  { t: 29.97, build(S) { ENV.alley(S, { red: true }); C(S, 'kaneki', { expr: 'pained', res: 4 }); tintC('140,30,40', 0.25); return cu(0, 0, 1.25); } },
  { t: 32.6, build(S) { ENV.alley(S, { red: true }); C(S, 'rizeGhoul', { x: 0.35, z: -0.6, expr: 'evil', pose: 'reach' }); const k = C(S, 'kaneki', { x: -0.4, z: 0.2, expr: 'shock' }); fall(k, 0.2, 0.4, 1);
      return { from: [0, 1.4, 3.4], to: [0, 1.3, 3.0], look: [0, 1.0, -0.2], fov: 42 }; } },
  { t: 34.27, build(S) { ENV.construction(S); for (let i = 0; i < 3; i++) { const b = beam(S, -0.6 + i * 0.6, 9, -2.6 - i * 0.3, 0.3 + i * 0.4, 3.2); onUpdate(lt => { b.position.y = Math.max(0.6, 9.5 - 2.2 * lt * lt * (1 + i * 0.25)); b.rotation.z = lt * 0.4 * (i - 1); }); }
      return { from: [0, 0.6, 3.2], to: [0, 0.7, 3.0], look: [0, 6.5, -3], lookTo: [0, 3.5, -3], fov: 54 }; } },
  { t: 36.54, build(S) { ENV.alley(S); const r = C(S, 'rizeGhoul', { z: -0.6, expr: 'shock' }); showAt(r, 0, 0.45);
      for (let i = 0; i < 3; i++) { const b = beam(S, -0.3 + i * 0.3, 6, -0.6 + i * 0.1, 0.2 + i * 0.5, 3); onUpdate(lt => { b.position.y = Math.max(0.15 + i * 0.28, 6 - 30 * lt * lt); }); }
      flashAt(0.45, 0.5); shakeAt(0.45, 0.7, 0.07); particles(S, { n: 260, box: [5, 2.5, 3], center: [0, 0, -0.6], color: '#C8B8A0', size: 0.08, vel: [0.1, 0.15, 0], wobble: 0.5, opacity: 0.6 });
      return { from: [0, 1.3, 3.4], to: [0, 1.2, 3.1], look: [0, 0.9, -0.6], fov: 44 }; } },
  // ===== HÔPITAL
  { t: 38.69, build(S) { ENV.hospital(S); C(S, 'kanoDoc', { x: 0.75, z: -0.6, expr: 'smirk' }); lyingMesh(S, 'kaneki', { x: -0.05, z: -1.1, size: 1.8, sheet: true, tilt: 0.3 }).position.y += 0.72;
      return { from: [-0.4, 1.6, 3.2], to: [-0.2, 1.5, 2.7], look: [0.2, 1.0, -0.8], fov: 42 }; } },
  { t: 39.84, build(S) { ENV.hospital(S); C(S, 'kanoDoc', { expr: 'smirk', res: 4 }); tintC('60,90,120', 0.2); return cu(0, 0, 1.3); } },
  { t: 41.43, build(S) { ENV.hospital(S); C(S, 'kaneki', { expr: 'closed', res: 4 }); tintC('60,90,120', 0.3); return cu(0, 0, 1.3); } },
  { t: 43.27, build(S) { ENV.hospital(S); C(S, 'kaneki', { expr: 'shock', res: 4 }); flashAt(0, 0.3); return cu(0, 0, 1.25); } },
  { t: 44.51, build(S) { ENV.kitchen(S); C(S, 'kaneki', { z: -0.9, expr: 'pained', pose: 'cover' }); return { from: [0.3, 1.4, 2.4], to: [0.2, 1.35, 2.0], look: [0, 1.1, -0.6], fov: 42 }; } },
  { t: 46.61, build(S) { ENV.void(S, { top: '#05040A', bottom: '#1A1420', light: '#FFFFFF' }); const a = C(S, 'kaneki', { expr: 'stare', res: 4 }); const b = C(S, 'kanekiOne', { expr: 'stare', res: 4 }); showAt(a, 0, 1.0); showAt(b, 1.0);
      flashAt(1.0, 0.4, '255,20,30'); shakeAt(1.0, 0.3, 0.01); return eyeCam(0.6, 0.4); } },
  { t: 48.07, build(S) { ENV.void(S, { top: '#100004', bottom: '#3A0610', light: '#FF9090' }); C(S, 'kanekiOne', { expr: 'shock', res: 4 }); setBloom(0.9); return cu(0, 0, 1.15); } },
  { t: 49.51, build(S) { ENV.bedroom(S); C(S, 'kanekiOne', { expr: 'pained', pose: 'cover' }); tintC('140,30,40', 0.2); return med(0, 0, 2.6); } },
  { t: 52.5, build(S) { ENV.city(S, { night: true, rainy: true }); C(S, 'kanekiOne', { expr: 'angry', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 54.43, build(S) { ENV.bedroom(S); C(S, 'kanekiPatch', { expr: 'pained', pose: 'crouch' }); tintC('40,40,90', 0.3); return { from: [0, 1.6, 2.6], to: [0, 1.5, 2.2], look: [0, 0.8, 0], fov: 42 }; } },
  // ===== ANTEIKU
  { t: 56.66, build(S) { ENV.cafe(S); return { from: [1.6, 1.6, 3.6], to: [1.0, 1.5, 2.8], look: [0.4, 1.2, -1.8], fov: 46 }; } },
  { t: 58.38, build(S) { ENV.cafe(S); C(S, 'yoshimura', { x: 0.4, z: -2.6, expr: 'smileClosed' }); C(S, 'kanekiPatch', { x: -0.6, z: -0.7, back: true }); cup(S, 0.1, 1.06, -1.6, 1.3);
      return { from: [-0.4, 1.6, 2.6], to: [-0.3, 1.6, 2.2], look: [0.3, 1.3, -2.2], fov: 42 }; } },
  { t: 59.42, build(S) { ENV.cafe(S); C(S, 'yoshimura', { x: 0, z: -2.6, expr: 'smile' }); C(S, 'touka', { x: -0.7, z: -0.6, expr: 'neutral' }); C(S, 'kanekiPatch', { x: 0.7, z: -0.6, expr: 'smile' }); setBloom(0.8);
      return { from: [0, 1.5, 3.2], to: [0, 1.5, 2.8], look: [0, 1.25, -1.2], fov: 44 }; } },
  { t: 61.62, build(S) { ENV.cafe(S); C(S, 'touka', { expr: 'cold', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 62.86, build(S) { ENV.void(S, { top: '#100404', bottom: '#5A1A08', light: '#FFB080', embers: true }); C(S, 'touka', { expr: 'angry', pose: 'hips', res: 4 }); flashAt(0, 0.3, '255,120,40', 0.6); setBloom(0.9);
      return med(0, 0, 2.4); } },
  { t: 64.02, build(S) { ENV.alley(S); C(S, 'touka', { x: 0.45, expr: 'fierce', pose: 'punch' }); const k = C(S, 'kanekiPatch', { x: -0.45, z: 0.1, expr: 'pained', pose: 'guard' }); flashAt(0.5, 0.2); shakeAt(0.5, 0.3, 0.03);
      return { from: [0, 1.3, 3.0], to: [0, 1.25, 2.7], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 65.6, build(S) { ENV.alley(S); C(S, 'kanekiMask0', { expr: 'neutral', res: 4 }); setBloom(0.7); return { from: [0, 1.48, 1.5], to: [0, 1.48, 1.0], look: [0, 1.46, 0], fov: 38 }; } },
  { t: 67.49, build(S) { ENV.alley(S); C(S, 'kanekiMask0', { expr: 'neutral', res: 4 }); return { from: [0, 1.26, 0.95], to: [0, 1.25, 0.75], look: [0, 1.24, 0], fov: 38 }; } },
  // ===== AOGIRI / JASON
  { t: 70.19, build(S) { ENV.warehouse(S, { dark: true }); for (let i = 0; i < 5; i++) C(S, 'aogiri', { x: -2 + i, z: -1 - (i % 2) * 0.8, expr: 'cold', seed: i }); tintC('120,30,40', 0.25);
      return { from: [0, 1.2, 4.6], to: [0, 1.2, 3.9], look: [0, 1.3, -1], fov: 44 }; } },
  { t: 72.66, build(S) { ENV.warehouse(S, { dark: true }); const k = C(S, 'kanekiPatch', { expr: 'shock' }); C(S, 'aogiri', { x: 0.7, z: -0.5, expr: 'evil', pose: 'punch' }); fall(k, 0.3, 0.3, 1); flashAt(0.3, 0.2); shakeAt(0.3, 0.3, 0.04);
      onUpdate(lt => { overlay.fade = clamp((lt - 0.8) / 0.3, 0, 1); }); return { from: [0, 1.3, 3.0], to: [0, 1.2, 2.7], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 73.76, build(S) { ENV.torture(S); C(S, 'jason', { h: 2.3, expr: 'smirk' }); return { from: [0, 0.4, 2.8], to: [0, 0.6, 2.4], look: [0, 1.8, 0], fov: 46 }; } },
  { t: 74.91, build(S) { ENV.torture(S); ENV.chair(S, 0, -0.1); C(S, 'kanekiPatch', { y: -0.45, z: 0.12, expr: 'pained' }); chains(S, 0, 1.0, 0.2); return { from: [0, 1.8, 3.4], to: [0, 1.7, 2.8], look: [0, 0.9, 0], fov: 42 }; } },
  { t: 76.85, build(S) { ENV.torture(S); ENV.chair(S, 0, -0.1); C(S, 'kanekiPatch', { y: -0.45, z: 0.12, expr: 'blank', tint: '#9890A0' }); const m = bigText(S, '10 JOURS', { y: 2.5, z: -0.5, w: 2.4, fs: 150 }); fadeIn(m, 0.1, 0.3);
      return { from: [0, 1.6, 3.6], to: [0, 1.6, 3.3], look: [0, 1.4, 0], fov: 44 }; } },
  { t: 78.0, build(S) { ENV.torture(S, { red: true }); C(S, 'jason', { expr: 'laugh', res: 4 }); for (const t of [0.4, 0.9]) flashAt(t, 0.15, '255,30,30', 0.6); return cu(0, 0, 1.3); } },
  { t: 79.38, build(S) { ENV.torture(S); C(S, 'jason', { expr: 'evil', pose: 'hold' }); pliers(S, 0.05, 1.12, 0.25); return { from: [0.2, 1.3, 2.0], to: [0.15, 1.25, 1.7], look: [0.05, 1.2, 0], fov: 42 }; } },
  { t: 80.79, build(S) { ENV.void(S, { top: '#05040A', bottom: '#1A1A24', light: '#FFFFFF' }); hand(S, { y: 1.4 }); const g = glowSprite(S, '#FFFFFF', 1.2, 0, 1.75, 0.05, 0); onUpdate(lt => { g.material.opacity = 0.5 + 0.3 * Math.sin(lt * 8); });
      return { from: [0, 1.4, 1.8], to: [0, 1.4, 1.5], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 81.97, build(S) { ENV.torture(S, { red: true }); C(S, 'kanekiPatch', { expr: 'scream', res: 4 }); for (const t of [0.1, 0.5, 0.9]) { flashAt(t, 0.15, '255,20,30', 0.7); shakeAt(t, 0.2, 0.025); } return cu(0, 0, 1.2); } },
  { t: 84.03, build(S) { ENV.torture(S); C(S, 'kanekiPatch', { expr: 'blank', res: 4 }); return { from: [0, 1.48, 1.5], to: [0, 1.48, 1.0], look: [0, 1.47, 0], fov: 38 }; } },
  { t: 86.71, build(S) { return count(S, '1000 − 7', { fs: 165 }); } },
  { t: 88.3, build(S) { return count(S, '993', { fs: 300 }); } },
  { t: 89.89, build(S) { return count(S, '986', { fs: 300 }); } },
  // ===== RIZE DANS SA TÊTE
  { t: 91.93, build(S) { ENV.lilies(S); C(S, 'rize', { x: 0.2, z: -1.2, expr: 'smile' }); C(S, 'kanekiPatch', { x: -0.75, z: 0.7, back: true }); setBloom(0.9, 0.7, 0.8);
      return { from: [-0.6, 1.5, 3.4], to: [-0.5, 1.5, 2.9], look: [0, 1.2, -1.2], fov: 42 }; } },
  { t: 94.19, build(S) { ENV.lilies(S); C(S, 'rizeGhoul', { expr: 'evil', res: 4 }); setBloom(0.9, 0.7, 0.8); return cu(0, 0, 1.3); } },
  // ===== TRANSFORMATION
  { t: 96.56, build(S) { ENV.torture(S); C(S, 'kanekiOne', { expr: 'stare', res: 4 }); flashAt(1.15, 0.4); shakeAt(1.15, 0.5, 0.05); ring(S, 0, 1.5, 0.1, 1.15, '#FFFFFF', 3); return cu(0, 0, 1.25); } },
  { t: 98.4, build(S) { ENV.void(S, { top: '#05040A', bottom: '#1A1420', light: '#FFFFFF' }); const a = C(S, 'kanekiOne', { expr: 'blank', res: 4 }); const b = C(S, 'kanekiWhite', { expr: 'blank', res: 4 }); showAt(a, 0, 0.6); showAt(b, 0.6);
      flashAt(0.6, 0.5); setBloom(0.9); return { from: [0, 1.6, 1.4], to: [0, 1.52, 1.1], look: [0, 1.52, 0], fov: 38 }; } },
  { t: 99.98, build(S) { ENV.void(S, { top: '#05040A', bottom: '#1A1A24', light: '#FFFFFF' }); const a = hand(S, { y: 1.4 }); const b = hand(S, { y: 1.4, z: 0.001, black: true }); showAt(a, 0, 0.3); showAt(b, 0.3); flashAt(0.3, 0.3, '255,30,30', 0.5);
      return { from: [0, 1.4, 1.8], to: [0, 1.4, 1.4], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 101.77, build(S) { ENV.torture(S); C(S, 'kanekiWhite', { expr: 'blank', res: 4 }); return { from: [0, 1.48, 1.5], to: [0, 1.48, 0.95], look: [0, 1.47, 0], fov: 38 }; } },
  { t: 103.02, build(S) { ENV.void(S, { top: '#100004', bottom: '#5A0810', light: '#FF8080' }); C(S, 'kanekiWhite', { expr: 'cold', res: 4 }); flashAt(0.6, 0.4, '255,20,30'); shakeAt(0.6, 0.4, 0.02); setBloom(0.9);
      return { from: [0.05, 1.49, 0.95], to: [0.05, 1.49, 0.75], look: [0.05, 1.48, 0], fov: 38 }; } },
  { t: 104.81, build(S) { ENV.torture(S, { red: true }); ENV.chair(S, 0, -0.6); C(S, 'kanekiWhite', { z: 0, expr: 'fierce', pose: 'up' }); flashAt(0.3, 0.3); shakeAt(0.3, 0.5, 0.05);
      for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 12), M.std('#9A9AA0', null, { metalness: 0.8 })); S.add(r); const a = i * 0.63; onUpdate(lt => { const k = Math.max(0, lt - 0.3); r.position.set(Math.cos(a) * (0.3 + k * 2), 1.0 + Math.sin(a) * 0.3 + k * 1.5 - k * k * 4, 0.2); r.rotation.set(lt * 5, lt * 3, 0); }); }
      return { from: [0, 1.0, 3.0], to: [0, 1.1, 2.6], look: [0, 1.3, 0], fov: 44 }; } },
  { t: 106.08, build(S) { ENV.torture(S, { red: true }); const k = C(S, 'kanekiMask', { x: -0.4, z: 0, expr: 'cold' }); walk(k, 0, 0.35); const j = C(S, 'jason', { x: 0.6, z: -0.3, h: 2.3, expr: 'shock' }); fall(j, 0.65, 0.35, 1);
      slashAt(0.55, 0.2); flashAt(0.6, 0.4, '255,20,30'); shakeAt(0.6, 0.6, 0.06); setBloom(0.9);
      return { from: [0, 1.3, 3.6], to: [0, 1.3, 3.2], look: [0, 1.2, 0], fov: 44 }; } },
  // ===== FIN
  { t: 107.92, build(S) { ENV.room(S, { mood: 'day' }); C(S, 'kanekiKid', { h: 1.25, expr: 'sad', res: 4 }); sepia(); return cu(0, 0, 0.85, 0.92); } },
  { t: 110.13, build(S) { ENV.alley(S, { red: true, rainy: true }); C(S, 'kanekiMask', { expr: 'cold', res: 4 }); setBloom(0.8); return { from: [0, 1.4, 2.2], to: [0, 1.4, 1.8], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 112.19, build(S) { ENV.city(S, { night: true, rainy: true }); C(S, 'kanekiWhite', { expr: 'determined', pose: 'guard' }); return { from: [0, 0.6, 3.0], to: [0, 0.8, 2.6], look: [0, 1.4, 0], fov: 44 }; } },
  { t: 114.43, build(S) { ENV.cafe(S); C(S, 'kanekiWhite', { x: -0.65, z: 0.9, back: true }); C(S, 'touka', { x: 0.3, z: -0.8, expr: 'smile' }); C(S, 'yoshimura', { x: 1.1, z: -2.5, expr: 'smileClosed' }); setBloom(0.8);
      return { from: [-0.6, 1.5, 3.4], to: [-0.5, 1.5, 3.0], look: [0.3, 1.2, -1], fov: 42 }; } },
  { t: 115.7, build(S) { ENV.cafe(S); C(S, 'kanekiWhite', { expr: 'smile', res: 4 }); setBloom(0.9, 0.6, 0.8); return cu(0, 0, 1.3); } },
  { t: 117.83, build(S) { ENV.city(S, { night: true, rainy: true }); C(S, 'kanekiWhite', { z: 0, back: true }); const m = bigText(S, '1000 − 7', { y: 3.1, z: -2, w: 3, fs: 160 }); fadeIn(m, 0.1, 0.4, 0.9);
      return { from: [0, 1.3, 3.6], to: [0, 1.5, 3.2], look: [0, 1.8, -2], fov: 46 }; } },
  { t: 119.45, build(S) { ENV.city(S, { night: true, rainy: true }); C(S, 'kanekiWhite', { expr: 'sad', res: 4 }); return { from: [0, 1.49, 1.4], to: [0, 1.49, 1.05], look: [0, 1.48, 0], fov: 38 }; } },
  { t: 121.73, build(S) { ENV.rooftop(S); C(S, 'kanekiMask', { z: 0, expr: 'cold' }); setBloom(0.8); onUpdate(lt => { overlay.fade = clamp((lt - 2.9) / 0.6, 0, 1); });
      return { from: [0, 1.3, 3.6], to: [0, 1.35, 3.0], look: [0, 1.25, 0], fov: 42 }; } },
];
export const END = 125.4;
