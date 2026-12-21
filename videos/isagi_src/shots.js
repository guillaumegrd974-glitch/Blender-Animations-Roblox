// Yoichi Isagi (Blue Lock) : montage rapide (≈1 plan par seconde), même style que Tokito/Obito
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh } from './engine.js';
import { ENV, rockMesh, cabin, ball, goal } from './envs_bl.js';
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

// ----- spécifique Isagi
const PH = 1.85;
const P = (S, name, o = {}) => C(S, name, { h: PH, ...o });
const pcu = (x = 0, z = 0, d = 1.2) => cu(x, z, d, 1.36);
const pcuIn = (x = 0, z = 0, d = 1.5) => cuIn(x, z, d, 1.36);
const BLUE = '90,180,255';
function kick(S, from, to, t0 = 0, dur = 0.5, arc = 0.5, o = {}) {
  const b = ball(S, from[0], from[1], from[2], o.r || 0.11, { glow: o.glow });
  onUpdate(lt => { const k = clamp((lt - t0) / dur, 0, 1); b.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * arc, lerp(from[2], to[2], k)); });
  if (o.trail) { const tr = glowSprite(S, o.trail, 0.8, from[0], from[1], from[2], 0.7); onUpdate(() => tr.position.copy(b.position)); }
  return b;
}
function panel(S, key, w, h, draw, o = {}) { return texPlane(S, key, w, h, draw, { pw: o.pw || 1024, ph: o.ph || Math.round(1024 * h / w), fog: false, ...o }); }
function scoreboard(S, o = {}) {
  return panel(S, 'score', 2.1, 1.05, (g, w, h) => {
    g.fillStyle = '#0A0C14'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3A4058'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
    g.font = '900 64px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFD21E';
    g.fillText('ICHINAN', w * 0.27, h * 0.25); g.fillText('MATSUKAZE', w * 0.73, h * 0.25);
    g.font = '900 190px Mont'; g.fillStyle = '#FF3A2A'; g.shadowColor = '#FF2A1A'; g.shadowBlur = 30; g.fillText('FIN', w / 2, h * 0.64);
  }, { x: o.x || 0, y: o.y || 2.4, z: o.z || -3 });
}
function letter(S, o = {}) {
  return panel(S, 'letter', 1.6, 1.0, (g, w, h) => {
    g.fillStyle = '#F4F0E6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B8B0A0'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
    g.beginPath(); g.arc(w / 2, h * 0.55, 70, 0, 7); g.fillStyle = '#1A3AB8'; g.fill();
    g.font = '900 52px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFF'; g.fillText('JFU', w / 2, h * 0.55);
    g.fillStyle = '#2A2A30'; g.font = '800 48px Mont'; g.fillText('ISAGI YOICHI', w / 2, h * 0.86);
  }, { x: o.x || 0, y: o.y || 1.5, z: o.z || 0, ph: 640 });
}
function frame(S, x, y, z, w, h, color = '#2AA8FF') {
  const m = M.emis(color, 2.2);
  box(S, w + 0.12, 0.06, 0.06, m, x, y + h / 2, z, 0, false); box(S, w + 0.12, 0.06, 0.06, m, x, y - h / 2, z, 0, false);
  box(S, 0.06, h, 0.06, m, x - w / 2, y, z, 0, false); box(S, 0.06, h, 0.06, m, x + w / 2, y, z, 0, false);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#06122A' })); bg.position.set(x, y, z - 0.05); S.add(bg);
  const scan = canvasTex('scan', 8, 256, (g, ww, hh) => { for (let i = 0; i < hh; i += 4) { g.fillStyle = 'rgba(120,200,255,0.12)'; g.fillRect(0, i, ww, 2); } });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: scan, transparent: true, depthWrite: false })); sc.position.set(x, y, z + 0.6); S.add(sc);
  return bg;
}
// salle Blue Lock + écran géant avec Ego
function egoScreen(S, o = {}) {
  ENV.blRoom(S, o);
  frame(S, 0, 2.2, -2, 2.2, 3.0);
  P(S, 'ego', { z: -1.95, y: 0.65, expr: o.expr || 'evil', h: 3.0, pose: o.pose || 'down', tint: '#B8D8FF' });
  setBloom(0.8, 0.5, 0.85);
}
// vue du dessus : échiquier / lignes de jeu
function chessShot(S, o = {}) {
  ENV.void(S, { top: '#000000', bottom: '#061226', floor: '#0A1830', light: '#9AC8FF' });
  const t = canvasTex('chess', 512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#1E7A3A' : '#2A8A46'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.stroke(); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshLambertMaterial({ map: t })); b.rotation.x = -Math.PI / 2; b.position.y = 0.01; S.add(b);
  const r = rng(o.seed || 3); const pts = [];
  for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 6.4, z = (r() - 0.5) * 6.4; const blue = i < 4; const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.35, 16), M.lam(blue ? '#2A62D8' : '#F2F2F4')); pc.position.set(x, 0.18, z); S.add(pc); pts.push([x, z]); }
  const me = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.45, 16), M.emis('#5AD0FF', 1.6)); me.position.set(0, 0.23, 0.6); S.add(me); glowSprite(S, '#5AD0FF', 1.6, 0, 0.4, 0.6, 0.8);
  pts.forEach(([x, z], i) => {
    const dx = x - 0, dz = z - 0.6, L = Math.hypot(dx, dz);
    const ln = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 1), M.emis(i < 4 ? '#5AD0FF' : '#FF4A4A', 2)); ln.rotation.y = Math.atan2(dx, dz); S.add(ln);
    onUpdate(lt => { const k = clamp((lt - 0.1 - i * 0.06) / 0.35, 0.001, 1); ln.scale.z = L * k; ln.position.set(dx * k / 2, 0.05, 0.6 + dz * k / 2); });
  });
  setBloom(1.0, 0.5, 0.75);
  return { from: [0, o.h0 || 9, 2.2], to: [0, o.h1 || 7.5, 1.6], look: [0, 0, 0.2], fov: 50, hand: 0.4 };
}
// gros plan d'un rival dans une lueur
function rivalShot(S, name, glow, o = {}) {
  ENV.void(S, { top: '#000000', bottom: o.bottom || '#0A1A3A', light: '#FFFFFF' });
  glowSprite(S, glow, 3.4, 0, 1.4, -0.9, 0.4);
  P(S, name, { expr: o.expr || 'smirk', res: 4, pose: o.pose });
  impactAt(0.02); flashAt(0.02, 0.3, o.flash || '255,255,255', 0.7); lines(0.6, o.lc || '255,255,255');
  setBloom(0.6, 0.5, 0.92);
  return o.cam || pcuIn(0, 0, 1.4);
}
function runner(S, name, x, z, vx, vz, o = {}) { const m = P(S, name, { x, z, expr: o.expr || 'fierce', pose: o.pose || 'fist', seed: o.seed || 1, flip: vx < 0, back: o.back }); walk(m, vz, vx, 11); return m; }
function timer(S, o = {}) {
  return panel(S, 'timer' + (o.n || ''), 2.4, 1.0, (g, w, h) => {}, { x: o.x || 0, y: o.y || 3.4, z: o.z || -4 });
}
const tm = (S, sec0, o = {}) => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.78), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false })); m.position.set(o.x || 0, o.y || 3.2, o.z || -3); S.add(m);
  let last = -1;
  onUpdate(lt => { const s = Math.max(0, sec0 - lt * (o.speed || 1)); const v = Math.floor(s * 100); if (v === last) return; last = v;
    g.clearRect(0, 0, 1024, 400); g.font = '900 260px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#FF2A1A'; g.shadowBlur = 40; g.fillStyle = s < 3 ? '#FF3A2A' : '#FFFFFF';
    g.fillText(`0:${String(Math.floor(s)).padStart(2, '0')}`, 512, 210); tex.needsUpdate = true; });
  return m;
};
const dispCtr = (S, from, to, look, fov = 44, extra = {}) => ({ from, to, look, fov, ...extra });

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.pitch(S, { mood: 'rain' }); P(S, 'isagi', { back: true, z: 1 }); P(S, 'mate', { x: 2.4, z: -2, expr: 'determined', pose: 'up' }); kick(S, [0.2, 0.11, 0.6], [2.2, 0.11, -1.8], 0.15, 0.7, 0.1); return dispCtr(S, [-0.8, 1.3, 4.0], [-0.6, 1.3, 3.4], [0.6, 1.1, -2], 46); } },
  { t: 0.81, build(S) { ENV.pitch(S, { mood: 'rain' }); P(S, 'isagi', { expr: 'sad', res: 4 }); return pcuIn(0, 0, 1.5); } },
  { t: 1.76, build(S) { ENV.pitch(S, { mood: 'rain' }); P(S, 'isagi', { expr: 'cry', pose: 'down', x: 0 }); bigText(S, 'PERDU', { y: 3.0, z: -3, w: 2.2, fs: 240 }); impactAt(0.05); flashAt(0.05, 0.3, '255,60,60', 0.6); return dispCtr(S, [0, 1.6, 4.2], [0, 1.6, 3.6], [0, 1.6, 0], 46); } },
  { t: 2.53, build(S) { ENV.pitch(S, { mood: 'day' }); P(S, 'isagi', { x: -0.4, expr: 'determined', pose: 'reach' }); P(S, 'mate', { x: 2.0, z: -1.5, expr: 'determined' }); kick(S, [0.1, 0.11, 0.4], [1.9, 0.11, -1.2], 0.1, 0.5, 0.05); lines(0.4); return dispCtr(S, [0.6, 1.2, 4.6], [0.6, 1.2, 4.0], [0.6, 1.0, -0.5], 44); } },
  { t: 3.05, build(S) { const c = kanjiShot(S, 'PASSE', { serif: false, fs: 230, w: 2.2, color: '#FFFFFF', glow: '#5AB0FF', stroke: '#001030', bottom: '#061A3A', light: '#9AC8FF', flash: BLUE, linesColor: BLUE }); kick(S, [-2.5, 1.0, -1.0], [2.5, 1.0, -1.0], 0, 0.5, 0.2); return c; } },
  { t: 3.86, build(S) { ENV.pitch(S, { mood: 'rain' }); P(S, 'isagi', { expr: 'sad', pose: 'down', h: PH }); return dispCtr(S, [0, 3.4, 3.8], [0, 2.8, 3.2], [0, 1.0, 0], 46); } },
  { t: 4.98, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0408', light: '#FF9080' }); ball(S, 0, 1.4, 0, 0.35, { spinSpeed: 2 }); bigText(S, 'GENTIL ?', { y: 2.6, z: -2, w: 2.2, fs: 220 }); return dispCtr(S, [0, 1.6, 2.6], [0, 1.6, 2.1], [0, 1.6, 0], 50); } },
  { t: 6.06, build(S) { ENV.pitch(S, { mood: 'red' }); P(S, 'isagi', { expr: 'angry', res: 4, pose: 'fists' }); impactAt(0.9); shakeAt(0.9, 0.4, 0.02); return pcuIn(0, 0, 1.4); } },
  // ===== LE LYCÉE
  { t: 7.62, build(S) { ENV.pitch(S, { mood: 'day' }); bigText(S, '潔 世一', { y: 3.1, z: -3, w: 3.0, fs: 260, serif: true, color: '#FFFFFF', glow: '#2A62D8', stroke: '#001030' }); P(S, 'isagi', { expr: 'neutral' }); flashAt(0, 0.3, BLUE, 0.6); impactAt(0.02); return dispCtr(S, [0, 0.4, 3.6], [0, 0.5, 3.1], [0, 1.8, 0], 50); } },
  { t: 8.49, build(S) { ENV.pitch(S, { mood: 'day' }); const i = P(S, 'isagi', { expr: 'determined', pose: 'fist', x: -1 }); walk(i, 0, 1.6, 11); kick(S, [-0.8, 0.11, 0.4], [1.6, 0.11, 0.4], 0, 1.0, 0.0); lines(0.4); return dispCtr(S, [-0.6, 1.0, 4.4], [0.8, 1.0, 4.0], [0, 0.9, 0], 44); } },
  { t: 9.75, build(S) { ENV.pitch(S, { mood: 'day' }); P(S, 'mate', { x: -1.2, z: -1, expr: 'laugh', pose: 'up' }); P(S, 'mate', { x: 1.2, z: -1.2, expr: 'smirk', seed: 3 }); P(S, 'isagi', { x: 0.1, z: 0.6, expr: 'smileClosed', pose: 'down' }); return dispCtr(S, [0, 1.3, 4.6], [0, 1.3, 4.1], [0, 1.1, -0.4], 44); } },
  { t: 10.77, build(S) { ENV.pitch(S, { mood: 'day' }); P(S, 'isagi', { expr: 'smile', pose: 'up', x: -0.3 }); P(S, 'mate', { x: 0.8, z: -0.6, expr: 'laugh', pose: 'up' }); setBloom(0.7, 0.5, 0.9); return dispCtr(S, [0.2, 1.4, 3.2], [0.2, 1.4, 2.8], [0.2, 1.3, 0], 44); } },
  // ===== LE MATCH
  { t: 12.07, build(S) { ENV.pitch(S, { mood: 'dusk' }); tm(S, 89.95 - 0, { speed: 0 }); const c = panel(S, 'min89', 1, 1, () => {}); c.visible = false; for (let k = 0; k < 6; k++) P(S, k % 2 ? 'mateK' : 'mate', { x: -3 + k * 1.2, z: -3 - (k % 3), expr: 'fierce', seed: k }); return dispCtr(S, [0, 2.4, 5], [0, 2.2, 4.4], [0, 1.6, -2], 50); } },
  { t: 13.11, build(S) { ENV.pitch(S, { mood: 'dusk' }); runner(S, 'mateK', -2, -1, 0.5, 1.5, { seed: 2 }); runner(S, 'mate', 1.5, -1.5, -0.4, 1.2, { seed: 4 }); kick(S, [-1.5, 0.11, 0.0], [1.6, 0.11, 0.5], 0, 1.1, 1.2); lines(0.5); return dispCtr(S, [0, 1.6, 5], [0.4, 1.6, 4.2], [0, 1.2, -1], 48); } },
  { t: 14.28, build(S) { bigText(S, 'NATIONAL', { y: 2.4, z: -2, w: 2.3, fs: 190, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); ENV.pitch(S, { mood: 'dusk', stadium: true }); impactAt(0.02); flashAt(0.02, 0.3, '255,230,150', 0.6); return dispCtr(S, [0, 2.4, 3.6], [0, 2.4, 3.0], [0, 2.4, -2], 50); } },
  { t: 14.9, build(S) { ENV.pitch(S, { mood: 'dusk', zGoal: -6 }); P(S, 'keeper', { z: -5, expr: 'fierce', pose: 'wide' }); P(S, 'isagi', { back: true, z: 0.6, pose: 'fist' }); ball(S, 0.25, 0.11, 0.4); return dispCtr(S, [0, 1.5, 3.0], [0, 1.5, 2.4], [0, 1.4, -5], 40); } },
  { t: 15.61, build(S) { ENV.pitch(S, { mood: 'dusk', zGoal: -6 }); P(S, 'keeper', { z: -5, expr: 'fierce', pose: 'wide', res: 3 }); lines(0.6, '255,200,150'); return dispCtr(S, [0, 1.4, 1.5], [0, 1.4, -1.5], [0, 1.4, -5], 40, { linear: true }); } },
  { t: 16.62, build(S) { const c = eyeShot(S, { blank: false, d0: 1.0, d1: 0.7, tear: false }); setBloom(0.35, 0.4, 0.97); return c; } },
  { t: 16.93, build(S) { ENV.pitch(S, { mood: 'dusk' }); P(S, 'isagi', { expr: 'pained', res: 4 }); onUpdate(lt => { overlay.tint = 0.4; overlay.tintColor = '120,140,200'; }); return pcu(0, 0, 1.3); } },
  { t: 17.48, build(S) { ENV.pitch(S, { mood: 'dusk' }); P(S, 'isagi', { x: -0.6, expr: 'pained', pose: 'reach' }); P(S, 'mate', { x: 2.4, z: -1.4, expr: 'shock' }); kick(S, [-0.3, 0.11, 0.4], [2.3, 0.11, -1.1], 0.1, 0.6, 0.05); lines(0.4, '255,220,180'); return dispCtr(S, [0.6, 1.3, 4.8], [0.8, 1.3, 4.2], [0.8, 1.0, -0.5], 44); } },
  { t: 18.42, build(S) { ENV.pitch(S, { mood: 'dusk', zGoal: -8 }); P(S, 'mate', { back: true, z: 0.4, pose: 'fist' }); P(S, 'keeper', { z: -7, x: -1, expr: 'fierce', pose: 'up' }); kick(S, [0.2, 0.11, 0.3], [5, 2.8, -8.6], 0.25, 0.6, 0.4, { trail: '#FFFFFF' }); return dispCtr(S, [0, 1.4, 3.2], [0, 1.5, 2.8], [0, 1.4, -7], 44); } },
  { t: 19.25, build(S) { const c = kanjiShot(S, 'RATÉ', { serif: false, fs: 240, w: 2.2 }); return c; } },
  { t: 20.25, build(S) { ENV.pitch(S, { mood: 'dusk' }); scoreboard(S, { y: 2.2, z: -2 }); return dispCtr(S, [0, 2.2, 1.8], [0, 2.2, 1.3], [0, 2.2, -2], 50); } },
  { t: 20.91, build(S) { ENV.pitch(S, { mood: 'rain' }); P(S, 'isagi', { expr: 'cry', res: 4 }); return pcuIn(0, 0, 1.4); } },
  { t: 21.3, build(S) { ENV.pitch(S, { mood: 'rain' }); const m = P(S, 'isagi', { expr: 'cry', pose: 'cover' }); onUpdate(lt => { m.position.y = -0.4 * clamp(lt / 0.3, 0, 1); }); return dispCtr(S, [0, 2.6, 3.4], [0, 2.4, 3.0], [0, 0.8, 0], 46); } },
  // ===== LA NUIT
  { t: 22.54, build(S) { ENV.bedroom(S); P(S, 'isagiPj', { x: 0.2, expr: 'sad', pose: 'down', h: PH }); return dispCtr(S, [0.4, 1.3, 3.6], [0.3, 1.3, 3.1], [0, 1.2, -1], 46); } },
  { t: 23.42, build(S) { ENV.bedroom(S); P(S, 'isagiPj', { expr: 'pained', res: 4 }); return pcu(0, 0, 1.25); } },
  { t: 23.96, build(S) { const c = kanjiShot(S, 'ET SI ?', { serif: false, fs: 230, w: 2.2, color: '#FFFFFF', glow: '#5AB0FF', stroke: '#001030', bottom: '#061A3A', light: '#9AC8FF', flash: BLUE, linesColor: BLUE }); return c; } },
  { t: 24.46, build(S) { ENV.pitch(S, { mood: 'red', zGoal: -8 }); P(S, 'isagi', { back: true, z: 0.4, pose: 'fist', tint: '#FFB0A0' }); kick(S, [0.2, 0.11, 0.3], [1.5, 1.5, -9], 0.05, 0.45, 0.3, { trail: '#FF6040' }); impactAt(0.5); lines(0.7, '255,120,100'); return dispCtr(S, [0, 1.3, 3.0], [0, 1.3, 2.4], [0, 1.4, -7], 44); } },
  // ===== BLUE LOCK
  { t: 25.23, build(S) { ENV.bedroom(S); onUpdate(lt => { overlay.tint = 0.0; }); const l = letter(S, { y: 1.2, z: 0 }); l.rotation.x = -0.5; glowSprite(S, '#5AB0FF', 1.6, 0, 1.2, -0.4, 0.3); return dispCtr(S, [0, 2.6, 2.6], [0, 2.4, 2.2], [0, 1.2, 0], 44); } },
  { t: 26.33, build(S) { ENV.void(S, { top: '#000000', bottom: '#061A3A', light: '#9AC8FF' }); letter(S, { y: 1.5, z: 0 }); glowSprite(S, '#2A7AFF', 2.6, 0, 1.5, -0.6, 0.35); flashAt(0, 0.3, BLUE, 0.5); return dispCtr(S, [0, 1.5, 3.6], [0, 1.5, 3.0], [0, 1.5, 0], 46); } },
  { t: 26.98, build(S) { ENV.bedroom(S); P(S, 'isagiPj', { expr: 'shock', res: 4 }); impactAt(0.03); lines(0.5, BLUE); return pcuIn(0, 0, 1.4); } },
  { t: 28.46, build(S) { ENV.blTower(S); bigText(S, '???', { y: 3, z: -3, w: 2.2, fs: 260, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030' }); return dispCtr(S, [0, 1.0, 12], [0, 1.2, 9], [0, 14, -40], 52); } },
  { t: 29.38, build(S) { ENV.blTower(S); flashAt(0, 0.4, BLUE, 0.9); impactAt(0.02); shakeAt(0.02, 0.5, 0.05); lines(0.6, BLUE); setBloom(1.1, 0.6, 0.7); return dispCtr(S, [0, 2, 26], [0, 6, 16], [0, 24, -40], 50); } },
  { t: 30.25, build(S) { ENV.blRoom(S); bigText(S, '300', { y: 4.2, z: -6, w: 3.4, fs: 320, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030' }); crowd(S, ['blPlayer', 'blPlayer2', 'kiraBL'], 26, { w: 10, z0: -1, d: 7, expr: 'fierce', pose: 'down' }); return dispCtr(S, [0, 2.4, 6], [0, 2.2, 5], [0, 2.0, -4], 52); } },
  { t: 31.42, build(S) { ENV.blTower(S); for (let k = 0; k < 8; k++) box(S, 0.12, 8, 0.12, M.lam('#2A3048'), -3.5 + k, 4, 2.5); P(S, 'isagiBL', { z: -1, expr: 'shock' }); return dispCtr(S, [0, 1.4, 5.2], [0, 1.4, 4.4], [0, 1.3, -1], 44); } },
  { t: 32.8, build(S) { ENV.void(S, { top: '#000000', bottom: '#061A3A', light: '#9AC8FF' }); const a = bigText(S, '300', { y: 1.6, z: -1.2, w: 3.0, fs: 320, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030' }); const b = bigText(S, '1', { y: 1.6, z: -1.19, w: 3.0, fs: 360, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); showAt(a, 0, 0.45); showAt(b, 0.45); impactAt(0.45); flashAt(0.45, 0.3, '255,230,150', 0.8); shakeAt(0.45, 0.4, 0.02); return dispCtr(S, [0, 1.6, 3.0], [0, 1.6, 2.6], [0, 1.6, -1.2], 46); } },
  { t: 33.52, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#1A3AB8', '#FFFFFF'] }); P(S, 'isagiZ', { expr: 'fierce', pose: 'up' }); fireworksLite(S); setBloom(1.0, 0.5, 0.8); return dispCtr(S, [0, 0.5, 3.8], [0, 0.6, 3.2], [0, 1.8, 0], 52); } },
  { t: 35.77, build(S) { ENV.blRoom(S, { red: true }); crowd(S, ['blPlayer', 'blPlayer2'], 18, { w: 9, z0: -1, d: 6, expr: 'sad', pose: 'down' }); return dispCtr(S, [0, 2.2, 5], [0, 2.0, 4.3], [0, 1.4, -3], 50); } },
  { t: 36.63, build(S) { const c = kanjiShot(S, 'JAMAIS', { serif: false, fs: 230, w: 2.2 }); return c; } },
  { t: 37.62, build(S) { ENV.blRoom(S, { red: true }); P(S, 'blPlayer2', { expr: 'cry', res: 4 }); onUpdate(() => { overlay.tint = 0.3; overlay.tintColor = '200,60,60'; }); return pcuIn(0, 0, 1.4); } },
  // ===== EGO
  { t: 38.68, build(S) { egoScreen(S, { expr: 'neutral' }); crowd(S, ['blPlayer', 'blPlayer2'], 10, { w: 6, z0: 2.2, d: 1.5, back: true, pose: 'down' }); return dispCtr(S, [0, 1.6, 6.4], [0, 1.8, 5.6], [0, 2.2, -2], 46); } },
  { t: 39.92, build(S) { egoScreen(S, { expr: 'evil' }); bigText(S, 'EGO', { y: 4.4, z: -1.5, w: 2.2, fs: 260, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030' }); impactAt(0.5); flashAt(0.5, 0.3, BLUE, 0.6); return dispCtr(S, [0, 2.6, 4.6], [0, 2.8, 3.8], [0, 2.9, -2], 46); } },
  { t: 40.96, build(S) { ENV.blRoom(S); P(S, 'ego', { expr: 'neutral', res: 4, h: 2.1 }); return cuIn(0, 0, 1.5, 1.55); } },
  { t: 41.65, build(S) { ENV.void(S, { top: '#000000', bottom: '#061A3A', light: '#9AC8FF' }); P(S, 'ego', { expr: 'evil', res: 4, h: 2.1 }); flashAt(0.1, 0.2, '255,255,255', 0.3); return { from: [0, 1.62, 0.9], to: [0, 1.62, 0.7], look: [0, 1.6, 0], fov: 40 }; } },
  { t: 42.48, build(S) { egoScreen(S, { expr: 'evil', pose: 'wide' }); impactAt(0.1); shakeAt(0.1, 0.5, 0.03); lines(0.6, BLUE); return dispCtr(S, [0, 2.3, 3.4], [0, 2.4, 2.8], [0, 2.6, -2], 46); } },
  { t: 43.51, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#1A3AB8', '#FFFFFF'] }); bigText(S, 'COUPE DU MONDE', { y: 3.4, z: -3, w: 2.4, fs: 92, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); const tr = panel(S, 'trophy', 0.9, 1.6, (g, w, h) => { g.fillStyle = '#E8B830'; g.strokeStyle = '#4A3008'; g.lineWidth = 10; g.beginPath(); g.moveTo(w * 0.3, h * 0.95); g.lineTo(w * 0.7, h * 0.95); g.lineTo(w * 0.6, h * 0.72); g.bezierCurveTo(w * 0.95, h * 0.5, w * 0.9, h * 0.1, w * 0.5, h * 0.06); g.bezierCurveTo(w * 0.1, h * 0.1, w * 0.05, h * 0.5, w * 0.4, h * 0.72); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2A8A46'; g.fillRect(w * 0.28, h * 0.86, w * 0.44, h * 0.06); }, { y: 1.5, z: 0, pw: 512, ph: 900 }); onUpdate(lt => { tr.rotation.y = lt * 0.6; }); setBloom(0.9, 0.5, 0.8); return dispCtr(S, [0, 1.8, 3.6], [0, 1.8, 3.0], [0, 1.9, 0], 50); } },
  { t: 44.96, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0408', light: '#FF9080' }); const t = bigText(S, '0', { y: 1.6, z: -1.2, w: 3.0, fs: 380 }); impactAt(0.02); flashAt(0.02, 0.3, '255,60,60', 0.7); return dispCtr(S, [0, 1.6, 3], [0, 1.6, 2.5], [0, 1.6, -1.2], 46); } },
  { t: 45.63, build(S) { egoScreen(S, { expr: 'evil' }); return dispCtr(S, [0, 2.8, 2.8], [0, 2.8, 2.3], [0, 2.85, -2], 44); } },
  { t: 46.28, build(S) { const c = kanjiShot(S, 'ÉGOÏSTE', { serif: false, fs: 200, w: 2.3 }); shakeAt(0.02, 0.8, 0.03); return c; } },
  // ===== JEU DU CHAT
  { t: 47.25, build(S) { ENV.blRoom(S); bigText(S, 'ÉPREUVE 1', { y: 4.0, z: -5, w: 3.4, fs: 220, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030' }); crowd(S, ['blPlayer', 'blPlayer2', 'isagiBL'], 11, { w: 8, z0: -1, d: 5, expr: 'determined', pose: 'down' }); return dispCtr(S, [0, 2.0, 6], [0, 2.0, 5.2], [0, 2.0, -3], 52); } },
  { t: 48.06, build(S) { ENV.blRoom(S); for (let k = 0; k < 5; k++) runner(S, k % 2 ? 'blPlayer' : 'blPlayer2', -4 + k * 2, -2 - (k % 2) * 1.5, (k % 2 ? 1 : -1) * 1.8, 0.4, { seed: k, expr: 'shock' }); kick(S, [-3, 0.11, 0], [3, 0.11, -1], 0, 1.0, 1.4); lines(0.4, BLUE); return dispCtr(S, [0, 2.4, 6], [0.6, 2.2, 5.2], [0, 1.0, -1], 50); } },
  { t: 48.97, build(S) { ENV.blRoom(S); tm(S, 15.9, { speed: 1, y: 3.6, z: -4 }); P(S, 'blPlayer2', { x: -0.8, expr: 'shock', pose: 'cover' }); ball(S, -0.5, 0.11, 0.6); return dispCtr(S, [0, 1.6, 5], [0, 1.6, 4.3], [0, 2.0, -2], 50); } },
  { t: 50.28, build(S) { const c = kanjiShot(S, 'ÉLIMINÉ', { serif: false, fs: 210, w: 2.3 }); return c; } },
  { t: 50.99, build(S) { ENV.blRoom(S, { red: true }); tm(S, 5.5, { speed: 1, y: 2.4, z: -2.5 }); onUpdate(() => { overlay.tint = 0.2; overlay.tintColor = '255,80,80'; }); return dispCtr(S, [0, 2.4, 2.2], [0, 2.4, 1.6], [0, 2.4, -2.5], 50); } },
  { t: 52.14, build(S) { ENV.blRoom(S); P(S, 'isagiBL', { expr: 'fierce', res: 4, pose: 'fist' }); glowSprite(S, '#2AA8FF', 2.4, 0, 1.4, -0.5, 0.5); lines(0.6, BLUE); return pcuIn(0, 0, 1.5); } },
  { t: 52.57, build(S) { ENV.blRoom(S); P(S, 'isagiBL', { back: true, z: 0.6, pose: 'fist' }); P(S, 'kiraBL', { z: -4.5, expr: 'smirk' }); kick(S, [0.2, 0.3, 0.3], [0, 1.2, -4.4], 0.1, 0.45, 0.3, { trail: '#5AD0FF' }); lines(0.7, BLUE); return dispCtr(S, [0.4, 1.5, 3.0], [0.4, 1.5, 2.4], [0, 1.3, -4], 42); } },
  { t: 53.32, build(S) { ENV.blRoom(S); P(S, 'kiraBL', { expr: 'shock', res: 4 }); ball(S, 0.32, 1.15, 0.25, 0.1); impactAt(0.05); flashAt(0.05, 0.3, '255,255,255', 0.8); shakeAt(0.05, 0.5, 0.03); return pcu(0, 0, 1.3); } },
  { t: 54.1, build(S) { ENV.pitch(S, { mood: 'day' }); bigText(S, 'KIRA', { y: 3.1, z: -3, w: 2.2, fs: 260, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); P(S, 'kiraR', { expr: 'smirk', pose: 'up' }); setBloom(0.9, 0.5, 0.85); return dispCtr(S, [0, 0.5, 3.8], [0, 0.6, 3.2], [0, 1.8, 0], 50); } },
  { t: 55.04, build(S) { ENV.pitch(S, { mood: 'dusk' }); P(S, 'kiraR', { x: -0.4, expr: 'laugh', pose: 'up' }); P(S, 'mateK', { x: 0.7, z: -0.6, expr: 'laugh', pose: 'up' }); P(S, 'isagi', { x: 1.6, z: 1.4, back: true }); return dispCtr(S, [1.8, 1.4, 4.6], [1.6, 1.4, 4.0], [0, 1.2, -0.5], 46); } },
  { t: 55.98, build(S) { ENV.pitch(S, { mood: 'rain' }); P(S, 'isagi', { expr: 'sad', res: 4 }); onUpdate(() => { overlay.tint = 0.3; overlay.tintColor = '100,120,160'; }); return pcu(0, 0, 1.3); } },
  { t: 56.86, build(S) { ENV.blRoom(S, { red: true }); const k = P(S, 'kiraBL', { back: true, z: -1 }); walk(k, -0.9, 0, 6); const d1 = box(S, 1.5, 3, 0.1, M.lam('#2A3048'), -0.8, 1.5, -4.5), d2 = box(S, 1.5, 3, 0.1, M.lam('#2A3048'), 0.8, 1.5, -4.5); onUpdate(lt => { const k2 = ease(clamp((lt - 0.4) / 0.5, 0, 1)); d1.position.x = -2.3 + k2 * 1.5; d2.position.x = 2.3 - k2 * 1.5; }); impactAt(0.92); return dispCtr(S, [0, 1.6, 3.4], [0, 1.6, 3.0], [0, 1.4, -4], 44); } },
  { t: 57.86, build(S) { const c = kanjiShot(S, 'OUT', { serif: false, fs: 300, w: 2.0 }); return c; } },
  { t: 58.3, build(S) { ENV.blRoom(S); P(S, 'isagiBL', { expr: 'shock', res: 4 }); return pcuIn(0, 0, 1.4); } },
  { t: 59.16, build(S) { ENV.void(S, { top: '#000000', bottom: '#202020', light: '#FFFFFF' }); P(S, 'kiraR', { expr: 'sad', res: 4 }); onUpdate(() => { overlay.tint = 0.6; overlay.tintColor = '140,140,140'; }); impactAt(0.6); flashAt(0.6, 0.2); return pcu(0, 0, 1.3); } },
  { t: 60.46, build(S) { ENV.blRoom(S); P(S, 'isagiBL', { expr: 'smirk', res: 4 }); return { from: [0, 1.32, 1.6], to: [0, 1.32, 1.0], look: [0, 1.3, 0], fov: 38 }; } },
  { t: 61.16, build(S) { const c = eyeShot(S, { glow: true, d0: 0.95, d1: 0.7, bottom: '#061A3A' }); setBloom(0.35, 0.4, 0.97); return c; } },
  // ===== IL CHANGE
  { t: 61.64, build(S) { ENV.blRoom(S); P(S, 'isagiZ', { expr: 'determined', pose: 'fist' }); flashAt(0, 0.3, BLUE, 0.6); impactAt(0.02); lines(0.5, BLUE); return dispCtr(S, [0, 0.5, 3.8], [0, 0.6, 3.2], [0, 1.8, 0], 50); } },
  { t: 62.53, build(S) { ENV.blRoom(S); const r = runner(S, 'barou', 2.5, -1, -3.6, 0, { seed: 2 }); P(S, 'isagiZ', { x: -0.8, z: 0.4, expr: 'pained' }); lines(0.6); return dispCtr(S, [0, 1.4, 5], [0, 1.4, 4.4], [0, 1.2, -0.5], 46); } },
  { t: 63.74, build(S) { ENV.blRoom(S); P(S, 'barou', { x: 0.5, z: -0.4, expr: 'angry', pose: 'fists', h: 2.05 }); P(S, 'isagiZ', { x: -0.5, z: 0.4, expr: 'pained' }); shakeAt(0.1, 0.4, 0.02); return dispCtr(S, [0, 1.3, 4], [0, 1.3, 3.5], [0, 1.4, 0], 44); } },
  { t: 64.64, build(S) { ENV.blRoom(S); P(S, 'isagiZ', { expr: 'determined', res: 4 }); glowSprite(S, '#2AA8FF', 2.4, 0, 1.4, -0.5, 0.5); return pcuIn(0, 0, 1.4); } },
  { t: 65.02, build(S) { const c = eyeShot(S, { glow: false, swapAt: 0.2, d0: 0.95, d1: 0.7, bottom: '#061A3A' }); setBloom(0.35, 0.4, 0.97); return c; } },
  { t: 65.56, build(S) { return chessShot(S, { seed: 3, h0: 4.5, h1: 4.0 }); } },
  { t: 66.27, build(S) { return chessShot(S, { seed: 7, h0: 6, h1: 5.2 }); } },
  { t: 66.81, build(S) { const c = chessShot(S, { seed: 11, h0: 11, h1: 9 }); bigText(S, '♔', { y: 1.2, z: 0.4, w: 2.0, fs: 300, serif: true, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030' }).rotation.x = -Math.PI / 2; return c; } },
  { t: 68.51, build(S) { ENV.blRoom(S); P(S, 'isagiZ', { expr: 'smirk', res: 4 }); onUpdate(() => { overlay.tint = 0.25; overlay.tintColor = '60,110,220'; }); return pcu(0, 0, 1.3); } },
  { t: 69.59, build(S) { ENV.blRoom(S); crowd(S, ['blPlayer', 'blPlayer2'], 8, { w: 7, z0: -1, d: 4, expr: 'shock', pose: 'down' }); P(S, 'isagiZ', { z: 1.2, back: true }); return dispCtr(S, [0.6, 1.6, 4.4], [0.6, 1.6, 3.8], [0, 1.4, -2], 46); } },
  { t: 70.51, build(S) { const c = kanjiShot(S, 'DÉVORER', { serif: false, fs: 165, w: 2.3, color: '#BFE8FF', glow: '#2AA8FF', stroke: '#001030', bottom: '#061A3A', light: '#9AC8FF', flash: BLUE, linesColor: BLUE }); shakeAt(0.02, 0.6, 0.03); return c; } },
  { t: 71.11, build(S) { ENV.void(S, { top: '#000000', bottom: '#061A3A', light: '#9AC8FF' }); glowSprite(S, '#2A7AFF', 3.6, 0, 1.4, -0.6, 0.9); P(S, 'isagiZ', { expr: 'evil', res: 4 }); setBloom(1.1, 0.6, 0.7); lines(0.6, BLUE); return pcuIn(0, 0, 1.5); } },
  { t: 72.22, build(S) { return rivalShot(S, 'bachira', '#F2C030', { expr: 'laugh', flash: '255,220,80', lc: '255,220,80' }); } },
  { t: 72.91, build(S) { return rivalShot(S, 'nagi', '#FFFFFF', { expr: 'blank' }); } },
  { t: 73.39, build(S) { return rivalShot(S, 'barou', '#FF3040', { expr: 'angry', flash: '255,80,80', lc: '255,120,120', bottom: '#2A0408' }); } },
  { t: 74.04, build(S) { return rivalShot(S, 'rinI', '#2EB8A8', { expr: 'cold', flash: '80,255,220', lc: '120,255,230' }); } },
  // ===== U-20
  { t: 74.73, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); return dispCtr(S, [0, 18, 30], [0, 14, 22], [0, 0, -8], 50); } },
  { t: 76.11, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, goalOn: false }); ['isagiZ', 'bachira', 'nagi', 'barou', 'rinI'].forEach((n, i) => P(S, n, { x: -3.5 + i * 0.75, z: 0.5, expr: 'fierce', face: 0.9 })); ['sae', 'u20', 'u20', 'u20', 'u20'].forEach((n, i) => P(S, n, { x: 0.5 + i * 0.75, z: -0.5, expr: 'cold', face: -0.9, seed: i })); bigText(S, 'VS', { y: 3.0, z: -2, w: 1.6, fs: 300 }); impactAt(0.4); flashAt(0.4, 0.3, '255,255,255', 0.6); return dispCtr(S, [0, 1.6, 7], [0, 1.6, 6], [0, 1.4, 0], 50); } },
  { t: 77.21, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); bigText(S, 'U-20', { y: 3.0, z: -3, w: 2.2, fs: 260, color: '#FFFFFF', glow: '#5AB0FF', stroke: '#001030' }); P(S, 'sae', { expr: 'cold' }); return dispCtr(S, [0, 0.5, 3.8], [0, 0.6, 3.2], [0, 1.8, 0], 50); } },
  { t: 78.52, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'sae', { expr: 'cold', res: 4 }); return pcuIn(0, 0, 1.4); } },
  { t: 79.68, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'isagiZ', { expr: 'determined', res: 4 }); onUpdate(() => { overlay.tint = 0.2; overlay.tintColor = '60,90,200'; }); return pcu(0, 0, 1.3); } },
  // ===== DERNIÈRE ACTION
  { t: 81.12, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); tm(S, 3.99, { speed: 0.2, y: 3.0, z: -3 }); onUpdate(() => { overlay.tint = 0.2; overlay.tintColor = '255,80,80'; }); return dispCtr(S, [0, 3.0, 1.4], [0, 3.0, 0.9], [0, 3.0, -3], 50); } },
  { t: 81.95, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); kick(S, [-6, 0.11, -6], [0.4, 0.11, 0.6], 0, 1.1, 2.6, { trail: '#FFFFFF', r: 0.13 }); P(S, 'isagiZ', { z: 0.2, expr: 'fierce', back: true }); lines(0.4); return dispCtr(S, [1.4, 1.0, 3.4], [1.2, 1.0, 2.8], [-1, 1.4, -2], 50); } },
  { t: 82.9, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'isagiZ', { expr: 'fierce', res: 4 }); ball(S, 0.4, 1.2, 0.7, 0.13, { spinSpeed: 1 }); lines(0.5, BLUE); return pcuIn(0, 0, 1.5); } },
  { t: 83.45, build(S) { const c = eyeShot(S, { glow: true, d0: 1.0, d1: 0.65, bottom: '#061A3A' }); setBloom(0.35, 0.4, 0.97); return c; } },
  { t: 84.02, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'mate', { x: -2.5, z: -2, expr: 'shock', tint: '#A0A8C0' }); P(S, 'isagiZ', { expr: 'fierce', pose: 'fist', x: 0.3 }); onUpdate(() => { overlay.tint = 0.25; overlay.tintColor = '60,90,200'; }); return dispCtr(S, [0.6, 1.3, 3.6], [0.4, 1.3, 3.0], [0, 1.2, 0], 46); } },
  { t: 85.03, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, zGoal: -9, netShake: 0.55 }); P(S, 'isagiZ', { back: true, z: 0.4, pose: 'fist' }); P(S, 'u20', { z: -8, x: 1.6, expr: 'shock', pose: 'wide' }); kick(S, [0.2, 0.3, 0.3], [-2.2, 1.6, -10.4], 0.05, 0.45, 0.3, { trail: '#5AD0FF' }); impactAt(0.05); lines(0.8, BLUE); flashAt(0.05, 0.2, BLUE, 0.6); return dispCtr(S, [0, 1.3, 3.0], [0, 1.4, 2.2], [-0.6, 1.4, -8], 44); } },
  { t: 85.45, build(S) { const c = kanjiShot(S, 'BUT !', { serif: false, fs: 280, w: 2.2, color: '#FFFFFF', glow: '#5AB0FF', stroke: '#001030', bottom: '#061A3A', light: '#9AC8FF', flash: '255,255,255', linesColor: BLUE }); shakeAt(0.02, 0.7, 0.05); return c; } },
  { t: 85.85, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'isagiZ', { expr: 'laugh', pose: 'up' }); fireworksLite(S); flashAt(0, 0.3, '255,255,255', 0.7); setBloom(1.0, 0.5, 0.8); return dispCtr(S, [0, 0.5, 3.6], [0, 0.6, 3.0], [0, 1.8, 0], 52); } },
  { t: 86.53, build(S) { ENV.pitch(S, { mood: 'day' }); P(S, 'isagi', { x: -0.55, expr: 'sad', tint: '#B0B0B0' }); P(S, 'isagiZ', { x: 0.55, expr: 'fierce', pose: 'up' }); box(S, 0.04, 4, 0.04, M.emis('#FFFFFF', 2), 0, 2, 0.3, 0, false); return dispCtr(S, [0, 1.3, 3.6], [0, 1.3, 3.1], [0, 1.2, 0], 46); } },
  { t: 87.37, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'isagiZ', { expr: 'smirk', res: 4 }); setBloom(0.9, 0.5, 0.85); return pcuIn(0, 0, 1.4); } },
  // ===== EUROPE
  { t: 87.95, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'] }); bigText(S, 'EUROPE', { y: 3.0, z: -3, w: 2.3, fs: 220, color: '#FFFFFF', glow: '#FF3040', stroke: '#2A0000' }); flashAt(0, 0.3, '255,80,80', 0.6); impactAt(0.02); return dispCtr(S, [0, 3.6, 5.5], [0, 3.2, 4.4], [0, 2.8, -3], 50); } },
  { t: 88.83, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'] }); P(S, 'isagiBM', { expr: 'determined', pose: 'fist' }); return dispCtr(S, [0, 0.5, 3.8], [0, 0.6, 3.2], [0, 1.8, 0], 50); } },
  { t: 89.46, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'] }); P(S, 'kaiser', { x: 0.5, z: -1, expr: 'smirk', h: 1.95 }); P(S, 'isagiBM', { x: -0.5, z: 0.3, expr: 'fierce' }); return dispCtr(S, [-0.2, 1.5, 3.8], [-0.2, 1.5, 3.2], [0, 1.5, -0.5], 44); } },
  { t: 90.51, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'] }); P(S, 'kaiser', { expr: 'smirk', res: 4 }); flashAt(0, 0.2, '120,180,255', 0.5); return pcuIn(0, 0, 1.4); } },
  { t: 91.38, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'] }); P(S, 'isagiBM', { expr: 'fierce', res: 4 }); glowSprite(S, '#2AA8FF', 2.4, 0, 1.4, -0.6, 0.5); lines(0.5, BLUE); return pcu(0, 0, 1.3); } },
  { t: 92.25, build(S) { const c = kanjiShot(S, 'N°1', { serif: false, fs: 300, w: 2.0, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00', bottom: '#2A1A00', light: '#FFE0A0', flash: '255,230,150', linesColor: '255,220,120' }); return c; } },
  { t: 93.06, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'], zGoal: -9, netShake: 0.5 }); P(S, 'isagiBM', { back: true, z: 0.4, pose: 'fist' }); kick(S, [0.2, 0.3, 0.3], [2.4, 1.9, -10.4], 0.05, 0.45, 0.4, { trail: '#5AD0FF' }); impactAt(0.05); lines(0.7, BLUE); return dispCtr(S, [0, 1.3, 3.0], [0, 1.4, 2.2], [0.6, 1.4, -8], 44); } },
  { t: 93.87, build(S) { ENV.pitch(S, { mood: 'night', stadium: true, colors: ['#C8141E', '#141216', '#FFFFFF'] }); P(S, 'isagiBM', { expr: 'laugh', pose: 'up' }); fireworksLite(S); setBloom(1.0, 0.5, 0.8); return dispCtr(S, [0, 0.4, 3.8], [0, 0.5, 3.2], [0, 1.9, 0], 52); } },
  { t: 95.09, build(S) { ENV.pitch(S, { mood: 'night', stadium: true }); P(S, 'isagiBM', { back: true, z: 0 }); ball(S, 0.3, 0.11, 0.2, 0.11, { spin: false }); bigText(S, '潔 世一', { y: 4.2, z: -4, w: 3.0, fs: 260, serif: true, color: '#FFFFFF', glow: '#2A62D8', stroke: '#001030' }); return dispCtr(S, [0, 1.0, 3.8], [0, 1.2, 3.0], [0, 2.4, -3], 50); } },
  // ===== FIN
  { t: 96.05, build(S) { ENV.blTower(S); P(S, 'isagiZ', { z: 2, expr: 'smile' }); setBloom(1.0, 0.6, 0.75); fadeEnd(2.4, 0.6); return dispCtr(S, [0, 1.3, 6.4], [0, 1.4, 5.4], [0, 1.6, 0], 48); } },
];
export const END = 99.4;
// petits feux d'artifice / confettis
function fireworksLite(S) {
  particles(S, { n: 300, box: [10, 7, 6], center: [0, 0, -3], color: '#FFD86A', size: 0.06, vel: [0.05, -0.4, 0], wobble: 0.5, opacity: 0.9 });
  particles(S, { n: 200, box: [10, 7, 6], center: [0, 0, -3], color: '#6AC0FF', size: 0.06, vel: [-0.05, -0.35, 0], wobble: 0.5, opacity: 0.9, seed: 9 });
}
