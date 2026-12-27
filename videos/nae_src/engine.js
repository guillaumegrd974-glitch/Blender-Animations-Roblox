import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { drawCharacter, drawLying, drawArmCloseup, snowflake } from './chars.js';

export { THREE };
const q = new URLSearchParams(location.search);
export const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920);

export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
document.body.appendChild(renderer.domElement);

export const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 400);
let scene = new THREE.Scene();
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.6, 0.55, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ------------------------------------------------------------- utilitaires
export function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
export const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;

const texCache = new Map();
export function canvasTex(key, w, h, draw, repeat) {
  const k = key + (repeat ? repeat.join('x') : '');
  if (texCache.has(k)) return texCache.get(k);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  texCache.set(k, t);
  return t;
}
const cvTex = new WeakMap();
function texFromCanvas(cv) {
  if (cvTex.has(cv)) return cvTex.get(cv);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cvTex.set(cv, t); return t;
}

// ------------------------------------------------------------- textures procédurales
export const T = {
  wood: (c1 = '#6B4A33', c2 = '#4E3424', rep = [4, 4]) => canvasTex('wood' + c1 + c2, 512, 512, (g, w, h) => {
    const r = rng(3);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? c1 : shade(c1, -0.06 + r() * 0.08); g.fillRect(0, i * 64, w, 64);
      g.strokeStyle = c2; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke();
      g.globalAlpha = 0.18; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, i * 64 + 8 + k * 9 + r() * 4); g.bezierCurveTo(170, i * 64 + 5 + k * 9, 340, i * 64 + 14 + k * 9, 512, i * 64 + 8 + k * 9); g.stroke(); } g.globalAlpha = 1;
      const off = (i * 197) % 512; g.beginPath(); g.moveTo(off, i * 64); g.lineTo(off, i * 64 + 64); g.stroke();
    }
  }, rep),
  stone: (c1 = '#5A5866', rep = [6, 6]) => canvasTex('stone' + c1, 512, 512, (g, w, h) => {
    g.fillStyle = shade(c1, -0.25); g.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
      const ox = (y % 2) * 51;
      g.fillStyle = shade(c1, (r() - 0.5) * 0.14);
      g.fillRect(x * 102 + ox - 51 + 4, y * 64 + 4, 94, 56);
    }
  }, rep),
  tatami: (rep = [3, 3]) => canvasTex('tatami', 512, 512, (g, w, h) => {
    g.fillStyle = '#B9A96B'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(80,70,30,0.25)'; g.lineWidth = 2;
    for (let i = 0; i < 512; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); }
    g.fillStyle = '#2C3A2A'; g.fillRect(0, 0, 512, 18); g.fillRect(0, 256, 512, 18); g.fillRect(0, 0, 18, 512);
  }, rep),
  shoji: (paper = '#F2E6CC', frame = '#3B2A1E', rep = [1, 1]) => canvasTex('shoji' + paper + frame, 512, 512, (g, w, h) => {
    g.fillStyle = paper; g.fillRect(0, 0, w, h);
    g.strokeStyle = frame; g.lineWidth = 10;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); }
    for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(0, i * 85.3); g.lineTo(512, i * 85.3); g.stroke(); }
    g.lineWidth = 22; g.strokeRect(0, 0, 512, 512);
  }, rep),
  roof: (c = '#2C2E3A', rep = [6, 2]) => canvasTex('roof' + c, 256, 256, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h);
    g.fillStyle = shade(c, 0.12); for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 6, 256);
    g.fillStyle = shade(c, -0.2); for (let i = 0; i < 4; i++) g.fillRect(0, i * 64 + 58, 256, 6);
  }, rep),
  plaster: (c = '#E8E2D4', rep = [4, 1]) => canvasTex('plaster' + c, 256, 256, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 3, 3); }
  }, rep),
  dirt: (c = '#7A6248', rep = [8, 8]) => canvasTex('dirt' + c, 256, 256, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(11);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.07})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); g.fill(); }
  }, rep),
  grass: (c = '#3F6B3A', rep = [10, 10]) => canvasTex('grass' + c, 256, 256, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(13);
    for (let i = 0; i < 600; i++) { g.strokeStyle = shade(c, (r() - 0.4) * 0.3); g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 6 - r() * 6); g.stroke(); }
  }, rep),
  glow: () => canvasTex('glow', 256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }),
  dot: () => canvasTex('dot', 64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }),
  petal: () => canvasTex('petal', 64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 32, 26, 14, 0.6, 0, 7); g.fill(); }),
  flake: () => canvasTex('flake', 64, 64, (g) => { snowflake(g, 32, 32, 26, '#fff', '#fff', 4); }),
};
export function shade(hex, k) {
  const c = new THREE.Color(hex);
  if (k > 0) c.lerp(new THREE.Color('#ffffff'), k); else c.lerp(new THREE.Color('#000000'), -k);
  return '#' + c.getHexString();
}

// ------------------------------------------------------------- matériaux / formes
export const M = {
  lam: (color, map, extra = {}) => new THREE.MeshLambertMaterial({ color, map: map || null, ...extra }),
  std: (color, map, extra = {}) => new THREE.MeshStandardMaterial({ color, map: map || null, roughness: 0.85, metalness: 0, flatShading: true, ...extra }),
  emis: (color, intensity = 1, map) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), map: map || null, toneMapped: true }),
};
export function box(S, w, h, d, mat, x, y, z, ry = 0, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = shadow; m.receiveShadow = true; S.add(m); return m;
}
export function plane(S, w, h, mat, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; S.add(m); return m;
}
export function ground(S, mat, size = 200) { const g = plane(S, size, size, mat, 0, 0, 0, -Math.PI / 2); return g; }
export function sky(S, top, bottom, mid) {
  const t = canvasTex('sky' + top + bottom + mid, 16, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); if (mid) gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, toneMapped: false }));
  S.add(m); return m;
}
export function stars(S, n = 400, seed = 1) {
  const r = rng(seed), p = [];
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.15 + r() * 1.2; p.push(Math.cos(a) * Math.cos(e) * 170, Math.sin(e) * 170, Math.sin(a) * Math.cos(e) * 170); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.2, map: T.dot(), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
  S.add(pts); return pts;
}
export function glowSprite(S, color, size, x, y, z, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity }));
  s.scale.set(size, size, 1); s.position.set(x, y, z); S.add(s); return s;
}
export function moon(S, x, y, z, r = 6, color = '#FFF6E0') {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), fog: false }));
  m.position.set(x, y, z); m.lookAt(0, y * 0.3, 0); S.add(m);
  glowSprite(S, color, r * 7, x, y, z, 0.55);
  return m;
}
export function lantern(S, x, y, z, color = '#FF4A2E', withLight = true, scale = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.35 * scale, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.3) }));
  body.scale.y = 1.35; g.add(body);
  const capM = new THREE.MeshLambertMaterial({ color: '#201814' });
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * scale, 0.2 * scale, 0.1 * scale, 12), capM); c1.position.y = 0.48 * scale; g.add(c1);
  const c2 = c1.clone(); c2.position.y = -0.48 * scale; g.add(c2);
  g.position.set(x, y, z); S.add(g);
  glowSprite(S, color, 2.6 * scale, x, y, z, 0.5);
  if (withLight) { const l = new THREE.PointLight(color, 6, 9, 1.6); l.position.set(x, y - 0.3, z); S.add(l); }
  return g;
}
export function lights(S, { hemi = ['#8899CC', '#2A2230', 0.8], sun = ['#FFFFFF', 1.2, [5, 10, 6]], fog = null, shadowSize = 14, sunTarget = [0, 0, 0] } = {}) {
  if (hemi) S.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  let d = null;
  if (sun) {
    d = new THREE.DirectionalLight(sun[0], sun[1]); d.position.set(...sun[2]); d.target.position.set(...sunTarget);
    d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
    const c = d.shadow.camera; c.left = -shadowSize; c.right = shadowSize; c.top = shadowSize; c.bottom = -shadowSize; c.near = 0.5; c.far = 80;
    d.shadow.bias = -0.0008; d.shadow.normalBias = 0.02;
    S.add(d); S.add(d.target);
  }
  if (fog) S.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  return d;
}

// ------------------------------------------------------------- personnages (billboards)
let charTint = '#ffffff';
export function setCharTint(c) { charTint = c; }
export function charMesh(S, name, o = {}) {
  const { x = 0, y = 0, z = 0, h = 2, expr = 'neutral', pose = 'down', blink = true, tint = null, face = 'cam', flip = false, res = 2, bob = true, shadow = true, opacity = 1, seed = 1, back = false } = o;
  const cv = drawCharacter(name, { expr, pose, res, back });
  const mat = new THREE.MeshBasicMaterial({ map: texFromCanvas(cv), alphaTest: 0.5, side: THREE.DoubleSide, color: tint || charTint, transparent: opacity < 1, opacity });
  const geo = new THREE.PlaneGeometry(h / 2, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (flip) m.scale.x = -1;
  m.castShadow = shadow;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.5 });
  S.add(m);
  const canBlink = blink && !back && !['closed', 'blink', 'smileClosed', 'peace', 'blank'].includes(expr);
  const texOpen = mat.map;
  const texBlink = canBlink ? texFromCanvas(drawCharacter(name, { expr: expr === 'smile' ? 'smileClosed' : 'blink', pose, res })) : null;
  const ph = (seed * 1.37) % 3;
  m.userData.update = (lt) => {
    if (face === 'cam') { m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); }
    else if (typeof face === 'number') m.rotation.y = face;
    if (bob) m.scale.y = 1 + 0.007 * Math.sin(lt * 2.4 + ph);
    if (texBlink) { const k = (lt + ph) % 3.2; mat.map = k > 2.95 ? texBlink : texOpen; }
  };
  updaters.push(m.userData.update);
  return m;
}
export function setExpr(m, name, expr, pose = 'down', res = 2) {
  m.material.map = texFromCanvas(drawCharacter(name, { expr, pose, res }));
  m.customDepthMaterial.map = m.material.map;
}
export function lyingMesh(S, name, o = {}) {
  const { x = 0, z = 0, size = 2.2, expr = 'closed', tilt = 0.35, ry = 0, sheet = false, tint = null, blanket, pattern } = o;
  const cv = drawLying(name, { expr, sheet, blanket, pattern });
  const mat = new THREE.MeshBasicMaterial({ map: texFromCanvas(cv), color: tint || charTint, alphaTest: 0.5, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.position.set(x, 0.02 + Math.sin(tilt) * size / 2, z); m.rotation.set(-Math.PI / 2 + tilt, ry, 0, 'YXZ');
  m.receiveShadow = true; S.add(m); return m;
}
export function armMesh(S, n, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: texFromCanvas(drawArmCloseup(n)), alphaTest: 0.5, color: o.tint || charTint }));
  m.position.set(o.x || 0, o.y || 1, o.z || 0); S.add(m); return m;
}
export function armSetN(m, n) { m.material.map = texFromCanvas(drawArmCloseup(n)); }
export function texPlane(S, key, w, h, draw, o = {}) {
  const t = canvasTex(key, o.pw || 512, o.ph || Math.round(512 * h / w), draw);
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: !o.additive, side: THREE.DoubleSide, color: o.color || '#fff', blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, alphaTest: o.alphaTest || 0, fog: o.fog ?? true, opacity: o.opacity ?? 1 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(o.x || 0, o.y || 0, o.z || 0); m.rotation.set(o.rx || 0, o.ry || 0, 0);
  S.add(m); return m;
}

// ------------------------------------------------------------- particules
export function particles(S, o) {
  const { n = 300, box: [bx, by, bz] = [20, 8, 20], center = [0, 0, 0], color = '#FFB060', size = 0.12, vel = [0, 0.4, 0], wobble = 0.3, seed = 7, additive = true, tex = 'dot', opacity = 1, spin = false } = o;
  const r = rng(seed); const base = [], ph = [];
  for (let i = 0; i < n; i++) { base.push(r() * bx - bx / 2, r() * by, r() * bz - bz / 2); ph.push(r() * 10, 0.6 + r() * 0.8); }
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, map: T[tex](), transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, opacity, sizeAttenuation: true });
  const p = new THREE.Points(g, mat); p.position.set(...center); p.frustumCulled = false; S.add(p);
  const upd = (lt) => {
    for (let i = 0; i < n; i++) {
      const sp = ph[i * 2 + 1], f = ph[i * 2];
      let x = base[i * 3] + vel[0] * lt * sp + Math.sin(lt * 0.9 + f) * wobble;
      let y = base[i * 3 + 1] + vel[1] * lt * sp + Math.sin(lt * 1.3 + f * 2) * wobble * 0.3;
      let z = base[i * 3 + 2] + vel[2] * lt * sp + Math.cos(lt * 0.7 + f) * wobble;
      y = ((y % by) + by) % by; x = ((x + bx / 2) % bx + bx) % bx - bx / 2; z = ((z + bz / 2) % bz + bz) % bz - bz / 2;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }
    g.attributes.position.needsUpdate = true;
  };
  updaters.push(upd); return p;
}
export function rain(S, o = {}) {
  const { n = 900, area = [16, 12, 16], center = [0, 0, 0], color = '#AFC4E8', len = 0.5, speed = 14, seed = 3, opacity = 0.45 } = o;
  const r = rng(seed); const base = [];
  for (let i = 0; i < n; i++) base.push(r() * area[0] - area[0] / 2, r() * area[1], r() * area[2] - area[2] / 2, r());
  const pos = new Float32Array(n * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  l.position.set(...center); l.frustumCulled = false; S.add(l);
  updaters.push((lt) => {
    for (let i = 0; i < n; i++) {
      const y = (((base[i * 4 + 1] - lt * speed * (0.8 + base[i * 4 + 3] * 0.4)) % area[1]) + area[1]) % area[1];
      const x = base[i * 4] + y * 0.08, z = base[i * 4 + 2];
      pos.set([x, y, z, x - len * 0.08, y + len, z], i * 6);
    }
    g.attributes.position.needsUpdate = true;
  });
  return l;
}
export function fireworks(S, o = {}) {
  const { bursts = [], seed = 21 } = o; // bursts: [t, x, y, z, color, radius]
  const per = 140, n = bursts.length * per; const r = rng(seed);
  const dirs = new Float32Array(n * 3), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let b = 0; b < bursts.length; b++) for (let i = 0; i < per; i++) {
    const k = b * per + i; const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), sp = 0.75 + r() * 0.25;
    dirs.set([Math.cos(a) * s * sp, u * sp, Math.sin(a) * s * sp], k * 3);
    const c = new THREE.Color(bursts[b][4]).lerp(new THREE.Color('#ffffff'), r() * 0.3); col.set([c.r * 2, c.g * 2, c.b * 2], k * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.9, map: T.dot(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  p.frustumCulled = false; S.add(p);
  const flashes = bursts.map(b => { const l = new THREE.PointLight(b[4], 0, 80, 1); l.position.set(b[1], b[2], b[3]); S.add(l); return l; });
  updaters.push((lt) => {
    for (let b = 0; b < bursts.length; b++) {
      const [t0, x, y, z, , R] = bursts[b]; const age = lt - t0;
      flashes[b].intensity = age > 0 && age < 1.2 ? 400 * Math.exp(-age * 3) : 0;
      for (let i = 0; i < per; i++) {
        const k = b * per + i;
        if (age < 0 || age > 2.6) { pos.set([0, -999, 0], k * 3); continue; }
        const e = 1 - Math.exp(-age * 3.2);
        pos.set([x + dirs[k * 3] * R * e, y + dirs[k * 3 + 1] * R * e - age * age * 0.9, z + dirs[k * 3 + 2] * R * e], k * 3);
      }
    }
    g.attributes.position.needsUpdate = true;
  });
  return p;
}
export function snowflakePattern(S, o = {}) {
  // motif "Aiguille de boussole" d'Akaza : flocon lumineux au sol
  const t = canvasTex('compass', 1024, 1024, (g) => {
    g.translate(512, 512);
    g.shadowColor = '#7FE3FF'; g.shadowBlur = 30;
    g.strokeStyle = '#BFF4FF'; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      g.save(); g.rotate(i * Math.PI / 6);
      const L = i % 2 ? 330 : 470;
      g.lineWidth = i % 2 ? 10 : 16;
      g.beginPath(); g.moveTo(0, -90); g.lineTo(0, -L); g.stroke();
      g.lineWidth = 8;
      for (const k of [0.45, 0.7]) { g.beginPath(); g.moveTo(0, -L * k); g.lineTo(-L * 0.16, -L * (k + 0.12)); g.moveTo(0, -L * k); g.lineTo(L * 0.16, -L * (k + 0.12)); g.stroke(); }
      g.restore();
    }
    g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 200, 0, 7); g.stroke();
  });
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(o.color || '#9BE8FF').multiplyScalar(1.05), opacity: 0 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(o.size || 6, o.size || 6), mat);
  m.rotation.x = -Math.PI / 2; m.position.set(o.x || 0, 0.03, o.z || 0); S.add(m);
  const l = new THREE.PointLight('#8FE6FF', 0, 10, 1.5); l.position.set(o.x || 0, 0.6, o.z || 0); S.add(l);
  updaters.push((lt) => { const k = clamp((lt - (o.t0 || 0)) / 0.7, 0, 1); mat.opacity = ease(k); m.scale.setScalar(0.6 + 0.4 * ease(k)); m.rotation.z = lt * 0.15; l.intensity = 10 * k; });
  return m;
}

// ------------------------------------------------------------- scène / état
let updaters = [];
export const overlay = { lines: 0, linesColor: '255,255,255', impact: 0, flash: 0, flashColor: '255,255,255', fade: 0, vignette: 0.55, shake: 0, slash: 0, tint: 0, tintColor: '30,40,90' };
export function newScene() {
  scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); } });
  scene = new THREE.Scene(); renderPass.scene = scene; updaters = [];
  overlay.flash = 0; overlay.fade = 0; overlay.shake = 0; overlay.slash = 0; overlay.tint = 0; setBloom(); charTint = '#ffffff';
  return scene;
}
export function onUpdate(f) { updaters.push(f); }
export function setBloom(strength = 0.6, radius = 0.55, threshold = 1.0) { bloom.strength = strength; bloom.radius = radius; bloom.threshold = threshold; }
export function camMove(o, lt, dur) {
  const k = ease(clamp(lt / dur, 0, 1));
  const lin = clamp(lt / dur, 0, 1);
  const kk = o.linear ? lin : k;
  const p0 = o.from, p1 = o.to || o.from;
  camera.position.set(lerp(p0[0], p1[0], kk), lerp(p0[1], p1[1], kk), lerp(p0[2], p1[2], kk));
  const l0 = o.look, l1 = o.lookTo || o.look;
  const target = new THREE.Vector3(lerp(l0[0], l1[0], kk), lerp(l0[1], l1[1], kk), lerp(l0[2], l1[2], kk));
  if (overlay.shake > 0) { const s = overlay.shake; camera.position.x += Math.sin(lt * 61) * s; camera.position.y += Math.cos(lt * 53) * s; }
  camera.fov = lerp(o.fov || 40, o.fovTo || o.fov || 40, kk); camera.updateProjectionMatrix();
  camera.lookAt(target);
}
export function renderScene(lt) {
  for (const u of updaters) u(lt);
  composer.render();
}
export { scene };
