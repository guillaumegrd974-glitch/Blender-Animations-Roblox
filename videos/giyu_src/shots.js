// Giyu Tomioka (Demon Slayer) : montage rapide (≈1 plan par seconde), même style que Tokito/Livaï
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh, rain, snowflakePattern } from './engine.js';
import { ENV, rockMesh, waterArc, demonEyes } from "./envs_gy.js";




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
// ----- spécifique Giyu
const AH = 1.95, KH = 1.5;
const G = (S, n = 'giyu', o = {}) => C(S, n, { h: AH, ...o });
const A = (S, n, o = {}) => C(S, n, { h: 1.85, ...o });
const K = (S, n = 'giyuKid', o = {}) => C(S, n, { h: KH, ...o });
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
// masque de renard fendu, au sol
function brokenMask(S) {
  const half = s2 => texPlane(S, 'fox' + s2, 0.9, 1.1, (g, w, h) => {
    g.translate(w / 2, h / 2 + 20); g.scale(1.9, 1.9); g.beginPath(); g.rect(s2 < 0 ? -200 : 0, -200, 200, 400); g.clip(); g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#141016';
    const P = (p, f) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = f; g.fill(); g.stroke(); };
    for (const e of [-1, 1]) { P([[e * 30, -70], [e * 86, -140], [e * 92, -30]], '#F6F2EA'); P([[e * 50, -74], [e * 78, -110], [e * 80, -56]], '#D8483A'); }
    P([[-96, -40], [-60, -92], [60, -92], [96, -40], [70, 50], [0, 112], [-70, 50]], '#F6F2EA');
    g.lineCap = 'round'; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 22, 0); g.quadraticCurveTo(e * 44, -24, e * 68, -14); g.stroke(); }
    g.strokeStyle = '#C8584A'; g.beginPath(); g.moveTo(-14, 80); g.lineTo(-66, 28); g.stroke();
    g.strokeStyle = '#141016'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -92); g.lineTo(s2 * 10, -40); g.lineTo(0, 0); g.lineTo(s2 * 12, 50); g.lineTo(0, 112); g.stroke();
  }, { y: 0.05, x: s2 * 0.09, rx: -Math.PI / 2, pw: 512, ph: 620, alphaTest: 0.1 });
  const a = half(-1), b = half(1); a.rotation.z = 0.12; b.rotation.z = -0.16; b.position.z = 0.06; return [a, b];
}
// démon aux mille mains (silhouette)
function handDemon(S, o = {}) {
  const m = texPlane(S, 'handDemon', 5, 5, (g, w, h) => {
    g.lineJoin = g.lineCap = 'round'; const ink = '#0A0814', sk = '#4A6A54'; const r = rng(6);
    for (let k = 0; k < 16; k++) { const a = Math.PI * (0.95 + k / 15 * 1.1), R = 330 + r() * 130, x = w / 2 + Math.cos(a) * R, y = 560 + Math.sin(a) * R; for (const [lw, c] of [[84, ink], [66, k % 2 ? sk : '#3E5A48']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 120, 600); g.quadraticCurveTo(w / 2 + Math.cos(a) * R * 0.9, 560 + Math.sin(a) * R * 0.3, x, y); g.stroke(); } for (let f = -2; f <= 2; f++) for (const [lw, c] of [[30, ink], [18, sk]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + f * 0.38) * 74, y + Math.sin(a + f * 0.38) * 74); g.stroke(); } }
    g.beginPath(); g.ellipse(w / 2, 720, 270, 310, 0, 0, 7); g.fillStyle = sk; g.fill(); g.lineWidth = 14; g.strokeStyle = ink; g.stroke();
    for (let k = 0; k < 7; k++) { const y = 700 + k * 44; g.lineWidth = 46; g.strokeStyle = ink; g.beginPath(); g.moveTo(w / 2 - 230, y + 20); g.quadraticCurveTo(w / 2, y - 40, w / 2 + 230, y + 20); g.stroke(); g.lineWidth = 34; g.strokeStyle = k % 2 ? '#56785F' : '#42604C'; g.stroke(); }
    for (const e of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + e * 76, 590, 46, 30, e * 0.2, 0, 7); g.fillStyle = '#F2D040'; g.fill(); g.lineWidth = 8; g.strokeStyle = ink; g.stroke(); g.beginPath(); g.arc(w / 2 + e * 76, 592, 11, 0, 7); g.fillStyle = '#C81020'; g.fill(); }
  }, { x: o.x || 0, y: o.y ?? 2.3, z: o.z ?? -4, pw: 1024, ph: 1024, alphaTest: 0.2, color: o.tint || '#8A90B0' });
  onUpdate(lt => { m.scale.setScalar(1 + Math.sin(lt * 3) * 0.02 + lt * (o.grow || 0)); }); return m;
}
function letter(S) {
  return texPlane(S, 'letterG', 1.5, 2.1, (g, w, h) => {
    g.fillStyle = '#F4EAD0'; g.fillRect(10, 10, w - 20, h - 20); g.lineWidth = 8; g.strokeStyle = '#141016'; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = 'rgba(120,90,40,0.25)'; g.lineWidth = 4; for (const k of [0.33, 0.66]) { g.beginPath(); g.moveTo(12, h * k); g.lineTo(w - 12, h * k); g.stroke(); }
    g.fillStyle = '#1A1414'; g.font = '900 54px serif'; g.textAlign = 'center'; const col = ['禰豆子が人を襲った', '場合は竈門炭治郎', '及び鱗滝左近次', '冨岡義勇が腹を']; col.forEach((t, i) => [...t].forEach((c, k) => g.fillText(c, w - 90 - i * 96, 100 + k * 66)));
    g.fillStyle = '#D01A24'; g.font = '900 92px serif'; [...'切ってお詫び'].forEach((c, k) => g.fillText(c, 66, 120 + k * 98));
  }, { y: 1.5, z: 0, pw: 512, ph: 717 });
}
function pov(S, ch, t0, o = {}) { onUpdate(lt => { const k = ease(clamp((lt - t0) / (o.d || 0.3), 0, 1)); ch.position.z = lerp(o.z0 ?? -2.5, o.z1 ?? 0.3, k); ch.position.x = lerp(o.x0 ?? 0, o.x1 ?? 0, k); }); return ch; }
function snowMeet(S) { ENV.snow(S); }
function survivors(S, z = -1) { [['tanjiro', -0.75, 0, 'smile'], ['zenitsu', 0.75, 0, 'laugh'], ['inosuke', 1.35, -0.8, 'neutral'], ['tengen', -1.4, -1, 'smile'], ['slayer', 0.1, -1.4, 'smile']].forEach(([n, x, dz, e], i) => A(S, n, { x, z: z + dz, expr: e, seed: i, pose: i === 1 ? 'up' : 'down' })); }

export const SHOTS = [
  // ===== ACCROCHE : LE HAORI
  { t: 0, build(S) { ENV.sagiri(S, { mood: 'sunset' }); G(S, 'giyu', { back: true }); slash(0.95); flashAt(1.05, 0.3, '255,255,255', 0.7); shakeAt(1.05, 0.3, 0.03); return V([0.5, 0.7, 3.6], [0.1, 0.9, 2.9], [0, 1.15, 0], 44); } },
  { t: 1.5, build(S) { ENV.sagiri(S); A(S, 'inosuke', { x: 0.45, z: 0, expr: 'neutral', pose: 'punchL' }); A(S, 'zenitsu', { x: -0.45, z: -0.3, expr: 'shock', pose: 'reach' }); return V([0, 1.4, 3.8], [0, 1.4, 3.3], [0, 1.2, 0], 42); } },
  { t: 2.8, build(S) { ENV.sagiri(S, { mood: 'sunset' }); G(S, 'giyu', { back: true, res: 4 }); return V([-0.45, 1.0, 1.5], [0.45, 1.0, 1.5], [0, 1.0, 0], 38, { linear: true, lookTo: [0.1, 1, 0] }); } },
  { t: 3.8, build(S) { ENV.void(S, { ...BL, petals: true }); ghost(S, 'tsutako', { x: -0.5, z: -1.1, expr: 'smile', h: 2.05 }); ghost(S, 'sabito', { x: 0.5, z: -1.1, expr: 'neutral', h: 2.0 }); G(S, 'giyu', { z: 0.6, h: 1.6, expr: 'sad' }); setBloom(0.5, 0.5, 0.92); return V([0, 1.3, 4.2], [0, 1.35, 3.6], [0, 1.25, 0], 42); } },
  { t: 5.1, build(S) { ENV.void(S, { ...RD, embers: true }); G(S, 'giyu', { expr: 'sad', res: 4 }); hit(0.35, REDC, 0.7, 0.02); tintC('255,60,60', 0.15); return faceIn(AH, 1.5); } },
  // ===== ORPHELIN
  { t: 6.3, build(S) { return name(S, '冨岡義勇', 'GIYU', { fs: 250 }); } },
  { t: 7.1, build(S) { ENV.home(S, { mood: 'dark' }); K(S, 'giyuKid', { expr: 'sad', h: 1.2 }); return V([0, 1.9, 3.6], [0, 1.7, 3.2], [0, 0.7, 0], 42); } },
  { t: 7.93, build(S) { ENV.home(S); A(S, 'tsutako', { x: -0.35, expr: 'smile' }); K(S, 'giyuKid', { x: 0.42, z: 0.2, expr: 'smile', h: 1.2 }); return V([0, 1.25, 3.7], [0, 1.2, 3.2], [0, 1.0, 0], 42); } },
  { t: 8.95, build(S) { ENV.home(S); A(S, 'tsutako', { expr: 'smile', res: 4 }); setBloom(0.7, 0.6, 0.9); return face(1.85, 1.25); } },
  { t: 9.88, build(S) { ENV.home(S, { kimono: true }); A(S, 'tsutako', { x: 0.4, z: 0.7, back: true }); return V([-0.4, 1.5, 4.0], [-0.2, 1.5, 3.3], [0, 1.45, -1], 44); } },
  { t: 11.0, build(S) { ENV.home(S, { mood: 'red' }); const d = dem(S, { z: -3.2, h: 3.0, tint: '#0A0406' }); hit(0.1, REDC, 0.8); lines(0.5, '255,120,120'); return V([0, 0.8, 3], [0, 0.9, 1.8], [0, 1.7, -3], 48); } },
  { t: 12.0, build(S) { ENV.home(S, { mood: 'dark' }); K(S, 'giyuKid', { z: -0.8, h: 1.2, expr: 'shock' }); for (let i = -5; i <= 5; i++) box(S, 0.09, 4, 0.05, M.lam('#1E120C'), i * 0.24, 2, 0.4, 0, false); const p = box(S, 3, 4, 0.05, M.lam('#1E120C'), 3, 2, 0.45, 0, false); onUpdate(lt => { p.position.x = 3 - ease(clamp((lt - 0.25) / 0.6, 0, 1)) * 1.1; }); return V([0, 1.0, 2.6], [0, 1.0, 2.2], [0, 0.85, -0.8], 40); } },
  { t: 12.98, build(S) { ENV.home(S, { mood: 'red' }); A(S, 'tsutako', { back: true, z: 0.6, pose: 'wide' }); dem(S, { z: -1.6, h: 2.8, pose: 'up' }); hit(0.62, '255,0,0', 1, 0.06); return V([0, 1.0, 4.0], [0, 1.0, 3.4], [0, 1.35, 0], 46); } },
  { t: 13.7, build(S) { ENV.home(S, { mood: 'dark', kimono: true }); K(S, 'giyuKid', { z: 0.6, h: 1.2, back: true }); tintC('60,70,130', 0.35); fadeEnd(0.25, 0.25, 0.6); return V([0, 1.2, 4], [0, 1.2, 3.7], [0, 1.2, 0], 42); } },
  // ===== PERSONNE NE LE CROIT
  { t: 14.17, build(S) { ENV.street(S, { night: false }); K(S, 'giyuKid', { expr: 'cry', res: 4, h: 1.2, pose: 'reach' }); return faceIn(1.2, 1.35); } },
  { t: 15.35, build(S) { ENV.street(S, { night: false }); [['villager', -0.75], ['villagerW', 0], ['woodcutter', 0.75]].forEach(([n, x], i) => A(S, n, { x, z: -0.2 * i, expr: 'cold', seed: i })); K(S, 'giyuKid', { z: 1.6, h: 1.0, back: true }); return V([0, 1.3, 5.6], [0, 1.3, 5.1], [0, 1.15, 0], 42); } },
  { t: 16.28, build(S) { ENV.void(S, RD); A(S, 'villager', { x: -0.62, z: -0.4, expr: 'angry', pose: 'punch', tint: '#B0505A' }); A(S, 'villagerW', { x: 0.62, z: -0.4, expr: 'angry', pose: 'punchL', tint: '#B0505A' }); K(S, 'giyuKid', { h: 1.1, z: 0.4, expr: 'pained', pose: 'cover' }); word(S, 'FOU', { fs: 300 }); hit(0.42, REDC, 0.6); return V([0, 1.1, 5.0], [0, 1.2, 4.4], [0, 1.4, 0], 46); } },
  { t: 17.38, build(S) { ENV.sagiri(S, { night: true, fog: 0.08 }); walk(K(S, 'giyuKid', { z: 1.4, h: 1.2, back: true }), -2.2, 0, 11); lines(0.5, BLUE); return V([0, 1.0, 4], [0, 1.0, 3.2], [0, 0.9, -2], 46); } },
  { t: 18.1, build(S) { ENV.snow(S); tintC('80,90,150', 0.45); K(S, 'giyuKid', { h: 1.1, z: -1, expr: 'sad' }); return V([0, 2.6, 2.6], [0, 3.4, 5.4], [0, 0.8, -1], 46); } },
  { t: 19.38, build(S) { ENV.sagiri(S, { mood: 'sunset', cab: true, fog: 0.4 }); A(S, 'urokodaki', { z: -0.6, tint: '#3A3A50' }); K(S, 'giyuKid', { z: 1.6, x: -0.45, h: 1.1, back: true }); return V([-0.3, 0.9, 4.6], [-0.2, 0.9, 4.0], [0, 1.2, -0.6], 42); } },
  { t: 20.78, build(S) { ENV.sagiri(S, { fog: 0.4 }); A(S, 'urokodaki', { res: 4 }); hit(0.02, BLUE, 0.5, 0.02); return faceIn(1.85, 1.6); } },
  // ===== SABITO
  { t: 21.7, build(S) { ENV.waterfall(S); K(S, 'giyuKid', { x: -0.5, pose: 'blade', expr: 'neutral' }); K(S, 'sabito', { x: 0.45, pose: 'blade', expr: 'smile' }); return V([0, 1.3, 4.6], [0, 1.3, 4.0], [0, 1.15, 0], 42); } },
  { t: 22.55, build(S) { ENV.waterfall(S); K(S, 'sabito', { expr: 'smirk', res: 4 }); hit(0.02, '255,220,190', 0.5, 0.015); return faceIn(KH, 1.45); } },
  { t: 23.3, build(S) { ENV.sagiri(S, { mood: 'sunset' }); K(S, 'sabitoNM', { x: 0.4, z: 0.4, back: true }); K(S, 'giyuKid', { x: -0.4, z: 0.4, back: true }); return V([0, 1.0, 3.9], [0, 1.1, 4.3], [0, 1.2, -2], 44); } },
  { t: 24.45, build(S) { ENV.waterfall(S); K(S, 'giyuKid', { x: -0.36, expr: 'laugh', res: 3 }); K(S, 'sabito', { x: 0.36, z: 0.05, expr: 'laugh', res: 3 }); setBloom(0.7, 0.6, 0.92); return V([0, 1.1, 3.4], [0, 1.1, 3.0], [0, 1.02, 0], 40); } },
  { t: 25.43, build(S) { ENV.waterfall(S, { mood: 'sunset' }); kneel(K(S, 'giyuKid', { x: -0.4, expr: 'sad' }), 0.4); K(S, 'sabito', { x: 0.5, z: -0.5, expr: 'neutral' }); return V([-0.4, 1.1, 3.6], [-0.3, 1.0, 3.1], [0, 0.85, 0], 42); } },
  { t: 26.95, build(S) { ENV.void(S, BL); K(S, 'giyuKid', { expr: 'cry', res: 4 }); ghost(S, 'tsutako', { z: -1.2, y: 0.2, h: 2.1, expr: 'closed', opacity: 0.25 }); return faceIn(KH, 1.5); } },
  { t: 28.36, build(S) { ENV.waterfall(S, { mood: 'sunset' }); const s = K(S, 'sabitoNM', { x: -0.62, z: 0.1, expr: 'angry', pose: 'punch', face: 0 }); const g = K(S, 'giyuKid', { x: 0.33, expr: 'sad', face: 0, flip: true }); onUpdate(lt => { const k = ease(clamp((lt - 0.25) / 0.18, 0, 1)); s.position.x = -0.9 + 0.5 * k; g.rotation.z = -0.35 * ease(clamp((lt - 0.43) / 0.15, 0, 1)); }); hit(0.43, '255,255,255', 1, 0.08); lines(0.9, '255,255,255', 0.4); return V([0, 1.1, 3.8], [0, 1.1, 3.4], [0, 1.0, 0], 42); } },
  { t: 28.98, build(S) { ENV.waterfall(S, { mood: 'sunset' }); K(S, 'giyuKidSlap', { expr: 'shock', res: 4 }); shakeAt(0, 0.3, 0.02); return face(KH, 1.1); } },
  { t: 29.46, build(S) { ENV.void(S, { ...RD, embers: true }); K(S, 'sabitoNM', { expr: 'angry', res: 4 }); lines(0.8, '255,200,160'); shakeAt(0, 0.9, 0.02); return faceIn(KH, 1.45); } },
  { t: 30.58, build(S) { ENV.whiteLight(S); A(S, 'tsutako', { z: -0.8, expr: 'smileClosed', pose: 'reach' }); K(S, 'giyuKid', { x: 0.45, z: 0.9, h: 1.2, back: true }); setBloom(0.7, 0.6, 0.92); return V([0.1, 1.2, 4.0], [0.1, 1.2, 3.4], [0, 1.1, -0.5], 42); } },
  { t: 31.95, build(S) { ENV.void(S, BL); bigText(S, '繋', { y: 2.25, z: -1.6, w: 3, fs: 330, serif: true, color: '#F4FAFF', glow: '#3A9AFF', stroke: '#04102A' }); bigText(S, 'TRANSMETTRE', { y: 1.28, z: -1.2, w: 1.8, fs: 112, color: '#FF3A3A' }); hit(0.35, BLUE, 0.9, 0.03); lines(0.5, BLUE); return V([0, 1.6, 3.1], [0, 1.6, 2.5], [0, 1.6, -1.2], 46); } },
  // ===== SÉLECTION FINALE
  { t: 33.23, build(S) { ENV.wisteria(S, { gate: true }); walk(K(S, 'giyuKid', { x: -0.42, z: 0.8, back: true }), -0.8, 0, 6); walk(K(S, 'sabito', { x: 0.42, z: 0.8, back: true }), -0.8, 0, 6.4); bigText(S, '13 ANS', { y: 2.75, z: -3, w: 1.9, fs: 200, color: '#FFFFFF', glow: '#A878FF', stroke: '#1A0A3A' }); return V([0, 1.3, 4.8], [0, 1.4, 4.2], [0, 1.5, -2], 46); } },
  { t: 34.4, build(S) { ENV.wisteria(S); K(S, 'giyuKid', { x: -0.38, expr: 'determined', pose: 'blade', res: 3 }); K(S, 'sabito', { x: 0.38, z: 0.05, expr: 'determined', res: 3 }); return V([0, 1.0, 3.9], [0, 1.05, 3.4], [0, 1.0, 0], 42); } },
  { t: 35.23, build(S) { ENV.wisteria(S); bigText(S, '7 JOURS', { y: 2.5, z: -2, w: 2, fs: 190, color: '#FFFFFF', glow: '#A878FF', stroke: '#1A0A3A' }); hit(0.05, '220,190,255', 0.5, 0.02); return V([0, 3.4, 5], [0, 2.2, 4], [0, 3, -16], 50); } },
  { t: 36.35, build(S) { ENV.demonWoods(S, { eyes: 14 }); dem(S, { z: -2.5, tint: '#1E1626', x: -0.5 }); dem(S, { z: -3.4, x: 0.9, tint: '#1E1626', seed: 4 }); tintC('255,60,80', 0.15); return V([0, 1.0, 4], [0, 1.1, 2.6], [0, 1.4, -3], 46); } },
  { t: 37.5, build(S) { ENV.demonWoods(S); K(S, 'giyuKid', { x: -0.3, expr: 'shock', pose: 'blade' }); const d = dem(S, { x: 0.8, pose: 'punchL' }); pov(S, d, 0.2, { z0: -3, z1: -0.3, x0: 1.4, x1: 0.55, d: 0.35 }); hit(0.62, '255,20,20', 1, 0.07); lines(0.7, '255,140,140', 0.5); return V([0, 1.1, 3.6], [0, 1.1, 3.2], [0, 1.1, 0], 44); } },
  { t: 38.35, build(S) { ENV.demonWoods(S); const g = K(S, 'giyuKidHurt', { expr: 'pained' }); fall(g, 0.15, 0.4, 0.95); tintC('255,40,40', 0.25); return V([0, 1.7, 3.0], [0, 1.4, 2.6], [0, 0.6, -0.3], 44); } },
  { t: 39.1, build(S) { ENV.demonWoods(S); const d = dem(S, { x: 0.35, z: -1.2, expr: 'shock' }); K(S, 'sabito', { x: -0.2, z: 0.2, expr: 'angry', pose: 'blade' }); waterArc(S, { t0: 0.12, y: 1.1, z: 0.4, w: 3.2, hold: 0.4 }); hit(0.3, BLUE, 0.8, 0.05); fadeOut(d, 0.45, 0.4); lines(0.6, BLUE); return V([0, 1.0, 3.8], [0, 1.1, 3.3], [0, 1.1, 0], 46); } },
  { t: 40.02, build(S) { ENV.demonWoods(S, { eyes: 5 }); K(S, 'giyuKidHurt', { x: -0.45, z: 0.6, expr: 'pained', y: -0.45 }); walk(K(S, 'sabito', { x: 0.35, z: -0.4, back: true }), -2, 0, 10); return V([-0.2, 1.1, 4.0], [-0.1, 1.1, 3.6], [0, 0.95, -1], 42); } },
  { t: 41.22, build(S) { ENV.demonWoods(S); const s = K(S, 'sabito', { expr: 'angry', pose: 'blade' }); const ds = [[-1, 0.15], [0.9, 0.6], [0, 1.05]].map(([x, t], i) => { const d = dem(S, { x, z: -1.4, seed: i, expr: 'shock', h: 2.2 }); fadeOut(d, t + 0.1, 0.25); waterArc(S, { t0: t - 0.05, y: 1.1, x: x * 0.4, z: 0.1 + i * 0.1, w: 2.8, dur: 0.22, hold: 0.1, flip: i % 2 === 1 }); hit(t, BLUE, 0.55, 0.05); return d; }); onUpdate(lt => { s.position.x = Math.sin(lt * 4.2) * 0.4; }); lines(0.8, BLUE); return V([0, 1.1, 4.0], [0, 1.1, 3.5], [0, 1.15, 0], 46); } },
  { t: 42.5, build(S) { ENV.demonWoods(S, { eyes: 0 }); K(S, 'sabito', { expr: 'determined', res: 4, pose: 'blade' }); ash(S, 0.6, -0.6, '#5A4A6A'); ash(S, -0.7, -0.6, '#5A4A6A'); return faceIn(KH, 1.6); } },
  { t: 43.52, build(S) { const c = eyeShot(S, { open: 0.15, iris: '#2E5AC0' }); fadeIn(0.4); return c; } },
  { t: 44.55, build(S) { ENV.wisteria(S, { dawn: true }); K(S, 'giyuKidHurt', { expr: 'shock', res: 4 }); return faceIn(KH, 1.5); } },
  { t: 45.3, build(S) { ENV.wisteria(S, { dawn: true, gate: true }); [['slayer', -0.9, -0.2], ['student', 0, -0.6], ['villagerW', 0.85, -0.3], ['rival', -0.45, -1.4], ['mate', 0.5, -1.6]].forEach(([n, x, z], i) => K(S, ['villager', 'villagerW', 'woodcutter', 'samurai', 'villager'][i], { x, z, expr: 'smile', pose: i % 2 ? 'up' : 'down', seed: i })); setBloom(0.6, 0.6, 0.95); return V([0, 1.3, 4.6], [0, 1.3, 4.0], [0, 1.0, -0.5], 42); } },
  { t: 46.62, build(S) { ENV.wisteria(S, { dawn: true }); K(S, 'giyuKidHurt', { expr: 'shock', h: 1.4 }); return V([1.6, 1.3, 3.2], [-1.6, 1.3, 3.2], [0, 1.0, 0], 42, { linear: true }); } },
  { t: 47.25, build(S) { ENV.wisteria(S); brokenMask(S).forEach(m => { m.position.z += 1.0; m.position.y = 0.42; m.rotation.x = -0.75; m.scale.setScalar(0.85); }); handDemon(S, { y: 1.75, z: -3.2, tint: '#B8B8E0' }); tintC('70,70,160', 0.15); hit(0.05, '255,40,60', 0.6, 0.03); return V([0, 1.6, 4.2], [0, 1.4, 3.7], [0, 1.15, -2], 52); } },
  // ===== IL A VOLÉ CETTE PLACE
  { t: 48.17, build(S) { ENV.wisteria(S, { dawn: true }); K(S, 'giyuKidHurt', { expr: 'blank' }); word(S, '合格', { serif: true, fs: 260, y: 2.3 }); hit(0.5, REDC, 0.4, 0.03); return V([0, 1.2, 4.0], [0, 1.2, 3.5], [0, 1.35, 0], 44); } },
  { t: 49.21, build(S) { ENV.void(S, BL); K(S, 'giyuKidHurt', { expr: 'sad', pose: 'blade' }); bigText(S, '0', { y: 1.5, z: -1.6, w: 4, fs: 420, color: '#FF2A2A' }); hit(0.05, BLUE, 0.4, 0.02); return V([0, 1.1, 3.8], [0, 1.1, 3.2], [0, 1.15, 0], 44); } },
  { t: 50.88, build(S) { ENV.void(S, BL); bigText(S, '水柱', { y: 2.32, z: 0.3, w: 1.6, fs: 250, serif: true, color: '#F4FAFF', glow: '#3A9AFF', stroke: '#04102A' }); G(S, 'giyu', { pose: 'blade', expr: 'cold' }); waterArc(S, { t0: 0.1, z: -0.4, y: 1.1, w: 2.7, hold: 2 }); hit(0.25, BLUE, 0.7, 0.03); return V([0, 0.5, 4.4], [0, 0.6, 3.9], [0, 1.4, 0], 42); } },
  { t: 52.25, build(S) { ENV.void(S, { top: '#000000', bottom: '#10142A', light: '#B8C4E8' }); G(S, 'giyu', { expr: 'sad', res: 4, x: -0.25, z: 0.4 }); ghost(S, 'sabito', { z: -0.8, x: 0.42, h: 2.3, opacity: 0.5 }); return V([0, 1.5, 3.4], [0, 1.5, 2.9], [0, 1.4, 0], 40); } },
  { t: 53.36, build(S) { ENV.void(S, { top: '#000000', bottom: '#10142A', light: '#B8C4E8' }); ghost(S, 'sabito', { h: AH, z: -0.8, pose: 'blade', expr: 'neutral' }); bigText(S, '水柱', { y: 2.7, z: -2.2, w: 2.6, fs: 240, serif: true, color: '#8ACBFF', glow: '#2A6AD8', stroke: '#04102A' }); G(S, 'giyu', { x: -0.45, z: 1.3, back: true, h: 1.5 }); return V([-0.3, 1.2, 4.5], [-0.2, 1.2, 4.0], [0, 1.4, 0], 44); } },
  { t: 54.53, build(S) { ENV.courtyard(S); walk(G(S, 'giyu', { z: 0.5, back: true }), -0.9, 0, 5); tintC('110,130,190', 0.3); return V([0.7, 1.2, 4.2], [0.7, 1.2, 4.0], [0, 1.1, -2], 42); } },
  { t: 55.67, build(S) { ENV.courtyard(S); [['rengoku', 0, -0.5, 'determined'], ['tengen', -0.72, 0, 'angry'], ['muichiro', 0.72, 0, 'cold']].forEach(([n, x, z, e], i) => A(S, n, { x, z, expr: e, seed: i, pose: i === 1 ? 'hips' : 'down' })); return V([0, 0.9, 5.0], [0, 1.0, 4.4], [0, 1.2, 0], 42); } },
  // ===== LA NEIGE
  { t: 57.2, build(S) { snowMeet(S); walk(G(S, 'giyu', { z: -4, expr: 'cold' }), 0.8, 0, 5); fadeIn(0.25); return V([0, 1.5, 4], [0, 1.4, 2.6], [0, 1.3, -4], 46); } },
  { t: 58.5, build(S) { snowMeet(S); kneel(A(S, 'tanjiroSnow', { expr: 'cry', z: 0.2 }), 0.55); G(S, 'giyu', { x: 0.5, z: 1.2, back: true, h: 1.9 }); return V([-0.35, 1.8, 4.9], [-0.3, 1.7, 4.4], [0, 0.85, 0], 44); } },
  { t: 59.55, build(S) { snowMeet(S); A(S, 'nezukoWild', { expr: 'angry', res: 4, h: 1.75 }); lines(0.5, '255,150,180'); hit(0.55, REDC, 0.5, 0.03); return faceIn(1.75, 1.5); } },
  { t: 61.24, build(S) { snowMeet(S); A(S, 'tanjiroSnow', { expr: 'cry', res: 4 }); hit(0.02, '255,255,255', 0.5, 0.02); return faceIn(1.85, 1.45); } },
  { t: 61.95, build(S) { snowMeet(S); G(S, 'giyu', { pose: 'raise', expr: 'cold' }); flashAt(0.35, 0.25, BLUE, 0.6); return V([-0.2, 0.3, 3.5], [-0.1, 0.4, 3.0], [0.1, 1.35, 0], 46); } },
  { t: 62.72, build(S) { snowMeet(S); A(S, 'nezukoWild', { expr: 'determined', pose: 'wide', h: 1.75, z: 0.3 }); kneel(A(S, 'tanjiroSnow', { x: 0.1, z: -0.7, expr: 'closed' }), 0.5); return V([0, 1.1, 3.9], [0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { t: 63.35, build(S) { snowMeet(S); G(S, 'giyu', { expr: 'shock', res: 4 }); return face(AH, 1.15); } },
  { t: 64.17, build(S) { ENV.home(S, { mood: 'night' }); ENV.candle(S, -0.75, 0.6, -0.6); letter(S); return V([0.3, 1.5, 5.0], [-0.2, 1.4, 4.3], [0, 1.45, 0], 42); } },
  { t: 65.2, build(S) { ENV.redShoji(S); A(S, 'nezuko', { expr: 'angry', res: 4, h: 1.75 }); tintC('255,70,90', 0.2); lines(0.4, '255,140,160'); return faceIn(1.75, 1.5); } },
  { t: 66.45, build(S) { ENV.void(S, RD); bigText(S, '切腹', { y: 2.4, z: -2, w: 2.9, fs: 250, serif: true }); kneel(G(S, 'giyu', { expr: 'closed' }), 0.6); hit(0.35, REDC, 0.8, 0.03); return V([0, 1.3, 4.0], [0, 1.3, 3.4], [0, 1.35, 0], 44); } },
  // ===== TANJIRO LE SAUVE
  { t: 67.87, build(S) { ENV.courtyard(S); walk(G(S, 'giyu', { x: -0.4, z: 0.9, expr: 'cold' }), 0.35, 0, 5); walk(A(S, 'tanjiro', { x: 0.45, z: 0, expr: 'laugh', pose: 'up' }), 0.35, 0, 8); return V([0, 1.3, 4.7], [0, 1.3, 4.5], [0, 1.15, 0], 42); } },
  { t: 69.55, build(S) { ENV.courtyard(S); A(S, 'tanjiro', { expr: 'smile', res: 4 }); return faceIn(1.85, 1.5); } },
  { t: 70.73, build(S) { ENV.home(S, { mood: 'sunset' }); G(S, 'giyu', { x: -0.42, expr: 'neutral' }); A(S, 'tanjiro', { x: 0.45, z: 0.1, expr: 'neutral' }); return V([0, 1.35, 4.2], [0, 1.35, 3.8], [0, 1.2, 0], 42); } },
  { t: 71.75, build(S) { ENV.void(S, BL); G(S, 'giyu', { expr: 'shock', x: -0.25, z: 0.5, h: 1.7 }); ghost(S, 'sabito', { x: 0.4, z: -0.9, h: 2.4, expr: 'smile' }); setBloom(0.6, 0.6, 0.9); return V([0, 1.3, 3.8], [0, 1.35, 3.1], [0, 1.35, 0], 42); } },
  { t: 72.72, build(S) { ENV.waterfall(S, { mood: 'sunset' }); const s = K(S, 'sabitoNM', { x: -0.62, z: 0.1, expr: 'angry', pose: 'punch', face: 0 }); const g = K(S, 'giyuKid', { x: 0.33, expr: 'sad', face: 0, flip: true }); onUpdate(lt => { const k = ease(clamp((lt - 0.55) / 0.35, 0, 1)); s.position.x = -0.9 + 0.5 * k; g.rotation.z = -0.35 * ease(clamp((lt - 0.95) / 0.3, 0, 1)); }); hit(0.92, '255,255,255', 1, 0.06); tintC('255,225,170', 0.45); flashAt(0, 0.3, '255,255,255', 0.8); return V([0, 1.1, 3.7], [0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { t: 74.3, build(S) { ENV.home(S, { mood: 'sunset' }); G(S, 'giyu', { expr: 'cry', res: 4 }); setBloom(0.6, 0.6, 0.92); return face(AH, 1.25); } },
  { t: 75.1, build(S) { ENV.dojo(S); const g = G(S, 'giyu', { x: -0.5, pose: 'blade', expr: 'determined' }); A(S, 'tanjiro', { x: 0.55, z: -0.4, expr: 'determined', pose: 'blade' }); waterArc(S, { t0: 0.25, z: 0.3, y: 1.1, w: 2.8, hold: 0.3 }); hit(0.45, BLUE, 0.6, 0.04); return V([0, 1.2, 4.2], [0, 1.2, 3.7], [0, 1.15, 0], 42); } },
  // ===== AKAZA
  { t: 76.27, build(S) { INF(S); G(S, 'giyu', { back: true, z: 2 }); return V([0, 4.5, 9], [0, 2.0, 5.6], [0, 1.4, -8], 52); } },
  { t: 77.55, build(S) { INF(S); snowflakePattern(S, { size: 5 }); C(S, 'akaza', { expr: 'evil', pose: 'guard', z: 0 }); hit(0.35, '255,120,190', 0.7, 0.05); lines(0.6, '255,170,210'); return V([0, 1.5, 4.0], [0, 1.3, 3.3], [0, 1.1, 0], 46); } },
  { t: 78.5, build(S) { ENV.void(S, BL); const a = G(S, 'giyu', { expr: 'angry', res: 4 }), b = G(S, 'giyuMark', { expr: 'determined', res: 4, z: 0.002 }); showAt(a, 0, 0.35); showAt(b, 0.35); hit(0.35, BLUE, 1, 0.02); lines(0.8, BLUE, 0.35); setBloom(0.5, 0.5, 0.92); return faceIn(AH, 1.5); } },
  { t: 79.55, build(S) { INF(S); G(S, 'giyuBroken', { expr: 'pained', pose: 'blade' }); tintC('255,90,90', 0.12); hit(0.1, REDC, 0.5, 0.04); return V([0, 1.0, 3.5], [0, 1.1, 3.0], [0, 1.15, 0], 42); } },
  { t: 80.5, build(S) { INF(S); G(S, 'giyuBroken', { expr: 'determined', pose: 'wide', z: 0.5 }); kneel(A(S, 'tanjiro', { x: 0.5, z: -0.7, expr: 'closed' }), 0.6); C(S, 'akaza', { x: -0.7, z: 2.3, back: true, h: 1.6 }); return V([-0.35, 1.5, 5.4], [-0.2, 1.4, 4.7], [0, 1.1, 0], 42); } },
  { t: 81.9, build(S) { ENV.deadCalm(S); ghost(S, 'tsutako', { x: -0.62, z: -0.9, expr: 'smile', h: 2.0 }); ghost(S, 'sabito', { x: 0.62, z: -0.9, expr: 'smile', h: 1.95 }); G(S, 'giyuBroken', { expr: 'determined', z: 0.6, pose: 'blade' }); setBloom(0.6, 0.6, 0.9); return V([0, 1.2, 4.8], [0, 1.25, 3.9], [0, 1.2, 0], 42); } },
  { t: 83.25, build(S) { INF(S); G(S, 'giyuBroken', { expr: 'angry', res: 4 }); lines(0.9, BLUE); hit(0.05, BLUE, 0.6, 0.03); return faceIn(AH, 1.5); } },
  // ===== MUZAN
  { t: 84.32, build(S) { ENV.ruins(S); C(S, 'muzanFinal', { h: 2.6, expr: 'evil', pose: 'wide' }); hit(0.3, REDC, 0.7, 0.05); lines(0.5, '255,120,120'); return V([0, 0.5, 5.0], [0, 0.6, 4.3], [0, 1.6, 0], 46); } },
  { t: 85.2, build(S) { ENV.ruins(S); G(S, 'giyuArm', { expr: 'pained' }); hit(0.12, '255,10,10', 1, 0.07); tintC('255,50,50', 0.25); return V([0, 1.2, 3.5], [0, 1.2, 3.0], [0, 1.15, 0], 42); } },
  { t: 86.05, build(S) { ENV.ruins(S); G(S, 'giyuArm', { expr: 'angry', pose: 'raise' }); waterArc(S, { t0: 0.35, z: 0.3, y: 1.2, w: 3.2, flip: true, hold: 0.4 }); hit(0.55, '255,120,120', 0.7, 0.05); lines(0.8, '255,190,190'); return V([0.1, 0.5, 3.8], [0.1, 0.6, 3.3], [0, 1.3, 0], 46); } },
  { t: 87.35, build(S) { ENV.ruins(S, { dawn: true }); const m = C(S, 'muzanFinal', { h: 2.4, expr: 'scream', pose: 'up', tint: '#C88A78' }); fadeOut(m, 0.35, 0.7); ash(S, 0, 0.1, '#3A2A2A', 600); flashAt(0, 0.4, '255,230,180', 0.8); return V([0, 1.0, 4.4], [0, 1.2, 4.0], [0, 1.4, 0], 44); } },
  { t: 88.52, build(S) { ENV.ruins(S, { dawn: true }); const a = kneel(A(S, 'tanjiro', { expr: 'closed' }), 0.6), b = kneel(A(S, 'tanjiroDemon', { expr: 'evil', z: 0.002 }), 0.6); showAt(a, 0, 0.75); showAt(b, 0.75); hit(0.75, '255,30,30', 0.9, 0.04); return V([0, 1.1, 3.4], [0, 0.95, 2.4], [0, 0.8, 0], 42); } },
  { t: 89.4, build(S) { ENV.void(S, { ...RD, embers: true }); A(S, 'tanjiroDemon', { expr: 'scream', res: 4 }); lines(0.8, '255,120,120'); shakeAt(0, 0.8, 0.025); return faceIn(1.85, 1.45); } },
  { t: 90.2, build(S) { snowMeet(S); kneel(A(S, 'tanjiroSnow', { expr: 'cry', z: 0.2 }), 0.55); G(S, 'giyu', { x: 0.5, z: 1.2, back: true, h: 1.9 }); flashAt(0, 0.35, '255,255,255', 0.9); tintC('200,215,255', 0.35); return V([-0.35, 1.8, 4.9], [-0.3, 1.6, 4.1], [0, 0.85, 0], 44); } },
  { t: 91.93, build(S) { ENV.ruins(S, { dawn: true }); A(S, 'tanjiroDemon', { expr: 'evil', z: 0.1, pose: 'fists' }); G(S, 'giyuArmB', { x: 0.55, z: 1.2, back: true, h: 1.9 }); return V([-0.35, 1.6, 4.9], [-0.3, 1.5, 4.4], [0.1, 1.15, 0], 44); } },
  { t: 92.55, build(S) { ENV.ruins(S, { dawn: true }); G(S, 'giyuArmB', { pose: 'raise', expr: 'cry' }); return V([-0.2, 0.3, 3.5], [-0.1, 0.4, 3.0], [0.1, 1.35, 0], 46); } },
  { t: 93.17, build(S) { ENV.ruins(S, { dawn: true }); const g = G(S, 'giyuArmB', { x: -0.9, pose: 'blade', expr: 'angry', face: 0 }), d = A(S, 'tanjiroDemon', { x: 0.9, expr: 'angry', pose: 'punchL', face: 0 }); onUpdate(lt => { const k = ease(clamp(lt / 0.3, 0, 1)); g.position.x = -0.95 + 0.5 * k; d.position.x = 0.95 - 0.4 * k; }); for (const t of [0.3, 0.7, 1.05]) hit(t, '255,220,180', 0.5, 0.05); waterArc(S, { t0: 0.25, z: 0.3, y: 1.1, w: 2.8, hold: 0.3 }); lines(0.8, '255,230,200'); return V([0, 1.2, 3.8], [0, 1.2, 3.3], [0, 1.15, 0], 44); } },
  { t: 94.63, build(S) { ENV.whiteLight(S); const a = A(S, 'tanjiroDemon', { expr: 'closed', res: 4 }), b = A(S, 'tanjiro', { expr: 'peace', res: 4, z: 0.002 }); showAt(a, 0, 0.3); showAt(b, 0.3); flashAt(0.3, 0.4, '255,255,255', 1); setBloom(0.6, 0.6, 0.94); return face(1.85, 1.3); } },
  { t: 95.5, build(S) { ENV.ruins(S, { dawn: true }); kneel(A(S, 'tanjiro', { x: -0.27, expr: 'smileClosed' }), 0.5); kneel(A(S, 'nezukoHuman', { x: 0.3, z: 0.1, expr: 'peace', h: 1.75, pose: 'reach', flip: true }), 0.45); setBloom(0.6, 0.6, 0.94); return V([0, 1.1, 3.2], [0, 1.05, 2.8], [0, 0.85, 0], 42); } },
  { t: 96.25, build(S) { ENV.ruins(S, { dawn: true }); G(S, 'giyuArmB', { expr: 'closed', res: 4 }); return faceIn(AH, 1.6); } },
  // ===== APRÈS LA GUERRE
  { t: 97.35, build(S) { ENV.sakura(S, { cabin: true }); fadeIn(0.3); return V([0, 3.6, 6], [0, 2.2, 5], [0, 2, -9], 48); } },
  { t: 98.52, build(S) { ENV.sakura(S); walk(G(S, 'giyuEnd', { z: 0.4, back: true }), -0.5, 0, 5); return V([0, 1.3, 3.9], [0, 1.4, 3.6], [0, 1.25, -1], 42); } },
  { t: 99.72, build(S) { ENV.sakura(S); G(S, 'giyuEnd', { expr: 'neutral' }); return V([-0.7, 1.0, 2.6], [-0.4, 1.15, 2.7], [-0.05, 1.05, 0], 42); } },
  { t: 100.75, build(S) { ENV.sakura(S); ghost(S, 'tsutako', { x: -0.6, z: -0.9, expr: 'smile', h: 1.95 }); ghost(S, 'sabito', { x: 0.6, z: -0.9, expr: 'smile', h: 1.9 }); G(S, 'giyuEnd', { z: 0.4, expr: 'closed' }); setBloom(0.5, 0.6, 0.95); return V([0, 1.3, 4.5], [0, 1.3, 3.9], [0, 1.15, 0], 42); } },
  { t: 101.8, build(S) { ENV.sakura(S); const a = G(S, 'giyuEnd', { expr: 'neutral', res: 4, blink: false }), b = G(S, 'giyuEnd', { expr: 'smile', res: 4, blink: false, z: 0.002 }); showAt(a, 0, 0.76); showAt(b, 0.76); setBloom(0.5, 0.6, 0.95); return { ...cu(0, 0, 1.2, AH * 0.735), kick: 0.06, hand: 0.4 }; } },
  { t: 103.3, build(S) { ENV.sakura(S); G(S, 'giyuEnd', { expr: 'smile' }); A(S, 'tanjiro', { x: -0.78, z: -0.3, expr: 'smile' }); A(S, 'nezukoHuman', { x: 0.78, z: -0.3, expr: 'smile', h: 1.75 }); return V([0, 1.3, 5.0], [0, 1.3, 4.5], [0, 1.15, 0], 42); } },
  { t: 104.45, build(S) { ENV.void(S, { ...BL, petals: true }); [['rengoku', -0.8], ['kakashi', 0], ['levi', 0.8]].forEach(([n, x], i) => A(S, n, { x, z: -0.3, tint: '#3A5AA8', seed: i })); bigText(S, '?', { y: 2.35, z: 0.2, w: 1.9, fs: 420, color: '#FFD21E', glow: '#FFB020', stroke: '#2A1A00' }); hit(0.05, BLUE, 0.5, 0.02); fadeEnd(1.8, 0.4); return V([0, 1.3, 5.2], [0, 1.3, 4.6], [0, 1.3, 0], 42); } },
];
export const END = 106.7;
