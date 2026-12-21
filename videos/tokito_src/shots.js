// Muichiro Tokito : montage rapide (≈1 plan par seconde), même style qu'Obito
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh } from './engine.js';
import { ENV, rockMesh, cabin } from './envs_tk.js';
import { CHARS, specialEye } from './chars.js';


const C = (S, name, o) => charMesh(S, name, o);
const cu = (x = 0, z = 0, d = 1.2, y = 1.42) => ({ from: [x, y + 0.02, z + d * 1.35], to: [x, y + 0.02, z + d * 1.18], look: [x, y, z], fov: 38 });
const cuIn = (x = 0, z = 0, d = 1.5, y = 1.42) => ({ from: [x, y, z + d * 1.35], to: [x, y, z + d * 0.95], look: [x, y, z], fov: 38 });
const med = (x = 0, z = 0, d = 2.6, y = 1.35) => ({ from: [x, y + 0.05, z + d], to: [x, y + 0.03, z + d * 0.88], look: [x, y - 0.05, z], fov: 38 });
const low = (x = 0, z = 0, d = 3.2) => ({ from: [x, 0.35, z + d], to: [x, 0.5, z + d * 0.85], look: [x, 1.5, z], fov: 46 });
const eyeR = (d0 = 0.6, d1 = 0.4) => ({ from: [0.117, 1.48, d0], to: [0.117, 1.478, d1], look: [0.117, 1.477, 0], fov: 38 });
const tintC = (c, k) => onUpdate(() => { overlay.tint = k; overlay.tintColor = c; });
const lines = (k = 1, color = '255,255,255', t0 = 0, t1 = 99) => onUpdate(lt => { overlay.lines = lt >= t0 && lt < t1 ? k : 0; overlay.linesColor = color; });
function flashAt(t0, dur = 0.35, color = '255,255,255', peak = 1) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } }); }
function shakeAt(t0, dur = 0.5, amp = 0.05) { onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) overlay.shake = amp * (1 - k); else if (k > 1 && k < 1.3) overlay.shake = 0; }); }
function impactAt(t0, dur = 0.07) { onUpdate(lt => { overlay.impact = lt >= t0 && lt < t0 + dur ? 1 : 0; }); }
function showAt(m, t0, t1 = 1e9) { onUpdate(lt => { m.visible = lt >= t0 && lt < t1; }); return m; }
function fall(m, t0, dur = 0.4, back = 1) { onUpdate(lt => { const k = ease(clamp((lt - t0) / dur, 0, 1)); m.rotation.x = -back * k * 1.45; }); return m; }
function walk(m, vz, vx = 0, speed = 7) { const zz = m.position.z, xx = m.position.x, yy = m.position.y; onUpdate(lt => { m.position.z = zz + lt * vz; m.position.x = xx + lt * vx; m.position.y = yy + Math.abs(Math.sin(lt * speed)) * 0.06; }); return m; }
function fadeOut(m, t0, dur = 1) { m.material.transparent = true; onUpdate(lt => { m.material.opacity = 1 - clamp((lt - t0) / dur, 0, 1); }); }
function fadeEnd(t0, dur = 0.5, to = 1) { onUpdate(lt => { overlay.fade = clamp((lt - t0) / dur, 0, 1) * to; }); }
function ring(S, x, y, z, t0, color = '#FF3040', maxR = 6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); S.add(m);
  onUpdate(lt => { const k = clamp((lt - t0) / 0.6, 0, 1); m.scale.setScalar(0.01 + maxR * ease(k)); m.material.opacity = k > 0 ? 1 - k : 0; });
  return m;
}
function bigText(S, txt, o = {}) {
  return texPlane(S, 'txt' + txt + (o.color || '') + (o.fs || 300), o.w || 4, (o.w || 4) * 0.5, (g, w, h) => {
    g.font = `900 ${o.fs || 300}px ${o.serif ? 'serif' : 'Mont'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.fillStyle = o.color || '#FF3A2A'; g.fillText(txt, w / 2, h / 2 + 10);
    g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = o.stroke || '#2A0000'; g.strokeText(txt, w / 2, h / 2 + 10);
  }, { x: o.x || 0, y: o.y || 3, z: o.z || -3, pw: 1024, ph: 512, fog: false });
}
function crowd(S, names, n, o = {}) {
  const r = rng(o.seed || 3); const out = [];
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * (o.w || 10), z = (o.z0 || -3) - r() * (o.d || 8); out.push(C(S, names[i % names.length], { x, z, expr: o.expr || 'angry', pose: o.pose || (i % 3 ? 'down' : 'fist'), tint: o.tint, seed: i, flip: r() > 0.5, back: o.back })); }
  return out;
}
// ----- spécifique Tokito
const KID = 1.7;
const K = (S, name, o = {}) => C(S, name, { h: KID, ...o });
const kcu = (x = 0, z = 0, d = 1.1) => cu(x, z, d, 1.22);
const kcuIn = (x = 0, z = 0, d = 1.4) => cuIn(x, z, d, 1.22);
// gros plan d'œil (iris turquoise de Muichiro)
function eyeTex(iris, blank, glow) {
  return canvasTex('eyeT' + iris + blank + glow, 1024, 512, (g, w, h) => {
    g.fillStyle = '#F4E2D2'; g.fillRect(0, 0, w, h);
    const eye = () => { g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.bezierCurveTo(760, 470, 260, 470, 60, 270); g.closePath(); };
    eye(); g.fillStyle = '#FFFFFF'; g.fill(); g.save(); eye(); g.clip();
    const gr = g.createRadialGradient(512, 260, 20, 512, 260, 175); gr.addColorStop(0, '#E8FFF8'); gr.addColorStop(0.5, iris); gr.addColorStop(1, '#1A5A60');
    g.beginPath(); g.arc(512, 260, 175, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = '#0E3438'; g.stroke();
    g.beginPath(); g.arc(512, 260, 62, 0, 7); g.fillStyle = '#0A1416'; g.fill();
    g.beginPath(); g.arc(450, 196, 34, 0, 7); g.fillStyle = '#FFF'; g.fill();
    if (blank) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 0, w, h); }
    if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; const r2 = g.createRadialGradient(512, 260, 10, 512, 260, 220); r2.addColorStop(0, 'rgba(120,255,220,0.8)'); r2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r2; g.fillRect(0, 0, w, h); g.restore(); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 60, w, 60); g.restore();
    eye(); g.lineWidth = 14; g.strokeStyle = '#141016'; g.stroke();
    g.lineWidth = 26; g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.stroke();
  });
}
function eyeShot(S, o = {}) {
  ENV.void(S, { top: o.top || '#000000', bottom: o.bottom || '#0A2A2A', light: '#FFFFFF' });
  const skin = '#F4E2D2';
  const mk = (b, gl) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ map: eyeTex('#5AC8C0', b, gl), toneMapped: false })); m.position.set(0, 1.5, 0); S.add(m); return m; };
  mk(!!o.blank, !!o.glow);
  if (o.swapAt) { const b = mk(false, true); b.position.z = 0.001; showAt(b, o.swapAt); flashAt(o.swapAt, 0.3, '140,255,230'); impactAt(o.swapAt); shakeAt(o.swapAt, 0.5, 0.01); }
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: skin, toneMapped: false })); bg.position.set(0, 1.5, -0.01); S.add(bg);
  if (o.open !== undefined) {
    const lidM = new THREE.MeshBasicMaterial({ color: skin, toneMapped: false });
    const up = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), lidM), dn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), lidM); up.position.z = dn.position.z = 0.002; S.add(up); S.add(dn);
    onUpdate(lt => { const k = ease(clamp((lt - o.open) / 0.35, 0, 1)); up.position.y = 1.75 + k * 0.25; dn.position.y = 1.25 - k * 0.25; });
  }
  if (o.tear) { const tr = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.3), new THREE.MeshBasicMaterial({ color: '#A8D8F2' })); tr.position.set(-0.1, 1.1, 0.004); S.add(tr); onUpdate(lt => { tr.position.y = 1.32 - clamp(lt * 0.25, 0, 0.3); }); }
  if (o.mist) { for (let i = 0; i < 6; i++) { const g = glowSprite(S, '#FFFFFF', 0.8, -0.6 + i * 0.25, 1.4 + (i % 2) * 0.2, 0.1, 0.35); g.material.blending = THREE.NormalBlending; const x0 = g.position.x; onUpdate(lt => { g.position.x = x0 + lt * 0.15; }); } }
  if (o.blank) setBloom(0.3, 0.5, 0.98); else setBloom(0.9, 0.5, 0.8);
  return { from: [0, 1.5, o.d0 || 1.0], to: [0, 1.5, o.d1 || 0.82], look: [0, 1.5, 0], fov: 40, hand: 0.5 };
}
// gros kanji / texte plein écran
function kanjiShot(S, txt, o = {}) {
  ENV.void(S, { top: '#000000', bottom: o.bottom || '#2A0408', light: o.light || '#FF9080', embers: o.embers });
  bigText(S, txt, { y: 1.6, z: -1.2, w: o.w || 3.4, fs: o.fs || 380, serif: o.serif ?? true, color: o.color || '#FF2A2A', glow: o.glow || '#FF2A1A', stroke: o.stroke || '#2A0000' });
  flashAt(0, 0.35, o.flash || '255,60,60', 0.8); impactAt(0.02); shakeAt(0.02, 0.4, 0.02);
  if (o.lines !== false) lines(0.5, o.linesColor || '255,160,160');
  return { from: [0, 1.6, 3.0], to: [0, 1.6, 2.5], look: [0, 1.6, -1.2], fov: 46 };
}
// Gyokko : démon qui sort d'un vase
function gyokko(S, x = 0, y = 0, z = 0, s = 1) {
  const m = texPlane(S, 'gyokko', 2.4 * s, 3.2 * s, (g, w, h) => {
    g.lineJoin = 'round'; g.lineCap = 'round'; const ink = '#141016';
    // vase
    g.beginPath(); g.moveTo(170, 1000); g.bezierCurveTo(60, 900, 80, 700, 200, 640); g.lineTo(200, 600); g.lineTo(568, 600); g.lineTo(568, 640); g.bezierCurveTo(688, 700, 708, 900, 598, 1000); g.closePath();
    g.fillStyle = '#F4F0E8'; g.fill(); g.lineWidth = 12; g.strokeStyle = ink; g.stroke();
    g.save(); g.clip(); g.strokeStyle = '#2A5AB0'; g.lineWidth = 14; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(384, 820, 60 + k * 55, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.restore();
    // corps
    g.beginPath(); g.moveTo(270, 610); g.bezierCurveTo(250, 420, 260, 300, 330, 220); g.bezierCurveTo(360, 120, 420, 120, 450, 220); g.bezierCurveTo(520, 300, 520, 420, 500, 610); g.closePath();
    g.fillStyle = '#E8E0F0'; g.fill(); g.lineWidth = 10; g.strokeStyle = ink; g.stroke();
    // nageoires / bras
    for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(384 + s2 * 100, 420); g.quadraticCurveTo(384 + s2 * 260, 360, 384 + s2 * 300, 470); g.quadraticCurveTo(384 + s2 * 200, 470, 384 + s2 * 110, 500); g.closePath(); g.fillStyle = '#B8A8E0'; g.fill(); g.lineWidth = 8; g.stroke(); }
    // bouches à la place des yeux
    for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(384 + s2 * 48, 250, 30, 16, 0, 0, 7); g.fillStyle = '#5A1A3A'; g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#FFF'; for (let k = 0; k < 4; k++) g.fillRect(384 + s2 * 48 - 20 + k * 10, 240, 6, 8); }
    // yeux à la place de la bouche et du front
    for (const [ex, ey, r, kj] of [[384, 340, 26, '伍'], [384, 175, 20, '上']]) { g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fillStyle = '#F2D040'; g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = ink; g.font = `900 ${r * 1.3}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kj, ex, ey + 2); }
    // petites bouches sur le corps
    for (const [ex, ey] of [[330, 470], [440, 520]]) { g.beginPath(); g.ellipse(ex, ey, 16, 8, 0, 0, 7); g.fillStyle = '#5A1A3A'; g.fill(); g.lineWidth = 4; g.stroke(); }
  }, { x, y: y + 1.6 * s, z, pw: 768, ph: 1024, alphaTest: 0.2 });
  return m;
}
function fish(S, n = 10, c = [0, 1.2, 0]) {
  const r = rng(4);
  for (let i = 0; i < n; i++) { const f = texPlane(S, 'fish', 0.35, 0.18, (g, w, h) => { g.beginPath(); g.ellipse(200, 128, 150, 70, 0, 0, 7); g.fillStyle = '#F28A4A'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#141016'; g.stroke(); g.beginPath(); g.moveTo(340, 128); g.lineTo(500, 40); g.lineTo(500, 216); g.closePath(); g.fillStyle = '#F2B07A'; g.fill(); g.stroke(); g.beginPath(); g.arc(120, 110, 18, 0, 7); g.fillStyle = '#141016'; g.fill(); }, { pw: 512, ph: 256 });
    const a0 = r() * 6.28, R = 0.6 + r() * 0.5, yy = c[1] - 0.4 + r() * 1.2, sp = 1 + r(); onUpdate(lt => { const a = a0 + lt * sp; f.position.set(c[0] + Math.cos(a) * R, yy, c[2] + Math.sin(a) * R * 0.6); f.scale.x = Math.sin(a) > 0 ? 1 : -1; }); }
}
function bubble(S, x = 0, y = 1.1, z = 0, r = 1.05) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshStandardMaterial({ color: '#5AB8F0', transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  m.position.set(x, y, z); S.add(m); onUpdate(lt => { m.scale.set(1 + 0.03 * Math.sin(lt * 4), 1 + 0.03 * Math.cos(lt * 3.3), 1); });
  particles(S, { n: 60, box: [1.4, 2, 0.6], center: [x, y - 1, z + 0.3], color: '#E0F6FF', size: 0.05, vel: [0, 0.5, 0], wobble: 0.15 });
  glowSprite(S, '#6AC8FF', 3, x, y, z - 0.2, 0.35);
  return m;
}
function blade(S, color = '#BFF4E4', glow = '#7FFFE0', o = {}) {
  const m = texPlane(S, 'blade' + color, 3.2, 0.32, (g, w, h) => {
    g.save(); g.shadowColor = glow; g.shadowBlur = 30; g.beginPath(); g.moveTo(240, 40); g.lineTo(980, 50); g.lineTo(1010, 64); g.lineTo(980, 84); g.lineTo(240, 88); g.closePath(); g.fillStyle = color; g.fill(); g.restore();
    g.lineWidth = 6; g.strokeStyle = '#141016'; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(260, 52, 700, 8);
    g.fillStyle = '#C9A23C'; g.fillRect(200, 26, 40, 76); g.strokeRect(200, 26, 40, 76); g.fillStyle = '#1A1A22'; g.fillRect(20, 46, 180, 36); g.strokeRect(20, 46, 180, 36);
  }, { x: o.x || 0, y: o.y || 1.5, z: o.z || 0, pw: 1024, ph: 128 });
  m.rotation.z = o.rz ?? 0.25; glowSprite(S, glow, 2.5, (o.x || 0) + 0.4, o.y || 1.5, (o.z || 0) - 0.05, 0.5);
  return m;
}
function ash(S, x = 0, z = 0, color = '#2A2228', n = 400) { return particles(S, { n, box: [1.1, 2.2, 0.3], center: [x, 0, z], color, size: 0.05, vel: [0.4, 0.5, 0], wobble: 0.3, additive: false, opacity: 0.9 }); }
const MIST = '200,240,235';

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.mist(S); bigText(S, '霞柱', { y: 3.3, z: -2.5, w: 3.4, fs: 300, serif: true, color: '#E8FFF8', glow: '#7FFFE0', stroke: '#0A2A2A' }); C(S, 'muichiro', { expr: 'blank', pose: 'sword', h: 1.85 }); setBloom(0.8, 0.5, 0.85); return { from: [0, 0.4, 3.4], to: [0, 0.5, 3.0], look: [0, 1.8, 0], fov: 50 }; } },
  { t: 0.68, build(S) { ENV.mist(S); C(S, 'muichiro', { expr: 'blank', res: 4, h: 1.85 }); return cuIn(0, 0, 1.5, 1.32); } },
  { t: 1.51, build(S) { ENV.mist(S, { top: '#2A3A40', bottom: '#5A7A80' }); C(S, 'muichiro', { expr: 'determined', pose: 'sword', h: 1.85, x: -0.3 }); onUpdate(lt => { overlay.slash = clamp((lt - 0.15) / 0.18, 0, 1) * (lt < 0.6 ? 1 : 0); }); flashAt(0.2, 0.3, MIST); impactAt(0.2); shakeAt(0.2, 0.4, 0.03); lines(0.7, MIST); return { from: [0.4, 1.2, 3.2], to: [0.3, 1.2, 2.8], look: [0, 1.1, 0], fov: 44 }; } },
  { t: 2.17, build(S) { ENV.mountain(S, { cab: false }); bigText(S, '2 MOIS', { y: 3.0, z: -3, w: 2.6, fs: 210, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); C(S, 'muichiro', { expr: 'neutral', pose: 'sword', h: 1.85 }); impactAt(0.05); flashAt(0.05, 0.3, '255,230,150', 0.6); return { from: [0, 1.4, 4.2], to: [0, 1.5, 3.6], look: [0, 1.7, 0], fov: 46 }; } },
  { t: 3.36, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A3A34', light: '#BFFFF0' }); blade(S); lines(0.8, MIST); setBloom(1.0, 0.5, 0.7); return { from: [-0.8, 1.5, 2.2], to: [0.6, 1.5, 1.9], look: [0.3, 1.5, 0], fov: 42 }; } },
  { t: 5.01, build(S) { ENV.mist(S, { op: 0.35 }); C(S, 'muichiro', { expr: 'blank', h: 1.85 }); tintC('200,210,215', 0.3); return { from: [0, 1.3, 4.0], to: [0, 1.3, 3.2], look: [0, 1.1, 0], fov: 44 }; } },
  { t: 6.11, build(S) { return eyeShot(S, { blank: true, mist: true, bottom: '#C8D8DC', top: '#FFFFFF' }); } },
  { t: 6.82, build(S) { ENV.mist(S, { op: 0.35 }); const y = K(S, 'yuichiro', { expr: 'cold', x: 0.4, z: -1 }); fadeOut(y, 0.3, 1.0); C(S, 'muichiro', { x: -0.6, z: 0.8, back: true, h: 1.85 }); return { from: [-0.5, 1.3, 3.6], to: [-0.3, 1.3, 3.0], look: [0.3, 1.0, -1], fov: 44 }; } },
  // ===== LES JUMEAUX
  { t: 8.49, build(S) { ENV.void(S, { top: '#04100E', bottom: '#1A4A44', light: '#BFFFF0' }); bigText(S, '時透無一郎', { y: 2.2, z: -1.5, w: 1.8, fs: 160, color: '#E8FFF8', glow: '#7FFFE0', stroke: '#0A1A1A', serif: true }); bigText(S, 'MUICHIRO', { y: 1.4, z: -1.2, w: 1.6, fs: 165, color: '#7FFFE0', glow: '#2AD8B0', stroke: '#002A20' }); flashAt(0, 0.4); impactAt(0.02); shakeAt(0.02, 0.4, 0.02); return { from: [0, 1.7, 3.2], to: [0, 1.7, 2.6], look: [0, 1.7, -1.3], fov: 46 }; } },
  { t: 9.82, build(S) { ENV.mountain(S); K(S, 'muichiroKid', { x: -0.45, expr: 'smile' }); K(S, 'yuichiro', { x: 0.45, expr: 'neutral' }); return { from: [0, 1.1, 3.6], to: [0, 1.1, 3.0], look: [0, 1.0, 0], fov: 44 }; } },
  { t: 10.64, build(S) { ENV.mountain(S); K(S, 'yuichiro', { expr: 'cold', res: 4 }); flashAt(0, 0.2, '220,255,250', 0.4); return kcuIn(); } },
  { t: 11.58, build(S) { ENV.mountain(S, { mood: 'sunset' }); C(S, 'woodcutter', { x: -0.3, expr: 'smile', pose: 'fist' }); K(S, 'muichiroKid', { x: 0.6, z: 0.3, expr: 'smile' }); K(S, 'yuichiro', { x: 1.1, z: 0.1, expr: 'smile' }); return { from: [0.3, 1.3, 4.0], to: [0.3, 1.3, 3.4], look: [0.3, 1.1, 0], fov: 44 }; } },
  { t: 12.94, build(S) { ENV.storm(S, { bolt: 0.35 }); flashAt(0.35, 0.25, '230,240,255', 0.9); impactAt(0.36); shakeAt(0.36, 0.3, 0.02); return { from: [0, 1.6, 6], to: [0, 2.0, 5], look: [0, 4, -20], fov: 50 }; } },
  { t: 14.0, build(S) { ENV.storm(S, { bolt: 1.2 }); const w = C(S, 'woodcutter', { back: true, z: 1 }); walk(w, -1.2, 0, 6); flashAt(1.2, 0.25, '230,240,255', 0.7); return { from: [0, 1.4, 4.2], to: [0, 1.4, 4.0], look: [0, 1.2, -2], fov: 46 }; } },
  { t: 15.43, build(S) { ENV.room(S, { mood: 'dark' }); lyingMesh(S, 'motherDS', { expr: 'pained', size: 2.0, z: 0.2 }); ENV.candle(S, 1.2, 0, -0.6); return { from: [0, 2.4, 2.2], to: [0, 2.2, 1.8], look: [0, 0.4, 0], fov: 44 }; } },
  { t: 16.41, build(S) { ENV.storm(S, { cliff: true, bolt: 0.25 }); const w = C(S, 'woodcutter', { expr: 'shock', pose: 'up', z: -1, y: 0 }); onUpdate(lt => { const k = Math.max(0, lt - 0.2); w.position.y = -6 * k * k; w.rotation.z = k * 2; }); flashAt(0.25, 0.25, '230,240,255', 0.8); shakeAt(0.25, 0.5, 0.04); return { from: [0.5, 1.0, 3.0], to: [0.5, 0.2, 2.8], look: [0, -1, -1], fov: 50 }; } },
  { t: 17.71, build(S) { ENV.room(S, { mood: 'dark' }); lyingMesh(S, 'motherDS', { expr: 'closed', size: 2.0, z: 0.2 }); const g = glowSprite(S, '#FFB25A', 0.9, 1.2, 0.38, -0.6, 0.9); onUpdate(lt => { g.material.opacity = 0.9 * (1 - clamp((lt - 0.5) / 0.3, 0, 1)); overlay.tint = clamp(lt / 0.8, 0, 0.5); overlay.tintColor = '120,120,140'; }); return { from: [0, 2.0, 2.0], to: [0, 2.1, 2.3], look: [0, 0.4, 0], fov: 44 }; } },
  { t: 18.53, build(S) { ENV.room(S, { mood: 'dark' }); K(S, 'muichiroKid', { expr: 'cry', res: 4 }); tintC('90,110,150', 0.3); return kcu(); } },
  { t: 19.54, build(S) { ENV.mountain(S, { mood: 'sunset' }); K(S, 'muichiroKid', { x: -0.3, z: -2, back: true }); K(S, 'yuichiro', { x: 0.3, z: -2, back: true }); return { from: [0, 1.4, 2.5], to: [0, 1.8, 4.5], look: [0.5, 1.2, -4], fov: 46 }; } },
  { t: 21.45, build(S) { ENV.mountain(S, { mood: 'sunset', cx: 0, cz: -6 }); return { from: [0, 3.0, 6], to: [0, 5.0, 10], look: [0, 1.5, -6], fov: 50 }; } },
  // ===== MUICHIRO DOUX / YUICHIRO FROID
  { t: 23.4, build(S) { ENV.mountain(S); K(S, 'muichiroKid', { expr: 'smile', res: 4 }); particles(S, { n: 80, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFB8D0', size: 0.08, vel: [0.15, -0.2, 0], wobble: 0.4, tex: 'petal', additive: false }); setBloom(0.6, 0.6, 0.95); return kcu(); } },
  { t: 24.54, build(S) { ENV.mountain(S); K(S, 'muichiroKid', { x: -0.4, expr: 'smile', pose: 'reach' }); C(S, 'villagerW', { x: 0.6, z: -0.3, expr: 'smile', pose: 'hold' }); return { from: [0, 1.2, 3.4], to: [0, 1.2, 2.9], look: [0, 1.0, 0], fov: 44 }; } },
  { t: 25.89, build(S) { ENV.void(S, { top: '#04081A', bottom: '#1A2A5A', light: '#A8C0FF', snow: true }); K(S, 'yuichiro', { expr: 'cold', pose: 'fists' }); tintC('60,90,180', 0.25); return { from: [0.6, 0.5, 2.8], to: [0.3, 0.6, 2.4], look: [0, 1.1, 0], fov: 42 }; } },
  { t: 27.44, build(S) { ENV.mountain(S); K(S, 'yuichiro', { x: 0.45, expr: 'angry', pose: 'punch', flip: true, face: -0.5 }); K(S, 'muichiroKid', { x: -0.45, expr: 'sad', face: 0.5 }); return { from: [0, 1.2, 2.8], to: [0, 1.2, 2.4], look: [0, 1.15, 0], fov: 42 }; } },
  { t: 28.35, build(S) { return kanjiShot(S, '無'); } },
  { t: 29.37, build(S) { ENV.void(S, { top: '#100000', bottom: '#4A0808', light: '#FF9080' }); K(S, 'muichiroKid', { expr: 'sad', res: 4 }); shakeAt(0.2, 0.3, 0.01); return kcuIn(); } },
  { t: 30.09, build(S) { const c = kanjiShot(S, 'BON À RIEN', { serif: false, fs: 140, w: 1.9 }); shakeAt(0.02, 0.6, 0.04); return c; } },
  { t: 30.62, build(S) { ENV.mountain(S, { cx: 0.2, cz: -3 }); const a = C(S, 'amane', { x: -2.5, z: 0.5, face: 0.9 }); walk(a, 0, 1.2, 5); return { from: [0, 1.4, 5], to: [0, 1.4, 4.4], look: [0, 1.2, -1], fov: 46 }; } },
  { t: 31.88, build(S) { ENV.mountain(S); C(S, 'amane', { expr: 'smile', res: 4 }); setBloom(0.8, 0.6, 0.9); particles(S, { n: 60, box: [3, 3, 2], center: [0, 0.4, 0], color: '#E8D8FF', size: 0.05, vel: [0, 0.2, 0], wobble: 0.3 }); return cu(0, 0, 1.25); } },
  { t: 33.31, build(S) { ENV.mountain(S); C(S, 'amane', { x: 0.7, expr: 'neutral', pose: 'hold', flip: true }); K(S, 'muichiroKid', { x: -0.3, z: 0.3, expr: 'shock' }); K(S, 'yuichiro', { x: -0.85, z: 0.1, expr: 'cold' }); return { from: [0, 1.3, 3.8], to: [0, 1.3, 3.2], look: [0, 1.1, 0], fov: 44 }; } },
  { t: 34.5, build(S) { ENV.void(S, { top: '#1A0A00', bottom: '#8A4A08', light: '#FFD090', embers: true }); C(S, 'slayer', { pose: 'sword', tint: '#2A1408', h: 2.3 }); glowSprite(S, '#FFB040', 6, 0, 2.2, -1.5, 0.8); lines(0.6, '255,210,140'); setBloom(1.0, 0.6, 0.7); flashAt(0, 0.3, '255,200,120', 0.6); return low(0, 0, 3.6); } },
  { t: 35.78, build(S) { ENV.mountain(S, { mood: 'sunset', cab: false }); crowd(S, ['slayer', 'tanjiro', 'rengoku'], 9, { w: 5, z0: -1, d: 4, expr: 'determined', pose: 'sword', seed: 6 }); tintC('255,180,120', 0.2); return { from: [0, 1.2, 4.8], to: [0, 1.4, 4.0], look: [0, 1.2, -2], fov: 46 }; } },
  { t: 37.42, build(S) { ENV.mountain(S); K(S, 'yuichiro', { expr: 'scream', pose: 'up', res: 4 }); shakeAt(0.1, 0.6, 0.025); lines(0.6); return kcuIn(0, 0, 1.6); } },
  { t: 38.17, build(S) { ENV.mountain(S, { mood: 'sunset' }); const a = C(S, 'amane', { z: -1, back: true }); walk(a, -0.8, 0, 5); K(S, 'yuichiro', { x: -0.7, z: 0.9, back: true }); return { from: [-0.6, 1.3, 3.6], to: [-0.6, 1.3, 3.3], look: [0, 1.1, -2], fov: 44 }; } },
  { t: 39.17, build(S) { ENV.void(S, { top: '#04081A', bottom: '#1A2A5A', light: '#A8C0FF' }); K(S, 'yuichiro', { expr: 'cold', res: 4 }); tintC('60,90,180', 0.3); return kcu(0, 0, 1.15); } },
  { t: 40.09, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0408', light: '#FF9080', embers: true }); K(S, 'yuichiro', { back: true, z: 0.5 }); bigText(S, 'POUR RIEN', { y: 2.6, z: -2, w: 2.2, fs: 150, serif: false }); impactAt(0.4); shakeAt(0.4, 0.3, 0.02); return { from: [0, 1.4, 3.6], to: [0, 1.5, 3.0], look: [0, 1.7, -2], fov: 46 }; } },
  // ===== LA NUIT
  { t: 41.23, build(S) { ENV.mountain(S, { night: true, open: true, cx: 0, cz: -3 }); return { from: [0, 1.4, 6], to: [0, 1.4, 4.6], look: [0, 1.0, -3], fov: 46 }; } },
  { t: 42.0, build(S) { ENV.room(S, { mood: 'dark' }); lyingMesh(S, 'muichiroKid', { x: -0.55, size: 1.6 }); lyingMesh(S, 'yuichiro', { x: 0.55, size: 1.6 }); return { from: [0, 2.6, 2.2], to: [0, 2.4, 1.9], look: [0, 0.3, 0], fov: 46 }; } },
  { t: 43.36, build(S) { ENV.mountain(S, { night: true, cab: false }); const d = C(S, 'demon', { expr: 'evil', h: 2.4, tint: '#2A1418', z: -0.5 }); glowSprite(S, '#FFB020', 0.3, -0.18, 1.78, -0.45, 0.9); glowSprite(S, '#FFB020', 0.3, 0.18, 1.78, -0.45, 0.9); walk(d, 0.5, 0, 4); flashAt(0.3, 0.3, '255,60,40', 0.6); return { from: [0, 1.0, 3.6], to: [0, 1.0, 3.2], look: [0, 1.6, 0], fov: 46 }; } },
  { t: 44.41, build(S) { ENV.room(S, { mood: 'red' }); K(S, 'yuichiroHurt', { expr: 'scream' }); C(S, 'demon', { x: 0.9, z: -0.6, expr: 'evil', pose: 'punch', flip: true, tint: '#5A2A2A' }); impactAt(0.55); flashAt(0.55, 0.4, '255,20,20'); shakeAt(0.55, 0.6, 0.06); return { from: [0, 1.3, 3.2], to: [0, 1.3, 2.8], look: [0.2, 1.1, 0], fov: 44 }; } },
  { t: 45.3, build(S) { ENV.void(S, { top: '#100000', bottom: '#5A0606', light: '#FF9080' }); K(S, 'yuichiroHurt', { expr: 'pained', res: 4 }); tintC('255,40,40', 0.3); return kcu(); } },
  { t: 46.16, build(S) { return eyeShot(S, { swapAt: 0.35, bottom: '#3A0408' }); } },
  { t: 46.76, build(S) { ENV.void(S, { top: '#100000', bottom: '#8A0A08', light: '#FF9080', embers: true }); K(S, 'muichiroKid', { expr: 'scream', pose: 'fists', res: 4 }); lines(0.9, '255,160,160'); shakeAt(0, 0.8, 0.03); flashAt(0, 0.3, '255,40,40'); ring(S, 0, 1.2, -0.1, 0.05, '#FF3030', 3); return kcuIn(0, 0, 1.6); } },
  { t: 47.89, build(S) { ENV.mountain(S, { night: true, cab: false }); tintC('255,40,40', 0.35); const a = K(S, 'muichiroKid', { x: -1.1, expr: 'angry', pose: 'punch', face: 0 }); const b = C(S, 'demon', { x: 1.0, expr: 'shock', flip: true, face: 0, tint: '#5A2A2A' }); onUpdate(lt => { const k = ease(clamp(lt / 0.3, 0, 1)); a.position.x = -1.1 + 0.7 * k; }); for (const t of [0.3, 0.7, 1.1]) { impactAt(t, 0.05); shakeAt(t, 0.25, 0.04); ring(S, 0.2, 1.1, 0.1, t, '#FF6040', 3); } lines(0.7); return { from: [0, 1.1, 3.2], to: [0, 1.1, 2.8], look: [0, 1.1, 0], fov: 46 }; } },
  { t: 48.62, build(S) { ENV.mountain(S, { mood: 'sunrise', cab: false }); glowSprite(S, '#FFE0A0', 20, 0, 2, -40, 0.9); tintC('255,180,120', 0.1); flashAt(0, 0.3, '255,230,180', 0.4); setBloom(0.5, 0.5, 0.95); return { from: [0, 1.0, 5], to: [0, 1.6, 4], look: [0, 2, -40], fov: 50 }; } },
  { t: 49.54, build(S) { ENV.mountain(S, { mood: 'sunrise', cab: false }); const d = C(S, 'demon', { expr: 'scream', tint: '#6A3A3A' }); fadeOut(d, 0.3, 1.0); ash(S, 0, 0, '#3A2A2A'); glowSprite(S, '#FFD080', 8, 0, 2, -6, 0.6); return { from: [0, 1.3, 3.4], to: [0, 1.3, 3.0], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 51.03, build(S) { ENV.mountain(S, { mood: 'sunrise', cab: false }); const m = K(S, 'muichiroKid', { x: -0.5, y: -0.55, expr: 'cry', pose: 'reach', face: 0.5 }); onUpdate(lt => { m.position.x = -0.5 + lt * 0.15; }); K(S, 'yuichiroHurt', { x: 0.55, y: -0.75, z: -0.3, expr: 'closed', face: -0.5, flip: true }); tintC('255,200,160', 0.12); return { from: [0, 0.9, 2.6], to: [0, 0.85, 2.3], look: [0, 0.6, 0], fov: 44 }; } },
  { t: 52.56, build(S) { ENV.mountain(S, { mood: 'sunrise', cab: false }); K(S, 'yuichiroHurt', { expr: 'pained', res: 4 }); tintC('255,200,160', 0.15); return kcu(); } },
  { t: 53.58, build(S) { ENV.whiteLight(S); K(S, 'yuichiro', { expr: 'peace', res: 4 }); setBloom(0.7, 0.6, 0.9); particles(S, { n: 80, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFE8B0', size: 0.05, vel: [0, 0.2, 0], wobble: 0.3 }); return kcuIn(0, 0, 1.3); } },
  { t: 54.65, build(S) { return kanjiShot(S, '無', { bottom: '#0A2A2A', light: '#BFFFF0', color: '#E8FFF8', glow: '#7FFFE0', stroke: '#002A20', flash: '200,255,240', linesColor: MIST }); } },
  { t: 56.34, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A3A34', light: '#BFFFF0' }); const a = bigText(S, '無', { y: 1.6, z: -1.2, w: 3.4, fs: 380, serif: true, color: '#E8FFF8', glow: '#7FFFE0', stroke: '#002A20' }); const b = bigText(S, '∞', { y: 1.6, z: -1.19, w: 3.4, fs: 420, serif: true, color: '#FF2A2A', glow: '#FF5A3A' }); showAt(a, 0, 0.62); showAt(b, 0.62); flashAt(0.62, 0.5, '255,255,255'); impactAt(0.62); shakeAt(0.62, 0.5, 0.03); lines(0.6, MIST); setBloom(1.0, 0.5, 0.7); return { from: [0, 1.6, 3.0], to: [0, 1.6, 2.4], look: [0, 1.6, -1.2], fov: 46 }; } },
  // ===== L'OUBLI
  { t: 58.18, build(S) { ENV.void(S, { top: '#000000', bottom: '#202020', light: '#FFFFFF' }); K(S, 'muichiroKid', { expr: 'shock', res: 4 }); impactAt(0.2); flashAt(0.2, 0.3); onUpdate(lt => { overlay.flash = Math.max(overlay.flash, clamp((lt - 0.6) / 0.8, 0, 1)); overlay.flashColor = '255,255,255'; }); return kcuIn(0, 0, 1.4); } },
  { t: 59.78, build(S) { ENV.whiteLight(S); const a = K(S, 'muichiroKid', { x: -0.4, expr: 'smile' }), b = K(S, 'yuichiro', { x: 0.4, expr: 'smile' }); fadeOut(a, 0.3, 0.6); fadeOut(b, 0.1, 0.6); tintC('180,180,180', 0.4); return { from: [0, 1.2, 3.2], to: [0, 1.2, 2.8], look: [0, 1.1, 0], fov: 44, hand: 0.4 }; } },
  { t: 60.64, build(S) { ENV.whiteLight(S); const y = K(S, 'yuichiro', { expr: 'smileClosed', res: 4 }); fadeOut(y, 0.3, 0.6); onUpdate(lt => { overlay.tint = 0.5; overlay.tintColor = '150,150,150'; }); return kcu(0, 0, 1.2); } },
  // ===== LE PILIER DE LA BRUME
  { t: 61.71, build(S) { ENV.mist(S); bigText(S, '霞柱', { y: 2.7, z: -3, w: 3.6, fs: 300, serif: true, color: '#E8FFF8', glow: '#7FFFE0', stroke: '#0A2A2A' }); C(S, 'muichiro', { expr: 'blank', pose: 'sword', h: 1.85 }); flashAt(0, 0.3, MIST, 0.6); impactAt(0.02); return { from: [0, 1.2, 4.0], to: [0, 1.3, 3.2], look: [0, 1.6, 0], fov: 46 }; } },
  { t: 63.4, build(S) { ENV.mist(S); C(S, 'muichiro', { expr: 'blank', res: 4, h: 1.85 }); return cu(0, 0, 1.2, 1.32); } },
  { t: 64.04, build(S) { ENV.mountain(S, { cab: false }); C(S, 'muichiro', { back: true, z: 1.5, h: 1.85 }); for (const [x, y] of [[-6, 9], [3, 11], [8, 8]]) { const g = glowSprite(S, '#FFFFFF', 7, x, y, -20, 0.6); g.material.blending = THREE.NormalBlending; } return { from: [0, 0.9, 4], to: [0, 0.9, 3.6], look: [0, 6, -20], fov: 52 }; } },
  { t: 64.7, build(S) { ENV.mist(S, { op: 0.3 }); C(S, 'muichiro', { expr: 'blank', h: 1.85, face: 0.5 }); particles(S, { n: 40, box: [3, 3, 2], center: [0, 0.6, 0], color: '#FFFFFF', size: 0.1, vel: [0.3, 0.1, 0], wobble: 0.4, tex: 'petal', additive: false }); return { from: [0.6, 1.4, 2.4], to: [0.5, 1.4, 2.0], look: [0, 1.4, 0], fov: 42 }; } },
  { t: 66.21, build(S) { ENV.village(S); C(S, 'muichiro', { expr: 'neutral', z: 1, h: 1.85 }); return { from: [0, 1.6, 6], to: [0, 1.5, 4.6], look: [0, 1.4, -4], fov: 48 }; } },
  // ===== GYOKKO
  { t: 67.77, build(S) { ENV.void(S, { top: '#04081A', bottom: '#1A2A5A', light: '#A8C0FF' }); gyokko(S, 0, 0, -0.5); flashAt(0, 0.3, '160,200,255', 0.7); impactAt(0.02); shakeAt(0.02, 0.4, 0.03); return { from: [0, 1.0, 4.2], to: [0, 1.2, 3.6], look: [0, 1.8, 0], fov: 48 }; } },
  { t: 68.68, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0408', light: '#FF9080' }); bigText(S, '上弦 伍', { y: 2.9, z: -1.5, w: 2.0, fs: 200, serif: true }); gyokko(S, 0, -0.6, -0.8, 0.9); lines(0.5, '255,160,160'); return { from: [0, 2.2, 3.6], to: [0, 2.3, 3.1], look: [0, 2.2, 0], fov: 46 }; } },
  { t: 69.74, build(S) { ENV.void(S, { top: '#000814', bottom: '#0A2A5A', light: '#8AC8FF' }); C(S, 'muichiro', { expr: 'pained', pose: 'up', h: 1.85, y: 0.15 }); bubble(S, 0, 1.0, 0, 1.1); fish(S, 8, [0, 1.0, 0]); tintC('60,120,220', 0.25); return { from: [0, 1.2, 4.0], to: [0, 1.1, 3.4], look: [0, 1.0, 0], fov: 46 }; } },
  { t: 71.03, build(S) { ENV.void(S, { top: '#000814', bottom: '#0A2A5A', light: '#8AC8FF' }); C(S, 'muichiro', { expr: 'pained', res: 4, h: 1.85 }); bubble(S, 0, 1.4, 0, 0.75); tintC('40,100,220', 0.35); onUpdate(lt => { overlay.fade = clamp((lt - 0.6) / 0.5, 0, 0.7); }); return cu(0, 0, 1.25, 1.32); } },
  { t: 72.14, build(S) { const c = eyeShot(S, { open: 0.1, glow: true, bottom: '#0A3A34' }); onUpdate(lt => { overlay.fade = 1 - clamp(lt / 0.3, 0, 1); }); return c; } },
  { t: 72.77, build(S) { ENV.mountain(S, { mood: 'sunset' }); K(S, 'muichiroKid', { x: -0.4, expr: 'smile' }); K(S, 'yuichiro', { x: 0.4, expr: 'smileClosed' }); tintC('255,210,170', 0.25); setBloom(0.8, 0.6, 0.85); flashAt(0, 0.4, '255,255,255', 0.8); return { from: [0, 1.1, 3.4], to: [0, 1.1, 2.9], look: [0, 1.0, 0], fov: 44, hand: 0.5 }; } },
  { t: 73.85, build(S) { ENV.whiteLight(S); K(S, 'yuichiro', { expr: 'smile', res: 4 }); setBloom(0.7, 0.6, 0.9); return kcu(0, 0, 1.15); } },
  { t: 74.98, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A3A34', light: '#BFFFF0', embers: false }); const a = C(S, 'muichiro', { expr: 'shock', res: 4, h: 1.85 }); const b = C(S, 'muichiroMark', { expr: 'determined', res: 4, h: 1.85, z: 0.002 }); showAt(a, 0, 0.75); showAt(b, 0.75); flashAt(0.75, 0.4, MIST); impactAt(0.75); shakeAt(0.75, 0.4, 0.015); lines(0.7, MIST, 0.75); setBloom(0.5, 0.5, 0.92); return cuIn(0, 0, 1.6, 1.32); } },
  { t: 76.5, build(S) { ENV.mist(S, { top: '#0A2A2A', bottom: '#3A7A70' }); C(S, 'muichiroMark', { expr: 'angry', pose: 'sword', h: 1.85 }); glowSprite(S, '#7FFFE0', 3, 0, 1.2, -0.6, 0.35); lines(0.8, MIST); setBloom(0.6, 0.5, 0.9); return low(0, 0, 3.0); } },
  { t: 77.45, build(S) { ENV.void(S, { top: '#04081A', bottom: '#1A2A5A', light: '#A8C0FF' }); const g = gyokko(S, 0, 0, -0.5); onUpdate(lt => { overlay.slash = clamp((lt - 0.1) / 0.15, 0, 1) * (lt < 0.5 ? 1 : 0); }); impactAt(0.25); flashAt(0.25, 0.4, MIST); shakeAt(0.25, 0.6, 0.05); onUpdate(lt => { const k = clamp((lt - 0.3) / 0.6, 0, 1); g.position.x = k * 0.4; g.rotation.z = -k * 0.5; g.position.y = 1.6 - k * 0.8; }); fadeOut(g, 0.5, 0.5); ash(S, 0, -0.5, '#B8A8E0'); return { from: [0, 1.4, 4.0], to: [0, 1.4, 3.6], look: [0, 1.6, 0], fov: 48 }; } },
  // ===== KOKUSHIBO
  { t: 78.86, build(S) { ENV.infinity(S); return { from: [0, 4, 8], to: [0, 2.5, 4], look: [0, 0, -20], fov: 52 }; } },
  { t: 80.36, build(S) { ENV.infinity(S); C(S, 'kokushibo', { expr: 'cold', pose: 'sword', h: 2.2 }); flashAt(0.75, 0.3, '200,80,160', 0.6); impactAt(0.77); shakeAt(0.77, 0.4, 0.03); return low(0, 0, 3.4); } },
  { t: 81.77, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0420', light: '#D080FF' }); flashAt(0, 0.3, '200,80,255', 0.6); impactAt(0.02); C(S, 'kokushibo', { expr: 'cold', res: 4, h: 2.2 }); lines(0.6, '220,140,255'); return cuIn(0, 0, 1.7, 1.56); } },
  { t: 83.14, build(S) { ENV.void(S, { top: '#000000', bottom: '#4A0408', light: '#FF8080' }); C(S, 'muzan', { expr: 'cold', res: 4 }); tintC('255,40,40', 0.2); return cu(0, 0, 1.25); } },
  { t: 84.33, build(S) { ENV.infinity(S); C(S, 'kokushibo', { x: 0.6, expr: 'cold', h: 2.2, flip: true, face: -0.4 }); C(S, 'muichiroMark', { x: -0.6, expr: 'determined', pose: 'sword', h: 1.85, face: 0.4 }); return { from: [0, 1.4, 4.2], to: [0, 1.4, 3.6], look: [0, 1.3, 0], fov: 44 }; } },
  { t: 85.33, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0430', light: '#D0A0FF', embers: true }); const k = C(S, 'kokushibo', { z: -1.2, expr: 'cold', h: 2.6, opacity: 0.5 }); C(S, 'muichiroMark', { expr: 'shock', h: 1.85, z: 0.5 }); tintC('140,60,200', 0.2); return { from: [0, 1.4, 3.6], to: [0, 1.5, 3.0], look: [0, 1.4, 0], fov: 44 }; } },
  { t: 86.89, build(S) { ENV.infinity(S); C(S, 'kokushibo', { expr: 'angry', pose: 'sword', h: 2.2 }); onUpdate(lt => { overlay.slash = clamp((lt - 0.45) / 0.15, 0, 1) * (lt < 0.9 ? 1 : 0); }); flashAt(0.55, 0.3, '200,80,255'); impactAt(0.55); shakeAt(0.55, 0.4, 0.04); lines(0.6, '220,140,255', 0.5); return { from: [0, 1.4, 3.2], to: [0, 1.5, 2.8], look: [0, 1.4, 0], fov: 44 }; } },
  { t: 87.59, build(S) { ENV.void(S, { top: '#100000', bottom: '#5A0606', light: '#FF9080' }); C(S, 'muichiroArm', { expr: 'pained', h: 1.85 }); impactAt(0.05); flashAt(0.05, 0.4, '255,20,20'); shakeAt(0.05, 0.5, 0.04); tintC('255,40,40', 0.3); return { from: [0, 1.3, 3.0], to: [0, 1.3, 2.6], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 88.2, build(S) { ENV.infinity(S); box(S, 0.5, 6, 0.5, M.lam('#3A2418'), 0, 3, -0.35); C(S, 'muichiroArm', { expr: 'pained', h: 1.85, y: 0.4 }); blade(S, '#7A2A5A', '#C040A0', { x: 0.4, y: 1.45, z: 0.05, rz: 0.05 }); impactAt(0.15); shakeAt(0.15, 0.4, 0.03); return { from: [0, 1.4, 3.2], to: [0, 1.45, 2.7], look: [0, 1.4, 0], fov: 44 }; } },
  { t: 90.06, build(S) { ENV.infinity(S); C(S, 'muichiroArm', { expr: 'determined', res: 4, h: 1.85 }); lines(0.7, MIST, 0.5); flashAt(0.6, 0.3, MIST, 0.6); return cuIn(0, 0, 1.6, 1.32); } },
  { t: 91.41, build(S) { ENV.infinity(S); const m = C(S, 'muichiroArm', { x: -1.2, expr: 'angry', pose: 'sword', h: 1.85, face: 0 }); C(S, 'kokushibo', { x: 0.7, expr: 'shock', h: 2.2, flip: true, face: 0 }); onUpdate(lt => { m.position.x = -1.2 + ease(clamp(lt / 0.3, 0, 1)) * 1.4; }); impactAt(0.32); flashAt(0.32, 0.4); shakeAt(0.32, 0.6, 0.05); ring(S, 0.3, 1.2, 0.1, 0.32, '#7FFFE0', 4); lines(0.8, MIST); return { from: [0, 1.2, 3.6], to: [0, 1.2, 3.2], look: [0, 1.2, 0], fov: 46 }; } },
  { t: 92.8, build(S) { ENV.void(S, { top: '#000000', bottom: '#3A0408', light: '#FF8070' }); const a = blade(S); const b = blade(S, '#FF3A3A', '#FF2020'); b.position.z = 0.002; showAt(a, 0, 0.4); showAt(b, 0.4); flashAt(0.4, 0.4, '255,40,40'); impactAt(0.4); shakeAt(0.4, 0.4, 0.02); lines(0.6, '255,140,140', 0.4); setBloom(1.2, 0.6, 0.6); return { from: [-0.6, 1.5, 2.2], to: [0.4, 1.5, 1.9], look: [0.3, 1.5, 0], fov: 42 }; } },
  { t: 93.96, build(S) { ENV.void(S, { top: '#100000', bottom: '#8A0A08', light: '#FF9080', embers: true }); C(S, 'muichiroArm', { expr: 'scream', res: 4, h: 1.85 }); lines(0.9, '255,160,160'); shakeAt(0, 1.2, 0.025); tintC('255,40,40', 0.25); return cuIn(0, 0, 1.6, 1.32); } },
  { t: 95.94, build(S) { ENV.infinity(S); const k = C(S, 'kokushibo', { expr: 'closed', h: 2.2 }); fadeOut(k, 0.2, 0.8); ash(S, 0, 0, '#2A1A2A', 500); flashAt(0.1, 0.3, '200,80,255', 0.5); return { from: [0, 1.4, 3.6], to: [0, 1.4, 3.2], look: [0, 1.3, 0], fov: 44 }; } },
  { t: 97.1, build(S) { ENV.void(S, { top: '#000000', bottom: '#202020', light: '#FFFFFF' }); C(S, 'muichiroMark', { expr: 'closed', res: 4, h: 1.85 }); onUpdate(lt => { overlay.tint = 0.6; overlay.tintColor = '140,140,140'; }); return { from: [0, 1.48, 1.2], to: [0, 1.48, 1.6], look: [0, 1.47, 0], fov: 38, hand: 0.3 }; } },
  { t: 98.24, build(S) { const c = kanjiShot(S, '14 ANS', { serif: false, fs: 210, w: 1.8, color: '#FFFFFF', glow: '#BFFFF0', stroke: '#0A1A1A', bottom: '#0A1A1A', light: '#FFFFFF', flash: '255,255,255', lines: false }); fadeEnd(0.8, 0.4, 1); return c; } },
  // ===== L'AU-DELÀ
  { t: 99.47, build(S) { ENV.afterMist(S); K(S, 'yuichiro', { z: -2, expr: 'sad' }); C(S, 'muichiro', { x: -0.7, z: 1, back: true, h: 1.85 }); onUpdate(lt => { overlay.fade = 1 - clamp(lt / 0.4, 0, 1); }); setBloom(0.6, 0.5, 0.95); return { from: [-0.6, 1.4, 4.0], to: [-0.4, 1.4, 3.4], look: [0, 1.1, -2], fov: 44, hand: 0.4 }; } },
  { t: 100.64, build(S) { ENV.afterMist(S); K(S, 'yuichiro', { expr: 'cry', res: 4 }); setBloom(0.6, 0.5, 0.95); return kcuIn(0, 0, 1.3); } },
  { t: 101.95, build(S) { ENV.afterMist(S); K(S, 'yuichiro', { expr: 'cry', pose: 'fists', res: 4 }); shakeAt(0, 0.4, 0.015); return kcu(0, 0, 1.15); } },
  { t: 103.0, build(S) { ENV.afterMist(S); K(S, 'yuichiro', { expr: 'cry', pose: 'up', res: 4 }); impactAt(0.05); shakeAt(0.05, 0.5, 0.025); lines(0.5); return kcuIn(0, 0, 1.6); } },
  { t: 104.27, build(S) { ENV.afterMist(S); C(S, 'muichiroMark', { expr: 'smile', res: 4, h: 1.85 }); setBloom(0.7, 0.6, 0.9); return cu(0, 0, 1.25, 1.32); } },
  { t: 105.43, build(S) { ENV.afterMist(S); K(S, 'muichiroKid', { expr: 'peace', res: 4 }); setBloom(0.7, 0.6, 0.9); return kcuIn(0, 0, 1.3); } },
  { t: 106.31, build(S) { ENV.afterMist(S); K(S, 'muichiroKid', { expr: 'smileClosed', res: 4 }); particles(S, { n: 120, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFB8D0', size: 0.08, vel: [0.15, -0.2, 0], wobble: 0.4, tex: 'petal', additive: false }); setBloom(0.9, 0.6, 0.85); return kcu(0, 0, 1.2); } },
  { t: 107.5, build(S) { ENV.afterMist(S); K(S, 'muichiroKid', { x: -0.22, expr: 'smileClosed', pose: 'hold', face: 0.6 }); K(S, 'yuichiro', { x: 0.22, expr: 'cry', pose: 'hold', flip: true, face: -0.6 }); setBloom(0.7, 0.6, 0.9); return { from: [0, 1.1, 2.6], to: [0, 1.1, 2.2], look: [0, 1.0, 0], fov: 42, hand: 0.4 }; } },
  { t: 108.6, build(S) { ENV.afterMist(S); const a = K(S, 'muichiroKid', { x: -0.3, back: true }), b = K(S, 'yuichiro', { x: 0.3, back: true }); walk(a, -0.6, 0, 6); walk(b, -0.6, 0, 6); setBloom(0.6, 0.5, 0.95); return { from: [0, 1.2, 3.0], to: [0, 1.3, 2.8], look: [0, 1.1, -4], fov: 46, hand: 0.4 }; } },
  { t: 109.43, build(S) { ENV.mist(S); bigText(S, '霞柱', { y: 2.6, z: -2.5, w: 3.4, fs: 300, serif: true, color: '#E8FFF8', glow: '#7FFFE0', stroke: '#0A2A2A' }); C(S, 'muichiroMark', { expr: 'smile', pose: 'sword', h: 1.85 }); fadeEnd(2.4, 0.6); return { from: [0, 1.3, 4.0], to: [0, 1.35, 3.3], look: [0, 1.3, 0], fov: 44, hand: 0.4 }; } },
];
export const END = 112.6;
