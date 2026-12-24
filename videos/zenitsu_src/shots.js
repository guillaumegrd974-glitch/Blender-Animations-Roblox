// Zenitsu Agatsuma (Demon Slayer) : montage rapide, un plan par bout de phrase.
// Chaque plan est accroché à des mots du texte (words.json) : changer de voix recale tout.
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng, lyingMesh, rain, snowflakePattern } from './engine.js';
import { ENV, flies, sting, colorArc, demonEyes, hearts, ribbon, wipe, bolt, sparks, dragon, nezBox, letter, sparrow, coins, hideTree } from './envs_zn.js';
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

const PLAN = [
  // ===== ACCROCHE
  { c: 'Zenitsu ne', build(S) { ENV.void(S, YL); Z(S, 'zenitsuG', { pose: 'blade', expr: 'determined' }); bolt(S, { x: -0.45, z: -0.4, dur: 0.3 }); bolt(S, { x: 0.5, z: -0.5, t0: 0.35, dur: 0.3 }); sparks(S, 6); yhit(0.03); return V([0, 0.95, 3.9], [0, 1.1, 3.1], [0, 1.15, 0], 42); } },
  { c: "qu'une seule", build(S) { ENV.demonWoods(S, { eyes: 6 }); const d = dem(S, { x: 0.45, z: -0.7, expr: 'shock' }); strike(S, Z(S, 'zenitsuG', { pose: 'blade', expr: 'fierce', z: 0.3 }), 0.12, -2.2, -0.35); bolt(S, { rz: Math.PI / 2, y: 1.15, h: 3.4, w: 1.0, t0: 0.12, dur: 0.35 }); slash(0.18); yhit(0.24, 0.08); fadeOut(d, 0.6, 0.4); lines(0.8, YEL, 0.15); return near(ZH, 1.15); } },
  { c: 'Kaigaku, lui', build(S) { ENV.void(S, KB); KG(S, 'kaigakuD', { expr: 'evil', res: 4 }); bolt(S, { pal: 'noir', z: -0.4, x: 0.35, dur: 0.4 }); hit(0.03, CY, 0.8); return faceIn(1.95, 1.5); } },
  { c: 'connaît toutes', build(S) { ENV.void(S, KB); nums(S, SIX.slice(1).map(([n], i) => [n, [-0.5, 0.5, -0.62, 0.62, 0][i], [2.0, 2.0, 1.35, 1.35, 2.45][i]]), { c: ctext, step: 0.14 }); KG(S, 'kaigakuD', { pose: 'raise', expr: 'smirk', h: 1.75 }); sparks(S, 6, { pal: 'noir', y: 1.1 }); hit(0.03, CY, 0.8, 0.05); return V([0, 1.3, 4.6], [0, 1.4, 4.0], [0, 1.4, 0], 42); } },
  { c: 'Ils ont eu', build(S) { ENV.mountain(S, { mood: 'sunset', cab: false }); JG(S, { z: -0.7, expr: 'neutral' }); Z(S, 'zenitsuT', { x: -0.45, z: 0.8, back: true, h: 1.35 }); C(S, 'kaigakuT', { x: 0.45, z: 0.8, back: true, h: 1.5 }); fadeIn(0.15); return V([0, 1.4, 4.7], [0, 1.3, 4.0], [0, 1.0, 0], 42); } },
  { c: 'et un jour', build(S) { return eyeShot(S, { iris: '#E8B020', top: '#1A0E00', bottom: '#4A2E04', d0: 1.7, d1: 1.3 }); } },
  { c: "l'un des deux", build(S) { INF(S); Z(S, 'zenitsuG', { x: -0.42, z: 0.3, pose: 'blade', expr: 'fierce', h: 1.6 }); KG(S, 'kaigakuD', { x: 0.42, z: 0.1, pose: 'blade', flip: true, expr: 'evil', h: 1.75 }); bolt(S, { t0: 0.1, z: -0.4, dur: 0.3 }); lines(0.6); return near(1.7, 1.05); } },
  { c: 'la tête', build(S) { ENV.void(S, { top: '#8A0A10', bottom: '#FF5A3A', floor: '#C83020', light: '#FFD0C0' }); C(S, 'jigoro', { z: -1.6, h: 2.7, expr: 'cry', opacity: 0.35, blink: false, shadow: false }); Z(S, 'zenitsuG', { x: -0.45, z: 0.3, pose: 'raise', h: 1.45, tint: '#0A0406', blink: false }); KG(S, 'kaigakuD', { x: 0.42, z: 0.2, h: 1.6, tint: '#0A0406', blink: false }); slash(0.3); hit(0.34, REDC, 0.4, 0.08); return near(1.8, 1.15); } },
  // ===== L'ARNAQUE
  { c: 'Tout commence', build(S) { ENV.yoshiwara(S); C(S, 'cheat', { expr: 'smirk', pose: 'hold', h: 1.75 }); hearts(S, 8, { w: 1.5, z: -0.3 }); fadeIn(0.12); return near(1.75, 1.15); } },
  { c: 'arnaque', build(S) { ENV.void(S, RD); bigText(S, 'ARNAQUE', { y: 2.15, z: -0.4, w: 1.7, fs: 165 }); C(S, 'cheat', { expr: 'evil', h: 1.6 }); hit(0.02, REDC, 0.9, 0.05); return near(1.6, 1.25); } },
  { c: 'Zenitsu est orphelin', build(S) { ENV.street(S, { night: true }); Z(S, 'zenitsuB', { expr: 'sad', h: 1.3 }); rain(S, { opacity: 0.4 }); return V([0, 1.6, 5.2], [0, 1.1, 3.6], [0, 0.85, 0], 42); } },
  { c: 'Il tombe', build(S) { ENV.sakura(S); Z(S, 'zenitsuB', { expr: 'smile', h: 1.5, x: -0.4 }); C(S, 'cheat', { x: 0.42, h: 1.55, expr: 'smileClosed' }); hearts(S, 14, { w: 1.7, z: -0.2 }); hit(0.03, PK, 0.6, 0.02); setBloom(0.7, 0.6, 0.9); return near(1.5, 1.05); } },
  { c: 'il donne tout', build(S) { ENV.sakura(S); coins(S, 34); Z(S, 'zenitsuB', { x: -0.42, expr: 'laugh', pose: 'hold', h: 1.45 }); C(S, 'cheat', { x: 0.42, expr: 'laugh', pose: 'up', h: 1.55 }); return near(1.5, 1.05); } },
  { c: "et la fille", build(S) { ENV.sakura(S); walk(C(S, 'cheat', { x: 0.1, z: -0.8, back: true, h: 1.6 }), -1.1, 0.1, 9); walk(C(S, 'suitor2', { x: 0.65, z: -0.8, back: true, h: 1.8 }), -1.1, 0.1, 9); Z(S, 'zenitsuB', { x: -0.45, z: 0.9, back: true, h: 1.35, pose: 'up' }); tintC('150,160,210', 0.45); return V([-0.1, 1.4, 4.6], [0, 1.35, 4.1], [0, 1.05, 0], 42); } },
  { c: 'et lui laisse', build(S) { ENV.street(S, { night: true }); C(S, 'thug', { x: -0.62, z: -0.7, expr: 'angry', pose: 'fists' }); C(S, 'crook', { x: 0.62, z: -0.7, expr: 'evil', pose: 'fist' }); Z(S, 'zenitsuB', { expr: 'cry', h: 1.3, z: 0.4, pose: 'up' }); bigText(S, 'DETTES', { y: 2.05, z: 0.1, w: 1.45, fs: 220 }); hit(0.05, REDC, 0.7, 0.05); return near(1.6, 1.2); } },
  { c: 'Un vieil homme', build(S) { ENV.street(S, { night: true }); C(S, 'thug', { x: -0.62, z: -1.2, expr: 'shock' }); Z(S, 'zenitsuB', { x: 0.55, z: -0.4, expr: 'shock', h: 1.35 }); walk(JG(S, { x: -0.1, z: -0.2, expr: 'determined' }), 0.5, 0, 6); coins(S, 14, { w: 1.4 }); return near(1.4, 1.0); } },
  { c: 'Jigoro, ancien', build(S) { ENV.void(S, YL); bigText(S, 'JIGORO', { ...ytext, y: 2.3, z: -0.3, w: 1.8, fs: 215 }); JG(S, { h: 1.65, expr: 'determined' }); yhit(0.02, 0.03); return near(1.65, 1.3); } },
  { c: 'Pilier de', build(S) { ENV.void(S, YL); bigText(S, '雷', { ...ytext, serif: true, y: 1.75, z: -1, w: 2.8, fs: 440 }); JG(S, { h: 1.6, expr: 'fierce' }); bolt(S, { x: -0.55, z: -0.2, t0: 0.05, dur: 0.3 }); bolt(S, { x: 0.6, z: -0.2, t0: 0.35, dur: 0.4 }); yhit(0.05); return near(1.6, 1.2); } },
  { c: 'En échange', build(S) { ENV.mountain(S, { mood: 'day', cab: false }); JG(S, { x: -0.4, pose: 'reach', expr: 'determined' }); Z(S, 'zenitsuB', { x: 0.5, z: 0.1, expr: 'neutral', h: 1.45 }); return near(1.4, 1.0); } },
  { c: 'Zenitsu doit', build(S) { ENV.void(S, DK); dem(S, { x: -0.6, z: -1.5, h: 2.6 }); dem(S, { x: 0.65, z: -1.7, h: 2.8 }); demonEyes(S, 8); Z(S, 'zenitsuB', { expr: 'shock', h: 1.35, z: 0.4 }); hit(0.35, REDC, 0.8, 0.04); return near(1.5, 1.2); } },
  // ===== LA FOUDRE
  { c: 'Sauf que', build(S) { ENV.mountain(S, { mood: 'day', cab: false }); twist(Z(S, 'zenitsuB', { expr: 'cry', pose: 'up', res: 4, blink: false }), 0.03, 40); lines(0.8); shakeAt(0, 1.6, 0.02); hit(0.03, '255,255,255', 0.6); return V([0, 1.2, 3.4], [0, 1.25, 2.3], [0, 1.2, 0], 42); } },
  { c: 'Il se cache', build(S) { ENV.mountain(S, { mood: 'day', cab: false }); hideTree(S); twist(Z(S, 'zenitsuB', { y: 1.42, x: -0.35, expr: 'cry', pose: 'hug', h: 1.25 }), 0.02, 30); JG(S, { x: -0.55, z: 1.1, back: true, h: 1.05 }); return V([0, 1.2, 4.9], [0, 1.4, 4.4], [0, 1.6, 0], 44); } },
  { c: 'et la foudre', build(S) { ENV.storm(S, { bolt: 0.1 }); bolt(S, { pal: 'blanc', y: 3.2, z: -3, h: 6, w: 2.4, t0: 0.08, dur: 0.4 }); hit(0.1, '220,230,255', 0.9, 0.04); return V([0, 0.5, 4], [0, 0.6, 3.6], [0, 2.6, -3], 50); } },
  { c: 'lui tombe', build(S) { ENV.storm(S, { bolt: 0.05 }); hideTree(S); bolt(S, { y: 3.0, h: 4.4, w: 1.9, x: -0.32, z: 0.3, dur: 0.75 }); twist(Z(S, 'zenitsuB', { y: 1.42, x: -0.35, expr: 'shock', pose: 'up', h: 1.25, blink: false }), 0.06, 50); hit(0.03, YEL, 1, 0.1); hit(0.32, YEL, 0.8, 0.08); return V([-0.1, 1.5, 4.2], [-0.2, 1.7, 3.4], [-0.25, 1.95, 0], 44); } },
  { c: 'Depuis, ses', build(S) { ENV.mountain(S, { mood: 'day', cab: false }); wipe(Z(S, 'zenitsuB', { expr: 'shock', blink: false, bob: false, res: 4 }), Z(S, 'zenitsuT', { expr: 'shock', blink: false, bob: false, z: 0.002, res: 4 }), 0.4, 0.45, 1.8, 0.7); sparks(S, 5, { y: 1.4 }); hit(0.5, YEL, 0.9, 0.03); return faceIn(ZH, 1.7); } },
  // ===== UNE SEULE TECHNIQUE
  { c: 'Sur les six', build(S) { ENV.dojo(S); nums(S, SIX, { step: 0.13 }); Z(S, 'zenitsuT', { h: 1.2, expr: 'shock', z: 0.2 }); return V([0, 1.4, 4.4], [0, 1.45, 3.9], [0, 1.4, 0], 42); } },
  { c: "il n'en réussit", build(S) { ENV.dojo(S); nums(S, SIX, { step: 0, each: i => i ? { color: '#6A6A72', glow: '#000000', stroke: '#1A1A20' } : {} }); SIX.slice(1).forEach(([, x, y], i) => cross(S, x, y, 0.1 + i * 0.12)); Z(S, 'zenitsuT', { h: 1.2, expr: 'cry', pose: 'up', z: 0.2 }); shakeAt(0.1, 0.7, 0.02); return V([0, 1.4, 4.2], [0, 1.45, 3.8], [0, 1.4, 0], 42); } },
  { c: 'La première.', build(S) { return kanjiShot(S, '壱', { ...ytext, bottom: '#5A3A04', light: '#FFE8A0', flash: YEL, linesColor: YEL, w: 3.0 }); } },
  { c: "Kaigaku, l'autre", build(S) { ENV.dojo(S); bigText(S, 'KAIGAKU', { ...ctext, y: 2.25, z: -0.4, w: 1.65, fs: 190 }); C(S, 'kaigakuT', { expr: 'cold', h: 1.75 }); hit(0.03, CY, 0.6, 0.03); return near(1.75, 1.3); } },
  { c: 'réussit toutes', build(S) { ENV.void(S, KB); C(S, 'kaigakuT', { pose: 'raise', expr: 'determined', h: 1.7 }); for (let i = 0; i < 5; i++) bolt(S, { x: [-0.7, 0.7, -0.35, 0.4, 0][i], z: -0.5, rz: [0.5, -0.5, 0.2, -0.2, 0][i], t0: i * 0.17, dur: 0.24 }); slash(0.3); hit(0.05, YEL, 0.7, 0.05); lines(0.6, YEL); return near(1.7, 1.2); } },
  { c: 'Et il le', build(S) { ENV.dojo(S); C(S, 'kaigakuT', { z: -0.3, x: 0.3, expr: 'smirk', h: 2.0 }); kneel(Z(S, 'zenitsuT', { x: -0.42, z: 0.5, expr: 'cry', pose: 'hold', h: 1.35 }), 0.4); tintC('150,160,210', 0.4); return V([0, 0.75, 4.1], [0, 0.85, 3.5], [0, 1.05, 0], 44); } },
  { c: 'Mais Jigoro', build(S) { ENV.mountain(S, { mood: 'sunset', cab: false }); JG(S, { x: -0.36, expr: 'smile' }); Z(S, 'zenitsuT', { x: 0.42, expr: 'cry', h: 1.45, pose: 'hold' }); soft(); return near(1.4, 1.0); } },
  { c: 'Tu ne sais', build(S) { ENV.mountain(S, { mood: 'sunset', cab: false }); C(S, 'jigoro', { h: 1.4, expr: 'determined', res: 4 }); return faceIn(1.4, 1.35); } },
  { c: 'Alors fais-la', build(S) { ENV.void(S, FIRE); Z(S, 'zenitsuT', { pose: 'blade', expr: 'determined' }); bolt(S, { t0: 0.1, x: 0.45, z: -0.3, dur: 0.3 }); sparks(S, 5, { t0: 0.3 }); hit(0.1, YEL, 0.9, 0.05); lines(0.5, YEL); return V([0, 0.8, 3.9], [0, 1.0, 3.2], [0, 1.15, 0], 42); } },
  // ===== IL S'ENDORT
  { c: 'Depuis, quand', build(S) { ENV.demonWoods(S, { eyes: 10 }); dem(S, { z: -1.6, h: 2.9 }); twist(Z(S, 'zenitsu', { expr: 'cry', pose: 'up', h: 1.5, z: 0.4 }), 0.03, 36); shakeAt(0, 1.2, 0.015); return near(1.5, 1.25); } },
  { c: "Zenitsu s'endort", build(S) { ENV.demonWoods(S, { eyes: 0 }); two(S, Z(S, 'zenitsu', { expr: 'shock', res: 4, blink: false }), Z(S, 'zenitsu', { expr: 'closed', res: 4, blink: false, z: 0.002 }), 0.35); fadeEnd(0.75, 0.25, 0.8); return faceIn(ZH, 1.5); } },
  { c: 'Et là', build(S) { ENV.void(S, DK); Z(S, 'zenitsuG', { expr: 'closed', pose: 'sword' }); sparks(S, 8, { t0: 0.25 }); glowSprite(S, '#FFC020', 3.4, 0, 1.0, -0.5, 0.5); return V([0, 1.0, 3.6], [0, 1.15, 2.6], [0, 1.15, 0], 42); } },
  { c: 'un éclair. Le', build(S) { ENV.demonWoods(S, { eyes: 0 }); bolt(S, { rz: Math.PI / 2 + 0.15, y: 1.3, h: 5, w: 1.6, t0: 0, dur: 0.6 }); strike(S, Z(S, 'zenitsuG', { expr: 'closed', pose: 'blade', z: 0.3 }), 0, -2.4, 0.1, 0.1); hit(0.08, YEL, 1, 0.1); lines(1, YEL); return near(ZH, 1.2); } },
  { c: 'Le démon', build(S) { ENV.void(S, YL); const d = dem(S, { x: 0.35, z: -0.9, h: 2.4, tint: '#5A1A1A', expr: 'shock', blink: false }); Z(S, 'zenitsuG', { x: -0.36, z: 0.3, expr: 'closed', pose: 'blade', h: 1.4 }); slash(0.05); hit(0.2, YEL, 1, 0.06); fadeOut(d, 0.6, 0.6); const a = ash(S, 0.3, -0.8); showAt(a, 0.55); return near(1.6, 1.2); } },
  // ===== LA BOÎTE
  { c: 'Mais son vrai', build(S) { ENV.wisteria(S, { dawn: true }); Z(S, 'zenitsu', { expr: 'determined', h: 1.7, z: 0.2 }); return near(1.7, 1.15); } },
  { c: "il l'a les", build(S) { return eyeShot(S, { iris: '#E8B020', open: 0.12, top: '#1A0E00', bottom: '#6A4408', d0: 1.6, d1: 1.2 }); } },
  { c: 'Un jour, Inosuke', build(S) { ENV.estate(S, { n: 0 }); C(S, 'inosuke', { h: 1.85, pose: 'fists' }); hit(0.05, '255,255,255', 0.6, 0.05); lines(0.6); return V([0, 0.8, 3.8], [0, 1.1, 2.8], [0, 1.25, 0], 42); } },
  { c: "le frappe jusqu'au", build(S) { ENV.void(S, RD); const i = C(S, 'inosuke', { x: 0.5, z: -0.2, h: 1.8, pose: 'punchL' }), z = Z(S, 'zenitsuH', { x: -0.42, z: 0.2, expr: 'pained', pose: 'hug', h: 1.55 }); onUpdate(lt => { const k = Math.max(0, Math.sin(lt * 17)); i.position.x = 0.62 - 0.25 * k; z.rotation.z = 0.12 * k; }); hit(0.08, REDC, 0.9, 0.07); hit(0.45, REDC, 0.9, 0.07); hit(0.82, REDC, 0.9, 0.07); lines(0.8, REDC); return near(1.6, 1.05); } },
  { c: 'Zenitsu ne bouge', build(S) { ENV.estate(S, { n: 0 }); nezBox(S, { z: -0.55, s: 1.05 }); Z(S, 'zenitsuH', { z: 0.25, pose: 'wide', expr: 'determined', h: 1.55 }); shakeAt(0.4, 0.4, 0.03); return near(1.5, 0.95); } },
  { c: 'Il protège', build(S) { ENV.estate(S, { n: 0 }); nezBox(S, { s: 1.1, z: 0 }); return V([1.3, 1.2, 4.3], [0.6, 1.0, 3.5], [0, 0.62, 0], 42); } },
  { c: 'parce que Tanjiro', build(S) { ENV.wisteria(S, { dawn: true }); nezBox(S, { x: 0.52, z: -0.4, s: 0.95 }); C(S, 'tanjiro', { x: -0.25, expr: 'smile', h: 1.7 }); soft(); return near(1.6, 1.0); } },
  { c: "plus qu'à sa vie", build(S) { ENV.estate(S, { n: 0 }); C(S, 'zenitsuH', { h: ZH, expr: 'cry', res: 4 }); tintC('255,225,190', 0.4); return faceIn(ZH, 1.45); } },
  { c: 'Dedans, il', build(S) { ENV.estate(S, { n: 0 }); nezBox(S, { s: 1.35, open: 0.25 }); const n = C(S, 'nezuko', { h: 1.3, z: 0.05, y: 0.12, expr: 'neutral' }); showAt(n, 0.25); glowSprite(S, '#FF9AC0', 1.9, 0, 0.9, -0.3, 0.55); hit(0.6, PK, 0.6, 0.02); return V([0, 1.1, 4.5], [0, 1.0, 3.6], [0, 0.88, 0], 42); } },
  // ===== LA LETTRE
  { c: 'Puis une lettre', build(S) { ENV.estate(S, { n: 0 }); sparrow(S, { x: -0.3, y: 0.75, z: 0.5, s: 0.9 }); letter(S, { x: 0.3, y: 1.4, z: 0.2, w: 0.7, rz: -0.1 }); fadeIn(0.2); return near(1.6, 1.05); } },
  { c: 'Kaigaku est', build(S) { ENV.void(S, RD); wipe(KG(S, 'kaigaku', { expr: 'cold', blink: false, bob: false, res: 4 }), KG(S, 'kaigakuD', { expr: 'cold', blink: false, bob: false, z: 0.002, res: 4 }), 0.3, 0.6, 2.0, 0.6); hit(0.75, REDC, 0.9, 0.05); return V([0, 1.4, 3.2], [0, 1.45, 2.3], [0, 1.4, 0], 42); } },
  { c: 'Et Jigoro, déshonoré', build(S) { ENV.void(S, GRY); kneel(JG(S, { expr: 'closed', pose: 'hold', h: 1.6 }), 0.45); particles(S, { n: 200, box: [6, 5, 5], center: [0, 0, -1], color: '#FFFFFF', size: 0.05, vel: [0, -0.4, 0], additive: false }); return V([0, 1.2, 4.2], [0, 1.0, 3.5], [0, 0.75, 0], 42); } },
  { c: "s'est donné", build(S) { ENV.grave(S); Z(S, 'zenitsu', { z: 0.7, x: 0.1, back: true, h: 1.35 }); const m = box(S, 0.05, 1.3, 0.05, new THREE.MeshBasicMaterial({ color: '#8A5A34' }), -0.55, 0.65, -0.9); m.rotation.z = -0.15; return V([-0.2, 1.4, 4.6], [0, 1.2, 4.0], [0, 0.95, 0], 42); } },
  { c: 'Ce jour-là', build(S) { ENV.home(S, { mood: 'night' }); Z(S, 'zenitsu', { expr: 'cry', pose: 'hold', h: 1.6 }); letter(S, { y: 0.78, z: 0.15, w: 0.4 }); return near(1.6, 1.05); } },
  { c: 'arrête de', build(S) { ENV.void(S, DK); two(S, Z(S, 'zenitsu', { expr: 'cry', res: 4, blink: false }), Z(S, 'zenitsu', { expr: 'cold', res: 4, blink: false, z: 0.002 }), 0.4); hit(0.4, '255,255,255', 0.7, 0.02); return faceIn(ZH, 1.4); } },
  // ===== FORTERESSE INFINIE
  { c: 'Dans la Forteresse', build(S) { INF(S); Z(S, 'zenitsuG', { back: true, h: 1.55, z: 0.8 }); flashAt(0, 0.3, '255,180,110', 0.7); return V([0, 1.6, 5.4], [0, 1.3, 4.6], [0, 1.7, -3], 50); } },
  { c: 'il retrouve', build(S) { INF(S); KG(S, 'kaigakuD', { x: 0.25, z: -1.0, expr: 'smirk', h: 1.9 }); Z(S, 'zenitsuG', { x: -0.45, z: 1.0, back: true, h: 1.45 }); return V([-0.1, 1.35, 4.8], [0, 1.3, 4.1], [0.05, 1.15, 0], 42); } },
  { c: 'qui a pris', build(S) { ENV.void(S, { ...RD, embers: true }); C(S, 'gyutaro', { x: -0.42, z: -0.8, h: 2.1, opacity: 0.55, shadow: false, expr: 'evil', blink: false }); KG(S, 'kaigakuD', { x: 0.36, z: 0.2, expr: 'smirk', h: 1.7 }); hit(0.05, REDC, 0.7, 0.03); return near(1.8, 1.15); } },
  { c: 'Sixième Lune', build(S) { return kanjiShot(S, '陸', { color: '#8AF0F0', glow: '#1AA8C8', stroke: '#02141A', bottom: '#0A2A3A', light: '#A0E8FF', flash: CY, linesColor: CY, w: 3.0 }); } },
  { c: 'Et cette fois', build(S) { INF(S); Z(S, 'zenitsuG', { expr: 'determined', pose: 'sword', h: 1.75 }); return near(1.75, 1.2); } },
  { c: 'Zenitsu ne dort', build(S) { return eyeShot(S, { iris: '#F0B418', open: 0.05, glow: false, top: '#1A0E00', bottom: '#8A5A08', d0: 1.5, d1: 1.05 }); } },
  { c: 'Kaigaku le frappe', build(S) { INF(S); KG(S, 'kaigakuD', { x: 0.45, z: -0.4, pose: 'blade', flip: true, expr: 'evil', h: 1.8 }); Z(S, 'zenitsuH', { x: -0.45, z: 0.3, expr: 'pained', h: 1.55 }); bolt(S, { pal: 'noir', rz: Math.PI / 2, y: 1.1, h: 3, t0: 0.12, dur: 0.5 }); hit(0.14, CY, 1, 0.08); lines(0.8, CY); return near(1.7, 1.05); } },
  { c: 'encore et', build(S) { ENV.void(S, KB); Z(S, 'zenitsuH', { expr: 'shock', pose: 'up', blink: false }); [0, 0.22, 0.44, 0.7].forEach((t, i) => { bolt(S, { pal: 'noir', x: [-0.4, 0.45, 0, -0.2][i], rz: [0.4, -0.5, 0.1, -0.9][i], y: 1.3, h: 3.2, t0: t, dur: 0.2 }); hit(t + 0.02, CY, 0.8, 0.07); }); return near(ZH, 1.15); } },
  { c: 'Sa peau', build(S) { ENV.void(S, DK); two(S, Z(S, 'zenitsuH', { expr: 'pained', res: 4, blink: false }), Z(S, 'zenitsuC', { expr: 'pained', res: 4, blink: false, z: 0.002 }), 0.3); hit(0.3, CY, 0.9, 0.05); return faceIn(ZH, 1.35); } },
  // ===== SEPTIÈME FORME
  { c: 'Alors Zenitsu', build(S) { INF(S); lift(Z(S, 'zenitsuC', { expr: 'determined', pose: 'sword' }), -0.55, 0, 0.1, 0.5); sparks(S, 8, { t0: 0.3 }); return V([0, 0.7, 3.9], [0, 0.95, 3.2], [0, 1.1, 0], 44); } },
  { c: 'que personne', build(S) { INF(S); KG(S, 'kaigakuD', { expr: 'shock', res: 4, blink: false }); glowSprite(S, '#FFC020', 4, 0, 1.2, -0.8, 0.6); hit(0.3, YEL, 0.7, 0.03); return faceIn(1.95, 1.5); } },
  { c: 'La septième.', build(S) { return kanjiShot(S, '漆', { ...ytext, bottom: '#6A4404', light: '#FFE8A0', flash: YEL, linesColor: YEL, w: 3.0 }); } },
  { c: "Il l'a inventée", build(S) { ENV.mountain(S, { mood: 'night', night: true, cab: false }); Z(S, 'zenitsu', { pose: 'blade', expr: 'determined', h: 1.6 }); sparks(S, 4, { t0: 0.3 }); flies(S, 3, { size: 0.12, w: 3, z: -1 }); return near(1.6, 1.05); } },
  { c: 'Un éclair. La tête', build(S) { ENV.void(S, YL); dragon(S, { t0: 0.02, dur: 0.5, z: 0.35 }); Z(S, 'zenitsuC', { pose: 'raise', expr: 'fierce', h: 1.4, z: -0.1 }); hit(0.04, YEL, 1, 0.08); lines(1, YEL); return V([0, 1.2, 4.4], [0, 1.6, 3.8], [0, 1.5, 0], 44); } },
  { c: 'La tête de', build(S) { ENV.void(S, { top: '#FFFFFF', bottom: '#FFD84A', floor: '#FFE88A', light: '#FFFFFF' }); const k = KG(S, 'kaigakuD', { x: 0.3, z: -0.4, tint: '#0A0810', expr: 'shock', blink: false, h: 1.85 }); C(S, 'zenitsuC', { x: -0.45, z: 0.6, tint: '#0A0810', pose: 'blade', blink: false, h: 1.45 }); slash(0.12); hit(0.25, '255,255,255', 1, 0.09); fadeOut(k, 0.6, 0.6); showAt(ash(S, 0.3, -0.35), 0.55); return near(1.7, 1.1); } },
  // ===== LE MAÎTRE
  { c: 'Zenitsu tombe', build(S) { INF(S); const z = Z(S, 'zenitsuC', { expr: 'closed', pose: 'up', h: 1.6 }); onUpdate(lt => { z.rotation.z = 0.5 + lt * 0.5; z.position.y = 1.7 - lt * 1.0; z.position.x = 0.45; }); lines(0.4); fadeEnd(0.75, 0.3); return V([0, 2.0, 4.4], [0, 1.6, 4.2], [0, 1.5, 0], 46); } },
  { c: 'Il voit', build(S) { ENV.lilies(S); Z(S, 'zenitsu', { x: -0.42, z: 0.5, back: true, h: 1.45 }); JG(S, { x: 0.75, z: -6.2, expr: 'neutral', h: 1.7 }); flashAt(0, 0.6, '255,235,240', 0.9); soft(); return V([-0.3, 1.5, 4.8], [-0.1, 1.45, 4.3], [0.05, 1.05, 0], 42); } },
  { c: 'derrière une', build(S) { ENV.lilies(S); JG(S, { z: -6.2, expr: 'neutral', h: 1.7 }); soft(); return V([0, 1.3, 0.4], [0, 1.25, -0.6], [0, 0.95, -6.2], 42); } },
  { c: 'Il lui demande', build(S) { ENV.lilies(S); kneel(Z(S, 'zenitsu', { expr: 'cry', pose: 'pray', h: 1.65, z: 0.1 }), 0.4); soft(); return V([0, 1.0, 3.8], [0, 0.95, 3.0], [0, 0.85, 0], 42); } },
  { c: 'Et Jigoro répond', build(S) { ENV.lilies(S); C(S, 'jigoro', { h: 1.5, expr: 'cry', res: 4 }); soft(); return faceIn(1.5, 1.6); } },
  { c: 'Zenitsu… tu es', build(S) { ENV.lilies(S); Z(S, 'zenitsu', { expr: 'cry', res: 4, blink: false }); soft(); return faceIn(ZH, 1.4); } },
  { c: 'ma fierté', build(S) { ENV.void(S, { ...GOLD, petals: true }); JG(S, { x: -0.34, z: 0.05, expr: 'smileClosed', h: 1.45 }); Z(S, 'zenitsu', { x: 0.36, expr: 'smileClosed', h: 1.5 }); glowSprite(S, '#FFD890', 5, 0, 1.2, -0.7, 0.7); flashAt(0, 0.4, '255,235,180', 0.8); return near(1.5, 1.0); } },
  { c: 'La suite', build(S) { INF(S); C(S, 'tanjiro', { x: -0.5, z: 0.2, pose: 'blade', expr: 'determined', h: 1.65 }); C(S, 'giyu', { x: 0.5, z: 0, pose: 'blade', expr: 'cold', h: 1.8 }); hit(0.04, '255,180,110', 0.6, 0.03); return V([0, 0.8, 4.4], [0, 0.95, 3.8], [0, 1.15, 0], 44); } },
  { c: 'Et toi', build(S) { ENV.void(S, { top: '#FFE88A', bottom: '#F0A010', floor: '#B87008', light: '#FFF4C8' }); bigText(S, '?', { color: '#FFFFFF', glow: '#8A4A00', stroke: '#1A0E00', y: 2.1, z: 0.3, w: 1.6, fs: 420 }); [['inosuke', -0.62], ['rengoku', 0], ['nezuko', 0.62]].forEach(([n, x], i) => C(S, n, { x, z: i === 1 ? -0.3 : 0.1, h: 1.6, tint: '#0C0806', blink: false })); hit(0.04, YEL, 0.6, 0.02); return near(1.6, 1.25); } },
];
// accroche chaque plan à ses mots
const W = await (await fetch('/words.json')).json(), norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
let TXT = ''; const POS = []; for (const w of W) { const n = norm(w.w); for (let i = 0; i < n.length; i++) POS.push(w.s); TXT += n; }
let at = 0;
export const SHOTS = PLAN.map((s, i) => { const k = TXT.indexOf(norm(s.c), at); if (k < 0) throw new Error('Mots introuvables : ' + s.c); at = k + 1; return { ...s, t: i ? Math.max(0, POS[k] - 0.04) : 0 }; });
export const END = Math.ceil((W[W.length - 1].e + 0.9) * 10) / 10;
