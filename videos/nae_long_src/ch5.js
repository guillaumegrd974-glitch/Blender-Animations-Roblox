// Chapitre 5 : TROIS COUPS CONTRE LA PORTE
import * as K from './kit.js';
const { THREE, ENV, C, N, I, MM, V, P, near, faceIn, PAL, W2, REDC, GO, TE, txt, tealT, goldT, hit, flashAt, impactAt, lines, tint, showAt, fadeEnd, fadeIn, move, run, shiver, kneel, vils, horde, eye, creux, creuxFace, crowd, bell, sound, lamp, hand, claws, tilt, root, hammer, slate, scarfOnGround, mossy, glowSprite, particles, box, M, T, onUpdate, clamp, ease, shakeAt, overlay, morph, names, cri, HB, PP, hop, big3, souffle } = K;
const { DK, RD, GOLD, TEAL, HOT } = PAL;

const O = (S, o = {}) => C(S, 'orsan', { h: 1.7, ...o });
const VM = [['vilA', -1.7, -1.2], ['vilB', -0.8, -1.6], ['vilC', 0.9, -1.6], ['vilD', 1.8, -1.2], ['vilA', 2.7, -2.2], ['vilC', -2.7, -2.2]];
const MB = (S, o = {}) => HB(S, 'mereN', { h: 1.75, ...o });
const knock = n => S => { ENV.porte(S, {}); sound(S, 0, 1.7, -2.8, { R: 2.4 + n * 0.5, every: 0.1, once: true, color: '#BFEFFF' }); hit(0.03, W2, 0.55, 0.05 + n * 0.02, n === 2); return V([0, 1.7, 1.6 - n * 0.9], [0, 1.7, 1.4 - n * 0.9], [0, 1.75, -3]); };
export default [
  ['Ilo est rentré', S => { ENV.porte(S, { ajar: true }); run(I(S, { z: -3.4, h: 1.2, expr: 'cry' }), 2.0); run(lamp(S, { x: 0.32, y: 0.55, z: -3.25, s: 0.3 }), 2.0); fadeIn(0.2); return V([0, 1.2, 3.4], [0, 1.15, 2.9], [0, 0.95, -1]); }],
  ['Et la première chose', S => { ENV.bourg(S, { mood: 'nuit' }); I(S, { h: 1.3, expr: 'determined' }); vils(S, VM); return near(1.4, 0.95); }, 1.5],
  ["c'est ce que personne", S => { ENV.bourg(S, { mood: 'nuit' }); vils(S, [['vilA', -1.2, 0], ['vilB', -0.4, 0.2], ['vilC', 0.4, 0.2], ['vilD', 1.2, 0]]); return near(1.75, 1.2); }, 1.8],
  ['depuis quarante ans', S => { ENV.void(S, DK); big3(S, '40 ANS', { ...tealT }); return V([0, 1.6, 4], [0, 1.6, 3.5], [0, 1.6, 0]); }],
  ['Il parle', S => { ENV.void(S, GOLD); I(S, { h: 1.6, expr: 'open', res: 4 }); cri(S, 0, 1.06, { R: 2.4 }); hit(0.03, GO, 0.8, 0.06); return faceIn(1.6, 1.6); }],
  ['Il se plante', S => { ENV.bourg(S, { mood: 'nuit' }); O(S, { x: 0.65, z: -0.2 }); move(I(S, { x: -2.2, h: 1.2, expr: 'determined' }), [1.6, 0, 0], 0, 0.5); return near(1.65, 1.0); }, 1.35],
  ['et il dit', S => { ENV.bourg(S, { mood: 'nuit' }); I(S, { h: 1.6, expr: 'determined', res: 4 }); lines(0.4, GO); return faceIn(1.6, 1.8); }],
  ['Ma sœur est dehors', S => { ENV.bourg(S, { mood: 'nuit' }); I(S, { h: 1.5, expr: 'shock', pose: 'fists', res: 4 }); cri(S, 0, 1.0, { R: 4 }); lines(0.8, GO); shakeAt(0, 1.4, 0.03); return near(1.55, 0.98); }],
  ['Ouvrez la porte', S => { ENV.porte(S, {}); I(S, { z: -0.6, h: 1.3, back: true, pose: 'fists' }); cri(S, 0, 1.1, { z: -0.8, R: 5 }); hit(0.04, GO, 0.8, 0.07); lines(0.7, GO); return V([0, 1.2, 3.4], [0, 1.3, 2.6], [0, 1.6, -3]); }],
  // ----- on attend les Creux
  ['Tout le village se', S => { ENV.bourg(S, { mood: 'nuit' }); vils(S, VM.map(([n, x, z]) => [n, x, z + 1.2, 'shock']), { blink: false }); hit(0.05, W2, 0.5, 0.03); return V([0, 1.4, 4.4], [0, 1.4, 4.1], [0, 1.2, 0], 44); }, 1.8],
  ['On attend les', S => { ENV.bourg(S, { mood: 'nuit' }); C(S, 'vilB', { h: 1.75, expr: 'shock', res: 4, blink: false }); return faceIn(1.75, 1.6); }],
  ['Mais rien ne', S => { ENV.porte(S, {}); K.fog(S, { op: 0.2, z0: -1, d: 2 }); return V([0, 1.6, 2.6], [0, 1.6, 2.2], [0, 1.8, -3]); }],
  ['Ils sont loin', S => { ENV.dehors(S, { near: 6, far: 26, fog: 0.2 }); crowd(S, { rows: 3, per: 6, z: -7, tint: '#2A3C40' }); return V([0, 1.7, 4], [0, 1.8, 4.6], [0, 1.4, -5]); }],
  ['Ils suivent les', S => { ENV.dehors(S, { near: 5, far: 22, fog: 0.16 }); crowd(S, { rows: 3, per: 6, z: -2.4 }); HB(S, 'mereEff', { x: -0.45, z: 0.2, h: 1.6, sw: 0.2, b: mossy }); HB(S, 'nae', { x: 0.5, z: 0.3, h: 1.45, expr: 'sad', sw: 0.2 }); sound(S, 0, 0.9, 0.5, { R: 3, every: 0.3 }); return V([0, 1.4, 4.8], [0, 1.45, 4.3], [0, 1.25, 0], 44); }, 1.2],
  ['Et le vieil homme', S => { ENV.bourg(S, { mood: 'nuit' }); const m = O(S, { expr: 'pained', h: 1.7 }); move(m, [0, -0.5, 0], 0.3, 0.35); I(S, { x: -1.0, z: 0.4, h: 1.15, expr: 'neutral' }); hit(0.62, W2, 0.4, 0.06, false); return V([0, 1.2, 4], [0, 1.0, 3.4], [-0.1, 0.9, 0]); }, 1.4],
  ['Parce que cette phrase', S => { ENV.void(S, DK); O(S, { h: 1.8, expr: 'shock', res: 4, blink: false }); return faceIn(1.8, 1.6); }],
  ["il l'a déjà", S => { ENV.void(S, DK); O(S, { h: 1.8, expr: 'cry', res: 4, blink: false }); flashAt(0.35, 0.5, GO, 0.9); return faceIn(1.8, 1.25); }, 1.2],
  // ----- il y a sept ans
  ['Il y a sept ans', S => { ENV.bourg(S, { mood: 'nuit' }); O(S, { x: 0.8, expr: 'cold' }); run(MM(S, { x: -2.4, expr: 'cry' }), 0, 1.5); txt(S, 'IL Y A 7 ANS', { ...goldT, y: 2.35, w: 2.4, fs: 200 }); return V([0, 1.5, 4.6], [0, 1.45, 4.1], [0, 1.4, 0]); }, 1.8],
  ['une gardienne est', S => { ENV.bourg(S, { mood: 'nuit' }); MM(S, { x: -0.5, expr: 'open', pose: 'reach' }); O(S, { x: 0.65, z: -0.2, expr: 'cold' }); return near(1.75, 1.15); }, 1.25],
  ['Sa petite fille', S => { ENV.dehors(S, { fog: 0.3 }); C(S, 'naeKid', { h: 1.1, expr: 'cry' }); return V([0, 1.3, 4.4], [0, 1.0, 3.0], [0, 0.75, 0]); }],
  ['Orsan a dit non', S => { ENV.void(S, RD); O(S, { h: 1.8, x: P(-0.5, 0), expr: 'cold', res: 4 }); txt(S, 'NON', { x: P(0.8, 0), y: P(1.4, 2.0), w: 1.7, fs: 340 }); hit(0.3, REDC, 0.8, 0.06); return V([0, 1.38, 3], [0, 1.38, 2.6], [0, 1.38, 0], 40); }, 1.35],
  ["La règle, c'est", S => { ENV.void(S, DK); slate(S, ['LA RÈGLE,', "C'EST LA RÈGLE"], { y: 1.5, w: 2.4, fs: 96 }); hit(0.04, W2, 0.4, 0.04, false); return V([0, 1.55, 3.5], [0, 1.5, 3.0], [0, 1.5, 0]); }, 1.15],
  ['Alors elle a pris', S => { ENV.clocher(S, { bell: false }); MB(S, { expr: 'determined' }); hit(0.05, GO, 0.5, 0.04, false); return near(1.8, 1.15); }],
  ['elle est sortie', S => { ENV.porte(S, { ajar: true }); C(S, 'mereN', { z: -0.8, h: 1.7, back: true }); run(S.children[S.children.length - 1], -2.4); return V([0, 1.4, 3.6], [0, 1.4, 2.6], [0, 1.3, -3]); }],
  ['et elle a sonné', S => { ENV.dehors(S, { fog: 0.16 }); MB(S, { sw: 0.5, expr: 'determined' }); sound(S, 0, 1, 0.3, { R: 4.4, every: 0.16, nd: 1 }); hit(0.04, GO, 0.7, 0.06, false); lines(0.6, GO); return near(1.8, 1.15); }],
  ['pour que tous les', S => { ENV.dehors(S, { near: 5, far: 22, fog: 0.14 }); crowd(S, { rows: 4, per: 6, z: -2.2, kind: 'reach', sway: 0 }).forEach((m, i) => run(m, 1.3, 0, 10 + i % 4)); MB(S, { z: 0.4, h: 1.5, sw: 0.4, expr: 'determined' }).forEach(m => run(m, 0.6)); lines(0.7, REDC); return V([0, 1.3, 5], [0, 1.35, 4.8], [0, 1.3, 0], 46); }],
  ['La petite est rentrée', S => { ENV.porte(S, { ajar: true }); run(C(S, 'naeKid', { z: -3.6, h: 1.05, expr: 'cry' }), 2.4); lines(0.5, TE); return V([0, 1.1, 3.4], [0, 1.1, 3.0], [0, 0.9, -1]); }],
  ['Orsan a refermé', S => { ENV.porte(S, { close: 0.35 }); O(S, { x: 0.9, z: -1.4, back: true }); C(S, 'naeKid', { x: -0.7, z: 0.2, h: 1.05, expr: 'shock' }); hit(0.88, W2, 0.7, 0.08); return V([0, 1.5, 3.8], [0, 1.5, 3.2], [0, 1.4, -3]); }, 1.4],
  // ----- trois coups
  ['Mais une heure', S => { ENV.porte(S, {}); O(S, { x: 0.5, z: -1.2, back: true }); tint('90,110,140', 0.5); return V([0, 1.5, 3.4], [0, 1.5, 2.6], [0, 1.6, -3]); }],
  ['on a frappé', S => { ENV.void(S, DK); O(S, { h: 1.8, expr: 'shock', res: 4, blink: false }); hit(0.1, W2, 0.6, 0.05); return faceIn(1.8, 1.5); }],
  ['Trois coups', knock(0)], ['coups. Tout', knock(1)], ['doucement', knock(2)],
  ['Elle avait réussi', S => { ENV.dehors(S, { mood: 'aube', fog: 0.2 }); MB(S, { expr: 'smile' }); glowSprite(S, '#FFD890', 5, 0, 1.4, -1, 0.35); return near(1.75, 1.15); }],
  ['Elle était revenue', S => { ENV.porte(S, { mood: 'aube' }); C(S, 'mereN', { z: -1.4, h: 1.7, back: true, pose: 'reach' }); return V([0.4, 1.5, 3], [0.2, 1.5, 2.2], [0, 1.4, -3]); }],
  ['Elle voulait juste', S => { ENV.hutte(S); MM(S, { x: -0.1, expr: 'smileClosed', pose: 'hug' }); C(S, 'naeKid', { x: 0.5, z: 0.1, h: 1.05, expr: 'smile' }); C(S, 'ilo', { x: -0.7, z: 0.15, h: 0.7, expr: 'smileClosed' }); flashAt(0, 0.4, GO, 0.8); return near(1.65, 1.0); }, 1.05],
  ['Mais au loin', S => { ENV.dehors(S, { near: 6, far: 26, fog: 0.2 }); crowd(S, { rows: 3, per: 7, z: -6, tint: '#22343A' }).forEach(m => move(m, [0, 0, 1.4], 0, 2, false)); return V([0, 1.6, 3.6], [0, 1.6, 2.8], [0, 1.5, -5]); }],
  ['les Creux revenaient', S => { ENV.dehors(S, { fog: 0.14 }); crowd(S, { rows: 3, per: 5, z: -1.6, kind: 'reach' }).forEach((m, i) => run(m, 1, 0, 9 + i % 3)); hit(0.04, REDC, 0.5, 0.05); return V([0, 1.3, 4.8], [0, 1.35, 4.5], [0, 1.5, 0], 44); }, 1.25],
  ['Orsan a posé sa', S => { ENV.void(S, { top: '#1A100A', bottom: '#4A3424', light: '#FFE0C0' }); box(S, 4, 4, 0.1, M.lam('#E8DCD0', T.wood('#6A4C34', '#3A281A', [1, 1])), 0, 1.5, -0.2); box(S, 2.6, 0.22, 0.14, M.lam('#5A5E66'), 0, 1.45, -0.05); const h = hand(S, { x: 1.7, y: 1.45, z: 0.14, w: 1.3, c: '#5A4A6E' }); move(h, [-1.1, 0, 0], 0.1, 0.6); return V([0, 1.5, 2.7], [0, 1.48, 2.3], [0, 1.46, 0], 42); }, 1.9],
  ["Et il n'a pas ouvert", S => { ENV.void(S, DK); const m = O(S, { h: 1.8, expr: 'closed', res: 4 }); tilt(m, 0.05, 0.3, 0.5); hit(0.75, W2, 0.5, 0.05); return faceIn(1.8, 1.3); }, 1.25],
  // ----- elle repart
  ['Elle aurait pu crier', S => { ENV.dehors(S, { fog: 0.18 }); MM(S, { h: 1.8, expr: 'cry', res: 4, blink: false }); return faceIn(1.8, 1.7); }],
  ['Elle aurait pu se', S => { ENV.void(S, RD); MM(S, { h: 1.8, expr: 'angry', res: 4, blink: false }); lines(0.7, REDC); return faceIn(1.8, 1.4); }, 1.1],
  ["Il suffisait d'un", S => { ENV.void(S, GOLD); bell(S, { y: 2.3, s: 1.5 }); hand(S, { x: 1.15, y: 1.6, z: 0.5, w: 1.0 }); return V([0, 1.75, 4.2], [0, 1.7, 3.5], [0, 1.65, 0]); }, 1.5],
  ['et le village mourait', S => { ENV.bourg(S, { mood: 'rouge', fog: 0.2 }); crowd(S, { rows: 3, per: 6, z: -1, kind: 'reach' }); hit(0.05, REDC, 0.8, 0.07); lines(0.8, REDC); return V([0, 1.3, 5], [0, 1.4, 4.5], [0, 1.45, 0], 46); }, 1.25],
  ['Elle a repris sa', S => { ENV.dehors(S, { fog: 0.18 }); const [m, b] = MB(S, { expr: 'determined' }); b.position.y -= 0.55; move(b, [0, 0.55, 0], 0.1, 0.5); return V([0, 1.2, 3.4], [0, 1.15, 2.8], [0, 1.1, 0]); }],
  ['Elle a fait demi-tour', S => { ENV.dehors(S, { near: 3, far: 14, fog: 0.3 }); run(C(S, 'mereN', { h: 1.7, back: true }), -1.2, 0, 6); return V([0, 1.4, 3.8], [0, 1.4, 3.4], [0, 1.2, -1]); }],
  ['Et elle les a emmenés', S => { ENV.dehors(S, { near: 6, far: 28, fog: 0.16 }); crowd(S, { rows: 5, per: 7, z: -1.6, tint: '#5A6C6A' }).forEach(m => move(m, [0, 0, 0.8], 0, 2, false)); MB(S, { z: 0.8, h: 1.5, sw: 0.4, expr: 'determined' }); sound(S, 0, 0.9, 1.1, { R: 3.4, every: 0.3 }); return V([0, 1.5, 4.6], [0, 2.3, 6.2], [0, 1.2, 0], 44); }, 1.15],
  ['Depuis, chaque nuit', S => { ENV.dehors(S, { fog: 0.2 }); HB(S, 'mereN', { h: 1.7, sw: 0.3, expr: 'sad' }); sound(S, 0, 0.95, 0.3, { R: 3, every: 0.25, nd: 1 }); return near(1.75, 1.1); }],
  ['Chaque nuit, elle les', S => { ENV.dehors(S, { fog: 0.2 }); HB(S, 'mereOld', { h: 1.7, sw: 0.3, expr: 'pained', b: mossy }); crowd(S, { rows: 2, per: 5, z: -1.8 }); sound(S, 0, 0.95, 0.3, { R: 3, every: 0.25, nd: 1 }); return near(1.75, 1.1); }],
  ['Et chaque nuit, les vieux', S => { ENV.hutte(S); C(S, 'vilCo', { x: -0.45, h: 1.7, expr: 'sad' }); C(S, 'orsan', { x: 0.5, h: 1.7, expr: 'closed' }); sound(S, 0.9, 2, -2, { R: 2, every: 0.35, color: '#9AF0E8' }); return near(1.75, 1.15); }, 1.3],
  ['Ils savaient tous', S => { ENV.bourg(S, { mood: 'nuit' }); PP(S, [['vilCo', -0.95, 0, 'closed'], ['orsan', 0, 0.2, 'closed'], ['vilAo', 0.95, 0, 'closed'], ['vilBo', -1.9, -0.8, 'closed'], ['vilDo', 1.9, -0.8, 'closed']]); hit(0.05, W2, 0.6, 0.04); return near(1.75, 1.15); }, 1.9],
  ["Ils ont préféré", S => { ENV.void(S, RD); big3(S, 'LA TRAÎTRESSE', { w: 3.0 }); hit(0.7, REDC, 0.6, 0.04); return V([0, 1.6, 4.0], [0, 1.6, 3.5], [0, 1.6, 0]); }],
  ["C'était plus facile", S => { ENV.bourg(S, { mood: 'nuit' }); C(S, 'orsan', { h: 1.8, expr: 'cry', res: 4 }); return faceIn(1.8, 1.7); }],
  ['que de lui dire', S => { ENV.dehors(S, { near: 5, far: 20, fog: 0.26 }); run(C(S, 'mereOld', { z: -1.5, h: 1.7, back: true }), -0.5, 0, 4); txt(S, 'MERCI', { ...goldT, y: 2.35, w: 2.0, fs: 230 }); fadeEnd(1.6, 0.5); return V([0, 1.6, 3.8], [0, 1.65, 4.4], [0, 1.5, -1]); }],
];
