import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lantern, lights, particles, glowSprite, rng, shade, texPlane, canvasTex, onUpdate } from './engine.js';

function house(S, x, z, ry, o = {}) {
  const { w = 4, h = 2.6, d = 3.4, night = true, seed = 1, wall = '#3A2B22', lit = '#FFC27A' } = o;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const wallM = M.lam(wall, T.wood(shade(wall, 0.05), shade(wall, -0.3), [2, 1]));
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  // fenêtres shoji lumineuses sur la façade (+z)
  const r = rng(seed);
  const nWin = Math.max(1, Math.floor(w / 1.6));
  for (let i = 0; i < nWin; i++) {
    const on = night ? r() > 0.25 : false;
    const mat = on ? M.emis(lit, 1.1, T.shoji('#FFE2B0', '#3B2A1E')) : M.lam('#E9E0CC', T.shoji('#EDE3CF', '#3B2A1E'));
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), mat); wn.position.set(-w / 2 + (i + 0.5) * (w / nWin), 1.35, d / 2 + 0.01); g.add(wn);
  }
  // toit
  const roofM = M.lam('#2A2C38', T.roof('#2A2C38'));
  for (const s of [-1, 1]) {
    const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.14, d / 2 + 0.9), roofM);
    rf.position.set(0, h + 0.45, s * (d / 4 + 0.2)); rf.rotation.x = s * 0.42; rf.castShadow = true; g.add(rf);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.18, 0.25), M.lam('#1C1D26')); ridge.position.set(0, h + 0.88, 0); g.add(ridge);
  // auvent
  const aw = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.08, 0.7), roofM); aw.position.set(0, 2.05, d / 2 + 0.3); aw.rotation.x = 0.25; aw.castShadow = true; g.add(aw);
  return g;
}

export const ENV = {
  // Rue d'Edo de nuit avec lanternes rouges
  street(S, o = {}) {
    const { night = true, rainy = false, warm = false, len = 40 } = o;
    setCharTint(night ? (rainy ? '#A4AECA' : '#BCC0DA') : (warm ? '#F2D6C0' : '#ECE8E2'));
    if (night) {
      sky(S, rainy ? '#141A2A' : '#0B1024', rainy ? '#2A3142' : '#28304E', null);
      if (!rainy) { stars(S, 300); moon(S, 18, 40, -90, 5); }
      lights(S, { hemi: [rainy ? '#6A7AA0' : '#5A6AA8', '#1A1420', 0.9], sun: [rainy ? '#9AB0D8' : '#9AAEF0', 0.7, [8, 14, -10]], fog: [rainy ? '#202838' : '#151A30', 12, 55], shadowSize: 20 });
    } else {
      sky(S, warm ? '#F0915A' : '#7FB0E8', warm ? '#FFD9A0' : '#DCEBFA');
      lights(S, { hemi: ['#FFE6C8', '#5A4A3A', 1.1], sun: [warm ? '#FFB070' : '#FFF4E0', 2.2, [8, 12, 4]], fog: [warm ? '#E8A878' : '#C9DCEC', 20, 70], shadowSize: 20 });
    }
    const road = ground(S, M.lam(night ? '#77748A' : '#9C98A8', T.stone(night ? '#6E6B80' : '#A8A4B4', [12, 60])));
    const r = rng(4);
    for (let i = 0; i < len / 4; i++) {
      const z = 6 - i * 4.6;
      house(S, -5.2, z, Math.PI / 2, { w: 4.2, seed: i * 2 + 1, night, wall: r() > 0.5 ? '#3A2B22' : '#2E2620' });
      house(S, 5.2, z - 1.5, -Math.PI / 2, { w: 4.2, seed: i * 2 + 2, night, wall: r() > 0.5 ? '#3A2B22' : '#30251E' });
      if (night && i % 2 === 0 && i < 7) { lantern(S, -3.0, 2.4, z, '#FF4A2E', i < 4); lantern(S, 3.0, 2.4, z - 2.3, '#FF4A2E', i < 4); }
    }
    if (rainy) {
      const wet = plane(S, 10, 200, new THREE.MeshStandardMaterial({ color: '#40465A', roughness: 0.15, metalness: 0.6, transparent: true, opacity: 0.35 }), 0, 0.01, 0, -Math.PI / 2);
    }
    if (night && !rainy) particles(S, { n: 160, box: [10, 5, 30], center: [0, 0, -6], color: '#FFC890', size: 0.06, vel: [0, 0.15, 0], wobble: 0.4, opacity: 0.7 });
    return S;
  },

  // Chambre japonaise (tatami + shoji)
  room(S, o = {}) {
    const { mood = 'night', shojiColor } = o;
    setCharTint({ night: '#EACDB2', day: '#F0EAE0', dark: '#8E96B6', red: '#EEAAA2', sunset: '#F0CDB4' }[mood]);
    const moods = {
      night: { hemi: ['#6E6A9A', '#2A1E1A', 0.7], key: '#FFB066', paper: '#FFD9A0', glow: 0.7, fog: '#1A1420' },
      day: { hemi: ['#FFF1DA', '#6A5A48', 1.2], key: '#FFF0D0', paper: '#FFF4DE', glow: 1.0, fog: '#D9C9A8' },
      dark: { hemi: ['#3A4060', '#100C10', 0.55], key: '#7088C0', paper: '#8090B8', glow: 0.45, fog: '#0A0A12' },
      red: { hemi: ['#FF8A8A', '#401010', 0.9], key: '#FF5A4A', paper: '#FF6A6A', glow: 1.1, fog: '#2A0808' },
      sunset: { hemi: ['#FFC7A0', '#4A3028', 1.0], key: '#FF9A5A', paper: '#FFC890', glow: 1.0, fog: '#3A2420' },
    }[mood];
    lights(S, { hemi: moods.hemi, sun: null, fog: [moods.fog, 9, 30] });
    ground(S, M.lam('#C8B87A', T.tatami([6, 6])), 40);
    // mur du fond shoji lumineux
    const sh = M.emis(shojiColor || moods.paper, moods.glow * 0.85, T.shoji('#FFFFFF', '#2B1E16', [3, 1]));
    plane(S, 12, 4, sh, 0, 2, -3.5);
    plane(S, 12, 4, M.lam('#4A3326', T.wood('#5A3E2C', '#3A271C', [3, 1])), -4.5, 2, 0, 0, Math.PI / 2);
    plane(S, 12, 4, M.lam('#4A3326', T.wood('#5A3E2C', '#3A271C', [3, 1])), 4.5, 2, 0, 0, -Math.PI / 2);
    for (const x of [-4.4, -1.5, 1.5, 4.4]) box(S, 0.25, 4, 0.25, M.lam('#2E1F16'), x, 2, -3.4);
    box(S, 12, 0.3, 0.3, M.lam('#2E1F16'), 0, 3.85, -3.4);
    const key = new THREE.PointLight(moods.key, 14, 14, 1.4); key.position.set(1.5, 2.6, 1.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); S.add(key);
    const back = new THREE.PointLight(moods.paper, 10, 8, 1.5); back.position.set(0, 1.8, -2.6); S.add(back);
    particles(S, { n: 120, box: [8, 3.5, 6], center: [0, 0.2, -0.5], color: '#FFE2B0', size: 0.035, vel: [0.02, 0.05, 0], wobble: 0.25, opacity: 0.6 });
    return S;
  },

  candle(S, x, y, z, color = '#FFB25A') {
    box(S, 0.12, 0.3, 0.12, M.lam('#F4EEDD'), x, y + 0.15, z, 0, false);
    glowSprite(S, color, 0.9, x, y + 0.38, z, 0.9);
    const l = new THREE.PointLight(color, 5, 6, 1.4); l.position.set(x, y + 0.45, z); S.add(l);
    onUpdate(lt => { l.intensity = 5 + Math.sin(lt * 13) * 0.6 + Math.sin(lt * 7.3) * 0.5; });
  },

  // Dojo intérieur
  dojo(S, o = {}) {
    const { mood = 'warm' } = o;
    setCharTint(mood === 'red' ? '#E8A49C' : '#EED8BE');
    const red = mood === 'red';
    lights(S, { hemi: red ? ['#FF7A6A', '#300808', 0.8] : ['#FFE2B8', '#4A3424', 1.0], sun: [red ? '#FF5A40' : '#FFD9A0', red ? 1.4 : 1.8, [-6, 9, 5]], fog: [red ? '#2A0606' : '#3A2618', 10, 32], shadowSize: 12 });
    ground(S, M.lam(red ? '#7A3A2A' : '#9A6A42', T.wood(red ? '#8A4430' : '#A87448', red ? '#4A1E14' : '#6A4428', [6, 10])), 40);
    plane(S, 16, 6, M.lam('#5A3A26', T.wood('#6A4630', '#3E281A', [4, 1.5])), 0, 3, -5);
    for (let x = -7; x <= 7; x += 2.8) box(S, 0.35, 6, 0.35, M.lam('#2E1E14'), x, 3, -4.8);
    box(S, 16, 0.4, 0.5, M.lam('#2E1E14'), 0, 5.2, -4.8);
    // fenêtres hautes lumineuses
    for (let x = -5.6; x <= 5.6; x += 2.8) plane(S, 1.8, 1.0, M.emis(red ? '#FF6A50' : '#FFE0A8', 1.3, T.shoji('#FFFFFF', '#2B1E16')), x, 4.3, -4.95);
    // rouleau calligraphié
    if (!red) texPlane(S, 'scroll', 1.1, 2.6, (g, w, h) => {
      g.fillStyle = '#EFE6CF'; g.fillRect(0, 0, w, h); g.fillStyle = '#6A4A2A'; g.fillRect(0, 0, w, 30); g.fillRect(0, h - 30, w, 30);
      g.strokeStyle = '#1A1414'; g.lineWidth = 34; g.lineCap = 'round';
      [[256, 180, 256, 420], [150, 300, 362, 300], [170, 520, 340, 600], [340, 520, 170, 640], [256, 700, 256, 980], [160, 860, 350, 860]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
    }, { x: 0, y: 2.2, z: -4.9, ph: 1200 });
    // rayons de lumière
    for (let i = 0; i < 3; i++) {
      const ray = texPlane(S, 'ray', 1.6, 7, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,230,180,0.35)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { x: -3 + i * 3, y: 1.6, z: -2.5, additive: true, opacity: 0.6, color: red ? '#FF8060' : '#FFFFFF' });
      ray.rotation.z = 0.35;
    }
    particles(S, { n: 200, box: [12, 5, 8], center: [0, 0, -1], color: red ? '#FF9070' : '#FFE6B8', size: 0.04, vel: [0.03, 0.04, 0], wobble: 0.3, opacity: 0.7 });
    return S;
  },

  // Champ à l'aube (combat contre Rengoku)
  dawn(S) {
    setCharTint('#F0C4AC');
    sky(S, '#3A2E5A', '#FFB070', '#E86A5A');
    lights(S, { hemi: ['#FFB090', '#6A4038', 1.6], sun: ['#FFA060', 2.4, [-4, 3, -20]], fog: ['#C86A58', 14, 60], shadowSize: 16 });
    ground(S, M.lam('#6A4A3A', T.dirt('#6E5040', [20, 20])));
    glowSprite(S, '#FFD08A', 60, -10, 6, -120, 0.9);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE6B0').multiplyScalar(1.8), fog: false })); sun.position.set(-10, 5, -125); S.add(sun);
    const r = rng(8);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(10 + r() * 14, 8 + r() * 10, 5), M.lam('#3A2A3E', null, { fog: true }));
      m.position.set(-90 + i * 14, 3, -95 - r() * 10); S.add(m);
    }
    // wagons de train renversés
    const trainM = M.lam('#2A2E3A');
    [[-9, -14, 0.5, 0.3], [-4, -17, 1.1, -0.2], [6, -15, 2.0, 0.15], [11, -19, 2.6, 0.4]].forEach(([x, z, ry, rz]) => {
      const b = box(S, 6, 2.2, 2.4, trainM, x, 1.0, z, ry); b.rotation.z = rz;
      for (let k = -2; k <= 2; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), M.emis('#FFB060', 0.5)); w.position.set(k * 1.1, 0.3, 1.22); b.add(w); }
    });
    particles(S, { n: 260, box: [24, 8, 24], center: [0, 0, -4], color: '#FFB060', size: 0.08, vel: [0.1, 0.5, 0], wobble: 0.5 });
    return S;
  },

  // Berge de rivière de nuit (feux d'artifice)
  river(S) {
    setCharTint('#A8AED4');
    sky(S, '#070B1E', '#26284A', '#141A38');
    stars(S, 500, 3);
    lights(S, { hemi: ['#5A6AA8', '#141020', 0.7], sun: ['#8090D0', 0.5, [6, 10, 8]], fog: ['#0E1228', 25, 120], shadowSize: 12 });
    ground(S, M.lam('#2E4A34', T.grass('#2F4C36', [30, 30])));
    const water = plane(S, 200, 60, new THREE.MeshStandardMaterial({ color: '#1A2446', roughness: 0.1, metalness: 0.8 }), 0, 0.02, -60, -Math.PI / 2);
    // pont en arc
    const bridgeM = M.lam('#7A2A22');
    for (let i = -6; i <= 6; i++) { const a = i / 6; box(S, 1.3, 0.25, 2.2, bridgeM, i * 1.2, 2.6 - a * a * 2.2, -34); }
    for (let i = -6; i <= 6; i += 2) { const a = i / 6; box(S, 0.18, 1.2, 0.18, bridgeM, i * 1.2, 3.2 - a * a * 2.2, -33); }
    // herbes hautes
    const r = rng(12);
    for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.6 + r() * 0.5, 3), M.lam('#28442E')); m.position.set(r() * 16 - 8, 0.3, r() * 8 - 4); S.add(m); }
    particles(S, { n: 80, box: [14, 3, 10], center: [0, 0.2, -2], color: '#CFFF9A', size: 0.06, vel: [0.05, 0.05, 0.02], wobble: 0.6 });
    return S;
  },

  // Colline et tombe au coucher du soleil
  grave(S) {
    setCharTint('#F2CAAE');
    sky(S, '#4A3A6A', '#FFB27A', '#F07A6A');
    lights(S, { hemi: ['#FFC0A0', '#3A2830', 1.0], sun: ['#FF9A60', 2.2, [-6, 4, -12]], fog: ['#D8806A', 12, 60], shadowSize: 10 });
    ground(S, M.lam('#5A6A3A', T.grass('#5E6A3C', [30, 30])));
    // pierre tombale
    const st = box(S, 0.9, 1.5, 0.35, M.lam('#8A8A92', T.stone('#8E8E98', [1, 2])), 0, 0.75, -1.2);
    box(S, 1.4, 0.25, 0.8, M.lam('#7A7A82'), 0, 0.12, -1.2);
    texPlane(S, 'gravetext', 0.4, 1.0, (g, w, h) => { g.strokeStyle = '#2A2A30'; g.lineWidth = 22; g.lineCap = 'round'; [[256, 80, 256, 300], [150, 200, 360, 200], [180, 420, 330, 520], [256, 620, 256, 900], [150, 760, 360, 760]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }, { x: 0, y: 0.85, z: -1.02 });
    // encens
    box(S, 0.04, 0.4, 0.04, M.emis('#FF7A40', 1.5), 0.35, 0.3, -0.8, 0, false);
    particles(S, { n: 60, box: [0.4, 2.5, 0.4], center: [0.35, 0.5, -0.8], color: '#DDDDDD', size: 0.12, vel: [0.02, 0.3, 0], wobble: 0.15, opacity: 0.25, additive: false });
    const r = rng(5);
    for (let i = 0; i < 16; i++) {
      const x = (r() - 0.5) * 40, z = -8 - r() * 30;
      const t = new THREE.Mesh(new THREE.ConeGeometry(1 + r(), 3 + r() * 2, 6), M.lam('#2E3A2A')); t.position.set(x, 1.8, z); t.castShadow = true; S.add(t);
    }
    glowSprite(S, '#FFD0A0', 50, -6, 4, -60, 0.9);
    particles(S, { n: 100, box: [12, 4, 10], center: [0, 0, -2], color: '#FFE0B0', size: 0.05, vel: [0.08, 0.04, 0], wobble: 0.4, opacity: 0.6 });
    return S;
  },

  // Puits de nuit
  well(S) {
    setCharTint('#8A92BA');
    sky(S, '#050816', '#1A2240');
    stars(S, 200, 9); moon(S, -14, 30, -60, 4, '#DDE8FF');
    lights(S, { hemi: ['#4A5A90', '#0A0A14', 0.6], sun: ['#A8BCFF', 1.0, [-6, 12, -6]], fog: ['#0A1020', 8, 40], shadowSize: 8 });
    ground(S, M.lam('#4A4A58', T.dirt('#4C4C5A', [16, 16])));
    const wellM = M.lam('#8A8A96', T.stone('#8C8C98', [4, 1]));
    const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, 1, 16, 1, true), wellM); w.position.y = 0.5; w.castShadow = true; w.material.side = THREE.DoubleSide; S.add(w);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 24), M.lam('#6A6A74')); rim.rotation.x = Math.PI / 2; rim.position.y = 1; S.add(rim);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), new THREE.MeshBasicMaterial({ color: '#0A1426' })); water.rotation.x = -Math.PI / 2; water.position.y = 0.6; S.add(water);
    for (const s of [-1, 1]) box(S, 0.15, 2.4, 0.15, M.lam('#3A2A20'), s * 1.05, 1.2, 0);
    const rf = box(S, 2.8, 0.1, 1.6, M.lam('#2A2C38', T.roof('#2A2C38', [3, 1])), 0, 2.5, 0);
    box(S, 2.4, 0.08, 0.08, M.lam('#3A2A20'), 0, 2.1, 0);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.35, 10), M.lam('#6A4A30')); bucket.position.set(0.5, 1.25, 0.2); S.add(bucket);
    particles(S, { n: 80, box: [10, 3, 10], color: '#9AB0FF', size: 0.04, vel: [0.02, 0.03, 0], wobble: 0.3, opacity: 0.5 });
    return S;
  },

  // Vide stylisé (mémoires, gros plans)
  void(S, o = {}) {
    const { top = '#0A0A14', bottom = '#2A1A30', floor = '#1A1420', snow = false, petals = false, light = '#FFFFFF', embers = false, hemi = 0.9 } = o;
    setCharTint('#' + new THREE.Color(light).lerp(new THREE.Color('#ffffff'), 0.45).multiplyScalar(0.9 * Math.min(1.1, hemi + 0.2)).getHexString());
    sky(S, top, bottom);
    lights(S, { hemi: [light, '#100810', hemi], sun: [light, 1.0, [3, 8, 5]], fog: [bottom, 10, 60], shadowSize: 8 });
    const f = ground(S, new THREE.MeshStandardMaterial({ color: floor, roughness: 0.35, metalness: 0.4 }));
    if (snow) particles(S, { n: 500, box: [14, 8, 14], center: [0, 0, -2], color: '#FFFFFF', size: 0.07, vel: [0.05, -0.35, 0], wobble: 0.3, opacity: 0.9 });
    if (petals) particles(S, { n: 160, box: [12, 6, 10], center: [0, 0, -1], color: '#FFB8D0', size: 0.12, vel: [0.12, -0.25, 0], wobble: 0.5, tex: 'petal', additive: false });
    if (embers) particles(S, { n: 260, box: [14, 7, 12], center: [0, 0, -2], color: '#FF7040', size: 0.07, vel: [0.05, 0.5, 0], wobble: 0.4 });
    return S;
  },

  // Fond shoji rouge (gros plans dramatiques, comme dans la vidéo Itachi)
  redShoji(S, o = {}) {
    const { color = '#FF5A5A', glow = 1.0 } = o;
    setCharTint('#F2BEB4');
    lights(S, { hemi: ['#FF9090', '#300808', 1.0], sun: ['#FFB0A0', 0.8, [2, 6, 6]], fog: null });
    plane(S, 14, 10, M.emis(color, glow * 0.75, T.shoji('#FFFFFF', '#3A0A0A', [6, 4])), 0, 3, -2.5);
    for (const x of [-3.2, 0, 3.2]) box(S, 0.3, 10, 0.3, M.lam('#2A0A0A'), x, 3, -2.3);
    ground(S, M.lam('#8A2020', T.wood('#9A2A24', '#5A1010', [6, 6])), 30);
    particles(S, { n: 80, box: [6, 5, 3], center: [0, 0, 0], color: '#FFC0B0', size: 0.03, vel: [0.02, 0.05, 0], wobble: 0.2, opacity: 0.6 });
    return S;
  },

  // Château infini
  infinity(S) {
    setCharTint('#D6BCC4');
    sky(S, '#0A0610', '#241430', '#170C20');
    lights(S, { hemi: ['#B080FF', '#100810', 0.6], sun: ['#FFC890', 0.9, [4, 12, 6]], fog: ['#1A0E24', 14, 70], shadowSize: 16 });
    const floorM = M.lam('#6A4A32', T.wood('#7A5438', '#4A2E1E', [8, 8]));
    plane(S, 30, 30, floorM, 0, 0, 0, -Math.PI / 2);
    const r = rng(77);
    const woodM = M.lam('#4A3020', T.wood('#5A3A26', '#2E1C12', [2, 1]));
    for (let i = 0; i < 40; i++) {
      const x = (r() - 0.5) * 60, y = -10 + r() * 40, z = -12 - r() * 50;
      const w = 4 + r() * 8;
      box(S, w, 0.4, 3 + r() * 4, woodM, x, y, z, r() * Math.PI, false);
      if (r() > 0.4) {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, 2.4), M.emis('#FFC07A', 0.8 + r() * 0.6, T.shoji('#FFFFFF', '#2A1A10', [2, 1])));
        s.position.set(x, y + 1.4, z); s.rotation.y = r() * 0.6 - 0.3; S.add(s);
      }
      if (r() > 0.6) box(S, 0.4, 6 + r() * 10, 0.4, M.lam('#2A1A12'), x + w / 2, y + 3, z, 0, false);
    }
    // escaliers
    for (let i = 0; i < 10; i++) box(S, 3, 0.3, 0.8, woodM, 10, i * 0.5 + 0.15, -6 - i * 0.8, 0.3, false);
    for (let k = 0; k < 6; k++) lantern(S, -8 + k * 3.5, 4 + (k % 2), -10 - k * 2, '#FF9A4A', k < 3, 0.8);
    particles(S, { n: 220, box: [20, 10, 20], center: [0, 0, -6], color: '#FFB070', size: 0.05, vel: [0.02, 0.12, 0], wobble: 0.4, opacity: 0.7 });
    return S;
  },

  // Cour en journée (arrestation)
  courtyard(S) {
    setCharTint('#F0ECE4');
    sky(S, '#6FA6E8', '#E8F2FF');
    lights(S, { hemi: ['#FFF2DE', '#6A5A48', 1.1], sun: ['#FFF0D8', 2.4, [6, 12, 6]], fog: ['#D8E6F2', 18, 60], shadowSize: 12 });
    ground(S, M.lam('#B49A78', T.dirt('#B89E7C', [14, 14])));
    // murs blancs avec tuiles
    for (const [x, z, ry, w] of [[0, -6, 0, 20], [-8, 0, Math.PI / 2, 14], [8, 0, -Math.PI / 2, 14]]) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, 0.4), M.lam('#ECE6D8', T.plaster('#EEE8DA', [6, 1]))); wall.position.y = 1.2; wall.castShadow = wall.receiveShadow = true; g.add(wall);
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 0.45), M.lam('#5A5A62')); base.position.y = 0.25; g.add(base);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.2, 0.9), M.lam('#2E3040', T.roof('#2E3040', [10, 1]))); roof.position.y = 2.55; roof.castShadow = true; g.add(roof);
    }
    // arbre
    const tr = box(S, 0.3, 3, 0.3, M.lam('#4A3020'), -5, 1.5, -4.5);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 0), M.std('#4E7A3A')); crown.position.set(-5, 3.6, -4.5); crown.castShadow = true; S.add(crown);
    return S;
  },

  // Portail du dojo rival (nuit rouge)
  rivalGate(S) {
    setCharTint('#DEA49C');
    sky(S, '#1A0408', '#8A1A18', '#4A0A10');
    lights(S, { hemi: ['#FF7060', '#200404', 0.8], sun: ['#FF6040', 1.6, [-4, 8, -10]], fog: ['#3A0808', 12, 50], shadowSize: 14 });
    ground(S, M.lam('#5A3A34', T.dirt('#5E3C36', [14, 14])));
    const woodM = M.lam('#3A2018', T.wood('#4A2A1E', '#2A140E', [1, 2]));
    for (const s of [-1, 1]) box(S, 0.6, 5, 0.6, woodM, s * 3, 2.5, -6);
    box(S, 8, 0.5, 0.8, woodM, 0, 5.1, -6); box(S, 9, 0.35, 1.4, M.lam('#1E1A20', T.roof('#1E1A20')), 0, 5.5, -6);
    const door = M.lam('#4A2A1C', T.wood('#5A3424', '#2E180E', [1, 2]));
    box(S, 2.6, 4.4, 0.2, door, -1.35, 2.2, -6.1); box(S, 2.6, 4.4, 0.2, door, 1.35, 2.2, -6.1);
    // panneau
    texPlane(S, 'rivalsign', 0.7, 1.8, (g, w, h) => { g.fillStyle = '#E8DCC0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1A1010'; g.lineWidth = 40; g.lineCap = 'round'; [[256, 150, 256, 450], [130, 300, 380, 300], [150, 600, 360, 760], [360, 600, 150, 760], [256, 900, 256, 1200]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }, { x: 3.0, y: 3.2, z: -5.65, ph: 1300 });
    for (const s of [-1, 1]) {
      const wall = box(S, 10, 2.6, 0.5, M.lam('#C8BCA8', T.plaster('#CCC0AC', [5, 1])), s * 8.3, 1.3, -6);
    }
    for (const s of [-1, 1]) lantern(S, s * 2.2, 3.4, -5.4, '#FF3A1A', true, 0.9);
    particles(S, { n: 260, box: [16, 8, 14], center: [0, 0, -2], color: '#FF6A3A', size: 0.07, vel: [0.08, 0.5, 0], wobble: 0.4 });
    return S;
  },
};
