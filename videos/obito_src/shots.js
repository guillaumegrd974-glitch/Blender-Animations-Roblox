// Obito Uchiwa : montage rapide (≈1 plan par seconde), style vidéo de référence
import { THREE, charMesh, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, box, canvasTex, T, rng } from './engine.js';
import { ENV, rockMesh, konohaHouse } from './envs_nt.js';
import { CHARS, specialEye } from './chars.js';

CHARS.akaA = { skin: '#D8C8C0', hair: '#E89A3A', hairDark: '#B86A1A', hairStyle: 'messy', eye: '#2A2020', outfit: 'akatsuki' };
CHARS.akaB = { skin: '#C8D0D8', hair: '#3A4A8A', hairDark: '#22306A', hairStyle: 'short', eye: '#2A2020', outfit: 'akatsuki' };
CHARS.akaC = { skin: '#E8D0C0', hair: '#E8E8F0', hairDark: '#A8A8B8', hairStyle: 'light', eye: '#C83A8A', outfit: 'akatsuki' };
CHARS.akaD = { skin: '#E8D0C0', hair: '#1A1820', hairDark: '#3A3840', hairStyle: 'light', eye: '#D0101C', outfit: 'akatsuki', sharingan: 'both' };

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
// gros plan d'œil plein cadre (Sharingan, Mangekyo...)
function eyeTex(kind, skin = '#F2DCC4') {
  return canvasTex('eyeBig' + kind + skin, 1024, 512, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    const eye = () => { g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.bezierCurveTo(760, 470, 260, 470, 60, 270); g.closePath(); };
    eye(); g.fillStyle = '#FFFFFF'; g.fill(); g.save(); eye(); g.clip();
    if (kind === 'plain') { g.beginPath(); g.arc(512, 260, 170, 0, 7); g.fillStyle = '#2A2026'; g.fill(); g.beginPath(); g.arc(512, 260, 70, 0, 7); g.fillStyle = '#0A0608'; g.fill(); g.beginPath(); g.arc(450, 200, 30, 0, 7); g.fillStyle = '#FFF'; g.fill(); }
    else specialEye(g, 512, 260, 175, kind);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 60, w, 60); g.restore();
    eye(); g.lineWidth = 14; g.strokeStyle = '#141016'; g.stroke();
    g.lineWidth = 26; g.beginPath(); g.moveTo(60, 270); g.bezierCurveTo(260, 40, 760, 40, 964, 250); g.stroke();
  });
}
function eyeShot(S, kind, o = {}) {
  ENV.void(S, { top: o.top || '#000000', bottom: o.bottom || '#2A0408', light: '#FFFFFF' });
  const skin = o.skin || '#F2DCC4';
  const mk = k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ map: eyeTex(k, skin), toneMapped: false })); m.position.set(0, 1.5, 0); S.add(m); return m; };
  const a = mk(kind);
  if (o.swap) { const b = mk(o.swap); b.position.z = 0.001; showAt(b, o.swapAt || 0.3); flashAt(o.swapAt || 0.3, 0.3, '255,30,30'); impactAt(o.swapAt || 0.3); shakeAt(o.swapAt || 0.3, 0.5, 0.01); }
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: skin, toneMapped: false })); bg.position.set(0, 1.5, -0.01); S.add(bg);
  if (o.open) {
    const lidM = new THREE.MeshBasicMaterial({ color: skin, toneMapped: false });
    const up = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), lidM), dn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), lidM); up.position.z = dn.position.z = 0.002; S.add(up); S.add(dn);
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.012), new THREE.MeshBasicMaterial({ color: '#141016' })); ln.position.z = 0.003; S.add(ln);
    onUpdate(lt => { const k = ease(clamp((lt - o.open) / 0.35, 0, 1)); up.position.y = 1.5 + 0.25 + k * 0.25; dn.position.y = 1.5 - 0.25 - k * 0.25; ln.position.y = 1.5 + k * 0.25; ln.visible = k < 0.95; });
  }
  if (o.glow) { const gs = glowSprite(S, '#FF2030', 1.2, 0, 1.5, 0.05, 0.0); onUpdate(lt => { gs.material.opacity = 0.35 + 0.25 * Math.sin(lt * 8); }); }
  if (o.tear) { const tr = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.3), new THREE.MeshBasicMaterial({ color: '#A8D8F2' })); tr.position.set(-0.1, 1.1, 0.004); S.add(tr); onUpdate(lt => { tr.position.y = 1.32 - clamp(lt * 0.25, 0, 0.3); }); }
  setBloom(0.9, 0.5, 0.8);
  return { from: [0, 1.5, o.d0 || 1.0], to: [0, 1.5, o.d1 || 0.82], look: [0, 1.5, 0], fov: 40, hand: 0.5 };
}
// masque orange en gros plan (avec fissures)
function maskTex(crack) {
  return canvasTex('maskBig' + crack, 1024, 1024, (g, w, h) => {
    g.save(); g.beginPath(); g.ellipse(512, 512, 400, 470, 0, 0, 7); g.fillStyle = '#E8761C'; g.fill(); g.clip();
    g.strokeStyle = '#7A3410'; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); for (let i = 0; i <= 200; i++) { const t = i / 200 * Math.PI * 8; const R = 60 + t * 24; const x = 400 + Math.cos(t) * R, y = 470 + Math.sin(t) * R; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const gr = g.createRadialGradient(640, 300, 40, 512, 512, 520); gr.addColorStop(0, 'rgba(255,230,170,0.4)'); gr.addColorStop(1, 'rgba(60,10,0,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (crack) { g.strokeStyle = '#120808'; g.lineWidth = 12; const r = rng(5); const segs = [[560, 90, 0], [500, 210, 1], [560, 330, 2], [480, 460, 3], [540, 600, 4], [470, 740, 5], [530, 880, 6], [490, 1010, 7]];
      g.lineWidth = 18; g.beginPath(); g.moveTo(520, 0); for (const [x, y, i] of segs) if (i < crack * 8) g.lineTo(x, y); g.stroke();
      g.lineWidth = 6; for (let k = 0; k < Math.floor(crack * 6); k++) { const [x, y] = segs[k + 1]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 80 + r() * 60, y + (r() - 0.5) * 80); g.stroke(); } }
    g.restore();
    g.beginPath(); g.ellipse(512, 512, 400, 470, 0, 0, 7); g.lineWidth = 16; g.strokeStyle = '#141016'; g.stroke();
    g.beginPath(); g.arc(400, 470, 62, 0, 7); g.fillStyle = '#080406'; g.fill();
    specialEye(g, 400, 470, 40, 'shar');
  });
}
function maskShot(S, o = {}) {
  ENV.void(S, { top: '#000000', bottom: o.bg || '#2A0606', light: '#FFB080' });
  const mk = (c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: maskTex(c), transparent: true, toneMapped: false })); m.position.set(0, 1.5, 0); S.add(m); return m; };
  const steps = o.crack ? [0, 0.35, 0.7, 1] : [0];
  steps.forEach((c, i) => { const m = mk(c); m.position.z = i * 0.001; if (i) { showAt(m, 0.25 + i * 0.3); impactAt(0.25 + i * 0.3, 0.05); shakeAt(0.25 + i * 0.3, 0.3, 0.012); } });
  if (o.place) { onUpdate(lt => { const k = ease(clamp(lt / 0.35, 0, 1)); S.children.forEach(ch => { if (ch.geometry && ch.geometry.parameters && ch.geometry.parameters.width === 1.1) { ch.position.z = 0.9 * (1 - k); } }); }); flashAt(0.35, 0.3, '255,160,60'); shakeAt(0.35, 0.4, 0.01); }
  setBloom(0.7);
  return { from: [0, 1.5, 1.75], to: [0, 1.5, 1.5], look: [0, 1.5, 0], fov: 46, hand: 0.6 };
}
// Kyubi, le démon renard
function kyubi(S, x, y, z, s = 1) {
  const m = texPlane(S, 'kyubi', 9 * s, 9 * s, (g, w, h) => {
    g.lineJoin = 'round'; g.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const a = -Math.PI * 0.95 + k * (Math.PI * 0.9 / 8); g.beginPath(); g.moveTo(512, 640); g.quadraticCurveTo(512 + Math.cos(a) * 300, 600 + Math.sin(a) * 300, 512 + Math.cos(a) * 470, 560 + Math.sin(a) * 470);
      g.lineWidth = 92; g.strokeStyle = '#1A0A04'; g.stroke(); g.lineWidth = 76; g.strokeStyle = '#F28A1E'; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#FFC060'; g.stroke(); }
    g.beginPath(); g.ellipse(512, 760, 250, 230, 0, 0, 7); g.fillStyle = '#F28A1E'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#1A0A04'; g.stroke();
    for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(512 + s2 * 120, 560); g.lineTo(512 + s2 * 230, 380); g.lineTo(512 + s2 * 250, 620); g.closePath(); g.fillStyle = '#F28A1E'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(512 + s2 * 150, 560); g.lineTo(512 + s2 * 222, 440); g.lineTo(512 + s2 * 228, 590); g.closePath(); g.fillStyle = '#8A2A0A'; g.fill(); }
    g.beginPath(); g.ellipse(512, 560, 230, 190, 0, 0, 7); g.fillStyle = '#F28A1E'; g.fill(); g.stroke();
    for (const s2 of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(512 + s2 * 50, 520); g.quadraticCurveTo(512 + s2 * 130, 450, 512 + s2 * 190, 500); g.quadraticCurveTo(512 + s2 * 130, 560, 512 + s2 * 50, 520); g.fillStyle = '#FF2A1A'; g.shadowColor = '#FF2A1A'; g.shadowBlur = 40; g.fill(); g.restore(); g.beginPath(); g.ellipse(512 + s2 * 125, 510, 8, 26, 0, 0, 7); g.fillStyle = '#1A0A04'; g.fill(); }
    g.beginPath(); g.moveTo(370, 620); g.quadraticCurveTo(512, 760, 654, 620); g.quadraticCurveTo(512, 690, 370, 620); g.fillStyle = '#3A0808'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#1A0A04'; g.stroke();
    g.fillStyle = '#FFF4E0'; for (let k = 0; k < 8; k++) { const xx = 395 + k * 33; g.beginPath(); g.moveTo(xx, 640 + Math.sin(k / 7 * Math.PI) * 30); g.lineTo(xx + 14, 680 + Math.sin(k / 7 * Math.PI) * 30); g.lineTo(xx + 28, 640 + Math.sin(k / 7 * Math.PI) * 30); g.fill(); }
  }, { x, y, z, pw: 1024, ph: 1024, alphaTest: 0.2 });
  m.material.toneMapped = false; m.material.color.set('#FFD8C0');
  onUpdate(lt => { m.scale.setScalar(1 + 0.02 * Math.sin(lt * 3)); });
  const l = new THREE.PointLight('#FF7A2A', 30, 40, 1.2); l.position.set(x, y, z + 3); S.add(l);
  glowSprite(S, '#FF6A1A', 16 * s, x, y, z - 0.5, 0.5);
  return m;
}
// Chidori (éclairs bleus)
function chidori(S, x, y, z, s = 1) {
  const r = rng(9); const ms = [];
  for (let v = 0; v < 3; v++) ms.push(texPlane(S, 'chidori' + v, 1.2 * s, 1.2 * s, (g, w, h) => { g.strokeStyle = '#FFFFFF'; g.shadowColor = '#5AB8FF'; g.shadowBlur = 24; g.lineCap = 'round';
    for (let k = 0; k < 10; k++) { g.lineWidth = 4 + r() * 6; g.beginPath(); let px = 256, py = 256; g.moveTo(px, py); const a = r() * Math.PI * 2; for (let j = 0; j < 7; j++) { px += Math.cos(a) * 34 + (r() - 0.5) * 50; py += Math.sin(a) * 34 + (r() - 0.5) * 50; g.lineTo(px, py); } g.stroke(); } }, { x, y, z, pw: 512, ph: 512, additive: true, color: '#BEE4FF' }));
  onUpdate(lt => { const f = Math.floor(lt * 20) % 3; ms.forEach((m, i) => { m.visible = i === f; m.rotation.z = lt * 3 + i; }); });
  glowSprite(S, '#5AB8FF', 1.6 * s, x, y, z + 0.01, 0.9);
  const l = new THREE.PointLight('#6AC0FF', 14, 6, 1.4); l.position.set(x, y, z + 0.4); S.add(l); onUpdate(lt => { l.intensity = 12 + 6 * Math.sin(lt * 40); });
}
function bundle(S, x, y, z, c = '#F2ECE4') { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.3, 6, 10), M.lam(c)); b.rotation.z = Math.PI / 2; b.position.set(x, y, z); S.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), M.lam('#F6E0C0')); hd.position.set(x - 0.2, y + 0.03, z + 0.03); S.add(hd); return b; }
function dust(S, x, z, t0 = 0, color = '#C8B090') { const p = particles(S, { n: 160, box: [3, 1.5, 2], center: [x, 0, z], color, size: 0.12, vel: [0.3, 0.3, 0], wobble: 0.5, additive: false, opacity: 0.0 }); onUpdate(lt => { p.material.opacity = clamp((lt - t0) / 0.2, 0, 1) * 0.75 * clamp(1 - (lt - t0 - 1) / 1, 0, 1); }); }
function goggles(S, x, z) { const g = texPlane(S, 'gogglesGround', 0.5, 0.25, (c, w, h) => { for (const xx of [130, 382]) { c.beginPath(); c.arc(xx, 128, 100, 0, 7); c.fillStyle = '#3A3A46'; c.fill(); c.beginPath(); c.arc(xx, 128, 70, 0, 7); c.fillStyle = '#F59A2A'; c.fill(); } c.fillStyle = '#2A2A34'; c.fillRect(220, 110, 72, 30); }, { x, y: 0.02, z, rx: -Math.PI / 2, pw: 512, ph: 256 }); return g; }

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { ENV.konoha(S); C(S, 'obitoKid', { expr: 'smile', pose: 'fist' }); setBloom(0.6); return low(0, 0, 3.0); } },
  { t: 0.93, build(S) { ENV.konoha(S); lines(0.7); return { from: [0, 2, 8], to: [0, 3, 5], look: [0, 8, -40], fov: 44 }; } },
  { t: 1.55, build(S) { ENV.konoha(S); C(S, 'obitoKid', { z: 0.6, expr: 'determined', pose: 'wide' }); crowd(S, ['villager', 'villagerW'], 7, { expr: 'smile', pose: 'down', w: 5, z0: -1, d: 3 }); return { from: [0, 1.3, 4.2], to: [0, 1.3, 3.5], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 3.0, build(S) { ENV.void(S, { top: '#000000', bottom: '#1A0408', light: '#FFB0A0' }); C(S, 'obitoKid', { expr: 'neutral', res: 4 }); onUpdate(lt => { overlay.tint = clamp(lt / 0.8, 0, 1) * 0.6; overlay.tintColor = '255,60,60'; }); return cuIn(0, 0, 1.5); } },
  { t: 3.9, build(S) { ENV.redWar(S, { moonY: 4, moonR: 8 }); C(S, 'tobi', { h: 2.1, tint: '#1A0A0C' }); flashAt(0, 0.3, '255,40,30'); return { from: [0, 0.6, 4.0], to: [0, 0.7, 3.4], look: [0, 1.6, 0], fov: 44 }; } },
  { t: 5.25, build(S) { ENV.redWar(S); crowd(S, ['mistNin', 'konohaNin', 'zetsu'], 26, { w: 12, z0: -2, d: 14, seed: 7 }); shakeAt(0.3, 0.8, 0.04); flashAt(0.3, 0.3); ring(S, 0, 2, -6, 0.3, '#FF6030', 10); return { from: [0, 3, 6], to: [0, 2.6, 4.5], look: [0, 1, -6], fov: 48 }; } },
  // ===== ENFANCE
  { t: 7.05, build(S) { ENV.void(S, { top: '#0A0A1A', bottom: '#2A2A4A', light: '#A8B8FF' }); bigText(S, 'うちはオビト', { y: 2.2, z: -1.5, w: 3, fs: 150, color: '#E8ECFF', glow: '#6A8AFF', stroke: '#0A0A1A', serif: true }); bigText(S, 'OBITO', { y: 1.4, z: -1.2, w: 3.2, fs: 280, color: '#FFB040', glow: '#FF8A20' }); flashAt(0, 0.4); impactAt(0.02); shakeAt(0.02, 0.4, 0.02); return { from: [0, 1.7, 3.2], to: [0, 1.7, 2.6], look: [0, 1.7, -1.3], fov: 46 }; } },
  { t: 8.45, build(S) { ENV.forest(S); const o = C(S, 'obitoKid', { expr: 'shock', pose: 'up' }); walk(o, 0.6); fall(o, 0.55, 0.25, -1); shakeAt(0.8, 0.3, 0.03); dust(S, 0, 0.8, 0.8); return { from: [0.4, 1.0, 3.6], to: [0.4, 0.8, 3.2], look: [0, 0.9, 0.5], fov: 42 }; } },
  { t: 9.55, build(S) { ENV.konoha(S); const o = C(S, 'obitoKid', { x: -2.5, expr: 'shock', pose: 'up', face: 0.9 }); walk(o, 0, 4.5, 14); lines(0.8); return { from: [0, 1.2, 4], to: [0.5, 1.2, 3.6], look: [0, 1.1, 0], fov: 44 }; } },
  { t: 10.55, build(S) { ENV.konoha(S); C(S, 'obitoKid', { expr: 'cry', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 11.8, build(S) { ENV.konoha(S); C(S, 'obitoKid', { back: true, z: 2 }); return { from: [0, 1.0, 4.4], to: [0, 1.4, 3.8], look: [0, 6, -40], fov: 50 }; } },
  { t: 13.2, build(S) { ENV.void(S, { top: '#1A0A00', bottom: '#8A3A08', light: '#FFD090', embers: true }); C(S, 'obitoKid', { expr: 'determined', pose: 'fist', res: 4 }); lines(0.9, '255,220,150'); ring(S, 0, 1.4, -0.2, 0.05, '#FFA040', 4); flashAt(0, 0.3, '255,200,120', 0.7); return cuIn(0, 0, 1.8, 1.4); } },
  { t: 14.7, build(S) { ENV.forest(S, { mood: 'sunset' }); C(S, 'obitoKid', { x: -0.7, z: 0.6, expr: 'blush', face: 0.4 }); C(S, 'rin', { x: 0.9, z: -1.2, expr: 'smile' }); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 5, 8), M.lam('#5A3E2A')); tr.position.set(-1.25, 2.5, 0.5); S.add(tr); return { from: [-0.9, 1.4, 3.0], to: [-0.6, 1.4, 2.6], look: [0, 1.3, -0.4], fov: 44 }; } },
  { t: 16.45, build(S) { ENV.forest(S, { mood: 'sunset' }); C(S, 'rin', { expr: 'smile', res: 4 }); particles(S, { n: 80, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFB8D0', size: 0.08, vel: [0.15, -0.2, 0], wobble: 0.4, tex: 'petal', additive: false }); setBloom(0.9, 0.6, 0.85); return cu(0, 0, 1.2); } },
  { t: 17.3, build(S) { ENV.forest(S); C(S, 'minato', { x: 0, z: -0.8, h: 2.3, expr: 'smile' }); C(S, 'obitoKid', { x: -0.9, expr: 'smile', pose: 'fist' }); C(S, 'rin', { x: 0.05, z: 0.15, expr: 'smile' }); C(S, 'kakashiKid', { x: 0.95, expr: 'cold' }); return { from: [0, 1.2, 4.6], to: [0, 1.25, 3.9], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 18.85, build(S) { ENV.forest(S); C(S, 'kakashiKid', { expr: 'cold', res: 4 }); flashAt(0, 0.2, '200,220,255', 0.5); return cuIn(0, 0, 1.6); } },
  { t: 19.65, build(S) { ENV.void(S, { top: '#04081A', bottom: '#1A2A5A', light: '#A8C0FF', snow: true }); C(S, 'kakashiKid', { expr: 'cold', pose: 'fists' }); tintC('60,90,180', 0.25); return { from: [0.6, 0.6, 3.0], to: [0.3, 0.7, 2.6], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 20.9, build(S) { ENV.forest(S); C(S, 'kakashiKid', { x: 0.5, expr: 'cold', face: -0.5, pose: 'reach', flip: true }); C(S, 'obitoKid', { x: -0.5, expr: 'angry', face: 0.5, pose: 'fists' }); shakeAt(0.5, 0.2, 0.015); return { from: [0, 1.4, 2.8], to: [0, 1.4, 2.4], look: [0, 1.4, 0], fov: 42 }; } },
  // ===== LA MISSION
  { t: 22.4, build(S) { ENV.forest(S, { mood: 'sunset', seed: 9 }); tintC('255,120,80', 0.35); for (const [x, z, t] of [[-3, -6, 0.1], [2.5, -9, 0.5]]) { ring(S, x, 1, z, t, '#FF8030', 4); flashAt(t, 0.25, '255,160,80', 0.6); } shakeAt(0.1, 0.9, 0.03); const a = [C(S, 'obitoKid', { x: -0.8, expr: 'shock' }), C(S, 'rin', { x: 0, z: 0.3, expr: 'shock' }), C(S, 'kakashiKid', { x: 0.8, expr: 'cold' })]; a.forEach(m => walk(m, 1.6, 0, 13)); particles(S, { n: 200, box: [12, 4, 10], center: [0, 0, -4], color: '#6A5A4A', size: 0.2, vel: [0.3, 0.4, 0], wobble: 0.6, additive: false, opacity: 0.5 }); return { from: [0, 1.2, 5], to: [0, 1.2, 5.5], look: [0, 1.0, 0], fov: 46 }; } },
  { t: 23.3, build(S) { ENV.forest(S, { mood: 'sunset', seed: 9 }); const r = C(S, 'rin', { y: 0.4, expr: 'shock', pose: 'up' }); const a = C(S, 'mistNin', { x: -0.55, z: -0.1, expr: 'evil' }), b = C(S, 'mistNin', { x: 0.55, z: -0.1, expr: 'evil', flip: true }); [r, a, b].forEach(m => walk(m, -1.4, 0, 9)); r.position.y = 0.4; return { from: [0, 1.4, 3.2], to: [0, 1.4, 3.0], look: [0, 1.4, -1], fov: 44 }; } },
  { t: 24.5, build(S) { ENV.forest(S); C(S, 'kakashiKid', { x: 0.35, expr: 'cold', pose: 'reach' }); C(S, 'obitoKid', { x: -0.6, z: 0.6, back: true }); return { from: [-0.7, 1.5, 3.2], to: [-0.5, 1.5, 2.8], look: [0.3, 1.45, 0], fov: 40 }; } },
  { t: 26.3, build(S) { ENV.forest(S); C(S, 'obitoKid', { expr: 'angry', res: 4 }); shakeAt(0.95, 0.4, 0.02); flashAt(0.95, 0.2, '255,255,255', 0.5); return cuIn(0, 0, 1.6); } },
  { t: 28.05, build(S) { ENV.forest(S); C(S, 'obitoKid', { expr: 'angry', pose: 'fist' }); C(S, 'kakashiKid', { x: 0.55, z: 1.3, back: true }); return { from: [0.6, 1.5, 3.4], to: [0.4, 1.5, 2.9], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 29.75, build(S) { ENV.forest(S); C(S, 'obitoKid', { expr: 'cry', res: 4 }); return cu(0, 0, 1.2); } },
  { t: 30.95, build(S) { ENV.redShoji(S, { color: '#FF5A3A' }); C(S, 'obitoKid', { expr: 'angry', pose: 'punch', res: 3 }); lines(0.9); shakeAt(0, 0.3, 0.02); return { from: [0, 1.3, 2.4], to: [0, 1.4, 1.9], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 32.75, build(S) { ENV.void(S, { top: '#100000', bottom: '#6A0808', light: '#FF9080' }); C(S, 'obitoKid', { expr: 'cry', res: 4 }); impactAt(0.0); flashAt(0.05, 0.3, '255,40,40'); ring(S, 0, 1.45, -0.1, 0.05, '#FF3030', 3); shakeAt(0, 0.6, 0.02); lines(0.6, '255,200,200'); return cuIn(0, 0, 1.3); } },
  { t: 34.7, build(S) { ENV.forest(S); C(S, 'kakashiKid', { expr: 'shock', res: 4 }); return { from: [0, 1.48, 1.0], to: [0, 1.48, 1.3], look: [0, 1.47, 0], fov: 38 }; } },
  { t: 35.4, build(S) { ENV.forest(S); const k = C(S, 'kakashiKid', { x: 2.2, expr: 'determined', face: -0.9 }); walk(k, 0, -3.5, 14); C(S, 'obitoKid', { x: -0.5, expr: 'smile', pose: 'fist' }); lines(0.5); return { from: [0, 1.3, 3.6], to: [0, 1.3, 3.2], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 35.75, build(S) { ENV.cave(S); C(S, 'obitoShar', { x: -0.55, expr: 'determined', pose: 'fist' }); C(S, 'kakashiKid', { x: 0.55, expr: 'determined', pose: 'fist' }); C(S, 'rin', { z: -0.6, expr: 'smile' }); flashAt(0.1, 0.3, '255,60,60', 0.6); glowSprite(S, '#FF2030', 0.4, -0.67, 1.48, 0.05, 0.9); return { from: [0, 1.3, 3.4], to: [0, 1.35, 2.9], look: [0, 1.3, 0], fov: 42 }; } },
  // ===== LA GROTTE
  { t: 36.85, build(S) { ENV.cave(S, { collapse: true }); C(S, 'obitoShar', { x: -0.6, expr: 'shock' }); C(S, 'kakashiKid', { x: 0.2, expr: 'shock' }); C(S, 'rin', { x: 0.9, z: -0.4, expr: 'shock' }); shakeAt(0, 1.3, 0.05); return { from: [0, 1.6, 4.4], to: [0, 1.7, 4.0], look: [0, 1.6, 0], fov: 46 }; } },
  { t: 38.1, build(S) { ENV.cave(S, { collapse: true }); const k = C(S, 'kakashiKid', { x: 0.2, expr: 'shock' }); onUpdate(lt => { k.position.x = 0.2 + ease(clamp((lt - 0.15) / 0.2, 0, 1)) * 0.9; }); C(S, 'obitoShar', { x: -0.4, expr: 'angry', pose: 'punch' }); const rk = rockMesh(S, -0.75, 6, -0.1, 0.55, '#6A5A48', 3); onUpdate(lt => { const t = clamp(lt - 0.45, 0, 1); rk.position.y = Math.max(0.45, 6 - 22 * t * t); }); impactAt(0.72); shakeAt(0.72, 0.6, 0.07); dust(S, -0.6, 0.4, 0.72); flashAt(0.72, 0.3); return { from: [0.5, 1.4, 4.4], to: [0.5, 1.4, 4.0], look: [0.1, 1.2, 0], fov: 46 }; } },
  { t: 39.95, build(S) { ENV.cave(S, { dark: true }); const o = C(S, 'obitoShar', { expr: 'pained', face: 0 }); fall(o, 0, 0.01, 1); rockMesh(S, -0.45, 0.25, -1.3, 0.5, '#6A5A48', 3); C(S, 'rin', { x: 0.8, z: -2.6, expr: 'cry' }); C(S, 'kakashiKid', { x: -0.6, z: -2.8, expr: 'shock' }); return { from: [0.3, 2.6, 1.0], to: [0.25, 2.4, 0.9], look: [0, 0.2, -1.1], fov: 50 }; } },
  { t: 41.1, build(S) { return eyeShot(S, 'shar', { glow: true, bottom: '#3A0408' }); } },
  { t: 42.2, build(S) { ENV.cave(S, { dark: true }); C(S, 'kakashiShar', { expr: 'cry', res: 4 }); const g = glowSprite(S, '#FF2030', 0.25, 0.117, 1.478, 0.02, 0.9); onUpdate(lt => { g.material.opacity = 0.6 + 0.3 * Math.sin(lt * 10); }); flashAt(0, 0.3, '255,40,40', 0.6); return cu(0.05, 0, 1.05); } },
  { t: 43.15, build(S) { ENV.cave(S, { dark: true }); C(S, 'obitoShar', { expr: 'peace', res: 4 }); glowSprite(S, '#FFE8C0', 3, 0, 2.2, -0.5, 0.5); setBloom(0.7, 0.6, 0.9); particles(S, { n: 80, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFE8B0', size: 0.05, vel: [0, 0.2, 0], wobble: 0.3 }); return cu(0, 0, 1.2); } },
  // ===== MADARA
  { t: 44.4, build(S) { const c = eyeShot(S, 'shar', { open: 0.6, top: '#000000', bottom: '#000000' }); onUpdate(lt => { overlay.fade = 1 - clamp((lt - 0.3) / 0.4, 0, 1); }); return c; } },
  { t: 45.8, build(S) { ENV.madaraCave(S); const o = C(S, 'obitoBand', { x: 0, z: -0.6, expr: 'closed', face: 0 }); fall(o, 0, 0.01, 1); o.position.y = 0.52; const m = C(S, 'madaraOld', { x: 1.6, z: -1.6, tint: '#101418' }); walk(m, 0.15, -0.35, 2); return { from: [-1.2, 1.6, 2.4], to: [-1.0, 1.5, 2.0], look: [0.3, 0.8, -0.8], fov: 46 }; } },
  { t: 48.35, build(S) { ENV.madaraCave(S); C(S, 'madaraOld', { expr: 'evil', res: 4 }); lines(0.7, '160,255,230'); flashAt(0, 0.25, '120,255,220', 0.5); impactAt(0.02); return cuIn(0, 0, 1.6); } },
  { t: 49.85, build(S) { ENV.madaraCave(S); C(S, 'obitoBand', { x: -0.4, expr: 'pained' }); C(S, 'zetsu', { x: 0.5, z: -0.3, expr: 'neutral' }); const g = glowSprite(S, '#5AFFD0', 1.6, -0.75, 1.0, 0.3, 0.0); onUpdate(lt => { g.material.opacity = 0.5 + 0.4 * Math.sin(lt * 6); }); return { from: [0, 1.3, 3.0], to: [0, 1.3, 2.6], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 51.25, build(S) { ENV.madaraCave(S); C(S, 'obitoBand', { expr: 'pained', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 52.05, build(S) { ENV.madaraCave(S); C(S, 'madaraOld', { expr: 'smirk', res: 4 }); particles(S, { n: 120, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFD8F0', size: 0.05, vel: [0, 0.2, 0], wobble: 0.4 }); tintC('120,200,190', 0.15); return cu(0, 0, 1.3); } },
  { t: 53.4, build(S) { ENV.whiteLight(S); C(S, 'obitoKid', { x: -0.5, expr: 'smile' }); C(S, 'rin', { x: 0.5, expr: 'smile' }); tintC('255,210,230', 0.2); setBloom(0.6, 0.5, 0.95); return { from: [0, 1.3, 3.6], to: [0, 1.3, 3.0], look: [0, 1.2, 0], fov: 44, hand: 0.5 }; } },
  { t: 54.65, build(S) { ENV.madaraCave(S); C(S, 'obitoBand', { expr: 'determined', res: 4 }); return cuIn(0, 0, 1.6); } },
  { t: 56.1, build(S) { ENV.madaraCave(S); const o = C(S, 'obitoBand', { expr: 'angry', pose: 'fists' }); onUpdate(lt => { o.position.x = Math.sin(lt * 30) * 0.01; }); return { from: [0, 0.6, 2.8], to: [0, 0.7, 2.4], look: [0, 1.4, 0], fov: 42 }; } },
  { t: 57.4, build(S) { ENV.forest(S, { night: true }); C(S, 'rin', { expr: 'shock' }); crowd(S, ['mistNin'], 6, { w: 4, z0: -0.8, d: 3, expr: 'evil' }); return { from: [0, 1.3, 3.0], to: [0, 1.35, 2.6], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 58.5, build(S) { ENV.forest(S, { night: true }); const o = C(S, 'obitoBand', { x: -2.4, expr: 'angry', pose: 'up', face: 0.9 }); walk(o, 0, 5, 14); lines(0.8, '200,220,255'); return { from: [0, 1.2, 3.8], to: [0.6, 1.2, 3.6], look: [0, 1.1, 0], fov: 46 }; } },
  { t: 59.3, build(S) { ENV.forest(S, { night: true }); C(S, 'obitoBandS', { expr: 'shock', res: 4 }); lines(0.6, '200,220,255'); glowSprite(S, '#FF2030', 0.25, -0.117, 1.478, 0.02, 0.8); return cu(0, 0, 1.2); } },
  { t: 60.55, build(S) { ENV.forest(S, { night: true }); C(S, 'kakashiShar', { expr: 'determined', pose: 'punch' }); chidori(S, 0.48, 1.02, 0.05); setBloom(1.0, 0.5, 0.7); return { from: [0.6, 1.2, 2.0], to: [0.5, 1.15, 1.6], look: [0.3, 1.1, 0], fov: 42 }; } },
  { t: 61.95, build(S) { ENV.forest(S, { night: true, moonBig: true, n: 10 }); C(S, 'kakashiShar', { x: -0.45, pose: 'punch', tint: '#050510', face: 0 }); C(S, 'rin', { x: 0.45, pose: 'wide', tint: '#050510', flip: true, face: 0 }); chidori(S, 0.03, 1.02, 0.05, 0.7); flashAt(0.6, 0.6); impactAt(0.6); shakeAt(0.6, 0.4, 0.02); return { from: [0, 1.0, 4.2], to: [0, 1.05, 3.9], look: [0, 1.6, -10], fov: 44, hand: 0.4 }; } },
  { t: 63.6, build(S) { ENV.forest(S, { night: true }); C(S, 'rin', { expr: 'peace', res: 4 }); tintC('80,110,200', 0.3); return cu(0, 0, 1.2); } },
  { t: 65.75, build(S) { ENV.forest(S, { night: true }); C(S, 'obitoBandS', { expr: 'cry', res: 4 }); glowSprite(S, '#FF2030', 0.25, -0.117, 1.478, 0.02, 0.8); return cuIn(0, 0, 1.5); } },
  { t: 67.0, build(S) { return eyeShot(S, 'shar', { tear: true, top: '#000814', bottom: '#0A1430', d0: 0.9, d1: 0.7 }); } },
  // ===== L'ÉVEIL
  { t: 68.0, build(S) { return eyeShot(S, 'shar', { swap: 'mange', swapAt: 0.45, glow: true, bottom: '#5A0408' }); } },
  { t: 68.85, build(S) { ENV.forest(S, { night: true, seed: 4 }); tintC('255,40,40', 0.55); C(S, 'obitoMS', { expr: 'angry', pose: 'wide' }); const ns = crowd(S, ['mistNin'], 8, { w: 6, z0: 0.5, d: 3, expr: 'shock', seed: 9 }); ns.forEach((m, i) => fall(m, 0.2 + i * 0.12, 0.25, i % 2 ? 1 : -1)); for (const t of [0.2, 0.6, 1.0]) { impactAt(t, 0.05); shakeAt(t, 0.25, 0.04); } lines(0.6, '255,120,120'); return { from: [0, 1.6, 4.8], to: [0, 1.5, 4.2], look: [0, 1.2, 0], fov: 48 }; } },
  { t: 70.3, build(S) { ENV.redWar(S, { moonY: 6 }); const o = C(S, 'obitoMS', { expr: 'angry', tint: '#1A0408' }); ring(S, 0, 1.3, -0.2, 0.1, '#FF3030', 5); flashAt(0.1, 0.3, '255,30,30'); return { from: [0, 0.5, 3.4], to: [0, 0.6, 2.9], look: [0, 1.6, 0], fov: 46 }; } },
  { t: 71.35, build(S) { ENV.redWar(S, { moonY: 5 }); C(S, 'obitoMS', { back: true }); const ns = crowd(S, ['mistNin'], 6, { w: 6, z0: -1, d: 4, expr: 'closed', seed: 4 }); ns.forEach(m => fall(m, 0, 0.01, 1)); return { from: [0, 1.6, 3.4], to: [0, 1.7, 3.8], look: [0, 1.3, -4], fov: 46 }; } },
  { t: 72.2, build(S) { ENV.redWar(S); goggles(S, 0, 0.2); dust(S, 0, 0, 0, '#3A3030'); return { from: [0, 0.9, 1.4], to: [0, 0.7, 1.1], look: [0, 0, 0.1], fov: 42, hand: 0.5 }; } },
  { t: 73.15, build(S) { ENV.void(S, { top: '#000000', bottom: '#202020', light: '#FFFFFF' }); C(S, 'obitoKid', { expr: 'smile', res: 4 }); onUpdate(lt => { overlay.tint = 0.6; overlay.tintColor = '140,140,140'; overlay.fade = clamp((lt - 0.5) / 0.8, 0, 0.9); }); return { from: [0, 1.48, 1.1], to: [0, 1.48, 1.6], look: [0, 1.47, 0], fov: 38, hand: 0.3 }; } },
  // ===== LE MASQUE
  { t: 74.45, build(S) { return maskShot(S, { place: true }); } },
  { t: 75.75, build(S) { ENV.void(S, { top: '#000000', bottom: '#3A0408', light: '#FF9070', embers: true }); bigText(S, 'MADARA', { y: 2.3, z: -2.5, w: 4.5, fs: 260 }); C(S, 'tobiRobe', { pose: 'down' }); lines(0.6, '255,80,60'); impactAt(1.0); shakeAt(1.0, 0.4, 0.02); return { from: [0, 1.4, 3.4], to: [0, 1.5, 2.8], look: [0, 1.6, 0], fov: 46 }; } },
  // ===== KYUBI
  { t: 77.55, build(S) { ENV.konoha(S, { night: true }); C(S, 'minatoHokage', { x: -0.35, expr: 'smile', pose: 'hold' }); C(S, 'kushina', { x: 0.45, expr: 'smile' }); bundle(S, -0.25, 1.15, 0.15); return { from: [0, 1.4, 2.8], to: [0, 1.4, 2.4], look: [0, 1.3, 0], fov: 42 }; } },
  { t: 79.0, build(S) { ENV.void(S, { top: '#000000', bottom: '#4A0606', light: '#FF8060' }); C(S, 'tobiRobe', { expr: 'mange', res: 4 }); const g = glowSprite(S, '#FF2030', 0.35, -0.117, 1.478, 0.02, 0.9); flashAt(0.35, 0.3, '255,40,30'); ring(S, -0.117, 1.478, 0.01, 0.35, '#FF3030', 2); return cu(0, 0, 1.1); } },
  { t: 79.55, build(S) { ENV.konoha(S, { fire: true }); kyubi(S, 0, 6, -16, 1.4); shakeAt(0.1, 1.0, 0.06); flashAt(0.1, 0.3, '255,120,40'); lines(0.5, '255,180,120'); return { from: [0, 1.2, 6], to: [0, 1.0, 4.5], look: [0, 5, -16], fov: 52 }; } },
  { t: 80.95, build(S) { ENV.konoha(S, { fire: true }); kyubi(S, 0, 6, -22, 1.4); const v = crowd(S, ['villager', 'villagerW'], 9, { w: 5, z0: -1, d: 6, expr: 'shock', pose: 'up', seed: 2 }); v.forEach((m, i) => walk(m, 2.2 + (i % 3) * 0.3, 0, 12)); shakeAt(0, 1.6, 0.025); return { from: [0, 1.4, 5], to: [0, 1.6, 5.6], look: [0, 3, -10], fov: 50 }; } },
  { t: 82.6, build(S) { ENV.konoha(S, { fire: true }); kyubi(S, 0, 5.5, -12, 1.2); C(S, 'minatoHokage', { x: -0.5, back: true }); C(S, 'kushina', { x: 0.5, back: true }); return { from: [0, 1.0, 4.2], to: [0, 1.2, 3.6], look: [0, 3, -8], fov: 50 }; } },
  { t: 83.65, build(S) { ENV.konoha(S, { fire: true }); C(S, 'kushina', { x: 0.42, expr: 'peace' }); C(S, 'minatoHokage', { x: -0.42, expr: 'sad' }); bundle(S, 0, 0.35, 0.6); onUpdate(lt => { overlay.tint = clamp(lt / 1, 0, 0.4); overlay.tintColor = '120,90,90'; }); return { from: [0, 1.4, 2.8], to: [0, 1.35, 2.5], look: [0, 1.2, 0], fov: 44 }; } },
  // ===== AKATSUKI
  { t: 84.8, build(S) { ENV.void(S, { top: '#0A0000', bottom: '#5A0808', light: '#FF9080' }); texPlane(S, 'akaCloud', 6, 3.4, (g, w, h) => { g.translate(w / 2, h / 2); for (const [a, b, r] of [[-150, 30, 130], [0, -60, 170], [170, 20, 130], [20, 90, 140]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fillStyle = '#F4F2F0'; g.fill(); } for (const [a, b, r] of [[-150, 30, 105], [0, -60, 145], [170, 20, 105], [20, 90, 115]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fillStyle = '#C8141E'; g.fill(); } }, { x: 0, y: 2.6, z: -3, pw: 1024, ph: 580 }); ['akaA', 'akaB', 'akaC', 'akaD'].forEach((n, i) => C(S, n, { x: (i < 2 ? -1 : 1) * (0.9 + (i % 2) * 0.8), z: -0.6 - (i % 2) * 0.4, tint: '#3A2A2E', expr: 'cold' })); C(S, 'tobi', { z: 0.2 }); return { from: [0, 1.3, 4.4], to: [0, 1.35, 3.7], look: [0, 1.4, 0], fov: 46 }; } },
  { t: 86.75, build(S) { ENV.redWar(S); const rk = rockMesh(S, 0, 0.4, 0, 1.0, '#3A2220', 1); C(S, 'tobi', { y: 0.9, pose: 'wide' }); crowd(S, ['zetsu'], 20, { w: 12, z0: -3, d: 10, expr: 'neutral', seed: 5 }); shakeAt(0.6, 0.6, 0.03); flashAt(0.6, 0.3, '255,60,40'); return { from: [0, 0.6, 5.5], to: [0, 0.8, 4.6], look: [0, 2.2, 0], fov: 46 }; } },
  { t: 88.8, build(S) { ENV.void(S, { top: '#000000', bottom: '#2A0404', light: '#FFB090' }); C(S, 'tobi', { res: 4 }); glowSprite(S, '#FF2030', 0.3, -0.117, 1.478, 0.02, 0.9); return { from: [-0.117, 1.478, 0.9], to: [-0.117, 1.478, 0.6], look: [-0.117, 1.478, 0], fov: 38 }; } },
  { t: 89.6, build(S) { ENV.redWar(S, { tsuki: true, moonY: 9, moonR: 9 }); crowd(S, ['villager', 'villagerW', 'konohaNin'], 14, { w: 8, z0: 0, d: 5, back: true, seed: 8 }); lines(0.5, '255,120,100'); flashAt(0, 0.4, '255,60,40', 0.6); return { from: [0, 1.2, 5], to: [0, 1.6, 4.2], look: [0, 6, -40], fov: 50 }; } },
  { t: 92.0, build(S) { ENV.whiteLight(S); C(S, 'rin', { x: 0.4, expr: 'smile' }); C(S, 'obitoKid', { x: -0.4, expr: 'smile', face: 0.4 }); tintC('255,200,220', 0.15); setBloom(0.6, 0.5, 0.95); return { from: [0, 1.3, 3.2], to: [0, 1.35, 2.6], look: [0, 1.3, 0], fov: 42, hand: 0.4 }; } },
  // ===== NARUTO
  { t: 94.45, build(S) { ENV.redWar(S); C(S, 'obitoAdult', { expr: 'cold' }); return low(0, 0, 3.0); } },
  { t: 95.45, build(S) { ENV.redWar(S); const n = C(S, 'narutoKyubi', { expr: 'determined', pose: 'fist' }); glowSprite(S, '#FFB020', 4, 0, 1.2, -0.3, 0.7); setBloom(1.1, 0.6, 0.6); flashAt(0, 0.3, '255,200,80'); lines(0.8, '255,220,120'); return { from: [0, 1.3, 3.0], to: [0, 1.35, 2.5], look: [0, 1.25, 0], fov: 44 }; } },
  { t: 96.45, build(S) { ENV.redWar(S); C(S, 'naruto', { expr: 'determined', res: 4 }); return cuIn(0, 0, 1.6); } },
  { t: 97.5, build(S) { ENV.redWar(S); C(S, 'obitoAdult', { expr: 'angry', res: 4 }); return cuIn(0, 0, 1.6); } },
  { t: 98.95, build(S) { ENV.redWar(S); const a = C(S, 'narutoKyubi', { x: -1.2, expr: 'angry', pose: 'punch', face: 0 }); const b = C(S, 'obitoAdult', { x: 1.2, expr: 'angry', pose: 'punch', flip: true, face: 0 }); onUpdate(lt => { const k = ease(clamp(lt / 0.35, 0, 1)); a.position.x = -1.2 + 0.7 * k; b.position.x = 1.2 - 0.7 * k; }); ring(S, 0, 1.02, 0.1, 0.35, '#FFD060', 4); impactAt(0.35); flashAt(0.35, 0.4); shakeAt(0.35, 0.6, 0.06); lines(0.7); setBloom(1.0, 0.6, 0.7); return { from: [0, 1.2, 3.2], to: [0, 1.2, 2.8], look: [0, 1.15, 0], fov: 46 }; } },
  { t: 100.2, build(S) { ENV.void(S, { top: '#1A0A00', bottom: '#8A4A08', light: '#FFD090', embers: true }); C(S, 'naruto', { expr: 'angry', res: 4 }); lines(0.9, '255,200,100'); shakeAt(0, 0.4, 0.015); return cuIn(0, 0, 1.5); } },
  { t: 101.5, build(S) { return maskShot(S, { crack: true }); } },
  // ===== LE SACRIFICE
  { t: 102.85, build(S) { ENV.redWar(S); C(S, 'obitoAdult', { expr: 'sad' }); return { from: [0, 1.6, 4.8], to: [0, 1.5, 4.0], look: [0, 1.1, 0], fov: 46 }; } },
  { t: 103.6, build(S) { ENV.redWar(S); C(S, 'obitoAdult', { z: 0.6, expr: 'determined', pose: 'wide' }); C(S, 'naruto', { x: -0.5, z: -0.6, expr: 'shock' }); C(S, 'kakashi', { x: 0.55, z: -0.7, expr: 'shock' }); flashAt(0.3, 0.3); shakeAt(0.3, 0.4, 0.03); lines(0.5, '255,220,200', 0.3, 1.0); return { from: [0, 1.3, 4.4], to: [0, 1.35, 3.6], look: [0, 1.2, 0], fov: 44 }; } },
  { t: 105.6, build(S) { ENV.redWar(S); C(S, 'obitoAdult', { expr: 'peace', res: 4 }); return cu(0, 0, 1.25); } },
  { t: 106.55, build(S) { ENV.redWar(S); const o = C(S, 'obitoAsh', { expr: 'peace' }); fadeOut(o, 0.2, 0.9); particles(S, { n: 400, box: [1.1, 2.2, 0.3], center: [0, 0, 0], color: '#2A2228', size: 0.05, vel: [0.4, 0.5, 0], wobble: 0.3, additive: false, opacity: 0.9 }); return { from: [0, 1.2, 3.0], to: [0, 1.25, 2.6], look: [0, 1.1, 0], fov: 44 }; } },
  // ===== L'AU-DELÀ
  { t: 107.5, build(S) { ENV.whiteLight(S); flashAt(0, 0.4, '255,255,255', 0.7); setBloom(0.6, 0.5, 0.95); return { from: [0, 1.4, 5], to: [0, 1.4, 4.2], look: [0, 2, -8], fov: 48, hand: 0.4 }; } },
  { t: 108.4, build(S) { ENV.whiteLight(S); C(S, 'rinSpirit', { x: 0.3, expr: 'smile', pose: 'reach' }); C(S, 'obitoAdult', { x: -0.9, z: 0.8, back: true }); setBloom(0.6, 0.5, 0.95); return { from: [-0.6, 1.4, 3.6], to: [-0.4, 1.4, 3.0], look: [0.2, 1.3, 0], fov: 44, hand: 0.4 }; } },
  { t: 109.35, build(S) { ENV.whiteLight(S); C(S, 'rinSpirit', { expr: 'smileClosed', res: 4 }); setBloom(0.6, 0.5, 0.95); return cu(0, 0, 1.25); } },
  { t: 110.4, build(S) { ENV.whiteLight(S); C(S, 'obitoKid', { expr: 'peace', res: 4 }); setBloom(0.6, 0.5, 0.95); return cuIn(0, 0, 1.5); } },
  { t: 111.45, build(S) { ENV.whiteLight(S); const o = C(S, 'obitoKid', { x: -0.3, back: true }); const r = C(S, 'rinSpirit', { x: 0.3, back: true }); walk(o, -0.6, 0, 6); walk(r, -0.6, 0, 6); setBloom(0.6, 0.5, 0.95); return { from: [0, 1.3, 3.2], to: [0, 1.4, 3.0], look: [0, 1.2, -4], fov: 46, hand: 0.4 }; } },
  { t: 113.8, build(S) { ENV.forest(S, { mood: 'sunset' }); C(S, 'obitoKid', { expr: 'smile', res: 4 }); setBloom(0.9, 0.6, 0.85); return cu(0, 0, 1.3); } },
  { t: 115.4, build(S) { ENV.forest(S, { mood: 'sunset' }); C(S, 'minato', { x: 0, z: -0.8, h: 2.3, expr: 'smile' }); C(S, 'obitoKid', { x: -0.9, expr: 'smile', pose: 'fist' }); C(S, 'rin', { x: 0.05, z: 0.15, expr: 'smile' }); C(S, 'kakashiKid', { x: 0.95, expr: 'smileClosed' }); fadeEnd(1.2, 0.5); return { from: [0, 1.2, 4.6], to: [0, 1.25, 4.0], look: [0, 1.2, 0], fov: 44, hand: 0.4 }; } },
];
export const END = 117.16;
