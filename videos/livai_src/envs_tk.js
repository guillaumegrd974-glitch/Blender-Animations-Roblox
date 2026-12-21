// Décors Muichiro Tokito : montagne et cabane, tempête, brume, village des forgerons
import { setCharTint, THREE, T, M, box, plane, ground, sky, stars, moon, lights, particles, glowSprite, rng, onUpdate, rain, clamp } from './engine.js';
import { ENV, rockMesh } from './envs_nt.js';

export function cabin(S, x, z, ry = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const wood = M.lam('#6A4A30', T.wood('#6E4E34', '#3E2A1C', [2, 1]));
  const b = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 2.6), wood); b.position.y = 1.1; b.castShadow = b.receiveShadow = true; g.add(b);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.6, 1.3, 4), M.lam('#5A4A3A', T.roof ? T.roof('#4A3E34', [3, 1]) : null)); rf.position.y = 2.85; rf.rotation.y = Math.PI / 4; rf.scale.z = 0.85; rf.castShadow = true; g.add(rf);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.5), o.open ? M.emis('#FFB060', 1.2) : M.lam('#2A1C12')); door.position.set(0.6, 0.75, 1.31); g.add(door);
  if (o.light) { const l = new THREE.PointLight('#FFB060', 6, 6, 1.4); l.position.set(0.6, 1, 2); g.add(l); }
  for (let k = 0; k < 4; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), M.lam('#8A6A48')); lg.rotation.z = Math.PI / 2; lg.position.set(-1.0, 0.13 + (k % 2) * 0.22, 1.6 + (k >> 1) * 0.26); g.add(lg); }
  return g;
}
function bamboo(S, n, seed = 3, night = false) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 30, z = -4 - r() * 20; if (Math.abs(x) < 2.5 && z > -8) continue;
    const h = 7 + r() * 5; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, h, 6), M.lam(night ? '#2A4030' : '#6A9A4A')); m.position.set(x, h / 2, z); m.rotation.z = (r() - 0.5) * 0.08; S.add(m);
    for (let k = 0; k < 2; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), M.std(night ? '#1A3022' : '#5A8A3A')); f.position.set(x + (r() - 0.5), h - k * 1.2, z); f.scale.set(1.4, 0.5, 1.4); S.add(f); } }
}
function mistPuffs(S, n = 16, color = '#FFFFFF', op = 0.18, spread = 10) {
  const r = rng(11);
  for (let i = 0; i < n; i++) { const g = glowSprite(S, color, 3 + r() * 4, (r() - 0.5) * spread, 0.3 + r() * 2.4, -1 - r() * 8, op); g.material.blending = THREE.NormalBlending; const x0 = g.position.x, sp = 0.15 + r() * 0.3; onUpdate(lt => { g.position.x = x0 + lt * sp; }); }
}
Object.assign(ENV, {
  mountain(S, o = {}) {
    const { mood = 'day', cab = true, night = false, open = false } = o;
    ENV.forest(S, { mood, night, n: 18, seed: o.seed || 6 });
    bamboo(S, 26, 5, night);
    if (cab) cabin(S, o.cx ?? 1.6, o.cz ?? -4.5, -0.3, { open, light: open });
    if (mood === 'sunrise') { glowSprite(S, '#FFD08A', 40, -6, 4, -60, 0.9); }
    return S;
  },
  storm(S, o = {}) {
    ENV.forest(S, { night: true, n: 22, seed: 12 });
    setCharTint('#8A98B8');
    rain(S, { n: 1200, area: [16, 12, 16], center: [0, 0, -2], speed: 16, opacity: 0.5 });
    if (o.cliff) { const c = new THREE.Mesh(new THREE.BoxGeometry(14, 30, 14), M.std('#3A3A44')); c.position.set(0, -15.02, -6); S.add(c); }
    const fl = new THREE.PointLight('#E0E8FF', 0, 60, 1); fl.position.set(-4, 14, -6); S.add(fl);
    const t0 = o.bolt ?? 0.4; onUpdate(lt => { const k = lt - t0; fl.intensity = k > 0 && k < 0.3 ? 80 * (1 - k / 0.3) : 0; });
    return S;
  },
  mist(S, o = {}) {
    ENV.void(S, { top: o.top || '#5A6A72', bottom: o.bottom || '#C8D8DC', floor: '#8A9AA0', light: '#E8F4F8', hemi: 1.1 });
    mistPuffs(S, 22, '#FFFFFF', o.op ?? 0.22);
    particles(S, { n: 120, box: [10, 5, 8], center: [0, 0, -1], color: '#DFFFF4', size: 0.05, vel: [0.2, 0.05, 0], wobble: 0.4, opacity: 0.8 });
    return S;
  },
  village(S) {
    ENV.street(S, { night: false, warm: true });
    particles(S, { n: 160, box: [10, 6, 20], center: [0, 0, -6], color: '#F4F0EA', size: 0.5, vel: [0.05, 0.35, 0], wobble: 0.5, additive: false, opacity: 0.25 });
    for (const [x, z] of [[-3, -6], [3, -10], [-2.5, -14]]) { const g = glowSprite(S, '#FFE8C8', 4, x, 1.2, z, 0.35); g.material.blending = THREE.NormalBlending; }
    return S;
  },
  afterMist(S) {
    ENV.whiteLight(S);
    mistPuffs(S, 18, '#FFFFFF', 0.25);
    return S;
  },
});
export { ENV, rockMesh };
