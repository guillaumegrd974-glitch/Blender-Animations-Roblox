// Décors Tokyo Ghoul : café Anteiku, ruelle, chantier, hôpital, cuisine, salle de torture, champ de lys
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, shade, texPlane, canvasTex, onUpdate, rain } from './engine.js';
import { ENV } from './envs_dn.js';

const concrete = (c = '#6E6C68') => canvasTex('tgconc' + c, 256, 256, (g, w, h) => {
  g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(8);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); }
}, [20, 20]);
const brick = (c = '#5A3A34', rep = [6, 3]) => canvasTex('brick' + c + rep, 256, 256, (g, w, h) => {
  g.fillStyle = shade(c, -0.35); g.fillRect(0, 0, w, h); const r = rng(5);
  for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = (row % 2) * -32; x < w; x += 64) { g.fillStyle = shade(c, (r() - 0.5) * 0.2); g.fillRect(x + 2, y + 2, 60, 28); }
}, rep);
const neonSign = (txt, col) => (g, w, h) => {
  g.fillStyle = '#0A0A10'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 8; g.shadowColor = col; g.shadowBlur = 30; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = col; g.font = `900 ${Math.round(h * 0.42)}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4);
};
function pendant(S, x, y, z, color = '#FFC070') {
  box(S, 0.02, 1.2, 0.02, M.lam('#1A1410'), x, y + 0.6, z, 0, false);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 16, 1, true), M.lam('#2A2018', null, { side: THREE.DoubleSide })); sh.position.set(x, y, z); S.add(sh);
  glowSprite(S, color, 0.9, x, y - 0.1, z, 0.9);
  const l = new THREE.PointLight(color, 6, 6, 1.5); l.position.set(x, y - 0.2, z); S.add(l);
}
export function cup(S, x, y, z, s = 1) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.04 * s, 0.08 * s, 16), M.lam('#F4F0E8')); c.position.set(x, y + 0.04 * s, z); S.add(c);
  const co = new THREE.Mesh(new THREE.CircleGeometry(0.05 * s, 16), M.lam('#3A2010')); co.rotation.x = -Math.PI / 2; co.position.set(x, y + 0.079 * s, z); S.add(co);
  const sa = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 0.01 * s, 20), M.lam('#ECE6DA')); sa.position.set(x, y + 0.005, z); S.add(sa);
  particles(S, { n: 30, box: [0.08 * s, 0.35 * s, 0.08 * s], center: [x, y + 0.1 * s, z], color: '#FFFFFF', size: 0.03 * s, vel: [0, 0.12, 0], wobble: 0.02, opacity: 0.35 });
  return c;
}
export function beam(S, x, y, z, ry = 0, len = 4) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g);
  const mat = M.std('#B0582A', null, { metalness: 0.4, roughness: 0.6 });
  for (const dy of [-0.14, 0.14]) { const f = new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, 0.22), mat); f.position.y = dy; f.castShadow = true; g.add(f); }
  const web = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, 0.03), mat); web.castShadow = true; g.add(web);
  return g;
}
function lilyTex() {
  return canvasTex('lily', 128, 128, (g, w, h) => {
    g.translate(64, 70);
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.fillStyle = i % 2 ? '#F4F4F8' : '#FFFFFF'; g.strokeStyle = '#B8B8C8'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -26, 11, 28, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = '#E8C040'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i) * 7, Math.sin(i) * 7, 3, 0, 7); g.fill(); }
  });
}

Object.assign(ENV, {
  cafe(S, o = {}) {
    const { night = false, books = false } = o;
    setCharTint(night ? '#E8C8A8' : '#F4DCC4');
    lights(S, { hemi: ['#FFD8A8', '#3A2418', night ? 0.6 : 0.9], sun: ['#FFE0B0', night ? 0.6 : 1.4, [-5, 6, 5]], fog: ['#2A1A10', 9, 30], shadowSize: 10 });
    ground(S, M.lam('#6A4A30', T.wood('#6E4C32', '#4A3020', [8, 8])), 40);
    plane(S, 14, 5, M.lam('#7A5A40', T.wood('#7E5A3E', '#5A3E28', [6, 1])), 0, 2.5, -3.2);
    // grande fenêtre à gauche
    const win = canvasTex('cafewin' + night, 256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#101830' : '#A8C8E8'); gr.addColorStop(1, night ? '#2A3050' : '#F0E8D8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3A2818'; g.fillRect(0, h / 2 - 4, w, 8); g.fillRect(w / 2 - 4, 0, 8, h); });
    plane(S, 14, 5, M.lam('#7A5A40', T.wood('#7E5A3E', '#5A3E28', [6, 1])), -4, 2.5, 0, 0, Math.PI / 2);
    plane(S, 3, 2.2, new THREE.MeshBasicMaterial({ map: win }), -3.98, 1.9, -0.5, 0, Math.PI / 2);
    // étagères avec tasses / livres
    for (const y of [1.5, 2.2, 2.9]) {
      box(S, 4.4, 0.05, 0.3, M.lam('#4A3020'), 0.6, y, -3.05, 0, false);
      const r = rng(Math.round(y * 10));
      for (let i = 0; i < 12; i++) {
        if (books) { const bh = 0.25 + r() * 0.12; box(S, 0.08, bh, 0.22, M.lam(['#8A2A2A', '#2A4A6A', '#3A5A3A', '#C8A060', '#5A3A6A'][i % 5]), -1.4 + i * 0.32 + r() * 0.05, y + bh / 2 + 0.025, -3.05, 0, false); }
        else if (i % 2 === 0) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12), M.lam(i % 4 ? '#F2ECE0' : '#C89060')); c.position.set(-1.3 + i * 0.34, y + 0.075, -3.05); S.add(c); }
      }
    }
    // comptoir
    box(S, 4.6, 1.0, 0.7, M.lam('#5A3A24', T.wood('#5E3E28', '#3A2416', [4, 1])), 0.6, 0.5, -1.9, 0, true);
    box(S, 4.8, 0.06, 0.8, M.lam('#2A1A10'), 0.6, 1.03, -1.9, 0, false);
    for (const x of [-0.6, 0.6, 1.8]) cup(S, x, 1.06, -1.75);
    for (const x of [-1.2, 0.6, 2.4]) pendant(S, x, 2.7, -1.2);
    particles(S, { n: 120, box: [8, 3, 5], center: [0, 0.3, -1], color: '#FFE0B0', size: 0.03, vel: [0.02, 0.04, 0], wobble: 0.2, opacity: 0.6 });
    return S;
  },
  alley(S, o = {}) {
    const { rainy = false, red = false } = o;
    setCharTint(red ? '#F2D4D4' : '#C8C4DC');
    sky(S, '#05060E', '#1A1830');
    lights(S, { hemi: [red ? '#A04050' : '#5A5A90', '#08060A', 0.7], sun: ['#8090C0', 0.4, [4, 12, -4]], fog: ['#0A0A16', 6, 26], shadowSize: 10 });
    ground(S, new THREE.MeshStandardMaterial({ color: '#2A2A32', roughness: 0.25, metalness: 0.4, map: concrete('#3A3A42') }), 60);
    plane(S, 40, 9, M.lam('#4A3A38', brick('#5A3E38', [12, 3])), -1.8, 4.5, -10, 0, Math.PI / 2);
    plane(S, 40, 9, M.lam('#3E3A40', brick('#4A4248', [12, 3])), 1.8, 4.5, -10, 0, -Math.PI / 2);
    const signs = [['BAR', '#FF3A6A', -1.78, 3.2, -3, Math.PI / 2], ['20区', '#3AD0FF', 1.78, 3.6, -6, -Math.PI / 2], ['夜', '#FF8A2A', -1.78, 3.0, -9, Math.PI / 2]];
    for (const [t, c, x, y, z, ry] of signs) { texPlane(S, 'sign' + t, 1.2, 0.6, neonSign(t, c), { x, y, z, ry, pw: 256, ph: 128, fog: false }); glowSprite(S, c, 2.4, x + Math.sign(-x) * 0.3, y, z, 0.35); const l = new THREE.PointLight(c, 4, 5, 1.6); l.position.set(x + Math.sign(-x) * 0.5, y, z); S.add(l); }
    // poubelles, tuyaux
    box(S, 0.6, 0.7, 0.5, M.lam('#2A3A30'), -1.3, 0.35, -2.2, 0.1, true); box(S, 0.5, 0.6, 0.4, M.lam('#3A3A44'), 1.35, 0.3, -4, -0.1, true);
    for (const x of [-1.7, 1.7]) box(S, 0.06, 9, 0.06, M.lam('#2A2A30'), x, 4.5, -1.5, 0, false);
    const l = new THREE.PointLight('#FFD8A0', 8, 8, 1.5); l.position.set(0, 3.2, -1); S.add(l); glowSprite(S, '#FFD8A0', 1.2, 0, 3.4, -1, 0.7);
    if (rainy) rain(S, { center: [0, 0, -2], area: [5, 10, 14] });
    particles(S, { n: 80, box: [4, 4, 10], center: [0, 0.3, -3], color: '#C8C8FF', size: 0.03, vel: [0.01, 0.03, 0], wobble: 0.2, opacity: 0.4 });
    return S;
  },
  construction(S) {
    setCharTint('#B8BCD8');
    sky(S, '#05060E', '#2A2A48'); stars(S, 150);
    lights(S, { hemi: ['#6A70A0', '#0A0810', 0.7], sun: ['#A0B0E0', 0.7, [5, 12, 4]], fog: ['#101424', 10, 50], shadowSize: 12 });
    ground(S, M.lam('#4A4440', T.dirt('#4E4640', [10, 10])), 80);
    // échafaudage
    const sc = M.lam('#8A8070');
    for (let x = -4; x <= 4; x += 2) for (const z of [-4, -5.5]) box(S, 0.08, 12, 0.08, sc, x, 6, z, 0, false);
    for (let y = 2; y < 12; y += 2.4) { box(S, 8.2, 0.08, 0.08, sc, 0, y, -4, 0, false); box(S, 8.2, 0.08, 0.08, sc, 0, y, -5.5, 0, false); box(S, 8.2, 0.05, 1.5, M.lam('#6A5A40'), 0, y, -4.75, 0, true); }
    // grue
    box(S, 0.5, 20, 0.5, M.lam('#C8A030'), 6, 10, -9, 0, false); box(S, 16, 0.5, 0.5, M.lam('#C8A030'), 2, 19.8, -9, 0, false);
    beam(S, -1.5, 0.15, -2.4, 0.4, 3.6); beam(S, -1.3, 0.45, -2.5, 0.35, 3.6);
    // barrière
    for (let x = -5; x <= 5; x += 1.25) box(S, 1.15, 0.9, 0.05, M.lam(x % 2.5 ? '#E8E8E8' : '#D02020'), x, 0.45, 1.5, 0, false);
    const l = new THREE.PointLight('#FFC870', 10, 12, 1.4); l.position.set(3, 4, -2); S.add(l); glowSprite(S, '#FFC870', 1.6, 3, 4.2, -2.5, 0.8);
    particles(S, { n: 160, box: [12, 6, 10], center: [0, 0, -2], color: '#D8C8B0', size: 0.04, vel: [0.04, 0.02, 0], wobble: 0.3, opacity: 0.5 });
    return S;
  },
  hospital(S, o = {}) {
    setCharTint('#D8E4F0');
    lights(S, { hemi: ['#D8ECFF', '#405060', 1.0], sun: ['#E8F4FF', 1.2, [3, 8, 4]], fog: ['#B8C8D8', 8, 30], shadowSize: 8 });
    ground(S, M.lam('#B8C4C8', concrete('#C0CCD0')), 30);
    plane(S, 14, 5, M.lam('#D8E4E8', T.plaster('#D8E4E8', [4, 1])), 0, 2.5, -3);
    plane(S, 14, 5, M.lam('#CCD8DC', T.plaster('#CCD8DC', [4, 1])), -3.5, 2.5, 0, 0, Math.PI / 2);
    // rideau
    plane(S, 2.4, 2.6, M.lam('#A8C8C0'), 2.4, 1.6, -1.5, 0, -0.6);
    // lit
    box(S, 1.1, 0.5, 2.2, M.lam('#E8ECF0'), 0, 0.45, -1.2, 0, true); box(S, 1.1, 0.8, 0.08, M.lam('#9AA8B4'), 0, 0.8, -2.3, 0, true);
    // moniteur
    box(S, 0.04, 1.4, 0.04, M.lam('#606A74'), 1.0, 0.7, -2.2, 0, false);
    texPlane(S, 'ecg', 0.6, 0.42, (g, w, h) => { g.fillStyle = '#04120C'; g.fillRect(0, 0, w, h); }, { x: 1.0, y: 1.6, z: -2.15, pw: 256, ph: 180 });
    const ecg = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex('ecgline', 512, 256, (g, w, h) => { g.strokeStyle = '#40FF90'; g.lineWidth = 6; g.shadowColor = '#40FF90'; g.shadowBlur = 12; g.beginPath(); g.moveTo(0, h / 2); for (let x = 0; x < w; x += 128) { g.lineTo(x + 50, h / 2); g.lineTo(x + 60, h * 0.15); g.lineTo(x + 72, h * 0.85); g.lineTo(x + 82, h / 2); g.lineTo(x + 128, h / 2); } g.stroke(); }), transparent: true, blending: THREE.AdditiveBlending }));
    ecg.position.set(1.0, 1.6, -2.14); S.add(ecg); onUpdate(lt => { ecg.material.map.offset.x = (lt * 0.4) % 1; ecg.material.map.wrapS = THREE.RepeatWrapping; });
    glowSprite(S, '#40FF90', 0.8, 1.0, 1.6, -2.1, 0.25);
    return S;
  },
  kitchen(S) {
    setCharTint('#A8B0CC');
    lights(S, { hemi: ['#4A5070', '#0A0808', 0.6], sun: null, fog: ['#0A0A12', 6, 20] });
    ground(S, M.lam('#5A5048', T.wood('#5E5248', '#3A322A', [6, 6])), 30);
    plane(S, 12, 4, M.lam('#6A6A70', T.plaster('#6A6A70', [3, 1])), 0, 2, -2.5);
    box(S, 1.6, 0.06, 1.0, M.lam('#6A4A30'), 0, 0.76, -0.4, 0, true);
    for (const [a, b] of [[-0.7, -0.8], [0.7, -0.8], [-0.7, 0], [0.7, 0]]) box(S, 0.06, 0.76, 0.06, M.lam('#3A2A1A'), a, 0.38, b, 0, false);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.02, 24), M.lam('#F0EEE8')); plate.position.set(0, 0.8, -0.3); S.add(plate);
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.lam(['#C89050', '#E8E0C0', '#5A8A3A'][i])); f.position.set(-0.07 + i * 0.07, 0.84, -0.3); S.add(f); }
    // frigo ouvert : lumière froide
    box(S, 0.8, 1.8, 0.7, M.lam('#C8CCD0'), 1.8, 0.9, -1.8, -0.3, true);
    const l = new THREE.PointLight('#C8E0FF', 10, 6, 1.4); l.position.set(1.3, 1.1, -1.0); S.add(l); glowSprite(S, '#D8ECFF', 1.6, 1.5, 1.0, -1.4, 0.5);
    return S;
  },
  torture(S, o = {}) {
    const { red = false } = o;
    setCharTint(red ? '#F2D0CC' : '#D0CCC8');
    lights(S, { hemi: [red ? '#80202A' : '#4A4A58', '#050505', 0.45], sun: null, fog: ['#030304', 5, 16] });
    const chk = canvasTex('checker', 256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#141414' : '#E8E4DC'; g.fillRect(x * 32, y * 32, 32, 32); } }, [6, 6]);
    ground(S, M.lam('#B0ACA4', chk), 24);
    plane(S, 14, 6, M.lam('#1A1818', concrete('#262424')), 0, 3, -3);
    // chaînes qui pendent
    for (const x of [-1.6, -0.9, 1.1, 1.8]) { for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), M.std('#8A8A90', null, { metalness: 0.8, roughness: 0.4 })); r.position.set(x, 4.0 - i * 0.09, -2.2); r.rotation.y = i % 2 ? Math.PI / 2 : 0; S.add(r); } }
    // lampe unique
    box(S, 0.02, 1.4, 0.02, M.lam('#1A1A1A'), 0, 3.6, 0, 0, false);
    glowSprite(S, '#FFF0D0', 1.2, 0, 2.85, 0, 0.9);
    const sp = new THREE.SpotLight(red ? '#FF8070' : '#FFF0D0', 40, 8, 0.6, 0.5, 1.3); sp.position.set(0, 2.9, 0); sp.target.position.set(0, 0, 0); sp.castShadow = true; S.add(sp); S.add(sp.target);
    if (red) { const l = new THREE.PointLight('#FF2030', 8, 8, 1.4); l.position.set(0, 1.5, -1.5); S.add(l); }
    particles(S, { n: 60, box: [4, 3, 4], center: [0, 0.3, 0], color: '#FFF0D0', size: 0.025, vel: [0.01, 0.03, 0], wobble: 0.15, opacity: 0.5 });
    return S;
  },
  chair(S, x = 0, z = 0) {
    const m = M.lam('#2A2420');
    box(S, 0.6, 0.06, 0.55, m, x, 0.5, z, 0, true); box(S, 0.6, 0.8, 0.06, m, x, 0.9, z - 0.26, 0, true);
    for (const [a, b] of [[-0.27, -0.24], [0.27, -0.24], [-0.27, 0.24], [0.27, 0.24]]) box(S, 0.05, 0.5, 0.05, m, x + a, 0.25, z + b, 0, true);
  },
  lilies(S) {
    setCharTint('#F4F0F4');
    sky(S, '#C8D0E8', '#F8F4F8');
    lights(S, { hemi: ['#FFFFFF', '#8A9AA0', 1.3], sun: ['#FFFFFF', 1.2, [4, 10, 6]], fog: ['#ECEAF2', 8, 40], shadowSize: 10 });
    ground(S, M.lam('#8AA88A', T.grass('#7E9E80', [12, 12])), 80);
    const geo = new THREE.PlaneGeometry(0.34, 0.34); const mat = new THREE.MeshBasicMaterial({ map: lilyTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: '#F8F8FF' });
    const r = rng(21);
    for (let i = 0; i < 700; i++) {
      const m = new THREE.Mesh(geo, mat); const x = (r() - 0.5) * 16, z = 2.5 - r() * 22; if (Math.abs(x) < 0.35 && z > -0.6 && z < 0.6) continue;
      m.position.set(x, 0.25 + r() * 0.35, z); m.rotation.set(-0.9 - r() * 0.4, (r() - 0.5) * 0.6, r() * 3); S.add(m);
    }
    particles(S, { n: 160, box: [10, 5, 10], center: [0, 0, -2], color: '#FFFFFF', size: 0.07, vel: [0.1, -0.1, 0], wobble: 0.4, tex: 'petal', additive: false, opacity: 0.9 });
    return S;
  },
});
export { ENV };
