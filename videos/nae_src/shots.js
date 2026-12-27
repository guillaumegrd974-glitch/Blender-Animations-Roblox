// Naé et la cloche (histoire inventée) : montage rapide, un plan par bout de phrase.
// Chaque plan est accroché à des mots du texte (words.json) : changer de voix recale tout.
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, rng } from './engine.js';
import { ENV, fog, creux, creuxFace, bell, sound, lamp } from './envs_nae.js';

const V = (from, to, look, fov = 42, extra = {}) => ({ from, to, look, fov, ...extra });
const near = (h, y = h * 0.55, x = 0) => V([x, y + 0.1, 4.0], [x, y + 0.05, 3.4], [x, y, 0]);
const faceIn = (h, d = 1.5, x = 0) => V([x, h * 0.735, d * 1.4], [x, h * 0.735, d], [x, h * 0.735, 0], 38);
const C = (S, n, o = {}) => charMesh(S, n, o);
const N = (S, o = {}) => C(S, 'nae', { h: 1.6, ...o }), I = (S, o = {}) => C(S, 'ilo', { h: 1.2, ...o }), MM = (S, o = {}) => C(S, 'mereN', { h: 1.75, ...o });
const W2 = '255,255,255', REDC = '255,60,60', GO = '255,205,90', TE = '140,230,225';
const DK = { top: '#000304', bottom: '#123038', light: '#BFE8E4' }, RD = { top: '#080000', bottom: '#5A080A', light: '#FF9A88' }, GOLD = { top: '#1A0E04', bottom: '#A8681E', light: '#FFE6B0' }, TEAL = { top: '#021014', bottom: '#1E6A70', light: '#D8F6F0' }, HOT = { top: '#8A0A10', bottom: '#FF5A3A', floor: '#C83020', light: '#FFD0C0' };
const lines = (k = 1, color = W2, t0 = 0, t1 = 99) => onUpdate(lt => { overlay.lines = lt >= t0 && lt < t1 ? k : 0; overlay.linesColor = color; });
const flashAt = (t0, dur, color, peak) => onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } });
const shakeAt = (t0, dur, amp) => onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) overlay.shake = amp * (1 - k); else if (k > 1 && k < 1.3) overlay.shake = 0; });
const impactAt = (t0, d = 0.06) => onUpdate(lt => { if (lt >= t0 && lt < t0 + d) overlay.impact = 1; else if (lt >= t0 + d && lt < t0 + d + 0.05) overlay.impact = 0; });
const hit = (t, c = W2, k = 0.8, amp = 0.04, neg = true) => { if (neg) impactAt(t); flashAt(t, 0.3, c, k); shakeAt(t, 0.4, amp); };
const tint = (c, k) => onUpdate(() => { overlay.tint = k; overlay.tintColor = c; });
const showAt = (m, t0, t1 = 1e9) => { onUpdate(lt => { m.visible = lt >= t0 && lt < t1; }); return m; };
const fadeEnd = (t0, dur = 0.5, to = 1) => onUpdate(lt => { overlay.fade = clamp((lt - t0) / dur, 0, 1) * to; });
const fadeIn = (d = 0.3) => onUpdate(lt => { overlay.fade = 1 - clamp(lt / d, 0, 1); });
const move = (m, a, t0 = 0, d = 1, e = true) => { const p = m.position.clone(); onUpdate(lt => { let k = clamp((lt - t0) / d, 0, 1); if (e) k = ease(k); m.position.set(p.x + (a[0] || 0) * k, p.y + (a[1] || 0) * k, p.z + (a[2] || 0) * k); }); return m; };
const run = (m, vz, vx = 0, sp = 15) => { const p = m.position.clone(); onUpdate(lt => { m.position.set(p.x + vx * lt, p.y + Math.abs(Math.sin(lt * sp)) * 0.09, p.z + vz * lt); m.rotation.z = Math.sin(lt * sp) * 0.05; }); return m; };
const shiver = (m, a = 0.012) => { const x = m.position.x; onUpdate(lt => { m.position.x = x + Math.sin(lt * 70) * a; }); return m; };
const kneel = (m, d = 0.4) => { m.position.y = -d; return m; };
function txt(S, t, o = {}) {
  const m = texPlane(S, 'txt' + t + (o.color || '') + (o.fs || 200), o.w || 1.8, (o.w || 1.8) * 0.5, (g, w, h) => { g.font = `900 ${o.fs || 200}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = o.stroke || '#2A0000'; g.strokeText(t, w / 2, h / 2 + 10); g.fillStyle = o.color || '#FF3A2A'; g.fillText(t, w / 2, h / 2 + 10); }, { x: o.x || 0, y: o.y ?? 2.2, z: o.z ?? -0.3, pw: 1024, ph: 512, fog: false }); m.material.depthWrite = false; return m;
}
const tealT = { color: '#D4FFF8', glow: '#1AA8A0', stroke: '#02181A' }, goldT = { color: '#FFE28A', glow: '#E88A1A', stroke: '#3A1E00' };
// gros plan d'œil
function eye(S, o = {}) {
  ENV.void(S, { top: '#000000', bottom: '#0A2A30' });
  const t = canvasTex('eyeN' + (o.wide || 0), 1024, 512, (g, w, h) => { const sk = '#EFCBA4'; g.fillStyle = sk; g.fillRect(0, 0, w, h); const P = () => { g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.bezierCurveTo(760, 470, 260, 470, 60, 270); g.closePath(); }; P(); g.fillStyle = '#FFF'; g.fill(); g.save(); P(); g.clip(); const gr = g.createRadialGradient(512, 260, 20, 512, 260, 175); gr.addColorStop(0, '#FFE28A'); gr.addColorStop(0.5, '#F0982A'); gr.addColorStop(1, '#8A3E08'); g.beginPath(); g.arc(512, 260, 172, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = '#3A1E04'; g.stroke(); g.beginPath(); g.arc(512, 260, o.wide ? 40 : 66, 0, 7); g.fillStyle = '#140A06'; g.fill(); g.beginPath(); g.arc(452, 196, 34, 0, 7); g.fillStyle = '#FFF'; g.fill(); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 60, w, 60); g.restore(); P(); g.lineWidth = 14; g.strokeStyle = '#141016'; g.stroke(); g.lineWidth = 28; g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, 1.5, 0); S.add(m); const bg = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#EFCBA4', toneMapped: false })); bg.position.set(0, 1.5, -0.01); S.add(bg);
  if (o.tear) { const tr = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), new THREE.MeshBasicMaterial({ color: '#9ADCF2', toneMapped: false })); tr.scale.y = 1.5; tr.position.set(0.02, 1.3, 0.004); S.add(tr); onUpdate(lt => { tr.position.y = 1.31 - lt * 0.22; }); }
  setBloom(0.12, 0.4, 0.98); return V([0, 1.5, o.d0 || 1.15], [0, 1.5, o.d1 || 0.85], [0, 1.5, 0], 40, { hand: 0.5 });
}
const RINGC = [[-0.75, -1.0], [0.75, -1.0], [-0.2, -2.0], [0.45, -2.4], [-1.25, -2.2], [1.3, -2.4], [-0.75, -3.4], [0.9, -3.8], [0.1, -4.4]];
const horde = (S, o = {}) => RINGC.slice(0, o.n || 9).map(([x, z], i) => { const m = creux(S, { x: x * (o.k || 1), z: z + (o.dz || 0), h: 2.5 + (i % 3) * 0.25, kind: o.kind || 'idle', flip: i % 2 > 0, tint: o.tint, sway: 0.05, open: o.open }); if (o.pop) showAt(m, i * o.pop); return m; });
const vils = (S, L, o = {}) => L.map(([n, x, z, e], i) => C(S, n, { h: 1.65, x, z, expr: e || 'neutral', seed: i + 1, ...o }));

const PLAN = [
  // ===== ACCROCHE : le choix
  { c: 'Si Naé', build(S) { ENV.clocher(S); N(S, { z: 0.5, pose: 'pull', expr: 'pained' }); return near(1.75, 1.35); } },
  { c: 'sonne cette', build(S) { ENV.void(S, GOLD); bell(S, { y: 2.45, s: 1.7, swing: 0.5, sp: 9 }); sound(S, 0, 1.6, -0.4, { R: 3.2, every: 0.2 }); hit(0.04, GO, 0.9, 0.05); lines(0.6, GO); return V([0, 1.8, 4.6], [0, 1.8, 3.9], [0, 1.75, 0]); } },
  { c: 'elle sauve', build(S) { ENV.dehors(S); I(S, { h: 1.35, expr: 'smile', pose: 'reach' }); lamp(S, { x: 0.34, y: 0.6, z: 0.15, swing: 0.1 }); return near(1.35, 0.95); } },
  { c: 'Mais tout', build(S) { ENV.bourg(S, { mood: 'rouge' }); [[-0.8, -2.2, 3.6], [0.85, -2.6, 3.9], [0, -4.5, 5]].forEach(([x, z, h]) => creux(S, { x, z, h, kind: 'reach', tint: '#2A0C0C' })); vils(S, [['vilB', -0.45, 0.4], ['vilA', 0.4, 0.5]], { back: true, h: 1.25 }); shakeAt(0, 1, 0.02); return V([0, 0.9, 5.4], [0, 1.1, 4.7], [0, 1.45, 0], 44); } },
  { c: 'meurt', build(S) { ENV.void(S, HOT); vils(S, [['vilA', -0.7, 0], ['vilB', -0.2, -0.4], ['vilC', 0.3, -0.1], ['vilD', 0.78, -0.5]], { tint: '#140406', blink: false }); hit(0.03, REDC, 1, 0.09); lines(0.8, REDC); return near(1.7, 1.05); } },
  // ===== LA RÈGLE
  { c: 'Ici, personne', build(S) { ENV.bourg(S); vils(S, [['vilA', -0.55, 0.1, 'sad'], ['vilD', 0.55, 0], ['vilC', 0, -1.1]]); fadeIn(0.15); return near(1.7, 1.1); } },
  { c: 'Jamais', build(S) { ENV.void(S, TEAL); C(S, 'vilB', { h: 1.7, expr: 'sad', res: 4 }); hit(0.03, W2, 0.4, 0.02, false); return faceIn(1.7, 1.5); } },
  { c: 'Parce que', build(S) { ENV.porte(S, { mood: 'jour' }); C(S, 'vilA', { h: 1.4, back: true, z: 0.2, x: -0.3 }); return V([0, 1.2, 4.6], [0, 1.4, 3.6], [0, 2.0, -3], 46); } },
  { c: 'dans le brouillard', build(S) { ENV.dehors(S, { near: 3, far: 12 }); creux(S, { x: 0.35, z: -4.2, h: 3, tint: '#0E1C20' }); creux(S, { x: -0.9, z: -6, h: 3, tint: '#10222A' }); return V([0, 1.2, 4.2], [0, 1.25, 2.8], [0, 1.4, -4], 42); } },
  { c: 'il y a les Creux', build(S) { ENV.void(S, DK); creux(S, { h: 2.5, z: -0.5 }); txt(S, 'LES CREUX', { y: 2.75, z: -0.2, w: 1.95, fs: 158 }); hit(0.35, REDC, 0.8, 0.06); return V([0, 1.5, 5.0], [0, 1.6, 4.4], [0, 1.55, 0]); } },
  { c: 'Des monstres', build(S) { ENV.void(S, DK); creuxFace(S, { s: 1.7, y: 1.45 }); return V([0, 1.5, 3.6], [0, 1.55, 2.0], [0, 1.52, 0], 40); } },
  { c: 'Au moindre', build(S) { ENV.hutte(S); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 10, 0, 7, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#C86A3A', side: THREE.DoubleSide, flatShading: true })); S.add(b); onUpdate(lt => { const k = clamp(lt / 0.32, 0, 1); b.position.set(0, 1.9 - 1.68 * k * k, 0.6); b.rotation.set(lt * 2, 0, 0.5); b.visible = lt < 0.33; });
    const r = rng(4); for (let i = 0; i < 12; i++) { const q = box(S, 0.1, 0.03, 0.08, M.lam('#C86A3A'), 0, 0, 0.6, 0, false), a = i * 0.52, v = 0.7 + r(); onUpdate(lt => { const t = lt - 0.32; q.visible = t > 0; q.position.set(Math.cos(a) * v * Math.min(t, 0.5), Math.max(0.03, 0.05 + 1.9 * t - 6 * t * t), 0.6 + Math.sin(a) * v * Math.min(t, 0.5)); q.rotation.set(t * 7, a, 0); }); }
    sound(S, 0, 0.25, 0.6, { t0: 0.32, once: true, R: 2.4, every: 0.2 }); hit(0.32, W2, 0.6, 0.05, false); return V([0, 1.1, 3.6], [0, 0.95, 3.0], [0, 0.55, 0.6]); } },
  { c: 'ils arrivent', build(S) { ENV.dehors(S); [[-0.7, -3], [0.7, -3.6], [0, -5]].forEach(([x, z], i) => run(creux(S, { x, z, h: 2.6, kind: 'reach', sway: 0 }), 3.6, 0, 11 + i)); lines(0.9, REDC); shakeAt(0, 1, 0.04); return V([0, 1.0, 4.6], [0, 1.1, 4.4], [0, 1.45, 0], 46); } },
  { c: 'Et ils dévorent', build(S) { ENV.void(S, RD); creuxFace(S, { s: 1.8, y: 1.45, openAt: 0.22, grow: 0.9 }); hit(0.22, REDC, 0.8, 0.07); lines(0.9, REDC, 0.22); fadeEnd(0.85, 0.25); return V([0, 1.5, 3.4], [0, 1.4, 1.9], [0, 1.4, 0], 40); } },
  { c: 'Alors on', build(S) { ENV.bourg(S); run(C(S, 'vilB', { x: -0.28, z: -0.3, h: 1.65 }), 0.35, 0, 4); run(N(S, { x: 0.32, z: 0.1 }), 0.35, 0, 4.5); return V([0, 0.45, 2.9], [0, 0.42, 2.6], [0, 0.34, 0], 36); } },
  { c: 'On pleure', build(S) { ENV.bourg(S); tint('150,180,220', 0.35); C(S, 'vilD', { h: 1.7, expr: 'cry', res: 4 }); return faceIn(1.7, 1.6); } },
  { c: 'Même les bébés', build(S) { ENV.hutte(S); C(S, 'vilB', { h: 1.65, expr: 'sad', pose: 'hold' }); texPlane(S, 'babyN', 0.62, 0.46, (g, w, h) => { g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = '#141016'; g.beginPath(); g.ellipse(w * 0.5, h * 0.55, w * 0.43, h * 0.36, -0.12, 0, 7); g.fillStyle = '#F0E2C8'; g.fill(); g.stroke(); g.beginPath(); g.arc(w * 0.3, h * 0.48, h * 0.23, 0, 7); g.fillStyle = '#F4D2B2'; g.fill(); g.stroke(); g.lineWidth = 7; for (const x of [0.24, 0.35]) { g.beginPath(); g.arc(w * x, h * 0.45, 12, 0.3, 2.8); g.stroke(); } g.fillStyle = '#C8B49A'; g.fillRect(w * 0.2, h * 0.53, w * 0.2, h * 0.09); g.lineWidth = 6; g.strokeRect(w * 0.2, h * 0.53, w * 0.2, h * 0.09); }, { y: 0.7, z: 0.12, pw: 512, ph: 384, alphaTest: 0.3 }); return near(1.6, 1.0); } },
  { c: 'à se taire', build(S) { ENV.void(S, TEAL); vils(S, [['vilA', -0.62, -0.2, 'cold'], ['vilC', 0.62, -0.2, 'cold'], ['vilD', 0, 0.2, 'cold']], { h: 1.75 }); tint('120,150,160', 0.35); return near(1.75, 1.3); } },
  // ===== LA CLOCHE ET SA GARDIENNE
  { c: 'Une seule', build(S) { ENV.void(S, { top: '#000', bottom: '#2A1604', light: '#FFD890' }); const g = glowSprite(S, '#FFB040', 4.5, 0, 1.6, -0.8, 0); bell(S, { y: 2.3, s: 1.5, color: '#4A3010', emissive: '#1A0C02' }); onUpdate(lt => { g.material.opacity = Math.min(0.6, lt * 0.6); }); return V([0, 1.7, 4.4], [0, 1.7, 3.6], [0, 1.7, 0]); } },
  { c: 'attirer', build(S) { ENV.void(S, RD); [[-0.8, -0.8], [0.8, -0.8], [0, -1.6]].forEach(([x, z]) => creux(S, { x, z, h: 2.5, kind: 'idle' })); sound(S, 0, 1.4, 0.4, { R: 3, every: 0.2 }); return V([0, 1.3, 4.9], [0, 1.35, 4.3], [0, 1.4, 0]); } },
  { c: 'la cloche, en', build(S) { ENV.clocher(S, { mood: 'jour', rope: false }); hit(0.03, GO, 0.5, 0.02, false); return V([0, 1.9, 3.0], [0, 2.1, 2.2], [0, 2.4, -0.35], 44); } },
  { c: 'en haut de', build(S) { ENV.bourg(S); return { from: [0, 0.7, -4.6], to: [0, 1.4, -4.2], look: [0, 1.4, -10.5], lookTo: [0, 6.0, -10.5], fov: 50 }; } },
  { c: "Et c'est Naé", build(S) { ENV.void(S, TEAL); N(S, { h: 1.65, expr: 'determined' }); txt(S, 'NAÉ', { ...tealT, y: 2.2, w: 1.7, fs: 330 }); hit(0.03, TE, 0.6, 0.03); return near(1.7, 1.3); } },
  { c: 'qui la garde', build(S) { ENV.clocher(S, { mood: 'jour' }); N(S, { x: 0.25, z: 0.4, expr: 'neutral', h: 1.5 }); return V([0, 1.5, 4.3], [0, 1.5, 3.7], [0, 1.5, 0]); } },
  { c: 'Avant elle', build(S) { ENV.clocher(S, { mood: 'or' }); MM(S, { z: 0.4, x: -0.4, expr: 'smile' }); C(S, 'naeKid', { x: 0.45, z: 0.6, h: 0.95, expr: 'smileClosed' }); fadeIn(0.2); return near(1.75, 1.25); } },
  { c: "c'était sa mère", build(S) { ENV.void(S, GOLD); C(S, 'mereN', { h: 1.8, expr: 'smile', res: 4 }); hit(0.03, GO, 0.5, 0.02, false); return faceIn(1.8, 1.6); } },
  { c: 'Une nuit', build(S) { ENV.clocher(S, { swing: 0.5, rx: 0.3 }); MM(S, { x: 0.1, z: 0.4, expr: 'determined', pose: 'pull' }); sound(S, 0, 2.3, -0.5, { R: 3.6, every: 0.22 }); hit(0.45, GO, 0.8, 0.06); return near(1.9, 1.5); } },
  { c: 'Puis elle a', build(S) { ENV.dehors(S, { near: 3, far: 9, fog: 0.3 }); const m = MM(S, { z: 0.4, back: true }); move(m, [0, 0, -7], 0, 1.7, false); return V([0, 1.2, 4.4], [0, 1.2, 4.0], [0, 1.05, 0]); } },
  { c: 'avec sa cloche', build(S) { ENV.clocher(S, { bell: false }); box(S, 0.035, 0.9, 0.035, M.lam('#C8A878'), 0, 2.55, -0.3, 0, false); particles(S, { n: 60, box: [3, 3, 2], color: '#CFE8E8', size: 0.03, vel: [0.3, 0.02, 0] }); return V([0, 1.8, 4.0], [0, 1.9, 3.2], [0, 2.0, 0]); } },
  { c: 'Depuis', build(S) { ENV.bourg(S); vils(S, [['vilA', -0.62, 0.1, 'angry'], ['vilC', 0.62, 0.1, 'angry'], ['vilD', 0, -0.7, 'cold']], { pose: 'reach' }); return near(1.7, 1.15); } },
  { c: 'la traîtresse', build(S) { ENV.void(S, HOT); txt(S, 'TRAÎTRESSE', { y: 2.35, w: 1.95, fs: 118, color: '#FFFFFF', glow: '#3A0004' }); MM(S, { tint: '#140406', blink: false }); hit(0.05, REDC, 0.9, 0.07); lines(0.6, REDC); return near(1.8, 1.35); } },
  { c: 'Et personne', build(S) { ENV.bourg(S); vils(S, [['vilA', -0.72, 0.5], ['vilB', 0.74, 0.4], ['vilC', -0.68, -0.9], ['vilD', 0.7, -1.1]], { back: true }); run(N(S, { z: -1.2, expr: 'sad', h: 1.55 }), 0.7, 0, 4); tint('150,170,190', 0.3); return near(1.6, 1.0); } },
  { c: 'dans les yeux', build(S) { return eye(S, { tear: true }); } },
  { c: 'Il ne lui', build(S) { ENV.hutte(S); N(S, { x: -0.36, expr: 'smile' }); I(S, { x: 0.42, z: 0.15, expr: 'smile' }); fadeIn(0.12); return near(1.6, 1.0); } },
  { c: 'petit frère', build(S) { ENV.hutte(S); N(S, { x: -0.33, z: 0, expr: 'smileClosed', pose: 'reach' }); I(S, { x: 0.3, z: 0.12, expr: 'smileClosed', h: 1.25 }); glowSprite(S, '#FFC070', 3, 0, 1, -0.6, 0.4); return V([0.1, 1.05, 3.0], [0.1, 1.05, 2.5], [0.05, 1.0, 0], 40); } },
  { c: 'Ilo, huit', build(S) { ENV.void(S, { top: '#2A1204', bottom: '#E08A2A', light: '#FFE8C0' }); I(S, { h: 1.45, expr: 'smile', pose: 'up' }); txt(S, 'ILO', { ...goldT, y: 2.05, w: 1.7, fs: 340 }); hit(0.04, GO, 0.7, 0.03); return near(1.5, 1.15); } },
  // ===== LE SOIR
  { c: 'Un soir', build(S) { ENV.porte(S, { close: 0.45 }); shakeAt(1.0, 0.4, 0.05); return V([0, 1.4, 4.4], [0, 1.6, 3.2], [0, 2.0, -3], 46); } },
  { c: 'Et Ilo', build(S) { ENV.hutte(S); N(S, { x: 0.1, z: 0.8, back: true, h: 1.5 }); texPlane(S, 'litN', 1.5, 0.75, (g, w, h) => { g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#141016'; g.fillStyle = '#7A5638'; g.beginPath(); g.roundRect(16, 60, w - 32, h - 76, 18); g.fill(); g.stroke(); g.fillStyle = '#E8DCC4'; g.beginPath(); g.roundRect(40, 90, w - 80, 120, 40); g.fill(); g.stroke(); g.fillStyle = '#E09A3A'; g.beginPath(); g.roundRect(30, 170, w - 60, h - 200, 22); g.fill(); g.stroke(); }, { x: -0.35, y: 0.42, z: -1.4, alphaTest: 0.3 }); return near(1.5, 0.95); } },
  { c: "n'est pas", build(S) { ENV.void(S, DK); N(S, { h: 1.7, expr: 'shock', res: 4, blink: false }); hit(0.03, W2, 0.7, 0.05); return faceIn(1.7, 1.4); } },
  { c: 'Du haut', build(S) { ENV.clocher(S, { rope: false }); N(S, { z: -0.2, back: true, h: 1.55 }); return V([0, 1.7, 4.2], [0, 1.6, 3.3], [0, 1.25, -1]); } },
  { c: 'Naé le voit', build(S) { return eye(S, { wide: 1, d0: 1.0, d1: 0.62 }); } },
  { c: 'Une petite', build(S) { ENV.dehors(S, { near: 5, far: 26, fog: 0.16 }); I(S, { z: -7, h: 1.2, blink: false }); lamp(S, { x: 0.35, y: 0.6, z: -6.9, s: 0.5, li: 12 }); return V([0, 3.4, 5.2], [0, 2.8, 2.6], [0, 0.6, -7], 40); } },
  { c: 'seule dans', build(S) { ENV.dehors(S); I(S, { h: 1.3, expr: 'sad', pose: 'reach' }); lamp(S, { x: 0.33, y: 0.58, z: 0.15, swing: 0.1 }); return near(1.3, 0.85); } },
  { c: 'Et autour', build(S) { ENV.dehors(S, { near: 3, far: 11 }); horde(S, { tint: '#0C181C', dz: -1.6, pop: 0.09 }); I(S, { z: 0.8, h: 1.05, expr: 'shock', blink: false }); lamp(S, { x: 0.28, y: 0.48, z: 0.95, s: 0.28 }); shakeAt(0.1, 0.8, 0.012); return V([0, 1.1, 5.2], [0, 1.2, 4.7], [0, 1.2, 0]); } },
  { c: 'des dizaines', build(S) { ENV.dehors(S, { fog: 0.16 }); horde(S, { dz: -0.2 }); I(S, { z: 0.9, h: 1.0, expr: 'cry' }); lamp(S, { x: 0.27, y: 0.46, z: 1.05, s: 0.28 }); hit(0.04, TE, 0.6, 0.06); return V([0, 1.5, 6.2], [0, 1.4, 5.4], [0, 1.25, 0], 44); } },
  // ===== L'ADIEU
  { c: 'Il ne crie', build(S) { ENV.dehors(S); shiver(I(S, { h: 1.7, expr: 'tears', res: 4 }), 0.006); return faceIn(1.7, 1.6); } },
  { c: 'Il connaît', build(S) { ENV.dehors(S, { fog: 0.12 }); creux(S, { x: 0.42, y: -0.72, z: -0.25, h: 2.7, sway: 0.05 }); I(S, { x: -0.38, h: 1.5, expr: 'closed', z: 0 }); return V([0, 1.2, 3.6], [0.02, 1.2, 2.9], [0, 1.15, 0]); } },
  { c: 'Il lève', build(S) { ENV.dehors(S); I(S, { h: 1.4, expr: 'smile', pose: 'pull' }); lamp(S, { x: -0.3, y: 0.55, z: 0.12 }); creux(S, { x: -0.8, z: -1.8, tint: '#22343A' }); creux(S, { x: 0.8, z: -2, tint: '#22343A' }); return near(1.4, 0.95); } },
  { c: 'pour lui dire', build(S) { ENV.clocher(S, { rope: false, bell: false }); C(S, 'nae', { h: 1.75, z: 0.3, expr: 'cry', res: 4 }); return V([0, 1.32, 2.7], [0, 1.32, 2.1], [0, 1.28, 0.3], 40); } },
  // ===== LE CHOIX
  { c: 'Naé attrape', build(S) { ENV.clocher(S, { rx: 0.27, rl: 1.5 }); N(S, { z: 0.2, pose: 'pull', expr: 'determined' }); hit(0.35, W2, 0.5, 0.03, false); return near(1.8, 1.4); } },
  { c: 'Elle tremble', build(S) { ENV.void(S, DK); shiver(N(S, { h: 1.7, expr: 'pained', res: 4 }), 0.014); shakeAt(0, 1.2, 0.02); return faceIn(1.7, 1.45); } },
  { c: 'Son frère', build(S) { ENV.void(S, { top: '#2A1204', bottom: '#E08A2A', light: '#FFE8C0' }); I(S, { h: 1.45, expr: 'sad' }); txt(S, '1', { ...goldT, y: 2.1, w: 1.8, fs: 420 }); hit(0.03, GO, 0.6, 0.03); return near(1.5, 1.15); } },
  { c: 'ou cent', build(S) { ENV.void(S, TEAL); vils(S, [['vilA', -0.7, 0], ['vilB', -0.24, 0.2], ['vilC', 0.24, 0], ['vilD', 0.7, 0.2], ['vilD', -0.5, -1], ['vilA', 0, -1], ['vilB', 0.5, -1], ['vilC', -0.85, -2], ['vilD', 0.25, -2], ['vilA', 0.85, -2]], { h: 1.4, expr: 'sad' }); txt(S, '100', { ...tealT, y: 2.25, w: 1.9, fs: 400 }); hit(0.03, TE, 0.6, 0.03); return V([0, 1.4, 4.4], [0, 1.35, 3.9], [0, 1.2, 0]); } },
  { c: 'Et là, elle', build(S) { flashAt(0.35, 0.4, GO, 1); impactAt(0.35); return eye(S, { wide: 1, d0: 1.3, d1: 0.6 }); } },
  { c: "Sa mère n'a", build(S) { ENV.void(S, GOLD); MM(S, { expr: 'determined' }); glowSprite(S, '#FFE0A0', 4, 0, 1.2, -0.8, 0.5); hit(0.03, GO, 0.8, 0.03); return near(1.75, 1.2); } },
  { c: 'Cette nuit', build(S) { ENV.clocher(S, { mood: 'or', rope: false }); MM(S, { z: -0.1, back: true }); fadeIn(0.15); return V([0, 1.6, 4.0], [0, 1.5, 3.2], [0, 1.3, -1]); } },
  { c: 'il y avait', build(S) { ENV.dehors(S, { mood: 'or', near: 3, far: 12 }); C(S, 'naeKid', { z: -1.5, h: 0.95, tint: '#1E0E04', blink: false }); [[-0.9, -3.2], [0.95, -3.4]].forEach(([x, z]) => creux(S, { x, z, tint: '#2A1608' })); return V([0, 0.9, 3.6], [0, 0.85, 2.4], [0, 0.75, -1.5]); } },
  { c: 'Et cet enfant', build(S) { ENV.dehors(S, { mood: 'or' }); C(S, 'naeKid', { h: 1.4, tint: '#1E0E04', blink: false }); return near(1.4, 0.95); } },
  { c: "c'était elle", build(S) { ENV.dehors(S, { mood: 'or' }); C(S, 'naeKid', { h: 1.4, expr: 'cry', blink: false }); txt(S, 'ELLE', { ...goldT, y: 1.95, w: 1.7, fs: 270 }); hit(0.03, GO, 1, 0.07); lines(0.6, GO); return near(1.45, 1.05); } },
  // ===== ELLE PART
  { c: 'Alors Naé', build(S) { ENV.clocher(S, { rx: 0.3 }); N(S, { z: 0.3, expr: 'determined', pose: 'fists' }); return near(1.7, 1.35); } },
  { c: 'Elle décroche', build(S) { ENV.clocher(S, { bell: false }); box(S, 0.035, 0.6, 0.035, M.lam('#C8A878'), 0, 2.7, -0.3, 0, false); N(S, { z: 0.2, expr: 'fierce', pose: 'hold' }); move(bell(S, { y: 2.6, z: 0.45, s: 0.62 }), [0, -1.62, 0], 0.1, 0.35); hit(0.45, GO, 0.5, 0.05, false); return near(1.8, 1.3); } },
  { c: 'Elle ouvre', build(S) { ENV.porte(S, { open: 0.15 }); N(S, { z: -0.6, back: true, h: 1.5 }); shakeAt(0.15, 0.6, 0.03); return V([0, 1.3, 4.0], [0, 1.4, 3.0], [0, 1.6, -3], 46); } },
  { c: 'Elle court', build(S) { ENV.dehors(S); const m = N(S, { z: -1.4, expr: 'determined', pose: 'hold' }), b = bell(S, { y: 0.92, z: -1.15, s: 0.6 }); run(m, 1.6); run(b, 1.6); lines(0.8, TE); return near(1.6, 1.0); } },
  { c: 'loin du', build(S) { ENV.porte(S, { ajar: true }); const m = N(S, { x: 0, z: -1.6, expr: 'fierce', pose: 'hold', h: 1.5 }), b = bell(S, { y: 0.86, z: -1.35, s: 0.56 }); run(m, 2.6); run(b, 2.6); lines(0.7, TE); return V([0, 1.0, 5.0], [0, 1.1, 4.9], [0, 1.2, 0], 46); } },
  { c: 'Et là… elle', build(S) { ENV.dehors(S); N(S, { h: 1.7, expr: 'cold', res: 4, blink: false }); return faceIn(1.7, 1.4); } },
  { c: 'elle sonne', build(S) { ENV.dehors(S); N(S, { z: -0.2, expr: 'fierce', pose: 'pull' }); bell(S, { x: 0.52, y: 1.75, z: 0.1, s: 0.75, swing: 0.7, sp: 16 }); sound(S, 0.3, 1.3, 0.3, { R: 4.5, every: 0.14, n: 4, nd: 1 }); hit(0.05, GO, 1, 0.1); lines(1, GO); return near(1.8, 1.2); } },
  { c: 'Tous les monstres', build(S) { ENV.dehors(S, { fog: 0.14 }); const L = horde(S, { dz: -0.3, n: 7 }); L.forEach((m, i) => { const s = Math.sign(m.scale.x); onUpdate(lt => { const k = clamp((lt - 0.12 - i * 0.05) / 0.16, 0, 1); m.scale.x = s * Math.cos(k * Math.PI) || 0.01; }); }); sound(S, 0, 1.4, 1.2, { R: 5, every: 0.3, op: 0.5, nd: 1 }); hit(0.12, GO, 0.4, 0.05, false); return V([0, 1.3, 5.6], [0, 1.4, 4.7], [0, 1.4, 0], 44); } },
  { c: 'Ils lâchent', build(S) { ENV.dehors(S); kneel(I(S, { h: 1.3, z: 0.4, expr: 'shock' }), 0.28); [[-0.8, -0.8, -1.6], [0.8, -0.8, 1.6]].forEach(([x, z, v]) => move(creux(S, { x, z, flip: x > 0 }), [v, 0, -2], 0.1, 0.9)); return near(1.4, 0.95); } },
  { c: 'Ils foncent', build(S) { ENV.dehors(S, { fog: 0.12 }); RINGC.slice(0, 7).forEach(([x, z], i) => run(creux(S, { x, z: z - 2, h: 2.6, kind: 'reach', sway: 0 }), 4.2, 0, 11 + i)); lines(1, REDC); shakeAt(0, 1.2, 0.05); hit(0.03, REDC, 0.7, 0.07); return V([0, 1.0, 4.9], [0, 1.1, 4.7], [0, 1.4, 0], 46); } },
  // ===== LE SILENCE
  { c: 'Ilo est', build(S) { ENV.porte(S, { ajar: true, mood: 'aube' }); I(S, { h: 1.4, z: 0.2, expr: 'cry', pose: 'hold' }); fadeIn(0.15); return near(1.4, 0.95); } },
  { c: 'Le village', build(S) { ENV.bourg(S, { mood: 'aube', empty: true }); vils(S, [['vilA', -0.6, 0, 'shock'], ['vilBo', 0, 0.2, 'sad'], ['vilDo', 0.6, 0, 'sad']]); return near(1.7, 1.1); } },
  { c: 'Au loin', build(S) { ENV.dehors(S, { mood: 'aube', near: 5, far: 22 }); sound(S, 0, 1.6, -9, { R: 5, every: 0.5, op: 0.8, nd: 1 }); I(S, { z: 0.6, back: true, h: 1.15 }); return V([0, 1.3, 4.6], [0, 1.35, 3.9], [0, 1.2, 0]); } },
  { c: 'Puis…', build(S) { ENV.dehors(S, { near: 4, far: 14 }); sound(S, 0, 1.5, -5, { R: 2.5, once: true, n: 1, every: 0.4, op: 0.5, nd: 1 }); return V([0, 1.2, 4.0], [0, 1.2, 3.7], [0, 1.3, -4]); } },
  { c: 'plus rien', build(S) { ENV.dehors(S, { fog: 0.2 }); bell(S, { y: 0.36, x: -0.32, z: 0.4, s: 0.8, rz: 1.9 }); tint('110,140,150', 0.4); return V([0, 1.0, 3.4], [0, 0.95, 3.0], [0, 0.5, 0.4]); } },
  // ===== L'AUTRE CLOCHE
  { c: "Et d'un coup", build(S) { ENV.void(S, DK); C(S, 'ilo', { h: 1.7, expr: 'shock', res: 4, blink: false }); hit(0.05, GO, 0.8, 0.05); return faceIn(1.7, 1.4); } },
  { c: 'très loin', build(S) { ENV.dehors(S, { near: 6, far: 26 }); glowSprite(S, '#FFC050', 7, 0, 2.2, -16, 0.7); sound(S, 0, 2.2, -14, { R: 7, every: 0.3, nd: 1 }); return V([0, 1.3, 4.2], [0, 1.4, 2.4], [0, 1.9, -10]); } },
  { c: 'une autre', build(S) { ENV.dehors(S, { fog: 0.14 }); bell(S, { y: 2.35, s: 1.3, swing: 0.32, sp: 8, moss: true, color: '#9A7A3A' }); sound(S, 0, 1.6, -0.6, { R: 3.4, every: 0.22 }); hit(0.04, GO, 0.8, 0.06); return V([0, 1.7, 4.4], [0, 1.7, 3.6], [0, 1.65, 0]); } },
  { c: 'Celle de', build(S) { ENV.dehors(S, { fog: 0.16 }); glowSprite(S, '#FFC870', 5, 0, 1.4, -1.2, 0.35); const a = C(S, 'mereOld', { h: 1.75, tint: '#0A1214', blink: false, pose: 'pull' }), b = C(S, 'mereOld', { h: 1.75, z: 0.004, expr: 'determined', blink: false, pose: 'pull' }); showAt(a, 0, 0.3); showAt(b, 0.3); bell(S, { x: 0.55, y: 1.75, z: 0.15, s: 0.7, swing: 0.3, moss: true, color: '#9A7A3A' }); hit(0.3, GO, 0.8, 0.06); return near(1.8, 1.25); } },
  { c: 'Tu veux', build(S) { ENV.void(S, { top: '#E88A2A', bottom: '#FFD070', floor: '#B86A1E', light: '#FFE6B0' }); N(S, { x: -0.42, z: 0.1, tint: '#1A0C02', blink: false }); C(S, 'mereOld', { x: 0.42, z: -0.1, h: 1.75, tint: '#1A0C02', blink: false }); txt(S, 'PARTIE 2 ?', { color: '#FFFFFF', glow: '#8A3A08', stroke: '#3A1604', y: 2.3, w: 1.95, fs: 135 }); hit(0.03, GO, 0.6, 0.02); return near(1.8, 1.35); } },
];
// accroche chaque plan à ses mots
const W = await (await fetch('/words.json')).json(), norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
let TXT = ''; const POS = []; for (const w of W) { const n = norm(w.w); for (let i = 0; i < n.length; i++) POS.push(w.s); TXT += n; }
let at = 0;
export const SHOTS = PLAN.map((s, i) => { const k = TXT.indexOf(norm(s.c), at); if (k < 0) throw new Error('Mots introuvables : ' + s.c); at = k + 1; return { ...s, t: i ? Math.max(0, POS[k] - 0.04) : 0 }; });
export const END = Math.ceil((W[W.length - 1].e + 0.9) * 10) / 10;
