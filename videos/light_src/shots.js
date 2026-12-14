import { THREE, charMesh, texPlane, particles, rain, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, plane, setExpr, canvasTex, T } from './engine.js';
import { ENV } from './envs_dn.js';

const C = (S, name, o) => charMesh(S, name, o);
const cu = (x = 0, z = 0, d = 1.2, y = 1.48) => ({ from: [x, y + 0.02, z + d], to: [x, y + 0.02, z + d * 0.88], look: [x, y, z], fov: 38 });
const med = (x = 0, z = 0, d = 2.6, y = 1.35) => ({ from: [x, y + 0.05, z + d], to: [x, y + 0.03, z + d * 0.9], look: [x, y - 0.05, z], fov: 38 });
const pcam = (y = 1.3, w = 1.0, d = 1.9) => { const top = y + w * 2 / 3 - 0.32; return { from: [0.05, top + 0.05, d], to: [0.05, top, d * 0.9], look: [0.05, top - 0.02, 0], fov: 40 }; };
const full = (x = 0, z = 0, d = 5.0, y = 1.3) => ({ from: [x, y, z + d], to: [x, y, z + d * 0.9], look: [x, 1.0, z], fov: 40 });

function flashAt(t0, dur = 0.35, color = '255,255,255', peak = 1) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } }); }
function shakeAt(t0, dur = 0.5, amp = 0.05) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) overlay.shake = amp * (1 - k); else if (k > 1 && k < 1.2) overlay.shake = 0; }); }
function fadeIn(m, t0 = 0, dur = 0.6, to = 1) { m.material.transparent = true; onUpdate(lt => { m.material.opacity = to * ease(clamp((lt - t0) / dur, 0, 1)); }); }
function showAt(m, t0, t1 = 1e9) { onUpdate(lt => { m.visible = lt >= t0 && lt < t1; }); return m; }
function fall(m, t0, dur = 0.4, back = 1) { onUpdate(lt => { const k = ease(clamp((lt - t0) / dur, 0, 1)); m.rotation.x = -back * k * 1.45; }); return m; }
function ring(S, x, y, z, t0, color = '#FF3040', maxR = 6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); S.add(m);
  onUpdate(lt => { const k = clamp((lt - t0) / 0.7, 0, 1); m.scale.setScalar(0.01 + maxR * ease(k)); m.material.opacity = k > 0 ? 1 - k : 0; });
  return m;
}
function bigText(S, txt, o = {}) {
  return texPlane(S, 'txt' + txt + (o.color || ''), o.w || 4, (o.w || 4) * 0.5, (g, w, h) => {
    g.font = `900 ${o.fs || 300}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.fillStyle = o.color || '#FF3A2A'; g.fillText(txt, w / 2, h / 2 + 10);
    g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = '#2A0000'; g.strokeText(txt, w / 2, h / 2 + 10);
  }, { x: o.x || 0, y: o.y || 3, z: o.z || -3, pw: 1024, ph: 512, fog: false });
}
// ---------------- accessoires
function coverTex() {
  return canvasTex('dncover', 512, 720, (g, w, h) => {
    g.fillStyle = '#0C0B0E'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#26232C'; g.lineWidth = 10; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#F2F0EA'; g.textAlign = 'center'; g.font = 'bold italic 92px "Times New Roman", serif';
    g.fillText('DEATH', w / 2, 300); g.fillText('NOTE', w / 2, 410);
    g.strokeStyle = '#F2F0EA'; g.lineWidth = 3; g.beginPath(); g.moveTo(120, 330); g.lineTo(392, 330); g.stroke();
  });
}
function book(S, o = {}) {
  const { x = 0, y = 1, z = 0, s = 1, rx = 0, ry = 0, rz = 0, glow = false } = o;
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.set(rx, ry, rz); S.add(grp);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.36 * s, 0.5 * s, 0.04 * s), new THREE.MeshLambertMaterial({ color: '#0C0B0E' })); b.castShadow = true; grp.add(b);
  const cov = new THREE.Mesh(new THREE.PlaneGeometry(0.35 * s, 0.49 * s), new THREE.MeshBasicMaterial({ map: coverTex(), color: '#D8D8D8' })); cov.position.z = 0.021 * s; grp.add(cov);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.34 * s, 0.48 * s, 0.03 * s), new THREE.MeshLambertMaterial({ color: '#EDE8DA' })); pages.position.x = 0.012 * s; grp.add(pages);
  if (glow) glowSprite(S, '#B04060', 1.4 * s, x, y, z - 0.05, 0.5);
  return grp;
}
function pageTex(key, names, o = {}) {
  return canvasTex('page' + key, 768, 1024, (g, w, h) => {
    g.fillStyle = '#F1ECDD'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(80,90,140,0.35)'; g.lineWidth = 2; for (let y = 120; y < h; y += 64) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,60,60,0.4)'; g.beginPath(); g.moveTo(110, 0); g.lineTo(110, h); g.stroke();
    g.fillStyle = o.color || '#15121A'; g.font = `italic 700 ${o.fs || 50}px "Times New Roman", serif`; g.textBaseline = 'alphabetic';
    names.forEach((n, i) => g.fillText(n, 130, 110 + i * 64));
  });
}
function page(S, key, names, o = {}) {
  const { x = 0, y = 1.2, z = 0, w = 1.2, rx = 0, reveal = null, color } = o;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 4 / 3), new THREE.MeshBasicMaterial({ map: pageTex(key, names, o), color: '#FFFFFF' }));
  m.position.set(x, y, z); m.rotation.x = rx; S.add(m);
  if (reveal) {
    // cache qui glisse : l'écriture apparaît ligne par ligne
    const [t0, t1, lines] = reveal; const lh = (w * 4 / 3) * 64 / 1024; const top = y + (w * 4 / 3) / 2 - (w * 4 / 3) * 70 / 1024;
    for (let i = 0; i < lines; i++) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, lh * 0.95), new THREE.MeshBasicMaterial({ color: '#F1ECDD' }));
      const cy = top - i * lh - lh * 0.45; c.position.set(x + w * 0.07, cy, z + 0.002); c.rotation.x = rx; S.add(c);
      const a = t0 + (t1 - t0) * i / lines, b = t0 + (t1 - t0) * (i + 1) / lines;
      onUpdate(lt => { const k = clamp((lt - a) / (b - a), 0, 1); c.scale.x = Math.max(0.0001, 1 - k); c.position.x = x + w * 0.07 + (w * 0.86) * k / 2; });
    }
  }
  return m;
}
function pen(S, x, y, z, t0, t1) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.004, 0.35, 8), M.lam('#222026')); p.rotation.z = -0.6; S.add(p);
  onUpdate(lt => { const k = clamp((lt - t0) / (t1 - t0), 0, 1); p.position.set(x + Math.sin(lt * 18) * 0.12 + k * 0.1, y - k * 0.25 + Math.abs(Math.sin(lt * 9)) * 0.01, z + 0.14); });
  return p;
}
function apple(S, x, y, z, s = 1) {
  const a = new THREE.Mesh(new THREE.SphereGeometry(0.09 * s, 16, 12), new THREE.MeshLambertMaterial({ color: '#D0182A' })); a.scale.y = 0.92; a.position.set(x, y, z); S.add(a);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006 * s, 0.006 * s, 0.05 * s, 5), M.lam('#4A2A14')); st.position.set(x, y + 0.1 * s, z); S.add(st);
  glowSprite(S, '#FF4050', 0.25 * s, x, y, z, 0.25); return a;
}
function screen(S, key, draw, o = {}) {
  const { x = 0, y = 1.5, z = -1, w = 2, h = 1.2, ry = 0, frame = true, glow = 1 } = o;
  if (frame) box(S, w + 0.12, h + 0.12, 0.08, M.lam('#16161A'), x, y, z - 0.05, ry, false);
  const m = texPlane(S, key, w, h, draw, { x, y, z, ry, pw: 768, ph: Math.round(768 * h / w), fog: false });
  m.material.color = new THREE.Color('#FFFFFF').multiplyScalar(glow);
  return m;
}
const Lscreen = (g, w, h) => { g.fillStyle = '#F4F4F2'; g.fillRect(0, 0, w, h); g.fillStyle = '#0A0A0C'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${Math.round(h * 0.7)}px "Times New Roman", serif`; g.fillText('L', w / 2, h / 2 + h * 0.04); };
const newsScreen = (txt, bg = '#7A0A12') => (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1A2448'); gr.addColorStop(1, '#0A0E20'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = bg; g.fillRect(0, h * 0.72, w, h * 0.18); g.fillStyle = '#FFFFFF'; g.font = `900 ${Math.round(h * 0.12)}px Mont`; g.textBaseline = 'middle'; g.fillText(txt, 30, h * 0.81);
  g.fillStyle = '#FFD21E'; g.fillRect(0, h * 0.72, 18, h * 0.18);
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
};
function japanMap(g, w, h) {
  g.fillStyle = '#08101E'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,160,255,0.15)'; g.lineWidth = 2; for (let x = 0; x < w; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const S = w / 512; g.save(); g.scale(S, S * h / w * (512 / 512));
  g.fillStyle = '#3A5A8A'; g.strokeStyle = '#9AC8FF'; g.lineWidth = 3;
  const isl = [
    [[380, 60], [440, 50], [470, 90], [440, 130], [400, 125], [370, 95]],
    [[360, 150], [380, 140], [395, 200], [380, 250], [360, 290], [320, 320], [280, 330], [230, 345], [180, 360], [140, 370], [120, 360], [150, 340], [210, 320], [260, 300], [310, 270], [340, 230], [350, 190]],
    [[160, 380], [210, 375], [220, 395], [170, 400]],
    [[90, 370], [125, 380], [120, 430], [85, 440], [75, 400]],
  ];
  for (const p of isl) { g.beginPath(); g.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}

export const SHOTS = [
  // ================= ACCROCHE
  { t: 0.0, build(S) { ENV.classroom(S); C(S, 'light', { expr: 'neutral', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 1.15, build(S) { ENV.classroom(S); C(S, 'light', { z: 0.6, expr: 'smile', pose: 'hips' }); C(S, 'student', { x: -1.3, z: -1.0, expr: 'shock', seed: 2 }); C(S, 'student', { x: 1.2, z: -1.6, expr: 'smile', seed: 3 });
      bigText(S, '1er', { y: 3.1, z: -3.6, w: 2.4, color: '#FFD21E', glow: '#FFB000' }); return full(0, 0.3, 4.6); } },
  { t: 2.68, build(S) { ENV.hq(S); C(S, 'soichiro', { x: -0.5, z: -0.4, expr: 'determined', seed: 2 }); C(S, 'light', { x: 0.55, z: 0.2, expr: 'smile' });
      return { from: [0, 1.4, 4.2], to: [0, 1.35, 3.6], look: [0, 1.15, -0.2], fov: 40 }; } },
  { t: 4.51, build(S) { ENV.void(S, { top: '#05040A', bottom: '#2A0A10', light: '#FFB0A0' }); C(S, 'light', { expr: 'cold', res: 4 }); onUpdate(lt => { overlay.tint = clamp(lt / 1.0, 0, 1) * 0.5; overlay.tintColor = '140,20,30'; });
      return cu(0, 0, 1.5); } },
  { t: 5.63, build(S) { ENV.redShoji(S, { color: '#E0202C' }); C(S, 'kira', { expr: 'evil', res: 4 }); flashAt(0, 0.3, '255,40,40'); setBloom(0.8);
      return { from: [0, 1.5, 1.0], to: [0, 1.5, 0.8], look: [0, 1.48, 0], fov: 38 }; } },
  { t: 6.75, build(S) { ENV.void(S, { top: '#100004', bottom: '#4A0A10', light: '#FF8080', embers: true }); const k = C(S, 'kira', { expr: 'smirk', pose: 'up' }); bigText(S, 'KIRA', { y: 3.4, z: -3, w: 4.4 });
      for (let i = 0; i < 6; i++) { const m = C(S, i % 2 ? 'crook' : 'agent', { x: -2.6 + i * 1.04 + (i > 2 ? 0.6 : -0.4), z: -2.2, expr: 'pained', pose: 'chest', tint: '#401018', seed: i }); fall(m, 0.15 + i * 0.12, 0.35); }
      return { from: [0, 0.6, 5.0], to: [0, 0.8, 4.3], look: [0, 1.5, -0.5], fov: 44 }; } },

  // ================= L'ENNUI / RYUK
  { t: 8.09, build(S) { ENV.classroom(S, { mood: 'sunset' }); C(S, 'light', { x: -2.6, z: 0.5, expr: 'neutral' });
      return { from: [0.4, 1.5, 3.4], to: [0.0, 1.5, 3.0], look: [-2.4, 1.3, 0.2], fov: 40 }; } },
  { t: 9.52, build(S) { ENV.city(S, { night: true }); C(S, 'crook', { x: 0.3, z: 0, expr: 'angry', pose: 'punch' }); C(S, 'student', { x: -0.7, z: -0.6, expr: 'shock', pose: 'cover', seed: 3 });
      onUpdate(lt => { overlay.tint = 0.35; overlay.tintColor = '60,60,120'; });
      return { from: [0.2, 1.2, 4.6], to: [0.2, 1.3, 4.0], look: [0, 1.1, 0], fov: 40 }; } },
  { t: 11.06, build(S) { ENV.classroom(S, { mood: 'sunset' }); C(S, 'light', { expr: 'cold', res: 4 }); return cu(0, 0, 1.3); } },
  { t: 12.18, build(S) { ENV.shinigami(S); C(S, 'ryuk', { x: 0.2, z: -1, h: 2.5, expr: 'neutral' });
      return { from: [0, 6, 7.5], to: [0, 2.2, 3.6], look: [0, 1.4, -1], fov: 42 }; } },
  { t: 13.77, build(S) { ENV.shinigami(S); C(S, 'ryuk', { h: 2.5, expr: 'neutral', res: 4 }); setBloom(0.7);
      return cu(0, 0, 1.6, 1.86); } },
  { t: 14.4, build(S) { ENV.shinigami(S); C(S, 'ryuk', { x: 0.2, h: 2.5, expr: 'neutral', pose: 'reach' }); const a = apple(S, 0.95, 1.4, 0.15, 1.4);
      onUpdate(lt => { a.position.y = 1.4 + Math.abs(Math.sin(lt * 3)) * 0.35; });
      return med(0.3, 0, 3.4, 1.55); } },
  { t: 15.49, build(S) { ENV.void(S, { top: '#2A2A48', bottom: '#8AA0D0', light: '#E0E8FF', floor: '#3A4060' }); const b = book(S, { y: 6, s: 1.4 });
      particles(S, { n: 200, box: [8, 10, 6], center: [0, 0, -2], color: '#FFFFFF', size: 0.04, vel: [0, 2.0, 0], wobble: 0.05, opacity: 0.6 });
      onUpdate(lt => { b.position.y = 3.2 - lt * 1.6; b.rotation.set(lt * 2.2, lt * 3.1, lt * 1.3); });
      return { from: [0, 1.6, 3.2], to: [0, 0.9, 3.2], look: [0, 1.6, 0], lookTo: [0, 0.6, 0], fov: 44 }; } },
  { t: 17.11, build(S) { ENV.void(S, { top: '#1A2A3A', bottom: '#6A8A6A', light: '#FFF0D8', floor: '#3E5A36' }); book(S, { y: 0.03, rx: -Math.PI / 2, rz: 0.3, s: 1.8, glow: true }); setBloom(0.9);
      return { from: [0, 1.6, 1.0], to: [0, 1.1, 0.7], look: [0, 0, 0], fov: 40 }; } },

  // ================= LES RÈGLES
  { t: 18.29, build(S) { ENV.bedroom(S); page(S, 'r1', ['Kurou Otoharada'], { x: 0, y: 1.3, z: 0, w: 1.0, reveal: [0.1, 0.9, 1] }); pen(S, -0.25, 1.75, 0, 0.1, 0.9);
      return pcam(1.3, 1.0); } },
  { t: 19.26, build(S) { ENV.void(S, { top: '#05040A', bottom: '#1A1020', light: '#C0A0FF' }); const c = C(S, 'crook', { expr: 'angry', res: 4, opacity: 0.999, shadow: false }); fadeIn(c, 0, 0.5, 0.85); setBloom(0.8);
      return cu(0, 0, 1.4); } },
  { t: 20.48, build(S) { ENV.void(S, { top: '#05040A', bottom: '#200810', light: '#FF9090' }); bigText(S, '40 s', { y: 2.1, z: -1.5, w: 1.9 });
      const hand = box(S, 0.03, 0.42, 0.02, M.emis('#FFFFFF', 1.5), 0, 1.1, -1.4, 0, false); hand.geometry.translate(0, 0.21, 0); hand.position.y = 1.1; ring(S, 0, 1.1, -1.42, 0.0, '#FF3040', 0.5);
      const dial = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.5, 64), M.emis('#FF4050', 1.4)); dial.position.set(0, 1.1, -1.42); S.add(dial);
      onUpdate(lt => { hand.rotation.z = -lt * 4; });
      return { from: [0, 1.6, 2.6], to: [0, 1.6, 2.3], look: [0, 1.55, -1.5], fov: 44 }; } },
  { t: 21.82, build(S) { ENV.city(S, { night: true }); const c = C(S, 'crook', { expr: 'pained', pose: 'chest' }); fall(c, 0.9, 0.35); flashAt(0.9, 0.3, '255,40,40'); shakeAt(0.9, 0.4, 0.03);
      onUpdate(lt => { overlay.tint = 0.3; overlay.tintColor = '120,20,30'; });
      return { from: [0, 1.4, 3.2], to: [0, 1.0, 3.0], look: [0, 1.3, 0], lookTo: [0, 0.6, 0], fov: 40 }; } },

  // ================= PREMIER ESSAI
  { t: 23.73, build(S) { ENV.void(S, { top: '#2A4A6A', bottom: '#B0C8D8', light: '#FFF4E0', floor: '#4E6A44' }); C(S, 'light', { expr: 'shock', pose: 'hold' }); book(S, { x: 0, y: 1.17, z: 0.12, s: 0.9, rx: -0.3 });
      return med(0, 0, 2.6); } },
  { t: 24.89, build(S) { ENV.bedroom(S); C(S, 'light', { x: -1.4, z: -1.8, expr: 'determined', pose: 'hold' }); book(S, { x: -1.4, y: 0.8, z: -2.3, rx: -Math.PI / 2, s: 0.9 });
      return { from: [-0.6, 1.6, 0.6], to: [-0.9, 1.5, 0.1], look: [-1.4, 1.1, -2.2], fov: 40 }; } },
  { t: 25.75, build(S) { ENV.bedroom(S); const tv = screen(S, 'newsHostage', newsScreen('OTAGES'), { x: 0, y: 1.5, z: -0.5, w: 1.0, h: 0.62 });
      const c = C(S, 'crook', { x: -0.12, y: 1.27, z: -0.46, h: 0.42, expr: 'angry', pose: 'reach', shadow: false, face: 0 });
      onUpdate(lt => { overlay.tint = 0.25; overlay.tintColor = '40,60,140'; });
      return { from: [0, 1.5, 2.9], to: [0, 1.5, 2.6], look: [0, 1.5, -0.5], fov: 40 }; } },
  { t: 27.77, build(S) { ENV.city(S, { night: true }); const c = C(S, 'crook', { expr: 'pained', pose: 'chest' }); fall(c, 0.05, 0.3); flashAt(0.05, 0.3, '255,40,40'); shakeAt(0.05, 0.35, 0.04);
      for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(i ? '#3060FF' : '#FF2030', 0, 8, 1.4); l.position.set(i ? 2 : -2, 2, 1); S.add(l); onUpdate(lt => { l.intensity = (Math.sin(lt * 14 + i * 3.14) > 0 ? 18 : 0); }); }
      return { from: [0, 1.0, 3.4], to: [0, 0.9, 3.1], look: [0, 0.9, 0], fov: 40 }; } },
  { t: 28.74, build(S) { ENV.bedroom(S); C(S, 'kira', { expr: 'smirk', res: 4 }); onUpdate(lt => { overlay.tint = 0.3; overlay.tintColor = '150,30,30'; }); return cu(0, 0, 1.25); } },
  { t: 29.72, build(S) { ENV.city(S, { night: true }); C(S, 'kira', { z: 2, expr: 'smirk', pose: 'wide', h: 2.2 });
      return { from: [0, 0.4, 5.6], to: [0, 0.5, 4.8], look: [0, 2.2, 1], lookTo: [0, 2.0, 0], fov: 46 }; } },
  { t: 31.69, build(S) { ENV.void(S, { top: '#1A0004', bottom: '#8A1A20', light: '#FFB0A0', embers: true }); C(S, 'kira', { expr: 'laugh', pose: 'up' }); ring(S, 0, 1.5, -0.2, 0.2, '#FF4050', 7); ring(S, 0, 1.5, -0.2, 0.45, '#FFFFFF', 5); flashAt(0.2, 0.4, '255,80,80'); setBloom(1.0, 0.7, 0.7);
      glowSprite(S, '#FF3040', 6, 0, 1.6, -1, 0.5);
      return { from: [0, 0.8, 4.6], to: [0, 1.0, 3.8], look: [0, 1.5, 0], fov: 42 }; } },

  // ================= KIRA vs L
  { t: 33.11, build(S) { ENV.void(S, { top: '#05040A', bottom: '#1A1A24', light: '#9AA0C0' });
      for (let i = 0; i < 5; i++) { const m = C(S, 'crook', { x: -2.4 + i * 1.2, z: -i * 0.4, expr: 'pained', pose: 'chest', seed: i + 2 }); fall(m, 0.3 + i * 0.3, 0.3); flashAt(0.3 + i * 0.3, 0.15, '255,40,40', 0.5); }
      return { from: [0, 1.3, 5.2], to: [0, 1.2, 4.6], look: [0, 0.9, -1], fov: 44 }; } },
  { t: 35.0, build(S) { ENV.city(S, { night: true, screens: 'KIRA' });
      for (let i = 0; i < 9; i++) C(S, 'student', { x: -2.4 + (i % 5) * 1.2 + (i > 4 ? 0.6 : 0), z: (i > 4 ? -1.2 : 0.2), back: true, tint: '#6A6A90', seed: i });
      return { from: [0, 1.6, 5.0], to: [0, 3.0, 4.6], look: [-1, 2, -6], lookTo: [-2, 6, -8], fov: 48 }; } },
  { t: 36.56, build(S) { ENV.hq(S); C(S, 'L', { z: -0.6, pose: 'crouch', back: true, tint: '#3A4A6A' }); screen(S, 'Lscr', Lscreen, { x: 0, y: 2.6, z: -3.1, w: 1.6, h: 1.0, glow: 1.2 });
      return { from: [0.6, 1.4, 3.6], to: [0.4, 1.4, 3.0], look: [0, 1.3, -1.5], fov: 40 }; } },
  { t: 38.09, build(S) { ENV.void(S, { top: '#000', bottom: '#111', light: '#FFFFFF' }); screen(S, 'Lscr', Lscreen, { x: 0, y: 1.5, z: 0, w: 1.8, h: 1.8, frame: false, glow: 1.3 }); flashAt(0, 0.25); setBloom(0.5);
      return { from: [0, 1.5, 2.6], to: [0, 1.5, 2.3], look: [0, 1.5, 0], fov: 40 }; } },
  { t: 38.76, build(S) { ENV.void(S, { top: '#000004', bottom: '#0A0A14', light: '#6070A0' }); C(S, 'L', { pose: 'crouch', tint: '#121218' }); glowSprite(S, '#4060FF', 3, 0, 1.2, -1.5, 0.25);
      return { from: [0, 1.1, 3.0], to: [0, 1.1, 2.4], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 40.62, build(S) { ENV.studio(S); C(S, 'lind', { z: -1.0, expr: 'determined', pose: 'fist' }); screen(S, 'Lscr', Lscreen, { x: 1.9, y: 2.6, z: -2.9, w: 1.2, h: 0.8 });
      return { from: [0, 1.5, 3.4], to: [0, 1.5, 2.8], look: [0, 1.4, -1], fov: 40 }; } },
  { t: 42.8, build(S) { ENV.bedroom(S); page(S, 'r2', ['Lind L. Tailor'], { x: 0, y: 1.3, z: 0, w: 1.0, reveal: [0.1, 0.8, 1] }); pen(S, -0.25, 1.75, 0, 0.1, 0.8);
      onUpdate(lt => { overlay.tint = 0.25; overlay.tintColor = '150,30,30'; });
      return pcam(1.3, 1.0); } },
  { t: 43.55, build(S) { ENV.studio(S); const m = C(S, 'lind', { z: -1.0, expr: 'pained', pose: 'chest' }); fall(m, 0.45, 0.3); flashAt(0.45, 0.25, '255,40,40'); shakeAt(0.45, 0.3, 0.03);
      return { from: [0, 1.4, 3.0], to: [0, 1.2, 2.8], look: [0, 1.3, -1], fov: 40 }; } },
  { t: 44.43, build(S) { ENV.bedroom(S); C(S, 'light', { expr: 'shock', res: 4 }); flashAt(0, 0.2); return cu(0, 0, 1.15); } },
  { t: 45.65, build(S) { ENV.void(S, { top: '#050508', bottom: '#202430', light: '#A0A8C0' }); C(S, 'lind', { expr: 'sad' });
      for (let i = -4; i <= 4; i++) box(S, 0.06, 4, 0.06, M.lam('#2A2C34'), i * 0.32, 2, 0.9, 0, false);
      return { from: [0, 1.4, 3.2], to: [0, 1.4, 2.8], look: [0, 1.3, 0], fov: 40 }; } },
  { t: 46.88, build(S) { ENV.void(S, { top: '#000004', bottom: '#14182A', light: '#C0C8FF' }); C(S, 'L', { expr: 'smirk', res: 4, pose: 'crouch' }); setBloom(0.6);
      return cu(0, 0, 1.2, 1.07); } },
  { t: 47.91, build(S) { ENV.void(S, { top: '#000', bottom: '#0A1020', light: '#A0C0FF' }); screen(S, 'japan', japanMap, { x: 0, y: 1.5, z: 0, w: 2.2, h: 2.2, frame: false, glow: 1.2 });
      const dot = glowSprite(S, '#FF2030', 0.6, 0.32 * 2.2 * 0.5 + 0.03, 1.5 + 0.0, 0.05, 0.9); onUpdate(lt => { const k = 0.6 + Math.sin(lt * 8) * 0.2; dot.scale.set(k, k, 1); });
      ring(S, 0.38, 1.5, 0.04, 0.6, '#FF3040', 1.2); ring(S, 0.38, 1.5, 0.04, 1.2, '#FF3040', 1.2);
      return { from: [0, 1.5, 3.6], to: [0.2, 1.5, 2.6], look: [0, 1.5, 0], lookTo: [0.3, 1.5, 0], fov: 40 }; } },
  { t: 50.15, build(S) { ENV.city(S, { night: true }); C(S, 'light', { z: 1, expr: 'shock', res: 4 }); ring(S, 0, 1.48, 0.9, 0.0, '#FF3040', 2);
      return cu(0, 1, 1.4); } },

  // ================= L'ENQUÊTE SE RESSERRE
  { t: 51.06, build(S) { ENV.bedroom(S); page(S, 'r3', ['Raye Penber', 'Naomi Misora', 'Hirokazu Ukita', 'Kiichi Ooi', 'Takuo Shibuimaru'], { x: 0, y: 1.3, z: 0, w: 1.0, reveal: [0.0, 1.4, 5], color: '#2A0A10' }); pen(S, -0.25, 1.75, 0, 0, 1.4);
      onUpdate(lt => { overlay.tint = 0.35; overlay.tintColor = '150,30,30'; });
      return { from: [0.05, 1.45, 2.3], to: [0.05, 1.4, 2.0], look: [0.05, 1.42, 0], fov: 40 }; } },
  { t: 52.82, build(S) { ENV.city(S, { night: true, rainy: true });
      for (let i = 0; i < 12; i++) { const m = C(S, 'agent', { x: -3.3 + i * 0.6, z: -0.3 - (i % 2) * 0.6, expr: 'pained', pose: i % 3 ? 'down' : 'chest', seed: i, h: 1.8 }); fall(m, 0.35 + i * 0.085, 0.25); }
      bigText(S, '12', { y: 3.3, z: -3, w: 2.6 });
      return { from: [0, 1.4, 4.8], to: [0, 1.3, 4.3], look: [0, 1.0, -0.5], fov: 46 }; } },
  { t: 54.54, build(S) { ENV.hall(S); C(S, 'light', { x: -0.45, z: 0.0, expr: 'neutral' }); C(S, 'L', { x: 0.5, z: 0.0, pose: 'crouch', expr: 'stare' });
      for (let i = 0; i < 6; i++) C(S, 'student', { x: -2.8 + i * 1.1, y: 0.7, z: -2.4, expr: 'neutral', seed: i, tint: '#C8B8A8' });
      return { from: [0, 1.6, 5.0], to: [0, 1.5, 4.2], look: [0, 1.0, -0.5], fov: 42 }; } },
  { t: 56.23, build(S) { ENV.hall(S); C(S, 'light', { x: -0.4, expr: 'neutral' }); C(S, 'L', { x: 0.45, pose: 'crouch', expr: 'stare' });
      return { from: [0, 1.3, 2.8], to: [0, 1.3, 2.4], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 57.52, build(S) { ENV.hall(S); C(S, 'L', { pose: 'crouch', expr: 'stare', res: 4 }); return cu(0, 0, 1.1, 1.07); } },
  { t: 58.62, build(S) { ENV.redShoji(S, { color: '#3050C0' }); C(S, 'light', { expr: 'shock', res: 4 }); flashAt(0.05, 0.3); shakeAt(0.05, 0.4, 0.02);
      return { from: [0, 1.49, 1.0], to: [0, 1.49, 0.75], look: [0, 1.48, 0], fov: 38 }; } },
  { t: 59.67, build(S) { ENV.void(S, { top: '#05040A', bottom: '#14101C', light: '#C0B0D0' });
      C(S, 'light', { x: -0.42, expr: 'cold', tint: '#FFB0A8' }); C(S, 'L', { x: 0.42, pose: 'crouch', expr: 'stare', tint: '#A8C0FF' });
      const r = new THREE.PointLight('#FF3040', 14, 6, 1.4); r.position.set(-2, 1.6, 1.2); S.add(r); const b = new THREE.PointLight('#3060FF', 14, 6, 1.4); b.position.set(2, 1.6, 1.2); S.add(b);
      return { from: [0, 1.3, 3.6], to: [0, 1.3, 3.1], look: [0, 1.1, 0], fov: 40 }; } },
  { t: 61.1, build(S) { ENV.void(S, { top: '#05040A', bottom: '#14101C', light: '#C0B0D0' });
      C(S, 'light', { x: -0.42, expr: 'determined', tint: '#FFB0A8', res: 4 }); C(S, 'L', { x: 0.42, pose: 'crouch', expr: 'stare', tint: '#A8C0FF', res: 4 });
      const r = new THREE.PointLight('#FF3040', 14, 6, 1.4); r.position.set(-2, 1.6, 1.2); S.add(r); const b = new THREE.PointLight('#3060FF', 14, 6, 1.4); b.position.set(2, 1.6, 1.2); S.add(b);
      return { from: [-0.42, 1.4, 1.7], to: [0.42, 1.15, 1.7], look: [-0.42, 1.4, 0], lookTo: [0.42, 1.1, 0], fov: 40 }; } },

  // ================= LE PARI
  { t: 62.36, build(S) { ENV.redShoji(S, { color: '#C01822' }); C(S, 'kira', { expr: 'evil', res: 4 }); return cu(0, 0, 1.3); } },
  { t: 63.99, build(S) { ENV.void(S, { top: '#0A0E1A', bottom: '#2A3A2A', light: '#D0D8E8', floor: '#6A5440', hemi: 1.2 }); const b = book(S, { y: 0.05, rx: -Math.PI / 2, s: 1.4, glow: true });
      particles(S, { n: 120, box: [1.2, 0.6, 1.2], center: [0, 0, 0], color: '#6A5038', size: 0.05, vel: [0, -0.3, 0], wobble: 0.1, additive: false });
      onUpdate(lt => { b.position.y = 0.05 - clamp((lt - 0.3) / 0.9, 0, 1) * 0.07; });
      return { from: [0, 1.4, 1.2], to: [0, 1.0, 0.9], look: [0, 0, -0.05], fov: 42 }; } },
  { t: 65.36, build(S) { ENV.void(S, { top: '#C8D0E0', bottom: '#FFFFFF', light: '#FFFFFF', floor: '#E8ECF4' }); C(S, 'light', { expr: 'blank', res: 4 }); flashAt(0.0, 0.6); setBloom(0.9, 0.7, 0.7);
      return cu(0, 0, 1.35); } },
  { t: 66.43, build(S) { ENV.hq(S); C(S, 'light', { expr: 'smile', res: 4 }); return cu(0, 0, 1.3); } },
  { t: 68.44, build(S) { ENV.hq(S); C(S, 'light', { x: -0.5, z: -1.2, back: true }); C(S, 'L', { x: 0.55, z: -1.2, pose: 'crouch', back: true });
      return { from: [0, 1.6, 2.4], to: [0, 1.6, 1.9], look: [0, 1.6, -3], fov: 44 }; } },
  { t: 70.08, build(S) { ENV.hq(S); C(S, 'light', { x: -0.4, expr: 'sad' }); C(S, 'L', { x: 0.4, expr: 'stare' });
      const ln = []; for (let i = 0; i < 12; i++) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 12), M.emis('#D8DCE8', 1.2)); const t = i / 11; k.position.set(-0.1 + t * 0.2, 0.62 - Math.sin(t * Math.PI) * 0.1, 0.08); k.rotation.y = i % 2 ? Math.PI / 2 : 0; S.add(k); }
      return { from: [0, 1.0, 2.6], to: [0, 0.8, 1.6], look: [0, 1.0, 0], lookTo: [0, 0.65, 0], fov: 40 }; } },
  { t: 71.59, build(S) { ENV.rooftop(S); C(S, 'light', { x: -0.5, z: 0, expr: 'sad', tint: '#A8B4D8' }); C(S, 'L', { x: 0.5, z: 0, expr: 'stare', tint: '#A8B4D8' });
      return { from: [0, 1.4, 5.2], to: [0, 1.4, 4.6], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 72.46, build(S) { ENV.redShoji(S, { color: '#C01822' }); C(S, 'kira', { expr: 'smirk', res: 4 }); flashAt(0, 0.25, '255,40,40'); return { from: [0, 1.5, 0.95], to: [0, 1.5, 0.8], look: [0, 1.48, 0], fov: 38 }; } },
  { t: 73.75, build(S) { ENV.void(S, { top: '#0A0E1A', bottom: '#202838', light: '#C0C8E0' }); C(S, 'light', { expr: 'determined', pose: 'reach', res: 4 }); book(S, { x: 0.58, y: 1.0, z: 0.25, s: 1.0, ry: -0.3, glow: true });
      flashAt(1.15, 0.4, '255,60,60'); ring(S, 0.58, 1.0, 0.3, 1.15, '#FF3040', 3);
      return { from: [0.3, 1.2, 2.2], to: [0.45, 1.1, 1.6], look: [0.3, 1.1, 0], fov: 40 }; } },
  { t: 75.54, build(S) { ENV.void(S, { top: '#100004', bottom: '#3A0810', light: '#FF9090' }); const a = C(S, 'light', { expr: 'shock', res: 4 }); const b = C(S, 'kira', { expr: 'evil', res: 4 }); showAt(a, 0, 0.4); showAt(b, 0.4); flashAt(0.4, 0.3, '255,40,40'); shakeAt(0.4, 0.3, 0.015);
      return { from: [0, 1.49, 0.9], to: [0, 1.49, 0.72], look: [0, 1.48, 0], fov: 38 }; } },

  // ================= MORT DE L
  { t: 76.67, build(S) { ENV.hq(S, { mood: 'red' }); C(S, 'rem', { x: 0.6, z: -1.6, h: 2.6, expr: 'neutral' }); C(S, 'kira', { x: -0.55, z: 0.4, expr: 'smirk' });
      return { from: [0, 1.2, 4.2], to: [0, 1.3, 3.6], look: [0, 1.4, -0.6], fov: 42 }; } },
  { t: 78.57, build(S) { ENV.hq(S, { mood: 'red' }); const l = C(S, 'L', { expr: 'shock' }); fall(l, 0.7, 0.6, -1); ring(S, 0, 1.4, 0, 0.3, '#FF3040', 4);
      return { from: [0, 1.3, 3.0], to: [0, 1.0, 2.7], look: [0, 1.2, 0], lookTo: [0, 0.6, 0], fov: 40 }; } },
  { t: 79.78, build(S) { ENV.hq(S, { mood: 'red' }); const l = C(S, 'L', { y: 0.72, z: 0.3, x: 1.3, expr: 'closed', face: 0 }); l.rotation.z = Math.PI / 2 * 0.9;
      C(S, 'light', { x: -0.15, z: -0.2, expr: 'sad', pose: 'hold' });
      return { from: [0.2, 1.3, 3.3], to: [0.2, 1.25, 2.9], look: [0.2, 1.0, 0], fov: 40 }; } },
  { t: 80.91, build(S) { ENV.hq(S, { mood: 'red' }); C(S, 'kira', { expr: 'evil', res: 4 }); return { from: [0, 1.49, 0.95], to: [0, 1.49, 0.75], look: [0, 1.48, 0], fov: 38 }; } },
  { t: 81.85, build(S) { ENV.hq(S); C(S, 'lightSuit', { z: -0.8, expr: 'smirk', pose: 'hips' }); screen(S, 'Lscr', Lscreen, { x: 0, y: 2.8, z: -3.0, w: 1.4, h: 0.9, glow: 1.2 });
      return { from: [0, 1.3, 3.6], to: [0, 1.4, 3.0], look: [0, 1.5, -1], fov: 42 }; } },
  { t: 83.43, build(S) { ENV.city(S, { night: true, screens: 'KIRA' });
      for (let i = 0; i < 14; i++) C(S, 'student', { x: -3 + (i % 7) * 1.0, z: (i > 6 ? -1.4 : 0.0), expr: 'closed', pose: 'pray', tint: '#8A80A8', seed: i });
      return { from: [0, 4.5, 6.0], to: [0, 3.8, 5.0], look: [0, 1.0, -1], fov: 46 }; } },

  // ================= NEAR / ENTREPÔT
  { t: 85.19, build(S) { ENV.void(S, { top: '#000', bottom: '#111', light: '#FFFFFF' }); screen(S, 'Lscr', Lscreen, { x: 0, y: 1.5, z: 0, w: 1.8, h: 1.8, frame: false, glow: 1.3 });
      return { from: [0, 1.5, 2.8], to: [0, 1.5, 2.2], look: [0, 1.5, 0], fov: 40 }; } },
  { t: 86.8, build(S) { ENV.void(S, { top: '#C8D0E0', bottom: '#F4F6FA', light: '#FFFFFF', floor: '#DADEE8' }); C(S, 'near', { expr: 'neutral', res: 4 });
      for (let i = 0; i < 5; i++) box(S, 0.12, 0.12, 0.12, M.lam(['#E03030', '#3060E0', '#F0C020', '#30A050', '#FFFFFF'][i]), -0.6 + i * 0.3, 0.06, 0.4, i, true);
      return cu(0, 0, 1.4); } },
  { t: 87.4, build(S) { ENV.warehouse(S); return { from: [0, 2.2, 7.5], to: [0, 1.8, 5.5], look: [0, 2.6, -6], fov: 46 }; } },
  { t: 89.08, build(S) { ENV.warehouse(S); C(S, 'kiraSuit', { expr: 'laugh', pose: 'wide' }); return med(0, 0, 2.8); } },
  { t: 90.45, build(S) { ENV.warehouse(S, { dark: true }); page(S, 'r4', ['Near', 'Stephen Gevanni', 'Halle Lidner', 'Anthony Rester', 'Shuichi Aizawa'], { x: 0, y: 1.4, z: 0, w: 1.1 });
      const f = bigText(S, 'FAUX', { y: 1.3, z: 0.05, w: 1.6 }); f.rotation.z = -0.2; showAt(f, 0.7); shakeAt(0.7, 0.3, 0.02); flashAt(0.7, 0.2, '255,40,40');
      return { from: [0.05, 1.5, 2.6], to: [0.05, 1.45, 2.3], look: [0.05, 1.45, 0], fov: 40 }; } },
  { t: 92.38, build(S) { ENV.warehouse(S, { dark: true }); C(S, 'kiraSuit', { expr: 'shock', res: 4 }); flashAt(0, 0.25); shakeAt(0, 0.3, 0.02); return cu(0, 0, 1.15); } },
  { t: 93.15, build(S) { ENV.warehouse(S, { dark: true }); C(S, 'kiraSuit', { expr: 'scream', pose: 'up' }); shakeAt(0.1, 1.2, 0.03); setBloom(0.8);
      C(S, 'agent', { x: -1.8, z: -1.5, expr: 'shock', tint: '#A89880' }); C(S, 'near', { x: 1.6, z: -1.8, expr: 'neutral' });
      return { from: [0, 0.6, 4.4], to: [0, 0.8, 3.6], look: [0, 1.4, 0], fov: 44 }; } },
  { t: 94.84, build(S) { ENV.warehouse(S, { dark: true }); C(S, 'matsuda', { expr: 'cry', pose: 'reach', res: 4 });
      for (const t of [0.25, 0.55, 0.85]) { flashAt(t, 0.12, '255,230,160'); shakeAt(t, 0.15, 0.04); }
      glowSprite(S, '#FFD080', 0.01, 0.6, 1.3, 0.2, 0.0);
      return med(0, 0, 2.4); } },
  { t: 96.26, build(S) { ENV.warehouse(S, { dark: true }); const l = C(S, 'kiraSuit', { y: 0.45, x: -0.3, z: 0.4, expr: 'cry', face: 0 }); l.rotation.z = Math.PI / 2 * 0.85;
      C(S, 'ryuk', { x: 0.6, z: -1.0, h: 2.7, expr: 'neutral' });
      return { from: [0, 1.0, 3.4], to: [0, 1.1, 3.0], look: [0, 1.2, -0.4], fov: 42 }; } },
  { t: 97.81, build(S) { ENV.warehouse(S, { dark: true }); C(S, 'ryuk', { h: 2.5, expr: 'neutral', pose: 'hold', res: 4 }); book(S, { x: 0, y: 1.05, z: 0.15, s: 1.0, rx: -0.4 }); pen(S, 0.05, 1.25, 0.18, 0, 1.6);
      return med(0, 0, 2.4, 1.45); } },
  { t: 99.74, build(S) { ENV.warehouse(S, { dark: true }); page(S, 'r5', ['', 'Light Yagami'], { x: 0, y: 1.4, z: 0, w: 1.1, fs: 64, reveal: [0.0, 0.7, 2], color: '#1A0006' }); pen(S, -0.3, 1.9, 0, 0, 0.7);
      onUpdate(lt => { overlay.tint = clamp((lt - 0.4) / 0.4, 0, 1) * 0.35; overlay.tintColor = '160,20,30'; });
      return pcam(1.4, 1.1, 2.1); } },

  // ================= LA PROMESSE / FIN
  { t: 100.76, build(S) { ENV.bedroom(S); C(S, 'light', { x: -0.55, z: 0, expr: 'shock' }); C(S, 'ryuk', { x: 0.6, z: -0.6, h: 2.5, expr: 'neutral' }); apple(S, 0.95, 1.2, -0.3);
      onUpdate(lt => { overlay.tint = 0.45; overlay.tintColor = '150,110,60'; });
      return { from: [0, 1.5, 4.0], to: [0, 1.5, 3.4], look: [0, 1.3, -0.3], fov: 42 }; } },
  { t: 103.0, build(S) { ENV.bedroom(S); C(S, 'ryuk', { h: 2.5, expr: 'neutral', res: 4 });
      onUpdate(lt => { overlay.tint = 0.45 - clamp((lt - 1.2) / 0.6, 0, 1) * 0.1; overlay.tintColor = '150,110,60'; });
      return { from: [0, 1.88, 1.6], to: [0, 1.88, 1.15], look: [0, 1.86, 0], fov: 38 }; } },
  { t: 105.55, build(S) { ENV.void(S, { top: '#1A0004', bottom: '#8A1A20', light: '#FFB0A0', embers: true }); const k = C(S, 'kiraSuit', { expr: 'laugh', pose: 'up' }); ring(S, 0, 1.5, -0.2, 0.2, '#FF4050', 7); setBloom(1.0, 0.7, 0.7);
      onUpdate(lt => { const g = clamp((lt - 1.0) / 0.8, 0, 1); overlay.tint = g * 0.75; overlay.tintColor = '90,90,100'; });
      return { from: [0, 0.8, 4.6], to: [0, 1.0, 3.8], look: [0, 1.5, 0], fov: 42 }; } },
  { t: 107.85, build(S) { ENV.stairs(S); const l = C(S, 'kiraSuit', { y: 0.16, x: 1.0, z: 0.2, expr: 'closed', face: 0 }); l.rotation.z = Math.PI / 2 * 0.96;
      return { from: [0.1, 0.9, 2.2], to: [-0.8, 2.6, 6.0], look: [0.1, 0.3, 0.1], lookTo: [0.1, 0.6, -0.3], fov: 40 }; } },
  { t: 108.92, build(S) { ENV.void(S, { top: '#050408', bottom: '#14121A', light: '#C0C0D0' });
      page(S, 'r6', ['Kurou Otoharada', 'Lind L. Tailor', 'Raye Penber', 'Naomi Misora', 'Kiichi Ooi', 'Hirokazu Ukita', 'Takuo Shibuimaru', 'L Lawliet', 'Watari', 'Light Yagami'], { x: 0, y: 1.4, z: 0, w: 1.2, fs: 46 });
      onUpdate(lt => { overlay.fade = clamp((lt - 1.1) / 0.3, 0, 0.0); });
      return { from: [0, 0.85, 0.7], to: [0, 1.4, 2.6], look: [0, 0.9, 0], lookTo: [0, 1.4, 0], fov: 40 }; } },
  { t: 110.76, build(S) { ENV.shinigami(S); C(S, 'ryuk', { x: 0, z: -0.5, h: 2.5, expr: 'neutral', pose: 'reach' }); apple(S, 0.68, 1.42, -0.32, 1.3); book(S, { x: -0.9, y: 0.03, z: 0.5, rx: -Math.PI / 2, rz: 0.6, s: 1.2 });
      onUpdate(lt => { overlay.fade = clamp((lt - 2.2) / 0.55, 0, 1); });
      return { from: [0, 1.6, 4.6], to: [0, 1.7, 3.8], look: [0, 1.4, -0.5], fov: 42 }; } },
];
export const END = 113.55;
