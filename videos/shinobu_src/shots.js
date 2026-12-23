// Shinobu Kocho (Demon Slayer) : montage rapide (≈1 plan par seconde), même style que Giyu
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh, rain, snowflakePattern } from './engine.js';
import { ENV, flies, sting, colorArc, lotus, demonEyes } from "./envs_sh.js";
import { drawCharacter, butterfly } from "./chars.js";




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
    g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = o.stroke || '#2A0000'; g.strokeText(txt, w / 2, h / 2 + 10); g.fillStyle = o.color || '#FF3A2A'; g.fillText(txt, w / 2, h / 2 + 10);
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
// ----- outils communs
const AH = 1.95, KH = 1.3, SH = 1.7;
const SK = (S, n = 'shinobu', o = {}) => C(S, n, { h: SH, ...o });
const DO = (S, n = 'domaF', o = {}) => C(S, n, { h: 2.15, ...o });
const A = (S, n, o = {}) => C(S, n, { h: 1.85, ...o });
const K = (S, n = 'shinobuKid', o = {}) => C(S, n, { h: KH, ...o });
const V = (from, to, look, fov = 44, extra = {}) => ({ from, to, look, fov, ...extra });
const face = (h = AH, d = 1.2) => cu(0, 0, d, h * 0.735);
const faceIn = (h = AH, d = 1.5) => cuIn(0, 0, d, h * 0.735);
const BLUE = '190,225,255', REDC = '255,60,60', BL = { top: '#000814', bottom: '#0E2A66', light: '#CFE4FF' }, RD = { top: '#000000', bottom: '#4A0408', light: '#FF9080' }, GOLD = { top: '#1A0E04', bottom: '#8A5A20', light: '#FFE0A8' };
const fadeIn = (d = 0.4) => onUpdate(lt => { overlay.fade = 1 - clamp(lt / d, 0, 1); });
const hit = (t, c = '255,255,255', k = 0.8, amp = 0.04) => { impactAt2(t); flashAt(t, 0.3, c, k); shakeAt(t, 0.4, amp); };
// plusieurs impacts possibles dans un même plan
function impactAt2(t0, dur = 0.06) { onUpdate(lt => { if (lt >= t0 && lt < t0 + dur) overlay.impact = 1; else if (lt >= t0 + dur && lt < t0 + dur + 0.05) overlay.impact = 0; }); }
function slash(t0, dur = 0.15) { onUpdate(lt => { const k = (lt - t0) / dur; if (k > 0 && k < 2.2) overlay.slash = clamp(k, 0, 1); else if (k >= 2.2 && k < 2.8) overlay.slash = 0; }); }
const kneel = (m, d = 0.5) => { m.position.y = -d; return m; };
const ghost = (S, n, o = {}) => C(S, n, { opacity: 0.55, tint: '#DDF0FF', shadow: false, blink: false, ...o });
const ash = (S, x = 0, z = 0, color = '#2A2228', n = 400) => particles(S, { n, box: [1.3, 2.4, 0.4], center: [x, 0, z], color, size: 0.05, vel: [0.4, 0.5, 0], wobble: 0.3, additive: false, opacity: 0.9 });
const dem = (S, o = {}) => C(S, 'demon', { h: 2.4, expr: 'evil', tint: '#8A5A68', ...o });
function name(S, kj, rom, o = {}) {
  ENV.void(S, o.v || BL); const c = o.c || '#8ACBFF', gl = o.g || '#2A7AE8';
  bigText(S, kj, { y: 2.15, z: -1.3, w: 1.75, fs: o.kfs || 190, serif: true, color: '#F4FAFF', glow: gl, stroke: '#04102A' }); bigText(S, rom, { y: 1.35, z: -1.2, w: 1.7, fs: o.fs || 200, color: c, glow: gl, stroke: '#04102A' });
  hit(0.02, BLUE, 0.7, 0.02); lines(0.4, BLUE); return V([0, 1.7, 3.2], [0, 1.7, 2.6], [0, 1.75, -1.3], 46);
}
function INF(S) { ENV.infinity(S); S.add(new THREE.HemisphereLight('#FFD0A0', '#6A3A5A', 1.6)); glowSprite(S, '#E88A5A', 26, 0, 3, -34, 0.55); }
const word = (S, t, o = {}) => bigText(S, t, { y: 2.75, z: -2.2, w: 1.9, fs: 190, ...o });
const VIO = '210,170,255', ICE = '200,240,255', PK = '255,190,220';
const VV = { top: '#0A0418', bottom: '#4A2478', light: '#E8D4FF' };
const PINK = { top: '#2A0E24', bottom: '#C8688E', light: '#FFE4F0' };
const two = (S, a, b, t0) => { showAt(a, 0, t0); showAt(b, t0); };
const vtext = { color: '#FFFFFF', glow: '#A060FF', stroke: '#1A0838' };
function pov(S, ch, t0, o = {}) { onUpdate(lt => { const k = ease(clamp((lt - t0) / (o.d || 0.3), 0, 1)); ch.position.z = lerp(o.z0 ?? -2.5, o.z1 ?? 0.3, k); ch.position.x = lerp(o.x0 ?? 0, o.x1 ?? 0, k); }); return ch; }
// fiole de poison de glycine
function vial(S, o = {}) {
  const m = texPlane(S, 'vial', 0.8, 1.6, (g, w, h) => {
    g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#141016'; const cx = w / 2;
    const P = () => { g.beginPath(); g.moveTo(cx - 46, 130); g.lineTo(cx - 46, 300); g.quadraticCurveTo(cx - 170, 380, cx - 170, 560); g.lineTo(cx - 170, 860); g.quadraticCurveTo(cx - 170, 930, cx - 100, 930); g.lineTo(cx + 100, 930); g.quadraticCurveTo(cx + 170, 930, cx + 170, 860); g.lineTo(cx + 170, 560); g.quadraticCurveTo(cx + 170, 380, cx + 46, 300); g.lineTo(cx + 46, 130); g.closePath(); };
    P(); g.fillStyle = 'rgba(220,235,255,0.45)'; g.fill(); g.save(); P(); g.clip(); const gr = g.createLinearGradient(0, 500, 0, 930); gr.addColorStop(0, '#C890FF'); gr.addColorStop(1, '#6A28C8'); g.fillStyle = gr; g.fillRect(0, 520, w, 500); g.fillStyle = 'rgba(255,255,255,0.7)'; for (const [x, y, r] of [[180, 640, 14], [320, 720, 20], [240, 800, 12], [340, 590, 10], [200, 870, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(cx - 140, 420, 34, 440); g.restore(); P(); g.stroke();
    g.fillStyle = '#9A6A3E'; g.fillRect(cx - 60, 60, 120, 90); g.strokeRect(cx - 60, 60, 120, 90);
    g.fillStyle = '#F6EED8'; g.fillRect(cx - 90, 620, 180, 180); g.lineWidth = 8; g.strokeRect(cx - 90, 620, 180, 180); g.fillStyle = '#6A1AA8'; g.font = '900 130px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('毒', cx, 712);
  }, { x: o.x || 0, y: o.y || 1.4, z: o.z || 0, pw: 512, ph: 1024, alphaTest: 0.05 });
  if (o.s) m.scale.setScalar(o.s); onUpdate(lt => { m.rotation.z = Math.sin(lt * 2.4) * 0.07 + (o.tilt || 0); }); glowSprite(S, '#A060FF', 2.6 * (o.s || 1), o.x || 0, (o.y || 1.4) - 0.2, (o.z || 0) - 0.2, o.s ? 0.3 : 0.55); return m;
}
// grappes de glycine qui pendent
function clusters(S, o = {}) { const r = rng(4); for (let i = 0; i < 11; i++) { const m = texPlane(S, 'cluster', 0.62, 1.9, (g, w, h) => { const q = rng(9); for (let k = 0; k < 90; k++) { const t = q(), W = (1 - t * 0.85) * w * 0.44; g.beginPath(); g.ellipse(w / 2 + (q() - 0.5) * 2 * W, 20 + t * (h - 60), 26, 19, q() * 3, 0, 7); g.fillStyle = ['#B07AF0', '#C8A0F8', '#9058D8', '#E0C8FF'][k % 4]; g.fill(); g.lineWidth = 3; g.strokeStyle = '#3A1A6A'; g.stroke(); } }, { x: -1.9 + i * 0.38, y: (o.y || 2.7) + r() * 0.4, z: -0.9 - r(), pw: 256, ph: 780, alphaTest: 0.2 }); const p = r() * 6; onUpdate(lt => { m.rotation.z = Math.sin(lt * 1.3 + p) * 0.06; }); } }
function headOf(S, name, expr, o = {}) { return texPlane(S, 'head' + name + expr, 1.5, 1.5, (g, w) => { g.drawImage(drawCharacter(name, { expr, headOnly: true, res: 2 }), 0, 0, 1024, 1024, 0, 0, w, w); }, { pw: 1024, ph: 1024, alphaTest: 0.3, ...o }); }
function clip(S, x, y, z, s = 0.5) { return texPlane(S, 'clipP', s, s, (g, w, h) => butterfly(g, w / 2, h / 2, 3.4, 0, '#C8A8F6', '#6AD4D0', 5), { x, y, z, pw: 512, ph: 512, alphaTest: 0.2, fog: false }); }
const DUO = (S, a = 'smile', b = 'smile', o = {}) => [K(S, 'kanaeKid', { x: -0.33, expr: a, h: 1.5 * (o.k || 1), ...o }), K(S, 'shinobuKid', { x: 0.36, z: 0.12, expr: b, h: 1.28 * (o.k || 1), ...o })];
const NIGHT = '70,70,150';

export const SHOTS = [
  // ===== ACCROCHE : CE SOURIRE N'EST PAS LE SIEN
  { t: 0, build(S) { ENV.void(S, VV); flies(S, 9, { w: 2.6, z: -0.7 }); SK(S, 'shinobu', { expr: 'smile', res: 4 }); flashAt(0, 0.3, VIO, 0.7); return faceIn(SH, 1.55); } },
  { t: 1.15, build(S) { ENV.demonWoods(S, { eyes: 7 }); dem(S, { x: -0.75, z: -1.6, pose: 'up' }); dem(S, { x: 0.8, z: -1.9, seed: 3, pose: 'up' }); SK(S, 'shinobu', { expr: 'smileClosed', pose: 'blade', z: 0.5 }); hit(0.05, REDC, 0.5, 0.03); return V([0, 0.7, 4.0], [0, 0.85, 3.4], [0, 1.1, 0], 44); } },
  { t: 2.25, build(S) { ENV.void(S, VV); const a = SK(S, 'shinobu', { expr: 'smile', res: 4, blink: false }), b = SK(S, 'kanae', { expr: 'smile', res: 4, blink: false, z: 0.002, opacity: 0.75 }); showAt(b, 0.85); hit(0.85, PK, 0.8, 0.02); return faceIn(SH, 1.4); } },
  { t: 4.05, build(S) { ENV.void(S, { ...PINK, petals: true }); A(S, 'kanae', { expr: 'smile' }); setBloom(0.6, 0.6, 0.92); return V([0, 1.3, 3.5], [0, 1.35, 2.9], [0, 1.2, 0], 42); } },
  { t: 5.25, build(S) { ENV.void(S, { ...RD, petals: true }); kneel(SK(S, 'shinobuTeen', { expr: 'cry', x: 0.2, z: -0.25 }), 0.5); const k = kneel(A(S, 'kanae', { expr: 'closed', x: -0.25, z: 0.05, h: 1.8 }), 0.75); k.rotation.order = 'YXZ'; onUpdate(() => { k.rotation.z = -0.42; }); hit(0.12, REDC, 0.8, 0.03); return V([0, 1.2, 3.3], [0, 1.0, 2.7], [0, 0.72, 0], 42); } },
  // ===== LA FAMILLE
  { t: 6.6, build(S) { return name(S, '胡蝶しのぶ', 'SHINOBU', { fs: 175, kfs: 165, v: VV, c: '#D0A8FF', g: '#8A3AF0' }); } },
  { t: 7.75, build(S) { ENV.home(S, { mood: 'sunset' }); A(S, 'papa', { x: -0.42, z: -0.6, expr: 'smile' }); A(S, 'maman', { x: 0.42, z: -0.6, expr: 'smile', h: 1.75 }); DUO(S, 'laugh', 'smile', { k: 0.7 }).forEach(m => { m.position.z += 0.4; }); setBloom(0.7, 0.6, 0.9); return V([0, 1.25, 4.4], [0, 1.25, 3.9], [0, 1.05, 0], 42); } },
  { t: 9.0, build(S) { ENV.home(S, { mood: 'sunset' }); DUO(S, 'smile', 'laugh', { res: 3 }); setBloom(0.7, 0.6, 0.9); return V([0, 1.0, 3.9], [0, 1.0, 3.5], [0, 0.9, 0], 40); } },
  { t: 9.95, build(S) { ENV.home(S, { mood: 'sunset' }); K(S, 'kanaeKid', { expr: 'smile', res: 4, h: 1.5 }); hit(0.05, PK, 0.5, 0.015); return faceIn(1.5, 1.35); } },
  { t: 10.6, build(S) { ENV.home(S, { mood: 'dark' }); dem(S, { z: -3, h: 3.0, tint: '#0A0406' }); fadeIn(0.15); return V([0, 1.0, 4], [0, 1.0, 3.3], [0, 1.6, -3], 46); } },
  { t: 11.4, build(S) { ENV.home(S, { mood: 'red' }); const d = dem(S, { z: -3, h: 2.8, pose: 'up' }); pov(S, d, 0.1, { z0: -3, z1: -0.4, d: 0.8 }); hit(0.15, REDC, 0.8, 0.05); lines(0.6, '255,120,120'); return V([0, 0.7, 3.2], [0, 0.8, 2.6], [0, 1.5, -1], 48); } },
  { t: 12.6, build(S) { ENV.home(S, { mood: 'red' }); A(S, 'papa', { x: -0.4, z: 0.4, back: true, pose: 'wide' }); A(S, 'maman', { x: 0.42, z: 0.3, back: true, h: 1.75 }); dem(S, { z: -1.4, h: 2.8, pose: 'up' }); hit(0.55, '255,0,0', 1, 0.07); return V([0, 1.0, 4.1], [0, 1.0, 3.6], [0, 1.3, 0], 46); } },
  { t: 13.68, build(S) { ENV.void(S, RD); DUO(S, 'shock', 'cry', { res: 3 }); tintC('255,60,60', 0.25); shakeAt(0, 0.8, 0.02); return V([0, 1.0, 3.9], [0, 1.0, 3.4], [0, 0.95, 0], 40); } },
  { t: 14.5, build(S) { ENV.demonWoods(S, { eyes: 0 }); const d = dem(S, { x: 0.5, z: -1.1, expr: 'shock' }); C(S, 'gyomei', { h: 2.5, x: -0.35, z: 0, expr: 'angry', pose: 'punch' }); hit(0.35, '255,255,255', 1, 0.08); fadeOut(d, 0.55, 0.4); lines(0.8, '255,240,200', 0.3); return V([0, 0.6, 4.4], [0, 0.7, 3.8], [0, 1.45, 0], 46); } },
  { t: 16.0, build(S) { ENV.demonWoods(S, { eyes: 0 }); C(S, 'gyomei', { h: 2.4, expr: 'sad', res: 4 }); hit(0.05, '255,230,180', 0.5, 0.02); return faceIn(2.4, 1.7); } },
  { t: 16.7, build(S) { ENV.whiteLight(S); C(S, 'gyomei', { h: 2.5, z: -0.7, expr: 'cry', x: 0.1 }); DUO(S, 'sad', 'cry').forEach(m => { m.position.z += 0.8; }); return V([0, 1.3, 4.7], [0, 1.3, 4.2], [0, 1.2, 0], 42); } },
  { t: 17.9, build(S) { ENV.sagiri(S, { mood: 'sunset', fog: 0.1 }); DUO(S, 'determined', 'determined'); return V([0.5, 1.0, 3.3], [-0.3, 1.0, 2.9], [0, 0.9, 0], 42, { linear: true }); } },
  { t: 19.1, build(S) { ENV.void(S, VV); bigText(S, '約束', { y: 2.1, z: -1.5, w: 2.2, fs: 260, serif: true, ...vtext }); DUO(S, 'smile', 'determined').forEach(m => { m.position.z += 0.2; }); hit(0.05, VIO, 0.7, 0.03); return V([0, 1.2, 4.0], [0, 1.2, 3.4], [0, 1.25, 0], 42); } },
  { t: 20.0, build(S) { ENV.village(S); A(S, 'villager', { x: -0.45, expr: 'smile' }); A(S, 'villagerW', { x: 0.4, expr: 'smile', h: 1.75 }); K(S, 'kanaoKid', { x: 0, z: 0.4, h: 1.0, expr: 'smile' }); setBloom(0.6, 0.6, 0.94); return V([0, 1.2, 4.0], [0, 1.2, 3.5], [0, 1.0, 0], 42); } },
  { t: 21.3, build(S) { ENV.sagiri(S, { mood: 'sunset', fog: 0.1 }); walk(K(S, 'kanaeKid', { x: -0.33, z: 0.9, h: 1.5, back: true }), -0.7, 0, 6); walk(K(S, 'shinobuKid', { x: 0.33, z: 0.9, h: 1.3, back: true }), -0.7, 0, 7); return V([0, 1.0, 4.0], [0, 1.2, 4.3], [0, 1.1, -2], 44); } },
  // ===== KANAE
  { t: 22.85, build(S) { ENV.void(S, { ...PINK, petals: true }); bigText(S, '花柱', { y: 2.25, z: 0.3, w: 1.6, fs: 250, serif: true, color: '#FFF4F8', glow: '#F05A9A', stroke: '#4A0E2A' }); A(S, 'kanae', { pose: 'blade', expr: 'determined', h: 1.9 }); colorArc(S, 'fleur', { t0: 0.1, z: -0.4, w: 2.7, hold: 2 }); hit(0.25, PK, 0.7, 0.03); return V([0, 0.5, 4.4], [0, 0.6, 3.9], [0, 1.35, 0], 42); } },
  { t: 24.75, build(S) { ENV.estate(S); A(S, 'kanae', { expr: 'smile', res: 4 }); setBloom(0.6, 0.6, 0.94); return faceIn(1.85, 1.45); } },
  { t: 25.55, build(S) { ENV.estate(S); A(S, 'kanae', { x: -0.4, expr: 'smileClosed', pose: 'reach' }); C(S, 'demon', { x: 0.58, z: -0.1, h: 1.9, expr: 'neutral', tint: '#C890A0', flip: true }); return V([0, 1.2, 4.1], [0, 1.2, 3.6], [0, 1.05, 0], 42); } },
  { t: 26.7, build(S) { ENV.void(S, { ...PINK, petals: true }); A(S, 'villager', { x: -0.5, expr: 'smile', pose: 'up' }); C(S, 'demon', { x: 0.5, h: 1.95, expr: 'neutral', pose: 'up', tint: '#D8A0B0' }); word(S, '友', { serif: true, fs: 260, y: 2.85, color: '#FFFFFF', glow: '#F05A9A', stroke: '#4A0E2A' }); return V([0, 1.2, 4.2], [0, 1.2, 3.7], [0, 1.25, 0], 42); } },
  // ===== SHINOBU EN COLÈRE, TROP PETITE
  { t: 27.85, build(S) { ENV.estate(S); SK(S, 'shinobuTeen', { expr: 'angry', res: 4 }); hit(0.05, REDC, 0.5, 0.03); lines(0.7, '255,170,160'); return faceIn(SH, 1.45); } },
  { t: 28.9, build(S) { ENV.estate(S); SK(S, 'shinobuTeen', { expr: 'scream', pose: 'fists', x: 0.38, h: 1.5 }); A(S, 'kanae', { x: -0.4, z: -0.2, expr: 'smileClosed' }); shakeAt(0, 0.8, 0.015); return V([0, 1.2, 3.7], [0, 1.2, 3.2], [0, 1.05, 0], 42); } },
  { t: 29.98, build(S) { ENV.demonWoods(S); SK(S, 'shinobuTeen', { expr: 'determined', pose: 'blade', res: 3 }); return V([0.3, 0.9, 3.0], [0, 1.0, 2.6], [0, 1.05, 0], 42); } },
  { t: 31.15, build(S) { ENV.demonWoods(S, { eyes: 0 }); dem(S, { z: -1.4, h: 4.0, pose: 'up' }); SK(S, 'shinobuTeen', { z: 1.0, h: 1.15, back: true }); hit(0.05, REDC, 0.6, 0.05); return V([0, 0.5, 4.2], [0, 0.55, 3.8], [0, 1.5, 0], 50); } },
  { t: 32.1, build(S) { ENV.demonWoods(S, { eyes: 0 }); const s = SK(S, 'shinobuTeen', { x: -0.25, z: 0.3, expr: 'angry', pose: 'raise', h: 1.4 }); dem(S, { x: 0.45, z: -0.5, h: 2.7 }); slash(0.35); hit(0.5, '255,255,255', 0.9, 0.07); onUpdate(lt => { s.position.x = -0.25 - 0.2 * ease(clamp((lt - 0.5) / 0.25, 0, 1)); }); return V([0, 1.0, 4.2], [0, 1.0, 3.7], [0, 1.2, 0], 44); } },
  { t: 33.1, build(S) { ENV.demonWoods(S, { eyes: 0 }); SK(S, 'shinobuTeen', { expr: 'pained', res: 4 }); dem(S, { z: -1.5, h: 3.4, expr: 'laugh', tint: '#5A3A48' }); return faceIn(SH, 1.6); } },
  { t: 34.05, build(S) { ENV.home(S, { mood: 'night' }); ENV.candle(S, 0.75, 0.8, -0.3); SK(S, 'shinobuTeen', { expr: 'determined', pose: 'hold' }); for (const [x, y] of [[-0.85, 0.55], [-0.6, 0.45], [0.55, 0.5]]) vial(S, { x, y, z: 0.5, s: 0.4 }); return V([0, 1.2, 3.4], [0, 1.15, 2.9], [0, 1.0, 0], 42); } },
  { t: 35.68, build(S) { ENV.void(S, VV); vial(S, { y: 1.5 }); hit(0.05, VIO, 0.8, 0.04); lines(0.5, VIO); return V([0, 1.45, 3.0], [0, 1.45, 2.4], [0, 1.42, 0], 42); } },
  { t: 36.4, build(S) { ENV.wisteria(S); clusters(S, { y: 2.3 }); SK(S, 'shinobuTeen', { expr: 'neutral', z: 0.2 }); return V([0, 1.3, 3.8], [0, 1.4, 3.2], [0, 1.35, 0], 44); } },
  // ===== KANAO
  { t: 37.55, build(S) { ENV.slum(S); K(S, 'kanaoKid', { h: 1.05, expr: 'blank' }); A(S, 'thug', { x: 0.55, z: -0.4, expr: 'cold' }); return V([0, 1.0, 3.7], [0, 0.95, 3.2], [0.1, 0.9, 0], 42); } },
  { t: 38.6, build(S) { ENV.slum(S); K(S, 'kanaoKid', { h: 1.05, x: 0, z: 0.1, expr: 'blank' }); A(S, 'kanae', { x: -0.55, z: -0.1, expr: 'smile' }); SK(S, 'shinobuTeen', { x: 0.55, z: -0.1, expr: 'neutral', h: 1.55 }); setBloom(0.6, 0.6, 0.94); return V([0, 1.1, 4.0], [0, 1.05, 3.4], [0, 1.0, 0], 42); } },
  { t: 40.25, build(S) { ENV.estate(S); K(S, 'kanaoKid', { h: 1.1, expr: 'neutral', res: 4 }); hit(0.05, PK, 0.5, 0.015); return faceIn(1.1, 1.2); } },
  // ===== DOMA
  { t: 40.92, build(S) { ENV.yoshiwara(S); walk(A(S, 'kanae', { z: 0.8, back: true }), -0.6, 0, 6); tintC(NIGHT, 0.4); return V([0, 1.2, 4.0], [0, 1.3, 3.6], [0, 1.2, -2], 44); } },
  { t: 41.65, build(S) { ENV.street(S, { night: true }); DO(S, 'domaF', { z: -2.6, pose: 'fans', expr: 'smileClosed' }); A(S, 'kanae', { x: 0.35, z: 1.3, back: true, h: 1.7 }); return V([-0.3, 1.3, 4.6], [-0.2, 1.3, 3.9], [-0.05, 1.2, -2], 42); } },
  { t: 42.7, build(S) { ENV.void(S, { top: '#02101E', bottom: '#2A7AA0', light: '#E0F8FF', snow: true }); DO(S, 'domaF', { expr: 'smile', res: 4 }); hit(0.35, ICE, 0.6, 0.02); return faceIn(2.15, 1.75); } },
  { t: 43.72, build(S) { return name(S, '童磨', 'DOMA', { fs: 260, kfs: 250, v: { top: '#02101E', bottom: '#1E5A80', light: '#E0F8FF' }, c: '#FFD890', g: '#E08A2A' }); } },
  { t: 44.5, build(S) { ENV.void(S, { top: '#04101E', bottom: '#2A6A90', light: '#E0F8FF', snow: true }); bigText(S, '上弦ノ弐', { y: 2.5, z: 0.4, w: 1.5, fs: 230, serif: true, color: '#FFE8A8', glow: '#E08A2A', stroke: '#2A1400' }); DO(S, 'domaF', { pose: 'fans', expr: 'evil' }); colorArc(S, 'glace', { t0: 0.15, z: -0.5, w: 2.7, hold: 2 }); hit(0.2, ICE, 0.7, 0.04); return V([0, 0.7, 4.8], [0, 0.8, 4.3], [0, 1.5, 0], 44); } },
  // ===== L'AUBE
  { t: 45.9, build(S) { ENV.street(S, { night: true }); const s = SK(S, 'shinobuTeen', { z: -2.2, expr: 'shock' }); walk(s, 2.0, 0, 13); lines(0.6, VIO); return V([0, 1.1, 3.6], [0, 1.1, 3.3], [0, 1.0, 0], 44); } },
  { t: 46.98, build(S) { ENV.ruins(S, { dawn: true }); kneel(A(S, 'kanae', { z: -0.6, expr: 'closed' }), 0.7); SK(S, 'shinobuTeen', { x: 0.42, z: 1.5, back: true, h: 1.5 }); flashAt(0, 0.4, '255,230,180', 0.6); return V([-0.3, 1.3, 4.7], [-0.2, 1.3, 4.2], [0, 1.0, 0], 42); } },
  { t: 48.05, build(S) { ENV.ruins(S, { dawn: true }); SK(S, 'shinobuTeen', { expr: 'cry', res: 4 }); hit(0.05, '255,255,255', 0.7, 0.03); return faceIn(SH, 1.45); } },
  { t: 48.9, build(S) { ENV.ruins(S, { dawn: true }); kneel(SK(S, 'shinobuTeen', { expr: 'sad', x: 0.32, z: -0.2 }), 0.45); const k = kneel(A(S, 'kanae', { expr: 'smile', x: -0.22, z: 0.05, h: 1.8 }), 0.72); onUpdate(() => { k.rotation.z = -0.38; }); return V([0, 1.15, 3.4], [0, 1.0, 2.9], [0, 0.72, 0], 42); } },
  { t: 50.42, build(S) { ENV.sakura(S); SK(S, 'shinobuKid', { x: 0.36, expr: 'smile', h: 1.6 }); K(S, 'kanaoKid', { x: -0.36, h: 1.15, expr: 'smile' }); setBloom(0.7, 0.6, 0.9); tintC('255,235,210', 0.4); return V([0, 1.1, 3.6], [0, 1.1, 3.1], [0, 0.95, 0], 42); } },
  { t: 51.65, build(S) { ENV.void(S, { ...RD, embers: true }); SK(S, 'shinobuTeen', { expr: 'angry', res: 4 }); hit(0.4, REDC, 0.9, 0.04); lines(0.8, '255,150,140', 0.4); return faceIn(SH, 1.5); } },
  { t: 52.78, build(S) { ENV.ruins(S, { dawn: true }); SK(S, 'shinobuTeen', { back: true, z: 0.4, h: 1.5 }); bigText(S, '14 ANS', { y: 2.4, z: -2, w: 2, fs: 200, ...vtext }); hit(0.05, VIO, 0.4, 0.02); return V([0, 1.1, 4.0], [0, 1.2, 4.3], [0, 1.25, 0], 44); } },
  // ===== LE MASQUE
  { t: 53.75, build(S) { ENV.home(S, { mood: 'dark' }); SK(S, 'shinobuTeen', { expr: 'cold' }); return V([-0.6, 1.0, 2.9], [-0.2, 1.05, 2.6], [0, 1.05, 0], 42); } },
  { t: 54.45, build(S) { ENV.void(S, VV); const m = SK(S, 'shinobuTeen', { expr: 'angry', res: 3 }); fadeOut(m, 0.55, 0.7); flies(S, 26, { t0: 0.6, burst: 2.2, w: 1.2, h: 1.6, y0: 0.4, z: 0.2, vy: 0.5 }); hit(0.55, VIO, 0.5, 0.02); return V([0, 1.1, 3.3], [0, 1.15, 2.9], [0, 1.1, 0], 42); } },
  { t: 56.08, build(S) { ENV.home(S, { mood: 'sunset' }); SK(S, 'shinobu', { back: true, res: 3 }); flashAt(0.1, 0.35, VIO, 0.5); return V([0.3, 0.9, 2.9], [-0.1, 1.0, 2.5], [0, 0.95, 0], 42); } },
  { t: 57.53, build(S) { ENV.void(S, { ...PINK, petals: true }); ghost(S, 'kanae', { x: -0.3, z: -0.7, h: 2.1, expr: 'smile' }); SK(S, 'shinobu', { x: 0.2, z: 0.3, expr: 'closed' }); return V([0, 1.2, 3.6], [0, 1.2, 3.1], [0, 1.15, 0], 42); } },
  { t: 58.72, build(S) { ENV.void(S, VV); const a = SK(S, 'shinobu', { expr: 'angry', res: 4, blink: false }), b = SK(S, 'shinobu', { expr: 'smile', res: 4, blink: false, z: 0.002 }); two(S, a, b, 0.55); hit(0.55, VIO, 0.7, 0.02); return face(SH, 1.25); } },
  { t: 59.95, build(S) { ENV.void(S, VV); bigText(S, '蟲柱', { y: 2.1, z: 0.3, w: 1.6, fs: 250, serif: true, ...vtext }); SK(S, 'shinobu', { pose: 'blade', expr: 'smile' }); flies(S, 14, { w: 2.8, z: -0.4 }); sting(S, { t0: 0.3, y: 1.0, z: -0.2, a: 0.35 }); hit(0.35, VIO, 0.8, 0.03); return V([0, 0.5, 4.2], [0, 0.6, 3.6], [0, 1.2, 0], 42); } },
  { t: 61.7, build(S) { ENV.roofNight(S); kneel(SK(S, 'shinobu', { x: 0.42, back: true, z: 0.2 }), 0.5); kneel(A(S, 'tanjiro', { x: -0.42, z: 0.2, back: true }), 0.55); return V([0, 1.3, 4.4], [0, 1.5, 4.0], [0, 1.5, -4], 44); } },
  { t: 62.7, build(S) { ENV.roofNight(S); A(S, 'tanjiro', { expr: 'sad', res: 4 }); return faceIn(1.85, 1.5); } },
  { t: 63.78, build(S) { ENV.roofNight(S); SK(S, 'shinobu', { expr: 'smile', res: 4, blink: false }); return face(SH, 1.15); } },
  { t: 64.85, build(S) { ENV.void(S, { ...RD, embers: true }); const a = SK(S, 'shinobu', { expr: 'smile', res: 4, blink: false }), b = SK(S, 'shinobu', { expr: 'angry', res: 4, blink: false, z: 0.002 }); two(S, a, b, 0.5); hit(0.5, REDC, 1, 0.04); lines(0.8, '255,130,120', 0.5); return faceIn(SH, 1.4); } },
  // ===== FORTERESSE INFINIE (alerte spoiler juste avant)
  { t: 66.2333, build(S) { INF(S); SK(S, 'shinobu', { back: true, z: 2 }); return V([0, 4.5, 9], [0, 2.0, 5.4], [0, 1.3, -8], 52); } },
  { t: 67.4, build(S) { ENV.lotusHall(S); DO(S, 'domaF', { z: -2.6, pose: 'fans', expr: 'smileClosed' }); SK(S, 'shinobu', { x: 0.4, z: 1.4, back: true, h: 1.5 }); hit(0.6, ICE, 0.4, 0.02); return V([-0.3, 1.5, 5.0], [-0.2, 1.3, 4.3], [0, 1.15, -1], 44); } },
  { t: 68.85, build(S) { ENV.lotusHall(S); const s = SK(S, 'shinobu', { x: -0.6, z: 0.5, expr: 'angry', pose: 'blade' }); DO(S, 'domaF', { x: 0.45, z: -0.3, pose: 'fans', expr: 'smile' }); onUpdate(lt => { s.position.x = -0.9 + 0.5 * ease(clamp(lt / 0.25, 0, 1)); }); sting(S, { t0: 0.2, y: 1.2, a: 0.25 }); hit(0.3, VIO, 0.8, 0.05); lines(0.7, VIO); return V([0, 1.1, 4.2], [0, 1.1, 3.7], [0, 1.2, 0], 44); } },
  { t: 69.75, build(S) { ENV.void(S, VV); DO(S, 'domaVein', { expr: 'shock' }); [[0.05, 0.3], [0.35, -0.5], [0.65, 0.9], [0.9, -0.1]].forEach(([t, a], i) => { sting(S, { t0: t, y: 1.2 + (i % 2) * 0.3, a, w: 3 }); hit(t + 0.08, VIO, 0.55, 0.05); }); flies(S, 12, { w: 2.6, z: 0.2 }); return V([0, 1.2, 3.9], [0, 1.3, 3.4], [0, 1.35, 0], 44); } },
  { t: 71.0, build(S) { ENV.lotusHall(S); const a = DO(S, 'domaVein', { expr: 'closed', res: 4, blink: false }), b = DO(S, 'domaNF', { expr: 'laugh', res: 4, blink: false, z: 0.002 }); two(S, a, b, 0.65); hit(0.65, ICE, 0.7, 0.02); return faceIn(2.15, 1.75); } },
  { t: 72.55, build(S) { ENV.lotusHall(S); SK(S, 'shinobuHurt', { x: -0.15, z: 0.2, expr: 'pained' }); DO(S, 'domaF', { x: 0.5, z: -1, pose: 'fans', expr: 'cold' }); colorArc(S, 'glace', { t0: 0.15, z: 0.6, w: 3 }); hit(0.32, '255,30,40', 0.95, 0.07); return V([0, 1.1, 3.9], [0, 1.1, 3.4], [0, 1.1, 0], 44); } },
  { t: 73.7, build(S) { ENV.lotusHall(S); const s = SK(S, 'shinobuHurt', { expr: 'pained' }); onUpdate(lt => { s.position.y = -0.62 * ease(clamp(lt / 0.35, 0, 1)); }); shakeAt(0.35, 0.3, 0.03); tintC('120,130,200', 0.35); return V([0, 1.3, 3.4], [0, 1.0, 3.0], [0, 0.7, 0], 42); } },
  { t: 74.6, build(S) { ENV.void(S, { ...PINK, petals: true }); kneel(SK(S, 'shinobuHurt', { x: 0.3, z: 0.7, back: true }), 0.6); ghost(S, 'kanae', { x: -0.15, z: -0.7, h: 2.0, expr: 'smile', opacity: 0.8 }); setBloom(0.6, 0.6, 0.9); return V([0.1, 1.1, 4.3], [0, 1.1, 3.7], [0, 1.0, 0], 42); } },
  { t: 76.45, build(S) { ENV.void(S, { ...PINK, petals: true }); A(S, 'kanae', { expr: 'determined', res: 4 }); hit(0.12, PK, 0.8, 0.02); return faceIn(1.85, 1.45); } },
  { t: 77.3, build(S) { ENV.lotusHall(S); const s = SK(S, 'shinobuHurt', { expr: 'determined', pose: 'blade' }); onUpdate(lt => { s.position.y = -0.6 * (1 - ease(clamp(lt / 0.5, 0, 1))); }); hit(0.45, VIO, 0.6, 0.03); return V([0, 0.5, 3.6], [0, 0.6, 3.1], [0, 1.05, 0], 46); } },
  { t: 78.2, build(S) { ENV.lotusHall(S); const s = SK(S, 'shinobuHurt', { expr: 'angry', pose: 'raise', h: 1.55 }); DO(S, 'domaF', { x: 0.25, z: -1.6, h: 2.3, pose: 'fans', expr: 'smile' }); onUpdate(lt => { s.position.x = Math.sin(lt * 17) * 0.55 * (1 - clamp(lt / 1.1, 0, 1)); s.position.z = 1.3 - lt * 1.2; s.position.y = Math.max(0, lt - 0.6) * 0.7; }); for (const [t, a] of [[0.1, 0.6], [0.35, -0.6], [0.6, 0.7], [0.9, 1.1]]) sting(S, { t0: t, y: 1.1, a, z: 0.3, w: 3 }); hit(0.95, VIO, 0.9, 0.06); lines(0.9, VIO); return V([0, 1.0, 4.6], [0, 1.1, 3.9], [0, 1.25, 0], 46); } },
  { t: 79.4, build(S) { ENV.lotusHall(S); DO(S, 'domaNF', { expr: 'smileClosed', pose: 'hug', z: 0 }); SK(S, 'shinobuHurt', { z: 0.25, back: true, h: 1.5 }); tintC('110,120,200', 0.3); return V([0.4, 1.4, 3.9], [0.1, 1.4, 3.2], [0, 1.25, 0], 42); } },
  { t: 80.8, build(S) { ENV.lotusHall(S); DO(S, 'domaNF', { expr: 'smileClosed', pose: 'hug', z: 0 }); fadeOut(SK(S, 'shinobuHurt', { z: 0.25, back: true, h: 1.5 }), 0.1, 0.5); flies(S, 30, { t0: 0.12, burst: 2.4, w: 1.2, h: 1.4, y0: 0.4, z: 0.6, vy: 0.9 }); hit(0.1, VIO, 0.7, 0.03); tintC('110,120,200', 0.3); return V([0, 1.3, 3.6], [0, 1.3, 3.3], [0, 1.2, 0], 42); } },
  { t: 81.8, build(S) { ENV.lotusHall(S); DO(S, 'domaNF', { expr: 'laugh', res: 4 }); lines(0.4, ICE); return faceIn(2.15, 1.8); } },
  // ===== C'ÉTAIT SON PLAN
  { t: 82.93, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A1050', light: '#E8D4FF' }); clip(S, 0, 1.5, 0, 1.1); hit(0.35, VIO, 0.8, 0.02); setBloom(0.8, 0.6, 0.85); return V([0, 1.5, 2.8], [0, 1.5, 2.2], [0, 1.5, 0], 42); } },
  { t: 83.95, build(S) { ENV.home(S, { mood: 'night' }); ENV.candle(S, -0.75, 0.7, -0.3); SK(S, 'shinobu', { expr: 'closed', pose: 'guard' }); vial(S, { x: 0.02, y: 0.98, z: 0.25, s: 0.34 }); tintC('200,190,255', 0.3); flashAt(0, 0.3, '255,255,255', 0.6); return V([0.3, 1.2, 3.0], [0, 1.2, 2.5], [0, 1.1, 0], 42); } },
  { t: 85.3, build(S) { ENV.void(S, VV); vial(S, { x: -0.55, y: 1.5, z: -0.1, s: 0.8 }); vial(S, { x: 0.55, y: 1.5, z: -0.1, s: 0.8 }); vial(S, { x: 0, y: 1.35, z: 0.3 }); return V([0, 1.4, 3.9], [0, 1.4, 3.2], [0, 1.38, 0], 42); } },
  { t: 86.9, build(S) { ENV.wisteria(S); clusters(S, { y: 2.25 }); SK(S, 'shinobu', { expr: 'neutral', tint: '#C8A0FF' }); glowSprite(S, '#9A50FF', 2.6, 0, 1.0, -0.2, 0.7); setBloom(0.8, 0.6, 0.85); return V([0, 1.0, 3.7], [0, 1.15, 3.1], [0, 1.15, 0], 42); } },
  { t: 88.33, build(S) { ENV.void(S, VV); bigText(S, '37 KG', { y: 1.95, z: -0.6, w: 2.0, fs: 250, color: '#FF3A3A' }); bigText(S, '毒', { y: 1.1, z: -0.8, w: 1.8, fs: 300, serif: true, ...vtext }); hit(0.05, VIO, 0.9, 0.05); lines(0.7, VIO); return V([0, 1.55, 3.2], [0, 1.55, 2.6], [0, 1.55, -0.6], 46); } },
  { t: 89.8, build(S) { ENV.lotusHall(S); const a = DO(S, 'domaNF', { expr: 'smile', res: 4, blink: false }), b = DO(S, 'domaVein', { expr: 'shock', res: 4, blink: false, z: 0.002 }); two(S, a, b, 0.7); hit(0.7, VIO, 0.8, 0.04); return faceIn(2.15, 1.75); } },
  { t: 91.35, build(S) { ENV.lotusHall(S); DO(S, 'domaMelt', { expr: 'scream', res: 4 }); particles(S, { n: 160, box: [1.4, 2.4, 0.6], center: [0, 0, 0.2], color: '#A060E0', size: 0.09, vel: [0, -0.7, 0], wobble: 0.1, additive: false }); hit(0.1, VIO, 0.8, 0.04); shakeAt(0.3, 1.0, 0.02); return faceIn(2.15, 1.7); } },
  { t: 92.92, build(S) { ENV.lotusHall(S); A(S, 'kanaoRed', { x: -0.45, expr: 'angry', pose: 'blade', h: 1.75 }); A(S, 'inosuke', { x: 0.5, z: -0.15, expr: 'neutral', pose: 'punch' }); lines(0.7, PK); hit(0.05, PK, 0.5, 0.03); return V([0, 0.9, 4.0], [0, 1.0, 3.5], [0, 1.1, 0], 44); } },
  { t: 93.9, build(S) { ENV.lotusHall(S); const d = DO(S, 'domaMelt', { z: -0.5, expr: 'shock' }); colorArc(S, 'fleur', { t0: 0.05, z: 0.3, y: 1.3, w: 3.2, hold: 0.2 }); slash(0.3); hit(0.45, '255,255,255', 1, 0.08); flashAt(0.55, 0.7, '255,230,245', 1); fadeOut(d, 0.55, 0.3); flies(S, 16, { t0: 0.55, burst: 1.8, w: 1.6, vy: 0.6, z: 0.3 }); return V([0, 1.2, 4.2], [0, 1.25, 3.7], [0, 1.3, 0], 44); } },
  // ===== L'AU-DELÀ
  { t: 95.15, build(S) { ENV.afterlife(S); fadeIn(0.25); const h = headOf(S, 'domaNF', 'smile', { y: 0.86, z: 0.3 }); h.scale.setScalar(0.4); SK(S, 'shinobu', { expr: 'neutral', z: 0, h: 1.85, pose: 'hug' }); return V([0, 1.3, 3.9], [0, 1.3, 3.3], [0, 1.15, 0], 42); } },
  { t: 96.15, build(S) { ENV.void(S, { ...PINK, petals: true }); headOf(S, 'domaNF', 'laugh', { y: 1.5 }); bigText(S, '♥', { x: 0.36, y: 2.4, z: 0.1, w: 0.9, fs: 330, color: '#FF4A7A' }); hit(0.05, PK, 0.5, 0.02); return V([0, 1.6, 3.4], [0, 1.6, 2.9], [0, 1.65, 0], 42); } },
  { t: 97.27, build(S) { ENV.afterlife(S); headOf(S, 'domaNF', 'smileClosed', { y: 1.45 }); tintC('255,150,110', 0.25); return V([0, 1.5, 3.2], [0, 1.5, 2.7], [0, 1.5, 0], 42); } },
  { t: 98.15, build(S) { ENV.void(S, { ...RD, embers: true }); bigText(S, '地獄', { y: 1.9, z: -0.8, w: 2.4, fs: 290, serif: true }); hit(0.05, REDC, 0.7, 0.03); return V([0, 1.7, 3.2], [0, 1.7, 2.7], [0, 1.75, -0.8], 46); } },
  { t: 99.12, build(S) { ENV.afterlife(S); SK(S, 'shinobu', { expr: 'neutral', res: 4, blink: false }); return faceIn(SH, 1.5); } },
  { t: 100.1, build(S) { ENV.void(S, VV); flies(S, 8, { w: 2.6, z: -0.6 }); SK(S, 'shinobu', { expr: 'smileClosed', res: 4 }); setBloom(0.6, 0.6, 0.92); return face(SH, 1.25); } },
  { t: 101.35, build(S) { ENV.void(S, VV); bigText(S, 'VA CREVER', { y: 1.95, z: -0.3, w: 1.42, fs: 165 }); SK(S, 'shinobu', { expr: 'laugh', z: 0.1, h: 1.6 }); hit(0.05, REDC, 0.9, 0.05); lines(0.8, VIO); return V([0, 1.25, 3.7], [0, 1.3, 3.2], [0, 1.25, 0], 42); } },
  // ===== RETROUVAILLES
  { t: 102.22, build(S) { ENV.whiteLight(S); flies(S, 8, { w: 3 }); A(S, 'kanae', { x: -0.4, z: -0.7, expr: 'smile', pose: 'reach', h: 1.95 }); walk(SK(S, 'shinobu', { x: 0.42, z: 1.3, back: true, h: 1.5 }), -0.8, 0, 9); fadeIn(0.2); return V([0, 1.2, 4.5], [0, 1.2, 4.0], [0, 1.1, 0], 42); } },
  { t: 103.2, build(S) { ENV.sakura(S); A(S, 'papa', { x: -0.42, z: -0.5, expr: 'smile', h: 2.15 }); A(S, 'maman', { x: 0.44, z: -0.5, expr: 'smile', h: 2.05 }); A(S, 'kanae', { x: -0.33, z: 0.4, expr: 'smileClosed', h: 1.35 }); SK(S, 'shinobu', { x: 0.34, z: 0.45, expr: 'peace', h: 1.22 }); flies(S, 6, { w: 3, z: -0.4, y0: 2.3, h: 0.8 }); setBloom(0.6, 0.6, 0.94); return V([0, 1.25, 4.6], [0, 1.25, 4.1], [0, 1.08, 0], 42); } },
  { t: 104.25, build(S) { ENV.sakura(S); SK(S, 'shinobu', { expr: 'closed', res: 4 }); setBloom(0.6, 0.6, 0.94); return faceIn(SH, 1.6); } },
  { t: 104.95, build(S) { ENV.sakura(S); flies(S, 9, { w: 2.6, z: -0.7 }); const a = SK(S, 'shinobu', { expr: 'closed', res: 4, blink: false }), b = SK(S, 'shinobu', { expr: 'smile', res: 4, blink: false, z: 0.002 }); two(S, a, b, 0.3); setBloom(0.6, 0.6, 0.93); const m = new THREE.Mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: '#BFE8FF' })); m.position.set(0.1, 1.2, 0.05); S.add(m); onUpdate(lt => { m.visible = lt > 0.7; m.scale.y = 1.5; m.position.y = 1.205 - clamp((lt - 0.7) * 0.12, 0, 0.12); }); return { ...cu(0, 0, 1.2, SH * 0.735), kick: 0.06, hand: 0.4 }; } },
  { t: 106.7, build(S) { ENV.void(S, { ...VV, petals: true }); [['rengoku', -0.8], ['gyomei', 0], ['zenitsu', 0.8]].forEach(([n, x], i) => A(S, n, { x, z: -0.3, h: i === 1 ? 2.1 : 1.85, tint: '#5A3A98', seed: i })); bigText(S, '?', { y: 2.45, z: 0.2, w: 1.9, fs: 420, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); hit(0.05, VIO, 0.5, 0.02); fadeEnd(2.85, 0.4); return V([0, 1.3, 5.2], [0, 1.3, 4.4], [0, 1.3, 0], 42); } },
];
export const END = 110.1;
