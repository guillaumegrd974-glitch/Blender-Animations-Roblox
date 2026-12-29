// Naé, les deux cloches : assemble les plans des chapitres. Chaque plan est accroché à des mots (words.json), un carton à cards.json.
import { WIDE, THREE, ENV, bell, sound, glowSprite, overlay, onUpdate, clamp, fog, V, PAL, texPlane, fadeIn, bellIn, mossy } from './kit.js';
import CH1 from './ch1.js'; import CH2 from './ch2.js'; import CH3 from './ch3.js';
import CH4 from './ch4.js'; import CH5 from './ch5.js'; import CH6 from './ch6.js'; import CH7 from './ch7.js'; import CH8 from './ch8.js';
const PLANS = { 1: CH1, 2: CH2, 3: CH3, 4: CH4, 5: CH5, 6: CH6, 7: CH7, 8: CH8 };
const get = async u => (await fetch(u)).json(), W = await get('/words.json'), K = await get('/cards.json');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const big = (S, key, t, fs, y, w, c = '#FFE9B8') => { const m = texPlane(S, key, w, w * 0.25, (g, a, b) => { g.font = `900 ${fs}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#E88A1A'; g.shadowBlur = 50; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#1A0E04'; g.strokeText(t, a / 2, b / 2); g.fillStyle = c; g.fillText(t, a / 2, b / 2); }, { y, z: 0.9, pw: 2048, ph: 512, fog: false }); m.material.depthWrite = m.material.depthTest = false; return m; };
const card = k => S => { // carton : deux cloches dans la brume
  ENV.dehors(S, { fog: 0.2 }); const T = k.n === 0;
  if (T) { bell(S, { x: -1.0, y: 2.75, z: -0.6, s: 1.1, swing: 0.3, sp: 5 }); bell(S, { x: 1.0, y: 2.75, z: -0.6, s: 1.1, swing: 0.3, sp: 5, t0: 0.6, ...mossy }); sound(S, -1.0, 2.1, -1, { R: 3, every: 0.5 }); }
  else { bell(S, { y: 2.7, z: -0.6, s: 1.0, swing: 0.22, sp: 5 }); sound(S, 0, 2.1, -1, { R: 2.6, every: 0.45 }); }
  const L = T ? [big(S, 'tt1', 'LES DEUX CLOCHES', 190, 1.35, 2.6)] : [big(S, 'c' + k.n, 'CHAPITRE ' + k.n, 110, 1.72, 2.3, '#D4FFF8'), big(S, 'cn' + k.n, k.name, k.name.length > 13 ? 160 : 210, 1.35, 2.5)];
  onUpdate(lt => { L.forEach((m, i) => { const q = clamp((lt - 0.15 - i * 0.18) / 0.25, 0, 1); m.material.opacity = q; m.scale.setScalar(1.25 - 0.25 * q); }); const D = T ? 2.9 : 2.4; overlay.fade = Math.max(1 - clamp(lt / 0.3, 0, 1), clamp((lt - D + 0.35) / 0.3, 0, 1)); });
  return V([0, 1.75, 4.6], [0, 1.75, 4.0], [0, 1.72, 0], 40, { kick: 0 });
};
const suite = S => { // fin d'un Short : à suivre
  ENV.dehors(S, { fog: 0.2 }); bell(S, { y: 2.6, z: -0.6, s: 1.0, swing: 0.25, sp: 5, ...mossy }); sound(S, 0, 1.95, -1, { R: 3, every: 0.4 }); const m = big(S, 'suite', 'À SUIVRE…', 210, 1.3, WIDE ? 2.0 : 1.6);
  onUpdate(lt => { const q = clamp((lt - 0.05) / 0.2, 0, 1); m.material.opacity = q; m.scale.setScalar(1.2 - 0.2 * q); }); return V([0, 1.7, 4.4], [0, 1.7, 3.9], [0, 1.68, 0], 40);
};
// en vertical, recule la caméra des plans larges (3e valeur d'un plan)
const pull = (v, k) => { const f = (p, l) => p.map((x, i) => l[i] + (x - l[i]) * k); return { ...v, from: f(v.from, v.look), to: f(v.to || v.from, v.lookTo || v.look) }; };
const out = [];
for (const c of K.chapters) {
  let TXT = ''; const POS = []; for (const w of W) if (w.c === c.n) { const n = norm(w.w); for (let i = 0; i < n.length; i++) POS.push(w.s); TXT += n; }
  if (!PLANS[c.n]) continue; let at = 0;
  PLANS[c.n].forEach(([a, b0, pz], i) => { const build = pz && !WIDE ? S => pull(b0(S), pz) : b0; const k = TXT.indexOf(norm(a), at); if (k < 0) throw new Error(`Ch. ${c.n}, mots introuvables : ${a}`); at = k + 1; out.push({ c: a, build, t: Math.max(0, POS[k] - (i ? 0.04 : 0)) }); });
}
for (const k of K.cards) out.push({ c: 'carton ' + k.n, build: k.n === 99 ? suite : card(k), t: k.t });
export const SHOTS = out.sort((a, b) => a.t - b.t), END = K.end;
