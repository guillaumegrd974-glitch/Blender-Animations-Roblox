import { THREE, charMesh, texPlane, particles, rain, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, plane, setExpr, canvasTex, T, lyingMesh } from './engine.js';
import { ENV } from './envs_ds.js';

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

const eyeL = (d0 = 0.6, d1 = 0.42) => ({ from: [0.117, 1.48, d0], to: [0.117, 1.478, d1], look: [0.117, 1.477, 0], fov: 38 });
function baby(S, x, y, z) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M.lam('#F2ECE4')); b.scale.set(1.5, 0.8, 1); b.position.set(x, y, z); S.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), M.lam('#F6E0D0')); h.position.set(x - 0.2, y + 0.04, z + 0.02); S.add(h); const hr = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M.lam('#F4F4F8')); hr.position.set(x - 0.24, y + 0.08, z + 0.02); S.add(hr); return b; }
function bundle(S, x, y, z, c = '#D8CCC0') { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.4, 6, 10), M.lam(c)); b.rotation.z = Math.PI / 2; b.position.set(x, y, z); S.add(b); return b; }
function onBack(S, o = {}) { // Gyutaro (humain) qui porte Ume sur son dos, vus de dos
  const g = C(S, 'gyutaroTeen', { x: o.x || 0, z: o.z || 0, back: true }); const u = C(S, 'ume', { x: (o.x || 0) + 0.28, y: 0.62, z: (o.z || 0) + 0.06, h: 1.0, back: true });
  if (o.walk) { walk(g, o.walk); walk(u, o.walk); onUpdate(() => { u.position.y += 0.62; }); }
  return [g, u];
}
const twoSlash = (t0) => { slashAt(t0, 0.2); onUpdate(lt => { const k = (lt - t0 - 0.05) / 0.2; if (k >= 0 && k <= 1) overlay.slash = Math.max(overlay.slash, k); }); flashAt(t0 + 0.15, 0.4); shakeAt(t0 + 0.15, 0.4, 0.05); };

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.yoshiwara(S); C(S, 'gyutaro', { x: -0.42, expr: 'evil', pose: 'wide', face: 0.35 }); C(S, 'daki', { x: 0.42, z: -0.1, expr: 'smirk', pose: 'hips' }); setBloom(0.8);
      return { from: [0, 0.5, 3.6], to: [0, 0.7, 3.0], look: [0, 1.4, 0], fov: 46 }; } },
  { t: 1.59, build(S) { ENV.void(S, { top: '#0A0410', bottom: '#2A0A18', light: '#FFD0E0' }); C(S, 'gyutaro', { expr: 'stare', res: 4 }); return eyeL(0.62, 0.44); } },
  { t: 3.0, build(S) { ENV.void(S, { top: '#0A0410', bottom: '#3A0A28', light: '#FFD0E0' }); C(S, 'daki', { expr: 'stare', res: 4 }); return eyeL(0.62, 0.44); } },
  { t: 4.4, build(S) { ENV.yoshiwara(S); C(S, 'gyutaro', { z: 0, expr: 'laugh', pose: 'wide' }); flashAt(0.2, 0.4, '255,40,60'); shakeAt(0.2, 0.4, 0.03); ring(S, 0, 1.3, 0.1, 0.2, '#FF3040', 4); setBloom(0.9);
      return { from: [0, 0.6, 3.4], to: [0, 0.8, 2.8], look: [0, 1.3, 0], fov: 46 }; } },
  { t: 6.62, build(S) { ENV.afterlife(S); onBack(S, { z: 0.5, walk: -0.4 }); return { from: [-0.6, 1.5, 3.8], to: [-0.5, 1.5, 3.3], look: [1.5, 1.0, -6], fov: 46 }; } },
  // ===== ENFANCE
  { t: 9.21, build(S) { ENV.slum(S); C(S, 'gyutaroKid', { z: 0, h: 1.3, expr: 'sad' }); tintC('110,100,90', 0.3); return { from: [0, 2.6, 4.6], to: [0, 2.0, 3.6], look: [0, 0.7, 0], fov: 44 }; } },
  { t: 10.9, build(S) { ENV.yoshiwara(S); return { from: [0, 4.0, 6], to: [0, 3.0, 4.5], look: [0, 1.6, -10], fov: 48 }; } },
  { t: 12.48, build(S) { ENV.slum(S); C(S, 'gyutaroKid', { h: 1.3, expr: 'sad', res: 4 }); tintC('110,100,90', 0.25); return cu(0, 0, 0.9, 0.96); } },
  { t: 14.74, build(S) { ENV.slum(S); C(S, 'gyutaroKid', { z: 0.4, h: 1.3, expr: 'cry' }); C(S, 'woman', { x: -1.0, z: -0.6, expr: 'laugh', pose: 'reach' }); C(S, 'merchant', { x: 1.0, z: -0.6, expr: 'laugh', pose: 'reach' }); C(S, 'thug', { x: 0.2, z: -1.6, expr: 'smirk' }); tintC('110,100,90', 0.25);
      return { from: [0, 1.3, 4.0], to: [0, 1.25, 3.5], look: [0, 0.9, -0.4], fov: 44 }; } },
  { t: 16.17, build(S) { ENV.room(S, { mood: 'dark' }); C(S, 'motherDS', { x: -0.4, z: -0.3, expr: 'angry', pose: 'reach' }); C(S, 'gyutaroKid', { x: 0.5, z: 0.3, h: 1.25, expr: 'cry', pose: 'guard' }); tintC('80,60,90', 0.25);
      return { from: [0, 1.3, 3.2], to: [0, 1.2, 2.8], look: [0, 1.0, 0], fov: 42 }; } },
  { t: 18.82, build(S) { ENV.room(S, { mood: 'night' }); ENV.candle(S, 0.8, 0, -0.5); baby(S, 0.1, 0.12, 0.2); glowSprite(S, '#FFF0D0', 1.0, 0.1, 0.2, 0.2, 0.5); C(S, 'gyutaroKid', { x: -0.45, z: -0.3, h: 1.25, expr: 'shock' });
      return { from: [0, 1.6, 2.6], to: [0, 1.3, 2.1], look: [0, 0.4, 0], fov: 42 }; } },
  { t: 20.98, build(S) { ENV.room(S, { mood: 'day' }); C(S, 'ume', { h: 1.3, expr: 'smile', res: 4 }); setBloom(0.9, 0.7, 0.8); return cu(0, 0, 0.9, 0.96); } },
  { t: 21.67, build(S) { ENV.void(S, { top: '#F8E8F0', bottom: '#FFF8F8', light: '#FFFFFF', floor: '#E8D8E0', petals: true }); C(S, 'ume', { h: 1.3, expr: 'smileClosed' }); setBloom(1.0, 0.8, 0.7);
      return { from: [0, 0.9, 2.6], to: [0, 0.9, 2.1], look: [0, 0.75, 0], fov: 40 }; } },
  { t: 23.81, build(S) { ENV.slum(S); C(S, 'gyutaroKid', { h: 1.3, expr: 'smile', res: 4 }); return cu(0, 0, 0.9, 0.96); } },
  { t: 25.12, build(S) { ENV.street(S, { night: false, warm: true }); C(S, 'gyutaroKid', { x: -0.32, h: 1.35, expr: 'smile', pose: 'reach' }); C(S, 'ume', { x: 0.32, h: 1.05, expr: 'smile' }); setBloom(0.8);
      return { from: [0, 0.9, 2.8], to: [0, 0.9, 2.4], look: [0, 0.75, 0], fov: 42 }; } },
  // ===== ADOLESCENCE
  { t: 27.11, build(S) { ENV.slum(S); C(S, 'gyutaroTeen', { expr: 'fierce', pose: 'fists' }); return { from: [0, 0.4, 3.0], to: [0, 0.6, 2.5], look: [0, 1.5, 0], fov: 46 }; } },
  { t: 28.05, build(S) { ENV.yoshiwara(S); C(S, 'gyutaroTeen', { expr: 'angry', pose: 'punch', res: 4 }); slashAt(0.5, 0.25); flashAt(0.55, 0.2); shakeAt(0.55, 0.3, 0.03); return med(0, 0, 2.6); } },
  { t: 29.57, build(S) { ENV.yoshiwara(S); const g = C(S, 'gyutaroTeen', { z: 0.6, expr: 'cold' }); walk(g, -0.5); for (let i = 0; i < 4; i++) { const m = C(S, ['merchant', 'woman', 'thug', 'guard'][i], { x: (i % 2 ? 1 : -1) * (1.1 + (i >> 1) * 0.5), z: -0.6 - (i >> 1) * 1.2, expr: 'shock', seed: i }); walk(m, 0, (i % 2 ? 1 : -1) * 0.3); }
      return { from: [0, 1.4, 4.4], to: [0, 1.4, 3.6], look: [0, 1.1, -0.5], fov: 44 }; } },
  { t: 32.59, build(S) { ENV.street(S, { night: false, warm: true }); C(S, 'gyutaroTeen', { x: -0.4, expr: 'smile' }); C(S, 'ume', { x: 0.4, h: 1.6, expr: 'smile' }); setBloom(0.8);
      return { from: [0, 1.15, 2.9], to: [0, 1.15, 2.5], look: [0, 1.05, 0], fov: 42 }; } },
  // ===== LE SAMOURAÏ
  { t: 34.78, build(S) { ENV.yoshiwara(S); C(S, 'ume', { h: 1.6, expr: 'smile', res: 4 }); setBloom(0.9, 0.6, 0.8); return cu(0, 0, 1.1, 1.18); } },
  { t: 36.14, build(S) { ENV.yoshiwara(S); C(S, 'samurai', { x: 0.45, expr: 'laugh', pose: 'reach' }); C(S, 'gyutaroTeen', { x: -0.45, z: 0.2, expr: 'sad' }); return { from: [0, 1.3, 3.0], to: [0, 1.3, 2.6], look: [0, 1.15, 0], fov: 42 }; } },
  { t: 38.3, build(S) { ENV.yoshiwara(S); C(S, 'ume', { h: 1.6, expr: 'angry', res: 4 }); return cu(0, 0, 1.0, 1.18); } },
  { t: 38.86, build(S) { ENV.redShoji(S, { color: '#C01020' }); C(S, 'samurai', { expr: 'scream', res: 4 }); slashAt(0.4, 0.15); flashAt(0.45, 0.3, '255,30,30'); shakeAt(0.45, 0.4, 0.03); return cu(0, 0, 1.3); } },
  { t: 41.19, build(S) { ENV.room(S, { mood: 'dark' }); C(S, 'samurai', { expr: 'evil', res: 4 }); tintC('120,40,30', 0.3); return cu(0, 0, 1.3); } },
  { t: 42.12, build(S) { ENV.void(S, { top: '#100400', bottom: '#5A1A04', light: '#FFA050', embers: true }); C(S, 'ume', { h: 1.6, tint: '#140806', back: true }); for (let i = 0; i < 6; i++) { const g = glowSprite(S, i % 2 ? '#FF6A1A' : '#FFB040', 1.4, -0.6 + i * 0.24, 0.4, 0.3, 0.8); onUpdate(lt => { g.scale.y = 1.4 + Math.sin(lt * 10 + i) * 0.3 + lt * 0.6; }); }
      flashAt(0.1, 0.5, '255,120,30', 0.7); setBloom(1.0); return { from: [0, 1.0, 2.8], to: [0, 1.0, 2.4], look: [0, 1.0, 0], fov: 42 }; } },
  { t: 43.93, build(S) { ENV.snow(S); C(S, 'gyutaroTeen', { expr: 'shock', res: 4 }); return cu(0, 0, 1.2); } },
  { t: 45.11, build(S) { ENV.snow(S); lyingMesh(S, 'ume', { size: 1.3, sheet: true, tint: '#8A7A78', tilt: 0.4 }); particles(S, { n: 80, box: [2, 2, 2], center: [0, 0, 0], color: '#5A5050', size: 0.05, vel: [0, 0.3, 0], wobble: 0.2, additive: false, opacity: 0.6 });
      return { from: [0, 1.6, 2.0], to: [0, 1.4, 1.6], look: [0, 0.3, 0], fov: 42 }; } },
  { t: 47.06, build(S) { ENV.snow(S); C(S, 'gyutaroTeen', { expr: 'cry', pose: 'up', res: 4 }); shakeAt(0, 0.6, 0.03); flashAt(0.1, 0.3, '255,255,255', 0.4); return med(0, 0, 2.5); } },
  { t: 47.84, build(S) { ENV.redShoji(S, { color: '#A00A14' }); const s = C(S, 'samurai', { expr: 'shock' }); slashAt(0.2, 0.2); flashAt(0.25, 0.4, '255,20,30'); shakeAt(0.25, 0.4, 0.04); fall(s, 0.45, 0.35);
      return { from: [0, 1.3, 3.0], to: [0, 1.2, 2.7], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 49.32, build(S) { ENV.snow(S); C(S, 'gyutaroTeen', { z: 0, expr: 'cry', pose: 'hold' }); bundle(S, 0, 1.05, 0.15); onUpdate(() => { overlay.tint = 0.25; overlay.tintColor = '90,100,140'; });
      return { from: [0, 1.4, 3.4], to: [0, 1.4, 3.0], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 50.8, build(S) { ENV.snow(S); C(S, 'gyutaroTeen', { expr: 'cry', res: 4 }); return { from: [0, 1.2, 1.3], to: [0, 1.25, 1.1], look: [0, 1.5, 0], fov: 40 }; } },
  // ===== DOMA
  { t: 52.28, build(S) { ENV.snow(S); const d = C(S, 'doma', { z: -2.5, expr: 'smile' }); walk(d, 0.8); setBloom(0.9, 0.6, 0.8); return { from: [0, 1.4, 3.2], to: [0, 1.4, 2.8], look: [0, 1.3, -1.5], fov: 42 }; } },
  { t: 53.6, build(S) { ENV.snow(S); C(S, 'doma', { expr: 'smile', res: 4 }); setBloom(0.9, 0.6, 0.8); return cu(0, 0, 1.25); } },
  { t: 54.37, build(S) { ENV.snow(S); C(S, 'doma', { x: 0.4, expr: 'smirk', pose: 'reach' }); C(S, 'gyutaroTeen', { x: -0.5, z: 0.3, expr: 'cry', pose: 'hold' }); bundle(S, -0.5, 1.05, 0.45); glowSprite(S, '#FF2030', 0.4, 0.95, 1.12, 0.1, 0.9);
      return { from: [0, 1.4, 3.2], to: [0, 1.4, 2.8], look: [0, 1.15, 0], fov: 42 }; } },
  { t: 55.91, build(S) { ENV.void(S, { top: '#100004', bottom: '#5A0810', light: '#FF9090' }); glowSprite(S, '#FF2030', 1.6, 0, 1.4, 0, 0.9); ring(S, 0, 1.4, 0.05, 0.2, '#FF3040', 3); ring(S, 0, 1.4, 0.05, 0.5, '#FFFFFF', 2); flashAt(0.2, 0.4, '255,40,40');
      return { from: [0, 1.4, 2.2], to: [0, 1.4, 1.6], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 57.37, build(S) { ENV.snow(S); C(S, 'gyutaroTeen', { expr: 'determined', res: 4 }); tintC('140,30,40', 0.3); return cu(0, 0, 1.2); } },
  { t: 58.68, build(S) { ENV.void(S, { top: '#100004', bottom: '#4A0A10', light: '#FF8080' }); const a = C(S, 'gyutaroTeen', { expr: 'closed', res: 4 }); const b = C(S, 'gyutaro', { expr: 'evil', res: 4 }); showAt(a, 0, 0.45); showAt(b, 0.45); flashAt(0.45, 0.4, '255,30,30'); shakeAt(0.45, 0.3, 0.02);
      return cu(0, 0, 1.3); } },
  // ===== DAKI
  { t: 59.51, build(S) { ENV.yoshiwara(S); C(S, 'daki', { expr: 'smirk', pose: 'hips' }); flashAt(0, 0.4, '255,150,200', 0.7); setBloom(0.9);
      return { from: [0, 0.5, 3.4], to: [0, 0.8, 2.9], look: [0, 1.3, 0], fov: 44 }; } },
  { t: 60.83, build(S) { ENV.yoshiwara(S); C(S, 'daki', { expr: 'smirk', res: 4 }); setBloom(0.9, 0.6, 0.8); return cu(0, 0, 1.3); } },
  { t: 62.0, build(S) { ENV.yoshiwara(S); C(S, 'daki', { z: -0.4, expr: 'laugh', pose: 'wide' }); for (let i = 0; i < 3; i++) { const m = C(S, ['merchant', 'guard', 'thug'][i], { x: -1.1 + i * 1.1, z: 0.6, expr: 'shock', seed: i }); fall(m, 0.3 + i * 0.25, 0.3); } flashAt(0.3, 0.2, '255,120,180', 0.5);
      return { from: [0, 1.5, 4.2], to: [0, 1.5, 3.7], look: [0, 1.1, -0.2], fov: 44 }; } },
  { t: 63.52, build(S) { ENV.yoshiwara(S); C(S, 'daki', { z: 0, expr: 'smirk' }); const g = C(S, 'gyutaro', { z: -0.2, expr: 'evil', opacity: 0.999 }); onUpdate(lt => { g.position.y = -2 + 2 * ease(clamp(lt / 2.4, 0, 1)); }); setBloom(0.8);
      return { from: [0, 1.6, 3.6], to: [0, 1.7, 3.1], look: [0, 1.5, 0], fov: 44 }; } },
  { t: 65.47, build(S) { ENV.void(S, { top: '#0A0410', bottom: '#3A0A28', light: '#FFD0E0' }); C(S, 'daki', { expr: 'neutral', res: 4 }); const g = C(S, 'gyutaro', { z: -0.05, expr: 'evil', res: 4, opacity: 0.45 }); g.material.depthWrite = false; g.renderOrder = 2; g.position.z = 0.02;
      return cu(0, 0, 1.3); } },
  { t: 67.1, build(S) { ENV.yoshiwara(S); C(S, 'gyutaro', { x: -0.45, expr: 'cold', pose: 'wide' }); C(S, 'daki', { x: 0.45, expr: 'cold' }); twoSlash(1.4);
      return { from: [0, 1.4, 3.2], to: [0, 1.4, 2.8], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 69.79, build(S) { ENV.void(S, { top: '#0A0004', bottom: '#3A0610', light: '#FF9090' }); const m = bigText(S, 'EN MÊME TEMPS', { y: 1.5, z: 0, w: 2.4, fs: 92 }); fadeIn(m, 0, 0.2); flashAt(0, 0.3, '255,40,40', 0.5);
      return { from: [0, 1.5, 2.3], to: [0, 1.5, 2.0], look: [0, 1.5, 0], fov: 40 }; } },
  { t: 70.69, build(S) { ENV.yoshiwara(S); const m = bigText(S, '100 ANS', { y: 2.8, z: -1.5, w: 3, fs: 165 }); fadeIn(m, 0.05, 0.3); return { from: [0, 1.8, 4.5], to: [0, 2.2, 3.4], look: [0, 2.6, -1.5], fov: 44 }; } },
  { t: 72.01, build(S) { ENV.yoshiwara(S); C(S, 'gyutaro', { x: -0.45, z: -0.5, expr: 'laugh', pose: 'wide' }); C(S, 'daki', { x: 0.45, z: -0.5, expr: 'evil', pose: 'hips' }); for (let i = 0; i < 3; i++) { const m = C(S, 'slayer', { x: -1 + i, z: 0.8, expr: 'closed', seed: i }); fall(m, 0, 0.01); }
      return { from: [0, 1.6, 4.4], to: [0, 1.6, 3.9], look: [0, 1.0, -0.3], fov: 44 }; } },
  // ===== LES POURFENDEURS
  { t: 73.22, build(S) { ENV.yoshiwara(S); C(S, 'tengen', { h: 2.2, expr: 'determined', pose: 'sword' }); setBloom(0.8); return { from: [0, 0.4, 3.2], to: [0, 0.6, 2.7], look: [0, 1.6, 0], fov: 46 }; } },
  { t: 74.67, build(S) { ENV.yoshiwara(S); C(S, 'tengen', { h: 2.2, expr: 'smirk', res: 4 }); for (const t of [0.2, 0.5]) { flashAt(t, 0.15, '255,220,150', 0.6); ring(S, 0, 1.6, 0.1, t, '#FFC060', 3); } return cu(0, 0, 1.4, 1.63); } },
  { t: 75.76, build(S) { ENV.yoshiwara(S); C(S, 'tanjiro', { x: 0, z: 0.2, expr: 'determined', pose: 'sword' }); C(S, 'zenitsu', { x: -1.0, z: -0.2, expr: 'shock' }); C(S, 'inosuke', { x: 1.0, z: -0.2, expr: 'angry', pose: 'fists' });
      return { from: [0, 1.2, 4.2], to: [0, 1.2, 3.6], look: [0, 1.1, 0], fov: 44 }; } },
  { t: 77.26, build(S) { ENV.yoshiwara(S); C(S, 'tanjiro', { expr: 'determined', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 77.97, build(S) { ENV.yoshiwara(S); C(S, 'zenitsu', { expr: 'closed', res: 4 }); flashAt(0.3, 0.2, '255,230,120', 0.6); return cu(0, 0, 1.25); } },
  { t: 78.7, build(S) { ENV.yoshiwara(S); C(S, 'inosuke', { expr: 'angry', res: 4 }); return cu(0, 0, 1.35); } },
  // ===== L'AUBE
  { t: 79.71, build(S) { ENV.dawn(S); return { from: [0, 1.0, 5], to: [0, 1.6, 4], look: [0, 2.0, -20], fov: 48 }; } },
  { t: 80.78, build(S) { ENV.dawn(S); const g = C(S, 'gyutaro', { x: -0.5, expr: 'shock' }); const d = C(S, 'daki', { x: 0.5, expr: 'shock' }); twoSlash(0.5); fall(g, 0.8, 0.4, 1); fall(d, 0.8, 0.4, 1); setBloom(1.0);
      return { from: [0, 1.3, 2.8], to: [0, 1.25, 2.5], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 82.91, build(S) { ENV.dawn(S); C(S, 'gyutaro', { x: -0.3, y: -1.25, expr: 'angry' }); C(S, 'daki', { x: 0.3, y: -1.25, expr: 'cry' }); particles(S, { n: 220, box: [3, 2, 2], center: [0, 0, 0], color: '#3A2A2A', size: 0.04, vel: [0.1, 0.4, 0], wobble: 0.3, additive: false, opacity: 0.8 });
      return { from: [0, 0.3, 2.3], to: [0, 0.28, 2.0], look: [0, 0.2, 0], fov: 42 }; } },
  { t: 85.14, build(S) { ENV.dawn(S); C(S, 'daki', { expr: 'cry', res: 4 }); particles(S, { n: 120, box: [2, 2, 1], center: [0, 0.8, 0.3], color: '#3A2A2A', size: 0.03, vel: [0.1, 0.3, 0], wobble: 0.3, additive: false, opacity: 0.8 }); return cu(0, 0, 1.2); } },
  { t: 85.97, build(S) { ENV.dawn(S); C(S, 'gyutaro', { expr: 'angry', res: 4 }); particles(S, { n: 120, box: [2, 2, 1], center: [0, 0.8, 0.3], color: '#3A2A2A', size: 0.03, vel: [0.1, 0.3, 0], wobble: 0.3, additive: false, opacity: 0.8 }); return cu(0, 0, 1.25); } },
  { t: 87.26, build(S) { ENV.dawn(S); C(S, 'gyutaro', { expr: 'angry', res: 4 }); shakeAt(0.1, 0.5, 0.02); return cu(0, 0, 1.5); } },
  { t: 88.32, build(S) { ENV.void(S, { top: '#100004', bottom: '#5A0810', light: '#FF8080' }); C(S, 'gyutaro', { expr: 'fierce', res: 4 }); flashAt(0.05, 0.3, '255,30,30'); shakeAt(0.05, 0.6, 0.04); return { from: [0.05, 1.49, 1.0], to: [0.05, 1.49, 0.8], look: [0.05, 1.47, 0], fov: 38 }; } },
  { t: 90.04, build(S) { ENV.dawn(S); C(S, 'gyutaro', { expr: 'sad', res: 4 }); tintC('80,70,90', 0.3); particles(S, { n: 160, box: [2, 2, 1], center: [0, 0.8, 0.3], color: '#3A2A2A', size: 0.03, vel: [0.1, 0.3, 0], wobble: 0.3, additive: false, opacity: 0.8 }); return cu(0, 0, 1.25); } },
  // ===== L'AU-DELÀ
  { t: 91.55, build(S) { ENV.afterlife(S); return { from: [0, 1.4, 5], to: [0, 1.4, 4], look: [0, 1.2, -8], fov: 48 }; } },
  { t: 92.34, build(S) { ENV.afterlife(S); C(S, 'ume', { x: 0.35, h: 1.25, expr: 'cry' }); C(S, 'gyutaroTeen', { x: -0.45, z: -0.2, expr: 'sad' });
      return { from: [0, 1.1, 3.0], to: [0, 1.1, 2.6], look: [0, 0.95, 0], fov: 42 }; } },
  { t: 94.84, build(S) { ENV.afterlife(S); C(S, 'gyutaroTeen', { expr: 'sad', pose: 'reach', res: 4 }); return { from: [0.1, 1.35, 1.9], to: [0.1, 1.35, 1.6], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 96.49, build(S) { ENV.afterlife(S); C(S, 'ume', { x: -0.4, z: 0.4, h: 1.25, back: true }); const g = C(S, 'gyutaroTeen', { x: 0.4, z: 0, back: true }); walk(g, -0.6, 0.4);
      return { from: [0, 1.3, 3.4], to: [0, 1.3, 3.1], look: [0.3, 1.0, -4], fov: 46 }; } },
  { t: 97.29, build(S) { ENV.afterlife(S); const g = C(S, 'gyutaroTeen', { x: 0, z: 0, back: true }); const u = C(S, 'ume', { x: 0.28, z: 0.06, h: 1.0, back: true }); onUpdate(lt => { const k = ease(clamp((lt - 0.2) / 0.4, 0, 1)); u.position.y = 0.62 * k + Math.sin(k * Math.PI) * 0.3; u.position.z = 0.5 - 0.44 * k; });
      return { from: [0, 1.4, 3.0], to: [0, 1.4, 2.7], look: [0, 1.2, 0], fov: 42 }; } },
  { t: 98.43, build(S) { ENV.afterlife(S); C(S, 'ume', { h: 1.25, expr: 'cry', res: 4 }); return cu(0, 0, 0.9, 0.92); } },
  { t: 99.46, build(S) { ENV.afterlife(S); C(S, 'ume', { h: 1.25, expr: 'smile', res: 4 }); setBloom(0.9); return cu(0, 0, 0.85, 0.92); } },
  { t: 100.56, build(S) { ENV.afterlife(S); onBack(S, { z: 0 }); return { from: [-0.5, 1.5, 2.8], to: [-0.4, 1.5, 2.4], look: [1.0, 1.1, -5], fov: 44 }; } },
  { t: 102.08, build(S) { ENV.afterlife(S); onBack(S, { z: 0, walk: -0.7 }); onUpdate(lt => { overlay.fade = clamp((lt - 1.6) / 0.5, 0, 0.6); });
      return { from: [0, 1.4, 3.0], to: [0, 1.5, 3.2], look: [1.2, 1.0, -6], fov: 46 }; } },
  { t: 104.18, build(S) { ENV.yoshiwara(S); C(S, 'gyutaro', { x: -0.42, expr: 'evil', pose: 'wide', face: 0.35 }); C(S, 'daki', { x: 0.42, z: -0.1, expr: 'smirk', pose: 'hips' }); setBloom(0.8); onUpdate(lt => { overlay.fade = clamp((lt - 2.6) / 0.5, 0, 1); });
      return { from: [0, 1.4, 3.6], to: [0, 1.4, 3.1], look: [0, 1.2, 0], fov: 44 }; } },
];
export const END = 107.3;
