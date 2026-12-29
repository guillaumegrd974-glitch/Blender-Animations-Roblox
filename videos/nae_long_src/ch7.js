// Chapitre 7 : CENT VOIX
import * as K from './kit.js';
const { THREE, ENV, C, N, I, MM, V, P, near, faceIn, PAL, W2, REDC, GO, TE, txt, tealT, goldT, hit, flashAt, impactAt, lines, tint, showAt, fadeEnd, fadeIn, move, run, shiver, kneel, vils, horde, eye, creux, creuxFace, crowd, bell, sound, lamp, hand, claws, tilt, root, hammer, slate, scarfOnGround, mossy, glowSprite, particles, box, M, T, onUpdate, clamp, ease, shakeAt, overlay, morph, names, cri, HB, PP, hop, big3, souffle } = K;
const { DK, RD, GOLD, TEAL, HOT } = PAL;

const O = (S, o = {}) => C(S, 'orsan', { h: 1.7, ...o });
const MU = [['vilBo', -1.8, -0.5], ['vilDo', -1.0, -0.15], ['orsan', 0, 0], ['vilAo', 1.0, -0.15], ['vilCo', 1.8, -0.5], ['vilBo', -2.7, -0.9], ['vilDo', 2.7, -0.9], ['vilCo', -0.5, -1.2], ['vilAo', 0.6, -1.2]];
const mur = (S, e, n = 9) => PP(S, MU.slice(0, n).map(q => [...q, e]));
const M2 = (S, o = {}) => C(S, 'mereVide', { h: 1.75, blink: false, ...o });
const sol = (x = 0) => S => { ENV.void(S, GOLD); big3(S, 'SOLENNE', { ...goldT, w: 3.1, fs: 230 }); sound(S, 0, 1.6, -0.5, { R: 5, every: 0.14 }); hit(0.03, GO, 1, 0.09); lines(1, GO); return V([0, 1.6, 3.9], [0, 1.6, 3.2], [0, 1.6, 0]); };
export default [
  ['Naé vient de ramener', S => { ENV.dehors(S, { mood: 'aube', near: 5, far: 22, fog: 0.16 }); N(S, { z: 0.5, h: 1.5, expr: 'neutral' }); PP(S, [['lise', -1.1, -0.4, 'smile'], ['maro', 1.1, -0.4, 'smile'], ['anouk', -2, -1, 'cry'], ['bastien', 2, -1, 'smile'], ['tiam', -0.6, -1.6, 'smile'], ['vilBo', 0.7, -1.7, 'cry']]); fadeIn(0.2); return V([0, 1.4, 4.8], [0, 1.4, 4.2], [0, 1.15, 0], 44); }, 1.4],
  ['quarante et une personnes', S => { ENV.void(S, GOLD); big3(S, '41', { ...goldT, fs: 430, w: 3.2 }); hit(0.04, GO, 0.7, 0.05, false); return V([0, 1.6, 3.9], [0, 1.6, 3.4], [0, 1.6, 0]); }, 1.1],
  ['Mais elle ne peut', S => { ENV.dehors(S, { fog: 0.22 }); N(S, { x: -0.5, h: 1.5, expr: 'cry' }); M2(S, { x: 0.5 }); return near(1.75, 1.15); }, 1.2],
  ['Parce que personne', S => { ENV.void(S, DK); N(S, { h: 1.7, expr: 'cry', res: 4, blink: false }); return faceIn(1.7, 1.6); }],
  ['dit son nom', S => { ENV.void(S, DK); slate(S, ['MAMAN = ?'], { y: 1.5, w: 2.2, fs: 140 }); hit(0.05, W2, 0.4, 0.03, false); return V([0, 1.55, 3.4], [0, 1.5, 2.9], [0, 1.5, 0]); }, 1.2],
  // ----- la course
  ['Alors elle la prend', S => { ENV.dehors(S, { fog: 0.16 }); hand(S, { x: 0.55, y: 1.25, z: 0, w: 1.3, c: '#8A3A4A' }); hand(S, { x: -0.5, y: 1.2, z: 0.08, w: 1.2, c: '#4A4458', flip: true }); hit(0.15, GO, 0.4, 0.03, false); return V([0, 1.4, 2.8], [0, 1.3, 2.2], [0, 1.23, 0]); }, 1.8],
  ['et elle court vers', S => { ENV.dehors(S, { fog: 0.16 }); run(N(S, { x: -0.45, z: -1.2, h: 1.5, expr: 'determined' }), 1.2); run(M2(S, { x: 0.5, z: -1.6 }), 1.2, 0, 13); lines(0.9, TE); shakeAt(0, 1.5, 0.015); return V([0, 1.2, 4], [0, 1.2, 3.6], [0, 1.15, 0]); }, 1.05],
  ['Derrière elles', S => { ENV.dehors(S, { near: 6, far: 28, fog: 0.12 }); crowd(S, { rows: 6, per: 8, dx: 1.15, z: -1.4, kind: 'reach', sway: 0 }).forEach((m, i) => run(m, 0.8, 0, 9 + i % 4)); lines(0.6, REDC); return V([0, 1.5, 5], [0, 2.4, 6.4], [0, 1.4, -1], 46); }],
  ['Et la cloche de sa', S => { ENV.dehors(S, { fog: 0.2 }); const b = bell(S, { y: 2.2, s: 1.3, ...mossy }); onUpdate(lt => { const k = Math.max(0, 1 - lt / 1.3); b.rotation.z = Math.sin(lt * 7) * 0.4 * k; }); return V([0, 1.6, 3.8], [0, 1.6, 3.2], [0, 1.6, 0]); }, 1.2],
  ['Naé arrive au pied', S => { ENV.porte(S, {}); run(N(S, { x: -0.4, z: 1.4, h: 1.5, back: true }), -1.4); run(C(S, 'mereOld', { x: 0.5, z: 1.5, h: 1.7, back: true }), -1.4, 0, 13); return V([0, 1.5, 5.4], [0, 1.5, 4.6], [0, 1.6, -3], 44); }, 1.05],
  ['Les Creux sont juste', S => { ENV.dehors(S, { fog: 0.12 }); N(S, { x: -0.4, z: 0.9, h: 1.3, expr: 'shock', blink: false }); crowd(S, { rows: 2, per: 5, z: -0.9, kind: 'reach' }); hit(0.05, REDC, 0.7, 0.06); lines(0.8, REDC); return V([0, 1.3, 4.8], [0, 1.35, 4.2], [0, 1.35, 0], 44); }, 1.15],
  ['Et elle hurle', S => { ENV.dehors(S, { fog: 0.16 }); N(S, { h: 1.7, expr: 'shock', res: 4, blink: false }); cri(S, 0, 1.13, { R: 4 }); lines(0.9, GO); hit(0.03, GO, 0.5, 0.05, false); return faceIn(1.7, 1.6); }],
  ['Son nom', S => { ENV.void(S, HOT); big3(S, 'SON NOM !', { w: 3.0 }); hit(0.03, REDC, 0.8, 0.07); return V([0, 1.6, 3.9], [0, 1.6, 3.4], [0, 1.6, 0]); }],
  ['Je ne connais', S => { ENV.porte(S, {}); N(S, { x: -0.5, z: -0.6, h: 1.5, expr: 'cry', pose: 'fists' }); M2(S, { x: 0.45, z: -0.7 }); cri(S, -0.5, 1.0, { z: -0.3, R: 4 }); shakeAt(0, 1.5, 0.03); return V([0, 1.5, 3.4], [0, 1.35, 2.4], [0, 1.2, -0.6]); }, 1.4],
  // ----- sur le mur
  ['En haut du mur', S => { ENV.rempart(S); I(S, { h: 1.35, expr: 'shock' }); PP(S, [['vilBo', -1.4, -0.6, 'sad'], ['vilDo', 1.4, -0.6, 'sad']]); sound(S, 0, 0.6, 1, { R: 3, every: 0.3, color: '#9AF0E8' }); return near(1.6, 1.2); }, 1.6],
  ['Il se tourne', S => { ENV.rempart(S); O(S, { x: 0.6 }); I(S, { x: -0.6, h: 1.3, expr: 'cry' }); return near(1.7, 1.15); }, 1.4],
  ['Comment elle', S => { ENV.rempart(S); I(S, { h: 1.6, expr: 'cry', res: 4, blink: false }); hit(0.03, W2, 0.4, 0.03, false); return faceIn(1.6, 1.5); }],
  ['ma maman', S => { ENV.rempart(S); O(S, { h: 1.75, expr: 'shock', res: 4, blink: false }); return faceIn(1.75, 1.6); }],
  ['Le vieil homme ouvre', S => { ENV.void(S, DK); shiver(O(S, { h: 1.8, expr: 'shock', res: 4, blink: false }), 0.006); return faceIn(1.8, 1.4); }, 1.1],
  ['Rien ne sort', S => { ENV.void(S, DK); O(S, { h: 1.8, expr: 'pained', res: 4, pose: 'cover' }); tint('80,100,120', 0.4); hit(0.05, W2, 0.4, 0.04); return faceIn(1.8, 1.6); }],
  ['Quarante ans de silence', S => { ENV.bourg(S, { mood: 'nuit', fog: 0.4 }); vils(S, [['vilA', -1.2, 0], ['vilB', -0.4, 0.2], ['vilC', 0.4, 0.2], ['vilD', 1.2, 0]]); return V([0, 1.4, 3.6], [0, 1.5, 4.6], [0, 1.15, 0]); }, 1.6],
  ['ça ne se casse', S => { ENV.void(S, DK); O(S, { h: 1.75, expr: 'pained', pose: 'chest' }); return near(1.8, 1.25); }],
  ['Il regarde la brume', S => { ENV.rempart(S, { dos: true }); O(S, { z: 0.6, back: true }); crowd(S, { rows: 3, per: 6, z: -4.5, tint: '#4A6266' }).forEach(m => { m.position.y -= 0.9; }); return V([0, 1.9, 4.6], [0, 1.9, 3.8], [0, 1.4, -2]); }],
  ['Il pense aux', S => { ENV.porte(S, {}); [0.1, 0.5, 0.9].forEach((t, i) => { sound(S, 0, 1.7, -2.8, { R: 2.6, every: 0.08, once: true, t0: t, color: '#BFEFFF' }); hit(t, W2, 0.45, 0.05, false); }); return V([0, 1.7, 1.2], [0, 1.7, -0.2], [0, 1.75, -3]); }],
  ['Et il crie', S => { ENV.rempart(S); const a = O(S, { h: 1.75, expr: 'closed', res: 4 }), b = O(S, { h: 1.75, expr: 'shock', res: 4, z: 0.004, blink: false }); showAt(a, 0, 0.45); showAt(b, 0.45); lines(1, GO, 0.45); shakeAt(0.45, 0.6, 0.05); return faceIn(1.75, 1.35); }, 1.15],
  ['Solenne ! Ilo', sol()],
  ['Ilo crie avec', S => { ENV.rempart(S); I(S, { x: -0.5, h: 1.35, expr: 'shock' }); O(S, { x: 0.45, expr: 'shock' }); cri(S, -0.5, 0.92, { R: 3.4 }); cri(S, 0.45, 1.2, { R: 3.4, t0: 0.1 }); lines(0.7, GO); return near(1.7, 1.12); }, 1.35],
  ['Solenne ! Puis', S => { ENV.rempart(S, { dos: true }); O(S, { x: 0.4, z: 0.6, back: true }); I(S, { x: -0.5, z: 0.7, h: 1.25, back: true }); sound(S, 0, 1.2, -1, { R: 8, every: 0.16 }); txt(S, 'SOLENNE !', { ...goldT, y: 2.5, z: -1.2, w: 3.0, fs: 210 }); hit(0.03, GO, 0.8, 0.07, false); return V([0, 1.8, 4.6], [0, 1.8, 4.0], [0, 1.6, -1]); }],
  ['Puis une femme', S => { ENV.rempart(S); C(S, 'vilDo', { h: 1.7, expr: 'shock', res: 4 }); cri(S, 0, 1.13); hit(0.03, GO, 0.4, 0.03, false); return faceIn(1.7, 1.7); }],
  ['Puis un vieux', S => { ENV.rempart(S); C(S, 'vilCo', { h: 1.7, expr: 'shock', res: 4 }); cri(S, 0, 1.13); hit(0.03, GO, 0.4, 0.04, false); return faceIn(1.7, 1.6); }],
  ['Puis tout le mur', S => { ENV.rempart(S); mur(S, 'shock').forEach((m, i) => hop(m, i, 0.03, 9)); [-1.6, 0, 1.6].forEach((x, i) => cri(S, x, 1.25, { R: 4, t0: i * 0.08 })); lines(0.9, GO); hit(0.04, GO, 0.7, 0.07, false); return V([0, 1.3, 4.4], [0, 1.35, 4.0], [0, 1.2, 0], 44); }, 1.6],
  ['Cent personnes', S => { ENV.void(S, GOLD); big3(S, '100 VOIX', { ...goldT, w: 3.1 }); sound(S, 0, 1.6, -0.5, { R: 5, every: 0.2 }); return V([0, 1.6, 3.9], [0, 1.6, 3.5], [0, 1.6, 0]); }],
  ["qui n'avaient jamais", S => { ENV.rempart(S); const L = [['vilA', 'vilAo', -1.1], ['vilB', 'vilBo', 0], ['vilD', 'vilDo', 1.1]]; L.forEach(([a, b, x], i) => { showAt(C(S, a, { x, h: 1.7 }), 0, 0.35 + i * 0.2); showAt(C(S, b, { x, h: 1.7, expr: 'shock' }), 0.35 + i * 0.2); flashAt(0.35 + i * 0.2, 0.15, GO, 0.4); }); return near(1.75, 1.2); }, 1.8],
  ['et qui hurlent', S => { ENV.dehors(S, { near: 6, far: 26, fog: 0.16 }); sound(S, 0, 2.4, -6, { R: 11, every: 0.14, n: 5 }); crowd(S, { rows: 2, per: 6, z: -1.6, tint: '#5A6C6A', sway: 0 }); txt(S, 'SOLENNE !', { ...goldT, y: 3.1, z: -2.4, w: 5.0, fs: 210 }); lines(0.8, GO); shakeAt(0, 1.8, 0.04); return V([0, 1.6, 5], [0, 1.8, 4.6], [0, 1.9, 0], 46); }],
  // ----- elle revient
  ['Dans la brume, la femme', S => { ENV.dehors(S, { fog: 0.18 }); M2(S, { h: 1.75 }); const b = bell(S, { x: 0, y: 1.0, z: 0.3, s: 0.56, ...mossy }); onUpdate(lt => { const k = clamp((lt - 0.55) / 0.35, 0, 1); b.position.y = 1.0 - 0.62 * k * k; b.rotation.z = k * 1.5; }); hit(0.9, W2, 0.5, 0.05, false); return V([0, 1.1, 3.6], [0, 0.95, 3.2], [0, 0.95, 0]); }],
  ['Elle cligne', S => { ENV.void(S, TEAL); const L = [['mereVide', 'neutral', 0, 0.3], ['mereEff', 'closed', 0.3, 0.55], ['mereEff', 'neutral', 0.55, 0.8], ['mereOld', 'closed', 0.8, 1.0], ['mereOld', 'shock', 1.0, 99]]; L.forEach(([n, e, a, b]) => showAt(C(S, n, { h: 1.8, expr: e, res: 4, blink: false }), a, b)); hit(1.0, GO, 0.7, 0.04, false); return faceIn(1.8, 1.25); }, 1.25],
  ['Elle voit une grande', S => { ENV.dehors(S, { mood: 'aube', fog: 0.16 }); N(S, { h: 1.65, expr: 'cry' }); glowSprite(S, '#FFD890', 4, 0, 1.2, -0.6, 0.35); return near(1.7, 1.2); }],
  ['Elle pose une main', S => { ENV.dehors(S, { mood: 'aube', fog: 0.14 }); N(S, { h: 1.7, x: -0.1, expr: 'cry', res: 4, blink: false }); const h = hand(S, { x: 1.0, y: 1.1, z: 0.12, w: 0.85, c: '#8A3A4A' }); h.rotation.z = -0.3; move(h, [-0.6, 0, 0], 0.1, 0.5); return faceIn(1.7, 1.6); }, 1.35],
  ['Une main chaude', S => { ENV.void(S, GOLD); N(S, { h: 1.7, x: -0.1, expr: 'closed', res: 4 }); hand(S, { x: 0.4, y: 1.08, z: 0.12, w: 0.85, rz: -0.3, c: '#8A3A4A' }); glowSprite(S, '#FFC870', 1.8, 0.1, 1.1, 0.2, 0.35); hit(0.04, GO, 0.6, 0.02, false); return faceIn(1.7, 1.35); }, 1.5],
  ['Et elle dit, tout', S => { ENV.dehors(S, { mood: 'aube', fog: 0.14 }); C(S, 'mereOld', { h: 1.8, expr: 'cry', res: 4 }); return faceIn(1.8, 1.5); }],
  ['Tu as grandi', S => { ENV.dehors(S, { mood: 'aube', fog: 0.16 }); glowSprite(S, '#FFD890', 6, 0, 1.3, -1, 0.5); C(S, 'mereOld', { x: 0.28, h: 1.75, expr: 'smileClosed', pose: 'hug' }); N(S, { x: -0.25, z: 0.08, h: 1.5, expr: 'closed', pose: 'hug' }); hit(0.05, GO, 0.6, 0.02, false); return near(1.75, 1.05); }, 1.1],
  // ----- les autres
  ['Et derrière elles', S => { ENV.dehors(S, { near: 6, far: 28, fog: 0.16 }); crowd(S, { rows: 5, per: 8, z: -1.4, sway: 0 }); C(S, 'mereOld', { x: 0.28, z: 0.7, h: 1.6, pose: 'hug', expr: 'smileClosed' }); N(S, { x: -0.25, z: 0.78, h: 1.4, pose: 'hug', expr: 'closed' }); return V([0, 1.5, 4.8], [0, 1.9, 5.8], [0, 1.4, -1], 45); }, 1.1],
  ['Ils attendent', S => { ENV.void(S, DK); creuxFace(S, { s: 1.8, y: 1.45 }).forEach(m => tilt(m, 0.18, 0.1, 0.5)); return V([0, 1.5, 2.7], [0, 1.5, 2.4], [0, 1.48, 0], 40); }, 1.4],
  ['Alors sur le mur', S => { ENV.rempart(S); C(S, 'vilCo', { h: 1.7, expr: 'shock', pose: 'reach' }); cri(S, 0, 1.13, { R: 4 }); lines(0.5, GO); return near(1.75, 1.2); }],
  ['Une autre, celui', S => { ENV.rempart(S); C(S, 'vilDo', { x: 0, h: 1.65, expr: 'shock', pose: 'reach' }); cri(S, 0, 1.1, { R: 4 }); lines(0.5, GO); return near(1.7, 1.15); }],
  ['Chacun avait un nom', S => { ENV.rempart(S); mur(S, 'cry'); return V([-0.8, 1.35, 3.6], [0.8, 1.35, 3.6], [-0.6, 1.2, 0], 44, { lookTo: [0.6, 1.2, 0] }); }, 1.4],
  ['depuis des années', S => { ENV.dehors(S, { mood: 'aube', near: 5, far: 22, fog: 0.16 }); [['vilAo', -1.8, -0.5], ['tiam', -0.6, 0.1], ['vilBo', 0.6, 0.1], ['vilDo', 1.8, -0.5]].forEach(([n, x, z], i) => morph(S, n, 0.15 + i * 0.2, { x, z, expr: 'cry' })); return V([0, 1.5, 4.6], [0, 1.5, 4.1], [0, 1.4, 0], 44); }, 1.7],
  ['Et Orsan fait', S => { ENV.porte(S, { mood: 'aube' }); O(S, { z: -0.6, back: true }); return V([0, 1.5, 3.8], [0, 1.5, 3.0], [0, 1.5, -3]); }],
  ['il y a quarante ans', S => { ENV.void(S, DK); showAt(C(S, 'orsanJ', { h: 1.8, expr: 'closed', res: 4 }), 0, 0.5); showAt(O(S, { h: 1.8, expr: 'determined', res: 4, z: 0.004 }), 0.5); hit(0.5, W2, 0.6, 0.04, false); return faceIn(1.8, 1.5); }],
  ['Il ouvre la porte', S => { ENV.porte(S, { mood: 'aube', open: 0.2 }); O(S, { z: -0.9, back: true, h: 1.6 }); glowSprite(S, '#FFE0A8', 11, 0, 1.8, -4.4, 0.8); hit(0.45, GO, 0.8, 0.04, false); fadeEnd(1.9, 0.6); return V([0, 1.5, 3.4], [0, 1.7, 4.4], [0, 1.8, -3]); }],
];
