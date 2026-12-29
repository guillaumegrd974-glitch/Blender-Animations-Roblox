// Boîte à outils commune aux chapitres de « Naé, les deux cloches » (repris du Short, + accessoires de la version longue)
import { THREE, charMesh, lyingMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, T, box, canvasTex, rng, setCharTint } from './engine.js';
import { ENV, fog, creux, creuxFace, bell, sound, lamp } from './envs_nae.js';
export { THREE, charMesh, lyingMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, T, box, canvasTex, rng, ENV, fog, creux, creuxFace, bell, sound, lamp };
export const V = (from, to, look, fov = 42, extra = {}) => ({ from, to, look, fov, ...extra });
export const WIDE = innerWidth && new URLSearchParams(location.search).get('w') > +new URLSearchParams(location.search).get('h'), NZ = WIDE ? 0.88 : 1; // en horizontal, on se rapproche
export const P = (h, v) => WIDE ? h : v; // valeur horizontale / verticale
export const near = (h, y = h * 0.55, x = 0) => V([x, y + 0.1, 4.0 * NZ], [x, y + 0.05, 3.4 * NZ], [x, y, 0]);
export const faceIn = (h, d = 1.5, x = 0) => V([x, h * 0.735, d * 1.4], [x, h * 0.735, d], [x, h * 0.735, 0], 38);
export const C = (S, n, o = {}) => charMesh(S, n, o);
export const N = (S, o = {}) => C(S, 'nae', { h: 1.6, ...o }), I = (S, o = {}) => C(S, 'ilo', { h: 1.2, ...o }), MM = (S, o = {}) => C(S, 'mereN', { h: 1.75, ...o });
export const W2 = '255,255,255', REDC = '255,60,60', GO = '255,205,90', TE = '140,230,225';
const DK = { top: '#000304', bottom: '#123038', light: '#BFE8E4' }, RD = { top: '#080000', bottom: '#5A080A', light: '#FF9A88' }, GOLD = { top: '#1A0E04', bottom: '#A8681E', light: '#FFE6B0' }, TEAL = { top: '#021014', bottom: '#1E6A70', light: '#D8F6F0' }, HOT = { top: '#8A0A10', bottom: '#FF5A3A', floor: '#C83020', light: '#FFD0C0' };
export const lines = (k = 1, color = W2, t0 = 0, t1 = 99) => onUpdate(lt => { overlay.lines = lt >= t0 && lt < t1 ? k : 0; overlay.linesColor = color; });
export const flashAt = (t0, dur, color, peak) => onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) { overlay.flash = peak * (1 - k); overlay.flashColor = color; } });
export const shakeAt = (t0, dur, amp) => onUpdate(lt => { const k = (lt - t0) / dur; if (k >= 0 && k <= 1) overlay.shake = amp * (1 - k); else if (k > 1 && k < 1.3) overlay.shake = 0; });
export const impactAt = (t0, d = 0.06) => onUpdate(lt => { if (lt >= t0 && lt < t0 + d) overlay.impact = 1; else if (lt >= t0 + d && lt < t0 + d + 0.05) overlay.impact = 0; });
export const hit = (t, c = W2, k = 0.8, amp = 0.04, neg = true) => { if (neg) impactAt(t); flashAt(t, 0.3, c, k); shakeAt(t, 0.4, amp); };
export const tint = (c, k) => onUpdate(() => { overlay.tint = k; overlay.tintColor = c; });
export const showAt = (m, t0, t1 = 1e9) => { onUpdate(lt => { m.visible = lt >= t0 && lt < t1; }); return m; };
export const fadeEnd = (t0, dur = 0.5, to = 1) => onUpdate(lt => { overlay.fade = clamp((lt - t0) / dur, 0, 1) * to; });
export const fadeIn = (d = 0.3) => onUpdate(lt => { overlay.fade = 1 - clamp(lt / d, 0, 1); });
export const move = (m, a, t0 = 0, d = 1, e = true) => { const p = m.position.clone(); onUpdate(lt => { let k = clamp((lt - t0) / d, 0, 1); if (e) k = ease(k); m.position.set(p.x + (a[0] || 0) * k, p.y + (a[1] || 0) * k, p.z + (a[2] || 0) * k); }); return m; };
export const run = (m, vz, vx = 0, sp = 15) => { const p = m.position.clone(); onUpdate(lt => { m.position.set(p.x + vx * lt, p.y + Math.abs(Math.sin(lt * sp)) * 0.09, p.z + vz * lt); m.rotation.z = Math.sin(lt * sp) * 0.05; }); return m; };
export const shiver = (m, a = 0.012) => { const x = m.position.x; onUpdate(lt => { m.position.x = x + Math.sin(lt * 70) * a; }); return m; };
export const kneel = (m, d = 0.4) => { m.position.y = -d; return m; };
export function txt(S, t, o = {}) {
  const m = texPlane(S, 'txt' + t + (o.color || '') + (o.fs || 200), o.w || 1.8, (o.w || 1.8) * 0.5, (g, w, h) => { g.font = `900 ${o.fs || 200}px Mont`; { const L = WIDE ? 960 : Math.min(960, 1024 * 1.3 / (o.w || 1.8)), q = g.measureText(t).width; if (q > L) g.font = `900 ${Math.floor((o.fs || 200) * L / q)}px Mont`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = o.glow || '#FF2A1A'; g.shadowBlur = 40; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = o.stroke || '#2A0000'; g.strokeText(t, w / 2, h / 2 + 10); g.fillStyle = o.color || '#FF3A2A'; g.fillText(t, w / 2, h / 2 + 10); }, { x: o.x || 0, y: o.y ?? 2.2, z: o.z ?? -0.3, pw: 1024, ph: 512, fog: false }); m.material.depthWrite = false; return m;
}
export const tealT = { color: '#D4FFF8', glow: '#1AA8A0', stroke: '#02181A' }, goldT = { color: '#FFE28A', glow: '#E88A1A', stroke: '#3A1E00' };
// gros plan d'œil
export function eye(S, o = {}) {
  ENV.void(S, { top: '#000000', bottom: '#0A2A30' });
  const t = canvasTex('eyeN' + (o.wide || 0), 1024, 512, (g, w, h) => { const sk = '#EFCBA4'; g.fillStyle = sk; g.fillRect(0, 0, w, h); const P = () => { g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.bezierCurveTo(760, 470, 260, 470, 60, 270); g.closePath(); }; P(); g.fillStyle = '#FFF'; g.fill(); g.save(); P(); g.clip(); const gr = g.createRadialGradient(512, 260, 20, 512, 260, 175); gr.addColorStop(0, '#FFE28A'); gr.addColorStop(0.5, '#F0982A'); gr.addColorStop(1, '#8A3E08'); g.beginPath(); g.arc(512, 260, 172, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = '#3A1E04'; g.stroke(); g.beginPath(); g.arc(512, 260, o.wide ? 40 : 66, 0, 7); g.fillStyle = '#140A06'; g.fill(); g.beginPath(); g.arc(452, 196, 34, 0, 7); g.fillStyle = '#FFF'; g.fill(); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 60, w, 60); g.restore(); P(); g.lineWidth = 14; g.strokeStyle = '#141016'; g.stroke(); g.lineWidth = 28; g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, 1.5, 0); S.add(m); const bg = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#EFCBA4', toneMapped: false })); bg.position.set(0, 1.5, -0.01); S.add(bg);
  if (o.tear) { const tr = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), new THREE.MeshBasicMaterial({ color: '#9ADCF2', toneMapped: false })); tr.scale.y = 1.5; tr.position.set(0.02, 1.3, 0.004); S.add(tr); onUpdate(lt => { tr.position.y = 1.31 - lt * 0.22; }); }
  setBloom(0.12, 0.4, 0.98); return V([0, 1.5, o.d0 || 1.15], [0, 1.5, o.d1 || 0.85], [0, 1.5, 0], 40, { hand: 0.5 });
}
export const RINGC = [[-0.75, -1.0], [0.75, -1.0], [-0.2, -2.0], [0.45, -2.4], [-1.25, -2.2], [1.3, -2.4], [-0.75, -3.4], [0.9, -3.8], [0.1, -4.4]];
export const horde = (S, o = {}) => RINGC.slice(0, o.n || 9).map(([x, z], i) => { const m = creux(S, { x: x * (o.k || 1), z: z + (o.dz || 0), h: 2.5 + (i % 3) * 0.25, kind: o.kind || 'idle', flip: i % 2 > 0, tint: o.tint, sway: 0.05, open: o.open }); if (o.pop) showAt(m, i * o.pop); return m; });
export const vils = (S, L, o = {}) => L.map(([n, x, z, e], i) => C(S, n, { h: 1.65, x, z, expr: e || 'neutral', seed: i + 1, ...o }));
const INK = '#141016';
// ----- ardoise : texte à la craie ; o.wipe = instant où la manche efface
export function slate(S, rows, o = {}) {
  const w = WIDE ? o.w || 1.7 : Math.min(o.w || 1.7, 1.5), h = w * 0.62, k = 'slate' + rows.join('|');
  const mk = (key, txtOn) => texPlane(S, key, w, h, (g, W2, H2) => {
    g.lineJoin = 'round'; g.fillStyle = '#8A6240'; g.beginPath(); g.roundRect(10, 10, W2 - 20, H2 - 20, 34); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#26333A'; g.beginPath(); g.roundRect(58, 56, W2 - 116, H2 - 112, 14); g.fill(); g.lineWidth = 8; g.stroke();
    const r = rng(4); g.strokeStyle = 'rgba(220,230,230,0.06)'; g.lineWidth = 16; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(80 + r() * 700, 90 + r() * 420); g.lineTo(200 + r() * 700, 90 + r() * 420); g.stroke(); }
    if (!txtOn) { g.lineWidth = 60; g.strokeStyle = 'rgba(225,232,232,0.17)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(130, 170 + i * 90); g.quadraticCurveTo(500, 110 + i * 100, 890, 190 + i * 84); g.stroke(); } return; }
    const fs = o.fs || 120; g.font = `800 ${fs}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F2F4EE';
    rows.forEach((t, i) => { g.save(); g.translate(W2 / 2, H2 / 2 + (i - (rows.length - 1) / 2) * fs * 1.25); g.rotate((i % 2 ? 1 : -1) * 0.018); g.fillText(t, 0, 0); g.restore(); });
  }, { x: o.x || 0, y: o.y ?? 1.4, z: o.z || 0, pw: 1024, ph: 635, alphaTest: 0.3, fog: false });
  const a = mk(k, true); if (o.wipe === undefined) return a;
  const b = mk('slateWiped', false); b.position.z += 0.004;
  const cl = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)]; b.material.clippingPlanes = cl;
  const sl = texPlane(S, 'manche', 1.5, 0.75, (g, W2, H2) => { g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.moveTo(W2, 130); g.lineTo(230, 120); g.quadraticCurveTo(200, 260, 240, 400); g.lineTo(W2, 420); g.closePath(); g.fillStyle = '#4A4458'; g.fill(); g.stroke(); g.fillStyle = '#B8A070'; g.beginPath(); g.roundRect(205, 108, 60, 304, 20); g.fill(); g.stroke(); g.fillStyle = '#D8B08A'; g.beginPath(); g.roundRect(60, 160, 160, 200, 70); g.fill(); g.stroke(); g.lineWidth = 8; for (const y of [210, 258, 306]) { g.beginPath(); g.moveTo(64, y); g.lineTo(130, y); g.stroke(); } }, { x: 0, y: (o.y ?? 1.4) - 0.02, z: (o.z || 0) + 0.06, pw: 1024, ph: 512, alphaTest: 0.3, fog: false });
  const X = o.x || 0; onUpdate(lt => { const q = ease(clamp((lt - o.wipe) / 0.8, 0, 1)), x = X - w / 2 + w * q; cl[0].constant = x; b.visible = q > 0.01; sl.position.x = x + 0.5; sl.position.y = (o.y ?? 1.4) - 0.02 + Math.sin(lt * 16) * 0.05; }); return a;
}
export function baby(S, o = {}) {
  return texPlane(S, 'babyN', 0.62, 0.46, (g, w, h) => { g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = INK; g.beginPath(); g.ellipse(w * 0.5, h * 0.55, w * 0.43, h * 0.36, -0.12, 0, 7); g.fillStyle = '#F6F2E6'; g.fill(); g.stroke(); g.lineWidth = 7; for (const q of [0.55, 0.68, 0.8]) { g.beginPath(); g.moveTo(w * q, h * 0.27); g.quadraticCurveTo(w * (q - 0.06), h * 0.55, w * q, h * 0.84); g.stroke(); } g.lineWidth = 13; g.beginPath(); g.arc(w * 0.3, h * 0.48, h * 0.23, 0, 7); g.fillStyle = '#EFCBA4'; g.fill(); g.stroke(); g.lineWidth = 7; for (const x of [0.24, 0.35]) { g.beginPath(); g.arc(w * x, h * 0.45, 12, 0.3, 2.8); g.stroke(); } }, { x: o.x || 0, y: o.y ?? 0.7, z: o.z ?? 0.12, pw: 512, ph: 384, alphaTest: 0.3 });
}
// main qui vient de la droite (o.c = manche), pour couvrir la bouche ou tenir quelque chose
export function hand(S, o = {}) {
  const c = o.c || '#8A3A4A', w = o.w || 0.6; const m = texPlane(S, 'main' + c, w, w * 0.5, (g) => { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(1024, 120); g.lineTo(640, 130); g.lineTo(640, 390); g.lineTo(1024, 400); g.closePath(); g.fillStyle = c; g.fill(); g.stroke();
    g.beginPath(); g.roundRect(370, 130, 290, 250, 90); g.fillStyle = '#EBC49C'; g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { const y = 158 + i * 62, L = [120, 70, 80, 150][i]; g.beginPath(); g.roundRect(L, y - 32, 420 - L, 62, 31); g.fill(); g.stroke(); } g.fillRect(400, 146, 90, 218); g.beginPath(); g.moveTo(480, 140); g.quadraticCurveTo(400, 40, 330, 60); g.lineWidth = 74; g.stroke(); g.lineWidth = 46; g.strokeStyle = '#EBC49C'; g.stroke(); }, { x: o.x || 0, y: o.y || 1, z: o.z ?? 0.1, pw: 1024, ph: 512, alphaTest: 0.3 }); if (o.rz) m.rotation.z = o.rz; if (o.flip) m.scale.x = -1; return m;
}
// deux mains froides de Creux autour d'un cou ; o.open = instant où elles lâchent
export function claws(S, y, z, o = {}) {
  const k = o.k || 1; for (const s of [-1, 1]) { const m = texPlane(S, 'griffes', 2.7 * k, 0.9 * k, (g) => { g.lineCap = g.lineJoin = 'round'; const L = (p, w) => { for (const [lw, c] of [[w + 22, INK], [w, '#D6DCD2']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } }; L([[3200, 1010], [1500, 640], [620, 380]], 74); for (const [a, b, c, d] of [[420, 250, 200, 270], [400, 330, 160, 370], [420, 410, 190, 470], [470, 480, 280, 560]]) { L([[620, 380], [a, b], [c, d]], 40); g.beginPath(); g.moveTo(c + 16, d - 24); g.lineTo(c - 80, d + 14); g.lineTo(c + 16, d + 24); g.closePath(); g.fillStyle = '#2E3A3A'; g.fill(); } }, { x: s * 0.9, y: y - 0.15 * k, z, pw: 3072, ph: 1024, alphaTest: 0.3, color: '#C8D6D0' }); m.scale.x = s;
    onUpdate(lt => { const q = o.open !== undefined ? 1 - ease(clamp((lt - o.open) / 0.35, 0, 1)) : ease(clamp((lt - (o.t0 || 0)) / 0.3, 0, 1)); m.position.x = s * (1.26 * k + (1 - q) * 0.9) + Math.sin(lt * 40) * 0.004; }); }
}
export const kidRun = (m, vz, sp = 15) => run(m, vz, 0, sp);
export const tilt = (m, a, t0, d = 0.3) => { onUpdate(lt => { m.rotation.z = a * ease(clamp((lt - t0) / d, 0, 1)); }); return m; };
export function root(S, x, z, k = 1) { const mt = M.lam('#C8A888', T.wood('#8A6648', '#3E2A1C', [2, 1])); for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.34 * k * (1 - i * 0.18), 0.06 * k, 8, 24, Math.PI), mt); t.position.set(x + (i - 1) * 0.42 * k, -0.02, z + (i % 2) * 0.12); t.scale.y = 0.5; t.rotation.y = 0.35 * i - 0.3; t.castShadow = true; S.add(t); } }
export function hammer(S, o = {}) { const G = new THREE.Group(); G.position.set(o.x || 0, o.y || 1.5, o.z || 0); S.add(G); box(G, 0.09, 1.3, 0.09, M.lam('#8A6240'), 0, -0.55, 0); box(G, 0.62, 0.32, 0.32, M.lam('#6A7078'), 0, 0.15, 0); return G; }
export function scarfOnGround(S, x, z) { return texPlane(S, 'echarpeSol', 1.0, 0.5, (g) => { g.lineJoin = g.lineCap = 'round'; for (const [lw, c] of [[92, INK], [66, '#C8B49A']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(90, 340); g.bezierCurveTo(300, 120, 420, 440, 600, 260); g.bezierCurveTo(700, 160, 820, 260, 930, 330); g.stroke(); } }, { x, y: 0.03, z, rx: -Math.PI / 2 + 0.35, pw: 1024, ph: 512, alphaTest: 0.3 }); }
export const bellIn = (S, x, y, z, s = 0.6, o = {}) => bell(S, { x, y, z, s, ...o });
export const mossy = { moss: true, color: '#9A7A3A' };
// foule de Creux sur plusieurs rangs, plus large que RINGC (écran horizontal)
export const crowd = (S, o = {}) => { const r = rng(o.seed || 9), L = []; for (let row = 0; row < (o.rows || 4); row++) for (let i = 0; i < (o.per || 6); i++) { const n = o.per || 6, x = (i - (n - 1) / 2) * (o.dx || 1.25) + (r() - 0.5) * 0.5 + (row % 2) * 0.5, z = (o.z ?? -1.5) - row * 1.5 - r() * 0.6; if (Math.abs(x) < (o.gap || 0)) continue; L.push(creux(S, { x, z, h: 2.4 + r() * 0.6, kind: o.kind || 'idle', flip: r() > 0.5, tint: o.tint, sway: o.sway ?? 0.05, open: o.open })); } return L; };
export const PAL = { DK, RD, GOLD, TEAL, HOT }; export { W2 as BL };

// un Creux redevient quelqu'un (ou l'inverse avec o.rev) à l'instant t0
export function morph(S, name, t0, o = {}) {
  const h = o.h || 1.7, c = creux(S, { x: o.x || 0, z: o.z || 0, h: h * 1.35, kind: o.kind, sway: 0.02, flip: o.flip }), p = C(S, name, { x: o.x || 0, z: (o.z || 0) + 0.01, h, expr: o.expr || 'shock', blink: false, pose: o.pose });
  if (o.rev) { showAt(p, 0, t0); showAt(c, t0); } else { showAt(c, 0, t0); showAt(p, t0); }
  const g = glowSprite(S, o.rev ? '#7FE0E0' : '#FFD890', h * 2.6, o.x || 0, h * 0.6, (o.z || 0) + 0.15, 0); onUpdate(lt => { g.material.opacity = Math.max(0, 1 - Math.abs(lt - t0) / 0.3); }); return [c, p];
}
// intérieur de la cloche : les 41 noms gravés au couteau
const NOMS = 'MARO LISE BASTIEN ANOUK JORIS ELVA TOMAS NOÉ SANA PIERRE IRIS GASPARD LOU MILO ADÈLE HUGO RENÉ ZOÉ ANTON MAYA CLÉO ÉMILE ROSE SACHA INÈS PAUL LÉNA VICTOR JADE OSCAR NINA FÉLIX ALMA SIMON ÉLISE YVAN MARTHE COLIN FLORE GABIN TIAM'.split(' ');
export function names(S, o = {}) {
  const w = o.w || 3.6; return texPlane(S, 'noms41', w, w * 0.75, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H / 2, W * 0.62); gr.addColorStop(0, '#C88A36'); gr.addColorStop(0.55, '#7A4A16'); gr.addColorStop(1, '#1E1006'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rng(12); g.strokeStyle = 'rgba(255,220,150,0.10)'; g.lineWidth = 4; for (let i = 0; i < 60; i++) { g.beginPath(); g.moveTo(r() * W, r() * H); g.lineTo(r() * W, r() * H); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 74px Mont'; const rows = [5, 5, 5, 6, 5, 5, 5, 5]; let k = 0; rows.forEach((n, j) => { for (let i = 0; i < n; i++) { const x = W / 2 + (i - (n - 1) / 2) * (W * 0.88 / Math.max(n, 5.4)), y = H * (0.12 + j * 0.108); g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.09); const t = NOMS[k++]; g.fillStyle = 'rgba(255,225,160,0.55)'; g.fillText(t, 3, 4); g.fillStyle = '#2A1404'; g.fillText(t, 0, 0); g.restore(); } });
  }, { x: o.x || 0, y: o.y ?? 1.5, z: o.z || 0, pw: 2048, ph: 1536, fog: false });
}
// cris : cercles qui partent d'une bouche
export const cri = (S, x, y, o = {}) => sound(S, x, y, o.z ?? 0.3, { R: 3, every: 0.18, nd: 1, op: 0.55, ...o });

// ----- raccourcis des chapitres 4 à 8
export const HB = (S, n, o = {}) => [C(S, n, { h: 1.7, pose: 'hold', ...o }), bell(S, { x: o.x || 0, y: (o.y || 0) + 0.56 * (o.h || 1.7), z: (o.z || 0) + 0.24, s: 0.56, swing: o.sw || 0, sp: 5, ...(o.b || {}) })]; // quelqu'un qui tient une cloche
export const PP = (S, L, o = {}) => L.map(([n, x, z, e, p], i) => C(S, n, { h: 1.68, x, z, expr: e || 'neutral', pose: p, seed: i + 1, ...o }));
export const hop = (m, i = 0, a = 0.09, sp = 7) => { const y = m.position.y; onUpdate(lt => { m.position.y = y + Math.abs(Math.sin(lt * sp + i * 1.3)) * a; m.rotation.z = Math.sin(lt * sp + i) * 0.04; }); return m; };
export const big3 = (S, t, o = {}) => txt(S, t, { y: 1.65, z: 0, w: 2.9, fs: 230, color: '#FFFFFF', glow: '#3A0004', ...o });
// voix qui s'échappe d'une bouche
export const souffle = (S, x, y, dx = 1.4) => { for (let i = 0; i < 7; i++) { const g = glowSprite(S, '#FFE0A0', 0.3, x, y, 0.3, 0.9); onUpdate(lt => { const k = ((lt * 0.8 + i / 7) % 1); g.position.set(x + k * dx, y + Math.sin(k * 6 + i) * 0.08 + k * 0.3, 0.3); g.material.opacity = (1 - k) * 0.9; }); } };
