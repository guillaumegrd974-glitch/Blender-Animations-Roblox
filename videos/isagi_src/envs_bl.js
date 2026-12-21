// Décors Blue Lock (Isagi) : terrain de lycée, stade, bâtiment Blue Lock, salle d'entraînement, chambre, échiquier
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, canvasTex, texPlane, clamp, ease } from './engine.js';
import { ENV, rockMesh, cabin } from './envs_tk.js';

// pelouse rayée avec lignes blanches
const grassTex = (c1, c2) => canvasTex('grass' + c1 + c2, 512, 512, (g, w, h) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(0, i * h / 8, w, h / 8); }
  const r = rng(5); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 3); }
}, [1, 6]);
export function ballTex() {
  return canvasTex('ballTex', 512, 256, (g, w, h) => {
    g.fillStyle = '#F6F6F4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#141418';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = (i + (j % 2) * 0.5) * w / 6 + 20, y = 40 + j * 88; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); } g.closePath(); g.fill(); }
  });
}
export function ball(S, x = 0, y = 0.11, z = 0, r = 0.11, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshLambertMaterial({ map: ballTex() }));
  m.position.set(x, y, z); m.castShadow = true; S.add(m);
  if (o.spin !== false) onUpdate(lt => { m.rotation.x = lt * (o.spinSpeed || 6); m.rotation.z = lt * 1.3; });
  if (o.glow) glowSprite(S, o.glow, r * 8, x, y, z - 0.01, 0.6);
  return m;
}
export function goal(S, x = 0, z = -10, ry = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const W2 = 7.32, H2 = 2.44, white = M.lam('#F4F4F4');
  for (const xx of [-W2 / 2, W2 / 2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, H2, 8), white); p.position.set(xx, H2 / 2, 0); p.castShadow = true; g.add(p); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, W2, 8), white); bar.rotation.z = Math.PI / 2; bar.position.y = H2; g.add(bar);
  const netT = canvasTex('net', 256, 256, (c, w, h) => { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; for (let i = 0; i <= w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, [6, 3]);
  const netM = new THREE.MeshBasicMaterial({ map: netT, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W2, H2), netM); back.position.set(0, H2 / 2, -1.6); g.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W2, 1.6), netM); top.rotation.x = Math.PI / 2; top.position.set(0, H2, -0.8); g.add(top);
  for (const xx of [-W2 / 2, W2 / 2]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.6, H2), netM); sd.rotation.y = Math.PI / 2; sd.position.set(xx, H2 / 2, -0.8); g.add(sd); }
  g.userData.net = back;
  if (o.shake) onUpdate(lt => { const k = lt - o.shake; back.position.z = -1.6 - (k > 0 && k < 0.6 ? Math.sin(k * 30) * 0.35 * (1 - k / 0.6) : 0); });
  return g;
}
function lineMat() { return new THREE.MeshBasicMaterial({ color: '#F4F4F0', toneMapped: true }); }
function pitchLines(S, zGoal = -10) {
  const lm = lineMat();
  const L = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); S.add(m); };
  L(60, 0.12, 0, zGoal); // ligne de but
  L(40.3, 0.12, 0, zGoal + 16.5); L(0.12, 16.5, -20.15, zGoal + 8.25); L(0.12, 16.5, 20.15, zGoal + 8.25);
  L(18.3, 0.12, 0, zGoal + 5.5); L(0.12, 5.5, -9.15, zGoal + 2.75); L(0.12, 5.5, 9.15, zGoal + 2.75);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), lm); spot.rotation.x = -Math.PI / 2; spot.position.set(0, 0.013, zGoal + 11); S.add(spot);
  const arc = new THREE.Mesh(new THREE.RingGeometry(9.1, 9.2, 48, 1, Math.PI * 0.2, Math.PI * 0.6), lm); arc.rotation.x = -Math.PI / 2; arc.position.set(0, 0.012, zGoal + 11); arc.rotation.z = Math.PI; S.add(arc);
  L(70, 0.12, 0, zGoal + 52); const cc = new THREE.Mesh(new THREE.RingGeometry(9.1, 9.2, 64), lm); cc.rotation.x = -Math.PI / 2; cc.position.set(0, 0.012, zGoal + 52); S.add(cc);
}
// tribune avec foule (points colorés)
function stands(S, o = {}) {
  const { colors = ['#2A62D8', '#F4F4F8', '#1A1C2A'], dist = 34, n = 3, night = true } = o;
  const crowdT = canvasTex('crowd' + colors.join(), 1024, 256, (g, w, h) => {
    g.fillStyle = night ? '#14161E' : '#3A3E4A'; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let k = 0; k < 3500; k++) { g.fillStyle = r() < 0.5 ? colors[Math.floor(r() * colors.length)] : ['#E8C8A8', '#2A2420', '#C8A888'][Math.floor(r() * 3)]; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 3, 0, 7); g.fill(); }
  }, [4, 1]);
  const mat = new THREE.MeshLambertMaterial({ map: crowdT, emissive: new THREE.Color(night ? '#202430' : '#000'), emissiveMap: crowdT });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2; const w = 120, hgt = 16;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), mat); m.position.set(Math.sin(a) * -dist, hgt / 2 + 1, Math.cos(a) * -dist - 4); m.rotation.y = a; m.rotation.x = 0; S.add(m);
    m.rotation.order = 'YXZ'; m.rotation.x = -0.45;
  }
  // panneaux pub
  const ad = canvasTex('ads' + colors[0], 1024, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? colors[0] : '#101218'; g.fillRect(i * w / 8, 0, w / 8, h); g.fillStyle = '#FFFFFF'; g.font = '900 34px Mont'; g.textAlign = 'center'; g.fillText(i % 2 ? 'BLUE LOCK' : 'JFU', i * w / 8 + w / 16, 46); } }, [3, 1]);
  const adM = new THREE.MeshBasicMaterial({ map: ad, toneMapped: true });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const m = new THREE.Mesh(new THREE.PlaneGeometry(100, 1), adM); m.position.set(Math.sin(a) * -(dist - 6), 0.5, Math.cos(a) * -(dist - 6) - 4); m.rotation.y = a; S.add(m); }
  if (night) for (const [x, z] of [[-30, -36], [30, -36], [-30, 28], [30, 28]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 30, 0.5), M.lam('#3A3E48')); t.position.set(x, 15, z); S.add(t); glowSprite(S, '#FFFFFF', 10, x, 30, z, 0.9); }
}
Object.assign(ENV, {
  // terrain : mood = day | dusk | night | rain ; stadium : tribunes pleines
  pitch(S, o = {}) {
    const { mood = 'day', stadium = false, zGoal = -10, goalOn = true, colors } = o;
    const P = {
      day: { sky: ['#5A9AE8', '#D8ECFA'], hemi: ['#FFFFFF', '#4A6A3A', 1.1], sun: ['#FFF4E0', 2.0], fog: '#C8DCEC', tint: '#F2EEE8', grass: ['#4A9A3A', '#56A846'] },
      dusk: { sky: ['#3A3A78', '#FFA060'], hemi: ['#FFC8A0', '#3A2A2A', 1.0], sun: ['#FFA060', 1.8], fog: '#B87A6A', tint: '#F2D2B8', grass: ['#3E8030', '#4A8E3A'] },
      night: { sky: ['#04060E', '#1A2440'], hemi: ['#AAC0FF', '#14200E', 1.0], sun: ['#F0F4FF', 1.6], fog: '#0E1424', tint: '#DCE4F4', grass: ['#2E7A2E', '#3A8A38'] },
      rain: { sky: ['#20242E', '#4A5060'], hemi: ['#8A98B0', '#1A2018', 0.9], sun: ['#B8C4D8', 0.9], fog: '#3A404A', tint: '#A8B0C2', grass: ['#2E5E2A', '#386A32'] },
      red: { sky: ['#1A0408', '#5A1018'], hemi: ['#FF9A8A', '#200808', 1.0], sun: ['#FFB0A0', 1.5], fog: '#2A0A10', tint: '#F2B8B0', grass: ['#2E5A2A', '#386632'] },
    }[mood];
    setCharTint(P.tint);
    sky(S, P.sky[0], P.sky[1]);
    if (mood === 'night' || mood === 'red') stars(S, 200);
    lights(S, { hemi: P.hemi, sun: [P.sun[0], P.sun[1], [6, 14, 8]], fog: [P.fog, 25, 110], shadowSize: 16 });
    ground(S, M.lam('#ffffff', grassTex(P.grass[0], P.grass[1])), 160);
    pitchLines(S, zGoal);
    if (goalOn) S.userData.goal = goal(S, 0, zGoal, 0, { shake: o.netShake });
    if (stadium) stands(S, { colors: colors || ['#2A62D8', '#F4F4F8', '#1A1C2A'], night: mood !== 'day' });
    else { // grillage de lycée + arbres
      const fenceT = canvasTex('fence', 256, 256, (c, w, h) => { c.strokeStyle = 'rgba(200,210,220,0.7)'; c.lineWidth = 3; for (let i = -h; i < w; i += 20) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } }, [20, 1]);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(120, 5), new THREE.MeshBasicMaterial({ map: fenceT, transparent: true, depthWrite: false })); f.position.set(0, 2.5, zGoal - 8); S.add(f);
      const school = new THREE.Mesh(new THREE.BoxGeometry(40, 10, 8), M.lam('#E4E0D6')); school.position.set(10, 5, zGoal - 30); S.add(school);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.4), M.lam('#5A7A9A')); wn.position.set(-6 + i * 3.6, 3 + j * 3.4, zGoal - 25.9); S.add(wn); }
    }
    if (mood === 'rain') S.userData.rain = particles(S, { n: 1400, box: [16, 12, 16], center: [0, 0, -2], color: '#C8D4E8', size: 0.04, vel: [0, -14, 0], wobble: 0, opacity: 0.6, additive: false });
    return S;
  },
  // bâtiment Blue Lock au milieu de nulle part
  blTower(S, o = {}) {
    setCharTint('#9AB0E0');
    sky(S, '#02040C', '#0E1C44'); stars(S, 500);
    lights(S, { hemi: ['#5A7AD8', '#060810', 0.8], sun: ['#7AA0FF', 0.8, [-6, 12, 6]], fog: ['#0A1430', 30, 140], shadowSize: 20 });
    ground(S, M.lam('#1A2030', T.stone ? T.stone('#1A2232', [20, 20]) : null));
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(9, 11, 46, 8), M.lam('#141C34')); tower.position.set(0, 23, -40); S.add(tower);
    for (let k = 0; k < 9; k++) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(9.05 + k * 0.22, 9.05 + k * 0.22, 0.25, 8, 1, true), M.emis('#2AA8FF', 1.6)); ring.position.set(0, 4 + k * 4.8, -40); S.add(ring); }
    const logo = texPlane(S, 'bllogo', 12, 3, (g, w, h) => { g.font = '900 150px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#2AA8FF'; g.shadowBlur = 40; g.fillStyle = '#BFE8FF'; g.fillText('BLUE LOCK', w / 2, h / 2); }, { x: 0, y: 34, z: -29.5, pw: 1024, ph: 256, fog: false });
    logo.material.blending = THREE.AdditiveBlending;
    glowSprite(S, '#2A7AFF', 60, 0, 20, -55, 0.35);
    particles(S, { n: 160, box: [30, 14, 30], center: [0, 0, -16], color: '#6AC0FF', size: 0.08, vel: [0, 0.2, 0], wobble: 0.4, opacity: 0.6 });
    return S;
  },
  // salle intérieure de Blue Lock : gazon synthétique, murs sombres, néons bleus
  blRoom(S, o = {}) {
    const { red = false, white = false } = o;
    const neon = red ? '#FF3040' : '#2AA8FF';
    setCharTint(white ? '#F2F2F6' : red ? '#F0C0C0' : '#C8D8F4');
    sky(S, white ? '#E8ECF2' : '#04060C', white ? '#FFFFFF' : '#0A1022');
    lights(S, { hemi: [white ? '#FFFFFF' : '#9AB8FF', '#10141C', white ? 1.2 : 0.9], sun: ['#FFFFFF', white ? 1.2 : 1.0, [3, 10, 6]], fog: [white ? '#E8ECF2' : '#060A18', 14, 50], shadowSize: 12 });
    ground(S, M.lam('#ffffff', grassTex(white ? '#5AAA4A' : '#2A6A3A', white ? '#62B252' : '#327440')), 80);
    const wallM = M.lam(white ? '#F4F6FA' : '#121626');
    plane(S, 40, 12, wallM, 0, 6, -12); plane(S, 40, 12, wallM, -12, 6, 0, 0, Math.PI / 2); plane(S, 40, 12, wallM, 12, 6, 0, 0, -Math.PI / 2);
    for (const y of [0.4, 5.5]) { box(S, 24, 0.08, 0.08, M.emis(neon, 2.2), 0, y, -11.9, 0, false); }
    for (const x of [-6, 0, 6]) box(S, 0.08, 6, 0.08, M.emis(neon, 1.6), x, 3, -11.9, 0, false);
    const logo = texPlane(S, 'bllogo2' + red, 8, 2, (g, w, h) => { g.font = '900 150px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = neon; g.shadowBlur = 30; g.fillStyle = red ? '#FFB0B0' : '#BFE8FF'; g.fillText('BLUE LOCK', w / 2, h / 2); }, { x: 0, y: 7.5, z: -11.8, pw: 1024, ph: 256, fog: false });
    for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(neon, 6, 10, 1.5); l.position.set(-6 + i * 4, 4, -9); S.add(l); }
    if (!white) particles(S, { n: 100, box: [14, 6, 12], center: [0, 0, -3], color: neon, size: 0.04, vel: [0, 0.15, 0], wobble: 0.3, opacity: 0.6 });
    return S;
  },
  // chambre la nuit (lit, fenêtre, poster)
  bedroom(S, o = {}) {
    setCharTint('#9AA8CC');
    sky(S, '#04060C', '#0A0E1A');
    lights(S, { hemi: ['#5A6AA0', '#0A0A10', 0.6], sun: ['#8AA8FF', 0.6, [-4, 6, 2]], fog: ['#05070E', 8, 30] });
    ground(S, M.lam('#4A4038', T.wood('#4A3A2E', '#30261E', [4, 4])), 30);
    plane(S, 14, 5, M.lam('#2A3044'), 0, 2.5, -3); plane(S, 14, 5, M.lam('#262A3C'), -3.5, 2.5, 0, 0, Math.PI / 2);
    const win = plane(S, 1.8, 1.4, M.emis('#3A5A9A', 0.9), 1.6, 2.4, -2.98); moon(S, 4, 6, -20, 0.6);
    box(S, 2.2, 0.5, 1.2, M.lam('#3A4A6A'), -1.2, 0.25, -2.2); box(S, 0.6, 0.2, 0.5, M.lam('#E8E8F0'), -2.0, 0.6, -2.2);
    const poster = texPlane(S, 'poster', 0.9, 1.2, (g, w, h) => { g.fillStyle = '#1A3AB8'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFF'; g.beginPath(); g.arc(w / 2, h * 0.45, w * 0.3, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '900 60px Mont'; g.textAlign = 'center'; g.fillText('W CUP', w / 2, h * 0.9); }, { x: -0.6, y: 2.6, z: -2.97, pw: 256, ph: 340 });
    const l = new THREE.PointLight('#6A8AFF', 5, 6, 1.4); l.position.set(1.6, 2.4, -1.5); S.add(l);
    return S;
  },
});
export { ENV, rockMesh, cabin };
