// Décors Demon Slayer (Gyutaro & Daki) : quartier des plaisirs, au-delà
import { setCharTint, THREE, T, M, box, plane, ground, sky, lights, particles, glowSprite, lantern, rng, onUpdate } from './engine.js';
import { ENV } from './envs_bk.js';

Object.assign(ENV, {
  yoshiwara(S, o = {}) {
    ENV.street(S, { night: true });
    setCharTint('#F2C8C8');
    for (let i = 0; i < 6; i++) { const z = 3 - i * 3.2; for (const x of [-3.6, 3.6]) lantern(S, x, 3.1 + (i % 2) * 0.3, z, i % 2 ? '#FF5A8A' : '#FF3A2E', i < 3, 0.7); }
    const l = new THREE.PointLight('#FF6A8A', 10, 14, 1.4); l.position.set(0, 3, -2); S.add(l);
    particles(S, { n: 120, box: [10, 5, 16], center: [0, 0, -4], color: '#FFB0C8', size: 0.1, vel: [0.12, -0.2, 0], wobble: 0.5, tex: 'petal', additive: false, opacity: 0.8 });
    return S;
  },
  slum(S) {
    ENV.street(S, { night: false });
    setCharTint('#D8D0C8');
    S.fog = new THREE.Fog('#8A8478', 8, 40);
    particles(S, { n: 160, box: [10, 4, 16], center: [0, 0, -3], color: '#C8C0B0', size: 0.04, vel: [0.05, 0.02, 0], wobble: 0.3, opacity: 0.5 });
    return S;
  },
  afterlife(S, o = {}) {
    setCharTint('#E8D0C8');
    sky(S, '#000000', '#0A0404');
    lights(S, { hemi: ['#6A4A4A', '#000000', 0.5], sun: null, fog: ['#050202', 6, 40] });
    ground(S, new THREE.MeshStandardMaterial({ color: '#0E0A0A', roughness: 0.3, metalness: 0.5 }), 80);
    // lumière (gauche, au loin)
    glowSprite(S, '#FFFFFF', 9, -6, 2.5, -14, 0.9); glowSprite(S, '#FFF4D8', 4, -6, 2.5, -14, 1);
    const lw = new THREE.PointLight('#FFF4E0', 10, 30, 1.2); lw.position.set(-5, 3, -10); S.add(lw);
    // flammes (droite)
    for (let i = 0; i < 14; i++) { const x = 3 + (i % 4) * 1.2, z = -2 - i * 1.3; const g = glowSprite(S, i % 2 ? '#FF5A1A' : '#FF9A2A', 2.6 + (i % 3), x, 0.9, z, 0.7); onUpdate(lt => { g.scale.y = (2.6 + (i % 3)) * (1 + 0.15 * Math.sin(lt * 9 + i)); }); }
    const lf = new THREE.PointLight('#FF5A1A', 18, 16, 1.3); lf.position.set(3.5, 1.5, -6); S.add(lf);
    onUpdate(lt => { lf.intensity = 18 + Math.sin(lt * 11) * 3; });
    particles(S, { n: 360, box: [6, 6, 20], center: [5, 0, -8], color: '#FF7A30', size: 0.08, vel: [0, 0.8, 0], wobble: 0.4 });
    return S;
  },
});
export { ENV };
