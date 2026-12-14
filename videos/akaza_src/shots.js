import { THREE, charMesh, lyingMesh, armMesh, armSetN, texPlane, particles, rain, fireworks, snowflakePattern, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, plane, setExpr, canvasTex, T, lantern } from './engine.js';
import { ENV } from './envs.js';

const C = (S, name, o) => charMesh(S, name, o);
const cu = (x = 0, z = 0, d = 1.2, y = 1.48) => ({ from: [x, y + 0.02, z + d], to: [x, y + 0.02, z + d * 0.88], look: [x, y, z], fov: 38 }); // gros plan visage
const med = (x = 0, z = 0, d = 2.6) => ({ from: [x, 1.4, z + d], to: [x, 1.38, z + d * 0.9], look: [x, 1.3, z], fov: 38 });
const full = (x = 0, z = 0, d = 5.5, y = 1.4) => ({ from: [x, y, z + d], to: [x, y, z + d * 0.92], look: [x, 1.05, z], fov: 38 });

function flashAt(t0, dur = 0.35, color = '255,255,255', peak = 1) {
  onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } });
}
function shakeAt(t0, dur = 0.5, amp = 0.05) { onUpdate(lt => { const k = (lt - t0) / dur; overlay.shake = k >= 0 && k <= 1 ? amp * (1 - k) : 0; }); }
function fadeIn(m, t0 = 0, dur = 0.6, to = 1) { m.material.transparent = true; onUpdate(lt => { m.material.opacity = to * ease(clamp((lt - t0) / dur, 0, 1)); }); }
function ring(S, x, y, z, t0, color = '#9BE8FF', maxR = 6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); S.add(m);
  onUpdate(lt => { const k = clamp((lt - t0) / 0.7, 0, 1); m.scale.setScalar(0.01 + maxR * ease(k)); m.material.opacity = k > 0 ? 1 - k : 0; m.lookAt(m.position.x, m.position.y, m.position.z + 1); });
  return m;
}
function lie(m, ry = 0) { m.rotation.set(-Math.PI / 2 + 0.25, ry, 0, 'YXZ'); m.position.y = 0.05; }
function letter(S, x, z, ry = 0.3) {
  return texPlane(S, 'letter', 0.5, 0.7, (g, w, h) => {
    g.fillStyle = '#F3EBD8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A2222'; g.lineWidth = 10; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(420 - i * 70, 60); g.lineTo(420 - i * 70, 300 + (i % 3) * 120); g.stroke(); }
  }, { x, y: 0.02, z, rx: -Math.PI / 2, ry });
}
function bigText(S, txt, o = {}) {
  return texPlane(S, 'txt' + txt, o.w || 4, (o.w || 4) * 0.5, (g, w, h) => {
    g.font = '900 300px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.fillStyle = o.color || '#FF3A2A'; g.fillText(txt, w / 2, h / 2 + 10);
    g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = '#2A0000'; g.strokeText(txt, w / 2, h / 2 + 10);
  }, { x: o.x || 0, y: o.y || 3, z: o.z || -3, pw: 1024, ph: 512, fog: false });
}
function sign(S, x, y, z) {
  return texPlane(S, 'medsign', 0.8, 1.6, (g, w, h) => {
    g.fillStyle = '#F0E4C8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3A2414'; g.lineWidth = 24; g.strokeRect(0, 0, w, h);
    g.fillStyle = '#2E6A4A'; g.beginPath(); g.arc(w / 2, 250, 120, 0, 7); g.fill();
    g.strokeStyle = '#F0E4C8'; g.lineWidth = 34; g.beginPath(); g.moveTo(w / 2, 170); g.lineTo(w / 2, 330); g.moveTo(w / 2 - 80, 250); g.lineTo(w / 2 + 80, 250); g.stroke();
    g.strokeStyle = '#1A1010'; g.lineWidth = 30; g.lineCap = 'round';
    [[150, 480, 360, 480], [256, 420, 256, 700], [160, 600, 350, 760], [350, 600, 160, 760], [180, 850, 340, 850]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  }, { x, y, z, ph: 1024 });
}
function purse(S, x, y, z) {
  return texPlane(S, 'purse', 0.35, 0.35, (g, w, h) => {
    g.fillStyle = '#8A3A2A'; g.strokeStyle = '#140E10'; g.lineWidth = 16; g.beginPath(); g.ellipse(256, 300, 190, 170, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#C9A040'; g.beginPath(); g.ellipse(256, 130, 120, 50, 0, 0, 7); g.fill(); g.stroke();
  }, { x, y, z, ph: 512 });
}

export const SHOTS = [
  // ---------------- ACCROCHE
  { t: 0.0, build(S) { ENV.void(S, { top: '#1A0408', bottom: '#4A0A10', light: '#FFB0A0' }); C(S, 'akaza', { expr: 'fierce', res: 4, tint: '#FFE8E8' }); setBloom(0.7);
      return { from: [0.12, 1.49, 0.7], to: [0.12, 1.49, 0.5], look: [0.12, 1.48, 0], fov: 38 }; } },
  { t: 1.0, build(S) { ENV.dawn(S); C(S, 'rengoku', { x: -0.55, z: -0.4, expr: 'blood', pose: 'sword', seed: 2 }); C(S, 'akaza', { x: 0.5, z: 0.3, expr: 'fierce', pose: 'fist', seed: 3 });
      return { from: [0, 1.2, 5.6], to: [0, 1.3, 4.8], look: [0, 1.1, 0], fov: 40 }; } },
  { t: 2.05, build(S) { ENV.redShoji(S); C(S, 'akaza', { expr: 'fierce', pose: 'fists', res: 4 });
      return { from: [0, 1.0, 2.6], to: [0, 1.05, 2.2], look: [0, 1.35, 0], fov: 40 }; } },
  { t: 3.6, build(S) { ENV.void(S, { top: '#05060E', bottom: '#1C2440', snow: true, light: '#AFC0FF' }); C(S, 'akaza', { expr: 'sad' });
      return { from: [0, 4.0, 6.5], to: [0, 3.2, 5.6], look: [0, 0.9, 0], fov: 40 }; } },
  { t: 5.55, build(S) { ENV.void(S, { top: '#05060E', bottom: '#202A4A', snow: true, light: '#BFD0FF' }); C(S, 'akaza', { expr: 'pained', res: 4 });
      return cu(0, 0, 1.25); } },
  { t: 7.2, build(S) { ENV.void(S, { top: '#2A1A20', bottom: '#F0A880', petals: true, light: '#FFE0C0', floor: '#5A3A30' }); C(S, 'hakujiGi', { x: 0.45, z: 0.4, expr: 'determined', pose: 'wide' }); C(S, 'koyuki', { x: -0.6, z: -0.4, expr: 'smile', pose: 'pray' });
      return { from: [0, 1.3, 5.0], to: [0, 1.3, 4.4], look: [0, 1.1, 0], fov: 40 }; } },

  // ---------------- ENFANCE
  { t: 8.55, build(S) { ENV.street(S); C(S, 'hakuji', { z: 0, expr: 'sad' });
      return { from: [1.2, 7.5, 9], to: [0.6, 4.5, 6.5], look: [0, 0.8, -1], fov: 40 }; } },
  { t: 10.95, build(S) { ENV.room(S, { mood: 'night' }); ENV.candle(S, 1.6, 0, 0.2); lyingMesh(S, 'father', { x: -0.25, z: 0.2, size: 1.6, expr: 'pained', tilt: 0.55 }); C(S, 'hakuji', { x: 0.55, z: -0.9, expr: 'sad', pose: 'hold' });
      return { from: [0, 2.0, 4.2], to: [0, 1.85, 3.7], look: [0.1, 0.8, -0.4], fov: 40 }; } },
  { t: 13.4, build(S) { ENV.street(S, { night: false, warm: true }); sign(S, -0.95, 2.5, -1.7); C(S, 'merchant', { x: -0.55, z: -1.2, expr: 'neutral', pose: 'hips' }); C(S, 'hakuji', { x: 0.45, z: 0.3, expr: 'sad', pose: 'hold' });
      return { from: [0.3, 1.5, 4.8], to: [0.2, 1.5, 4.2], look: [-0.1, 1.3, -0.4], fov: 40 }; } },
  { t: 14.75, build(S) { ENV.street(S, { night: false, warm: true }); C(S, 'hakuji', { expr: 'determined', pose: 'reach', res: 4 }); purse(S, 0.55, 1.05, 0.15);
      return { from: [0.2, 1.4, 2.4], to: [0.25, 1.4, 2.0], look: [0.15, 1.25, 0], fov: 40 }; } },
  { t: 15.95, build(S) { ENV.street(S); const h = C(S, 'hakuji', { z: 0, expr: 'angry', pose: 'fist' }); const m = C(S, 'merchant', { z: -5, expr: 'angry', pose: 'punch', seed: 4 });
      onUpdate(lt => { h.position.z = lt * 2.2; h.position.y = Math.abs(Math.sin(lt * 9)) * 0.12; m.position.z = -5 + lt * 2.0; m.position.y = Math.abs(Math.sin(lt * 9 + 1)) * 0.12; });
      return { from: [0.6, 1.3, 4.5], to: [0.6, 1.3, 7.8], look: [0, 1.0, 0], lookTo: [0, 1.0, 3.3], fov: 42, linear: true }; } },
  { t: 17.5, build(S) { ENV.courtyard(S); C(S, 'guard', { x: -0.72, z: -0.1, expr: 'angry', pose: 'reach', flip: true }); C(S, 'guard', { x: 0.72, z: -0.1, expr: 'angry', pose: 'reach' }); C(S, 'hakuji', { z: 0.2, expr: 'angry', pose: 'up' });
      return { from: [0, 1.5, 5.2], to: [0, 1.5, 4.5], look: [0, 1.1, 0], fov: 40 }; } },
  { t: 18.75, build(S) { ENV.void(S, { top: '#0A0806', bottom: '#2A1C14', light: '#FFD8A8' }); const a = armMesh(S, 0, { y: 1, z: 0 });
      onUpdate(lt => { const n = lt < 0.3 ? 0 : lt < 0.75 ? 1 : lt < 1.25 ? 2 : 3; armSetN(a, n); if ([0.3, 0.75, 1.25].some(t => lt >= t && lt < t + 0.08)) overlay.shake = 0.01; else overlay.shake = 0; });
      return { from: [0, 1, 2.6], to: [0, 1, 2.2], look: [0, 1, 0], fov: 40 }; } },
  { t: 20.5, build(S) { ENV.void(S, { top: '#04060E', bottom: '#14204A', snow: true, light: '#9FB4FF' }); C(S, 'akaza', { expr: 'cold', pose: 'fists', res: 4 }); setBloom(0.8);
      return { from: [0, 1.55, 1.6], to: [0, 1.15, 2.4], look: [0, 1.45, 0], lookTo: [0, 1.15, 0], fov: 40 }; } },
  { t: 22.55, build(S) { ENV.room(S, { mood: 'night' }); ENV.candle(S, -1.3, 0, 0.4); C(S, 'father', { expr: 'shock', pose: 'down' });
      return { from: [0, 1.5, 3.6], to: [0, 1.45, 2.8], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 24.35, build(S) { ENV.room(S, { mood: 'dark' }); ENV.candle(S, -0.8, 0, 0.6); C(S, 'father', { expr: 'cry', res: 4 });
      return cu(0, 0, 1.4); } },
  { t: 27.25, build(S) { ENV.room(S, { mood: 'dark' }); letter(S, 0, 0.6); C(S, 'hakuji', { x: 0.25, z: -1.6, expr: 'shock' });
      const l = new THREE.PointLight('#FFB070', 3, 5, 1.5); l.position.set(-0.6, 0.6, 1.2); S.add(l);
      return { from: [0, 1.35, 3.0], to: [0, 1.25, 2.5], look: [0.1, 0.85, -0.6], fov: 42 }; } },
  { t: 28.4, build(S) { ENV.street(S, { rainy: true }); rain(S, { center: [0, 0, 0] }); C(S, 'hakuji', { expr: 'cry', tint: '#C8D4F0' });
      return { from: [0, 1.6, 7.0], to: [0, 1.5, 5.6], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 30.0, build(S) { ENV.street(S); C(S, 'hakuji', { x: 0.3, expr: 'angry', pose: 'punch' }); const t1 = C(S, 'thug', { x: 1.7, z: -0.6, expr: 'shock', pose: 'up', seed: 3 }); const t2 = C(S, 'thug', { x: -1.3, z: 0.3, expr: 'pained', face: 'none' }); lie(t2, 0.4);
      shakeAt(0.15, 0.4, 0.05); flashAt(0.15, 0.2);
      return { from: [0.2, 1.1, 5.0], to: [0.2, 1.2, 4.3], look: [0.2, 1.0, 0], fov: 42 }; } },
  { t: 31.55, build(S) { ENV.courtyard(S); C(S, 'keizo', { expr: 'neutral', pose: 'hips', res: 4 });
      return { from: [0, 1.2, 4.2], to: [0, 1.35, 2.6], look: [0, 1.3, 0], fov: 40 }; } },
  { t: 33.6, build(S) { ENV.courtyard(S); C(S, 'keizo', { x: -0.45, expr: 'determined', pose: 'punch' }); const h = C(S, 'hakuji', { x: 0.5, z: -0.2, expr: 'shock', pose: 'up' });
      onUpdate(lt => { if (lt > 0.8) { const k = clamp((lt - 0.8) / 0.25, 0, 1); h.rotation.set(-k * 1.4, 0, 0); h.position.z = -0.2 - k * 0.3; } });
      shakeAt(0.8, 0.4, 0.06); flashAt(0.8, 0.2);
      return { from: [0.3, 1.3, 5.0], to: [0.3, 1.3, 4.5], look: [0.3, 1.0, 0], fov: 40 }; } },
  { t: 35.2, build(S) { ENV.courtyard(S); C(S, 'keizo', { expr: 'smile', pose: 'reach', res: 4 });
      return { from: [-0.2, 0.5, 2.6], to: [-0.2, 0.55, 2.3], look: [0, 1.4, 0], fov: 42 }; } },
  { t: 36.3, build(S) { ENV.street(S, { night: false, warm: true }); const k = C(S, 'keizo', { x: -0.55, z: -3, expr: 'smile', seed: 2 }); const h = C(S, 'hakuji', { x: 0.55, z: -3, expr: 'sad', seed: 5 });
      onUpdate(lt => { k.position.z = -3 + lt * 0.9; h.position.z = -3 + lt * 0.9; k.position.y = Math.abs(Math.sin(lt * 6)) * 0.05; h.position.y = Math.abs(Math.sin(lt * 6 + 1.5)) * 0.05; });
      return { from: [0, 1.3, 4.5], to: [0, 1.3, 5.2], look: [0, 1.0, -2], fov: 40, linear: true }; } },

  // ---------------- KOYUKI
  { t: 37.55, build(S) { ENV.room(S, { mood: 'sunset' }); lyingMesh(S, 'koyuki', { expr: 'pained', tilt: 0.65, blanket: '#F2C6D4', pattern: '#D98AA8' });
      return { from: [0, 2.0, 3.2], to: [0, 1.6, 2.2], look: [0, 0.6, -0.2], fov: 40 }; } },
  { t: 39.9, build(S) { ENV.room(S, { mood: 'sunset' }); lyingMesh(S, 'koyuki', { x: -0.3, size: 1.7, expr: 'closed', tilt: 0.5, blanket: '#F2C6D4', pattern: '#D98AA8' }); C(S, 'hakujiGi', { x: 0.6, z: -0.8, expr: 'smile', pose: 'hold' });
      return { from: [0.1, 1.8, 4.0], to: [0.1, 1.7, 3.5], look: [0.1, 0.9, -0.3], fov: 40 }; } },
  { t: 41.55, build(S) { ENV.room(S, { mood: 'day' }); lyingMesh(S, 'koyuki', { x: -0.3, size: 1.7, expr: 'closed', tilt: 0.5, blanket: '#F2C6D4', pattern: '#D98AA8' }); C(S, 'hakujiGi', { x: 0.6, z: -0.8, expr: 'sad', pose: 'hold' }); ENV.candle(S, 0.9, 0, 0.5);
      onUpdate(lt => { overlay.tint = clamp((lt - 0.5) / 0.9, 0, 1) * 0.6; overlay.tintColor = '40,50,120'; });
      return { from: [-0.4, 1.7, 4.0], to: [0.3, 1.7, 3.8], look: [0.1, 0.9, -0.3], fov: 40 }; } },
  { t: 43.25, build(S) { ENV.room(S, { mood: 'day' }); particles(S, { n: 120, box: [6, 4, 4], color: '#FFC0D8', size: 0.1, vel: [0.1, -0.2, 0], wobble: 0.4, tex: 'petal', additive: false }); C(S, 'koyuki', { expr: 'smile', pose: 'pray' });
      return { from: [0, 1.4, 3.8], to: [0, 1.4, 3.0], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 45.4, build(S) { ENV.dojo(S); C(S, 'keizo', { expr: 'smile', res: 4 });
      return cu(0, 0, 1.4); } },
  { t: 47.0, build(S) { ENV.dojo(S); C(S, 'keizo', { x: -0.72, z: -0.5, expr: 'smile', pose: 'hips' }); C(S, 'hakujiGi', { x: 0.05, z: 0.3, expr: 'shock' }); C(S, 'koyuki', { x: 0.75, z: -0.3, expr: 'blush', pose: 'pray' });
      return { from: [-0.8, 1.6, 5.6], to: [0.4, 1.5, 5.0], look: [0, 1.1, -0.3], fov: 40 }; } },
  { t: 48.65, build(S) { ENV.dojo(S); C(S, 'koyuki', { expr: 'blush', pose: 'pray', res: 4 });
      return cu(0, 0, 1.35); } },
  { t: 49.6, build(S) { ENV.river(S); C(S, 'hakujiGi', { x: 0.4, z: 0, back: true }); C(S, 'koyuki', { x: -0.4, z: 0, back: true });
      fireworks(S, { bursts: [[0.0, -8, 18, -40, '#FF6A8A', 7], [0.5, 6, 22, -45, '#7FD8FF', 8], [1.0, -2, 26, -50, '#FFD86A', 9], [1.5, 10, 16, -38, '#B88AFF', 6]] });
      return { from: [0, 1.0, 4.2], to: [0, 1.4, 3.8], look: [0, 3.0, -10], lookTo: [0, 4.5, -10], fov: 50 }; } },
  { t: 51.4, build(S) { ENV.river(S); C(S, 'hakujiGi', { x: 0.45, z: -18, expr: 'determined' }); C(S, 'koyuki', { x: -0.45, z: -18, expr: 'peace', pose: 'pray' });
      fireworks(S, { bursts: [[0.0, -6, 9, -32, '#FF6A8A', 5], [0.6, 5, 11, -34, '#7FD8FF', 6], [1.1, 0, 13, -36, '#FFD86A', 6]] });
      return { from: [0, 1.2, -14.2], to: [0, 1.25, -14.8], look: [0, 1.5, -18], fov: 40 }; } },
  { t: 52.85, build(S) { ENV.river(S); C(S, 'hakujiGi', { z: -18, expr: 'determined', res: 4 });
      fireworks(S, { bursts: [[0.1, -4, 8, -30, '#FF6A8A', 5], [0.7, 4, 10, -32, '#FFD86A', 6]] });
      return { from: [0, 1.5, -16.6], to: [0, 1.5, -16.8], look: [0, 1.5, -18], fov: 40 }; } },

  // ---------------- DRAME
  { t: 54.1, build(S) { ENV.rivalGate(S); C(S, 'rival', { z: 0, expr: 'angry', pose: 'fists' }); C(S, 'rival2', { x: -1.3, z: -1.2, expr: 'angry', seed: 2 }); C(S, 'rival', { x: 1.3, z: -1.4, expr: 'fierce', seed: 3, pose: 'hips' });
      return { from: [0, 0.9, 4.8], to: [0, 1.0, 4.0], look: [0, 1.4, 0], fov: 42 }; } },
  { t: 56.4, build(S) { ENV.grave(S); C(S, 'hakujiGi', { x: -0.5, z: -0.5, expr: 'closed', pose: 'pray' });
      return { from: [0.6, 1.3, 4.6], to: [0.5, 1.3, 4.0], look: [-0.05, 0.9, -0.8], fov: 40 }; } },
  { t: 58.45, build(S) { ENV.well(S); C(S, 'rival', { x: -0.95, z: 0.4, expr: 'fierce', pose: 'reach', tint: '#7A80B0' });
      const drops = particles(S, { n: 60, box: [0.3, 1.0, 0.3], center: [-0.35, 0.6, 0.3], color: '#B040FF', size: 0.08, vel: [0, -1.2, 0], wobble: 0.02 });
      const g = glowSprite(S, '#A030FF', 2.2, 0, 0.7, 0, 0.0); onUpdate(lt => { g.material.opacity = clamp(lt / 1.0, 0, 0.9); });
      return { from: [-0.4, 1.9, 4.6], to: [-0.4, 1.7, 4.0], look: [-0.4, 0.9, 0], fov: 42 }; } },
  { t: 59.95, build(S) { ENV.room(S, { mood: 'dark' }); ENV.candle(S, 1.6, 0, 0.6); lyingMesh(S, 'keizo', { x: -0.55, size: 1.1, sheet: true, tilt: 0.3 }); lyingMesh(S, 'koyuki', { x: 0.55, size: 1.1, sheet: true, tilt: 0.3 });
      return { from: [0, 2.4, 4.4], to: [0, 2.1, 3.8], look: [0, 0.4, -0.5], fov: 40 }; } },
  { t: 61.6, build(S) { ENV.rivalGate(S); const h = C(S, 'hakujiGi', { z: 2.5, back: true }); onUpdate(lt => { h.position.z = 2.5 - lt * 0.9; h.position.y = Math.abs(Math.sin(lt * 5)) * 0.04; });
      return { from: [0.3, 1.0, 6.2], to: [0.3, 1.1, 5.4], look: [0, 1.6, -3], fov: 44, linear: true }; } },
  { t: 63.75, build(S) { ENV.redShoji(S, { color: '#FF3A2A' }); C(S, 'hakujiGi', { expr: 'cry', pose: 'fists', res: 4 }); shakeAt(0.0, 0.8, 0.012);
      return cu(0, 0, 1.3); } },
  { t: 64.6, build(S) { ENV.dojo(S, { mood: 'red' }); bigText(S, '67', { y: 3.5, z: -2.2, w: 3.2 }); C(S, 'hakujiGi', { expr: 'angry', pose: 'fists', tint: '#FFD0D0' });
      [[-1.6, 0.8, 0.3], [1.7, 0.5, -0.5], [-2.4, -1.2, 1.2], [2.6, -1.5, 2.0], [0.9, 1.6, 2.6]].forEach(([x, z, ry], i) => { const m = C(S, i % 2 ? 'rival' : 'rival2', { x, z, expr: 'closed', face: 'none', tint: '#B07070', shadow: false }); lie(m, ry); });
      flashAt(0.5, 0.4, '255,40,30', 0.7); shakeAt(0.5, 0.5, 0.04);
      return { from: [0, 2.0, 5.6], to: [0, 1.9, 4.8], look: [0, 1.7, -1], fov: 42 }; } },

  // ---------------- DÉMON
  { t: 66.5, build(S) { ENV.void(S, { top: '#05000A', bottom: '#30060E', embers: true, light: '#FF8080' }); C(S, 'hakujiGi', { x: 0.5, z: 0.5, expr: 'blank', tint: '#FFD0D0' }); const m = C(S, 'muzan', { x: -0.6, z: -1.2, expr: 'cold', opacity: 0.999 }); fadeIn(m, 0.2, 0.8);
      return { from: [0, 1.4, 5], to: [0, 1.4, 4.2], look: [0, 1.3, -0.4], fov: 40 }; } },
  { t: 67.95, build(S) { ENV.void(S, { top: '#05000A', bottom: '#40060E', embers: true, light: '#FF6060' }); C(S, 'muzan', { expr: 'cold', pose: 'reach', res: 4 }); flashAt(0.75, 0.5, '255,20,40', 0.8); setBloom(0.9);
      return { from: [0.1, 1.45, 1.6], to: [0.1, 1.45, 1.2], look: [0.1, 1.45, 0], fov: 40 }; } },
  { t: 69.4, build(S) { ENV.void(S, { top: '#0A0A14', bottom: '#3A3A50', light: '#FFFFFF' }); C(S, 'hakujiGi', { expr: 'blank', res: 4 });
      particles(S, { n: 200, box: [3, 3, 2], center: [0, 0.5, 0], color: '#FFFFFF', size: 0.05, vel: [0.1, 0.6, 0], wobble: 0.2 });
      return cu(0, 0, 1.5); } },
  { t: 70.95, build(S) { ENV.void(S, { top: '#02040C', bottom: '#162A5A', snow: true, light: '#A0C0FF' }); C(S, 'akaza', { expr: 'fierce', pose: 'fists', res: 4 }); flashAt(0, 0.5); setBloom(1.0, 0.7, 0.75);
      glowSprite(S, '#6FA8FF', 6, 0, 1.2, -1.5, 0.5);
      return { from: [0, 0.4, 3.6], to: [0, 0.5, 3.0], look: [0, 1.3, 0], fov: 44 }; } },
  { t: 72.35, build(S) { ENV.infinity(S); C(S, 'akaza', { x: 0.35, expr: 'cold', pose: 'hips' }); C(S, 'slayer', { x: -0.45, z: 0.8, h: 1.7, expr: 'shock', pose: 'up', seed: 3 });
      return { from: [0.6, 2.2, 4.8], to: [0.5, 2.0, 4.2], look: [0, 1.0, 0.2], fov: 40 }; } },
  { t: 73.85, build(S) { ENV.void(S, { top: '#02030A', bottom: '#1A1A3A', light: '#9AA8FF' }); C(S, 'akaza', { expr: 'pained', res: 4 });
      return cu(0, 0, 1.3); } },
  { t: 75.45, build(S) { ENV.void(S, { top: '#02030A', bottom: '#202A50', snow: true, light: '#B0C0FF' }); C(S, 'akaza', { z: 0.6, expr: 'sad', back: false }); const k = C(S, 'koyuki', { x: -0.6, z: -1.0, expr: 'peace', opacity: 0.999, shadow: false }); onUpdate(lt => { k.material.opacity = 0.45 * (1 - clamp((lt - 1.0) / 1.0, 0, 1)); });
      return { from: [0, 1.6, 6], to: [0, 1.5, 5.0], look: [0, 1.1, -0.2], fov: 40 }; } },
  { t: 77.55, build(S) { ENV.street(S); C(S, 'woman', { x: -0.55, z: 0.2, expr: 'shock', pose: 'up' }); const a = C(S, 'akaza', { x: 0.55, z: -0.3, expr: 'cold', seed: 4 });
      onUpdate(lt => { if (lt > 1.1) { setExpr(a, 'akaza', 'closed'); } });
      return { from: [0, 1.4, 5.0], to: [0, 1.4, 4.3], look: [0, 1.1, 0], fov: 40 }; } },
  { t: 79.8, build(S) { ENV.void(S, { top: '#02030A', bottom: '#0E1A3A', light: '#9AB8FF', floor: '#101828' }); C(S, 'akaza', { expr: 'fierce', pose: 'guard' }); snowflakePattern(S, { size: 6, t0: 0.6 }); setBloom(0.55, 0.5, 1.0);
      particles(S, { n: 160, box: [6, 3, 6], color: '#9BE8FF', size: 0.05, vel: [0, 0.3, 0], wobble: 0.3 });
      return { from: [0, 5.5, 5.5], to: [0, 4.6, 4.4], look: [0, 0.3, 0], fov: 44 }; } },
  { t: 82.15, build(S) { ENV.void(S, { top: '#100A14', bottom: '#4A2A40', snow: true, light: '#FFE0F0' }); C(S, 'koyuki', { expr: 'closed', res: 4 });
      for (const [x, y] of [[-0.156, 1.8], [-0.094, 1.848], [0.156, 1.8]]) { const g = glowSprite(S, '#9BE8FF', 0.18, x, y, 0.05, 0.0); onUpdate(lt => { g.material.opacity = 0.3 + 0.4 * Math.sin(lt * 3 + x * 9) ** 2; }); }
      return { from: [0, 1.6, 1.4], to: [-0.05, 1.72, 1.0], look: [0, 1.62, 0], lookTo: [-0.05, 1.66, 0], fov: 40 }; } },

  // ---------------- FIN
  { t: 84.35, build(S) { ENV.infinity(S); C(S, 'akaza', { x: 0, z: -2, expr: 'fierce', pose: 'guard' });
      return { from: [6, 7, 10], to: [3, 4, 7], look: [0, 1, -2], fov: 44 }; } },
  { t: 85.75, build(S) { ENV.infinity(S); C(S, 'tanjiro', { x: -0.7, z: 0.5, expr: 'determined', pose: 'sword' }); C(S, 'akaza', { x: 0.8, z: -0.4, expr: 'shock', pose: 'guard' });
      onUpdate(lt => { overlay.slash = clamp((lt - 0.55) / 0.2, 0, 1) * (lt < 1.2 ? 1 : 0); }); flashAt(0.7, 0.35); shakeAt(0.7, 0.5, 0.05);
      return { from: [-0.3, 1.3, 4.0], to: [-0.2, 1.3, 3.5], look: [0, 1.25, 0], fov: 42 }; } },
  { t: 87.25, build(S) { ENV.infinity(S); C(S, 'akaza', { expr: 'pained', pose: 'fists', tint: '#FFD0D0' }); C(S, 'tanjiro', { x: -1.2, z: 1.4, expr: 'shock', seed: 2 }); glowSprite(S, '#FF3040', 4, 0, 1.4, -0.6, 0.45);
      return { from: [0.4, 1.0, 4.4], to: [0.3, 1.1, 3.7], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 89.0, build(S) { ENV.infinity(S); C(S, 'akaza', { x: 0.4, expr: 'angry', pose: 'punch' }); C(S, 'tanjiro', { x: -1.2, z: 0.2, expr: 'shock', pose: 'guard', seed: 3 });
      ring(S, 1.6, 1.2, 0.1, 0.4, '#FF6A8A', 3); ring(S, 1.6, 1.2, 0.1, 1.1, '#FF6A8A', 3); shakeAt(0.4, 0.4, 0.04); shakeAt(1.1, 0.4, 0.04);
      return { from: [0, 1.2, 4.6], to: [0, 1.2, 4.0], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 90.9, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A0A18', snow: true, light: '#8090C0', hemi: 0.5 }); C(S, 'akaza', { z: 2, back: true, tint: '#9AA0C0' });
      const g = glowSprite(S, '#FFE8C8', 8, 0, 2, -12, 0); onUpdate(lt => { g.material.opacity = clamp(lt / 1.2, 0, 1); });
      return { from: [0, 1.4, 6.5], to: [0, 1.4, 5.6], look: [0, 1.6, -4], fov: 40 }; } },
  { t: 92.45, build(S) { ENV.void(S, { top: '#2A2030', bottom: '#F4E2D0', snow: true, light: '#FFF0E0', floor: '#E8D8C8' }); C(S, 'koyuki', { expr: 'peace', pose: 'reach', res: 4 }); setBloom(0.9, 0.7, 0.7);
      return { from: [0, 1.45, 2.4], to: [0, 1.45, 2.0], look: [0, 1.35, 0], fov: 40 }; } },
  { t: 93.35, build(S) { ENV.void(S, { top: '#04060E', bottom: '#2A3460', snow: true, light: '#C0D0FF' }); C(S, 'akaza', { expr: 'cry', res: 4 });
      return cu(0, 0, 1.35); } },
  { t: 94.85, build(S) { ENV.void(S, { top: '#02030A', bottom: '#1A2A5A', snow: true, light: '#B0C8FF' }); const a = C(S, 'akaza', { expr: 'cry', pose: 'guard' });
      onUpdate(lt => { if (lt > 1.45) setExpr(a, 'akaza', 'closed', 'chest'); }); ring(S, 0, 1.2, 0.1, 1.6, '#BFF4FF', 7); ring(S, 0, 1.2, 0.1, 1.8, '#FFFFFF', 5); flashAt(1.6, 0.6); shakeAt(1.6, 0.6, 0.06); setBloom(1.0, 0.7, 0.7);
      return { from: [0, 1.2, 4.0], to: [0, 1.25, 3.2], look: [0, 1.2, 0], fov: 42 }; } },
  { t: 97.9, build(S) { ENV.void(S, { top: '#1A1A28', bottom: '#E0E4F0', snow: true, light: '#FFFFFF', floor: '#D0D4E0' }); C(S, 'hakuji', { expr: 'cry' }); setBloom(0.8, 0.7, 0.75);
      return { from: [0, 2.6, 5.4], to: [0, 2.0, 4.2], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 100.0, build(S) { ENV.void(S, { top: '#3A2A30', bottom: '#FFE6CC', petals: true, snow: true, light: '#FFF0E0', floor: '#F0DCC8' }); C(S, 'hakuji', { x: 0.42, z: 0.2, expr: 'peace' }); C(S, 'koyuki', { x: -0.42, z: 0.1, expr: 'peace' });
      const k = C(S, 'keizo', { x: -1.8, z: -2.5, expr: 'smile', opacity: 0.999, shadow: false }); const f = C(S, 'father', { x: 1.8, z: -2.5, expr: 'smile', opacity: 0.999, shadow: false }); fadeIn(k, 0.6, 1.0, 0.55); fadeIn(f, 0.6, 1.0, 0.55); setBloom(0.9, 0.7, 0.7);
      return { from: [0, 1.4, 4.6], to: [0, 1.35, 3.8], look: [0, 1.15, -0.5], fov: 42 }; } },
  { t: 102.2, build(S) { ENV.infinity(S); C(S, 'akaza', { x: 0.4, z: 0.5, expr: 'fierce', pose: 'hips' }); C(S, 'muzan', { x: -1.2, z: -2.5, expr: 'cold', h: 2.3, seed: 2 });
      onUpdate(lt => { overlay.fade = clamp((lt - 2.6) / 0.5, 0, 1); });
      return { from: [0, 1.2, 5.4], to: [0, 1.3, 4.2], look: [0, 1.2, -0.5], fov: 42 }; } },
];
export const END = 105.4;
