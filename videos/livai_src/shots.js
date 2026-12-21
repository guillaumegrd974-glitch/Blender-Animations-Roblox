// Livaï Ackerman (L'Attaque des Titans) : montage rapide (≈1 plan par seconde), même style qu'Isagi/Tokito
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh, rain } from './engine.js';
import { ENV, rockMesh, titan, steam, wall, house } from './envs_aot.js';
import { CHARS, specialEye, wingsEmblem } from './chars.js';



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
// gros plan d'œil (iris turquoise de Muichiro)
function eyeTex(iris, blank, glow) {
  return canvasTex('eyeT' + iris + blank + glow, 1024, 512, (g, w, h) => {
    g.fillStyle = '#F4E2D2'; g.fillRect(0, 0, w, h);
    const eye = () => { g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.bezierCurveTo(760, 470, 260, 470, 60, 270); g.closePath(); };
    eye(); g.fillStyle = '#FFFFFF'; g.fill(); g.save(); eye(); g.clip();
    const gr = g.createRadialGradient(512, 260, 20, 512, 260, 175); gr.addColorStop(0, '#E8FFF8'); gr.addColorStop(0.5, iris); gr.addColorStop(1, '#0E2A70');
    g.beginPath(); g.arc(512, 260, 175, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = '#0E3438'; g.stroke();
    g.beginPath(); g.arc(512, 260, 62, 0, 7); g.fillStyle = '#0A1416'; g.fill();
    g.beginPath(); g.arc(450, 196, 34, 0, 7); g.fillStyle = '#FFF'; g.fill();
    if (blank) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 0, w, h); }
    if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; const r2 = g.createRadialGradient(512, 260, 10, 512, 260, 220); r2.addColorStop(0, 'rgba(90,190,255,0.85)'); r2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r2; g.fillRect(0, 0, w, h); g.restore(); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 60, w, 60); g.restore();
    eye(); g.lineWidth = 14; g.strokeStyle = '#141016'; g.stroke();
    g.lineWidth = 26; g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.stroke();
  });
}
function eyeShot(S, o = {}) {
  ENV.void(S, { top: o.top || '#000000', bottom: o.bottom || '#0A1A3A', light: '#FFFFFF' });
  const skin = '#F4E2D2';
  const mk = (b, gl) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ map: eyeTex(o.iris || '#2A62D8', b, gl), toneMapped: false })); m.position.set(0, 1.5, 0); S.add(m); return m; };
  mk(!!o.blank, !!o.glow);
  if (o.swapAt) { const b = mk(false, true); b.position.z = 0.001; showAt(b, o.swapAt); flashAt(o.swapAt, 0.3, '120,200,255'); impactAt(o.swapAt); shakeAt(o.swapAt, 0.5, 0.01); }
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
// ----- spécifique Livaï
const dispCtr = (S, from, to, look, fov = 44, extra = {}) => ({ from, to, look, fov, ...extra });
const LH = 1.65, PH = 1.85, KH = 1.15;
const Lv = (S, name = 'levi', o = {}) => C(S, name, { h: LH, expr: 'cold', ...o });
const P = (S, name, o = {}) => C(S, name, { h: PH, ...o });
const K = (S, name = 'leviKid', o = {}) => C(S, name, { h: KH, ...o });
const lcu = (x = 0, z = 0, d = 1.1) => cu(x, z, d, 1.21);
const lcuIn = (x = 0, z = 0, d = 1.4) => cuIn(x, z, d, 1.21);
const pcu = (x = 0, z = 0, d = 1.2) => cu(x, z, d, 1.36);
const pcuIn = (x = 0, z = 0, d = 1.5) => cuIn(x, z, d, 1.36);
const kcu = (x = 0, z = 0, d = 0.9) => cu(x, z, d, 0.85);
const kcuIn = (x = 0, z = 0, d = 1.1) => cuIn(x, z, d, 0.85);
const RED = '255,70,60', STEAM = '240,240,235';
function fly(S, name, from, to, o = {}) {
  const h = o.h || LH;
  const m = C(S, name, { h, expr: o.expr || 'fierce', pose: o.pose || 'wide', bob: false, flip: o.flip, back: o.back, tint: o.tint });
  const t0 = o.t0 || 0, dur = o.dur || 1, arc = o.arc ?? 0.6;
  let wire = null, pos = null;
  if (o.wire) { pos = new Float32Array(12); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); wire = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: o.wireColor || '#E8E8F0', transparent: true, opacity: 0.8 })); wire.frustumCulled = false; S.add(wire); }
  onUpdate(lt => {
    const k = clamp((lt - t0) / dur, 0, 1);
    m.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * arc, lerp(from[2], to[2], k));
    if (o.spin) m.rotation.z = o.spin * lt;
    if (wire) { const p = m.position, w = o.wire; pos.set([p.x - 0.15, p.y + h * 0.4, p.z, w[0], w[1], w[2], p.x + 0.15, p.y + h * 0.4, p.z, w[0] + 1.2, w[1], w[2]]); wire.geometry.attributes.position.needsUpdate = true; }
  });
  return m;
}
function slashes(times, dur = 0.16) { onUpdate(lt => { let v = 0; for (const t0 of times) { const k = (lt - t0) / dur; if (k > 0 && k < 1.8) v = clamp(k, 0, 1); } overlay.slash = v; }); }
function ghost(S, name, o = {}) { return C(S, name, { h: PH, opacity: 0.5, tint: '#CFEFFF', shadow: false, ...o }); }
function capesOnGround(S, n = 4, seed = 3) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const m = texPlane(S, 'capeG', 1.2, 1.4, (g, w, h) => { g.fillStyle = '#3E5A3A'; g.beginPath(); g.moveTo(40, 20); g.lineTo(w - 40, 20); g.lineTo(w - 10, h - 20); g.lineTo(10, h - 20); g.closePath(); g.fill(); g.lineWidth = 10; g.strokeStyle = '#141016'; g.stroke(); wingsEmblem(g, w / 2, h / 2, 1.1); }, { x: (r() - 0.5) * 4, y: 0.03, z: -1 - r() * 3, rx: -Math.PI / 2, pw: 512, ph: 600 });
    m.rotation.z = r() * 3;
  }
}
function emblem(S, o = {}) {
  return texPlane(S, 'emblemBig', o.w || 2.2, o.w || 2.2, (g, w, h) => { g.shadowColor = '#FFFFFF'; g.shadowBlur = 40; wingsEmblem(g, w / 2, h / 2 + 10, 3.6); }, { x: o.x || 0, y: o.y || 1.6, z: o.z || -1, pw: 1024, ph: 1024, fog: false });
}
function syringe(S, o = {}) {
  const m = texPlane(S, 'syringe', 1.6, 0.4, (g, w, h) => {
    g.lineJoin = 'round'; g.fillStyle = '#E8F0F4'; g.fillRect(200, 60, 640, 136); g.lineWidth = 12; g.strokeStyle = '#141016'; g.strokeRect(200, 60, 640, 136);
    g.save(); g.shadowColor = '#FFE070'; g.shadowBlur = 40; g.fillStyle = '#F2D040'; g.fillRect(210, 72, 520, 112); g.restore();
    g.fillStyle = '#B8C0C8'; g.fillRect(840, 90, 120, 76); g.strokeRect(840, 90, 120, 76); g.fillRect(960, 40, 40, 176); g.strokeRect(960, 40, 40, 176);
    g.fillRect(120, 110, 80, 36); g.strokeRect(120, 110, 80, 36); g.lineWidth = 8; g.beginPath(); g.moveTo(120, 128); g.lineTo(10, 128); g.stroke();
  }, { x: o.x || 0, y: o.y || 1.4, z: o.z || 0, pw: 1024, ph: 256 });
  m.rotation.z = o.rz ?? 0.2; m.scale.setScalar(o.s || 1); glowSprite(S, '#FFE070', 1.6 * (o.s || 1), o.x || 0, o.y || 1.4, (o.z || 0) - 0.05, 0.5);
  return m;
}
function corpse(S, name, o) { const m = lyingMesh(S, name, o); m.position.y += 0.56; return m; }
function bars(S, z = 0.8) { for (let i = -6; i <= 6; i++) box(S, 0.06, 4, 0.06, M.lam('#2A2A30'), i * 0.32, 2, z, 0, false); box(S, 5, 0.08, 0.08, M.lam('#2A2A30'), 0, 3.2, z, 0, false); }
function explosion(S, x, y, z, t0 = 0.1) {
  const g = glowSprite(S, '#FF8A30', 0.1, x, y, z, 1); const l = new THREE.PointLight('#FF7A30', 0, 30, 1.2); l.position.set(x, y, z + 1); S.add(l);
  onUpdate(lt => { const k = clamp((lt - t0) / 0.5, 0, 1); g.scale.setScalar(0.1 + 6 * ease(k)); g.material.opacity = lt < t0 ? 0 : 0.7 * (1 - k); l.intensity = lt > t0 ? 300 * (1 - k) : 0; });
  particles(S, { n: 200, box: [4, 4, 2], center: [x, y - 2, z], color: '#FF9A40', size: 0.12, vel: [0, 1.2, 0], wobble: 0.6 });
}

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.plain(S, { mood: 'sunset', wallZ: 0.0001 }); Lv(S, 'levi', { back: true, z: 0, y: 51.45 }); return dispCtr(S, [0.6, 52.0, 3.2], [0.4, 52.3, 2.6], [0, 52.4, -6], 46); } },
  { t: 0.65, build(S) { ENV.plain(S, { mood: 'sunset', wallZ: -40 }); Lv(S, 'levi', { res: 4 }); lines(0.45, '255,230,200'); return lcuIn(0, 0, 1.4); } },
  { t: 1.3, build(S) { const c = kanjiShot(S, '人類最強', { w: 1.7, fs: 220, color: '#FFFFFF', glow: '#5A8AFF', stroke: '#000820', bottom: '#0A1A3A', light: '#AAC8FF', flash: '200,220,255', linesColor: '200,220,255' }); return c; } },
  { t: 2.57, build(S) { ENV.underground(S, { dark: true }); tintC('20,10,30', 0.25); return dispCtr(S, [0, 26, 14], [0, 14, 10], [0, 2, -18], 50); } },
  { t: 3.81, build(S) { ENV.dimRoom(S, { candle: false, tint: '#8A90A8' }); K(S, 'leviKid', { expr: 'sad', res: 4 }); return kcuIn(0, 0, 1.1); } },
  { t: 5.02, build(S) { ENV.dimRoom(S, { candle: false, tint: '#8A90A8' }); corpse(S, 'kuchel', { x: -0.4, z: -1.6, size: 2.0, blanket: '#8A7E74', pattern: '#6A5E54' }); K(S, 'leviKid', { x: 0.9, z: -0.6, expr: 'blank', back: true }); tintC('40,50,90', 0.3); return dispCtr(S, [0.6, 2.6, 2.4], [0.4, 2.4, 1.8], [-0.2, 0.4, -1.4], 46); } },
  { t: 6.21, build(S) { const c = eyeShot(S, { iris: '#7A808E', blank: true, tear: true, bottom: '#0A0A14', d0: 1.0, d1: 0.7 }); return c; } },
  { t: 6.85, build(S) { ENV.underground(S, {}); return dispCtr(S, [0, 3, 8], [0, 9, 6], [0, 6, -20], 52, { linear: true }); } },
  { t: 8.08, build(S) { ENV.underground(S, {}); const r = rng(5); for (let i = 0; i < 7; i++) { const m = P(S, i % 2 ? 'undergroundW' : 'undergroundM', { x: (r() - 0.5) * 6, z: -2 - r() * 6, expr: 'sad', seed: i, flip: r() > 0.5 }); walk(m, 0, (r() - 0.5) * 0.8, 6); } return dispCtr(S, [-1, 1.5, 4.5], [0.5, 1.5, 4.0], [0, 1.6, -4], 46); } },
  { t: 8.9, build(S) { ENV.underground(S, { sx: 0, sz: -10 }); return dispCtr(S, [0, 1.2, 4], [0, 1.2, 3.4], [0.2, 30, -10], 60); } },
  { t: 10.05, build(S) { ENV.shiganshina(S, { mood: 'sunset', rubble: false }); impactAt(0.75); return dispCtr(S, [0, 14, 10], [0, 3, 8], [0, 8, -30], 52, { lookTo: [0, -6, -4] }); } },
  { t: 11.44, build(S) { ENV.dimRoom(S, {}); P(S, 'kuchel', { expr: 'sad', res: 4 }); setBloom(0.7, 0.5, 0.85); return pcuIn(0, 0, 1.4); } },
  { t: 12.27, build(S) { ENV.dimRoom(S, { candle: false, tint: '#9AA0B8' }); corpse(S, 'kuchel', { x: 0, z: -1.2, size: 2.0, blanket: '#8A7E74', pattern: '#6A5E54' }); tintC('30,40,80', 0.35); fadeEnd(0.9, 0.4, 0.5); return dispCtr(S, [0, 3.2, 1.2], [0, 2.8, 0.6], [0, 0.4, -1.2], 46); } },
  { t: 13.61, build(S) { ENV.dimRoom(S, { candle: false, tint: '#8A90A8' }); K(S, 'leviKid', { z: 0.4, expr: 'sad' }); return dispCtr(S, [0, 3.6, 3.4], [0, 3.2, 2.8], [0, 0.5, 0], 50); } },
  { t: 14.97, build(S) { ENV.dimRoom(S, { candle: false, tint: '#8A90A8' }); corpse(S, 'kuchel', { x: -0.4, z: -1.6, size: 2.0, blanket: '#8A7E74', pattern: '#6A5E54' }); K(S, 'leviKid', { x: 0.7, z: -0.4, back: true }); tintC('30,40,90', 0.3); return dispCtr(S, [1.6, 1.0, 2.6], [1.4, 1.0, 2.2], [0, 0.6, -1.2], 44); } },
  { t: 16.32, build(S) { ENV.dimRoom(S, { candle: false, tint: '#8A90A8' }); K(S, 'leviKid', { expr: 'pained', res: 4 }); tintC('30,40,90', 0.2); return kcuIn(0, 0, 1.0); } },
  { t: 16.98, build(S) { ENV.dimRoom(S, { candle: false, tint: '#7A80A0' }); corpse(S, 'kuchel', { x: -0.4, z: -1.6, size: 2.0, blanket: '#8A7E74', pattern: '#6A5E54' }); K(S, 'leviKid', { x: 0.8, z: -1.0, expr: 'blank' }); tintC('20,30,80', 0.4); return dispCtr(S, [0, 1.4, 3.6], [0, 1.3, 2.8], [0.1, 0.5, -1.3], 42); } },
  { t: 18.19, build(S) { ENV.dimRoom(S, { candle: false, tint: '#8A90A8' }); const d = box(S, 0.9, 2.1, 0.05, M.emis('#FFE0B0', 1.1), 0, 1.05, -2.95, 0, false); onUpdate(lt => { d.scale.x = clamp(lt / 0.6, 0.02, 1); }); glowSprite(S, '#FFD8A0', 3, 0, 1.2, -2.8, 0.3); P(S, 'kenny', { z: -2.6, tint: '#101014' }); setBloom(0.6, 0.5, 0.95); return dispCtr(S, [0.3, 0.7, 2.2], [0.2, 0.75, 1.8], [0, 1.3, -2.6], 46); } },
  { t: 19.77, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0A0A', light: '#FFB0A0' }); P(S, 'kenny', { expr: 'smirk', res: 4 }); bigText(S, 'KENNY', { y: 2.75, z: -3, w: 1.5, fs: 230 }); impactAt(0.02); flashAt(0.02, 0.3, RED, 0.6); lines(0.5, '255,160,160'); return pcuIn(0, 0, 1.6); } },
  { t: 20.36, build(S) { ENV.underground(S, { dark: true }); P(S, 'kenny', { x: -0.7, expr: 'smirk', pose: 'punch' }); K(S, 'leviKid', { x: 0.55, z: 0.2, expr: 'angry', pose: 'guard', flip: true }); impactAt(0.5); shakeAt(0.5, 0.3, 0.03); lines(0.4); return dispCtr(S, [0, 1.1, 5.0], [0, 1.1, 4.4], [0, 0.9, 0], 44); } },
  { t: 21.96, build(S) { ENV.void(S, { top: '#000000', bottom: '#14141E', light: '#C8D0E0' }); K(S, 'leviKnife', { expr: 'fierce', pose: 'fist', res: 4 }); flashAt(0.1, 0.25, '220,230,255', 0.6); setBloom(0.9, 0.5, 0.8); return kcuIn(0.15, 0, 1.3); } },
  { t: 22.44, build(S) { ENV.underground(S, { dark: true }); const k = K(S, 'leviKnife', { z: 1.0, expr: 'cold', pose: 'fist' }); walk(k, 0.6, 0, 7); P(S, 'undergroundM', { x: -1.6, z: -1, expr: 'angry', tint: '#6A6070' }); P(S, 'undergroundM', { x: 1.7, z: -1.6, expr: 'evil', tint: '#6A6070', seed: 3 }); return dispCtr(S, [0, 1.0, 5.0], [0, 1.0, 4.4], [0, 0.8, 0], 44); } },
  { t: 23.33, build(S) { ENV.underground(S, { dark: true }); const kn = P(S, 'kenny', { z: -1, back: true }); walk(kn, -1.4, 0, 6); fadeOut(kn, 0.4, 0.9); K(S, 'leviKid', { z: 1.4, x: 0.4, back: true }); return dispCtr(S, [0.6, 0.9, 4.2], [0.6, 0.9, 3.8], [0, 1.0, -3], 44); } },
  { t: 24.62, build(S) { ENV.underground(S, { dark: true }); K(S, 'leviKid', { expr: 'sad', res: 4 }); tintC('30,40,90', 0.35); return kcuIn(0, 0, 1.0); } },
  // ===== VOLEUR
  { t: 25.28, build(S) { ENV.underground(S, {}); Lv(S, 'leviUG', { expr: 'cold', pose: 'down' }); flashAt(0, 0.3, '255,255,255', 0.7); impactAt(0.02); return dispCtr(S, [0, 0.35, 3.2], [0, 0.5, 2.7], [0, 1.4, 0], 50); } },
  { t: 26.31, build(S) { ENV.underground(S, {}); fly(S, 'leviUG', [-2.5, 3, 0], [2.5, 3.8, 0.5], { dur: 1.4, arc: 0.8, wire: [3, 14, -8], spin: 1.5 }); lines(0.6); return dispCtr(S, [0, 3.2, 4.6], [0, 3.5, 4.2], [0, 4.0, 0], 50); } },
  { t: 27.74, build(S) { ENV.underground(S, {}); Lv(S, 'leviUG', { expr: 'cold' }); P(S, 'farlan', { x: -0.9, z: -0.5, expr: 'smile', h: 1.8 }); P(S, 'isabel', { x: 0.9, z: -0.4, expr: 'laugh', pose: 'up', h: 1.6 }); return dispCtr(S, [0, 1.2, 5.4], [0, 1.2, 4.8], [0, 1.1, -0.3], 44); } },
  { t: 28.57, build(S) { ENV.underground(S, {}); P(S, 'farlan', { x: -0.42, expr: 'smile', res: 4, h: 1.8 }); P(S, 'isabel', { x: 0.42, z: 0.05, expr: 'smile', res: 4, h: 1.6 }); return dispCtr(S, [0, 1.25, 3.2], [0, 1.25, 2.8], [0, 1.22, 0], 40); } },
  { t: 29.92, build(S) { ENV.underground(S, { sx: 0, sz: -10 }); P(S, 'isabel', { expr: 'smile', pose: 'up', h: 1.6 }); setBloom(0.9, 0.5, 0.8); return dispCtr(S, [0, 0.4, 2.8], [0, 0.5, 2.4], [0, 2.4, -2], 52); } },
  { t: 30.65, build(S) { ENV.plain(S, { mood: 'day', wallZ: 0 }); setBloom(1.2, 0.7, 0.7); glowSprite(S, '#FFF8E0', 30, 10, 60, -60, 0.9); return dispCtr(S, [0, 1, 4], [0, 1, 3], [0, 12, -10], 56, { lookTo: [4, 30, -20] }); } },
  { t: 31.81, build(S) { ENV.underground(S, { dark: true }); Lv(S, 'leviUG', { expr: 'angry', z: 0.4 }); for (const [x, z, n] of [[-1.6, -0.6, 'scoutM'], [1.6, -0.4, 'scoutM2'], [-0.8, -1.8, 'scoutF'], [0.9, -2, 'scoutM']]) P(S, n, { x, z, expr: 'determined', back: false, seed: x * 10 }); impactAt(0.3); return dispCtr(S, [0, 3.4, 4.4], [0, 3.0, 3.8], [0, 0.8, -0.6], 48); } },
  { t: 33.55, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A1A3A', light: '#C8D8FF' }); P(S, 'erwin', { expr: 'determined', res: 4, h: 1.95 }); bigText(S, 'ERWIN', { y: 2.85, z: -3, w: 1.5, fs: 230, color: '#FFFFFF', glow: '#3A7AD0', stroke: '#001030' }); impactAt(0.02); flashAt(0.02, 0.3, '160,200,255', 0.6); return cuIn(0, 0, 1.6, 1.43); } },
  { t: 34.52, build(S) { ENV.underground(S, { dark: true }); P(S, 'erwin', { x: 0.5, z: -0.4, expr: 'neutral', h: 1.95, flip: true }); Lv(S, 'leviUG', { x: -0.5, z: 0.3, expr: 'angry' }); return dispCtr(S, [-0.3, 1.5, 4.6], [-0.2, 1.5, 4.0], [0.1, 1.4, -0.2], 42); } },
  { t: 35.66, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A2A1A', light: '#C8FFD8' }); emblem(S, { y: 1.6, z: -1, w: 2.0 }); flashAt(0.02, 0.35, '255,255,255', 0.8); impactAt(0.02); lines(0.4, '200,255,220'); setBloom(0.8, 0.5, 0.85); return dispCtr(S, [0, 1.6, 3.2], [0, 1.6, 2.4], [0, 1.6, -1], 46); } },
  { t: 37.36, build(S) { ENV.underground(S, { dark: true, shaft: false }); Lv(S, 'leviUG', { expr: 'angry', pose: 'fists', z: -0.4 }); bars(S, 0.6); tintC('60,60,90', 0.3); return dispCtr(S, [0, 1.25, 3.0], [0, 1.25, 2.5], [0, 1.2, -0.4], 42); } },
  { t: 38.45, build(S) { ENV.plain(S, { mood: 'day', wallZ: -60 }); Lv(S, 'levi', { expr: 'cold', res: 4 }); return lcuIn(0, 0, 1.4); } },
  { t: 39.57, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0408', light: '#FF9080' }); Lv(S, 'levi', { expr: 'evil', res: 4 }); tintC('255,60,60', 0.25); flashAt(0.05, 0.25, RED, 0.5); return lcu(0, 0, 1.0); } },
  { t: 40.33, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -60 }); P(S, 'erwin', { z: -2.5, back: true, h: 1.95 }); Lv(S, 'levi', { x: 0.6, z: 0.6, back: true, pose: 'fist' }); tintC('255,40,40', 0.3); bigText(S, 'TUER', { y: 3.4, z: -4, w: 1.6, fs: 260 }); impactAt(0.7); return dispCtr(S, [1.0, 1.5, 4.0], [0.9, 1.5, 3.5], [0.1, 1.5, -2.5], 44); } },
  // ===== HORS DES MURS
  { t: 41.89, build(S) { ENV.plain(S, { mood: 'day', wallZ: -14, gate: true }); const r = rng(2); for (let i = 0; i < 8; i++) { const m = P(S, i % 3 ? 'scoutM' : 'scoutF', { x: (r() - 0.5) * 4, z: -6 - r() * 4, back: true, seed: i }); walk(m, 1.2, 0, 7); } Lv(S, 'levi', { back: true, z: -3 }); return dispCtr(S, [0, 7, 6], [0, 6, 4], [0, 1, -8], 50); } },
  { t: 43.37, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); titan(S, 'smile', { x: -9, z: -30, h: 14, tint: '#4A505E' }); return dispCtr(S, [0, 1.6, 6], [0, 1.8, 5], [0, 3, -20], 50); } },
  { t: 43.97, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); fly(S, 'levi', [-4, 2, -1], [4, 2.5, -2], { dur: 1.9, arc: 1.0, expr: 'evil', flip: true }); lines(0.5, '200,210,230'); return dispCtr(S, [0, 2.2, 5], [0, 2.4, 4.4], [0, 2.6, -1.5], 48); } },
  { t: 45.88, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); Lv(S, 'levi', { expr: 'shock', res: 4 }); impactAt(0.55); shakeAt(0.55, 0.4, 0.01); return lcuIn(0, 0, 1.3); } },
  { t: 46.6, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); titan(S, 'smile', { x: 1, z: -9, h: 13, tint: '#3A3E4A' }); titan(S, 'smile', { x: -6, z: -16, h: 10, tint: '#3A3E4A', var: 'b', hair: '#2A2420', seed: 2 }); capesOnGround(S, 2, 7); flashAt(0.6, 0.35, RED, 0.7); tintC('120,20,20', 0.3); return dispCtr(S, [0, 1.2, 6], [0, 1.4, 4.8], [0, 5, -9], 54); } },
  { t: 48.42, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); titan(S, 'smile', { z: -3, h: 13, tint: '#5A5E6A' }); impactAt(0.02); shakeAt(0.02, 0.5, 0.04); return dispCtr(S, [0, 9.6, 6.0], [0, 9.8, 5.0], [0, 11.2, -3], 44); } },
  { t: 48.95, build(S) { ENV.void(S, { top: '#000000', bottom: '#3A0408', light: '#FF8070', embers: true }); Lv(S, 'levi', { expr: 'scream', res: 4 }); tintC('255,40,40', 0.25); lines(0.8, '255,120,120'); shakeAt(0.02, 0.8, 0.02); impactAt(0.02); return lcuIn(0, 0, 1.2); } },
  { t: 49.9, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); titan(S, 'smile', { z: -4, h: 13, tint: '#5A5E6A' }); fly(S, 'levi', [-4, 6, -2], [3, 10, -3.5], { dur: 0.9, arc: 1.5, spin: 6, wire: [0, 12, -4] }); slashes([0.45, 0.8]); impactAt(0.45); impactAt(0.8); steam(S, 0, 8, -4.2); lines(0.7); return dispCtr(S, [0, 5, 8], [0, 6, 7], [0, 8, -4], 54); } },
  { t: 51.03, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); steam(S, 0, 0, -5, { box: [8, 5, 3], n: 400, size: 0.5 }); for (let i = 0; i < 3; i++) rockMesh(S, -2 + i * 2, 0.4, -5, 0.8, '#5A4A4A', i + 3); Lv(S, 'levi', { back: true, z: 0.5 }); return dispCtr(S, [0, 1.0, 4.6], [0, 1.2, 3.8], [0, 1.6, -4], 48); } },
  { t: 51.5, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); Lv(S, 'levi', { x: -0.6, z: 0.5, expr: 'angry', pose: 'fist' }); P(S, 'erwin', { x: 0.7, z: -0.4, expr: 'determined', h: 1.95, flip: true }); tintC('120,20,20', 0.2); flashAt(0.4, 0.25, '220,230,255', 0.5); return dispCtr(S, [-1.8, 1.4, 3.0], [-1.6, 1.4, 2.6], [0.4, 1.4, -0.3], 42); } },
  { t: 53.33, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); P(S, 'erwin', { expr: 'determined', res: 4, h: 1.95 }); return cuIn(0, 0, 1.5, 1.43); } },
  { t: 54.49, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); P(S, 'erwin', { expr: 'neutral', h: 1.95 }); Lv(S, 'levi', { x: -0.5, z: 1.2, back: true, pose: 'fist' }); return dispCtr(S, [-0.9, 1.5, 3.4], [-0.8, 1.5, 3.0], [0, 1.6, 0], 40); } },
  { t: 55.2, build(S) { const c = eyeShot(S, { iris: '#3A7AD0', bottom: '#0A1A3A', d0: 1.0, d1: 0.7 }); setBloom(0.35, 0.4, 0.97); return c; } },
  { t: 56.23, build(S) { ENV.plain(S, { mood: 'rain', wallZ: -120 }); Lv(S, 'levi', { expr: 'sad', res: 4 }); return lcuIn(0, 0, 1.3); } },
  { t: 56.93, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -60 }); const e = P(S, 'erwin', { z: -1, x: -0.3, back: true, h: 1.95 }); const l = Lv(S, 'levi', { z: 0.4, x: 0.5, back: true }); walk(e, -0.5, 0, 5); walk(l, -0.5, 0, 5); setBloom(0.8, 0.5, 0.85); return dispCtr(S, [0.4, 1.2, 4.4], [0.4, 1.3, 3.8], [0, 1.6, -4], 46); } },
  // ===== LA LÉGENDE
  { t: 58.55, build(S) { ENV.plain(S, { mood: 'sunset', wallZ: -60 }); const r = rng(9); for (let i = 0; i < 10; i++) P(S, ['scoutM', 'scoutM2', 'scoutF'][i % 3], { x: (r() - 0.5) * 8, z: -3 - r() * 5, back: true, seed: i }); Lv(S, 'levi', { back: true, z: 0.6 }); return dispCtr(S, [3, 2.5, 5], [-3, 2.5, 5], [0, 1.5, -3], 50, { linear: true }); } },
  { t: 59.46, build(S) { ENV.plain(S, { mood: 'sunset', wallZ: -60 }); titan(S, 'smile', { z: -5, h: 12, flip: true, var: 'c', hair: '#6A5040' }); fly(S, 'levi', [3, 8, -3], [-2, 10.5, -5.6], { dur: 0.6, arc: 1, spin: -8, wire: [0, 13, -6] }); slashes([0.55]); impactAt(0.55); steam(S, 0, 8.5, -5.3); flashAt(0.55, 0.3, '255,255,255', 0.6); lines(0.6, '255,230,200'); return dispCtr(S, [0, 7, 5], [0, 8, 4], [0, 9.5, -5], 54); } },
  { t: 60.64, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -60 }); capesOnGround(S, 5, 4); Lv(S, 'levi', { back: true, z: 0.8 }); tintC('60,40,90', 0.25); return dispCtr(S, [0, 3.4, 4.2], [0, 3.0, 3.6], [0, 0.4, -1.2], 48); } },
  { t: 62.36, build(S) { ENV.giantForest(S); P(S, 'petra', { expr: 'smile', res: 4, h: 1.7 }); return cuIn(0, 0, 1.4, 1.25); } },
  { t: 62.94, build(S) { ENV.giantForest(S); P(S, 'oluo', { expr: 'smirk', res: 4 }); return pcuIn(0, 0, 1.4); } },
  { t: 63.57, build(S) { ENV.giantForest(S); P(S, 'eld', { x: -0.45, expr: 'determined', res: 4 }); P(S, 'gunther', { x: 0.45, z: 0.05, expr: 'neutral', res: 4 }); return dispCtr(S, [0, 1.38, 3.2], [0, 1.38, 2.8], [0, 1.36, 0], 40); } },
  { t: 64.78, build(S) { ENV.giantForest(S); tintC('80,90,110', 0.2); const r = rng(4); ['petra', 'oluo', 'eld', 'gunther'].forEach((n, i) => { const m = P(S, n, { x: -1.2 + i * 0.8, z: -0.5 - r() * 0.6, expr: 'closed', tint: '#B0B4BC', h: n === 'petra' ? 1.7 : PH }); fall(m, 0.2 + i * 0.12, 0.4); }); flashAt(0.15, 0.3, RED, 0.6); return dispCtr(S, [0, 2.0, 5.2], [0, 1.8, 4.6], [0, 0.8, -1.2], 46); } },
  { t: 65.92, build(S) { ENV.giantForest(S); titan(S, 'female', { z: -6, h: 14 }); impactAt(0.28); shakeAt(0.28, 0.6, 0.04); return dispCtr(S, [0, 1.0, 7], [0, 1.2, 6], [0, 11, -6], 58); } },
  // ===== SHIGANSHINA
  { t: 66.94, build(S) { ENV.shiganshina(S, {}); bigText(S, 'SHIGANSHINA', { y: 6.2, z: -4, w: 3.2, fs: 140, color: '#FFFFFF', glow: '#FF8A40', stroke: '#2A0A00' }); return dispCtr(S, [0, 9, 10], [0, 7, 8], [0, 5, -14], 52); } },
  { t: 68.38, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); titan(S, 'beast', { z: -14, h: 17 }); impactAt(0.45); shakeAt(0.45, 0.6, 0.05); flashAt(0.45, 0.3, '255,180,120', 0.5); return dispCtr(S, [0, 1.0, 6], [0, 1.4, 4.6], [0, 11, -14], 56); } },
  { t: 69.11, build(S) { ENV.shiganshina(S, { mood: 'dusk', rocks: true }); const r = rng(3); for (let i = 0; i < 6; i++) P(S, ['scoutM', 'scoutM2', 'scoutF'][i % 3], { x: (r() - 0.5) * 6, z: -2 - r() * 4, expr: 'shock', pose: 'cover', seed: i }); shakeAt(0.3, 1.2, 0.05); impactAt(0.9); flashAt(0.9, 0.3, '255,160,100', 0.5); return dispCtr(S, [0, 2.4, 6], [0, 2.2, 5.2], [0, 3, -4], 54); } },
  { t: 71.3, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); P(S, 'erwinNoArm', { expr: 'scream', pose: 'up', h: 1.95, z: 0.6 }); const r = rng(8); for (let i = 0; i < 6; i++) P(S, i % 2 ? 'scoutM' : 'scoutM2', { x: (r() - 0.5) * 5, z: -1.5 - r() * 3, expr: 'scream', pose: 'fist', seed: i }); lines(0.7, '255,200,160'); impactAt(0.05); return dispCtr(S, [0, 0.6, 4.6], [0, 0.7, 3.8], [0, 2.2, 0], 52); } },
  { t: 72.97, build(S) { ENV.shiganshina(S, { mood: 'dusk', rubble: false }); P(S, 'erwinNoArm', { x: 0.65, z: -0.3, expr: 'determined', h: 1.95, flip: true }); Lv(S, 'levi', { x: -0.55, z: 0.2, expr: 'sad' }); return dispCtr(S, [-0.2, 1.45, 4.4], [-0.1, 1.45, 3.8], [0.05, 1.4, -0.1], 42); } },
  { t: 73.86, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); Lv(S, 'levi', { expr: 'determined', res: 4 }); return lcuIn(0, 0, 1.3); } },
  { t: 75.62, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); titan(S, 'beast', { z: -8, h: 16 }); tintC('255,30,30', 0.35); bigText(S, 'PROMIS', { y: 4, z: -2, w: 2.6, fs: 240 }); impactAt(0.02); return dispCtr(S, [0, 2.5, 6], [0, 2.8, 5], [0, 7, -8], 54); } },
  { t: 76.63, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); titan(S, 'beast', { z: -6, h: 16 }); fly(S, 'levi', [-5, 9, -3], [4, 13, -4.5], { dur: 0.9, arc: 1.2, spin: 9, wire: [6, 18, -8] }); slashes([0.25, 0.5, 0.75]); impactAt(0.25); impactAt(0.75); steam(S, 0, 9, -6.2, { box: [5, 6, 2] }); lines(0.8); shakeAt(0.2, 0.8, 0.03); return dispCtr(S, [0, 7, 9], [0, 8, 8], [0, 11, -5], 58); } },
  { t: 77.54, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0408', light: '#FFB0A0' }); flashAt(0.0, 0.2, '255,255,255', 1); slashes([0.0, 0.18, 0.36]); impactAt(0.18); impactAt(0.36); Lv(S, 'levi', { expr: 'evil', pose: 'wide', res: 4 }); lines(0.9, '255,200,200'); return lcuIn(0, 0, 1.8); } },
  { t: 78.11, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); steam(S, 0, 0, -3, { box: [6, 4, 2], n: 360, size: 0.45 }); Lv(S, 'levi', { expr: 'cold' }); return dispCtr(S, [0.8, 1.3, 3.0], [0.6, 1.3, 2.6], [0, 1.2, 0], 42); } },
  { t: 79.22, build(S) { ENV.void(S, { top: '#000000', bottom: '#1A1408', light: '#FFE8A0' }); syringe(S, { y: 1.5, z: 0, rz: 0.9, s: 0.8 }); setBloom(0.7, 0.5, 0.85); return dispCtr(S, [0, 1.5, 3.4], [0, 1.5, 2.8], [0, 1.5, 0], 46); } },
  { t: 81.09, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); P(S, 'arminBurnt', { expr: 'closed', h: 1.7, x: -0.6 }); P(S, 'erwinNoArm', { expr: 'closed', h: 1.95, x: 0.7, z: -0.3, tint: '#C8B8B0' }); return dispCtr(S, [0, 1.3, 4.6], [0, 1.3, 4.0], [0, 1.2, 0], 44); } },
  { t: 81.57, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); Lv(S, 'levi', { x: 0.4, expr: 'sad', res: 4 }); syringe(S, { x: -0.3, y: 0.95, z: 0.4, rz: -0.5, s: 0.4 }); return dispCtr(S, [0.1, 1.1, 2.0], [0.1, 1.1, 1.7], [0.1, 1.1, 0], 42); } },
  { t: 82.75, build(S) { ENV.shiganshina(S, { mood: 'dusk' }); P(S, 'erwinNoArm', { expr: 'closed', res: 4, h: 1.95 }); setBloom(0.9, 0.6, 0.8); return cuIn(0, 0, 1.5, 1.43); } },
  { t: 84.05, build(S) { ENV.whiteLight(S); P(S, 'erwin', { expr: 'smileClosed', h: 1.95 }); setBloom(0.5, 0.5, 0.95); return dispCtr(S, [0, 1.4, 4.2], [0, 1.4, 3.4], [0, 1.4, 0], 44); } },
  // ===== KENNY
  { t: 85.75, build(S) { ENV.forest(S, { mood: 'sunset', n: 20 }); P(S, 'kenny', { expr: 'pained', res: 4 }); return pcuIn(0, 0, 1.5); } },
  { t: 87.4, build(S) { ENV.forest(S, { mood: 'sunset', n: 20 }); P(S, 'kenny', { x: 0.7, z: -0.3, expr: 'sad', flip: true }); Lv(S, 'levi', { x: -0.6, z: 0.2, expr: 'shock' }); return dispCtr(S, [-0.2, 1.4, 4.4], [-0.1, 1.4, 3.8], [0.05, 1.3, -0.1], 42); } },
  { t: 88.49, build(S) { ENV.dimRoom(S, {}); P(S, 'kuchel', { x: -0.5, expr: 'smile' }); P(S, 'kenny', { x: 0.55, z: -0.2, expr: 'smile' }); tintC('200,150,90', 0.35); return dispCtr(S, [0, 1.4, 4.4], [0, 1.4, 3.8], [0, 1.3, 0], 42); } },
  { t: 89.4, build(S) { return kanjiShot(S, 'ACKERMAN', { serif: false, fs: 150, w: 1.6 }); } },
  { t: 90.28, build(S) { const c = eyeShot(S, { iris: '#7A808E', bottom: '#1A0A0A', d0: 1.0, d1: 0.75 }); setBloom(0.35, 0.4, 0.97); impactAt(0.02); return c; } },
  // ===== LA FIN DE ZEKE
  { t: 90.97, build(S) { ENV.giantForest(S); const b = titan(S, 'beast', { z: -12, h: 16, flip: true }); onUpdate(lt => { b.position.z = -12 - lt * 6; }); Lv(S, 'levi', { back: true, z: 0.6 }); return dispCtr(S, [0.6, 1.3, 4.2], [0.6, 1.4, 3.6], [0, 4, -12], 50); } },
  { t: 92.71, build(S) { ENV.giantForest(S); explosion(S, -1.2, 1.5, -2, 0.1); const l = fly(S, 'leviHurt', [-0.4, 1.4, 0], [0.9, 0.6, 2.2], { dur: 0.7, arc: 1.4, spin: 5, expr: 'scream' }); shakeAt(0.1, 0.8, 0.06); flashAt(0.1, 0.3, '255,180,80', 0.9); impactAt(0.1); return dispCtr(S, [0, 1.6, 6], [0, 1.6, 5.4], [0.5, 1.4, 0], 50); } },
  { t: 93.96, build(S) { ENV.void(S, { top: '#000000', bottom: '#1A1010', light: '#E0C8C0' }); Lv(S, 'leviHurt', { expr: 'pained', res: 4 }); tintC('120,30,30', 0.2); return lcuIn(0, 0, 1.3); } },
  { t: 95.13, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); Lv(S, 'leviHurt', { back: true }); setBloom(0.8, 0.5, 0.85); return dispCtr(S, [0.5, 0.6, 3.4], [0.4, 0.7, 2.8], [0, 1.6, -3], 48); } },
  { t: 95.85, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); Lv(S, 'leviHurt', { expr: 'determined', res: 4 }); lines(0.4, '255,220,200'); return lcuIn(0, 0, 1.3); } },
  { t: 96.78, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); P(S, 'zeke', { z: -3, expr: 'shock', tint: '#B8A8A8' }); fly(S, 'leviHurt', [-2.5, 0.5, 0.5], [1.0, 1.8, -2.4], { dur: 0.5, arc: 0.8, spin: -10, expr: 'fierce' }); slashes([0.55]); impactAt(0.55); flashAt(0.55, 0.5, '255,255,255', 1); lines(0.9); return dispCtr(S, [0, 1.6, 3.6], [0, 1.6, 3.0], [0, 1.5, -2], 46); } },
  { t: 97.82, build(S) { ENV.whiteLight(S); steam(S, 0, 0, -2, { box: [6, 5, 2], n: 300 }); flashAt(0, 0.4, '255,255,255', 0.9); return dispCtr(S, [0, 1.4, 4], [0, 1.6, 3.2], [0, 1.6, -2], 46); } },
  { t: 98.25, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); Lv(S, 'leviHurtNB', { z: 0.5, expr: 'sad' }); [['erwin', -1.6, -1.2], ['petra', 1.4, -1.0], ['farlan', -0.8, -2.4], ['isabel', 0.8, -2.2], ['oluo', 2.4, -2.6], ['gunther', -2.6, -2.8]].forEach(([n, x, z], i) => { const g = ghost(S, n, { x, z, expr: 'smile', h: n === 'isabel' || n === 'petra' ? 1.65 : n === 'erwin' ? 1.95 : PH }); g.material.opacity = 0; onUpdate(lt => { g.material.opacity = clamp((lt - i * 0.18) / 0.5, 0, 0.5); }); }); setBloom(1.0, 0.6, 0.8); return dispCtr(S, [0, 2.0, 5.2], [0, 1.9, 4.4], [0, 1.2, -1.2], 48); } },
  { t: 100.63, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); Lv(S, 'leviHurtNB', { expr: 'sad', res: 4 }); setBloom(0.8, 0.5, 0.85); return lcuIn(0, 0, 1.3); } },
  { t: 101.28, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); Lv(S, 'leviHurtNB', { pose: 'chest', expr: 'determined', z: 0.6 }); [['erwin', -1.2, -1.0], ['petra', 1.2, -1.0], ['farlan', -0.6, -2.2], ['isabel', 0.7, -2.0]].forEach(([n, x, z]) => ghost(S, n, { x, z, pose: 'chest', expr: 'smile', h: n === 'isabel' || n === 'petra' ? 1.65 : n === 'erwin' ? 1.95 : PH })); setBloom(1.0, 0.6, 0.8); return dispCtr(S, [0, 1.2, 4.0], [0, 1.25, 3.3], [0, 1.2, -0.6], 46); } },
  { t: 102.3, build(S) { ENV.plain(S, { mood: 'dusk', wallZ: -80 }); Lv(S, 'leviHurtNB', { pose: 'chest', expr: 'determined', res: 4 }); glowSprite(S, '#FFD8B0', 3, 0, 1.2, -1, 0.4); return lcu(0, 0, 1.4); } },
  // ===== FIN
  { t: 103.34, build(S) { ENV.plain(S, { mood: 'sunset', wallZ: 0 }); Lv(S, 'leviNoBlade', { back: true }); setBloom(1.0, 0.6, 0.75); return dispCtr(S, [0.4, 0.5, 3.6], [0.3, 0.6, 3.0], [0, 2.4, -4], 52); } },
  { t: 104.67, build(S) { ENV.void(S, { top: '#000000', bottom: '#0A2A1A', light: '#C8FFD8' }); emblem(S, { y: 1.7, z: -1.2, w: 1.8 }); bigText(S, 'LIVAÏ', { y: 0.55, z: -0.6, w: 1.6, fs: 230, color: '#FFFFFF', glow: '#3E8A5A', stroke: '#001A0A' }); flashAt(0, 0.3, '255,255,255', 0.6); impactAt(0.02); setBloom(0.4, 0.4, 0.95); return dispCtr(S, [0, 1.3, 3.4], [0, 1.3, 2.8], [0, 1.25, -1], 46); } },
  { t: 106.78, build(S) { ENV.plain(S, { mood: 'sunset', wallZ: 0.0001 }); Lv(S, 'leviNoBlade', { back: true, y: 51.45 }); setBloom(1.0, 0.6, 0.75); fadeEnd(2.0, 0.5); return dispCtr(S, [0.6, 52.1, 4.2], [0.4, 52.4, 3.2], [0, 52.3, -6], 48); } },
];
export const END = 109.3;
