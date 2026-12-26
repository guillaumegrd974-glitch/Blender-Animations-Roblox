// Obanai Iguro (Demon Slayer) : montage rapide, un plan par bout de phrase.
// Chaque plan est accroché à des mots du texte (words.json) : changer de voix recale tout.
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh, rain, snowflakePattern } from './engine.js';
import { ENV, flies, sting, colorArc, demonEyes, hearts, ribbon, wipe, bolt, sparks, dragon, nezBox, letter, sparrow, coins, hideTree } from './envs_zn.js';
import { bowls, mochiRain } from './envs_mk.js';
import { bars, kabu, naga, tailPass, hairpin, socks, bundle, goldPile, candles, plainLetter } from './envs_ob.js';
import { drawCharacter } from "./chars.js";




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
  const tm = texPlane(S, 'txt' + txt + (o.color || '') + (o.fs || 300), o.w || 4, (o.w || 4) * 0.5, (g, w, h) => {
    g.font = `900 ${o.fs || 300}px ${o.serif ? 'serif' : 'Mont'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = o.stroke || '#2A0000'; g.strokeText(txt, w / 2, h / 2 + 10); g.fillStyle = o.color || '#FF3A2A'; g.fillText(txt, w / 2, h / 2 + 10);
  }, { x: o.x || 0, y: o.y || 3, z: o.z || -3, pw: 1024, ph: 512, fog: false }); tm.material.depthWrite = false; return tm;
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
    const gr = g.createRadialGradient(512, 260, 20, 512, 260, 175); gr.addColorStop(0, '#FFF2A0'); gr.addColorStop(0.45, iris); gr.addColorStop(1, '#8A4A08');
    g.beginPath(); g.arc(512, 260, 175, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = '#3A1E04'; g.stroke();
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
function headOf(S, name, expr, o = {}) { return texPlane(S, 'head' + name + expr, 1.5, 1.5, (g, w) => { g.drawImage(drawCharacter(name, { expr, headOnly: true, res: 2 }), 0, 0, 1024, 1024, 0, 0, w, w); }, { pw: 1024, ph: 1024, alphaTest: 0.3, ...o }); }
const soft = () => setBloom(0.6, 0.6, 0.94);
const twist = (m, a, sp = 2) => { onUpdate(lt => { m.rotation.z = Math.sin(lt * sp) * a; }); return m; };
const lift = (m, y0, y1, t0, d = 0.3) => { onUpdate(lt => { m.position.y = lerp(y0, y1, ease(clamp((lt - t0) / d, 0, 1))); }); return m; };

const GRY = { top: '#0C0E14', bottom: '#5A6070', light: '#D8DCE8' };
const FIRE = { top: '#1A0402', bottom: '#C8481A', light: '#FFE0B0', embers: true };
const YL = { top: '#0A0804', bottom: '#7A5410', light: '#FFF0C0' }, DK = { top: '#000000', bottom: '#0A0A18', light: '#AAB4E0' }, KB = { top: '#04060E', bottom: '#1E3A5A', light: '#CFEFFF' };
const YEL = '255,225,90', CY = '90,210,250';
const ZH = 1.75, Z = (S, n = 'zenitsuG', o = {}) => C(S, n, { h: ZH, ...o });
const KG = (S, n = 'kaigakuD', o = {}) => C(S, n, { h: 1.95, ...o });
const JG = (S, o = {}) => C(S, 'jigoro', { h: 1.4, ...o });
const ytext = { color: '#FFE04A', glow: '#FF9A00', stroke: '#3A1E00' }, ctext = { color: '#BFF2FF', glow: '#2AA8E0', stroke: '#04141E' };
const near = (h, y = h * 0.55) => V([0, y + 0.1, 4.0], [0, y + 0.05, 3.4], [0, y, 0], 42);
const side = m => { onUpdate(() => { m.rotation.z = Math.PI / 2; }); m.position.y = 0.24; return m; };
const strike = (S, m, t0, x0, x1, d = 0.12) => { onUpdate(lt => { const k = ease(clamp((lt - t0) / d, 0, 1)); m.position.x = lerp(x0, x1, k); }); return m; };
const yhit = (t, a = 0.06) => hit(t, YEL, 1, a);
function nums(S, list, o = {}) { list.forEach(([n, x, y], i) => { const m = bigText(S, n, { serif: true, fs: 330, w: 1.25, x, y, z: -0.6, ...(o.c || ytext), ...(o.each ? o.each(i) : {}) }); showAt(m, i * (o.step ?? 0.09)); }); }
const SIX = [['壱', -0.52, 2.35], ['弐', 0.02, 2.35], ['参', 0.56, 2.35], ['肆', -0.52, 1.7], ['伍', 0.02, 1.7], ['陸', 0.56, 1.7]];
function cross(S, x, y, t0) { const m = texPlane(S, 'crossR', 0.5, 0.5, g => { g.lineCap = 'round'; for (const [c, w] of [['#1A0000', 90], ['#FF2A2A', 58]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(90, 90); g.lineTo(422, 422); g.moveTo(422, 90); g.lineTo(90, 422); g.stroke(); } }, { x, y, z: -0.3, pw: 512, ph: 512, fog: false }); showAt(m, t0); }

const OH = 1.7, OK = 1.3;
const O = (S, n = 'obanai', o = {}) => C(S, n, { h: OH, ...o }), Q = (S, n = 'obanaiKid', o = {}) => C(S, n, { h: OK, ...o });
const G1 = (S, n, o = {}) => C(S, n, { h: 1.7, ...o });
const GRN = { top: '#020806', bottom: '#1E5A44', light: '#C8F0D8' }, GR = '120,240,170', VI = { top: '#0A0818', bottom: '#4A3A7A', light: '#E4DCFF' };
const gtext = { color: '#A8F0C0', glow: '#1A8A5A', stroke: '#04140C' }, wtext = { color: '#FFFFFF', glow: '#8A7AD8', stroke: '#140E28' };
const crowdF = (S, list, o = {}) => list.map(([n, x, z, e], i) => G1(S, n, { x, z, expr: e, ...o, seed: i + 1 }));
const FAM = [['iguA', -0.62, -0.7], ['iguB', 0, -1.1], ['iguC', 0.62, -0.7]];
const CELLV = (d = 3.6, y = 0.95) => V([0, y + 0.1, d + 0.5], [0, y, d], [0, y - 0.05, 0], 42);
const swordWave = (S, o = {}) => { const f = u => [lerp(-1.3, 1.3, u), Math.sin(u * 13) * 0.36 * (0.4 + u * 0.6), 0]; ribbon(S, f, { t0: o.t0 || 0, dur: o.dur || 0.4, y: o.y || 1.2, z: o.z ?? 0.35, width: 0.24, color: o.color || '#B89AF0' }); };

const PLAN = [
  // ===== ACCROCHE
  { c: 'Cinquante personnes', build(S) { return kanjiShot(S, '50', { serif: false, w: 3.0, fs: 420 }); } },
  { c: 'de sa famille', build(S) { ENV.void(S, { top: '#8A0A10', bottom: '#FF5A3A', floor: '#C83020', light: '#FFD0C0' }); crowdF(S, [['iguA', -0.75, -0.3], ['iguB', -0.25, -0.6], ['iguC', 0.28, -0.35], ['iguA', 0.78, -0.6], ['iguB', -0.6, -1.5], ['iguC', 0.05, -1.7], ['iguA', 0.62, -1.6]], { tint: '#12060A', blink: false }); lines(0.4, REDC); return near(1.7, 1.2); } },
  { c: 'mortes, dévorées', build(S) { ENV.void(S, { top: '#8A0A10', bottom: '#FF5A3A', floor: '#C83020', light: '#FFD0C0' }); naga(S, { h: 3.3, tint: '#0C0408', z: -0.4 }); hit(0.05, REDC, 0.9, 0.08); return V([0, 1.2, 5.6], [0, 1.4, 4.8], [0, 1.55, 0], 42); } },
  { c: 'Et sa cousine', build(S) { ENV.void(S, GRY); C(S, 'cousine', { expr: 'cry', res: 4 }); rain(S, { opacity: 0.35 }); return near(2, 1.35); } },
  { c: 'la seule', build(S) { ENV.grave(S); C(S, 'cousine', { x: 0.1, h: 1.55, expr: 'sad', pose: 'hold' }); tintC('150,160,210', 0.4); return near(1.55, 1.05); } },
  { c: "lui a dit", build(S) { ENV.void(S, DK); O(S, 'obanai', { expr: 'sad', res: 4 }); hit(0.03, '255,255,255', 0.5, 0.02); return faceIn(OH, 1.6); } },
  { c: "C'est ta faute", build(S) { ENV.void(S, RD); word(S, 'TA FAUTE', { y: 2.3, z: 0, w: 1.7, fs: 165 }); C(S, 'cousine', { x: 0, z: -0.3, expr: 'angry', pose: 'reach', h: 1.65 }); hit(0.04, REDC, 1, 0.08); lines(0.8, REDC); return near(1.65, 1.25); } },
  // ===== ALERTE SPOILER (dite par la voix)
  { c: 'Attention', build(S) { return kanjiShot(S, 'SPOILER', { serif: false, w: 1.95, fs: 200 }); } },
  { c: 'je spoile', build(S) { ENV.void(S, RD); word(S, 'MANGA', { y: 2.2, z: 0, w: 1.7, fs: 230 }); O(S, 'obanai', { z: -0.3, h: 1.6, expr: 'cold', pose: 'reach' }); hit(0.03, REDC, 0.7, 0.04); return near(1.6, 1.2); } },
  // ===== LA FAMILLE
  { c: 'Chez les Iguro', build(S) { ENV.home(S, { mood: 'night' }); goldPile(S, { z: -1.3, x: 0, s: 1.2 }); crowdF(S, [['iguA', -0.55, 0, 'smile'], ['iguB', 0.55, 0, 'smileClosed']]); fadeIn(0.12); return near(1.7, 1.15); } },
  { c: 'il ne naît', build(S) { ENV.home(S, { mood: 'night' }); crowdF(S, FAM.map(f => [...f, 'smile'])); [['iguB', -0.45, 0.4], ['iguC', 0.45, 0.4]].forEach(([n, x, z]) => C(S, n, { x, z, h: 1.05, expr: 'smile' })); bigText(S, '♀', { ...ctext, color: '#FFB0CC', glow: '#E84A8A', y: 2.35, z: -0.4, w: 1.4, fs: 330 }); return near(1.7, 1.2); } },
  { c: 'Obanai est', build(S) { ENV.void(S, VI); bigText(S, 'OBANAI', { ...wtext, y: 2.0, z: -0.3, w: 1.65, fs: 200 }); Q(S, 'obanaiKid', { h: 1.5, expr: 'neutral' }); hit(0.03, VIO, 0.7, 0.03); return near(1.5, 1.2); } },
  { c: 'trois cent', build(S) { return kanjiShot(S, '370 ANS', { serif: false, color: '#FFFFFF', glow: '#8A5AE8', stroke: '#140828', bottom: '#2A1454', light: '#D8C8FF', flash: VIO, linesColor: VIO, fs: 210, w: 1.95 }); } },
  // ===== LA CAGE
  { c: 'Alors on', build(S) { ENV.cell(S); bars(S, 0.75); kneel(Q(S, 'obanaiKid', { expr: 'sad' }), 0.15); hit(0.12, VIO, 0.5, 0.06); return CELLV(3.7); } },
  { c: 'dans une cage', build(S) { ENV.cell(S); bars(S, 0.6, { step: 0.42 }); Q(S, 'obanaiKid', { expr: 'cry', res: 4, z: 0.1 }); return V([0, 1.0, 2.9], [0, 1.0, 2.2], [0, 0.95, 0], 42); } },
  { c: 'Tout le monde lui', build(S) { ENV.cell(S, { warm: true }); bars(S, 1.1); crowdF(S, FAM.map(([n, x, z]) => [n, x, z + 0.6, 'smile'])); return V([0, 1.3, 4.3], [0, 1.35, 3.6], [0, 1.2, 0], 42); } },
  { c: 'Tout le monde le', build(S) { ENV.cell(S, { warm: true }); Q(S, 'obanaiKid', { z: 0.1, expr: 'pained', pose: 'hold', h: 1.35 }); G1(S, 'iguA', { x: -0.68, z: -0.4, expr: 'smileClosed', pose: 'hold', h: 1.65 }); G1(S, 'iguC', { x: 0.68, z: -0.4, expr: 'smile', pose: 'hold', h: 1.65 }); bowls(S, -0.45, 0.7, 6, 0.9); bowls(S, 0.45, 0.7, 7, 0.9); return near(1.5, 0.95); } },
  { c: 'nourriture', build(S) { ENV.cell(S, { warm: true }); for (let i = 0; i < 5; i++) bowls(S, -0.8 + i * 0.4, 0.5 - (i % 2) * 0.3, 7 + (i * 3) % 5, 1); Q(S, 'obanaiKid', { z: -0.6, expr: 'sad', h: 1.5 }); return near(1.5, 1.0); } },
  { c: 'Et la nuit', build(S) { ENV.cell(S); bars(S, 0.7); kneel(Q(S, 'obanaiKid', { expr: 'shock', blink: false, pose: 'hug' }), 0.35); tintC('90,110,190', 0.55); return V([0, 1.2, 4.6], [0, 0.95, 3.6], [0, 0.75, 0], 42); } },
  { c: 'quelque chose', build(S) { ENV.void(S, { top: '#000000', bottom: '#0A1814', light: '#A0D8C0' }); tailPass(S, { v: 2.2, z: -0.6, y: 0.9 }); demonEyes(S, 1); shakeAt(0, 1.5, 0.008); return V([0, 1.0, 4.4], [0, 1.0, 3.8], [0, 0.95, 0], 42); } },
  { c: "et l'observe", build(S) { return eyeShot(S, { iris: '#9ACB20', top: '#000000', bottom: '#0A2A18', d0: 1.6, d1: 1.15 }); } },
  // ===== LE DÉMON
  { c: 'À douze ans', build(S) { ENV.void(S, DK); bigText(S, '12 ANS', { ...wtext, y: 2.0, z: -0.3, w: 1.7, fs: 230 }); Q(S, 'obanaiKid', { h: 1.5, expr: 'shock' }); hit(0.03, VIO, 0.6, 0.03); return near(1.5, 1.2); } },
  { c: 'il la voit', build(S) { ENV.redShoji(S); naga(S, { z: -1.2, h: 3.2, tint: '#1A0A10' }); Q(S, 'obanaiKid', { z: 1.0, back: true, h: 1.1 }); return V([0, 1.0, 5.4], [0, 1.2, 4.7], [0, 1.4, 0], 42); } },
  { c: 'Une femme', build(S) { ENV.redShoji(S); const m = naga(S, { h: 3.2, z: -0.3 }); onUpdate(() => 0); hit(0.03, REDC, 0.7, 0.04); return V([0, 2.35, 3.0], [0, 2.1, 5.0], [0, 1.5, 0], 42); } },
  { c: 'Un démon', build(S) { ENV.void(S, GRN); C(S, 'naga', { h: 2.2, expr: 'laugh', res: 4 }); hit(0.03, GR, 1, 0.07); lines(0.8, GR); return faceIn(2.2, 1.7); } },
  { c: 'Elle tue', build(S) { ENV.village(S); tintC('200,70,80', 0.6); naga(S, { h: 3.0, expr: 'laugh', tint: '#1A0A12', z: -1 }); C(S, 'villager', { x: -0.55, z: 0.7, back: true, h: 1.4, pose: 'up' }); C(S, 'villager', { x: 0.55, z: 0.8, back: true, h: 1.45, pose: 'up' }); slash(0.35); hit(0.42, REDC, 0.9, 0.07); return V([0, 1.2, 5.4], [0, 1.25, 4.7], [0, 1.35, 0], 42); } },
  { c: 'et la famille', build(S) { ENV.home(S, { mood: 'night' }); goldPile(S, { z: 0.3, s: 1.0 }); coins(S, 24); G1(S, 'iguB', { x: -0.42, z: -0.5, expr: 'laugh', pose: 'up' }); G1(S, 'iguA', { x: 0.45, z: -0.5, expr: 'smileClosed', pose: 'hold' }); hit(0.04, YEL, 0.5, 0.02); return near(1.7, 1.1); } },
  { c: 'En échange', build(S) { ENV.redShoji(S); G1(S, 'iguA', { x: -0.5, z: 0.3, expr: 'cold', pose: 'hold', h: 1.55 }); naga(S, { x: 0.55, z: -1.0, h: 2.7, expr: 'evil' }); return V([0, 1.2, 5.0], [0, 1.25, 4.4], [0.05, 1.2, 0], 42); } },
  { c: 'des bébés', build(S) { ENV.void(S, { top: '#000000', bottom: '#3A0810', light: '#FFB0A0' }); bundle(S, { y: 0.95, s: 1.1, z: 0.2 }); const e = glowSprite(S, '#FF2030', 0.5, -0.28, 2.0, -0.6, 0.9), f = glowSprite(S, '#FF2030', 0.5, 0.28, 2.0, -0.6, 0.9); fadeEnd(0.55, 0.4); shakeAt(0.2, 0.6, 0.015); return V([0, 1.3, 4.4], [0, 1.35, 3.8], [0, 1.3, 0], 42); } },
  { c: 'Obanai, elle', build(S) { ENV.redShoji(S); naga(S, { z: -0.9, h: 3.0, expr: 'evil' }); Q(S, 'obanaiKid', { z: 0.7, h: 1.0, expr: 'shock', blink: false }); return V([0, 0.6, 4.8], [0, 0.8, 4.2], [0, 1.2, 0], 44); } },
  { c: 'Elle préfère', build(S) { ENV.redShoji(S); C(S, 'naga', { h: 2.2, expr: 'evil', res: 4 }); tintC('255,180,180', 0.3); return faceIn(2.2, 1.45); } },
  { c: "qu'il grandisse", build(S) { ENV.void(S, GRN); [0.8, 1.15, 1.55].forEach((h, i) => { const m = Q(S, 'obanaiKid', { x: -0.6 + i * 0.58, z: 0.2 - i * 0.1, h, expr: 'sad', tint: i === 2 ? '#ffffff' : '#9AB8A8' }); showAt(m, i * 0.2); }); C(S, 'naga', { z: -1.8, h: 3.6, expr: 'evil', opacity: 0.35, shadow: false, blink: false }); return near(1.7, 1.15); } },
  // ===== LES BANDAGES (suggéré)
  { c: 'En attendant', build(S) { ENV.void(S, { top: '#8A0A10', bottom: '#FF5A3A', floor: '#C83020', light: '#FFD0C0' }); G1(S, 'iguA', { x: -0.55, z: -0.8, tint: '#1A0408', blink: false, h: 1.9 }); G1(S, 'iguB', { x: 0.55, z: -0.8, tint: '#1A0408', blink: false, h: 1.9 }); Q(S, 'obanaiKid', { z: 0.4, expr: 'shock', blink: false }); return near(1.6, 1.1); } },
  { c: 'couper', build(S) { ENV.void(S, { top: '#3A0008', bottom: '#C81828', floor: '#7A0810', light: '#FFC0C0' }); Q(S, 'obanaiKid', { tint: '#0A0204', blink: false, h: 1.6 }); slash(0.1); hit(0.2, REDC, 1, 0.08); return near(1.6, 1.1); } },
  { c: "pour qu'il lui", build(S) { ENV.void(S, GRN); C(S, 'naga', { x: 0.42, z: -0.4, h: 2.0, expr: 'laugh' }); Q(S, 'obanaiKidB', { x: -0.42, z: 0.3, h: 1.45, expr: 'cry' }); return near(1.8, 1.2); } },
  { c: 'Voilà ce', build(S) { ENV.void(S, VI); two(S, O(S, 'obanaiKidB', { expr: 'sad', res: 4, blink: false }), O(S, 'obanaiNS', { expr: 'cold', res: 4, blink: false, z: 0.002 }), 0.5); hit(0.5, VIO, 0.7, 0.03); return faceIn(OH, 1.45); } },
  { c: 'bandages', build(S) { ENV.void(S, VI); C(S, 'obanaiNS', { h: OH, expr: 'sad', res: 4 }); return V([0, 1.12, 1.9], [0, 1.12, 1.35], [0, 1.12, 0], 40); } },
  // ===== KABURAMARU
  { c: 'Dans sa cage', build(S) { ENV.cell(S); bars(S, 0.9); kneel(Q(S, 'obanaiKidB', { expr: 'sad', pose: 'hug' }), 0.3); fadeIn(0.15); return CELLV(3.9, 0.85); } },
  { c: "qu'un ami", build(S) { ENV.cell(S); kabu(S, { kind: 'crawl', s: 0.9, x: -0.5, z: 0.5, vx: 0.35 }); Q(S, 'obanaiKidB', { x: 0.5, z: -0.2, expr: 'shock', h: 1.25 }); return V([0, 0.9, 4.0], [0, 0.8, 3.2], [0, 0.65, 0], 42); } },
  { c: 'un serpent blanc', build(S) { ENV.void(S, VI); kabu(S, { s: 1.5, y: 0.35 }); glowSprite(S, '#E0D8FF', 3.4, 0, 1.1, -0.5, 0.45); hit(0.03, VIO, 0.6, 0.02); return V([0, 1.2, 4.0], [0, 1.15, 3.3], [0, 1.1, 0], 42); } },
  { c: 'Kaburamaru.', build(S) { ENV.cell(S); Q(S, 'obanaiKidS', { h: 1.4, expr: 'smileClosed' }); bigText(S, 'KABURAMARU', { ...wtext, y: 1.95, z: -0.2, w: 1.45, fs: 128 }); hit(0.03, VIO, 0.5, 0.02); return near(1.4, 1.1); } },
  { c: 'Et une épingle', build(S) { ENV.void(S, { top: '#0A0814', bottom: '#5A4A1A', light: '#FFF0C0' }); hairpin(S, { s: 1.3, y: 1.35, rz: -0.45 }); glowSprite(S, '#FFD85A', 2.6, 0, 1.35, -0.4, 0.5); hit(0.03, YEL, 0.6, 0.02); return V([0, 1.4, 3.8], [0, 1.38, 3.1], [0, 1.35, 0], 42); } },
  { c: 'volée', build(S) { ENV.cell(S); Q(S, 'obanaiKidS', { h: 1.4, expr: 'determined', pose: 'hold' }); hairpin(S, { s: 0.55, y: 0.72, z: 0.25, rz: 0.3 }); return near(1.4, 0.95); } },
  { c: 'Nuit après', build(S) { ENV.cell(S); bars(S, 0.55, { step: 0.42 }); Q(S, 'obanaiKidS', { x: -0.05, z: 0.1, expr: 'determined', pose: 'reach' }); const p = hairpin(S, { s: 0.5, x: 0.3, y: 0.85, z: 0.72, rz: 0.2 }); onUpdate(lt => { p.position.y = 0.85 + Math.sin(lt * 26) * 0.07; const n = 0.5 + 0.5 * Math.sin(lt * 9); overlay.tint = 0.25 + 0.4 * n; overlay.tintColor = '80,100,190'; }); return CELLV(3.1, 0.95); } },
  { c: 'il gratte', build(S) { ENV.cell(S); bars(S, 0.2, { step: 0.5, mid: true }); const p = hairpin(S, { s: 1.0, x: 0.42, y: 1.2, z: 0.45, rz: 0.15 }); onUpdate(lt => { p.position.y = 1.2 + Math.sin(lt * 30) * 0.12; }); particles(S, { n: 70, box: [0.5, 1.2, 0.3], center: [0, 0.2, 0.4], color: '#D8A868', size: 0.05, vel: [0.1, -0.9, 0.1], wobble: 0.1, additive: false }); shakeAt(0, 1.4, 0.01); return V([0, 1.25, 2.4], [0, 1.25, 2.0], [0, 1.2, 0], 42); } },
  // ===== LA FUITE
  { c: 'Un soir', build(S) { ENV.cell(S); bars(S, 0.7, { fallAt: 0.1 }); Q(S, 'obanaiKidS', { expr: 'determined', pose: 'fists' }); hit(0.4, '255,255,255', 0.5, 0.08); return CELLV(3.9); } },
  { c: 'Il court', build(S) { ENV.demonWoods(S, { eyes: 0 }); walk(Q(S, 'obanaiKidS', { z: -0.6, expr: 'pained', pose: 'fists' }), 1.0, 0, 16); lines(0.8, VIO); shakeAt(0, 1.2, 0.02); return near(1.3, 0.95); } },
  { c: 'Le démon le', build(S) { ENV.demonWoods(S, { eyes: 0 }); pov(S, naga(S, { h: 3.3, expr: 'laugh', z: -5 }), 0.05, { z0: -5, z1: -1.0, d: 0.7 }); walk(Q(S, 'obanaiKidS', { z: 0.6, expr: 'shock', pose: 'up', h: 1.2, blink: false }), 0.4, 0, 18); lines(0.9, REDC); hit(0.7, REDC, 0.6, 0.06); return V([0, 0.7, 5.2], [0, 0.85, 4.7], [0, 1.25, 0], 44); } },
  { c: 'rattrape', build(S) { ENV.void(S, GRN); C(S, 'naga', { h: 2.3, expr: 'laugh', res: 4, blink: false, pose: 'reach' }); lines(1, REDC); hit(0.03, REDC, 0.7, 0.05); return V([0, 1.7, 3.0], [0, 1.68, 1.5], [0, 1.65, 0], 44); } },
  { c: 'Et là', build(S) { ENV.void(S, FIRE); colorArc(S, 'flamme', { w: 1.9, y: 1.45 }); C(S, 'shinjuro', { h: 1.5, pose: 'blade', tint: '#1A0604', blink: false, z: -0.2 }); hit(0.05, '255,190,90', 1, 0.08); return V([0, 1.2, 4.6], [0, 1.3, 4.0], [0, 1.35, 0], 44); } },
  { c: 'Un Pilier', build(S) { ENV.demonWoods(S, { eyes: 0 }); const n = naga(S, { x: 0.45, z: -1.0, h: 2.9, expr: 'fierce', tint: '#3A1A1A' }); strike(S, C(S, 'shinjuro', { pose: 'blade', expr: 'fierce', z: 0.4, h: 1.75 }), 0.05, -2.4, -0.35); colorArc(S, 'flamme', { t0: 0.15, x: 0.2, y: 1.5, w: 2.6 }); slash(0.3); hit(0.38, '255,190,90', 1, 0.09); fadeOut(n, 0.75, 0.5); return V([0, 1.1, 4.9], [0, 1.2, 4.3], [0, 1.25, 0], 42); } },
  { c: "C'est Shinjuro", build(S) { ENV.void(S, FIRE); bigText(S, 'SHINJURO', { color: '#FFD04A', glow: '#FF5A1A', stroke: '#3A0E00', y: 2.35, z: -0.3, w: 1.6, fs: 172 }); C(S, 'shinjuro', { h: 1.8, expr: 'determined' }); hit(0.03, '255,190,90', 0.7, 0.03); return near(1.8, 1.35); } },
  { c: 'le père', build(S) { ENV.void(S, FIRE); C(S, 'shinjuro', { x: -0.42, z: -0.2, h: 1.8, expr: 'determined' }); C(S, 'rengoku', { x: 0.45, z: 0.1, h: 1.7, expr: 'smile' }); return near(1.75, 1.15); } },
  // ===== LA FAUTE
  { c: 'Obanai est vivant', build(S) { ENV.demonWoods(S, { eyes: 0 }); tintC('255,210,170', 0.25); kneel(Q(S, 'obanaiKidS', { expr: 'cry', h: 1.4 }), 0.35); return near(1.2, 0.75); } },
  { c: 'Mais pour', build(S) { ENV.void(S, { top: '#000000', bottom: '#14060A', light: '#FFD0B0' }); candles(S, 50, { out: 0.35 }); return V([0, 1.7, 4.4], [0, 1.5, 3.9], [0, 0.25, -0.8], 42); } },
  { c: 'a dévoré', build(S) { ENV.home(S, { mood: 'red' }); naga(S, { h: 3.0, tint: '#0A0406', expr: 'laugh', z: -1.2 }); goldPile(S, { z: 0.6, x: 0.5, s: 0.6 }); hit(0.1, REDC, 0.9, 0.07); fadeEnd(0.65, 0.3, 0.9); return V([0, 1.1, 5.0], [0, 1.2, 4.3], [0, 1.3, 0], 42); } },
  { c: 'Et sa cousine lui hurle', build(S) { ENV.storm(S, { bolt: 9 }); C(S, 'cousine', { x: -0.42, z: 0.1, expr: 'cry', pose: 'reach', h: 1.45 }); Q(S, 'obanaiKidB', { x: 0.48, z: 0.2, expr: 'shock', h: 1.3, blink: false }); return near(1.45, 0.95); } },
  { c: 'Tu aurais', build(S) { ENV.void(S, RD); C(S, 'cousine', { h: 1.7, expr: 'angry', res: 4, blink: false }); hit(0.03, REDC, 0.8, 0.06); lines(0.9, REDC); return faceIn(1.7, 1.45); } },
  { c: 'laisser manger', build(S) { ENV.void(S, DK); O(S, 'obanaiKidB', { expr: 'cry', res: 4, blink: false, h: 1.7 }); hit(0.05, '255,255,255', 0.6, 0.05); return V([0, 1.25, 2.0], [0, 1.25, 2.7], [0, 1.22, 0], 40); } },
  // ===== PILIER DU SERPENT
  { c: 'Alors il devient', build(S) { ENV.wisteria(S, { gate: true, dawn: true }); O(S, 'obanaiT', { expr: 'determined', pose: 'sword', h: 1.6 }); return near(1.6, 1.05); } },
  { c: 'pour sauver', build(S) { ENV.demonWoods(S, { eyes: 5 }); const d = dem(S, { x: 0.5, z: -1.0 }); C(S, 'villager', { x: 0.62, z: 0.6, h: 1.2, expr: 'shock' }); strike(S, O(S, 'obanaiT', { pose: 'blade', expr: 'fierce', z: 0.2, h: 1.6 }), 0.08, -2.2, -0.3); swordWave(S, { t0: 0.12, y: 1.0, z: -0.5 }); hit(0.35, VIO, 0.9, 0.06); fadeOut(d, 0.55, 0.4); return near(1.6, 1.1); } },
  { c: 'Le Pilier du', build(S) { return kanjiShot(S, '蛇柱', { color: '#FFFFFF', glow: '#8A5AE8', stroke: '#140828', bottom: '#2A1454', light: '#D8C8FF', flash: VIO, linesColor: VIO, fs: 300, w: 2.3 }); } },
  { c: 'Serpent.', build(S) { ENV.void(S, VI); O(S, 'obanai', { pose: 'blade', expr: 'cold' }); swordWave(S, { y: 1.0, z: -0.4, dur: 0.35 }); hit(0.03, VIO, 0.8, 0.04); return V([0, 0.8, 4.0], [0, 1.0, 3.3], [0, 1.1, 0], 42); } },
  { c: 'Son œil droit', build(S) { return eyeShot(S, { iris: '#E8C22E', blank: true, top: '#0A0818', bottom: '#2A2458', d0: 1.5, d1: 1.2 }); } },
  { c: 'Kaburamaru voit', build(S) { ENV.void(S, VI); O(S, 'obanai', { expr: 'determined', res: 4 }); glowSprite(S, '#FF4A6A', 0.3, 0.29, 1.03, 0.1, 0.45); hit(0.03, VIO, 0.5, 0.02); return V([0.12, 1.2, 2.5], [0.22, 1.08, 1.6], [0.2, 1.08, 0], 40); } },
  // ===== MITSURI
  { c: 'Puis un jour', build(S) { ENV.estate(S, { n: 3 }); walk(O(S, 'obanai', { x: -0.5, z: -0.3, h: 1.6, expr: 'cold' }), 0.35, 0, 7); walk(C(S, 'mitsuri', { x: 0.55, z: -0.6, h: 1.7, expr: 'smile' }), 0.45, 0, 7); fadeIn(0.15); return near(1.65, 1.05); } },
  { c: 'une fille aux', build(S) { ENV.sakura(S); C(S, 'mitsuri', { h: 1.75, expr: 'smileClosed', res: 4 }); hearts(S, 6, { w: 1.6, z: -0.5 }); soft(); return faceIn(1.75, 2.0); } },
  { c: 'Mitsuri.', build(S) { ENV.void(S, PINK); bigText(S, 'MITSURI', { color: '#FFFFFF', glow: '#FF5A9E', stroke: '#4A0E2A', y: 2.25, z: -0.3, w: 1.75, fs: 205 }); C(S, 'mitsuri', { h: 1.7, expr: 'laugh' }); hit(0.03, PK, 0.7, 0.02); return near(1.7, 1.3); } },
  { c: "Près d'elle", build(S) { ENV.sakura(S); O(S, 'obanai', { x: -0.42, h: 1.55, expr: 'shock' }); C(S, 'mitsuri', { x: 0.42, h: 1.62, expr: 'smile' }); soft(); return near(1.6, 1.1); } },
  { c: 'il oublie', build(S) { ENV.sakura(S); const b = bars(S, 0.9, { step: 0.36 }); b.traverse(m => { if (m.material) { m.material.transparent = true; onUpdate(lt => { m.material.opacity = 1 - clamp((lt - 0.15) / 0.6, 0, 1); }); } }); O(S, 'obanai', { h: 1.6, expr: 'smileClosed' }); soft(); return near(1.6, 1.1); } },
  { c: 'Il lui offre', build(S) { ENV.void(S, PINK); socks(S, { s: 1.35, y: 1.3 }); glowSprite(S, '#C8FFC0', 3, 0, 1.3, -0.5, 0.35); hit(0.03, '200,255,190', 0.5, 0.02); return V([0, 1.35, 3.8], [0, 1.32, 3.1], [0, 1.3, 0], 42); } },
  { c: 'chaussettes', build(S) { ENV.estate(S, { n: 0 }); O(S, 'obanai', { x: -0.45, h: 1.55, expr: 'smileClosed', pose: 'hold' }); C(S, 'mitsuri', { x: 0.42, h: 1.62, expr: 'laugh', pose: 'hold' }); socks(S, { s: 0.42, x: 0.42, y: 0.72, z: 0.3 }); hearts(S, 8, { w: 1.6, z: -0.3 }); return near(1.6, 1.05); } },
  { c: 'Il lui écrit', build(S) { ENV.home(S, { mood: 'night' }); O(S, 'obanai', { h: 1.6, expr: 'smileClosed', pose: 'hold' }); plainLetter(S, { y: 0.78, z: 0.2, w: 0.42 }); return near(1.6, 1.05); } },
  { c: "Il s'assoit", build(S) { ENV.home(S, { mood: 'sunset' }); kneel(O(S, 'obanai', { x: -0.45, h: 1.6, expr: 'smileClosed' }), 0.45); kneel(C(S, 'mitsuri', { x: 0.42, h: 1.65, expr: 'smileClosed', pose: 'hold' }), 0.45); bowls(S, 0.8, 0.5, 9, 0.8); bowls(S, 0.12, 0.7, 5, 0.8); soft(); return near(1.3, 0.75); } },
  { c: 'la regarde manger', build(S) { ENV.home(S, { mood: 'sunset' }); C(S, 'mitsuri', { h: 1.7, expr: 'laugh', pose: 'hold' }); mochiRain(S, 10, { z: -0.8 }); bowls(S, -0.6, 0.4, 10, 0.9); bowls(S, 0.62, 0.4, 12, 0.9); return near(1.7, 1.15); } },
  { c: "Il l'aime.", build(S) { ENV.void(S, PINK); O(S, 'obanai', { expr: 'smileClosed', res: 4 }); hearts(S, 16, { w: 1.8, z: -0.4 }); hit(0.03, PK, 0.6, 0.02); return faceIn(OH, 1.8); } },
  { c: 'Mais il ne', build(S) { ENV.roofNight(S); O(S, 'obanai', { x: -0.4, z: 0.8, h: 1.45, expr: 'sad' }); C(S, 'mitsuri', { x: 0.6, z: -1.6, h: 1.6, back: true }); return V([0, 1.3, 5.0], [0, 1.25, 4.4], [0.05, 1.0, 0], 42); } },
  { c: "Parce qu'il croit", build(S) { ENV.void(S, { top: '#141030', bottom: '#5A4A94', light: '#DCD8FF' }); O(S, 'obanai', { expr: 'pained', pose: 'hold', h: 1.65 }); [['iguA', -0.75], ['iguB', 0.75], ['iguC', 0]].forEach(([n, x]) => ghost(S, n, { x, z: -1.6, h: 2.0, expr: 'cold', opacity: 0.4 })); return near(1.65, 1.15); } },
  { c: 'trop sale', build(S) { ENV.void(S, RD); word(S, 'SALE', { y: 2.2, z: 0, w: 1.7, fs: 290 }); O(S, 'obanai', { z: -0.3, expr: 'closed', pose: 'hug', h: 1.6, tint: '#B08A98' }); hit(0.04, REDC, 0.8, 0.04); return near(1.6, 1.2); } },
  // ===== FIN
  { c: "L'enfant qu'on", build(S) { ENV.cell(S); bars(S, 0.8); kneel(Q(S, 'obanaiKidB', { expr: 'cry', pose: 'hug' }), 0.3); return CELLV(4.0, 0.85); } },
  { c: 'pense encore', build(S) { ENV.void(S, VI); C(S, 'obanaiKidB', { x: -0.4, z: -0.3, h: 1.2, expr: 'sad', opacity: 0.6, shadow: false, blink: false }); O(S, 'obanai', { x: 0.38, h: 1.7, expr: 'sad' }); particles(S, { n: 160, box: [6, 5, 5], center: [0, 0, -1], color: '#D8CCFF', size: 0.05, vel: [0, 0.25, 0] }); return near(1.7, 1.1); } },
  { c: "d'être aimé", build(S) { ENV.void(S, VI); O(S, 'obanai', { expr: 'cry', res: 4, blink: false }); soft(); return faceIn(OH, 1.45); } },
  { c: "Est-ce qu'il", build(S) { ENV.sakura(S); tintC('255,190,170', 0.35); O(S, 'obanai', { x: -0.42, z: 0.4, h: 1.55, back: true }); C(S, 'mitsuri', { x: 0.42, z: 0.4, h: 1.62, back: true }); return near(1.6, 1.15); } },
  { c: 'Et toi', build(S) { ENV.void(S, { top: '#C8B0FF', bottom: '#6A4AC0', floor: '#3A2478', light: '#F0E8FF' }); bigText(S, '?', { color: '#FFFFFF', glow: '#3A1A8A', stroke: '#140828', y: 2.1, z: 0.3, w: 1.6, fs: 420 }); [['sanemi', -0.62], ['gyomei', 0], ['tengen', 0.62]].forEach(([n, x], i) => C(S, n, { x, z: i === 1 ? -0.3 : 0.1, h: i === 1 ? 1.8 : 1.6, tint: '#0C0814', blink: false })); hit(0.04, VIO, 0.6, 0.02); return near(1.6, 1.25); } },
];
// accroche chaque plan à ses mots
const W = await (await fetch('/words.json')).json(), norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
let TXT = ''; const POS = []; for (const w of W) { const n = norm(w.w); for (let i = 0; i < n.length; i++) POS.push(w.s); TXT += n; }
let at = 0;
export const SHOTS = PLAN.map((s, i) => { const k = TXT.indexOf(norm(s.c), at); if (k < 0) throw new Error('Mots introuvables : ' + s.c); at = k + 1; return { ...s, t: i ? Math.max(0, POS[k] - 0.04) : 0 }; });
export const END = Math.ceil((W[W.length - 1].e + 0.9) * 10) / 10;
