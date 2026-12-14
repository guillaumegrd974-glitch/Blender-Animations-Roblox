import { THREE, charMesh, texPlane, particles, rain, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, plane, setExpr, canvasTex, T, lyingMesh } from './engine.js';
import { ENV, behelitTex, brandTex } from './envs_bk.js';
import { drawCharacter } from './chars.js';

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

function baby(S, x, y, z) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M.lam('#E8E0D0')); b.scale.set(1.5, 0.8, 1); b.position.set(x, y, z); S.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), M.lam('#F0C8A8')); h.position.set(x - 0.2, y + 0.04, z + 0.02); S.add(h); return b; }
function behelit(S, x, y, z, s = 1, glow = true) { const m = texPlane(S, 'behelitp', 0.4 * s, 0.5 * s, (g, w, h) => g.drawImage(behelitTex().image, 0, 0, w, h), { x, y, z, pw: 256, ph: 320 }); if (glow) glowSprite(S, '#FF2030', 1.4 * s, x, y, z - 0.05, 0.6); return m; }
function brandAt(S, x, y, z, s = 0.4, t0 = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: brandTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); m.position.set(x, y, z); S.add(m); onUpdate(lt => { m.material.opacity = clamp((lt - t0) / 0.3, 0, 1) * (0.8 + Math.sin(lt * 9) * 0.2); }); return m; }
function coins(S, t0 = 0) { for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 24), M.std('#D8D8E0', null, { metalness: 0.9, roughness: 0.25 })); S.add(c); const a = t0 + i * 0.3; onUpdate(lt => { const k = clamp((lt - a) / 0.35, 0, 1); c.position.set(-0.15 + i * 0.15, 1.6 - ease(k) * 1.0 + 0.018 * i, 0); c.rotation.set(k < 1 ? lt * 9 : 0.2, 0, k < 1 ? lt * 5 : 0); }); } }
function slashAt(t0, dur = 0.25) { onUpdate(lt => { const k = (lt - t0) / dur; overlay.slash = k >= 0 && k <= 1 ? k : 0; }); }
function walk(m, vz, vx = 0, z0 = null, x0 = null) { const zz = z0 ?? m.position.z, xx = x0 ?? m.position.x; onUpdate(lt => { m.position.z = zz + lt * vz; m.position.x = xx + lt * vx; m.position.y = Math.abs(Math.sin(lt * 7)) * 0.05; }); return m; }
function dragonSlayer(S, x, z, ry = 0.15) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, ry, 0.08); S.add(g); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.6, 0.08), M.std('#5A5C66', null, { metalness: 0.6, roughness: 0.5 })); bl.position.y = 1.0; bl.castShadow = true; g.add(bl); const gd = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.14), M.lam('#2A2A30')); gd.position.y = 2.32; g.add(gd); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), M.lam('#3A2A20')); hd.position.y = 2.65; g.add(hd); return g; }

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.hangTree(S); return { from: [0, 1.0, 7.5], to: [0, 2.2, 5.6], look: [0, 1.4, -1.5], lookTo: [0, 3.8, -1.5], fov: 44 }; } },
  { t: 2.98, build(S) { ENV.void(S, { top: '#0A0204', bottom: '#4A0A10', light: '#FFB0A0' }); C(S, 'guts', { expr: 'angry', res: 4 }); setBloom(0.7); return { from: [0.05, 1.49, 0.9], to: [0.05, 1.49, 0.72], look: [0.05, 1.48, 0], fov: 38 }; } },
  { t: 4.28, build(S) { ENV.battlefield(S); C(S, 'guts', { expr: 'determined', pose: 'sword' });
      for (let i = 0; i < 4; i++) { const d = C(S, 'demon', { x: (i % 2 ? 1 : -1) * (1.2 + (i >> 1) * 0.9), z: -1 - (i >> 1), expr: 'neutral', seed: i }); fall(d, 0.4 + i * 0.35, 0.3); flashAt(0.4 + i * 0.35, 0.15, '255,60,40', 0.5); }
      return { from: [0, 0.7, 4.8], to: [0, 0.9, 4.0], look: [0, 1.3, 0], fov: 44 }; } },
  { t: 5.85, build(S) { ENV.battlefield(S); C(S, 'guts', { expr: 'angry', res: 4 }); shakeAt(0, 0.4, 0.02); flashAt(0, 0.2); return cu(0, 0, 1.3); } },
  // ===== NAISSANCE
  { t: 8.07, build(S) { ENV.battlefield(S, { mood: 'grey', rainy: true }); baby(S, 0, 0.1, 0); glowSprite(S, '#FFE0B0', 1.2, 0, 0.2, 0, 0.4);
      return { from: [0, 2.6, 3.4], to: [0, 1.2, 2.0], look: [0, 0.2, 0], fov: 42 }; } },
  { t: 11.11, build(S) { ENV.camp(S, { night: false }); C(S, 'shisu', { expr: 'smile', pose: 'hold' }); baby(S, 0, 1.15, 0.15); return med(0, 0, 2.6); } },
  { t: 13.98, build(S) { ENV.room(S, { mood: 'dark' }); ENV.candle(S, 1.0, 0, 0.4); lyingMesh(S, 'shisu', { x: -0.3, size: 1.4, sheet: true, tilt: 0.35 }); C(S, 'gutsKid', { x: 0.7, z: -0.6, h: 1.25, expr: 'cry' });
      return { from: [0, 1.6, 3.6], to: [0, 1.4, 3.0], look: [0.1, 0.6, -0.3], fov: 40 }; } },
  { t: 16.6, build(S) { ENV.camp(S); C(S, 'gambino', { expr: 'angry', res: 4 }); return cu(0, 0, 1.3); } },
  { t: 19.43, build(S) { ENV.camp(S); C(S, 'gambino', { x: -0.45, expr: 'angry', pose: 'hips' }); C(S, 'gutsKid', { x: 0.45, z: 0.3, h: 1.25, expr: 'sad' });
      return { from: [0, 1.1, 3.4], to: [0, 1.1, 3.0], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 21.05, build(S) { ENV.battlefield(S); C(S, 'gutsKid', { h: 1.3, expr: 'determined', pose: 'sword' }); for (let i = 0; i < 3; i++) C(S, 'soldier', { x: -1.6 + i * 1.6, z: -2.5, expr: 'angry', pose: 'punch', seed: i });
      return { from: [0, 0.5, 3.8], to: [0, 0.6, 3.2], look: [0, 0.9, -0.5], fov: 44 }; } },
  { t: 22.95, build(S) { ENV.battlefield(S); C(S, 'gutsKid', { h: 1.3, expr: 'angry', pose: 'sword', res: 4 }); return { from: [0, 0.9, 2.2], to: [0, 0.95, 1.8], look: [0, 0.95, 0], fov: 40 }; } },
  { t: 25.13, build(S) { ENV.camp(S); C(S, 'gambino', { x: -0.7, z: -0.3, expr: 'smirk', pose: 'reach' }); C(S, 'soldier', { x: 0.75, z: -0.3, expr: 'smirk', seed: 4 }); C(S, 'gutsKid', { x: 0, z: 0.6, h: 1.2, back: true });
      onUpdate(lt => { overlay.tint = 0.35; overlay.tintColor = '60,40,80'; });
      return { from: [0, 1.4, 4.2], to: [0, 1.3, 3.6], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 28.16, build(S) { ENV.void(S, { top: '#050404', bottom: '#1A1410', light: '#FFD8A0', floor: '#2A2018' }); coins(S, 0.05); return { from: [0, 1.0, 1.2], to: [0, 0.9, 1.0], look: [0, 0.75, 0], fov: 40 }; } },
  { t: 29.99, build(S) { ENV.room(S, { mood: 'dark' }); C(S, 'gambino', { expr: 'angry', pose: 'sword' }); for (const t of [0.3, 1.2]) flashAt(t, 0.15, '200,210,255', 0.8);
      return { from: [0, 0.9, 3.0], to: [0, 1.0, 2.5], look: [0, 1.4, 0], fov: 42 }; } },
  { t: 32.78, build(S) { ENV.battlefield(S, { mood: 'night', rainy: true }); C(S, 'gutsKid', { expr: 'angry', res: 4 }); return cu(0, 0, 1.2); } },
  { t: 34.57, build(S) { ENV.room(S, { mood: 'red' }); const g = C(S, 'gambino', { expr: 'shock' }); slashAt(0.1, 0.25); flashAt(0.15, 0.3, '255,40,40'); shakeAt(0.15, 0.4, 0.04); fall(g, 0.4, 0.4);
      return { from: [0, 1.3, 3.0], to: [0, 1.1, 2.7], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 36.18, build(S) { ENV.battlefield(S, { mood: 'night', rainy: true }); const k = C(S, 'gutsKid', { z: 0, h: 1.25, back: true }); walk(k, -2.5);
      return { from: [0, 1.2, 3.2], to: [0, 1.3, 2.4], look: [0, 0.8, -3], fov: 42 }; } },
  // ===== SURVIE / GRIFFITH
  { t: 37.54, build(S) { ENV.battlefield(S, { mood: 'grey' }); C(S, 'gutsYoung', { expr: 'angry', pose: 'sword' });
      for (let i = 0; i < 4; i++) { const m = C(S, 'soldier', { x: (i % 2 ? 1 : -1) * (1.0 + (i >> 1) * 0.8), z: -0.8 - (i >> 1), expr: 'shock', seed: i }); fall(m, 0.3 + i * 0.4, 0.3); flashAt(0.3 + i * 0.4, 0.12, '255,255,255', 0.5); }
      return { from: [0, 1.0, 4.6], to: [0, 1.1, 4.0], look: [0, 1.1, -0.5], fov: 44 }; } },
  { t: 40.33, build(S) { ENV.camp(S); C(S, 'gutsYoung', { z: -0.2, expr: 'cold', res: 4 }); return cu(0, -0.2, 1.4); } },
  { t: 42.49, build(S) { ENV.battlefield(S, { mood: 'grey' }); C(S, 'griffith', { expr: 'neutral' }); setBloom(0.8);
      return { from: [0, 0.4, 2.6], to: [0, 1.45, 2.2], look: [0, 0.4, 0], lookTo: [0, 1.45, 0], fov: 40 }; } },
  { t: 45.24, build(S) { ENV.battlefield(S, { mood: 'grey' }); C(S, 'griffith', { expr: 'smile', res: 4 }); setBloom(0.9, 0.6, 0.8); return cu(0, 0, 1.25); } },
  { t: 46.19, build(S) { ENV.battlefield(S, { mood: 'grey' }); C(S, 'griffith', { x: 0.45, expr: 'determined', pose: 'punch' }); const g = C(S, 'gutsYoung', { x: -0.45, z: 0.2, expr: 'shock' }); fall(g, 0.45, 0.3, -1); flashAt(0.45, 0.2); shakeAt(0.45, 0.3, 0.03);
      return { from: [0, 1.2, 3.4], to: [0, 1.15, 3.0], look: [0, 1.0, 0], fov: 40 }; } },
  { t: 47.61, build(S) { ENV.battlefield(S, { mood: 'grey' }); C(S, 'griffith', { expr: 'smile', pose: 'reach', res: 4 }); return { from: [-0.2, 0.6, 2.4], to: [-0.2, 0.7, 2.1], look: [0.1, 1.35, 0], fov: 42 }; } },
  { t: 49.12, build(S) { ENV.camp(S, { night: false }); C(S, 'griffith', { x: 0, z: 0, expr: 'smile', pose: 'hips' }); C(S, 'gutsYoung', { x: -1.0, z: -0.4, expr: 'neutral' }); C(S, 'casca', { x: 1.0, z: -0.4, expr: 'neutral' }); for (let i = 0; i < 4; i++) C(S, 'hawk', { x: -1.8 + i * 1.2, z: -1.6, expr: 'smile', seed: i });
      return { from: [0, 1.4, 5.6], to: [0, 1.4, 4.8], look: [0, 1.2, -0.5], fov: 42 }; } },
  { t: 50.72, build(S) { ENV.camp(S); C(S, 'gutsYoung', { x: 0, z: 0.6, expr: 'smile' }); for (let i = 0; i < 4; i++) C(S, 'hawk', { x: [-1.4, 1.4, -0.7, 0.7][i], z: [0, 0, -1.6, -1.6][i], expr: 'smile', seed: i + 3 });
      return { from: [0, 1.4, 4.2], to: [0, 1.4, 3.6], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 53.68, build(S) { ENV.camp(S); C(S, 'gutsYoung', { x: -0.42, expr: 'smile' }); C(S, 'griffith', { x: 0.42, expr: 'smile' }); return { from: [0, 1.35, 2.8], to: [0, 1.35, 2.5], look: [0, 1.3, 0], fov: 40 }; } },
  { t: 54.73, build(S) { ENV.camp(S); C(S, 'casca', { expr: 'neutral', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 55.7, build(S) { ENV.camp(S); C(S, 'casca', { x: 0.42, expr: 'blush' }); C(S, 'gutsYoung', { x: -0.42, expr: 'smile' }); setBloom(0.8);
      return { from: [0, 1.3, 3.0], to: [0, 1.35, 2.5], look: [0, 1.3, 0], fov: 40 }; } },
  // ===== DÉPART
  { t: 58.0, build(S) { ENV.hall(S); return { from: [0, 1.6, 5.0], to: [0, 1.7, 4.0], look: [0, 2.0, -4], fov: 44 }; } },
  { t: 59.08, build(S) { ENV.hall(S); C(S, 'griffith', { x: 0.3, z: -0.6, back: true }); C(S, 'princess', { x: 0.75, z: -1.7, expr: 'blush' }); C(S, 'gutsYoung', { x: -0.55, z: 0.7, expr: 'shock' });
      return { from: [-0.15, 1.5, 3.6], to: [-0.1, 1.5, 3.2], look: [-0.05, 1.3, -0.5], fov: 42 }; } },
  { t: 61.15, build(S) { ENV.hall(S); C(S, 'griffith', { expr: 'neutral', res: 4 }); return cu(0, 0, 1.3); } },
  { t: 63.46, build(S) { ENV.hall(S); C(S, 'gutsYoung', { expr: 'sad', res: 4 }); return cu(0, 0, 1.15); } },
  { t: 64.71, build(S) { ENV.snow(S); const g = C(S, 'gutsYoung', { z: 0, back: true }); walk(g, -0.9); return { from: [0, 1.4, 3.6], to: [0, 1.4, 3.2], look: [0, 1.1, -1], fov: 42 }; } },
  { t: 66.32, build(S) { ENV.snow(S); C(S, 'griffith', { x: 0.55, z: 1.2, back: true }); const g = C(S, 'gutsYoung', { x: -0.3, z: -4, back: true }); walk(g, -0.7);
      return { from: [0.6, 1.5, 4.2], to: [0.6, 1.5, 3.8], look: [0, 1.2, -3], fov: 42 }; } },
  { t: 67.84, build(S) { ENV.hall(S); C(S, 'griffith', { expr: 'pained', res: 4 }); onUpdate(lt => { overlay.tint = 0.3; overlay.tintColor = '60,60,110'; }); return cu(0, 0, 1.3); } },
  { t: 70.24, build(S) { ENV.dungeon(S); C(S, 'griffithBroken', { z: -1.6, back: true, tint: '#7A7A90' }); for (const t of [0.3, 1.1]) { flashAt(t, 0.12, '255,255,255', 0.4); shakeAt(t, 0.2, 0.015); }
      return { from: [0, 1.5, 3.0], to: [0, 1.6, 2.4], look: [0, 1.5, -2], fov: 42 }; } },
  { t: 73.19, build(S) { ENV.dungeon(S); C(S, 'gutsYoung', { z: 0, expr: 'determined', pose: 'sword' }); const l = new THREE.PointLight('#FFA050', 10, 6, 1.4); l.position.set(-0.6, 1.6, 1); S.add(l);
      return { from: [0, 0.8, 3.0], to: [0, 0.9, 2.6], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 74.86, build(S) { ENV.dungeon(S); C(S, 'griffithBroken', { expr: 'blank', res: 4 }); return cu(0, 0, 1.4); } },
  // ===== L'ÉCLIPSE
  { t: 77.36, build(S) { ENV.void(S, { top: '#05000A', bottom: '#2A0408', light: '#FF9090' }); behelit(S, 0, 1.4, 0, 1.4); setBloom(0.9);
      return { from: [0, 1.4, 2.2], to: [0, 1.4, 1.4], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 80.47, build(S) { ENV.void(S, { top: '#100004', bottom: '#5A0810', light: '#FF9090' }); behelit(S, 0, 1.4, 0, 1.8); ring(S, 0, 1.4, 0.05, 0.1, '#FF3040', 3); ring(S, 0, 1.4, 0.05, 0.4, '#FFFFFF', 2); flashAt(0.1, 0.3, '255,40,40');
      return { from: [0, 1.4, 1.6], to: [0, 1.4, 1.3], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 81.84, build(S) { ENV.eclipse(S); for (let i = 0; i < 4; i++) C(S, 'demon', { x: -2.4 + i * 1.6, y: 2.8 + (i % 2) * 0.6, z: -5, h: 2.6, expr: 'neutral', tint: '#301018', seed: i });
      return { from: [0, 0.6, 5.0], to: [0, 0.9, 4.2], look: [0, 4, -8], fov: 50 }; } },
  { t: 83.77, build(S) { ENV.eclipse(S); C(S, 'griffithBroken', { expr: 'cry', res: 4 }); return cu(0, 0, 1.35); } },
  { t: 85.36, build(S) { ENV.eclipse(S); behelit(S, 0, 1.5, 0, 1.0); return { from: [0, 1.0, 3.6], to: [0, 1.2, 3.0], look: [0, 3, -6], fov: 46 }; } },
  { t: 86.54, build(S) { ENV.void(S, { top: '#100004', bottom: '#4A0A10', light: '#FF8080' }); C(S, 'griffith', { expr: 'cry', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 88.32, build(S) { ENV.redShoji(S, { color: '#C01020' }); C(S, 'griffith', { expr: 'cold', res: 4 }); flashAt(0.05, 0.4, '255,30,30'); shakeAt(0.05, 0.4, 0.02);
      return { from: [0, 1.49, 0.9], to: [0, 1.49, 0.75], look: [0, 1.48, 0], fov: 38 }; } },
  { t: 89.92, build(S) { ENV.eclipse(S); for (let i = 0; i < 6; i++) { const x = -2.5 + i * 1.0; C(S, 'hawk', { x, z: -0.5 - (i % 2) * 0.5, expr: 'shock', seed: i }); brandAt(S, x, 2.3, -0.4 - (i % 2) * 0.5, 0.45, 0.2 + i * 0.12); }
      return { from: [0, 1.5, 4.8], to: [0, 1.5, 4.2], look: [0, 1.4, -0.5], fov: 44 }; } },
  { t: 91.5, build(S) { ENV.eclipse(S); for (let i = 0; i < 4; i++) { const h = C(S, 'hawk', { x: -1.8 + i * 1.2, z: 0, expr: 'scream', seed: i }); fall(h, 0.4 + i * 0.2, 0.3); }
      for (let i = 0; i < 3; i++) { const d = C(S, 'demon', { x: -1.6 + i * 1.6, z: -1.8, h: 2.8, expr: 'neutral', seed: i + 5 }); walk(d, 0.8); }
      onUpdate(lt => { overlay.flash = lt > 0.4 && lt < 1.2 ? 0.15 + 0.1 * Math.sin(lt * 30) : 0; overlay.flashColor = '255,30,30'; });
      return { from: [0, 1.4, 4.6], to: [0, 1.3, 4.0], look: [0, 1.3, -0.5], fov: 44 }; } },
  { t: 93.35, build(S) { ENV.eclipse(S); C(S, 'gutsYoung', { expr: 'scream', pose: 'up', res: 4 }); slashAt(0.15, 0.2); flashAt(0.2, 0.3, '255,30,30'); shakeAt(0.2, 0.6, 0.04);
      return med(0, 0, 2.6); } },
  { t: 95.02, build(S) { ENV.eclipse(S); C(S, 'guts', { expr: 'pained', res: 4 }); flashAt(0.0, 0.35, '255,30,30'); shakeAt(0, 0.3, 0.02); return cu(0, 0, 1.2); } },
  { t: 96.15, build(S) { ENV.void(S, { top: '#1A1A22', bottom: '#5A5A64', light: '#C8C8D0' }); C(S, 'casca', { expr: 'blank', res: 4 }); onUpdate(lt => { overlay.tint = 0.4; overlay.tintColor = '110,110,120'; });
      return cu(0, 0, 1.35); } },
  { t: 98.57, build(S) { ENV.eclipse(S); const f = C(S, 'femto', { z: -1, expr: 'neutral', h: 2.4 }); onUpdate(lt => { f.position.y = ease(clamp(lt / 1.5, 0, 1)) * 1.6; }); ring(S, 0, 2.6, -1.1, 0.8, '#FF3040', 6); setBloom(1.0, 0.7, 0.7);
      return { from: [0, 0.6, 5.2], to: [0, 0.8, 4.6], look: [0, 2.4, -1], fov: 46 }; } },
  { t: 100.59, build(S) { ENV.eclipse(S); C(S, 'femto', { expr: 'neutral', res: 4 }); flashAt(0, 0.3, '255,40,40'); return cu(0, 0, 1.4); } },
  // ===== L'ÉPÉISTE NOIR
  { t: 101.69, build(S) { ENV.forest(S); C(S, 'guts', { expr: 'determined', res: 4 }); return { from: [0.2, 1.3, 1.0], to: [0.15, 1.3, 0.8], look: [0.12, 1.25, 0], fov: 40 }; } },
  { t: 103.6, build(S) { ENV.void(S, { top: '#050002', bottom: '#2A0408', light: '#FF8080' }); brandAt(S, 0, 1.5, 0, 1.4, 0.0); ring(S, 0, 1.5, 0.02, 0.1, '#FF2030', 2);
      return { from: [0, 1.5, 2.2], to: [0, 1.5, 1.8], look: [0, 1.5, 0], fov: 40 }; } },
  { t: 105.12, build(S) { ENV.forest(S); C(S, 'guts', { z: 0.3, expr: 'angry', pose: 'sword' }); for (let i = 0; i < 4; i++) { const d = C(S, 'demon', { x: (i % 2 ? 1 : -1) * (1.6 + (i >> 1)), z: -2 - (i >> 1), h: 2.3, expr: 'neutral', tint: '#80506A', seed: i }); walk(d, 0.6, (i % 2 ? -0.3 : 0.3)); }
      return { from: [0, 1.5, 4.6], to: [0, 1.4, 3.8], look: [0, 1.2, -0.5], fov: 44 }; } },
  { t: 107.91, build(S) { ENV.forest(S); C(S, 'guts', { expr: 'cold', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 109.88, build(S) { ENV.forest(S); C(S, 'guts', { expr: 'determined', res: 4 }); return { from: [0.19, 0.72, 0.85], to: [0.19, 0.68, 0.7], look: [0.19, 0.65, 0], fov: 40 }; } },
  { t: 111.19, build(S) { ENV.forest(S); C(S, 'guts', { expr: 'angry', pose: 'reach', res: 4 }); flashAt(0.35, 0.3, '255,220,150'); shakeAt(0.35, 0.4, 0.05); const g = glowSprite(S, '#FFC060', 1.2, 0.85, 1.1, 0.2, 0); onUpdate(lt => { g.material.opacity = lt > 0.35 && lt < 0.7 ? 1 : 0; });
      return { from: [0.2, 1.2, 2.4], to: [0.2, 1.2, 2.1], look: [0.3, 1.15, 0], fov: 42 }; } },
  { t: 112.49, build(S) { ENV.battlefield(S); C(S, 'guts', { expr: 'determined', pose: 'sword' }); return { from: [0, 0.3, 2.8], to: [0, 0.35, 2.4], look: [0, 1.6, 0], fov: 46 }; } },
  { t: 114.08, build(S) { ENV.battlefield(S); dragonSlayer(S, 0, 0); setBloom(0.7); return { from: [0.6, 0.6, 3.0], to: [0.3, 1.9, 2.4], look: [0, 1.0, 0], lookTo: [0, 2.2, 0], fov: 44 }; } },
  { t: 115.76, build(S) { ENV.dawn(S); C(S, 'guts', { z: 0, back: true }); return { from: [0.4, 1.0, 3.4], to: [0.3, 1.1, 2.8], look: [0, 1.4, -6], fov: 44 }; } },
  { t: 118.17, build(S) { ENV.dawn(S); const g = C(S, 'guts', { z: -1, expr: 'determined' }); walk(g, 0.5); return { from: [0, 1.4, 3.6], to: [0, 1.4, 3.8], look: [0, 1.2, -0.5], fov: 42, linear: true }; } },
  { t: 120.09, build(S) { ENV.forest(S); C(S, 'casca', { x: 0.45, z: 0, expr: 'blank' }); C(S, 'guts', { x: -0.45, z: -0.2, expr: 'sad' });
      return { from: [0, 1.3, 3.2], to: [0, 1.3, 2.7], look: [0, 1.2, 0], fov: 40 }; } },
  { t: 122.25, build(S) { ENV.void(S, { top: '#1A1410', bottom: '#F0E8D8', light: '#FFF4E0', floor: '#C8C0B0' }); C(S, 'guts', { x: -0.4, z: 1.2, back: true }); const g = C(S, 'griffith', { x: 0.3, z: -4, expr: 'smile', opacity: 0.999 }); fadeIn(g, 0.3, 1.0, 0.8); setBloom(1.0, 0.8, 0.6);
      return { from: [-0.5, 1.5, 4.2], to: [-0.5, 1.5, 3.8], look: [0, 1.3, -3], fov: 42 }; } },
  { t: 124.96, build(S) { ENV.hangTree(S); C(S, 'guts', { x: 0, z: 0.8, expr: 'determined' }); return { from: [0, 1.0, 6.4], to: [0, 1.2, 5.6], look: [0, 1.8, -0.5], fov: 44 }; } },
  { t: 126.8, build(S) { ENV.dawn(S); C(S, 'guts', { expr: 'angry', res: 4 }); flashAt(0.6, 0.3); return { from: [0.05, 1.49, 1.2], to: [0.05, 1.49, 0.85], look: [0.05, 1.48, 0], fov: 38 }; } },
  { t: 129.43, build(S) { ENV.dawn(S); const g = C(S, 'guts', { z: 0, back: true }); walk(g, -0.8); onUpdate(lt => { overlay.fade = clamp((lt - 2.6) / 0.7, 0, 1); });
      return { from: [0, 1.3, 3.4], to: [0, 1.5, 3.8], look: [0, 1.2, -2], fov: 44 }; } },
];
export const END = 132.75;
