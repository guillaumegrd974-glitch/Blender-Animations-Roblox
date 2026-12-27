// Chapitre 2 : LA CORDE
import { THREE, ENV, C, N, I, MM, V, near, faceIn, PAL, W2, REDC, GO, TE, txt, tealT, goldT, hit, flashAt, impactAt, lines, tint, showAt, fadeEnd, fadeIn, move, run, shiver, vils, horde, eye, creux, creuxFace, crowd, bell, sound, lamp, hand, lyingMesh, mossy, glowSprite, particles, box, M, T, onUpdate, clamp, ease, shakeAt, overlay } from './kit.js';
const { DK, RD, GOLD, TEAL, HOT } = PAL, OR = { top: '#2A1204', bottom: '#E08A2A', light: '#FFE8C0' };
const far = (S, o = {}) => { ENV.dehors(S, { near: 5, far: 26, fog: 0.16 }); I(S, { z: -7, h: 1.2, blink: false, ...o }); return lamp(S, { x: 0.35, y: 0.6, z: -6.9, s: 0.5, li: 12 }); };
const ropeN = (S, o = {}) => { ENV.clocher(S, { rx: 0.27, rl: 1.5, ...o }); };
const count = (t, n, amp) => [t, S => { ENV.dehors(S, { near: 4, far: 14, fog: 0.18 }); crowd(S, { rows: n < 15 ? 1 : n < 30 ? 2 : 4, per: n < 15 ? 5 : 7, z: -1.6, tint: '#16262C', gap: n < 15 ? 0.6 : 0 }); I(S, { z: 0.9, h: 1.0, expr: 'shock', blink: false }); lamp(S, { x: 0.27, y: 0.46, z: 1.05, s: 0.28 }); txt(S, String(n), { ...tealT, y: 2.35, z: 0.6, w: 1.9, fs: 330 }); hit(0.03, TE, 0.6, amp); return V([0, 1.5, 6.0], [0, 1.45, 5.5], [0, 1.3, 0], 42); }];
export default [
  ['La grande porte', S => { ENV.porte(S, { close: 1.1 }); vils(S, [['vilA', -0.8, 0.3], ['vilC', 0.9, 0.2]], { back: true, h: 1.4 }); shakeAt(1.65, 0.4, 0.05); fadeIn(0.2); return V([0, 1.4, 5.0], [0, 1.6, 3.8], [0, 2.0, -3], 46); }],
  ["Et après, elle ne", S => { ENV.porte(S); return V([0.7, 1.9, 1.2], [0.2, 1.9, -0.2], [0, 2.0, -3], 42); }],
  ['Pour personne', S => { ENV.void(S, { top: '#0A0814', bottom: '#2A2440', light: '#E8E0FF' }); C(S, 'orsan', { h: 1.8, expr: 'cold', res: 4 }); hit(0.03, W2, 0.4, 0.02, false); return faceIn(1.8, 1.7); }],
  ['Ce soir-là', S => { ENV.bourg(S, { mood: 'nuit' }); return { from: [0.8, 1.0, -2.6], to: [0.2, 1.8, -3.0], look: [0, 2.6, -10.5], lookTo: [0, 5.6, -10.5], fov: 52 }; }],
  ['monte dans', S => { ENV.clocher(S, { rope: false }); const m = N(S, { z: 0.5, x: -0.2, h: 1.6 }); m.position.y = -1.3; move(m, [0, 1.3, 0], 0, 0.7); return near(1.8, 1.45); }],
  ['Elle regarde', S => { ENV.clocher(S, { rope: false }); N(S, { z: -0.2, x: 0.4, back: true, h: 1.55 }); return V([-0.3, 1.7, 4.2], [0, 1.6, 3.2], [0.1, 1.25, -1]); }],
  ['Et elle voit', S => { far(S, { tint: '#0A1418' }); return V([0, 3.6, 6.0], [0, 3.0, 3.2], [0, 0.6, -7], 40); }],
  ["C'est la lant", S => { ENV.dehors(S); I(S, { h: 1.35, x: -0.1, expr: 'sad', pose: 'reach' }); lamp(S, { x: 0.28, y: 0.6, z: 0.15, swing: 0.1 }); hit(0.4, GO, 0.4, 0.02, false); return near(1.35, 0.9); }],
  // ----- pourquoi il est parti
  ['Il est parti chercher la', S => { ENV.porte(S, { ajar: true }); const m = I(S, { h: 1.15, z: 0, back: true }), l = lamp(S, { x: 0.32, y: 0.52, z: 0.1, s: 0.3 }); move(m, [0, 0, -2.6], 0, 1.4, false); move(l, [0, 0, -2.6], 0, 1.4, false); return V([0, 1.1, 4.2], [0, 1.2, 3.4], [0, 1.3, -3], 44); }],
  ["qu'il entend", S => { ENV.dehors(S, { near: 5, far: 24 }); sound(S, 0, 1.8, -10, { R: 6, every: 0.35 }); glowSprite(S, '#FFC050', 5, 0, 1.9, -12, 0.5); I(S, { x: -0.5, z: 0.6, back: true, h: 1.15 }); return V([0, 1.3, 4.4], [0, 1.35, 3.6], [0, 1.25, 0]); }],
  ['Il est parti chercher leur', S => { ENV.dehors(S, { mood: 'or', near: 4, far: 14 }); MM(S, { x: 0.6, z: -1.4, h: 1.75, tint: '#5A3008', blink: false, pose: 'reach', flip: true }); I(S, { x: -0.5, z: 0.4, h: 1.15, back: true }); return V([0, 1.2, 4.4], [0, 1.15, 3.6], [0, 1.0, 0]); }],
  // ----- les ombres
  ['Et autour de lui', S => { ENV.dehors(S, { near: 4, far: 14 }); I(S, { z: 0.6, h: 1.05, expr: 'shock', blink: false }); lamp(S, { x: 0.28, y: 0.48, z: 0.75, s: 0.28 }); return V([0, 1.1, 4.6], [0, 1.1, 4.2], [0, 1.0, 0]); }],
  ['des ombres', S => { ENV.dehors(S, { near: 3.5, far: 12 }); crowd(S, { rows: 2, per: 5, z: -1.3, tint: '#0C181C' }).forEach((m, i) => { const y = m.position.y; onUpdate(lt => { m.position.y = y - 3 * (1 - ease(clamp((lt - i * 0.05) / 0.5, 0, 1))); }); }); I(S, { z: 0.8, h: 1.0, expr: 'shock', blink: false }); lamp(S, { x: 0.27, y: 0.46, z: 0.95, s: 0.28 }); shakeAt(0, 1.2, 0.02); return V([0, 1.2, 5.6], [0, 1.25, 5.1], [0, 1.25, 0]); }],
  count('Dix', 10, 0.03), count('Vingt', 20, 0.05), count('Cinquante', 50, 0.08),
  ['Ilo ne crie', S => { ENV.dehors(S); shiver(I(S, { h: 1.7, expr: 'cry', res: 4 }), 0.006); return faceIn(1.7, 1.6); }],
  ['Il lève juste', S => { ENV.dehors(S); I(S, { h: 1.4, expr: 'smile', pose: 'pull' }); lamp(S, { x: -0.3, y: 0.55, z: 0.12 }); [[-0.9, -1.8], [0.9, -2], [-2.1, -2.4], [2.2, -2.6]].forEach(([x, z]) => creux(S, { x, z, tint: '#22343A' })); return near(1.4, 0.95); }],
  ['pour dire au', S => { ENV.clocher(S, { rope: false, bell: false }); C(S, 'nae', { h: 1.75, z: 0.3, expr: 'cry', res: 4 }); return V([0, 1.32, 2.7], [0, 1.32, 2.1], [0, 1.28, 0.3], 40); }],
  // ----- le choix
  ['Naé attrape', S => { ropeN(S); N(S, { z: 0.2, pose: 'pull', expr: 'determined' }); hit(0.4, W2, 0.5, 0.03, false); return near(1.8, 1.4); }],
  ['Si elle sonne', S => { ENV.void(S, GOLD); bell(S, { y: 2.45, s: 1.6, swing: 0.4, sp: 9 }); sound(S, 0, 1.6, -0.4, { R: 3.4, every: 0.2 }); lines(0.5, GO); return V([0, 1.8, 4.6], [0, 1.8, 4.0], [0, 1.75, 0]); }],
  ['les Creux se jet', S => { ENV.bourg(S, { mood: 'rouge' }); [[-0.9, -8.6, 0.6], [0.9, -8.8, 1.6], [0, -8.2, 0.1], [-2.0, -7.6, 0], [2.1, -7.8, 0]].forEach(([x, z, y], i) => run(creux(S, { x, z, y, h: 2.8, kind: 'reach', tint: '#3A1010' }), -0.3, 0, 9 + i)); lines(0.7, REDC); shakeAt(0, 1.4, 0.03); return V([0, 1.2, -1.4], [0, 1.6, -2.2], [0, 3.4, -10.5], 54); }],
  ['et Ilo peut', S => { ENV.dehors(S); const m = run(I(S, { h: 1.3, z: -1.2, expr: 'determined', pose: 'fists' }), 1.3); lines(0.6, TE); return near(1.3, 0.85); }],
  ['Mais en bas', S => { ENV.bourg(S, { mood: 'nuit', tower: false }); return V([0, 4.6, 5.4], [0, 3.6, 4.4], [0, 1.2, -4], 46); }],
  ['il y a cent', S => { ENV.hutte(S); [['vilBo', -1.15, 0.1], ['ilo', 0.0, 0.25], ['vilDo', 1.15, 0.1]].forEach(([n, x, z]) => lyingMesh(S, n, { x, z, size: 1.15, tilt: 0.75, blanket: ['#7E8E7A', '#E09A3A', '#A07A5E'][Math.round(x) + 1] })); tint('130,150,210', 0.35); return V([0, 2.1, 3.2], [0, 1.8, 2.7], [0, 0.4, 0]); }],
  ['Son frère', S => { ENV.void(S, OR); I(S, { h: 1.45, expr: 'sad' }); txt(S, '1', { ...goldT, y: 2.1, w: 1.8, fs: 420 }); hit(0.03, GO, 0.6, 0.03); return near(1.5, 1.15); }],
  ['ou tous les', S => { ENV.void(S, TEAL); vils(S, [['vilA', -0.7, 0], ['vilB', -0.24, 0.2], ['vilC', 0.24, 0], ['vilD', 0.7, 0.2], ['vilD', -1.4, -0.4], ['vilA', 1.4, -0.4], ['vilB', 0.5, -1], ['vilC', -0.85, -1.2], ['vilA', -2.0, -1], ['vilB', 2.0, -1]], { h: 1.4, expr: 'sad' }); txt(S, '100', { ...tealT, y: 2.25, w: 1.9, fs: 400 }); hit(0.03, TE, 0.6, 0.03); return V([0, 1.4, 4.4], [0, 1.35, 3.9], [0, 1.2, 0]); }],
  // ----- le souvenir
  ['Et là, un', S => { flashAt(0.7, 0.5, GO, 1); impactAt(0.7); return eye(S, { wide: 1, d0: 1.3, d1: 0.6 }); }],
  ['Elle a six', S => { ENV.dehors(S, { mood: 'or' }); C(S, 'naeKid', { h: 1.3, expr: 'sad' }); fadeIn(0.15); return near(1.35, 0.9); }],
  ['Elle est dans', S => { ENV.dehors(S, { mood: 'or', near: 3, far: 12, fog: 0.35 }); C(S, 'naeKid', { z: -1.5, h: 0.95, back: true }); [[-1.1, -4.2], [1.3, -4.6], [2.6, -4.2]].forEach(([x, z]) => creux(S, { x, z, tint: '#2A1608' })); return V([0, 1.3, 4.0], [0, 1.1, 2.8], [0, 0.85, -1.5]); }],
  ['Une main', S => { ENV.dehors(S, { mood: 'or' }); C(S, 'naeKid', { h: 1.7, expr: 'shock', res: 4, blink: false }); const h = hand(S, { x: 1.2, y: 1.1, z: 0.12, w: 0.85 }); move(h, [-0.93, 0, 0], 0.05, 0.45); return faceIn(1.7, 1.5); }],
  ['Et une voix', S => { ENV.dehors(S, { mood: 'or' }); C(S, 'mereN', { h: 1.8, x: 0.35, expr: 'determined', res: 4 }); C(S, 'naeKid', { h: 1.0, x: -0.45, z: 0.35, expr: 'shock' }); return V([0, 1.25, 3.0], [0.05, 1.25, 2.5], [0, 1.15, 0], 40); }],
  ['Cours', S => { ENV.void(S, OR); txt(S, 'COURS.', { ...goldT, y: 2.3, w: 2.2, fs: 220 }); MM(S, { h: 1.8, expr: 'pained' }); hit(0.03, GO, 0.7, 0.05); return near(1.8, 1.35); }],
  ['Ne te retourne', S => { ENV.dehors(S, { mood: 'or' }); MM(S, { x: 0.55, z: -3.0, back: true }); [[-0.5, -5], [1.5, -5.2], [-2, -5.4]].forEach(([x, z]) => creux(S, { x, z, tint: '#2A1608', kind: 'reach' })); run(C(S, 'naeKid', { x: -0.25, z: -1.2, h: 1.0, expr: 'cry' }), 1.6); lines(0.4, GO); return V([0, 0.95, 4.2], [0, 1.0, 4.0], [0, 1.0, 0]); }],
  ['On lui avait', S => { ENV.hutte(S); lyingMesh(S, 'naeKid', { x: -0.45, z: 0.1, size: 1.3, tilt: 0.75, expr: 'sad' }); C(S, 'orsan', { x: 0.85, z: -0.3, h: 1.75, expr: 'cold' }); fadeIn(0.2); return V([0, 1.7, 3.6], [0, 1.5, 3.0], [0.1, 0.9, 0]); }],
  ['cauchemar', S => { ENV.void(S, { top: '#0A0814', bottom: '#2A2440', light: '#E8E0FF' }); C(S, 'orsan', { h: 1.8, expr: 'cold', res: 4 }); return faceIn(1.8, 1.6); }],
  ["Mais ce n'était", S => { ENV.clocher(S); N(S, { h: 1.7, z: 0.3, expr: 'shock', res: 4, blink: false }); return V([0, 1.3, 2.8], [0, 1.28, 2.1], [0, 1.25, 0.3], 40); }],
  ["L'enfant dehors", S => { ENV.dehors(S, { mood: 'or' }); C(S, 'naeKid', { h: 1.4, tint: '#1E0E04', blink: false }); return near(1.4, 0.95); }],
  ["c'était elle", S => { ENV.dehors(S, { mood: 'or' }); C(S, 'naeKid', { h: 1.4, expr: 'cry', blink: false }); txt(S, 'ELLE', { ...goldT, y: 1.95, w: 1.7, fs: 270 }); hit(0.03, GO, 1, 0.07); lines(0.6, GO); return near(1.45, 1.05); }],
  ['Et sa mère avait', S => { ropeN(S, { mood: 'or' }); MM(S, { z: 0.2, x: -0.02, pose: 'pull', expr: 'pained' }); return near(1.85, 1.4); }],
  ['cette même', S => { ropeN(S); N(S, { z: 0.2, pose: 'pull', expr: 'cry' }); flashAt(0, 0.35, GO, 0.8); return near(1.8, 1.4); }],
  // ----- elle part
  ['Alors Naé lâche', S => { ropeN(S); N(S, { z: 0.3, expr: 'determined', pose: 'fists' }); return near(1.7, 1.35); }],
  ['Elle serre', S => { ENV.void(S, GOLD); bell(S, { y: 2.6, s: 1.7 }); const h = hand(S, { x: 1.5, y: 1.2, z: 0.3, w: 1.3, c: '#E6D6B4' }); move(h, [-1.1, 0.05, 0], 0.15, 0.45); hit(0.6, W2, 0.4, 0.03, false); return V([0, 1.7, 4.4], [0, 1.55, 3.4], [0, 1.6, 0]); }],
  ["pour qu'il ne", S => { ENV.clocher(S, { rope: false, bell: false }); N(S, { h: 1.7, z: 0.3, expr: 'pained', res: 4 }); return V([0, 1.3, 2.8], [0, 1.28, 2.1], [0, 1.25, 0.3], 40); }],
  ['Elle décroche', S => { ENV.clocher(S, { bell: false }); box(S, 0.035, 0.6, 0.035, M.lam('#C8A878'), 0, 2.7, -0.3, 0, false); N(S, { z: 0.2, expr: 'determined', pose: 'hold' }); move(bell(S, { y: 2.6, z: 0.45, s: 0.62 }), [0, -1.62, 0], 0.1, 0.4); hit(0.5, GO, 0.5, 0.05, false); return near(1.8, 1.3); }],
  ['Elle est lourde', S => { ENV.clocher(S, { bell: false }); shiver(N(S, { z: 0.2, expr: 'pained', pose: 'hold' }), 0.005); shiver(bell(S, { y: 0.98, z: 0.45, s: 0.62 }), 0.005); return V([0.4, 1.2, 3.6], [0.1, 1.2, 2.9], [0, 1.1, 0]); }],
  ['Elle descend', S => { ENV.bourg(S, { mood: 'nuit', empty: true }); run(N(S, { z: -3.0, h: 1.5, expr: 'determined', pose: 'hold' }), 1.2, 0, 8); run(bell(S, { y: 0.86, z: -2.75, s: 0.56 }), 1.2, 0, 8); return near(1.6, 1.1); }],
  ['Elle ouvre la', S => { ENV.porte(S, { open: 0.15 }); N(S, { z: -0.6, back: true, h: 1.5 }); shakeAt(0.15, 0.6, 0.03); return V([0, 1.3, 4.0], [0, 1.4, 3.0], [0, 1.6, -3], 46); }],
  ['Et elle court', S => { ENV.dehors(S); run(N(S, { z: -1.4, expr: 'determined', pose: 'hold' }), 1.6); run(bell(S, { y: 0.92, z: -1.15, s: 0.6 }), 1.6); lines(0.8, TE); return near(1.6, 1.0); }],
  ['droit dans la', S => { ENV.dehors(S, { near: 3, far: 12, fog: 0.34 }); run(N(S, { z: 0.8, back: true, h: 1.5 }), -3.2); return V([0, 1.2, 4.4], [0, 1.2, 3.6], [0, 1.1, -2]); }],
  ['le plus loin', S => { ENV.porte(S, { ajar: true }); run(N(S, { z: -1.8, expr: 'determined', pose: 'hold', h: 1.5 }), 2.2); run(bell(S, { y: 0.86, z: -1.55, s: 0.56 }), 2.2); lines(0.7, TE); return V([0, 1.0, 5.2], [0, 1.1, 5.1], [0, 1.2, 0], 46); }],
  ['Puis elle ouvre', S => { ENV.void(S, GOLD); bell(S, { y: 2.6, s: 1.7 }); const h = hand(S, { x: 0.4, y: 1.25, z: 0.3, w: 1.3, c: '#E6D6B4' }); move(h, [1.5, -0.1, 0], 0.55, 0.4); return V([0, 1.6, 3.7], [0, 1.6, 3.3], [0, 1.6, 0]); }],
  ['Et elle sonne', S => { ENV.dehors(S); N(S, { z: -0.2, expr: 'determined', pose: 'pull' }); bell(S, { x: 0.52, y: 1.75, z: 0.1, s: 0.75, swing: 0.7, sp: 16 }); sound(S, 0.3, 1.3, 0.3, { R: 4.5, every: 0.14, n: 4, nd: 1 }); hit(0.05, GO, 1, 0.1); lines(1, GO); fadeEnd(1.2, 0.4); return near(1.8, 1.2); }],
];
