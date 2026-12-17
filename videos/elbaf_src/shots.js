// One Piece — arc Elbaf : montage dynamique 16:9 calé sur la voix (x1.25)
import { THREE, C, cu, cuIn, cuOut, med, low, tintC, lines, flashAt, shakeAt, impactAt, hit, showAt, fall, walk, fadeOut, fadeEnd, fadeIn, ring, bigText, crowd, burst, texPlane, particles, glowSprite, overlay, setBloom, onUpdate, clamp, ease, lerp, M, rng } from './fx.js';
import { ENV, ship, chest, mug, chainLine, hammer, imuDemon, shadowFigure } from './envs_elbaf.js';

const VC = { red: ['#100000', '#7A0A08', '#FF9080'], gold: ['#100800', '#6A4A08', '#FFE0A0'], blue: ['#00040A', '#0A3A6A', '#A0D0FF'], purple: ['#0A0010', '#3A0A5A', '#E0B0FF'], dark: ['#000000', '#1A1020', '#C0A0C0'], green: ['#000A04', '#0A4A2A', '#A0FFC0'], white: ['#4A5A6A', '#E8F0FA', '#FFFFFF'], sepia: ['#1A1008', '#6A5030', '#FFE8C0'] };
const V = (S, c = 'red', emb = false) => ENV.void(S, { top: VC[c][0], bottom: VC[c][1], light: VC[c][2], embers: emb });
const TC = { red: ['#FF3A2A', '#FF8A1A'], gold: ['#FFD21E', '#FF8A1A'], white: ['#FFFFFF', '#4AA8FF'], purple: ['#E8B0FF', '#8A2AFF'], blue: ['#FFFFFF', '#3AA0FF'] };
// gros plan sur fond coloré, titre optionnel
function por(S, name, o = {}) {
  const c = o.c || 'red'; V(S, c, o.emb);
  C(S, name, { expr: o.expr || 'determined', pose: o.pose, res: 4, back: o.back });
  if (o.title) { const tc = TC[o.tc || 'red']; bigText(S, o.title, { y: 1.8, z: 0.3, w: 1.0, t0: o.t0 ?? 0.05, color: tc[0], glow: tc[1] }); hit(o.t0 ?? 0.05, 0.02); }
  if (o.lines) lines(o.lines, o.lc || '255,200,180');
  if (o.tint) tintC(o.tint, 0.25);
  return o.out ? cuOut(0, 0, 1.2) : cuIn(0, 0, o.d || 1.5);
}
// œil / visage serré
const eye = (S, name, c = 'red', expr = 'angry') => { V(S, c); C(S, name, { expr, res: 4 }); lines(0.7, '255,160,140'); return { from: [0.12, 1.49, 0.8], to: [0.12, 1.49, 0.55], look: [0.12, 1.48, 0], fov: 38, hand: 0.5 }; };
// géant
const G = (S, name, o = {}) => C(S, name, { h: 7, ...o });
const gwide = (z = -4, h = 7, d = 12) => ({ from: [0, 1.2, z + d], to: [0, 1.6, z + d * 0.85], look: [0, h * 0.6, z], fov: 50 });
const gcu = (x = 0, z = 0, h = 7) => cuIn(x, z, 1.5 * h / 2, 1.42 * h / 2);
const crew = ['luffyE', 'zoroE', 'sanji', 'robin', 'usopp', 'brook', 'chopper'];
const giants = ['giantM', 'giantW', 'hajrudin', 'saul', 'giantM'];
function lineUp(S, names, o = {}) { const n = names.length, sp = o.sp || 1.1; return names.map((nm, i) => C(S, nm, { x: (i - (n - 1) / 2) * sp, z: o.z || 0, expr: o.expr || 'smile', pose: o.pose || (i % 2 ? 'fist' : 'down'), seed: i, h: nm === 'chopper' ? 1.1 : 2 })); }
function chained(S, name = 'loki', h = 10, z = -3) { ENV.underworld(S); const l = G(S, name, { h, z, expr: 'angry', pose: 'wide' }); chainLine(S, -h * 0.25, h * 0.62, z + 0.1, -h * 0.9, h * 1.1, z - 1, 22, 0.16 * h / 4); chainLine(S, h * 0.25, h * 0.62, z + 0.1, h * 0.9, h * 1.1, z - 1, 22, 0.16 * h / 4); return l; }
function storm(S) { onUpdate(lt => { const k = (lt * 1.7) % 1; overlay.flash = k < 0.08 ? 0.5 : 0; overlay.flashColor = '220,230,255'; }); }

export const SHOTS = [
  // ===== ACCROCHE
  { t: 0.0, build(S) { chained(S); lines(0.4, '160,220,255'); return { from: [0, 0.6, 7], to: [0, 0.8, 5], look: [0, 6, -3], fov: 56 }; } },
  { t: 1.0, build(S) { return por(S, 'loki', { c: 'blue', expr: 'angry', lines: 0.7, lc: '160,220,255' }); } },
  { t: 2.1, build(S) { ENV.throne(S); G(S, 'harald', { z: -22, h: 7, expr: 'cold' }); return { from: [0, 1.5, 0], to: [0, 1.8, -5], look: [0, 4, -22], fov: 46 }; } },
  { t: 3.4, build(S) { return por(S, 'harald', { c: 'gold', expr: 'cold', title: 'ROI DES GÉANTS', tc: 'gold', t0: 0.15 }); } },
  { t: 5.15, build(S) { V(S, 'dark'); shadowFigure(S, 0, 0, -1, 1.1); glowSprite(S, '#FF1020', 5, 0, 2, -2, 0.4); hit(0.1, 0.03, '255,40,40'); return { from: [0, 1.6, 5], to: [0, 1.8, 3.8], look: [0, 2.2, -1], fov: 44 }; } },
  { t: 6.6, build(S) { const c = eye(S, 'imu', 'red', 'evil'); tintC('255,30,30', 0.3); return c; } },
  { t: 8.26, build(S) { ENV.treeWorld(S); bigText(S, 'ARC ELBAF', { y: 36, z: -50, w: 90, t0: 0.1, color: '#FFFFFF', glow: '#FF3A2A' }); hit(0.1, 0.02); return { from: [0, 10, 40], to: [0, 14, 30], look: [0, 30, -100], fov: 50, hand: 0.4 }; } },
  { t: 8.95, build(S) { ENV.ocean(S, { mood: 'day' }); ship(S, 0, -0.5, -10, { s: 1.4, ry: -0.6, flag: 'straw', sailMark: 'straw', hull: '#9A6A3A', masts: 1, figure: '#F2E8C0' }); bigText(S, 'APRÈS EGGHEAD', { y: 5, z: -1, w: 7, t0: 0.15, color: '#FFFFFF', glow: '#4AA8FF' }); return { from: [-6, 3, 8], to: [-4, 3.5, 6], look: [0, 3, -10], fov: 48 }; } },
  { t: 10.4, build(S) { ENV.giantDeck(S); lineUp(S, crew, { z: 0, expr: 'laugh' }); G(S, 'dorry', { x: -6, z: -8, h: 13, expr: 'laugh', pose: 'fist' }); G(S, 'brogy', { x: 6, z: -8, h: 13, expr: 'laugh', pose: 'wide' }); return { from: [0, 1.4, 7], to: [0, 1.6, 5.5], look: [0, 4.5, -4], fov: 56 }; } },
  { t: 12.0, build(S) { ENV.giantDeck(S); C(S, 'luffyE', { expr: 'laugh', pose: 'fist', res: 4 }); lines(0.6, '255,220,160'); return cuIn(0, 0, 1.4); } },
  { t: 13.83, build(S) { ENV.ocean(S, { mood: 'sunset' }); ship(S, 0, -0.5, -4, { s: 1.6, flag: 'skull', hull: '#7A5A3A', sail: '#E8D8B8' }); C(S, 'luffyE', { y: 2.6, z: 4, back: true, pose: 'fist' }); lines(0.7, '255,220,170'); return { from: [0.5, 3.4, 9], to: [0.3, 3.6, 7.5], look: [0, 3.6, -20], fov: 48 }; } },
  { t: 15.21, build(S) { ENV.treeWorld(S); bigText(S, 'ÎLE DES GÉANTS', { y: 30, z: -40, w: 50, t0: 0.6 }); return { from: [-20, 8, 60], to: [10, 12, 45], look: [0, 50, -120], fov: 50, hand: 0.4 }; } },
  { t: 16.34, build(S) { return por(S, 'usopp', { c: 'gold', expr: 'cry', emb: true, lines: 0.6, lc: '255,220,150' }); } },
  { t: 17.4, build(S) { ENV.elbafVillage(S); C(S, 'usopp', { z: 2, expr: 'laugh', pose: 'up' }); G(S, 'giantM', { x: -3.5, z: -3, h: 11, expr: 'laugh' }); G(S, 'giantW', { x: 3.5, z: -4, h: 11, expr: 'smile' }); return { from: [0, 0.4, 6], to: [0, 0.5, 5.2], look: [0, 4.5, -2], fov: 58 }; } },
  // ===== BANQUET
  { t: 18.47, build(S) { ENV.elbafVillage(S, { mood: 'sunset' }); crowd(S, giants, 8, { h: 7, w: 26, z0: -8, d: 8, expr: 'laugh', pose: 'up', seed: 3 }); lineUp(S, crew, { z: 1, expr: 'laugh', pose: 'up' }); bigText(S, 'BANQUET !', { y: 6, z: -4, w: 8, t0: 0.1 }); hit(0.1, 0.02); return { from: [0, 2, 8], to: [0, 2.3, 6.5], look: [0, 3, -4], fov: 50 }; } },
  { t: 19.84, build(S) { ENV.elbafVillage(S, { mood: 'sunset' }); C(S, 'luffyE', { expr: 'laugh', pose: 'up', res: 4 }); mug(S, 0.9, 0, 0.3, 1.3); return { from: [0, 1.3, 2.9], to: [0, 1.35, 2.4], look: [0.2, 1.2, 0], fov: 42 }; } },
  { t: 20.77, build(S) { ENV.elbafVillage(S, { mood: 'sunset' }); const ms = lineUp(S, ['zoroE', 'luffyE', 'usopp', 'sanji'], { expr: 'blush', sp: 1.4 }); ms.forEach((m, i) => fall(m, 0.2 + i * 0.12, 0.35, 1)); shakeAt(0.5, 0.4, 0.02); return { from: [0, 1.5, 5.5], to: [0, 1.3, 4.8], look: [0, 0.8, 0], fov: 46 }; } },
  { t: 21.75, build(S) { ENV.toyRoom(S); C(S, 'luffyE', { expr: 'shock', pose: 'wide', res: 4 }); hit(0.05, 0.02); return cuIn(0, 0, 1.4); } },
  { t: 22.63, build(S) { ENV.toyRoom(S); lineUp(S, ['luffyE', 'zoroE', 'usopp'], { z: 0, expr: 'shock', pose: 'wide' }); return { from: [0, 22, 26], to: [0, 18, 20], look: [0, 0, -4], fov: 50 }; } },
  { t: 23.7, build(S) { ENV.toyRoom(S); C(S, 'usopp', { expr: 'scream', pose: 'wide', res: 4 }); lines(0.8); return cu(0, 0, 1.2); } },
  { t: 24.82, build(S) { ENV.toyRoom(S); G(S, 'giantKid', { z: -5, h: 15, expr: 'smile', pose: 'reach' }); lineUp(S, ['luffyE', 'usopp'], { z: 2, expr: 'shock', pose: 'wide' }); bigText(S, 'DES JOUETS ?!', { y: 3.6, z: 1, w: 4, t0: 0.4, color: '#FFFFFF', glow: '#FF5AA0' }); return { from: [0, 0.6, 7], to: [0, 0.8, 6], look: [0, 6, -4], fov: 58 }; } },
  // ===== L'ÎLE
  { t: 26.28, build(S) { ENV.treeWorld(S); bigText(S, '3 ÉTAGES', { y: 55, z: -60, w: 90, t0: 0.2 }); return { from: [0, 0, 40], to: [0, 40, 30], look: [0, 80, -120], fov: 50 }; } },
  { t: 28.26, build(S) { ENV.underworld(S, { wall: false }); return { from: [0, 2, 10], to: [0, 3, 8], look: [0, 16, -20], fov: 56 }; } },
  { t: 30.13, build(S) { ENV.elbafVillage(S); crowd(S, giants, 5, { h: 7, w: 20, z0: -10, d: 10, expr: 'smile', pose: 'down', seed: 5 }); return { from: [-6, 3, 10], to: [6, 3.5, 9], look: [0, 4, -15], fov: 50 }; } },
  { t: 31.46, build(S) { ENV.elbafVillage(S); return { from: [0, 4, 6], to: [0, 0.4, 4], look: [0, -4, -6], fov: 50 }; } },
  { t: 32.3, build(S) { ENV.underworld(S); bigText(S, 'MONDE SOUTERRAIN', { y: 7, z: -8, w: 12, t0: 0.4, color: '#FFFFFF', glow: '#3AE8C8' }); return { from: [0, 3, 12], to: [0, 3.2, 9], look: [0, 3, -10], fov: 50 }; } },
  // ===== LOKI
  { t: 33.65, build(S) { ENV.underworld(S); const l = C(S, 'luffyE', { z: 2, back: true }); walk(l, -0.6, 0, 8); return { from: [0.4, 1.2, 6], to: [0.4, 1.3, 5], look: [0, 3, -6], fov: 48 }; } },
  { t: 35.0, build(S) { chained(S); C(S, 'luffyE', { z: 2, back: true }); return { from: [1.2, 1.5, 6], to: [1, 1.2, 5], look: [0, 6, -3], fov: 56 }; } },
  { t: 36.29, build(S) { return por(S, 'loki', { c: 'blue', expr: 'evil', title: 'LOKI', tc: 'white' }); } },
  { t: 37.0, build(S) { return por(S, 'loki', { c: 'red', expr: 'angry', title: 'PRINCE MAUDIT', t0: 0.3, emb: true, lines: 0.7 }); } },
  { t: 38.5, build(S) { ENV.throne(S); const h = G(S, 'harald', { z: -6, h: 6, expr: 'pained' }); fall(h, 0.4, 0.5); hit(0.4, 0.03, '255,40,40'); tintC('255,40,40', 0.3); return { from: [0, 3.5, 0], to: [0, 3.4, -1], look: [0, 2, -6], fov: 50 }; } },
  { t: 40.78, build(S) { return por(S, 'harald', { c: 'gold', expr: 'cold', title: 'HARALD', tc: 'gold' }); } },
  { t: 41.49, build(S) { chained(S); C(S, 'luffyE', { z: 2, expr: 'determined' }); return { from: [-2, 0.5, 6], to: [-1.6, 0.6, 5], look: [0, 7, -3], fov: 56 }; } },
  { t: 43.09, build(S) { V(S, 'blue'); C(S, 'loki', { expr: 'scream', res: 4 }); bigText(S, 'LIBÈRE-MOI !', { y: 1.8, z: 0.3, w: 1.0, t0: 0.1 }); hit(0.1, 0.03); lines(0.9, '160,220,255'); return cuIn(0, 0, 1.5); } },
  { t: 44.63, build(S) { return por(S, 'shanksNoHat', { c: 'red', expr: 'cold', emb: true }); } },
  // ===== ROBIN & SAUL
  { t: 45.87, build(S) { return por(S, 'robin', { c: 'purple', expr: 'smile', title: 'ROBIN', tc: 'purple' }); } },
  { t: 47.0, build(S) { ENV.elbafVillage(S); const r = C(S, 'robin', { z: 1, expr: 'smile' }); walk(r, 0.5, 0, 7); return med(0, 1, 3); } },
  { t: 48.48, build(S) { ENV.elbafVillage(S); G(S, 'saul', { z: -3, h: 11, expr: 'laugh', pose: 'wide' }); C(S, 'robin', { z: 2, back: true }); bigText(S, 'SAUL', { y: 3.2, z: 1, w: 3, t0: 0.4 }); hit(0.4, 0.02); return { from: [0, 1.0, 6.5], to: [0, 1.2, 5.5], look: [0, 5.5, -3], fov: 58 }; } },
  { t: 49.68, build(S) { V(S, 'red', true); C(S, 'robinKid', { x: 0.6, h: 1.4, expr: 'sad' }); G(S, 'saul', { x: -1.5, z: -2, h: 5, expr: 'smile' }); bigText(S, 'OHARA', { y: 4.2, z: -1, w: 4, t0: 0.2 }); return { from: [0, 1.6, 6], to: [0, 1.8, 5], look: [0, 2.4, -1], fov: 48 }; } },
  { t: 51.2, build(S) { V(S, 'red', true); C(S, 'saul', { expr: 'laugh', res: 4 }); lines(0.5, '255,200,150'); return cuIn(0, 0, 1.5); } },
  { t: 52.59, build(S) { ENV.library(S); C(S, 'robin', { expr: 'tears', res: 4 }); return cuIn(0, 0, 1.4); } },
  { t: 53.82, build(S) { ENV.elbafVillage(S); G(S, 'saul', { z: -3, h: 8, expr: 'laugh', pose: 'up' }); hit(0.1, 0.02); lines(0.6); return gwide(-3, 8, 11); } },
  { t: 54.8, build(S) { V(S, 'blue'); C(S, 'saul', { expr: 'smile', res: 4 }); particles(S, { n: 200, box: [4, 3, 3], center: [0, 0.5, 0], color: '#7AC0FF', size: 0.04, vel: [0, 0.6, 0], wobble: 0.3 }); flashAt(0.6, 0.4, '200,240,255', 0.6); return cuOut(0, 0, 1.3); } },
  { t: 56.2, build(S) { ENV.elbafVillage(S, { mood: 'sunset' }); G(S, 'saul', { x: -1.5, z: -3, h: 8, expr: 'smile' }); C(S, 'robin', { x: 1, z: 1, expr: 'tears', pose: 'up' }); return { from: [2, 1, 5], to: [1.6, 1.2, 4.2], look: [-0.5, 3.5, -2], fov: 50 }; } },
  { t: 57.51, build(S) { ENV.library(S); bigText(S, 'BIBLIOTHÈQUE', { y: 6, z: -6, w: 10, t0: 0.6, color: '#FFFFFF', glow: '#FFB050' }); return { from: [0, 2, 8], to: [0, 3, 5], look: [0, 5, -8], fov: 50 }; } },
  { t: 59.66, build(S) { ENV.library(S); C(S, 'robin', { z: -1, expr: 'smile', pose: 'hold' }); return { from: [-2.5, 2.4, 3], to: [-1.8, 2.2, 2.5], look: [0, 1.6, -1], fov: 44 }; } },
  { t: 61.42, build(S) { V(S, 'red', true); bigText(S, 'SAUVÉS DU FEU', { y: 2, z: -1, w: 5, t0: 0.1 }); hit(0.1, 0.02, '255,140,60'); for (let i = 0; i < 6; i++) glowSprite(S, '#FF6A1A', 3, -3 + i * 1.2, 0.5, -2, 0.7); return { from: [0, 1.6, 5], to: [0, 1.8, 4], look: [0, 1.8, -1], fov: 46 }; } },
  // ===== CHEVALIERS DIVINS
  { t: 63.2, build(S) { V(S, 'dark'); crowd(S, ['knight'], 7, { w: 6, z0: 0, d: 3, expr: 'cold', pose: 'sword', seed: 2 }); return { from: [0, 0.5, 6], to: [0, 0.6, 5], look: [0, 2, -1], fov: 46 }; } },
  { t: 64.57, build(S) { V(S, 'white'); crowd(S, ['knight'], 9, { w: 8, z0: -1, d: 4, expr: 'cold', pose: 'sword', seed: 5 }); bigText(S, 'CHEVALIERS DIVINS', { y: 3.6, z: 0, w: 7, t0: 0.1, color: '#FFFFFF', glow: '#4AA8FF' }); hit(0.1, 0.02); return { from: [0, 1.8, 8], to: [0, 2, 6.8], look: [0, 2.2, -2], fov: 48 }; } },
  { t: 65.68, build(S) { V(S, 'dark'); shadowFigure(S, 0, 0, -3, 1.3); crowd(S, ['knight'], 6, { w: 6, z0: 0, d: 1, back: true, seed: 1 }); return { from: [0, 1.6, 6], to: [0, 1.7, 5], look: [0, 2.5, -3], fov: 46 }; } },
  { t: 67.0, build(S) { return por(S, 'knight', { c: 'white', expr: 'cold' }); } },
  { t: 68.26, build(S) { V(S, 'red'); C(S, 'shanksNoHat', { x: -0.55, expr: 'smirk', res: 4 }); C(S, 'shamrock', { x: 0.55, expr: 'cold', res: 4 }); return { from: [0, 1.45, 3], to: [0, 1.45, 2.6], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 69.5, build(S) { return por(S, 'shamrock', { c: 'white', expr: 'smirk', d: 1.3 }); } },
  { t: 71.22, build(S) { return por(S, 'shamrock', { c: 'purple', expr: 'evil', title: 'FIGARLAND SHAMROCK', tc: 'white' }); } },
  { t: 72.45, build(S) { V(S, 'red', true); C(S, 'shanksNoHat', { x: -0.9, expr: 'cold', pose: 'sword' }); C(S, 'shamrock', { x: 0.9, expr: 'evil', pose: 'sword', flip: true }); bigText(S, 'FRÈRE JUMEAU', { y: 2.45, z: -0.5, w: 3.2, t0: 0.4 }); hit(0.4, 0.02); return med(0, 0, 4.2, 1.6); } },
  { t: 73.38, build(S) { chained(S); C(S, 'shamrock', { z: 1.5, back: true, pose: 'sword' }); onUpdate(lt => { overlay.slash = lt > 0.3 && lt < 0.6 ? 1 - (lt - 0.3) / 0.3 : 0; }); hit(0.35, 0.03, '255,60,60'); return { from: [1, 1.4, 5], to: [0.8, 1.6, 4], look: [0, 5, -3], fov: 56 }; } },
  // ===== ENFANTS / GUNKO
  { t: 74.74, build(S) { ENV.elbafVillage(S); G(S, 'giantKid', { x: -1.5, z: -2, h: 4, expr: 'smile' }); G(S, 'giantKid2', { x: 1.5, z: -2, h: 4, expr: 'laugh' }); bigText(S, 'LES ENFANTS', { y: 5, z: -2, w: 5, t0: 0.2, color: '#FFFFFF', glow: '#FF5AA0' }); return { from: [0, 1.6, 6], to: [0, 1.8, 5], look: [0, 2.5, -2], fov: 48 }; } },
  { t: 76.5, build(S) { ENV.elbafVillage(S); crowd(S, ['knight'], 4, { w: 6, z0: 2, d: 1, back: true, seed: 3 }); G(S, 'giantKid', { x: -1.5, z: -3, h: 4, expr: 'shock', pose: 'cover' }); G(S, 'giantKid2', { x: 1.5, z: -3, h: 4, expr: 'cry' }); return { from: [0, 2, 7], to: [0, 2.2, 6], look: [0, 2, -3], fov: 48 }; } },
  { t: 78.36, build(S) { V(S, 'purple'); C(S, 'giantKid', { expr: 'closed', res: 4 }); particles(S, { n: 120, box: [3, 3, 2], center: [0, 0.5, 0], color: '#D8A0FF', size: 0.05, vel: [0, 0.2, 0], wobble: 0.4 }); return cuOut(0, 0, 1.2); } },
  { t: 79.23, build(S) { V(S, 'purple'); imuDemon(S, 0, 4, -4, 0.8); hit(0.2, 0.03, '200,60,255'); lines(0.6, '200,120,255'); return { from: [0, 2, 6], to: [0, 2.3, 4.5], look: [0, 4, -4], fov: 50 }; } },
  { t: 80.85, build(S) { V(S, 'dark'); G(S, 'giantKid', { x: 0.4, z: -1, h: 3, expr: 'cry' }); C(S, 'knight', { x: -1.2, z: 0.5, expr: 'evil', pose: 'sword' }); bigText(S, 'OTAGES', { y: 3.4, z: -1, w: 3.5, t0: 0.3 }); return med(-0.3, 0, 4, 1.6); } },
  { t: 81.9, build(S) { V(S, 'red'); shadowFigure(S, 0, 0, -1.5, 1); hit(0.25, 0.04, '255,30,30'); ring(S, 0, 2, -1, 0.25, '#FF2020', 5); return { from: [0, 1.8, 4], to: [0, 1.9, 3.2], look: [0, 2.4, -1.5], fov: 46 }; } },
  { t: 83.43, build(S) { return por(S, 'gunko', { c: 'white', expr: 'cold', title: 'GUNKO', tc: 'white' }); } },
  { t: 84.5, build(S) { V(S, 'dark'); C(S, 'gunko', { expr: 'cold', pose: 'wide' }); lines(0.5, '255,180,220'); return med(0, 0, 3); } },
  { t: 85.5, build(S) { const c = eye(S, 'gunkoImu', 'red', 'evil'); hit(0.1, 0.02, '255,40,40'); return c; } },
  { t: 86.18, build(S) { V(S, 'purple'); C(S, 'gunkoImu', { expr: 'evil', pose: 'up' }); ring(S, 0, 1.5, -0.2, 0.2, '#C060FF', 6); ring(S, 0, 1.5, -0.2, 0.6, '#FF3060', 8); lines(0.9, '220,140,255'); return low(0, 0, 3.4, 1.6); } },
  { t: 87.62, build(S) { V(S, 'red', true); G(S, 'dorryDemon', { z: -2, h: 6, expr: 'evil', pose: 'wide' }); hit(0.15, 0.03, '255,60,40'); return gwide(-2, 6, 6.5); } },
  { t: 89.25, build(S) { V(S, 'gold'); G(S, 'dorry', { x: -2, z: -2, h: 5, expr: 'laugh', pose: 'fist' }); G(S, 'brogy', { x: 2, z: -2, h: 5, expr: 'laugh', pose: 'wide', flip: true }); bigText(S, 'DORRY & BROGY', { y: 5.8, z: -2, w: 6, t0: 0.15 }); hit(0.15, 0.02); return gwide(-2, 5, 9); } },
  { t: 90.44, build(S) { V(S, 'green'); G(S, 'dorry', { x: -1.6, z: -2, h: 5, expr: 'fierce', pose: 'sword' }); G(S, 'brogy', { x: 1.6, z: -2, h: 5, expr: 'fierce', pose: 'sword', flip: true }); bigText(S, 'LITTLE GARDEN', { y: 6, z: -2, w: 6, t0: 0.2, color: '#FFFFFF', glow: '#3AE860' }); return gwide(-2, 5, 9); } },
  { t: 92.09, build(S) { ENV.elbafVillage(S, { mood: 'sunset', fire: true }); G(S, 'dorryDemon', { z: -6, h: 9, expr: 'evil', pose: 'wide' }); crowd(S, ['giantM', 'giantW'], 4, { h: 3, w: 12, z0: 4, d: 2, back: true, seed: 3 }); shakeAt(0, 1, 0.012); return gwide(-6, 9, 16); } },
  // ===== FLASHBACK HARALD
  { t: 93.93, build(S) { ENV.throne(S, { sepia: true }); flashAt(0, 0.6, '255,255,255', 1); tintC('160,110,50', 0.3); bigText(S, 'IL Y A LONGTEMPS...', { y: 5, z: -8, w: 8, t0: 0.4, color: '#FFFFFF', glow: '#FFB050' }); return { from: [0, 2, 6], to: [0, 2.4, 3], look: [0, 3, -20], fov: 48 }; } },
  { t: 95.71, build(S) { ENV.throne(S, { sepia: true }); G(S, 'harald', { z: -24, h: 7, expr: 'cold' }); tintC('160,110,50', 0.25); return { from: [0, 2.5, -10], to: [0, 2.8, -14], look: [0, 4.5, -24], fov: 46 }; } },
  { t: 96.89, build(S) { V(S, 'gold', true); C(S, 'harald', { expr: 'fierce', pose: 'fist', res: 4 }); bigText(S, 'LE PLUS FORT', { y: 1.8, z: 0.3, w: 1.0, t0: 0.4 }); hit(0.4, 0.03); lines(0.9, '255,220,150'); return cuIn(0, 0, 1.5); } },
  { t: 99.46, build(S) { ENV.elbafVillage(S, { mood: 'sunset' }); C(S, 'harald', { z: 1, back: true }); tintC('160,110,50', 0.2); return { from: [0.6, 1.7, 4], to: [0.5, 1.8, 3.4], look: [0, 4, -20], fov: 46 }; } },
  { t: 100.58, build(S) { ENV.elbafVillage(S, { fire: true }); crowd(S, ['giantM', 'hajrudin', 'giantM'], 7, { h: 6, w: 18, z0: -2, d: 6, expr: 'angry', pose: 'fist', seed: 6 }); bigText(S, 'BARBARES', { y: 5.5, z: 0, w: 6, t0: 0.15, color: '#FF3A2A' }); hit(0.15, 0.03); return gwide(-4, 6, 12); } },
  { t: 102.86, build(S) { V(S, 'white'); crowd(S, ['knight', 'marine'], 8, { w: 8, z0: -1, d: 3, expr: 'cold', seed: 8 }); bigText(S, 'GOUVERNEMENT MONDIAL', { y: 3.4, z: 0, w: 7, t0: 0.15, color: '#FFFFFF', glow: '#4AA8FF' }); hit(0.15, 0.02); return { from: [0, 1.8, 8], to: [0, 2, 7], look: [0, 2, -2], fov: 48 }; } },
  { t: 104.88, build(S) { V(S, 'sepia'); C(S, 'harald', { x: -0.8, expr: 'laugh', pose: 'fist' }); C(S, 'rocks', { x: 0.8, expr: 'smirk', pose: 'hips' }); tintC('160,110,50', 0.25); return med(0, 0, 3.8, 1.5); } },
  { t: 106.97, build(S) { return por(S, 'rocks', { c: 'red', expr: 'evil', title: 'ROCKS D. XEBEC', emb: true }); } },
  { t: 108.08, build(S) { return por(S, 'rocks', { c: 'dark', expr: 'evil', title: 'PIRE ENNEMI', t0: 0.3, lines: 0.7 }); } },
  { t: 110.08, build(S) { V(S, 'red', true); C(S, 'roger', { x: -1, expr: 'determined', pose: 'sword' }); C(S, 'marine', { x: 1, expr: 'fierce', pose: 'fist' }); bigText(S, 'GOD VALLEY', { y: 2.5, z: -1, w: 3.4, t0: 0.15 }); hit(0.15, 0.03); lines(0.8, '255,200,150'); return med(0, 0, 4.2, 1.6); } },
  { t: 112.21, build(S) { V(S, 'gold'); chest(S, 0, 0, 0, 1.3); glowSprite(S, '#FFD040', 3, 0, 1.0, 0.1, 0.9); particles(S, { n: 160, box: [2, 2.5, 1.5], center: [0, 0.6, 0], color: '#FFD84A', size: 0.06, vel: [0, 0.5, 0], wobble: 0.3 }); setBloom(1.0, 0.6, 0.7); return { from: [0, 1.6, 2.8], to: [0, 1.3, 2.2], look: [0, 0.6, 0], fov: 42 }; } },
  { t: 113.8, build(S) { V(S, 'gold'); bigText(S, 'UN BÉBÉ...', { y: 1.6, z: 0, w: 3, t0: 0.1, color: '#FFFFFF', glow: '#FFB050' }); chest(S, 0, 0, -0.5, 1); return { from: [0, 1.4, 3], to: [0, 1.4, 2.6], look: [0, 1, 0], fov: 44 }; } },
  { t: 115.8, build(S) { return por(S, 'shanksNoHat', { c: 'red', expr: 'smile', title: 'SHANKS', emb: true }); } },
  { t: 116.83, build(S) { ENV.elbafVillage(S); G(S, 'harald', { z: -3, h: 7, expr: 'smile', pose: 'wide' }); crowd(S, ['giantM', 'giantW', 'giantKid'], 5, { h: 5, w: 14, z0: 2, d: 3, back: true, seed: 4 }); bigText(S, 'LA PAIX', { y: 6, z: 0, w: 5, t0: 0.4, color: '#FFFFFF', glow: '#3AE860' }); return gwide(-3, 7, 12); } },
  // ===== LE PACTE
  { t: 119.3, build(S) { V(S, 'dark'); G(S, 'harald', { x: -1.5, z: -1, h: 4, expr: 'determined' }); shadowFigure(S, 1.5, 0, -1, 1); glowSprite(S, '#FF1020', 4, 1.5, 2, -1.5, 0.4); bigText(S, 'LE PACTE', { y: 4.6, z: -1, w: 4, t0: 0.4, color: '#FF3A2A' }); return { from: [0, 2, 6], to: [0, 2.1, 5], look: [0, 2.5, -1], fov: 46 }; } },
  { t: 120.57, build(S) { return por(S, 'haraldCursed', { c: 'purple', expr: 'evil', title: 'IMMORTEL', tc: 'purple' }); } },
  { t: 122.23, build(S) { const c = eye(S, 'imu', 'red', 'evil'); return c; } },
  { t: 123.66, build(S) { ENV.elbafVillage(S, { fire: true }); G(S, 'haraldCursed', { z: -4, h: 8, expr: 'evil', pose: 'wide' }); hit(0.3, 0.03, '255,40,40'); tintC('120,20,60', 0.3); return gwide(-4, 8, 13); } },
  { t: 125.5, build(S) { ENV.elbafVillage(S, { fire: true }); const cr = crowd(S, ['giantM', 'giantW', 'giantKid'], 7, { h: 5, w: 14, z0: -2, d: 6, expr: 'shock', pose: 'cover', seed: 9 }); cr.forEach(m => walk(m, 1.2, 0, 9)); shakeAt(0, 1, 0.01); return gwide(-4, 5, 12); } },
  { t: 127.61, build(S) { V(S, 'purple'); C(S, 'haraldCursed', { expr: 'tears', res: 4 }); return cuIn(0, 0, 1.3); } },
  { t: 129.17, build(S) { ENV.throne(S); G(S, 'haraldCursed', { x: -1.5, z: -4, h: 7, expr: 'sad' }); G(S, 'lokiTeen', { x: 1.8, z: -2, h: 5, expr: 'shock', flip: true }); return { from: [0, 2.6, 6], to: [0, 2.8, 5], look: [0, 3.5, -3], fov: 50 }; } },
  { t: 131.09, build(S) { return por(S, 'lokiTeen', { c: 'blue', expr: 'tears' }); } },
  { t: 132.21, build(S) { V(S, 'blue'); const hm = hammer(S, 0, 0, 0, 1); onUpdate(lt => { hm.rotation.y = lt * 1.2; }); glowSprite(S, '#8AD8FF', 4, 0, 2.3, -0.5, 0.6); setBloom(0.5, 0.5, 0.95); bigText(S, 'RAGNIR', { y: 3.3, z: -0.5, w: 2.6, t0: 0.2, color: '#FFFFFF', glow: '#4AA8FF' }); hit(0.2, 0.02, '160,220,255'); return { from: [0, 2.3, 4], to: [0, 2.4, 3.2], look: [0, 2.4, 0], fov: 44 }; } },
  { t: 133.5, build(S) { ENV.throne(S); const h = G(S, 'haraldCursed', { z: -4, h: 7, expr: 'closed' }); fall(h, 0.3, 0.5); hit(0.25, 0.05, '160,220,255'); ring(S, 0, 3, -3.5, 0.25, '#8AD8FF', 6); return gwide(-4, 7, 8); } },
  { t: 134.83, build(S) { ENV.elbafVillage(S); crowd(S, ['giantM', 'hajrudin', 'giantW'], 8, { h: 6, w: 16, z0: -3, d: 5, expr: 'angry', pose: 'punch', seed: 2 }); G(S, 'lokiTeen', { z: 3, h: 5, back: true }); bigText(S, 'ASSASSIN !', { y: 6, z: 0, w: 6, t0: 0.4, color: '#FF3A2A' }); hit(0.4, 0.02); return { from: [0, 3.5, 10], to: [0, 3.7, 8.6], look: [0, 4, -3], fov: 50 }; } },
  { t: 136.2, build(S) { return por(S, 'lokiTeen', { c: 'dark', expr: 'sad', out: true }); } },
  { t: 137.27, build(S) { chained(S); hit(0.15, 0.03, '160,220,255'); return gwide(-3, 10, 10); } },
  { t: 138.47, build(S) { chained(S); onUpdate(lt => { overlay.fade = 0.3 + Math.sin(lt * 6) * 0.15; }); bigText(S, 'DES ANNÉES', { y: 9, z: -2, w: 7, t0: 0.1, color: '#FFFFFF', glow: '#3AE8C8' }); return { from: [0, 3, 12], to: [0, 4, 8], look: [0, 6, -3], fov: 56 }; } },
  { t: 139.57, build(S) { return por(S, 'loki', { c: 'red', expr: 'angry', title: "MONSTRE D'ELBAF", emb: true }); } },
  { t: 140.66, build(S) { V(S, 'blue'); C(S, 'loki', { expr: 'tears', res: 4 }); particles(S, { n: 80, box: [3, 3, 2], center: [0, 0.5, 0], color: '#BFE8FF', size: 0.04, vel: [0, -0.2, 0], wobble: 0.3 }); return cuOut(0, 0, 1.25); } },
  { t: 142.4, build(S) { return por(S, 'hajrudin', { c: 'gold', expr: 'determined', title: 'HAJRUDIN', tc: 'gold' }); } },
  { t: 143.9, build(S) { chained(S); G(S, 'hajrudin', { x: 3, z: 0, h: 7, back: true }); return { from: [-2, 2, 8], to: [-1.6, 2.2, 7], look: [0, 5, -3], fov: 56 }; } },
  { t: 145.65, build(S) { ENV.underworld(S); C(S, 'hajrudin', { expr: 'sad', res: 4 }); return cuIn(0, 0, 1.4); } },
  { t: 146.55, build(S) { ENV.underworld(S); G(S, 'lokiFree', { z: -5, h: 8, expr: 'fierce', pose: 'up' }); burst(S, -2.5, 5, -4.8, 0.2, { n: 160, color: '#C8D0D8', size: 0.15, spread: 4, additive: false }); burst(S, 2.5, 5, -4.8, 0.2, { n: 160, color: '#C8D0D8', size: 0.15, spread: 4, additive: false }); hit(0.2, 0.04, '160,220,255'); lines(0.9, '160,220,255'); return gwide(-5, 8, 12); } },
  // ===== PRÉSENT
  { t: 147.72, build(S) { ENV.elbafVillage(S, { fire: true }); flashAt(0, 0.5, '255,255,255', 1); bigText(S, 'RETOUR AU PRÉSENT', { y: 6, z: -6, w: 9, t0: 0.1, color: '#FFFFFF', glow: '#FF3A2A' }); return { from: [0, 3, 8], to: [0, 3.4, 6], look: [0, 4, -10], fov: 50 }; } },
  { t: 148.69, build(S) { V(S, 'blue'); for (const [x, n] of [[-1.2, 'giantKid'], [1.2, 'giantKid2']]) { const k = C(S, n, { x, h: 2.4, expr: 'scream', pose: 'up' }); onUpdate(lt => { k.position.y = 4 - lt * 3; }); } lines(1, '220,240,255'); return { from: [0, 2, 6], to: [0, 1.6, 5.5], look: [0, 2, 0], fov: 50 }; } },
  { t: 150.1, build(S) { ENV.elbafVillage(S); C(S, 'luffyE', { x: -1.4, expr: 'determined', pose: 'up' }); G(S, 'lokiFree', { x: 2, z: -3, h: 7, expr: 'fierce', pose: 'reach' }); G(S, 'giantKid', { x: -1.4, y: 1.8, z: -0.1, h: 2.4, expr: 'cry' }); return { from: [0, 1.2, 7], to: [0, 1.4, 6], look: [0, 3, -2], fov: 50 }; } },
  { t: 151.57, build(S) { ENV.elbafVillage(S, { fire: true }); const s = C(S, 'sommers', { z: 0, expr: 'shock', pose: 'wide' }); fall(s, 0.3, 0.3); G(S, 'lokiFree', { x: 0, z: -4, h: 8, expr: 'angry', pose: 'punch' }); hit(0.3, 0.05); ring(S, 0, 0.3, 0, 0.3, '#FFFFFF', 4); return { from: [0, 1, 6], to: [0, 1.2, 5], look: [0, 3, -2], fov: 50 }; } },
  { t: 153.34, build(S) { ENV.elbafVillage(S); C(S, 'chopper', { x: -0.6, h: 1.1, expr: 'determined', pose: 'hold' }); C(S, 'giantKid', { x: 0.8, z: -0.6, h: 2.6, expr: 'closed' }); glowSprite(S, '#9AFFB0', 1.5, -0.6, 0.6, 0.2, 0.5); return { from: [0, 1, 3.4], to: [0, 1, 3], look: [0, 0.9, 0], fov: 44 }; } },
  { t: 155.35, build(S) { V(S, 'purple'); C(S, 'brook', { x: -1, expr: 'determined', pose: 'sword' }); C(S, 'gunkoImu', { x: 1, expr: 'evil', pose: 'wide', flip: true }); onUpdate(lt => { overlay.slash = lt > 0.4 && lt < 0.7 ? 1 - (lt - 0.4) / 0.3 : 0; }); hit(0.45, 0.03, '200,240,255'); return med(0, 0, 4, 1.5); } },
  { t: 157.82, build(S) { return por(S, 'gunko', { c: 'white', expr: 'smile', out: true }); } },
  { t: 158.82, build(S) { return por(S, 'shuri', { c: 'purple', expr: 'cold', title: 'PRINCESSE SHURI', tc: 'white' }); } },
  { t: 159.96, build(S) { V(S, 'white'); crowd(S, ['knight'], 5, { w: 6, z0: -1, d: 2, expr: 'cold', seed: 4 }); C(S, 'shuri', { z: 0.8, expr: 'cold' }); bigText(S, 'ESPERIA', { y: 2.8, z: -1, w: 3, t0: 0.1, color: '#FFFFFF', glow: '#4AA8FF' }); return med(0, 0.8, 4, 1.6); } },
  { t: 161.86, build(S) { V(S, 'dark'); C(S, 'gunko', { x: 0.6, expr: 'sad', pose: 'down' }); C(S, 'shuri', { x: -0.6, expr: 'evil', pose: 'sword' }); return med(0, 0, 3.4); } },
  // ===== IMU
  { t: 163.22, build(S) { ENV.elbafVillage(S, { mood: 'sunset' }); tintC('120,0,20', 0.25); shadowFigure(S, 0, 0, -25, 3); return { from: [0, 2, 8], to: [0, 4, 6], look: [0, 20, -30], fov: 52 }; } },
  { t: 164.04, build(S) { ENV.elbafVillage(S); tintC('80,0,20', 0.4); const f = shadowFigure(S, 0, 0, -4, 1.1); onUpdate(lt => { f.position.z = -4 + lt * 0.8; }); return { from: [0, 1.2, 5], to: [0, 1.3, 4.2], look: [0, 2.5, -4], fov: 46 }; } },
  { t: 164.95, build(S) { return por(S, 'imu', { c: 'red', expr: 'evil', title: 'IMU', emb: true }); } },
  { t: 165.83, build(S) { V(S, 'dark'); shadowFigure(S, 0, 0, 0, 1.1, true); burst(S, 0, 0.1, 0.3, 0.5, { n: 200, color: '#8A7A6A', size: 0.06, spread: 1.6, additive: false, grav: 1 }); hit(0.5, 0.05, '255,30,30'); return { from: [0.9, 0.3, 3.4], to: [0.8, 0.3, 3.0], look: [0, 1.4, 0], fov: 50 }; } },
  { t: 167.0, build(S) { ENV.elbafVillage(S); tintC('80,0,20', 0.3); lineUp(S, ['zoroE', 'luffyE', 'sanji'], { z: 0, expr: 'shock', pose: 'guard', sp: 1.3 }); return med(0, 0, 4, 1.5); } },
  { t: 168.17, build(S) { V(S, 'red'); C(S, 'luffyE', { expr: 'pained', pose: 'wide', res: 4 }); onUpdate(lt => { overlay.slash = lt > 0.2 && lt < 0.5 ? 1 - (lt - 0.2) / 0.3 : 0; }); hit(0.22, 0.05, '255,30,30'); return cu(0, 0, 1.3); } },
  { t: 169.57, build(S) { V(S, 'dark'); C(S, 'luffyE', { expr: 'pained', pose: 'wide' }); shadowFigure(S, 0, 0, -1.2, 1.1, true); tintC('160,0,20', 0.3); return { from: [0, 4.2, 2.6], to: [0, 4, 2.2], look: [0, 1, 0], fov: 46 }; } },
  { t: 170.9, build(S) { ENV.elbafVillage(S); tintC('80,0,20', 0.3); C(S, 'robin', { x: -0.6, expr: 'shock', res: 4 }); C(S, 'chopper', { x: 0.6, h: 1.1, expr: 'cry', pose: 'cover' }); return med(0, 0, 3, 1.2); } },
  { t: 172.1, build(S) { return por(S, 'gaban', { c: 'gold', expr: 'determined', title: 'SCOPPER GABAN', tc: 'gold' }); } },
  { t: 173.91, build(S) { V(S, 'red'); C(S, 'gaban', { z: 0.5, expr: 'fierce', pose: 'wide' }); shadowFigure(S, -1.5, 0, -1, 1.1); C(S, 'luffyE', { x: 1.5, z: -0.5, expr: 'pained' }); lines(1, '255,200,160'); return med(0, 0, 4.5, 1.6); } },
  { t: 174.87, build(S) { V(S, 'red'); C(S, 'gabanOneArm', { expr: 'pained', res: 4 }); hit(0.1, 0.05, '255,20,20'); tintC('255,0,0', 0.35); return cu(0, 0, 1.3); } },
  { t: 175.8, build(S) { V(S, 'green'); C(S, 'zoroE', { expr: 'fierce', pose: 'sword' }); onUpdate(lt => { overlay.slash = lt > 0.3 && lt < 0.6 ? 1 - (lt - 0.3) / 0.3 : 0; }); hit(0.32, 0.04, '200,255,220'); lines(0.9, '200,255,220'); return low(0, 0, 3.2, 1.6); } },
  { t: 177.2, build(S) { const c = eye(S, 'zoroE', 'green', 'fierce'); return c; } },
  { t: 178.62, build(S) { V(S, 'blue'); C(S, 'sanji', { x: -1, expr: 'fierce', pose: 'punch' }); C(S, 'killingham', { x: 1, expr: 'shock', flip: true }); hit(0.3, 0.04, '255,140,60'); burst(S, 0, 1.4, 0, 0.3, { n: 150, color: '#FF9A3A', size: 0.06, spread: 1.4 }); lines(0.9, '255,200,140'); return med(0, 0, 4, 1.4); } },
  // ===== IMU DÉMON
  { t: 180.2, build(S) { V(S, 'purple'); const d = imuDemon(S, 0, 3, -3, 0.5); onUpdate(lt => { const k = 0.5 + lt * 0.35; d.scale.setScalar(k / 0.5); }); flashAt(0, 0.4, '200,60,255', 0.8); return { from: [0, 2.5, 6], to: [0, 3, 5], look: [0, 3.5, -3], fov: 50 }; } },
  { t: 181.53, build(S) { ENV.elbafVillage(S, { fire: true }); tintC('60,0,80', 0.35); const d = imuDemon(S, 0, 8, -12, 1.2); onUpdate(lt => { d.position.y = 6 + lt * 2.5; }); shakeAt(0, 0.8, 0.015); return { from: [0, 1, 6], to: [0, 1.2, 5], look: [0, 9, -12], fov: 52 }; } },
  { t: 182.26, build(S) { V(S, 'red', true); imuDemon(S, 0, 6, -6, 1); bigText(S, 'DÉMON', { y: 3.4, z: 1, w: 3, t0: 0.2, color: '#FF3A2A' }); hit(0.2, 0.04, '255,30,30'); return { from: [0, 3, 6], to: [0, 3.5, 4.5], look: [0, 5, -6], fov: 52 }; } },
  { t: 183.51, build(S) { ENV.elbafVillage(S, { fire: true }); tintC('60,0,80', 0.3); const l = G(S, 'lokiFree', { x: -3, z: -5, h: 8, expr: 'scream', pose: 'punch' }); onUpdate(lt => { l.position.x = -3 + lt * 3; l.position.y = Math.sin(clamp(lt, 0, 1.4) * 2) * 2; }); imuDemon(S, 4, 8, -14, 1.2); lines(1); return gwide(-6, 8, 14); } },
  { t: 185.08, build(S) { V(S, 'red'); G(S, 'lokiFree', { z: -2, h: 5, expr: 'pained', pose: 'wide' }); hit(0.15, 0.06, '255,40,40'); ring(S, 0, 2, -2, 0.15, '#FF3030', 8); return gwide(-2, 5, 8); } },
  // ===== NIKA
  { t: 186.18, build(S) { V(S, 'blue'); C(S, 'luffyE', { expr: 'pained', res: 4 }); glowSprite(S, '#FFFFFF', 3, 0, 1.4, -0.4, 0.7); flashAt(0.5, 0.6, '255,255,255', 0.9); return cuIn(0, 0, 1.4); } },
  { t: 187.57, build(S) { const c = eye(S, 'nika', 'red', 'evil'); hit(0.1, 0.02, '255,40,40'); return c; } },
  { t: 189.05, build(S) { V(S, 'purple'); G(S, 'nika', { z: -2, h: 5, expr: 'evil', pose: 'wide' }); particles(S, { n: 200, box: [6, 6, 3], center: [0, 0, -2], color: '#FFFFFF', size: 0.08, vel: [0, 0.6, 0], wobble: 0.6 }); lines(0.9); return gwide(-2, 5, 8); } },
  { t: 190.6, build(S) { return por(S, 'nika', { c: 'white', expr: 'laugh', lines: 0.8 }); } },
  { t: 191.75, build(S) { V(S, 'dark'); C(S, 'nika', { expr: 'evil', res: 4 }); tintC('255,0,0', 0.15); return cu(0, 0, 1.2); } },
  { t: 192.69, build(S) { return por(S, 'nika', { c: 'purple', expr: 'evil', title: 'NIKA', tc: 'white' }); } },
  { t: 193.57, build(S) { V(S, 'blue'); C(S, 'nika', { x: -1, expr: 'laugh', pose: 'punch' }); G(S, 'knight', { x: 2.5, z: -3, h: 5, expr: 'shock', flip: true }); burst(S, 1.5, 2, -2, 0.3, { n: 220, color: '#FFFFFF', size: 0.1, spread: 3 }); hit(0.3, 0.06); bigText(S, 'DIEU DE LA PLUIE', { y: 3.7, z: -2, w: 5, t0: 0.05, color: '#FFFFFF', glow: '#4AA8FF' }); return med(0, 0, 5.5, 2); } },
  { t: 195.64, build(S) { ENV.elbafVillage(S, { fire: true }); lineUp(S, ['zoroE', 'robin', 'usopp', 'chopper'], { z: 0, expr: 'shock', pose: 'guard', sp: 1.2 }); return med(0, 0, 4, 1.4); } },
  { t: 197.34, build(S) { ENV.elbafVillage(S); G(S, 'dorry', { x: -3, z: -6, h: 8, expr: 'shock' }); G(S, 'brogy', { x: 3, z: -6, h: 8, expr: 'shock', flip: true }); const n = C(S, 'nika', { z: 3, back: true, pose: 'punch' }); return { from: [0.6, 1.8, 6.5], to: [0.5, 1.9, 5.8], look: [0, 4, -6], fov: 52 }; } },
  { t: 198.74, build(S) { ENV.elbafVillage(S, { fire: true }); storm(S); hit(0.3, 0.05, '220,230,255'); burst(S, 0, 1, -10, 0.3, { n: 300, color: '#FFFFFF', size: 0.25, spread: 8 }); return { from: [0, 4, 8], to: [0, 4.4, 6], look: [0, 2, -12], fov: 52 }; } },
  { t: 200.72, build(S) { V(S, 'red', true); C(S, 'sanji', { x: -1, expr: 'fierce', pose: 'punch' }); const n = C(S, 'nika', { x: 1, expr: 'shock', flip: true }); onUpdate(lt => { n.position.x = 1 + Math.max(0, lt - 0.3) * 4; }); hit(0.3, 0.05, '255,140,60'); lines(1, '255,180,120'); return med(0, 0, 4.2, 1.4); } },
  { t: 202.73, build(S) { V(S, 'dark'); C(S, 'luffyE', { x: -0.55, expr: 'determined', res: 4 }); C(S, 'nika', { x: 0.55, expr: 'evil', res: 4, flip: true }); lines(0.6); return { from: [0, 1.45, 3], to: [0, 1.45, 2.6], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 204.2, build(S) { return por(S, 'luffyE', { c: 'dark', expr: 'pained', d: 1.3 }); } },
  // ===== LE COFFRE, LILI, JOY BOY
  { t: 205.84, build(S) { ENV.library(S); C(S, 'robin', { x: -0.8, expr: 'shock' }); chest(S, 0.6, 0, 0.4, 0.8); glowSprite(S, '#FFD040', 2, 0.6, 0.7, 0.5, 0.6); return med(0, 0, 3, 1.1); } },
  { t: 207.88, build(S) { V(S, 'sepia'); bigText(S, '800 ANS', { y: 1.6, z: 0, w: 4, t0: 0.1 }); hit(0.1, 0.02); particles(S, { n: 140, box: [6, 4, 3], center: [0, 0, -1], color: '#FFE0A0', size: 0.05, vel: [0, 0.2, 0], wobble: 0.4 }); return { from: [0, 1.5, 4], to: [0, 1.5, 3.2], look: [0, 1.5, 0], fov: 44 }; } },
  { t: 209.11, build(S) { return por(S, 'lili', { c: 'sepia', expr: 'smile', title: 'NEFERTARI LILI', tc: 'gold' }); } },
  { t: 210.58, build(S) { V(S, 'gold'); C(S, 'lili', { expr: 'smile', res: 4 }); bigText(S, 'ANCÊTRE DE VIVI', { y: 1.8, z: 0.3, w: 1.0, t0: 0.4, color: '#FFFFFF', glow: '#4AA8FF' }); return cuIn(0, 0, 1.5); } },
  { t: 211.78, build(S) { V(S, 'sepia'); lineUp(S, ['imu', 'lili', 'joyboy'], { z: 0, expr: 'smile', sp: 1.3 }); tintC('160,110,50', 0.25); return med(0, 0, 4, 1.4); } },
  { t: 213.5, build(S) { V(S, 'sepia'); C(S, 'joyboy', { x: -0.5, expr: 'laugh', res: 4 }); C(S, 'lili', { x: 0.5, expr: 'laugh', res: 4 }); tintC('160,110,50', 0.2); return { from: [0, 1.45, 2.8], to: [0, 1.45, 2.5], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 215.2, build(S) { V(S, 'sepia'); const a = C(S, 'imu', { x: -0.6, expr: 'cold' }); const b = C(S, 'joyboy', { x: 0.6, expr: 'sad', back: true }); onUpdate(lt => { a.position.x = -0.6 - lt * 0.6; b.position.x = 0.6 + lt * 0.6; }); return med(0, 0, 4, 1.4); } },
  { t: 216.63, build(S) { V(S, 'gold'); C(S, 'lili', { expr: 'determined' }); bigText(S, 'ALABASTA', { y: 2.8, z: -0.5, w: 4, t0: 0.2 }); hit(0.2, 0.02); return med(0, 0, 3.2); } },
  { t: 218.24, build(S) { V(S, 'red', true); C(S, 'imu', { expr: 'evil', pose: 'wide' }); bigText(S, 'DIEU', { y: 2.7, z: -0.5, w: 2.6, t0: 0.3, color: '#FF3A2A' }); hit(0.3, 0.03, '255,30,30'); return low(0, 0, 3.2, 1.6); } },
  { t: 219.67, build(S) { return por(S, 'joyboy', { c: 'gold', expr: 'laugh', title: 'JOY BOY', tc: 'gold', emb: true }); } },
  { t: 221.75, build(S) { ENV.ocean(S, { mood: 'sunset' }); C(S, 'joyboy', { y: 0, z: 0, expr: 'laugh', pose: 'up' }); bigText(S, 'LIBERTÉ', { y: 3, z: -1, w: 4, t0: 0.2, color: '#FFFFFF', glow: '#FF8A1A' }); lines(0.8, '255,220,170'); return low(0, 0, 3.4, 1.8); } },
  { t: 222.75, build(S) { V(S, 'dark'); C(S, 'joyboy', { expr: 'sad', res: 4 }); onUpdate(lt => { overlay.fade = clamp(lt * 0.3, 0, 0.35); }); return cuOut(0, 0, 1.2); } },
  { t: 223.93, build(S) { ENV.flood(S); storm(S); shakeAt(0, 1.5, 0.012); return { from: [0, 6, 20], to: [0, 7, 16], look: [0, 5, -40], fov: 52 }; } },
  { t: 225.5, build(S) { ENV.library(S); C(S, 'robin', { expr: 'shock', res: 4 }); return cuIn(0, 0, 1.4); } },
  { t: 226.9, build(S) { ENV.library(S); C(S, 'robin', { expr: 'shock', res: 4 }); return { from: [0.12, 1.49, 0.75], to: [0.12, 1.49, 0.55], look: [0.12, 1.48, 0], fov: 38, hand: 0.5 }; } },
  { t: 228.24, build(S) { V(S, 'dark'); bigText(S, "SI QUELQU'UN LIT ÇA...", { y: 1.5, z: 0, w: 5, t0: 0.05, color: '#FFFFFF', glow: '#FF3A2A' }); return { from: [0, 1.5, 4], to: [0, 1.5, 3.4], look: [0, 1.5, 0], fov: 44 }; } },
  { t: 229.36, build(S) { ENV.elbafVillage(S, { fire: true }); tintC('80,0,20', 0.35); shadowFigure(S, 0, 0, -3, 1.2); return { from: [0, 1, 5], to: [0, 1.1, 4.2], look: [0, 2.6, -3], fov: 46 }; } },
  { t: 231.07, build(S) { V(S, 'red'); C(S, 'imu', { x: -0.55, expr: 'evil', res: 4 }); C(S, 'nika', { x: 0.55, expr: 'laugh', res: 4, flip: true }); hit(0.2, 0.02); return { from: [0, 1.45, 3], to: [0, 1.45, 2.6], look: [0, 1.4, 0], fov: 40 }; } },
  { t: 232.17, build(S) { ENV.skyShip(S); bigText(S, 'VERS MARIE-JOIE', { y: 9, z: -8, w: 16, t0: 0.4, color: '#FFFFFF', glow: '#FF3A2A' }); return { from: [0, 3, 12], to: [0, 4, 10], look: [0, 6, -20], fov: 50 }; } },
  { t: 234.57, build(S) { ENV.skyShip(S); C(S, 'luffyE', { y: 0.95, z: 4, back: true, pose: 'reach' }); return { from: [0.6, 2, 9], to: [0.5, 1.6, 8], look: [0, 6, -20], fov: 50 }; } },
  { t: 235.69, build(S) { return por(S, 'shuri', { c: 'dark', expr: 'cold' }); } },
  { t: 237.32, build(S) { V(S, 'white'); C(S, 'gunko', { expr: 'determined', res: 4 }); flashAt(0.3, 0.5, '255,255,255', 0.9); particles(S, { n: 100, box: [3, 3, 2], center: [0, 0.4, 0], color: '#FFFFFF', size: 0.06, vel: [0.2, 0.4, 0], wobble: 0.6 }); return cuIn(0, 0, 1.4); } },
  { t: 238.85, build(S) { V(S, 'purple'); C(S, 'gunko', { x: -1, expr: 'fierce', pose: 'punch' }); C(S, 'shuri', { x: 1, expr: 'shock', flip: true }); hit(0.3, 0.04, '255,180,220'); lines(0.9, '255,180,220'); return med(0, 0, 4, 1.4); } },
  { t: 240.48, build(S) { ENV.elbafVillage(S, { fire: true }); crowd(S, ['giantM', 'hajrudin', 'dorry', 'brogy', 'giantW'], 9, { h: 7, w: 24, z0: -3, d: 6, expr: 'fierce', pose: 'sword', seed: 11 }); bigText(S, 'GUERRE !', { y: 6, z: 0, w: 6, t0: 0.3, color: '#FF3A2A' }); hit(0.3, 0.03); return gwide(-5, 7, 14); } },
  { t: 242.06, build(S) { V(S, 'dark'); C(S, 'luffyE', { x: -1, expr: 'fierce', pose: 'fist' }); C(S, 'nika', { x: 1, expr: 'evil', pose: 'wide', flip: true }); ring(S, 0, 1.5, -0.5, 0.3, '#FFFFFF', 5); lines(1); return med(0, 0, 4.2, 1.5); } },
  { t: 243.45, build(S) { V(S, 'red'); shadowFigure(S, 0, 0, -1, 1.2); bigText(S, 'LE TEMPS EST VENU', { y: 5.4, z: -1, w: 5, t0: 0.5, color: '#FF3A2A' }); return { from: [0, 2.2, 6], to: [0, 2.4, 4.6], look: [0, 3, -1], fov: 48 }; } },
  // ===== FIN
  { t: 245.96, build(S) { ENV.treeWorld(S); bigText(S, "L'ARC N'EST PAS FINI", { y: 36, z: -50, w: 100, t0: 0.5, color: '#FFFFFF', glow: '#4AA8FF' }); return { from: [30, 10, 50], to: [10, 14, 45], look: [0, 50, -120], fov: 50, hand: 0.4 }; } },
  { t: 247.76, build(S) { return por(S, 'luffyE', { c: 'gold', expr: 'determined', emb: true, lines: 0.6, lc: '255,220,150' }); } },
  { t: 248.89, build(S) { V(S, 'sepia'); C(S, 'joyboy', { x: -0.9, expr: 'fierce', pose: 'fist' }); C(S, 'imu', { x: 0.9, expr: 'evil', flip: true }); bigText(S, '800 ANS', { y: 2.5, z: -0.5, w: 2.6, t0: 0.1 }); tintC('160,110,50', 0.2); return med(0, 0, 4, 1.5); } },
  { t: 250.05, build(S) { V(S, 'red', true); C(S, 'joyboy', { x: -0.9, expr: 'fierce', pose: 'punch' }); C(S, 'imu', { x: 0.9, expr: 'evil', pose: 'wide', flip: true }); hit(0.4, 0.04); ring(S, 0, 1.5, 0, 0.4, '#FFD040', 5); return med(0, 0, 4, 1.5); } },
  { t: 252.06, build(S) { V(S, 'red', true); C(S, 'luffyE', { x: -0.9, expr: 'fierce', pose: 'fist' }); C(S, 'imu', { x: 0.9, expr: 'evil', pose: 'wide', flip: true }); bigText(S, 'ÇA RECOMMENCE', { y: 2.5, z: -0.5, w: 3.2, t0: 0.3 }); hit(0.3, 0.04); lines(1); return med(0, 0, 4.2, 1.5); } },
  { t: 253.11, build(S) { ENV.giantDeck(S); C(S, 'luffyE', { expr: 'laugh', pose: 'fist', z: 0.4 }); bigText(S, 'ABONNE-TOI', { y: 2.55, z: -0.6, w: 4.4, t0: 0.1 }); hit(0.1, 0.02); return { from: [0, 1.6, 4.2], to: [0, 1.6, 3.6], look: [0, 1.7, 0], fov: 44 }; } },
  { t: 254.18, build(S) { ENV.giantDeck(S); lineUp(S, crew, { z: 0, expr: 'laugh', pose: 'up' }); bigText(S, 'TON ARC PRÉFÉRÉ ?', { y: 3.2, z: -1, w: 6, t0: 0.1, color: '#FFFFFF', glow: '#FF3A2A' }); return { from: [0, 1.4, 7], to: [0, 1.6, 6], look: [0, 1.8, 0], fov: 48 }; } },
  { t: 255.91, build(S) { ENV.treeWorld(S); fadeEnd(1.6, 1.0); return { from: [0, 8, 60], to: [0, 20, 80], look: [0, 60, -120], fov: 50, hand: 0.4 }; } },
];
export const END = 258.5;
