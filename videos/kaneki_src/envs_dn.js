// Décors Death Note : Japon moderne, monde des shinigamis, QG, entrepôt…
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, shade, texPlane, canvasTex, onUpdate, rain } from './engine.js';
import { ENV } from './envs.js';

const winTex = (seed, lit = 0.55, base = '#1A1E2C', on = '#FFD9A0') => canvasTex('win' + seed + lit + base, 256, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let y = 12; y < h - 20; y += 34) for (let x = 12; x < w - 20; x += 40) {
    const k = r(); g.fillStyle = k < lit ? (k < lit * 0.3 ? '#BFD8FF' : on) : shade(base, 0.12); g.fillRect(x, y, 26, 20);
  }
});
const metal = (c = '#7A7468') => canvasTex('metal' + c, 256, 256, (g, w, h) => {
  g.fillStyle = c; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) { g.fillStyle = shade(c, x % 32 ? 0.08 : -0.12); g.fillRect(x, 0, 8, h); }
  const r = rng(4); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(80,50,20,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 4 + r() * 10, 2 + r() * 20); }
}, [8, 2]);
const concrete = (c = '#6E6C68') => canvasTex('concrete' + c, 256, 256, (g, w, h) => {
  g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(8);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); }
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
}, [20, 20]);
export const dataTex = (seed, c = '#59C8FF') => canvasTex('data' + seed + c, 512, 320, (g, w, h) => {
  g.fillStyle = '#04101C'; g.fillRect(0, 0, w, h); const r = rng(seed);
  g.strokeStyle = c; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = c;
  for (let y = 30; y < h - 30; y += 22) g.fillRect(24, y, 60 + r() * 300, 8);
  g.beginPath(); g.moveTo(330, 240); for (let x = 330; x < 490; x += 16) g.lineTo(x, 240 - r() * 160); g.stroke();
  g.beginPath(); g.arc(410, 90, 46, 0, 7); g.stroke();
});

function building(S, x, z, w, d, h, seed, night = true) {
  const t = winTex(seed, night ? 0.5 : 0.0, night ? '#1C2030' : '#8A93A6');
  t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 6))); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = night ? new THREE.MeshBasicMaterial({ map: t, color: '#B0B4C8' }) : M.lam('#C8CCD8', t);
  return box(S, w, h, d, m, x, h / 2, z, 0, false);
}
function streetLamp(S, x, z, color = '#FFD9A0') {
  box(S, 0.12, 4.2, 0.12, M.lam('#2A2C34'), x, 2.1, z, 0, false);
  box(S, 0.9, 0.1, 0.12, M.lam('#2A2C34'), x - Math.sign(x) * 0.4, 4.2, z, 0, false);
  glowSprite(S, color, 2.2, x - Math.sign(x) * 0.8, 4.1, z, 0.7);
  const l = new THREE.PointLight(color, 10, 12, 1.5); l.position.set(x - Math.sign(x) * 0.8, 4.0, z); S.add(l);
}
function desk(S, x, z, ry = 0, c = '#B08A5A') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.6), M.lam(c, T.wood(c, shade(c, -0.25), [1, 1]))); top.position.y = 0.76; top.castShadow = top.receiveShadow = true; g.add(top);
  for (const [a, b] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), M.lam('#5A5E68')); l.position.set(a, 0.38, b); g.add(l); }
  return g;
}

Object.assign(ENV, {
  classroom(S, o = {}) {
    const { mood = 'day' } = o;
    setCharTint(mood === 'day' ? '#F2ECE4' : '#E8C8B0');
    lights(S, { hemi: [mood === 'day' ? '#E8F0FF' : '#FFC8A0', '#5A4A3A', 1.0], sun: [mood === 'day' ? '#FFF4E0' : '#FF9A5A', 2.0, [-8, 6, 3]], fog: ['#C8C4BC', 14, 40], shadowSize: 10 });
    ground(S, M.lam('#A07A52', T.wood('#A88058', '#6E4E32', [8, 8])), 40);
    plane(S, 16, 5, M.lam('#E8E2D4', T.plaster('#E6E0D2', [4, 1])), 0, 2.5, -4);
    plane(S, 5, 1.6, M.lam('#2E4A3A'), 0, 1.9, -3.98);
    box(S, 5.1, 0.08, 0.12, M.lam('#8A6A4A'), 0, 1.06, -3.94, 0, false);
    // fenêtres à gauche
    const sk = canvasTex('classsky' + mood, 64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, mood === 'day' ? '#8FB8E8' : '#F07A4A'); gr.addColorStop(1, mood === 'day' ? '#E4EEF8' : '#FFD2A0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    plane(S, 16, 3, new THREE.MeshBasicMaterial({ map: sk }), -4, 2.3, 0, 0, Math.PI / 2);
    for (let z = -4; z <= 6; z += 1.6) box(S, 0.12, 3.2, 0.12, M.lam('#E8E4DC'), -3.96, 2.3, z, 0, false);
    box(S, 0.2, 0.9, 16, M.lam('#E2DCD0'), -3.95, 0.45, 0, 0, true);
    plane(S, 16, 5, M.lam('#E8E2D4', T.plaster('#E6E0D2', [4, 1])), 4, 2.5, 0, 0, -Math.PI / 2);
    for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) desk(S, c * 1.9, -1.6 + r * 1.8);
    particles(S, { n: 120, box: [8, 4, 8], center: [0, 0.3, 0], color: '#FFF2D8', size: 0.03, vel: [0.02, 0.05, 0], wobble: 0.2, opacity: 0.6 });
    return S;
  },
  bedroom(S, o = {}) {
    setCharTint('#E6C8B4');
    lights(S, { hemi: ['#5A6490', '#1A1420', 0.7], sun: null, fog: ['#141420', 8, 26] });
    ground(S, M.lam('#7A5A40', T.wood('#7E5E42', '#4E3828', [6, 6])), 30);
    plane(S, 12, 4, M.lam('#C8C0B4', T.plaster('#C8C0B4', [3, 1])), 0, 2, -3);
    plane(S, 12, 4, M.lam('#BEB6AA', T.plaster('#BEB6AA', [3, 1])), -3.5, 2, 0, 0, Math.PI / 2);
    // fenêtre sur la ville la nuit
    const city = canvasTex('nightcity', 512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0A0E22'); gr.addColorStop(1, '#2A2A50'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const r = rng(12); for (let i = 0; i < 26; i++) { const bw = 20 + r() * 40, bh = 60 + r() * 150, bx = r() * w; g.fillStyle = '#121626'; g.fillRect(bx, h - bh, bw, bh); for (let y = h - bh + 6; y < h; y += 10) for (let x = bx + 4; x < bx + bw - 4; x += 8) if (r() < 0.4) { g.fillStyle = '#FFD890'; g.fillRect(x, y, 4, 5); } }
    });
    plane(S, 2.4, 1.5, new THREE.MeshBasicMaterial({ map: city }), 1.2, 1.9, -2.98);
    box(S, 2.6, 0.12, 0.1, M.lam('#2A2420'), 1.2, 2.68, -2.95, 0, false); box(S, 2.6, 0.12, 0.1, M.lam('#2A2420'), 1.2, 1.12, -2.95, 0, false);
    box(S, 0.08, 1.6, 0.1, M.lam('#2A2420'), 1.2, 1.9, -2.95, 0, false);
    // bureau + lampe
    desk(S, -1.4, -2.4, 0, '#5A4030');
    box(S, 0.06, 0.5, 0.06, M.lam('#2A2A2E'), -1.75, 1.04, -2.5, 0, false);
    glowSprite(S, '#FFD08A', 1.2, -1.75, 1.3, -2.45, 0.9);
    const l = new THREE.PointLight('#FFC070', 9, 6, 1.4); l.position.set(-1.6, 1.4, -2.0); l.castShadow = true; S.add(l);
    // lit
    box(S, 1.4, 0.45, 2.2, M.lam('#3A4A6A'), 2.6, 0.225, -1.2, 0, true); box(S, 1.4, 0.18, 0.5, M.lam('#E8E4DC'), 2.6, 0.54, -2.1, 0, true);
    // étagère
    box(S, 0.4, 2.2, 1.6, M.lam('#4A3424'), -3.2, 1.1, -1.4, 0, true);
    const r = rng(3); for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) box(S, 0.3, 0.38, 0.12, M.lam(['#8A2A2A', '#2A4A8A', '#E8D8B0', '#2A6A4A'][Math.floor(r() * 4)]), -3.15, 0.3 + k * 0.52, -2.0 + i * 0.22, 0, false);
    const blue = new THREE.PointLight('#6A88FF', 4, 8, 1.4); blue.position.set(1.2, 2.0, -1.5); S.add(blue);
    particles(S, { n: 80, box: [6, 3, 5], center: [0, 0.3, -0.5], color: '#FFE2B0', size: 0.03, vel: [0.02, 0.05, 0], wobble: 0.2, opacity: 0.5 });
    return S;
  },
  city(S, o = {}) {
    const { night = true, rainy = false, screens = null, sunset = false } = o;
    setCharTint(night ? (rainy ? '#A8B0CA' : '#C4C4DA') : sunset ? '#F2CBB0' : '#ECE8E2');
    if (night) { sky(S, '#070A18', rainy ? '#2A3042' : '#2A2850'); if (!rainy) stars(S, 200); }
    else sky(S, sunset ? '#E06A40' : '#7FB0E8', sunset ? '#FFD2A0' : '#DCEBFA');
    lights(S, { hemi: night ? ['#6A78B0', '#1A1420', 0.9] : ['#FFF0DC', '#5A4A3A', 1.1], sun: night ? ['#8AA0E0', 0.6, [6, 12, -8]] : [sunset ? '#FFA060' : '#FFF4E0', 2.0, [8, 10, 4]], fog: [night ? (rainy ? '#202838' : '#141830') : (sunset ? '#E8A07A' : '#C9DCEC'), 14, 70], shadowSize: 18 });
    ground(S, M.lam(night ? '#3A3C46' : '#6E707A', concrete(night ? '#3E4048' : '#7A7C84')));
    for (let z = 8; z > -60; z -= 4) { plane(S, 0.15, 1.6, M.emis('#E8E8E0', night ? 0.5 : 0.9), 0, 0.012, z, -Math.PI / 2); }
    box(S, 3, 0.15, 140, M.lam('#8A8A90', concrete('#8E8E94')), -4.5, 0.075, -30, 0, false); box(S, 3, 0.15, 140, M.lam('#8A8A90', concrete('#8E8E94')), 4.5, 0.075, -30, 0, false);
    const r = rng(7);
    for (let i = 0; i < 12; i++) {
      const z = 4 - i * 6;
      building(S, -9, z, 6, 5.5, 8 + r() * 18, i * 3 + 1, night);
      building(S, 9, z - 2, 6, 5.5, 8 + r() * 18, i * 3 + 2, night);
      if (i % 2 === 0 && i < 8) { streetLamp(S, -3.2, z); streetLamp(S, 3.2, z - 3); }
    }
    if (screens) {
      for (const [x, y, z, ry] of [[-5.9, 7, -8, Math.PI / 2], [5.9, 9, -16, -Math.PI / 2], [-5.9, 10, -26, Math.PI / 2]]) {
        texPlane(S, 'scr' + screens, 5, 3, (g, w, h) => { g.fillStyle = '#100004'; g.fillRect(0, 0, w, h); g.font = '900 220px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#FF2030'; g.shadowBlur = 40; g.fillStyle = '#FF3040'; g.fillText(screens, w / 2, h / 2); }, { x, y, z, ry, pw: 1024, ph: 614, fog: false });
        glowSprite(S, '#FF2030', 8, x + Math.sign(-x) * 0.3, y, z, 0.35);
      }
    }
    if (rainy) rain(S, { center: [0, 0, 0] });
    return S;
  },
  shinigami(S) {
    setCharTint('#C8C4D4');
    sky(S, '#120E1C', '#5A5468', '#2A2438');
    lights(S, { hemi: ['#A8A0C0', '#1A1620', 0.9], sun: ['#D8D0F0', 1.0, [-6, 10, -6]], fog: ['#3A3448', 10, 55], shadowSize: 16 });
    ground(S, M.lam('#6A6470', T.dirt('#6A6474', [10, 10])));
    const r = rng(17);
    for (let i = 0; i < 30; i++) { const s = 0.4 + r() * 1.6; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M.std('#4E4858')); m.position.set((r() - 0.5) * 40, s * 0.4, -4 - r() * 40); m.rotation.set(r(), r(), r()); m.castShadow = true; S.add(m); }
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 6), M.lam('#E8E2D0')); m.position.set((r() - 0.5) * 12, 0.05, (r() - 0.5) * 8 - 2); m.rotation.set(Math.PI / 2, 0, r() * 3); S.add(m);
      if (i % 3 === 0) { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), M.lam('#E8E2D0')); sk.position.set(m.position.x + 0.3, 0.14, m.position.z); S.add(sk); } }
    for (const [x, z] of [[-5, -8], [6, -12], [-10, -18]]) { const tr = new THREE.Group(); tr.position.set(x, 0, z); S.add(tr);
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4, 6), M.lam('#2A2430')); tk.position.y = 2; tr.add(tk);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.6, 5), M.lam('#2A2430')); b.position.set(0, 2.5 + k * 0.4, 0); b.rotation.z = (k % 2 ? 1 : -1) * 0.9; b.position.x = (k % 2 ? -0.5 : 0.5); tr.add(b); } }
    particles(S, { n: 260, box: [16, 7, 14], center: [0, 0, -3], color: '#D8D0E8', size: 0.05, vel: [0.2, 0.05, 0], wobble: 0.5, opacity: 0.6 });
    return S;
  },
  studio(S) {
    setCharTint('#ECE6E2');
    lights(S, { hemi: ['#C8D4FF', '#20202A', 1.0], sun: ['#FFFFFF', 1.4, [2, 6, 6]], fog: ['#0A1024', 10, 40], shadowSize: 8 });
    ground(S, new THREE.MeshStandardMaterial({ color: '#1A2240', roughness: 0.3, metalness: 0.4 }), 40);
    plane(S, 14, 6, M.emis('#1E3A8A', 0.9, canvasTex('studiobg', 512, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 1.5); gr.addColorStop(0, '#5A8AFF'); gr.addColorStop(1, '#0A1440'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } })), 0, 3, -3);
    box(S, 2.2, 0.9, 0.8, M.lam('#D8DCE8'), 0, 0.45, -0.6, 0, true);
    box(S, 2.3, 0.08, 0.9, M.lam('#2A4AA0'), 0, 0.92, -0.6, 0, false);
    for (const x of [-3, 3]) { glowSprite(S, '#FFFFFF', 2, x, 4.5, 1, 0.8); }
    return S;
  },
  hall(S) {
    setCharTint('#F0E8DE');
    lights(S, { hemi: ['#FFF4E4', '#5A4A3A', 1.1], sun: ['#FFF0D8', 1.8, [-6, 8, 4]], fog: ['#D8CCB8', 12, 40], shadowSize: 12 });
    ground(S, M.lam('#8A6A4A', T.wood('#8E6E4E', '#5E4632', [8, 8])), 60);
    for (let r = 0; r < 6; r++) { const y = r * 0.35, z = -1 - r * 1.3;
      box(S, 14, y + 0.01, 1.3, M.lam('#7A5A3E', T.wood('#7E5E42', '#4E3828', [8, 1])), 0, y / 2, z, 0, true);
      box(S, 12, 0.08, 0.5, M.lam('#B08A5A', T.wood('#B08A5A', '#7A5A3A', [8, 1])), 0, y + 0.78, z + 0.3, 0, true);
      box(S, 12, 0.7, 0.06, M.lam('#8A6A48'), 0, y + 0.4, z + 0.55, 0, false); }
    plane(S, 20, 8, M.lam('#E8E0D0', T.plaster('#E6DECE', [4, 2])), 0, 3, -9);
    plane(S, 20, 8, M.emis('#FFF4DC', 0.85, canvasTex('hallwin', 256, 256, (g, w, h) => { g.fillStyle = '#FFF4DC'; g.fillRect(0, 0, w, h); g.fillStyle = '#6A5A48'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 8, h); g.fillRect(0, h / 2, w, 8); }, [5, 1])), -7, 4, -2, 0, Math.PI / 2);
    particles(S, { n: 160, box: [10, 5, 10], center: [0, 0.3, -3], color: '#FFF2D8', size: 0.03, vel: [0.02, 0.05, 0], wobble: 0.2, opacity: 0.6 });
    return S;
  },
  hq(S, o = {}) {
    const { mood = 'blue' } = o;
    setCharTint(mood === 'blue' ? '#B8C8E8' : '#D8B0B0');
    lights(S, { hemi: [mood === 'blue' ? '#5A7AC0' : '#A05050', '#0A0A12', 0.8], sun: null, fog: ['#060A14', 8, 30] });
    ground(S, new THREE.MeshStandardMaterial({ color: '#141822', roughness: 0.4, metalness: 0.5 }), 40);
    plane(S, 16, 6, M.lam('#1A1E2A'), 0, 3, -3.5);
    const r = rng(5);
    for (let row = 0; row < 3; row++) for (let i = -3; i <= 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshBasicMaterial({ map: dataTex(row * 10 + i + 20, r() > 0.8 ? '#FF5A5A' : '#59C8FF'), color: '#C8D8FF' }));
      m.position.set(i * 1.45, 1.4 + row * 0.95, -3.4 + Math.abs(i) * 0.12); m.rotation.y = -i * 0.08; S.add(m);
    }
    const sc = new THREE.PointLight('#59A8FF', 16, 9, 1.4); sc.position.set(0, 2.2, -2); S.add(sc);
    box(S, 6, 0.08, 1.2, M.lam('#2A2E3A'), 0, 0.78, -2.3, 0, true);
    particles(S, { n: 80, box: [8, 3, 4], center: [0, 0.4, -1], color: '#9AD0FF', size: 0.03, vel: [0.02, 0.04, 0], wobble: 0.2, opacity: 0.5 });
    return S;
  },
  warehouse(S, o = {}) {
    const { dark = false } = o;
    setCharTint(dark ? '#B8A890' : '#E8D8B8');
    lights(S, { hemi: ['#D8C8A0', '#2A2218', dark ? 0.6 : 0.9], sun: ['#FFE0A0', dark ? 1.2 : 2.2, [-6, 12, 2]], fog: ['#3A3020', 10, 40], shadowSize: 14 });
    ground(S, M.lam('#8A8478', concrete('#8A8478')), 60);
    plane(S, 24, 10, M.lam('#9A8E70', metal('#A89A70')), 0, 5, -8);
    plane(S, 30, 10, M.lam('#8E8466', metal('#9A8E68')), -7, 5, 0, 0, Math.PI / 2);
    plane(S, 30, 10, M.lam('#8E8466', metal('#9A8E68')), 7, 5, 0, 0, -Math.PI / 2);
    // fenêtres hautes + rayons de lumière
    for (const x of [-4, 0, 4]) {
      plane(S, 2, 1, M.emis('#FFF0C0', 1.4), x, 8, -7.95);
      const beam = texPlane(S, 'beam', 2.4, 10, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,190,0.55)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { x, y: 4, z: -5, rx: 0.55, additive: true, pw: 128, ph: 512 });
      beam.material.depthWrite = false;
    }
    const r = rng(9);
    for (let i = 0; i < 9; i++) { const s = 0.8 + r() * 0.7; box(S, s, s, s, M.lam('#8A6A3E', T.wood('#9A7A4A', '#5A4024', [1, 1])), (r() > 0.5 ? -1 : 1) * (3.5 + r() * 2.5), s / 2, -1 - r() * 6, r(), true); }
    box(S, 16, 0.3, 0.3, M.lam('#3A3630'), 0, 9, -3, 0, false); box(S, 16, 0.3, 0.3, M.lam('#3A3630'), 0, 9, 2, 0, false);
    particles(S, { n: 260, box: [12, 8, 10], center: [0, 0, -3], color: '#FFE8B0', size: 0.04, vel: [0.04, 0.04, 0], wobble: 0.3, opacity: 0.7 });
    return S;
  },
  stairs(S) {
    setCharTint('#F0B890');
    sky(S, '#3A1A30', '#FF9A50', '#D0503A');
    lights(S, { hemi: ['#FFB080', '#2A1418', 0.9], sun: ['#FF9A50', 2.4, [-10, 4, -6]], fog: ['#C8603A', 14, 60], shadowSize: 12 });
    ground(S, M.lam('#7A6A60', concrete('#7A6A60')), 80);
    plane(S, 30, 12, M.lam('#8A7060', metal('#8A7464')), 0, 6, -4);
    const stM = M.lam('#4A4A52');
    for (let i = 0; i < 14; i++) box(S, 1.6, 0.08, 0.36, stM, 1.2, 0.25 + i * 0.3, -1 - i * 0.2, 0, true);
    box(S, 0.06, 5, 0.06, stM, 0.42, 2.5, -2.2, 0, false); box(S, 0.06, 5, 0.06, stM, 1.98, 2.5, -2.2, 0, false);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 3.6), stM); rail.position.set(1.98, 3.2, -2.3); rail.rotation.x = 0.98; S.add(rail);
    particles(S, { n: 140, box: [12, 6, 10], center: [0, 0, -2], color: '#FFD0A0', size: 0.05, vel: [0.05, 0.05, 0], wobble: 0.3, opacity: 0.7 });
    return S;
  },
  rooftop(S) {
    setCharTint('#9AA6C8');
    sky(S, '#0A0E1A', '#2A3248');
    lights(S, { hemi: ['#5A6A98', '#10101A', 0.8], sun: ['#9AB0D8', 0.8, [6, 12, -6]], fog: ['#1A2030', 10, 60], shadowSize: 12 });
    ground(S, new THREE.MeshStandardMaterial({ color: '#3A3E4A', roughness: 0.15, metalness: 0.5 }), 30);
    for (let x = -8; x <= 8; x += 1) box(S, 0.05, 1.1, 0.05, M.lam('#5A5E6A'), x, 0.55, -5, 0, false);
    box(S, 16, 0.06, 0.06, M.lam('#5A5E6A'), 0, 1.1, -5, 0, false);
    for (let i = 0; i < 18; i++) building(S, -30 + i * 3.6, -30 - (i % 3) * 6, 3, 3, 6 + (i * 7) % 16, 50 + i, true);
    rain(S, { center: [0, 0, 0] });
    return S;
  },
});
export { ENV };
