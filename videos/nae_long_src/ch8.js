// Chapitre 8 : CEUX QUI RESTENT
import * as K from './kit.js';
const { THREE, ENV, C, N, I, MM, V, P, near, faceIn, PAL, W2, REDC, GO, TE, txt, tealT, goldT, hit, flashAt, impactAt, lines, tint, showAt, fadeEnd, fadeIn, move, run, shiver, kneel, vils, horde, eye, creux, creuxFace, crowd, bell, sound, lamp, hand, claws, tilt, root, hammer, slate, scarfOnGround, mossy, glowSprite, particles, box, M, T, onUpdate, clamp, ease, shakeAt, overlay, morph, names, cri, HB, PP, hop, big3, souffle } = K;
const { DK, RD, GOLD, TEAL, HOT } = PAL;

const O = (S, o = {}) => C(S, 'orsan', { h: 1.7, ...o });
const SO = (S, o = {}) => C(S, 'mereOld', { h: 1.75, ...o });
const mts = S => { const m = M.lam('#22343C'); for (const [x, h, z] of [[-7, 5, -17], [-2.5, 7, -19], [3, 6, -18], [7.5, 7.5, -20]]) { const q = new THREE.Mesh(new THREE.ConeGeometry(h * 0.95, h, 5), m); q.position.set(x, h / 2 - 0.4, z); S.add(q); } };
export default [
  ['La brume avait', S => { ENV.porte(S, { mood: 'aube', ajar: true }); glowSprite(S, '#FFE0A8', 9, 0, 1.8, -5, 0.6); PP(S, [['lise', -0.7, -5, 'cry'], ['maro', 0.2, -4.4, 'smile'], ['bastien', 0.8, -5.4, 'shock']]).forEach((m, i) => run(m, 0.8, 0, 6 + i)); fadeIn(0.3); return V([0, 1.5, 3.2], [0, 1.45, 2.6], [0, 1.3, -3]); }],
  ['Ils sont revenus', S => { ENV.bourg(S, { mood: 'aube' }); PP(S, [['lise', -1.1, 0, 'smile'], ['anouk', 0, 0.2, 'cry'], ['maro', 1.1, 0, 'smile'], ['bastien', -2, -0.9], ['vilBo', 2, -0.9, 'smile']]); return near(1.75, 1.15); }, 1.3],
  ["comme ils étaient", S => { ENV.bourg(S, { mood: 'aube' }); C(S, 'vilCo', { x: -0.4, h: 1.7, expr: 'cry', pose: 'hug' }); C(S, 'anouk', { x: 0.35, z: 0.05, h: 1.65, expr: 'closed', pose: 'hug' }); hit(0.04, GO, 0.5, 0.02, false); return near(1.75, 1.15); }],
  // ----- Tiam
  ['Le dernier à passer', S => { ENV.porte(S, { mood: 'aube', ajar: true }); glowSprite(S, '#FFE0A8', 9, 0, 1.6, -6, 0.7); run(C(S, 'tiam', { z: -5.4, h: 1.62, tint: '#3A3038' }), 0.8, 0, 5); return V([0, 1.4, 2.6], [0, 1.35, 1.4], [0, 1.2, -4]); }],
  ["c'est un garçon", S => { ENV.porte(S, { mood: 'aube', ajar: true }); C(S, 'tiam', { z: -0.4, h: 1.62, expr: 'neutral' }); txt(S, '17 ANS', { ...goldT, y: 2.25, z: -0.8, w: 1.9, fs: 240 }); return V([0, 1.4, 3.8], [0, 1.4, 3.1], [0, 1.35, 0]); }],
  ['Tiam. Il', S => { ENV.void(S, GOLD); C(S, 'tiam', { h: 1.7, x: P(-0.5, 0), expr: 'neutral', res: 4 }); txt(S, 'TIAM', { ...goldT, x: P(0.75, 0), y: P(1.4, 1.85), w: 1.7, fs: 290 }); hit(0.05, GO, 0.8, 0.04); return V([0, 1.28, 2.9], [0, 1.28, 2.5], [0, 1.28, 0], 40); }],
  ['Il regarde le vieil', S => { ENV.porte(S, { mood: 'aube', ajar: true }); C(S, 'tiam', { x: -0.55, h: 1.6, expr: 'neutral' }); O(S, { x: 0.6, expr: 'cry' }); return near(1.7, 1.15); }],
  ['qui pleure devant', S => { ENV.bourg(S, { mood: 'aube' }); shiver(O(S, { h: 1.8, expr: 'cry', res: 4, blink: false }), 0.006); return faceIn(1.8, 1.4); }],
  ['et il demande', S => { ENV.porte(S, { mood: 'aube', ajar: true }); C(S, 'tiam', { h: 1.7, expr: 'neutral', res: 4 }); return faceIn(1.7, 1.8); }],
  ['Vous avez vu mon', S => { ENV.porte(S, { mood: 'aube', ajar: true }); C(S, 'tiam', { h: 1.7, expr: 'smile', res: 4 }); return faceIn(1.7, 1.45); }],
  ['Il doit me chercher', S => { ENV.bourg(S, { mood: 'or' }); C(S, 'orsanJ', { x: -0.42, h: 1.75, expr: 'smile', pose: 'reach' }); C(S, 'tiam', { x: 0.42, h: 1.6, expr: 'smileClosed' }); flashAt(0, 0.4, GO, 0.8); return near(1.75, 1.15); }],
  ["Orsan n'a jamais", S => { ENV.bourg(S, { mood: 'aube' }); O(S, { h: 1.8, expr: 'open', res: 4, blink: false }); const b = O(S, { h: 1.8, expr: 'pained', res: 4, z: 0.004 }); showAt(b, 0.9); return faceIn(1.8, 1.6); }],
  ["Il l'a juste serré", S => { ENV.bourg(S, { mood: 'aube' }); glowSprite(S, '#FFD890', 6, 0, 1.3, -1, 0.45); O(S, { x: 0.28, h: 1.7, expr: 'closed', pose: 'hug' }); C(S, 'tiam', { x: -0.25, z: 0.08, h: 1.58, expr: 'shock', pose: 'hug' }); hit(0.05, GO, 0.5, 0.02, false); return V([0, 1.3, 2.9], [0, 1.4, 4.2], [0, 1.15, 0]); }],
  // ----- aujourd'hui
  ["Aujourd'hui, dans", S => { ENV.bourg(S, { mood: 'jour', fog: 0.08 }); PP(S, [['lise', -1.3, -0.2, 'smile'], ['vilBo', -0.5, 0.1, 'open'], ['anouk', 0.5, 0.1, 'smile'], ['maro', 1.3, -0.2, 'open'], ['vilDo', -2.3, -1.2, 'smile'], ['vilAo', 2.3, -1.2, 'smile']]).forEach((m, i) => hop(m, i, 0.04, 5)); hit(0.04, W2, 0.6, 0.02, false); return V([0, 1.4, 5], [0, 1.4, 4.3], [0, 1.2, 0], 44); }],
  ['On chante faux', S => { ENV.bourg(S, { mood: 'jour', fog: 0.08 }); hop(C(S, 'maro', { h: 1.75, expr: 'smile', pose: 'wide' }), 0, 0.12, 8); txt(S, '♪', { ...goldT, x: -1.0, y: 1.9, w: 1.4, fs: 330 }); txt(S, '♫', { ...goldT, x: 1.0, y: 1.75, w: 1.4, fs: 330 }); return near(1.85, 1.25); }],
  ['On se dispute', S => { ENV.bourg(S, { mood: 'jour', fog: 0.08 }); C(S, 'lise', { x: -0.55, h: 1.65, expr: 'angry', pose: 'hips' }); C(S, 'bastien', { x: 0.55, h: 1.7, expr: 'open', pose: 'wide' }); lines(0.5, REDC); shakeAt(0, 0.8, 0.025); return near(1.75, 1.15); }],
  ['Et le soir', S => { ENV.bourg(S, { mood: 'or' }); return V([0, 1.8, 4], [0, 2.4, 2.4], [0, 3.4, -8], 46); }],
  ['tout le monde se tait', S => { ENV.bourg(S, { mood: 'nuit' }); PP(S, [['lise', -1.2, 0, 'closed'], ['maro', -0.4, 0.2, 'closed'], ['orsan', 0.4, 0.2, 'closed'], ['tiam', 1.2, 0, 'closed'], ['anouk', -2.1, -1, 'closed'], ['vilCo', 2.1, -1, 'closed']]); return near(1.75, 1.15); }],
  ['pour écouter', S => { ENV.void(S, DK); I(S, { h: 1.6, expr: 'closed', res: 4 }); sound(S, 0, 1.2, -0.5, { R: 3, every: 0.4, op: 0.6 }); return faceIn(1.6, 1.7); }],
  ["Parce qu'il reste", S => { ENV.dehors(S, { near: 5, far: 24, fog: 0.24 }); crowd(S, { rows: 4, per: 6, z: -2.2, tint: '#5A6C6A', sway: 0.03 }); return V([0, 1.5, 4.6], [0, 1.5, 4.0], [0, 1.4, 0], 44); }],
  ['Des voyageurs', S => { ENV.dehors(S, { fog: 0.2 }); creux(S, { h: 2.6 }); lamp(S, { x: 0.55, y: 0.3, z: 0.3, s: 0.34, li: 3 }); return V([0, 1.6, 3.8], [0, 1.6, 3.2], [0, 1.5, 0]); }],
  ["des gens d'ailleurs", S => { ENV.dehors(S, { fog: 0.2 }); creux(S, { x: -0.7, h: 2.5 }); creux(S, { x: 0.75, z: -0.3, h: 2.7, flip: true }); return V([0, 1.7, 3.8], [0, 1.7, 3.2], [0, 1.65, 0]); }],
  ['dont personne ici', S => { ENV.void(S, DK); creuxFace(S, { s: 1.7, y: 1.5 }); txt(S, '?', { ...tealT, x: 0, y: 1.6, z: 0.4, w: 1.8, fs: 400 }); return V([0, 1.5, 3.2], [0, 1.5, 2.8], [0, 1.5, 0], 40); }],
  ['Alors chaque soir', S => { ENV.clocher(S, { mood: 'or', swing: 0.38, bs: 1.3 }); SO(S, { z: 0.4, x: 0.6, expr: 'determined', pose: 'pull' }); sound(S, 0, 2.3, 0, { R: 3.6, every: 0.25 }); hit(0.7, GO, 0.4, 0.03, false); return V([0, 1.7, 4.2], [0, 1.75, 3.7], [0.1, 1.7, 0]); }],
  ['Et Naé lui répond', S => { ENV.dehors(S, { fog: 0.18 }); HB(S, 'nae', { h: 1.65, sw: 0.4, expr: 'determined', b: mossy }); sound(S, 0, 0.92, 0.3, { R: 3.6, every: 0.22, nd: 1, color: '#9AF0E8' }); return near(1.7, 1.12); }],
  ['avec Ilo qui', S => { ENV.dehors(S, { fog: 0.2 }); I(S, { x: 0.45, z: 0.15, h: 1.25, expr: 'smile' }); lamp(S, { x: 0.8, y: 0.62, z: 0.35, s: 0.36 }); HB(S, 'nae', { x: -0.4, h: 1.6, expr: 'smile', b: mossy }); return near(1.6, 1.0); }],
  ['Une cloche pour appeler', S => { ENV.void(S, GOLD); bell(S, { y: 2.4, s: 1.5, swing: 0.35, sp: 5 }); sound(S, 0, 1.6, -0.4, { R: 3.6, every: 0.25 }); hit(0.04, GO, 0.6, 0.03, false); return V([0, 1.8, 4.4], [0, 1.75, 3.8], [0, 1.7, 0]); }],
  ['Une cloche pour répondre', S => { ENV.void(S, TEAL); bell(S, { y: 2.4, s: 1.5, swing: 0.35, sp: 5, ...mossy }); sound(S, 0, 1.6, -0.4, { R: 3.6, every: 0.25, color: '#9AF0E8' }); hit(0.04, TE, 0.6, 0.03, false); return V([0, 1.8, 4.4], [0, 1.75, 3.8], [0, 1.7, 0]); }],
  // ----- la morale
  ['On croit que ce', S => { ENV.dehors(S, { mood: 'rouge', fog: 0.16 }); crowd(S, { rows: 3, per: 6, z: -1.2, kind: 'reach' }); return V([0, 1.4, 5], [0, 1.4, 4.4], [0, 1.45, 0], 45); }],
  ['qui ont fait taire', S => { ENV.bourg(S, { mood: 'nuit' }); vils(S, [['vilA', -1.2, 0], ['vilB', -0.4, 0.2], ['vilC', 0.4, 0.2], ['vilD', 1.2, 0]]); return near(1.75, 1.2); }],
  ["C'est l'inverse", S => { ENV.void(S, HOT); big3(S, "L'INVERSE", { w: 3.0 }); hit(0.05, REDC, 0.9, 0.06); return V([0, 1.6, 3.9], [0, 1.6, 3.4], [0, 1.6, 0]); }],
  ["C'est le silence", S => { ENV.void(S, DK); big3(S, 'LE SILENCE', { ...tealT, w: 3.0 }); return V([0, 1.6, 4], [0, 1.6, 3.6], [0, 1.6, 0]); }],
  ['qui a fabriqué', S => { ENV.dehors(S, { fog: 0.14 }); [['lise', -1.0, 0], ['maro', 0, 0.25], ['anouk', 1.0, 0]].forEach(([n, x, z], i) => morph(S, n, 0.4 + i * 0.16, { x, z, rev: true, expr: 'cry' })); hit(0.4, TE, 0.6, 0.05); return V([0, 1.5, 4.4], [0, 1.5, 3.8], [0, 1.4, 0], 42); }],
  // ----- la troisième cloche
  ['Et puis hier soir', S => { ENV.bourg(S, { mood: 'nuit' }); return V([0, 1.8, 3], [0, 2.6, 1], [0, 4.6, -10], 46); }],
  ['Solenne a sonné', S => { ENV.clocher(S, { swing: 0.35, bs: 1.3 }); SO(S, { z: 0.4, x: 0.6, expr: 'smile', pose: 'pull' }); sound(S, 0, 2.3, 0, { R: 3.6, every: 0.25 }); hit(0.05, GO, 0.5, 0.03, false); return V([0, 1.7, 4.2], [0, 1.75, 3.7], [0.1, 1.7, 0]); }],
  ['Naé a répondu', S => { ENV.dehors(S, { fog: 0.2 }); HB(S, 'nae', { h: 1.65, sw: 0.4, expr: 'smile', b: mossy }); sound(S, 0, 0.92, 0.3, { R: 3.6, every: 0.22, nd: 1, color: '#9AF0E8' }); hit(0.05, TE, 0.5, 0.03, false); return near(1.7, 1.12); }],
  ['Et derrière les', S => { ENV.dehors(S, { near: 14, far: 60, fog: 0.14 }); mts(S); I(S, { x: 0.45, z: 0.9, h: 1.15, back: true }); N(S, { x: -0.35, z: 0.8, h: 1.5, back: true }); return V([0, 1.5, 5], [0, 1.6, 4.2], [0, 1.8, -6], 46); }],
  ['une troisième cloche', S => { ENV.dehors(S, { near: 14, far: 60, fog: 0.12 }); mts(S); glowSprite(S, '#FF5A4A', 9, 0.4, 5.4, -20.5, 0.85); sound(S, 0.4, 5.2, -16, { R: 12, every: 0.3, color: '#FF7A6A' }); hit(0.1, REDC, 0.7, 0.05); return V([0, 1.7, 4], [0, 1.9, 2.0], [0.1, 3.0, -10], 46); }],
  ['a sonné. Pourtant', S => { ENV.void(S, DK); const m = N(S, { h: 1.7, expr: 'shock', res: 4, blink: false }); shiver(m, 0.004); hit(0.05, W2, 0.4, 0.03, false); return faceIn(1.7, 1.45); }],
  ["Pourtant, il n'en", S => { ENV.void(S, DK); bell(S, { x: -0.75, y: 2.2, s: 1.1 }); bell(S, { x: 0.75, y: 2.2, s: 1.1, ...mossy }); const g = new THREE.Group(); const b = bell(S, { x: 0, y: 3.35, z: -1.6, s: 1.7, color: '#14181C', emissive: '#5A0A08', swing: 0.2, sp: 4 }); showAt(b, 1.0); hit(1.0, REDC, 0.8, 0.05); return V([0, 1.8, 4.6], [0, 1.75, 4.0], [0, 1.7, 0]); }],
];
