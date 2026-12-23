// Mitsuri Kanroji (Demon Slayer) : montage rapide (≈1 plan par seconde), même style que Shinobu
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh, rain, snowflakePattern } from './engine.js';
import { ENV, flies, sting, colorArc, demonEyes, hearts, ribbon, heartCurve, loopCurve, whipCurve, mochi, mochiRain, bowls, stone, sumo, mirror, wipe } from "./envs_mk.js";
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
    const gr = g.createRadialGradient(512, 260, 20, 512, 260, 175); gr.addColorStop(0, '#D8F8A0'); gr.addColorStop(0.45, iris); gr.addColorStop(1, '#1E5A2A');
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
  if (o.blank) setBloom(0.3, 0.5, 0.98); else setBloom(0.15, 0.4, 0.98);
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

const MH = 1.75, MI = (S, n = 'mitsuri', o = {}) => C(S, n, { h: MH, ...o });
const P2 = { top: '#3A0E2A', bottom: '#F07AA8', light: '#FFF0F6', petals: true }, GRN = { top: '#0E2A14', bottom: '#8ACB5A', light: '#F4FFE8' }, GRY = { top: '#0C0E14', bottom: '#5A6070', light: '#D8DCE8' }, FIRE = { top: '#1A0402', bottom: '#C8481A', light: '#FFE0B0', embers: true };
const ptext = { color: '#FFFFFF', glow: '#FF4A8A', stroke: '#4A0E2A' };
const soft = () => setBloom(0.6, 0.6, 0.94);
const twist = (m, a, sp = 2) => { onUpdate(lt => { m.rotation.z = Math.sin(lt * sp) * a; }); return m; };
const lift = (m, y0, y1, t0, d = 0.3) => { onUpdate(lt => { m.position.y = lerp(y0, y1, ease(clamp((lt - t0) / d, 0, 1))); }); return m; };
const animal = (S, n, v) => { ENV.void(S, v); C(S, n, { h: 2.0, expr: 'smile' }); hearts(S, 5, { w: 1.6, z: -0.4 }); hit(0.03, PK, 0.6, 0.03); return V([0, 1.35, 3.0], [0, 1.4, 2.5], [0, 1.4, 0], 42); };
const PILL = [['giyu', -0.98, -1.5, 0.42], ['shinobu', -0.5, -1.55, 0.5], ['tengen', 0, -1.6, 0.42], ['muichiro', 0.5, -1.55, 0.5], ['gyomei', 0.98, -1.6, 0.3], ['rengoku', -0.8, -0.7, 0], ['sanemi', 0.82, -0.7, 0], ['obanai', -0.3, -0.75, 0]];
const pillars = (S, tint) => PILL.forEach(([n, x, z, y], i) => C(S, n, { x, z, y, h: n === 'gyomei' ? 2.35 : n === 'tengen' ? 2.2 : n === 'shinobu' ? 1.65 : 1.9, tint, blink: false, seed: i }));

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0, build(S) { ENV.bridge(S, { grey: true }); A(S, 'suitor', { z: -0.6, x: 0.12, expr: 'cold' }); MI(S, 'mitsuriK', { x: -0.42, z: 1.2, back: true, h: 1.6 }); tintC('150,160,200', 0.5); return V([-0.1, 1.45, 4.4], [0, 1.45, 3.6], [0.05, 1.3, 0], 42); } },
  { t: 1.22, build(S) { return animal(S, 'bear', P2); } },
  { t: 1.74, build(S) { return animal(S, 'sanglier', { ...GRN, petals: true }); } },
  { t: 2.3, build(S) { return animal(S, 'vache', { top: '#0A1E3A', bottom: '#6AB0E8', light: '#F0F8FF', petals: true }); } },
  { t: 2.88, build(S) { ENV.sakura(S); ['bear', 'sanglier', 'vache'].forEach((n, i) => A(S, n, { x: (i - 1) * 0.62, z: -0.9, h: 1.9, seed: i })); MI(S, 'mitsuriK', { z: 0.7, expr: 'cry', h: 1.45 }); shakeAt(0, 0.5, 0.012); return V([0, 1.35, 4.5], [0, 1.3, 3.9], [0, 1.1, 0], 42); } },
  { t: 4.05, build(S) { return eyeShot(S, { iris: '#6ACB4A', tear: true, top: '#1A0614', bottom: '#4A1A34', d0: 1.75, d1: 1.4 }); } },
  { t: 4.95, build(S) { ENV.void(S, { ...GRY, snow: true }); const m = MI(S, 'mitsuriK', { expr: 'sad', opacity: 0.99 }); fadeOut(m, 0.35, 1.0); return V([0, 1.1, 3.3], [0, 1.1, 4.1], [0, 1.0, 0], 42); } },
  // ===== ENFANCE
  { t: 6.4, build(S) { return name(S, '甘露寺蜜璃', 'MITSURI', { fs: 180, kfs: 165, v: P2, c: '#C8F08A', g: '#F0408A' }); } },
  { t: 7.5, build(S) { ENV.home(S, { mood: 'sunset' }); A(S, 'villager', { x: -0.42, z: -0.5, expr: 'smile' }); A(S, 'mamanM', { x: 0.42, z: -0.5, expr: 'smile', h: 1.75 }); K(S, 'mitsuriKid', { z: 0.4, h: 0.95, expr: 'laugh' }); hearts(S, 7, { w: 1.7, z: -0.2, y0: 1.2 }); setBloom(0.7, 0.6, 0.9); return V([0, 1.2, 4.4], [0, 1.15, 3.8], [0, 1.0, 0], 42); } },
  { t: 9.2, build(S) { ENV.home(S, { mood: 'sunset' }); K(S, 'mitsuriKid', { h: 1.1, expr: 'smile', res: 4 }); return faceIn(1.1, 1.25); } },
  { t: 9.95, build(S) { ENV.void(S, P2); word(S, '?!', { ...ptext, y: 1.95, z: -0.8, fs: 300 }); K(S, 'mitsuriKid', { h: 1.2, expr: 'shock', pose: 'up' }); hit(0.04, PK, 0.8, 0.03); lines(0.6, PK); return V([0, 1.0, 3.4], [0, 1.0, 2.9], [0, 1.05, 0], 42); } },
  { t: 10.8, build(S) { ENV.estate(S, { n: 0 }); stone(S, { x: 0.32, y: 0.38, z: 0.1, s: 0.95 }); K(S, 'mitsuriKid', { x: -0.38, h: 0.85, expr: 'neutral' }); return V([0, 0.75, 3.4], [0, 0.7, 2.9], [0, 0.55, 0], 42); } },
  { t: 11.72, build(S) { ENV.estate(S, { n: 0 }); K(S, 'mitsuriKid', { h: 0.95, expr: 'laugh', pose: 'up' }); lift(stone(S, { s: 1.0, z: 0.05 }), 0.55, 1.3, 0.15); shakeAt(0.4, 0.4, 0.03); flashAt(0.42, 0.3, '255,255,255', 0.6); lines(0.7, PK, 0.42); return V([0, 0.6, 3.6], [0, 0.65, 3.1], [0, 0.85, 0], 44); } },
  { t: 12.62, build(S) { ENV.void(S, P2); word(S, '15 KG', { color: '#FF3A5A', glow: '#FFFFFF', y: 2.15, z: 0.2, w: 1.55, fs: 270 }); K(S, 'mitsuriKid', { h: 0.95, expr: 'smileClosed', pose: 'up' }); twist(stone(S, { s: 1.0, z: 0.05, y: 1.3 }), 0.08, 5); hit(0.04, PK, 0.8, 0.05); return V([0, 1.1, 4.1], [0, 1.15, 3.6], [0, 1.2, 0], 42); } },
  { t: 13.4, build(S) { ENV.estate(S, { n: 0 }); fall(A(S, 'mamanM', { x: 0.35, z: -0.4, expr: 'shock', h: 1.7 }), 0.35, 0.3, 0.8); K(S, 'mitsuriKid', { x: -0.4, z: 0.3, h: 0.9, pose: 'up', expr: 'laugh' }); stone(S, { x: -0.4, y: 1.22, z: 0.35, s: 0.8 }); shakeAt(0.6, 0.4, 0.04); return V([0, 1.1, 4.0], [0, 1.0, 3.5], [0, 0.9, 0], 42); } },
  { t: 14.1, build(S) { ENV.void(S, FIRE); word(S, 'x8', { color: '#FF3A2A', y: 2.0, z: -0.8, w: 2.2, fs: 380 }); MI(S, 'mitsuriB', { pose: 'up', expr: 'determined', h: 1.6 }); hit(0.04, REDC, 0.9, 0.05); lines(0.8, '255,200,160'); return V([0, 0.7, 3.9], [0, 0.8, 3.4], [0, 1.15, 0], 44); } },
  // ===== L'APPÉTIT
  { t: 15.8, build(S) { ENV.home(S, { mood: 'sunset' }); MI(S, 'mitsuriB', { expr: 'laugh', pose: 'hold', h: 1.6 }); bowls(S, -0.55, 0.45, 9); bowls(S, 0.55, 0.45, 12); bowls(S, 0.02, 0.6, 3); return V([0, 1.1, 3.9], [0, 1.05, 3.3], [0, 0.9, 0], 42); } },
  { t: 16.7, build(S) { ENV.dojo(S); [-0.62, 0, 0.62].forEach((x, i) => sumo(S, { x, z: i === 1 ? -0.2 : -0.7, h: 1.6, expr: i === 1 ? 'pained' : 'shock', belt: ['#3A4AA0', '#A03A3A', '#3A8A5A'][i] })); hit(0.05, '255,255,255', 0.5, 0.05); return V([0, 1.1, 4.3], [0, 1.05, 3.7], [0, 0.85, 0], 42); } },
  { t: 17.4, build(S) { ENV.dojo(S); [-0.6, 0.6].forEach(x => sumo(S, { x, z: -0.9, h: 1.5, expr: 'closed', rz: x > 0 ? -0.35 : 0.35 })); MI(S, 'mitsuriB', { z: 0.3, expr: 'laugh', pose: 'up', h: 1.5 }); bowls(S, -0.6, 0.6, 10, 0.9); bowls(S, 0.6, 0.6, 13, 0.9); return V([0, 1.1, 4.3], [0, 1.1, 3.8], [0, 0.95, 0], 42); } },
  { t: 17.95, build(S) { ENV.void(S, P2); mochi(S, { y: 1.45, s: 1.15 }); hearts(S, 8, { w: 1.6, z: -0.5 }); hit(0.04, PK, 0.7, 0.02); return V([0, 1.45, 3.2], [0, 1.45, 2.6], [0, 1.42, 0], 42); } },
  { t: 19.05, build(S) { ENV.sakura(S); MI(S, 'mitsuriB', { expr: 'smileClosed', pose: 'hold' }); mochi(S, { y: 0.82, s: 0.5, z: 0.15 }); soft(); return V([0, 1.2, 3.3], [0, 1.15, 2.8], [0, 1.05, 0], 42); } },
  { t: 20.0, build(S) { ENV.sakura(S); const a = MI(S, 'mitsuriB', { expr: 'laugh', res: 4, blink: false }), b = MI(S, 'mitsuriB', { expr: 'smileClosed', res: 4, blink: false, z: 0.002 }); const m = mochi(S, { s: 0.3, z: 0.12, y: 1.05 }); onUpdate(lt => { const q = (lt * 5 | 0) % 2, k = (lt * 2.5) % 1; a.visible = !q; b.visible = !!q; m.position.y = lerp(0.85, 1.17, k); m.scale.setScalar(1 - 0.6 * k); }); return faceIn(MH, 1.45); } },
  { t: 20.88, build(S) { ENV.void(S, P2); mochiRain(S, 42); bigText(S, '170', { color: '#FF3A5A', glow: '#FFFFFF', stroke: '#4A0E2A', y: 1.95, z: 0.4, w: 1.6, fs: 420 }); bigText(S, 'PAR JOUR', { ...ptext, y: 1.3, z: 0.4, w: 1.3, fs: 165 }); hit(0.04, PK, 0.9, 0.05); return V([0, 1.5, 4.1], [0, 1.5, 3.5], [0, 1.5, 0], 42); } },
  { t: 22.2, build(S) { ENV.home(S, { mood: 'sunset' }); MI(S, 'mitsuriB', { expr: 'laugh', h: 1.5, z: -0.2 }); for (const [x, y] of [[-0.55, 0.2], [0.55, 0.2], [-0.3, 0.18], [0.3, 0.18], [0, 0.16], [-0.45, 0.42], [0.45, 0.42]]) mochi(S, { x, y, z: 0.5 + y * 0.01, s: 0.4, p: x * 9 }); bigText(S, '8 MOIS', { ...ptext, y: 1.95, z: -0.4, w: 1.7, fs: 230 }); hit(0.04, PK, 0.5, 0.03); return V([0, 1.15, 4.0], [0, 1.1, 3.5], [0, 1.0, 0], 42); } },
  { t: 23.15, build(S) { ENV.home(S, { mood: 'day' }); MI(S, 'mitsuriB', { expr: 'shock', res: 4, blink: false }); lines(0.5, PK); return faceIn(MH, 1.45); } },
  { t: 23.95, build(S) { ENV.void(S, P2); wipe(MI(S, 'mitsuriB', { expr: 'shock', blink: false, bob: false, res: 3 }), MI(S, 'mitsuriK', { expr: 'shock', blink: false, bob: false, z: 0.002, res: 3 }), 0.5, 0.8, 1.76, -0.1); hit(1.08, PK, 0.8, 0.03); return V([0, 1.2, 3.1], [0, 1.25, 2.5], [0, 1.2, 0], 42); } },
  { t: 25.65, build(S) { ENV.void(S, GRN); MI(S, 'mitsuriK', { expr: 'smile', res: 4 }); hit(0.12, '200,255,160', 0.8, 0.03); return V([0.24, 0.72, 1.7], [0.2, 0.78, 1.45], [0.16, 0.76, 0], 40); } },
  // ===== LE RENDEZ-VOUS
  { t: 26.55, build(S) { ENV.bridge(S); MI(S, 'mitsuriK', { expr: 'smile' }); bigText(S, '17 ANS', { ...ptext, y: 2.35, z: -0.8, w: 1.7, fs: 220 }); soft(); hit(0.04, PK, 0.5, 0.02); return V([0, 1.2, 4.0], [0, 1.25, 3.5], [0, 1.25, 0], 42); } },
  { t: 27.45, build(S) { ENV.bridge(S); walk(A(S, 'suitor', { x: 0.42, z: -2.4, expr: 'neutral' }), 1.2, 0, 7); MI(S, 'mitsuriK', { x: -0.38, z: 1.0, back: true, h: 1.55 }); soft(); return V([-0.1, 1.4, 4.4], [0, 1.35, 3.9], [0.05, 1.15, 0], 42); } },
  { t: 28.85, build(S) { ENV.bridge(S); MI(S, 'mitsuriK', { expr: 'smile', res: 4 }); hearts(S, 9, { w: 1.0, z: -0.25, y0: 0.9, h: 0.9, size: 0.18 }); setBloom(0.7, 0.6, 0.9); return faceIn(MH, 1.4); } },
  { t: 29.68, build(S) { ENV.bridge(S, { grey: true }); A(S, 'suitor', { expr: 'cold', res: 4 }); tintC('140,150,190', 0.6); hit(0.05, '200,210,255', 0.6, 0.03); return faceIn(1.85, 1.4); } },
  { t: 30.75, build(S) { ENV.void(S, RD); MI(S, 'mitsuriK', { pose: 'up', expr: 'sad', h: 1.45 }); stone(S, { y: 1.78, s: 0.9, z: 0.05 }); hit(0.05, REDC, 0.8, 0.04); return V([0, 1.1, 4.1], [0, 1.1, 3.6], [0, 1.1, 0], 42); } },
  { t: 31.35, build(S) { ENV.void(S, RD); MI(S, 'mitsuriK', { pose: 'hold', expr: 'sad', h: 1.55 }); bowls(S, -0.55, 0.4, 10); bowls(S, 0.55, 0.4, 13); hit(0.05, REDC, 0.8, 0.04); return V([0, 1.1, 3.9], [0, 1.1, 3.4], [0, 0.95, 0], 42); } },
  { t: 32.2, build(S) { ENV.void(S, RD); two(S, MI(S, 'mitsuriK', { expr: 'shock', res: 4, blink: false }), MI(S, 'mitsuriK', { expr: 'cry', res: 4, blink: false, z: 0.002 }), 0.42); hit(0.42, REDC, 1, 0.04); return faceIn(MH, 1.45); } },
  // ===== ELLE SE CACHE
  { t: 33.05, build(S) { ENV.home(S, { mood: 'dark' }); kneel(MI(S, 'mitsuriK', { expr: 'cry', pose: 'hug' }), 0.55); return V([0, 1.3, 3.8], [0, 0.95, 3.2], [0, 0.65, 0], 42); } },
  { t: 34.1, build(S) { ENV.home(S, { mood: 'dark' }); MI(S, 'mitsuriK', { pose: 'cover', expr: 'sad', res: 3 }); fadeEnd(0.4, 0.3, 0.85); return faceIn(MH, 1.6); } },
  { t: 34.8, build(S) { ENV.home(S, { mood: 'night' }); wipe(MI(S, 'mitsuriK', { expr: 'sad', blink: false, bob: false, res: 3 }), MI(S, 'mitsuriDull', { expr: 'sad', blink: false, bob: false, z: 0.002, res: 3 }), 0.25, 0.95, 1.76, -0.1); return V([0, 1.25, 3.0], [0, 1.2, 2.6], [0, 1.15, 0], 42); } },
  { t: 36.2, build(S) { ENV.estate(S, { n: 0 }); twist(MI(S, 'mitsuriDull', { expr: 'pained', pose: 'hold', h: 1.65 }), 0.03, 11); const p = stone(S, { y: 0.66, z: 0.12, s: 0.36 }); twist(p, 0.08, 23); return V([0, 1.15, 3.6], [0, 1.1, 3.0], [0, 0.98, 0], 42); } },
  { t: 37.6, build(S) { ENV.home(S, { mood: 'dark' }); twist(MI(S, 'mitsuriDull', { expr: 'pained', h: 1.6, pose: 'hold' }), 0.05, 3.2); bowls(S, 0, 0.14, 1, 1.0, { y: 0.52 }); return V([0.1, 1.15, 3.6], [-0.1, 1.1, 3.1], [0, 0.95, 0], 42, { hand: 4 }); } },
  { t: 38.9, build(S) { ENV.void(S, GRY); MI(S, 'mitsuriDull', { expr: 'smile', res: 4 }); hit(0.05, '220,225,240', 0.5, 0.02); return faceIn(MH, 1.45); } },
  { t: 39.75, build(S) { ENV.bridge(S); A(S, 'suitor2', { expr: 'smile', pose: 'reach' }); hearts(S, 6, { w: 1.4, z: -0.3 }); soft(); return V([0, 1.3, 3.5], [0, 1.35, 3.0], [0, 1.2, 0], 42); } },
  { t: 40.55, build(S) { ENV.bridge(S); A(S, 'suitor2', { x: -0.4, expr: 'smileClosed' }); MI(S, 'mitsuriDull', { x: 0.4, expr: 'neutral', h: 1.65 }); return V([0, 1.25, 4.1], [0, 1.25, 3.6], [0, 1.05, 0], 42); } },
  { t: 41.35, build(S) { ENV.home(S, { mood: 'night' }); MI(S, 'mitsuriDull', { x: -0.42, z: 1.0, back: true, h: 1.45 }); mirror(S, 'mitsuriDull', 'neutral', { x: 0.22, y: 1.4, z: -0.2 }); return V([-0.1, 1.4, 3.9], [0, 1.4, 3.3], [0.02, 1.25, 0], 42); } },
  { t: 42.85, build(S) { ENV.home(S, { mood: 'night' }); mirror(S, 'mitsuriK', 'cry', { y: 1.4, s: 1.05 }); glowSprite(S, '#FF8AB8', 3.4, 0, 1.4, -0.4, 0.6); hit(0.06, PK, 0.9, 0.03); return V([0, 1.42, 3.0], [0, 1.45, 2.3], [0, 1.4, 0], 42); } },
  { t: 44.15, build(S) { ENV.void(S, P2); MI(S, 'mitsuriDull', { expr: 'determined', res: 4 }); hit(0.25, '255,255,255', 0.9, 0.04); lines(0.8, PK, 0.25); return faceIn(MH, 1.4); } },
  { t: 45.0, build(S) { ENV.sagiri(S, { mood: 'sunset', fog: 0.1 }); walk(MI(S, 'mitsuriDull', { z: 0.9, back: true }), -0.6, 0, 6); return V([0, 1.1, 4.1], [0, 1.25, 4.3], [0, 1.2, -2], 44); } },
  { t: 46.0, build(S) { ENV.sakura(S); wipe(MI(S, 'mitsuriDull', { expr: 'determined', blink: false, bob: false, res: 3 }), MI(S, 'mitsuriK', { expr: 'determined', blink: false, bob: false, z: 0.002, res: 3 }), 0.2, 0.6, 1.76, -0.1); particles(S, { n: 160, box: [1.4, 2.2, 0.5], center: [0, 0, 0.1], color: '#1A161E', size: 0.05, vel: [0.9, 0.3, 0], additive: false }); hit(0.65, PK, 0.7, 0.02); soft(); return V([0, 1.2, 3.2], [0, 1.25, 2.7], [0, 1.15, 0], 42); } },
  // ===== LES POURFENDEURS
  { t: 47.2, build(S) { ENV.wisteria(S, { gate: true }); MI(S, 'mitsuriK', { z: 1.0, back: true, h: 1.6 }); return V([0, 1.0, 4.3], [0, 1.3, 3.8], [0, 1.5, -3], 46); } },
  { t: 48.0, build(S) { ENV.demonWoods(S, { eyes: 6 }); C(S, 'slayer', { x: -0.55, z: -0.5, pose: 'blade', expr: 'determined', h: 1.85 }); C(S, 'giyu', { x: 0.5, z: -0.6, pose: 'blade', expr: 'cold', h: 1.9 }); C(S, 'zenitsu', { x: 0, z: 0.1, pose: 'sword', expr: 'determined', h: 1.75 }); return V([0, 0.7, 4.4], [0, 0.8, 3.9], [0, 1.2, 0], 44); } },
  { t: 49.0, build(S) { ENV.demonWoods(S, { eyes: 9 }); const d = dem(S, { z: -0.6, pose: 'up', h: 2.3 }); slash(0.15); hit(0.25, '255,255,255', 1, 0.07); fadeOut(d, 0.35, 0.3); return V([0, 0.9, 4.0], [0, 1.0, 3.5], [0, 1.3, 0], 44); } },
  { t: 49.65, build(S) { ENV.wisteria(S); MI(S, 'mitsuriK', { expr: 'determined', res: 4 }); return faceIn(MH, 1.55); } },
  { t: 50.85, build(S) { ENV.void(S, P2); MI(S, 'mitsuriK', { expr: 'laugh', pose: 'fists' }); hearts(S, 16, { w: 1.8, z: -0.3, h: 1.7 }); hit(0.05, PK, 0.9, 0.03); setBloom(0.7, 0.6, 0.92); return V([0, 1.2, 3.4], [0, 1.25, 2.9], [0, 1.15, 0], 42); } },
  { t: 51.7, build(S) { ENV.void(S, P2); C(S, 'gyomei', { z: -1.0, h: 2.7, tint: '#050208', blink: false }); hearts(S, 12, { w: 1.9, z: -0.5, h: 2 }); MI(S, 'mitsuriK', { z: 0.8, back: true, h: 1.2, pose: 'up' }); return V([0, 1.1, 4.8], [0, 1.2, 4.3], [0, 1.4, 0], 44); } },
  // ===== RENGOKU
  { t: 52.62, build(S) { ENV.void(S, FIRE); C(S, 'rengoku', { back: true, h: 1.95 }); lines(0.4, '255,190,120'); return V([0, 0.8, 4.0], [0, 0.95, 3.5], [0, 1.2, 0], 44); } },
  { t: 53.4, build(S) { ENV.void(S, FIRE); bigText(S, '煉獄', { y: 2.35, z: 0.2, w: 1.5, fs: 250, serif: true, color: '#FFF0C0', glow: '#FF5A1A', stroke: '#3A0A00' }); C(S, 'rengoku', { pose: 'sword', expr: 'laugh', h: 1.9 }); colorArc(S, 'flamme', { t0: 0.1, z: -0.5, w: 2.7, hold: 2 }); hit(0.15, '255,170,90', 0.9, 0.04); return V([0, 0.8, 4.3], [0, 0.9, 3.8], [0, 1.35, 0], 42); } },
  { t: 54.65, build(S) { ENV.sagiri(S, { mood: 'day', fog: 0.08 }); for (const [x, z] of [[-0.6, 0.9], [0.62, -1.4]]) { const p = C(S, 'slayer', { x: x * 1.2, z, expr: 'closed', h: 1.5, seed: 2 }); onUpdate(() => { p.rotation.z = x > 0 ? 1.5 : -1.5; p.position.y = 0.24; }); } walk(MI(S, 'mitsuriT', { z: -0.6, expr: 'laugh', pose: 'fists', h: 1.65 }), 1.0, 0, 13); lines(0.4); return V([0, 1.1, 4.4], [0, 1.1, 4.0], [0, 0.95, 0], 42); } },
  { t: 55.6, build(S) { ENV.demonWoods(S, { eyes: 8 }); dem(S, { x: -0.6, z: -1.2, h: 2.2, expr: 'shock' }); dem(S, { x: 0.65, z: -1.4, h: 2.3, expr: 'shock' }); MI(S, 'mitsuriT', { pose: 'raise', expr: 'determined', z: 0.2 }); colorArc(S, 'flamme', { t0: 0.1, z: -0.3, w: 2.6, hold: 1 }); hit(0.2, '255,180,110', 0.8, 0.05); return V([0, 0.9, 4.2], [0, 0.95, 3.7], [0, 1.15, 0], 44); } },
  { t: 56.25, build(S) { ENV.wisteria(S, { dawn: true }); MI(S, 'mitsuriT', { x: 0.36, expr: 'laugh', pose: 'up', h: 1.65 }); C(S, 'rengoku', { x: -0.4, z: -0.25, expr: 'laugh', h: 1.85 }); soft(); flashAt(0, 0.35, '255,230,190', 0.6); return V([0, 1.2, 4.0], [0, 1.2, 3.5], [0, 1.1, 0], 42); } },
  // ===== SON SOUFFLE
  { t: 57.3, build(S) { ENV.void(S, FIRE); MI(S, 'mitsuriT', { expr: 'determined', pose: 'blade' }); colorArc(S, 'flamme', { t0: 0.15, z: -0.4, w: 2.6, hold: 0.8 }); lines(0.5, '255,190,120'); return V([0, 0.9, 3.9], [0, 1.0, 3.4], [0, 1.1, 0], 42); } },
  { t: 58.6, build(S) { ENV.void(S, GRY); MI(S, 'mitsuriT', { expr: 'pained', res: 3 }); ash(S, 0, 0.2, '#FF9A4A', 120); return faceIn(MH, 1.7); } },
  { t: 59.8, build(S) { return eyeShot(S, { iris: '#6ACB4A', open: 0.1, top: '#3A0E2A', bottom: '#F07AA8', d0: 1.8, d1: 1.3 }); } },
  { t: 60.55, build(S) { ENV.void(S, P2); MI(S, 'mitsuri', { expr: 'smile', pose: 'raise' }); ribbon(S, loopCurve(0.7, 0.85), { t0: 0.05, dur: 0.6, y: 1.15, z: -0.35, width: 0.14 }); hit(0.1, PK, 0.6, 0.03); return V([0, 1.0, 4.0], [0, 1.1, 3.5], [0, 1.15, 0], 42); } },
  { t: 61.3, build(S) { ENV.void(S, P2); bigText(S, '恋', { ...ptext, serif: true, y: 1.55, z: -0.3, w: 2.4, fs: 380 }); ribbon(S, heartCurve(0.044), { t0: 0.1, dur: 0.55, y: 1.6, z: 0.2, width: 0.13 }); hearts(S, 10, { w: 1.9, z: -0.6, t0: 0.4 }); hit(0.62, PK, 0.9, 0.04); return V([0, 1.55, 3.9], [0, 1.55, 3.3], [0, 1.55, 0], 42); } },
  { t: 62.65, build(S) { ENV.sakura(S); MI(S, 'mitsuri', { pose: 'blade', expr: 'smile' }); soft(); return V([0.15, 1.15, 3.4], [0.05, 1.15, 2.9], [0.05, 1.1, 0], 42, { linear: true }); } },
  { t: 63.6, build(S) { ENV.demonWoods(S, { eyes: 6 }); const d = dem(S, { x: -0.55, z: -0.8, h: 2.3, expr: 'shock' }); MI(S, 'mitsuri', { x: 0.4, z: 0.3, expr: 'determined', pose: 'reach', flip: true, h: 1.65 }); ribbon(S, whipCurve, { t0: 0.1, dur: 0.35, x: -0.1, y: 0.9, z: 0.5, width: 0.1 }); hit(0.45, PK, 1, 0.07); fadeOut(d, 0.55, 0.4); lines(0.7, PK, 0.4); return V([0, 1.0, 4.2], [0, 1.0, 3.7], [0, 1.1, 0], 44); } },
  // ===== LE CHEF
  { t: 64.75, build(S) { ENV.estate(S, { n: 4 }); C(S, 'kagaya', { z: -0.8, expr: 'smile', h: 1.85 }); kneel(MI(S, 'mitsuri', { x: 0.3, z: 1.2, back: true, h: 1.55 }), 0.5); fadeIn(0.2); return V([-0.3, 1.4, 4.5], [-0.15, 1.35, 3.9], [0, 1.0, 0], 42); } },
  { t: 65.75, build(S) { ENV.estate(S, { n: 4 }); C(S, 'kagaya', { expr: 'smile', h: 1.85, res: 4 }); soft(); return faceIn(1.85, 1.5); } },
  { t: 66.8, build(S) { ENV.void(S, GOLD); K(S, 'mitsuriKid', { h: 1.05, expr: 'laugh', pose: 'up' }); twist(stone(S, { y: 1.42, z: 0.05, s: 1.0 }), 0.06, 4); glowSprite(S, '#FFD890', 4, 0, 1.2, -0.6, 0.6); hit(0.6, '255,230,170', 0.6, 0.03); return V([0, 1.0, 3.9], [0, 1.0, 3.3], [0, 1.0, 0], 42); } },
  { t: 68.1, build(S) { ENV.void(S, GRY); A(S, 'suitor', { z: -0.3, expr: 'angry' }); A(S, 'villagerW', { x: -0.62, z: -0.9, expr: 'cold', h: 1.7 }); A(S, 'thug', { x: 0.62, z: -0.9, expr: 'evil' }); tintC('120,130,170', 0.5); return V([0, 1.3, 4.0], [0, 1.3, 3.5], [0, 1.15, 0], 42); } },
  { t: 69.15, build(S) { ENV.void(S, GRN); const m = A(S, 'suitor', { expr: 'angry' }); onUpdate(lt => { const k = 1 - 0.62 * ease(clamp((lt - 0.25) / 0.35, 0, 1)); m.scale.x = k; m.scale.y = k; }); hit(0.25, '180,255,140', 0.6, 0.02); return V([0, 1.1, 3.8], [0, 1.0, 3.4], [0, 0.95, 0], 42); } },
  { t: 70.1, build(S) { ENV.estate(S, { n: 4 }); two(S, MI(S, 'mitsuri', { expr: 'shock', res: 4, blink: false }), MI(S, 'mitsuri', { expr: 'cry', res: 4, blink: false, z: 0.002 }), 0.5); flashAt(0.5, 0.3, '200,230,255', 0.5); soft(); return faceIn(MH, 1.45); } },
  { t: 71.45, build(S) { ENV.void(S, VV); MI(S, 'mitsuriDull', { expr: 'closed' }); ghost(S, 'mitsuriK', { z: -0.6, h: 2.5, expr: 'sad', tint: '#FFD0E4' }); return V([0, 1.25, 3.9], [0, 1.3, 3.4], [0, 1.25, 0], 42); } },
  { t: 72.6, build(S) { ENV.void(S, { ...GOLD, petals: true }); MI(S, 'mitsuri', { expr: 'smile', pose: 'wide' }); glowSprite(S, '#FFE0A0', 5, 0, 1.2, -0.7, 0.6); ring(S, 0, 1.1, -0.3, 0.1, '#FFD070', 1.6); hit(0.1, '255,235,190', 0.9, 0.03); setBloom(0.6, 0.6, 0.94); return V([0, 1.0, 4.0], [0, 1.1, 3.4], [0, 1.1, 0], 42); } },
  // ===== PILIER
  { t: 73.75, build(S) { ENV.bridge(S, { grey: true }); MI(S, 'mitsuriK', { back: true, z: -0.6 }); tintC('150,160,210', 0.6); return V([0, 1.3, 3.2], [0, 1.4, 4.2], [0, 1.1, -0.6], 42); } },
  { t: 75.05, build(S) { ENV.estate(S, { n: 0, sunset: true }); pillars(S, '#54547E'); return V([0, 0.6, 4.6], [0, 0.8, 4.1], [0, 1.25, -0.5], 44); } },
  { t: 76.15, build(S) { ENV.estate(S, { n: 0, sunset: true }); pillars(S, '#54547E'); MI(S, 'mitsuri', { x: 0.12, z: 0.3, expr: 'smile', h: 1.7 }); glowSprite(S, '#FF8AB8', 3, 0, 1.1, 0.2, 0.4); hit(0.06, PK, 0.9, 0.04); lines(0.4, PK); return V([0, 0.9, 4.7], [0, 1.0, 4.1], [0, 1.2, 0], 44); } },
  { t: 77.9, build(S) { ENV.void(S, P2); MI(S, 'mitsuri', { expr: 'determined', res: 4 }); hit(0.05, PK, 0.8, 0.03); lines(0.6, PK); return faceIn(MH, 1.5); } },
  { t: 79.2, build(S) { ENV.void(S, P2); bigText(S, '恋柱', { ...ptext, serif: true, y: 2.3, z: 0.35, w: 1.6, fs: 260 }); MI(S, 'mitsuri', { pose: 'blade', expr: 'smile' }); ribbon(S, loopCurve(0.8, 0.8), { t0: 0.1, dur: 0.6, y: 1.0, z: -0.4, width: 0.13 }); hearts(S, 9, { w: 1.9, z: -0.7 }); hit(0.15, PK, 1, 0.04); return V([0, 0.6, 4.3], [0, 0.7, 3.8], [0, 1.3, 0], 42); } },
  { t: 80.6, build(S) { ENV.sakura(S); MI(S, 'mitsuri', { back: true, res: 4 }); soft(); return V([0, 1.0, 2.9], [0, 1.05, 2.5], [0, 0.98, 0], 42); } },
  { t: 81.45, build(S) { ENV.sakura(S); two(S, MI(S, 'mitsuri', { expr: 'closed', res: 4, blink: false }), MI(S, 'mitsuri', { expr: 'smile', res: 4, blink: false, z: 0.002 }), 0.3); hearts(S, 6, { w: 1.0, z: -0.3, size: 0.16, t0: 0.4 }); setBloom(0.6, 0.6, 0.93); return { ...cu(0, 0, 1.3, MH * 0.72), kick: 0.06, hand: 0.4 }; } },
  { t: 83.15, build(S) { ENV.void(S, P2); [['gyomei', -0.62], ['tengen', 0], ['sanemi', 0.62]].forEach(([n, x], i) => A(S, n, { x, z: -0.3, h: i === 0 ? 2.1 : 1.9, tint: '#6A2A5A', blink: false, seed: i })); bigText(S, '?', { y: 2.45, z: 0.2, w: 1.9, fs: 420, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); hit(0.05, PK, 0.5, 0.02); fadeEnd(4.6, 0.5); return V([0, 1.3, 5.2], [0, 1.3, 4.4], [0, 1.3, 0], 42); } },
];
export const END = 88.3;
