// Chapitre 6 : LES NOMS
import * as K from './kit.js';
const { THREE, ENV, C, N, I, MM, V, P, near, faceIn, PAL, W2, REDC, GO, TE, txt, tealT, goldT, hit, flashAt, impactAt, lines, tint, showAt, fadeEnd, fadeIn, move, run, shiver, kneel, vils, horde, eye, creux, creuxFace, crowd, bell, sound, lamp, hand, claws, tilt, root, hammer, slate, scarfOnGround, mossy, glowSprite, particles, box, M, T, onUpdate, clamp, ease, shakeAt, overlay, morph, names, cri, HB, PP, hop, big3, souffle } = K;
const { DK, RD, GOLD, TEAL, HOT } = PAL;

const hN = (S, o = {}) => HB(S, 'nae', { h: 1.6, ...o });
const ME = (S, o = {}) => HB(S, 'mereEff', { h: 1.75, blink: false, sw: 0.18, b: mossy, ...o });
const walk = (L, v = 0.35) => L.forEach(m => run(m, v, 0, 5));
const flash1 = (n, x = 0) => S => { ENV.dehors(S, { fog: 0.16 }); morph(S, n, 0.22, { x }); txt(S, { lise: 'LISE', bastien: 'BASTIEN', anouk: 'ANOUK' }[n], { ...goldT, y: 2.45, w: 2.0, fs: 230, z: 0.2 }); hit(0.22, GO, 0.8, 0.06); return V([0, 1.5, 3.8], [0, 1.5, 3.2], [0, 1.55, 0], 42); };
export default [
  ['Au même moment', S => { ENV.dehors(S, { near: 5, far: 22, fog: 0.22 }); crowd(S, { rows: 3, per: 6, z: -2.6, tint: '#4A5C5C' }); walk(ME(S, { x: 0.5, z: -0.4 })); walk(hN(S, { x: -0.5, z: -0.2, h: 1.5, expr: 'sad' })); fadeIn(0.2); return V([0, 1.5, 5], [0, 1.45, 4.6], [0, 1.2, 0], 44); }, 1.15],
  ['Naé marche à', S => { ENV.dehors(S, { fog: 0.2 }); walk(ME(S, { x: 0.5 })); walk(hN(S, { x: -0.45, z: 0.1, h: 1.5, expr: 'smile' })); return near(1.7, 1.1); }, 1.25],
  ['Elle lui parle', S => { ENV.dehors(S, { fog: 0.18 }); N(S, { h: 1.7, expr: 'open', res: 4 }); return faceIn(1.7, 1.7); }],
  ['Elle lui raconte', S => { ENV.hutte(S); I(S, { x: 0.35, h: 1.15, expr: 'smile' }); N(S, { x: -0.35, h: 1.55, expr: 'smile' }); flashAt(0, 0.3, GO, 0.6); return near(1.6, 0.95); }],
  ['la tour', S => { ENV.clocher(S, { swing: 0.15 }); N(S, { z: 0.4, x: -0.5, h: 1.6, back: true }); return V([0, 1.8, 4.2], [0, 1.8, 3.8], [0, 1.7, 0]); }, 1.3],
  ['les sept ans', S => { ENV.void(S, DK); big3(S, '7 ANS', { ...tealT, fs: 300 }); return V([0, 1.6, 4], [0, 1.6, 3.6], [0, 1.6, 0]); }],
  ['Rien. Sa', S => { ENV.void(S, TEAL); C(S, 'mereEff', { h: 1.8, res: 4, blink: false }); hit(0.05, W2, 0.4, 0.03, false); return faceIn(1.8, 1.35); }],
  ['Sa mère a oublié', S => { ENV.dehors(S, { fog: 0.2 }); ME(S); txt(S, '? ? ?', { ...tealT, y: 2.2, w: 1.8, fs: 260 }); return near(1.85, 1.35); }],
  ['Elle a oublié ses', S => { ENV.bourg(S, { mood: 'or' }); MM(S, { expr: 'smile' }); const a = C(S, 'naeKid', { x: -0.7, z: 0.2, h: 1.05, expr: 'smile' }), b = C(S, 'ilo', { x: 0.7, z: 0.2, h: 0.75, expr: 'smile' }); showAt(a, 0, 0.55); showAt(b, 0, 0.9); flashAt(0.55, 0.2, TE, 0.5); flashAt(0.9, 0.2, TE, 0.5); return near(1.7, 1.0); }, 1.35],
  ["Elle n'a pas oublié", S => { ENV.dehors(S, { fog: 0.18 }); ME(S, { sw: 0.35 }); sound(S, 0, 0.95, 0.4, { R: 3, every: 0.25, nd: 1 }); return V([0, 1.1, 3], [0, 1.02, 2.3], [0, 0.95, 0]); }, 1.2],
  // ----- les marques
  ['Naé serre sa', S => { ENV.dehors(S, { fog: 0.2 }); hN(S, { expr: 'closed' }); return V([0, 1.2, 3.2], [0, 1.1, 2.6], [0, 1.05, 0]); }],
  ['Et pour la première', S => { ENV.dehors(S, { fog: 0.16 }); bell(S, { y: 2.1, s: 1.4, rz: 0.35 }); const h = hand(S, { x: 1.5, y: 1.0, z: 0.4, w: 1.1, c: '#4A4458' }); move(h, [-0.7, 0.25, 0], 0.2, 0.7); return V([0, 1.4, 3.4], [0.1, 1.3, 2.8], [0.1, 1.4, 0]); }, 1.5],
  ['Il y a des marques', S => { ENV.void(S, DK); names(S, { w: 7, y: 0.55 }); hit(0.1, GO, 0.4, 0.03, false); return V([0, 1.5, 1.7], [0.3, 1.5, 1.5], [0.2, 1.5, 0], 38); }, 1.4],
  ['Des lettres', S => { ENV.void(S, DK); names(S, { w: 6 }); return V([-0.9, 1.9, 1.9], [0.8, 1.7, 1.9], [-0.7, 1.8, 0], 40, { lookTo: [0.7, 1.6, 0] }); }, 1.4],
  ['Des noms', S => { N(S, { h: 1.7, expr: 'shock', res: 4, blink: false }); ENV.void(S, GOLD); hit(0.05, GO, 0.6, 0.04); return faceIn(1.7, 1.4); }],
  ['Quarante et un noms', S => { ENV.void(S, DK); names(S, { w: 4.2, y: 1.72 }); hit(0.05, GO, 0.7, 0.05, false); return V([0, 1.5, 2.4], [0, 1.5, 4.0], [0, 1.5, 0], 44); }, 1.75],
  ["C'est Orsan qui", S => { ENV.hutte(S); HB(S, 'orsanJ', { h: 1.75, expr: 'cry' }); return near(1.8, 1.15); }],
  ["Il n'a jamais eu", S => { ENV.void(S, DK); C(S, 'orsanJ', { h: 1.8, expr: 'pained', res: 4, pose: 'cover' }); return faceIn(1.8, 1.6); }],
  ['Alors il les a cachés', S => { ENV.clocher(S, { bs: 1.4 }); C(S, 'orsanJ', { z: 0.4, x: -0.7, h: 1.75, back: true }); return V([0, 1.5, 4], [0, 1.6, 3.2], [0, 1.95, 0]); }, 1.3],
  ['là où personne', S => { ENV.void(S, DK); names(S, { w: 3.6 }); tint('60,50,40', 0.55); return V([0, 1.5, 3.8], [0, 1.5, 3.2], [0, 1.5, 0], 42); }, 1.75],
  // ----- Maro
  ['Naé lit le premier', S => { ENV.dehors(S, { fog: 0.18 }); hN(S, { expr: 'determined' }); return near(1.65, 1.15); }],
  ['À voix haute', S => { ENV.void(S, DK); names(S, { w: 9, x: K.P(3.2, 2.98), y: -1.1 }); return V([0, 1.55, 1.9], [0, 1.55, 1.6], [0, 1.5, 0], 36); }, 1.8],
  ['Maro. Un', S => { ENV.dehors(S, { fog: 0.16 }); N(S, { h: 1.7, expr: 'open', res: 4 }); cri(S, 0, 1.13, { R: 2.6 }); hit(0.04, GO, 0.5, 0.03, false); return faceIn(1.7, 1.6); }],
  ["Un Creux s'arrête", S => { ENV.dehors(S, { fog: 0.18 }); crowd(S, { rows: 2, per: 5, z: -2.2, tint: '#5A6C6A', gap: 0.5 }).forEach(m => move(m, [0, 0, 0.8], 0, 1.4, false)); creux(S, { z: -0.2, h: 2.6, sway: 0 }); hit(0.3, W2, 0.5, 0.04); return V([0, 1.5, 4.4], [0, 1.6, 3.5], [0, 1.6, 0]); }, 1.1],
  ['Elle répète', S => { ENV.dehors(S, { fog: 0.16 }); N(S, { h: 1.65, expr: 'shock', pose: 'fists', res: 4 }); cri(S, 0, 1.1, { R: 4 }); lines(0.8, GO); txt(S, 'MARO !', { ...goldT, y: 1.98, w: 2.0, fs: 240, z: -0.2 }); hit(0.45, GO, 0.7, 0.06); return near(1.75, 1.3); }],
  ['Il tourne la tête', S => { ENV.void(S, DK); creuxFace(S, { s: 1.8, y: 1.45 }).forEach(m => { tilt(m, -0.25, 0.1, 0.4); }); return V([0, 1.5, 2.9], [0, 1.5, 2.4], [0, 1.48, 0], 40); }, 1.4],
  ['Et sur ce visage', S => { ENV.void(S, TEAL); shiver(creuxFace(S, { s: 2.2, y: 1.4 })[0], 0.008); return V([0, 1.6, 2.2], [0, 1.6, 1.7], [0, 1.6, 0], 40); }, 1.3],
  ['Une paupière', S => { ENV.void(S, TEAL); const a = C(S, 'maro', { h: 1.8, expr: 'closed', res: 4, tint: '#8AA8A8' }); shiver(a, 0.005); hit(0.05, W2, 0.4, 0.02, false); return faceIn(1.8, 1.3); }, 1.15],
  ['Puis un regard', S => { ENV.void(S, GOLD); C(S, 'maro', { h: 1.8, expr: 'shock', res: 4, blink: false }); hit(0.1, GO, 0.9, 0.06); return faceIn(1.8, 1.15); }, 1.25],
  ["C'est un homme", S => { ENV.dehors(S, { fog: 0.16 }); glowSprite(S, '#FFD890', 4, 0, 1.2, -0.5, 0.35); C(S, 'maro', { h: 1.75, expr: 'shock' }); crowd(S, { rows: 1, per: 4, z: -1.8, gap: 0.6, tint: '#5A6C6A' }); return V([0, 1.2, 3.6], [0, 1.15, 4.0], [0, 1.0, 0]); }],
  ['Il tremble', S => { ENV.dehors(S, { fog: 0.16 }); shiver(C(S, 'maro', { h: 1.75, expr: 'cry', pose: 'chest' }), 0.018); return near(1.8, 1.2); }],
  ['Il regarde ses mains', S => { ENV.dehors(S, { fog: 0.12 }); shiver(hand(S, { x: 0.62, y: 1.3, z: 0, w: 1.3, c: '#4A6A5A' }), 0.01); shiver(hand(S, { x: -0.62, y: 1.3, z: 0, w: 1.3, c: '#4A6A5A', flip: true }), 0.01); return V([0, 1.6, 2.8], [0, 1.45, 2.4], [0, 1.3, 0]); }, 1.6],
  ['La cloche… elle', S => { ENV.dehors(S, { fog: 0.16 }); C(S, 'maro', { x: 0.55, h: 1.75, expr: 'cry' }); N(S, { x: -0.55, z: 0.1, h: 1.55, expr: 'shock', blink: false }); return near(1.75, 1.15); }, 1.35],
  // ----- elle comprend
  ['Et là, Naé comprend', S => { flashAt(0.6, 0.4, GO, 0.8); return eye(S, { wide: 1, tear: 1, d0: 1.2, d1: 0.7 }); }],
  ['Ils ne couraient pas', S => { ENV.dehors(S, { mood: 'rouge', fog: 0.12 }); crowd(S, { rows: 3, per: 5, z: -2, kind: 'reach', sway: 0 }).forEach((m, i) => run(m, 1.4, 0, 11 + i % 4)); lines(0.8, REDC); hit(0.04, REDC, 0.5, 0.05); return V([0, 1.2, 5], [0, 1.25, 4.6], [0, 1.45, 0], 45); }, 1.2],
  ['pour tuer', S => { ENV.void(S, RD); creuxFace(S, { s: 1.8, y: 1.45, openAt: 0 }); return V([0, 1.5, 2.8], [0, 1.45, 2.3], [0, 1.45, 0], 40); }, 1.3],
  ['Ils couraient vers', S => { ENV.porte(S, { mood: 'or', open: 0.1 }); PP(S, [['lise', -1.0, 0.2], ['tiam', 0, 0.5], ['anouk', 1.0, 0.2]], { back: true }).forEach((m, i) => run(m, -1.2, 0, 11 + i)); hit(0.04, GO, 0.7, 0.04, false); return V([0, 1.5, 4.8], [0, 1.45, 4.0], [0, 1.3, -2]); }, 1.4],
  ['pour rentrer', S => { ENV.void(S, GOLD); big3(S, 'RENTRER', { ...goldT, fs: 230 }); hit(0.05, GO, 0.8, 0.05, false); return V([0, 1.6, 3.9], [0, 1.6, 3.4], [0, 1.6, 0]); }],
  ['Depuis quarante ans, ils', S => { ENV.dehors(S, { near: 6, far: 24, fog: 0.2 }); crowd(S, { rows: 4, per: 6, z: -1.4, sway: 0.02 }); return V([0, 1.5, 4.4], [0, 1.8, 5.4], [0, 1.4, 0], 44); }],
  ["qu'on les appelle", S => { ENV.void(S, DK); creuxFace(S, { s: 1.8, y: 1.45 }).forEach(m => tilt(m, 0.22, 0.1, 0.5)); return V([0, 1.5, 2.6], [0, 1.5, 2.3], [0, 1.48, 0], 40); }, 1.4],
  ['Et nous, on se', S => { ENV.bourg(S, { mood: 'nuit' }); vils(S, [['vilA', -1.2, 0], ['vilB', -0.4, 0.2], ['vilC', 0.4, 0.2], ['vilD', 1.2, 0]]); tint('80,90,110', 0.4); hit(0.05, W2, 0.4, 0.03); return near(1.75, 1.2); }, 1.9],
  // ----- elle crie les noms
  ['Alors elle crie', S => { ENV.dehors(S, { fog: 0.14 }); N(S, { h: 1.6, expr: 'shock', pose: 'wide' }); cri(S, 0, 1.06, { R: 5 }); lines(0.9, GO); shakeAt(0, 1, 0.03); return near(1.7, 1.1); }],
  ['Lise ! Bas', flash1('lise')], ['Bastien', flash1('bastien')], ['Anouk', flash1('anouk')],
  ['Et à chaque nom', S => { ENV.dehors(S, { near: 5, far: 22, fog: 0.14 }); [['vilBo', -1.8, -0.6], ['lise', -0.9, 0], ['maro', 0, 0.3], ['anouk', 0.9, 0], ['bastien', 1.8, -0.6], ['vilDo', -0.5, -1.4], ['vilAo', 0.6, -1.5]].forEach(([n, x, z], i) => morph(S, n, 0.15 + i * 0.16, { x, z, expr: i % 2 ? 'cry' : 'shock' })); return V([0, 1.5, 4.8], [0, 1.5, 4.2], [0, 1.35, 0], 44); }, 1.6],
  ["redevient quelqu'un", S => { ENV.dehors(S, { mood: 'aube', fog: 0.16 }); PP(S, [['lise', -0.4, 0.1, 'cry', 'hug'], ['bastien', 0.35, 0.1, 'smileClosed', 'hug'], ['maro', -1.6, -0.7, 'smile'], ['anouk', 1.6, -0.7, 'cry'], ['tiam', 0, -1.4, 'shock']]); hit(0.04, GO, 0.6, 0.03, false); return near(1.75, 1.1); }, 1.5],
  // ----- il en manque un
  ['Elle arrive au', S => { ENV.void(S, DK); names(S, { w: 6, x: 0, y: 2.6 }); return V([0, 1.0, 2.6], [0, 0.95, 2.0], [0, 0.95, 0], 40); }, 1.4],
  ['Elle cherche encore', S => { ENV.dehors(S, { fog: 0.18 }); const m = hN(S, { h: 1.6, expr: 'pained' }); shiver(m[1], 0.02); return near(1.65, 1.05); }],
  ['Elle retourne la', S => { ENV.dehors(S, { fog: 0.16 }); const b = bell(S, { y: 1.8, s: 1.3 }); onUpdate(lt => { const k = ease(clamp(lt / 0.9, 0, 1)); b.rotation.x = -k * 2.2; b.position.y = 1.9 - 0.95 * k; }); return V([0, 1.6, 3.2], [0, 1.6, 2.6], [0, 1.55, 0]); }, 1.3],
  ['Celui de sa mère', S => { ENV.void(S, DK); N(S, { h: 1.7, expr: 'cry', res: 4, blink: false }); hit(0.6, W2, 0.5, 0.04); return faceIn(1.7, 1.45); }],
  ['Et devant elle', S => { ENV.dehors(S, { fog: 0.24 }); N(S, { x: -0.6, z: 0.5, h: 1.5, back: true }); C(S, 'mereEff', { x: 0.35, z: -0.3, h: 1.75, blink: false }); return V([0, 1.5, 3.8], [0.1, 1.45, 3.0], [0.1, 1.3, 0]); }, 1.4],
  ['les yeux de sa', S => { ENV.void(S, TEAL); C(S, 'mereEff', { h: 1.8, res: 4, blink: false }); const b = C(S, 'mereVide', { h: 1.8, res: 4, z: 0.004, blink: false }); b.material.transparent = true; onUpdate(lt => { b.material.opacity = clamp((lt - 0.5) / 1.1, 0, 1); }); fadeEnd(2.1, 0.6); return faceIn(1.8, 1.2); }, 1.2],
];
