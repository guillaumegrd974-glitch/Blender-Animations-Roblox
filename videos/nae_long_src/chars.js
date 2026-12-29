// Personnages 2D façon "papier découpé" (style vidéo Itachi) dessinés en Canvas2D.
// Espace de dessin : 512 x 1024 (rendu x2). Pieds en bas.
const INK = '#141016';
const LW = 7;

function sp(ctx, pts, close = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
function fillStroke(ctx, fill, lw = LW) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function headPath(ctx, cx, cy, w, h) {
  // forme "œuf" large en haut, menton arrondi
  const pts = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const n = s < 0 ? 3.2 : 2.3; // haut plus carré, bas plus rond
    const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * w / 2;
    const y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * h / 2;
    pts.push([cx + x, cy + y]);
  }
  sp(ctx, pts);
}
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// ---------------------------------------------------------------- personnages
export const CHARS = {
  akaza: {
    skin: '#F4ECEA', hair: '#F08DB4', hairDark: '#C2577F', hairStyle: 'akaza', eye: '#F5CF3E', sclera: '#E4F2F7',
    lash: '#24368C', outfit: 'akaza', marks: 'akaza',
  },
  hakuji: { skin: '#EBCFA8', hair: '#1C1B22', hairDark: '#3B3F5C', hairStyle: 'hakuji', eye: '#3E7BD6', outfit: 'rags', marks: 'crim' },
  hakujiGi: { skin: '#EBCFA8', hair: '#1C1B22', hairDark: '#3B3F5C', hairStyle: 'hakuji', eye: '#3E7BD6', outfit: 'gi', marks: 'crim' },
  father: { skin: '#E2CDB0', hair: '#26242A', hairDark: '#45434D', hairStyle: 'messy', eye: '#3A2E2A', outfit: 'father', sick: true },
  keizo: { skin: '#E8C9A0', hair: '#1F1E24', hairDark: '#3F3D48', hairStyle: 'keizo', eye: '#3A2A22', outfit: 'keizo', stubble: true },
  koyuki: { skin: '#F2DCC4', hair: '#17161D', hairDark: '#3A3B55', hairStyle: 'koyuki', eye: '#5A3A4A', outfit: 'koyuki', blush: true, lashes: true },
  muzan: { skin: '#EEE4DC', hair: '#121116', hairDark: '#2E2C3A', hairStyle: 'muzan', eye: '#E0263B', slit: true, outfit: 'muzan', hat: true },
  rengoku: { skin: '#EBCDA6', hair: '#F7C531', hairDark: '#D9361E', hairStyle: 'rengoku', eye: '#F2B230', eyeRing: '#D9361E', outfit: 'rengoku', bigEyes: true },
  tanjiro: { skin: '#EBCDA6', hair: '#4A1E22', hairDark: '#8C3A36', hairStyle: 'tanjiro', eye: '#9E2B2B', outfit: 'tanjiro', scar: true, earrings: true },
  rival: { skin: '#E3C29A', hair: '#1D1C21', hairDark: '#3A3942', hairStyle: 'short', eye: '#2A2020', outfit: 'rival' },
  rival2: { skin: '#DDBB93', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'shaved', eye: '#2A2020', outfit: 'rival' },
  guard: { skin: '#E3C29A', hair: '#1D1C21', hairDark: '#3A3942', hairStyle: 'topknot', eye: '#2A2020', outfit: 'guard' },
  merchant: { skin: '#E6C7A0', hair: '#2E2A28', hairDark: '#4E4844', hairStyle: 'bald', eye: '#2A2020', outfit: 'merchant' },
  woman: { skin: '#F0D6BC', hair: '#211C1C', hairDark: '#45393A', hairStyle: 'bun', eye: '#4A3030', outfit: 'woman', blush: true, lashes: true },
  slayer: { skin: '#E8CBA6', hair: '#2A2622', hairDark: '#4A443E', hairStyle: 'short', eye: '#2A2020', outfit: 'slayer' },
  light: { skin: '#F3DCC2', hair: '#A8582F', hairDark: '#6E3418', hairStyle: 'light', eye: '#7A3E22', outfit: 'lightSchool' },
  lightSuit: { skin: '#F3DCC2', hair: '#A8582F', hairDark: '#6E3418', hairStyle: 'light', eye: '#7A3E22', outfit: 'lightSuit' },
  kira: { skin: '#F3DCC2', hair: '#9E3A22', hairDark: '#5E1A10', hairStyle: 'light', eye: '#E0202C', outfit: 'lightSchool' },
  kiraSuit: { skin: '#F3DCC2', hair: '#9E3A22', hairDark: '#5E1A10', hairStyle: 'light', eye: '#E0202C', outfit: 'lightSuit' },
  ryuk: { skin: '#A3B3C6', hair: '#121016', hairDark: '#2E2A36', hairStyle: 'ryuk', eye: '#F4D62A', outfit: 'ryuk', ryuk: true },
  rem: { skin: '#ECEAF2', hair: '#DCD8E6', hairDark: '#9E98B0', hairStyle: 'rem', eye: '#F4D62A', outfit: 'rem', ryuk: true, rem: true },
  L: { skin: '#F7F3EF', hair: '#141218', hairDark: '#34323E', hairStyle: 'L', eye: '#121016', outfit: 'L', eyebags: true, bigEyes: true, barefoot: true },
  near: { skin: '#F7F1EC', hair: '#EEEEF4', hairDark: '#A9A9BC', hairStyle: 'near', eye: '#2A2A34', outfit: 'pajama', barefoot: true },
  soichiro: { skin: '#E8CBA8', hair: '#2A2626', hairDark: '#55504E', hairStyle: 'short', eye: '#2A2020', outfit: 'soichiro', glasses: true, mustache: true },
  matsuda: { skin: '#EECDAA', hair: '#1C1A20', hairDark: '#3A3842', hairStyle: 'messy', eye: '#2A2020', outfit: 'agent' },
  agent: { skin: '#E6C6A2', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'short', eye: '#2A2020', outfit: 'agent' },
  lind: { skin: '#ECCBA8', hair: '#6A4A30', hairDark: '#4A3220', hairStyle: 'short', eye: '#3A5A8A', outfit: 'lind' },
  student: { skin: '#EBCDA8', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'short', eye: '#2A2020', outfit: 'student' },
  crook: { skin: '#DDB892', hair: '#231F1E', hairDark: '#433A36', hairStyle: 'messy', eye: '#2A2020', outfit: 'crook', stubble: true },
  guts: { skin: '#E2BE98', hair: '#141216', hairDark: '#3A3842', hairStyle: 'guts', eye: '#3A2A22', outfit: 'gutsArmor', gutsScar: true, bigSword: true, metalArm: true, brand: true, streak: true },
  gutsYoung: { skin: '#E2BE98', hair: '#141216', hairDark: '#3A3842', hairStyle: 'guts', eye: '#3A2A22', outfit: 'merc', bigSword: true },
  gutsKid: { skin: '#E8C8A4', hair: '#141216', hairDark: '#3A3842', hairStyle: 'guts', eye: '#3A2A22', outfit: 'rags', bigSword: true },
  griffith: { skin: '#F4E6DA', hair: '#EEF0F6', hairDark: '#A8B0C8', hairStyle: 'griffith', eye: '#4A7ED0', outfit: 'whiteArmor', lashes: true, behelit: true },
  griffithBroken: { skin: '#D8C8C0', hair: '#C8CAD2', hairDark: '#8A8E9E', hairStyle: 'griffith', eye: '#4A6A9A', outfit: 'rags', bandage: true },
  femto: { skin: '#141216', hair: '#0C0A10', hairDark: '#2A2832', hairStyle: 'none', eye: '#E0202C', outfit: 'femto', femto: true },
  casca: { skin: '#A8774E', hair: '#141216', hairDark: '#3A3842', hairStyle: 'casca', eye: '#4A2E20', outfit: 'hawk', lashes: true },
  gambino: { skin: '#D8AE88', hair: '#3A2E24', hairDark: '#5A4A3A', hairStyle: 'messy', eye: '#2A2020', outfit: 'mercOld', stubble: true, mustache: true, scar: true },
  shisu: { skin: '#F0D6BC', hair: '#5A3A24', hairDark: '#7A5A40', hairStyle: 'bun', eye: '#4A3030', outfit: 'peasant', blush: true, lashes: true },
  hawk: { skin: '#E3C29A', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'short', eye: '#2A2020', outfit: 'hawk' },
  princess: { skin: '#F6E2D2', hair: '#7A4E30', hairDark: '#5A3620', hairStyle: 'bun', eye: '#5A4A3A', outfit: 'princess', blush: true, lashes: true },
  demon: { skin: '#5A2228', hair: '#1A0A0C', hairDark: '#3A1A1E', hairStyle: 'horns', eye: '#FFB020', outfit: 'demon', ryuk: true },
  soldier: { skin: '#DDB892', hair: '#231F1E', hairDark: '#433A36', hairStyle: 'short', eye: '#2A2020', outfit: 'mercOld', stubble: true },
  kaneki: { skin: '#F2E0D0', hair: '#18161C', hairDark: '#3A3842', hairStyle: 'light', eye: '#6A7484', outfit: 'casual' },
  kanekiPatch: { skin: '#F2E0D0', hair: '#18161C', hairDark: '#3A3842', hairStyle: 'light', eye: '#6A7484', outfit: 'casual', patch: true },
  kanekiOne: { skin: '#F2E0D0', hair: '#18161C', hairDark: '#3A3842', hairStyle: 'light', eye: '#6A7484', outfit: 'casual', kakugan: 'R' },
  kanekiWhite: { skin: '#F2E4DA', hair: '#F2F2F6', hairDark: '#A8AABA', hairStyle: 'light', eye: '#6A7484', outfit: 'kanekiBlack', kakugan: 'R', blackNails: true },
  kanekiMask: { skin: '#F2E4DA', hair: '#F2F2F6', hairDark: '#A8AABA', hairStyle: 'light', eye: '#6A7484', outfit: 'kanekiBlack', kakugan: 'R', mask: true, kagune: true },
  kanekiMask0: { skin: '#F2E0D0', hair: '#18161C', hairDark: '#3A3842', hairStyle: 'light', eye: '#6A7484', outfit: 'kanekiBlack', mask: true },
  kanekiKid: { skin: '#F2E0D0', hair: '#18161C', hairDark: '#3A3842', hairStyle: 'light', eye: '#6A7484', outfit: 'casual' },
  rize: { skin: '#F6E4DA', hair: '#6A3A8A', hairDark: '#4A2268', hairStyle: 'rize', eye: '#8A5A9A', outfit: 'rizeDress', glasses: true, lashes: true, blush: true },
  rizeGhoul: { skin: '#F6E4DA', hair: '#6A3A8A', hairDark: '#4A2268', hairStyle: 'rize', eye: '#8A5A9A', outfit: 'rizeDress', lashes: true, kakugan: 'both', kagune: true },
  touka: { skin: '#F4E2D6', hair: '#3A3A78', hairDark: '#22224A', hairStyle: 'casca', eye: '#5A5A9A', outfit: 'waiter', lashes: true, bangEye: true },
  yoshimura: { skin: '#E8CCB0', hair: '#B8B8BE', hairDark: '#8A8A92', hairStyle: 'short', eye: '#3A3030', outfit: 'waiter', mustache: true },
  jason: { skin: '#E8CCB0', hair: '#E8D080', hairDark: '#B8A050', hairStyle: 'short', eye: '#5A6A3A', outfit: 'jason' },
  kanoDoc: { skin: '#E8CCB0', hair: '#4A3A30', hairDark: '#2A2018', hairStyle: 'short', eye: '#3A3030', outfit: 'doctor', glasses: true },
  mom: { skin: '#F0D6BC', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'bun', eye: '#4A4050', outfit: 'mom', lashes: true },
  aogiri: { skin: '#C8B8A8', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'short', eye: '#E0202C', outfit: 'aogiri', kakugan: 'both' },
  gyutaro: { skin: '#A8AEA6', hair: '#141416', hairDark: '#3E7A4A', hairStyle: 'gyutaro', eye: '#F2D23A', sclera: '#E8E8C8', outfit: 'gyutaroO', spots: true, kanji: '陸', sickles: true, barefoot: true },
  gyutaroKid: { skin: '#D6C0A6', hair: '#141416', hairDark: '#3A3A40', hairStyle: 'gyutaro', eye: '#3A6A5A', outfit: 'rags', spots: true, barefoot: true },
  gyutaroTeen: { skin: '#C8B8A0', hair: '#141416', hairDark: '#3A3A40', hairStyle: 'gyutaro', eye: '#3A6A5A', outfit: 'rags', spots: true, barefoot: true, sickle1: true },
  ume: { skin: '#F6EAE2', hair: '#F2F2F6', hairDark: '#B0B4C8', hairStyle: 'ume', eye: '#3AA0D8', outfit: 'umeK', lashes: true, blush: true },
  daki: { skin: '#F4E4DC', hair: '#141218', hairDark: '#3A3048', hairStyle: 'daki', eye: '#C04AA0', outfit: 'oiran', lashes: true, lips: true, kanji: '陸', obi: true, flower: true },
  dakiWhite: { skin: '#F4E4DC', hair: '#F0F0F4', hairDark: '#A8A8C0', hairStyle: 'daki', eye: '#C04AA0', outfit: 'oiran', lashes: true, lips: true, kanji: '陸', obi: true },
  doma: { skin: '#F2E6DC', hair: '#EEE0C0', hairDark: '#C8B080', hairStyle: 'light', eye: '#8A6AC8', outfit: 'domaO', rainbow: true, domaStreak: true },
  tengen: { skin: '#EAD0B0', hair: '#F2F2F4', hairDark: '#A8A8B8', hairStyle: 'tengen', eye: '#C04A6A', outfit: 'tengenO', headband: true, eyeMark: true },
  zenitsu: { skin: '#F0D8B8', hair: '#F4CC30', hairDark: '#D88A18', hairStyle: 'light', eye: '#C89A30', outfit: 'zenitsuO' },
  zenitsuB: { skin: '#F0D8B8', hair: '#26222A', hairDark: '#4A4450', hairStyle: 'light', eye: '#A87A30', outfit: 'zenK' },
  zenitsuT: { skin: '#F0D8B8', hair: '#F4CC30', hairDark: '#D88A18', hairStyle: 'light', eye: '#C89A30', outfit: 'zenK' },
  zenitsuG: { skin: '#F0D8B8', hair: '#F4CC30', hairDark: '#D88A18', hairStyle: 'light', eye: '#E8B020', outfit: 'zenitsuO', swordColor: '#F6DC5A' },
  zenitsuH: { skin: '#F0D8B8', hair: '#F4CC30', hairDark: '#D88A18', hairStyle: 'light', eye: '#C89A30', outfit: 'zenitsuO', cuts: true, bloodNose: true, swordColor: '#F6DC5A' },
  zenitsuC: { skin: '#F0D8B8', hair: '#F4CC30', hairDark: '#D88A18', hairStyle: 'light', eye: '#E8B020', outfit: 'zenitsuO', cuts: true, cracks: true, swordColor: '#F6DC5A' },
  kaigaku: { skin: '#EBCFAE', hair: '#17161C', hairDark: '#3A3A48', hairStyle: 'kaigaku', eye: '#2AA8A0', outfit: 'kaigakuO', thickBrows: true, magatama: true, narrow: true, swordColor: '#C8CCD8' },
  kaigakuT: { skin: '#EBCFAE', hair: '#17161C', hairDark: '#3A3A48', hairStyle: 'kaigaku', eye: '#2AA8A0', outfit: 'kaigakuK', thickBrows: true, magatama: true, narrow: true, swordColor: '#C8CCD8' },
  kaigakuD: { skin: '#D8D4DC', hair: '#121116', hairDark: '#3A3A48', hairStyle: 'kaigaku', eye: '#3AD8D0', sclera: '#141018', kanji: '陸', outfit: 'kaigakuO', thickBrows: true, magatama: true, kaiMarks: true, swordColor: '#3A3450' },
  jigoro: { skin: '#E2BE98', hair: '#B8B8C0', hairDark: '#84848E', hairStyle: 'jigoro', eye: '#3A2E28', outfit: 'jigoroO', old: true, thickBrows: true, whiteBrows: true, bigMustache: true, jigoScar: true, pegLeg: true, cane: true },
  cheat: { skin: '#F2D8C0', hair: '#3A2420', hairDark: '#6A4438', hairStyle: 'bun', eye: '#6A3A4A', outfit: 'womanZ', lashes: true, blush: true },
  inosuke: { skin: '#EED8C0', hair: '#1E2A50', hairDark: '#3A4A80', hairStyle: 'none', eye: '#4AA0C8', outfit: 'inosukeO', boar: true, barefoot: true },
  samurai: { skin: '#E3C29A', hair: '#1D1C21', hairDark: '#3A3942', hairStyle: 'topknot', eye: '#2A2020', outfit: 'samuraiO' },
  motherDS: { skin: '#EAD2BC', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'bun', eye: '#3A3040', outfit: 'motherK', lashes: true, lips: true },
  thug: { skin: '#DDB892', hair: '#231F1E', hairDark: '#433A36', hairStyle: 'messy', eye: '#2A2020', outfit: 'thug' },
  // ---- Naruto (Obito)
  obitoKid: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'obitoKid', band: true, goggles: true, bigEyes: true },
  obitoShar: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'obitoKid', band: true, goggles: true, bigEyes: true, sharingan: 'L' },
  obitoBand: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'whiteSuit', obitoScar: true, bandL: true },
  obitoBandS: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'whiteSuit', obitoScar: true, sharingan: 'L' },
  obitoMS: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'whiteSuit', obitoScar: true, sharingan: 'L', mangekyo: true },
  tobi: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'akatsuki', tobi: true },
  tobiRobe: { skin: '#F2DCC4', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'robeO', tobi: true },
  obitoAdult: { skin: '#F0D8C0', hair: '#16141C', hairDark: '#34324A', hairStyle: 'obito', eye: '#2A2026', outfit: 'robeO', obitoScar: true, sharingan: 'L', rinnegan: 'R' },
  obitoAsh: { skin: '#5A5058', hair: '#1A181E', hairDark: '#3A3640', hairStyle: 'obito', eye: '#2A2026', outfit: 'robeAsh', obitoScar: true, sharingan: 'L', rinnegan: 'R' },
  kakashiKid: { skin: '#F2DCC4', hair: '#E8EAF0', hairDark: '#A8ACBC', hairStyle: 'kakashi', eye: '#2A2026', outfit: 'kakashiKid', band: true, faceMask: true },
  kakashiShar: { skin: '#F2DCC4', hair: '#E8EAF0', hairDark: '#A8ACBC', hairStyle: 'kakashi', eye: '#2A2026', outfit: 'kakashiKid', band: true, faceMask: true, sharingan: 'R', kakaScar: true },
  kakashi: { skin: '#F2DCC4', hair: '#E8EAF0', hairDark: '#A8ACBC', hairStyle: 'kakashi', eye: '#2A2026', outfit: 'jonin', band: 'tilt', faceMask: true, kakaScar: true },
  rin: { skin: '#F4E0CC', hair: '#7A4A2A', hairDark: '#5A3218', hairStyle: 'casca', eye: '#5A3A22', outfit: 'rinO', band: true, rinMarks: true, lashes: true, bigEyes: true },
  rinSpirit: { skin: '#F8ECE0', hair: '#8A5A3A', hairDark: '#6A4228', hairStyle: 'casca', eye: '#5A3A22', outfit: 'rinO', band: true, rinMarks: true, lashes: true, bigEyes: true },
  minato: { skin: '#F2DCC4', hair: '#F6D24A', hairDark: '#D8A428', hairStyle: 'minato', eye: '#3A78C8', outfit: 'minatoO', band: true },
  minatoHokage: { skin: '#F2DCC4', hair: '#F6D24A', hairDark: '#D8A428', hairStyle: 'minato', eye: '#3A78C8', outfit: 'hokage' },
  kushina: { skin: '#F4E0CC', hair: '#C8242C', hairDark: '#8A141C', hairStyle: 'rize', eye: '#6A6A8A', outfit: 'kushinaO', lashes: true },
  naruto: { skin: '#F2D6B4', hair: '#F6D24A', hairDark: '#D8A428', hairStyle: 'naruto', eye: '#3A88D8', outfit: 'narutoO', band: true, whiskers: true, bigEyes: true },
  narutoKyubi: { skin: '#FFD27A', hair: '#FFE070', hairDark: '#FFB020', hairStyle: 'naruto', eye: '#F28A1E', outfit: 'kyubiMode', whiskers: true, foxEyes: true },
  madaraOld: { skin: '#E4D6C8', hair: '#F0F0F2', hairDark: '#B0B0BC', hairStyle: 'ume', eye: '#2A2026', outfit: 'robeBlack', old: true, rinnegan: 'both' },
  zetsu: { skin: '#F2F2F4', hair: '#F2F2F4', hairDark: '#C8C8D0', hairStyle: 'none', eye: '#2A2026', outfit: 'zetsuO', zetsuFace: true },
  mistNin: { skin: '#E8CCAA', hair: '#3A3A44', hairDark: '#22222A', hairStyle: 'short', eye: '#2A2020', outfit: 'mistNin', band: 'mist', faceMask: true },
  konohaNin: { skin: '#E8CCAA', hair: '#3A3026', hairDark: '#22180E', hairStyle: 'short', eye: '#2A2020', outfit: 'jonin', band: true },
  villager: { skin: '#E8CCAA', hair: '#3A3026', hairDark: '#22180E', hairStyle: 'messy', eye: '#2A2020', outfit: 'villagerO' },
  muichiro: { skin: '#F4E2D2', hair: '#1A1A22', hairDark: '#7FD8C4', hairStyle: 'muichiro', eye: '#5AC8C0', outfit: 'muiO', bigEyes: true, swordColor: '#BFF4E4' },
  muichiroMark: { skin: '#F4E2D2', hair: '#1A1A22', hairDark: '#7FD8C4', hairStyle: 'muichiro', eye: '#5AC8C0', outfit: 'muiO', bigEyes: true, muiMark: true, swordColor: '#BFF4E4' },
  muichiroArm: { skin: '#F4E2D2', hair: '#1A1A22', hairDark: '#7FD8C4', hairStyle: 'muichiro', eye: '#5AC8C0', outfit: 'muiO', bigEyes: true, muiMark: true, noArm: true, swordColor: '#E8303A' },
  muichiroKid: { skin: '#F4E2D2', hair: '#1A1A22', hairDark: '#7FD8C4', hairStyle: 'muichiro', eye: '#5AC8C0', outfit: 'twinM', bigEyes: true },
  yuichiro: { skin: '#F4E2D2', hair: '#1A1A22', hairDark: '#7FD8C4', hairStyle: 'muichiro', eye: '#4AA8A8', outfit: 'twinY', bigEyes: true },
  yuichiroHurt: { skin: '#E8D6C8', hair: '#1A1A22', hairDark: '#7FD8C4', hairStyle: 'muichiro', eye: '#4AA8A8', outfit: 'twinY', bigEyes: true, noArm: true },
  amane: { skin: '#F6EAE2', hair: '#F0F0F4', hairDark: '#B8B8C8', hairStyle: 'amane', eye: '#8A7AA8', outfit: 'amaneK', lashes: true },
  kokushibo: { skin: '#E8D4C4', hair: '#121016', hairDark: '#3A2A3A', hairStyle: 'kokushibo', eye: '#F2D040', sclera: '#C8202C', kanji: '壱', outfit: 'kokuO', sixEyes: true, kokuMarks: true, swordColor: '#7A2A5A' },
  woodcutter: { skin: '#E2C8A8', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'messy', eye: '#3A3030', outfit: 'woodO', stubble: true },
  villagerW: { skin: '#F0D6BC', hair: '#211C1C', hairDark: '#45393A', hairStyle: 'bun', eye: '#4A3030', outfit: 'peasant', lashes: true },
  isagi: { skin: '#F2DCC4', hair: '#1A1C2A', hairDark: '#34405E', hairStyle: 'isagi', eye: '#2A62D8', outfit: 'ichinan', bigEyes: true, num: '' },
  isagiBL: { skin: '#F2DCC4', hair: '#1A1C2A', hairDark: '#34405E', hairStyle: 'isagi', eye: '#2A62D8', outfit: 'blSuit', bigEyes: true, num: '299' },
  isagiZ: { skin: '#F2DCC4', hair: '#1A1C2A', hairDark: '#34405E', hairStyle: 'isagi', eye: '#2A62D8', outfit: 'blKit', bigEyes: true, num: '11' },
  isagiBM: { skin: '#F2DCC4', hair: '#1A1C2A', hairDark: '#34405E', hairStyle: 'isagi', eye: '#2A62D8', outfit: 'bastard', bigEyes: true, num: '11' },
  isagiPj: { skin: '#F2DCC4', hair: '#1A1C2A', hairDark: '#34405E', hairStyle: 'isagi', eye: '#2A62D8', outfit: 'hoodie', bigEyes: true },
  ego: { skin: '#EADCD0', hair: '#141218', hairDark: '#2E2C3A', hairStyle: 'ego', eye: '#1A1820', outfit: 'egoO', glasses: true, eyebags: true },
  kiraR: { skin: '#F4E0CC', hair: '#EED27A', hairDark: '#C8A040', hairStyle: 'light', eye: '#4A5A8A', outfit: 'matsukaze', num: '10' },
  kiraBL: { skin: '#F4E0CC', hair: '#EED27A', hairDark: '#C8A040', hairStyle: 'light', eye: '#4A5A8A', outfit: 'blSuit', num: '' },
  mate: { skin: '#EBCDA8', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'short', eye: '#2A2020', outfit: 'ichinan', num: '9' },
  mateK: { skin: '#E6C6A2', hair: '#3A2E24', hairDark: '#5A4A3A', hairStyle: 'messy', eye: '#2A2020', outfit: 'matsukaze', num: '' },
  keeper: { skin: '#E6C6A2', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'short', eye: '#2A2020', outfit: 'keeperO', num: '1' },
  bachira: { skin: '#F2DCC4', hair: '#141218', hairDark: '#F2C030', hairStyle: 'bachira', eye: '#C8A030', outfit: 'blKit', num: '8', bigEyes: true },
  nagi: { skin: '#F4E6DA', hair: '#ECECF2', hairDark: '#B0B0C0', hairStyle: 'nagi', eye: '#5A5A6A', outfit: 'blKit', num: '7' },
  barou: { skin: '#E2C4A0', hair: '#141216', hairDark: '#34323A', hairStyle: 'barou', eye: '#C83030', outfit: 'blKit', num: '10' },
  rinI: { skin: '#F2E0D0', hair: '#141A22', hairDark: '#2A4A54', hairStyle: 'light', eye: '#2EB8A8', outfit: 'blKit', num: '10', bigEyes: true },
  sae: { skin: '#F2E0D0', hair: '#5E1C2A', hairDark: '#3E0E18', hairStyle: 'light', eye: '#2EB8A8', outfit: 'u20', num: '10' },
  u20: { skin: '#E6C6A2', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'short', eye: '#2A2020', outfit: 'u20', num: '' },
  blPlayer: { skin: '#E8CCAA', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'short', eye: '#2A2020', outfit: 'blSuit', num: '' },
  blPlayer2: { skin: '#E2C4A0', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'messy', eye: '#2A2020', outfit: 'blSuit', num: '' },
  kaiser: { skin: '#F4E6DA', hair: '#F2DC7A', hairDark: '#3A8AE0', hairStyle: 'kaiser', eye: '#3A8AE0', outfit: 'bastard', num: '10', rose: true, lashes: true },
  // ----- L'Attaque des Titans (Livaï)
  levi: { skin: '#F2E2D4', hair: '#141218', hairDark: '#3A3846', hairStyle: 'levi', eye: '#7A808E', outfit: 'scout', narrow: true, cravat: true, odm: true, blades: true, scoutCape: true },
  leviNoBlade: { skin: '#F2E2D4', hair: '#141218', hairDark: '#3A3846', hairStyle: 'levi', eye: '#7A808E', outfit: 'scout', narrow: true, cravat: true, odm: true, scoutCape: true },
  leviHurt: { skin: '#EAD8CA', hair: '#141218', hairDark: '#3A3846', hairStyle: 'levi', eye: '#7A808E', outfit: 'scout', narrow: true, cravat: true, odm: true, blades: true, scoutCape: true, leviScar: true },
  leviUG: { skin: '#F2E2D4', hair: '#141218', hairDark: '#3A3846', hairStyle: 'levi', eye: '#7A808E', outfit: 'ugO', narrow: true, cravat: true, odm: true, blades: true },
  leviKid: { skin: '#E8D6C8', hair: '#141218', hairDark: '#3A3846', hairStyle: 'L', eye: '#7A808E', outfit: 'rags', bigEyes: true, thinKid: true, barefoot: true },
  leviKnife: { skin: '#E8D6C8', hair: '#141218', hairDark: '#3A3846', hairStyle: 'L', eye: '#7A808E', outfit: 'rags', bigEyes: true, knife: true, barefoot: true },
  leviHurtNB: { skin: '#EAD8CA', hair: '#141218', hairDark: '#3A3846', hairStyle: 'levi', eye: '#7A808E', outfit: 'scout', narrow: true, cravat: true, odm: true, scoutCape: true, leviScar: true },
  kuchel: { skin: '#F4E4DA', hair: '#16141A', hairDark: '#3A3846', hairStyle: 'ume', eye: '#6A6E7A', outfit: 'kuchelO', lashes: true },
  kenny: { skin: '#E8D2BE', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'messy', eye: '#5A5E6A', outfit: 'kennyO', stubble: true, cowboy: true, narrow: true },
  farlan: { skin: '#F0DCC8', hair: '#B89A6A', hairDark: '#8A6E44', hairStyle: 'light', eye: '#5A6A7A', outfit: 'ugO', odm: true },
  isabel: { skin: '#F4E0CC', hair: '#C8402A', hairDark: '#8A2418', hairStyle: 'casca', eye: '#3A8A4A', outfit: 'ugO', odm: true, bigEyes: true, twinTails: true },
  erwin: { skin: '#F0DCC8', hair: '#F0D27A', hairDark: '#C8A440', hairStyle: 'erwin', eye: '#3A7AD0', outfit: 'scout', thickBrows: true, cravatB: true, odm: true, scoutCape: true },
  erwinNoArm: { skin: '#F0DCC8', hair: '#F0D27A', hairDark: '#C8A440', hairStyle: 'erwin', eye: '#3A7AD0', outfit: 'scout', thickBrows: true, cravatB: true, odm: true, scoutCape: true, noArm: true },
  petra: { skin: '#F4E2D2', hair: '#C8783A', hairDark: '#8A4E20', hairStyle: 'casca', eye: '#8A5A2A', outfit: 'scout', odm: true, scoutCape: true, lashes: true, bigEyes: true },
  oluo: { skin: '#E8CCAA', hair: '#A88A5A', hairDark: '#7A6038', hairStyle: 'short', eye: '#4A3A2A', outfit: 'scout', odm: true, scoutCape: true },
  eld: { skin: '#F0D6BC', hair: '#E2C878', hairDark: '#B89A48', hairStyle: 'bun', eye: '#4A5A6A', outfit: 'scout', odm: true, scoutCape: true },
  gunther: { skin: '#E2C4A0', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'short', eye: '#2A2020', outfit: 'scout', odm: true, scoutCape: true },
  armin: { skin: '#F4E2D2', hair: '#F2D886', hairDark: '#C8AA50', hairStyle: 'light', eye: '#3A8AE0', outfit: 'scout', odm: true, scoutCape: true, bigEyes: true },
  arminBurnt: { skin: '#C8A890', hair: '#8A7448', hairDark: '#5A4A2A', hairStyle: 'light', eye: '#3A8AE0', outfit: 'scoutBurnt', bigEyes: true },
  zeke: { skin: '#F0DCC8', hair: '#E8CC7A', hairDark: '#B89A48', hairStyle: 'light', eye: '#3A6AB0', outfit: 'zekeO', glasses: true, beard: true },
  scoutM: { skin: '#E8CCAA', hair: '#4A3A2A', hairDark: '#2A2018', hairStyle: 'short', eye: '#2A2020', outfit: 'scout', odm: true, scoutCape: true },
  scoutM2: { skin: '#F0D6BC', hair: '#1E1C22', hairDark: '#3E3C46', hairStyle: 'messy', eye: '#2A2020', outfit: 'scout', odm: true, scoutCape: true },
  scoutF: { skin: '#F4E0CC', hair: '#6A4A30', hairDark: '#4A3220', hairStyle: 'bun', eye: '#4A3030', outfit: 'scout', odm: true, scoutCape: true, lashes: true },
  undergroundM: { skin: '#D8C0A8', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'messy', eye: '#2A2020', outfit: 'thug', stubble: true },
  undergroundW: { skin: '#E0CCB8', hair: '#3A3028', hairDark: '#5A4A3A', hairStyle: 'bun', eye: '#3A3030', outfit: 'peasant', lashes: true },
  // ----- Demon Slayer (Giyu)
  giyu: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E4FA8', outfit: 'giyuO', swordColor: '#4A8AD8' },
  giyuMark: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E6AD8', outfit: 'giyuO', giyuMark: true, swordColor: '#4A8AD8' },
  giyuBroken: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E6AD8', outfit: 'giyuO', giyuMark: true, cuts: true, brokenSword: true, swordColor: '#4A8AD8' },
  giyuArm: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E6AD8', outfit: 'giyuO', giyuMark: true, cuts: true, noArm: true, swordColor: '#E8404A' },
  giyuArmB: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E4FA8', outfit: 'giyuO', cuts: true, noArm: true, swordColor: '#4A8AD8' },
  giyuEnd: { skin: '#F6E4D4', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyuShort', eye: '#2E5AC0', outfit: 'giyuK', noArm: true },
  giyuKid: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E5AC0', outfit: 'giyuKidO', bigEyes: true, swordColor: '#C8D4E4' },
  giyuKidHurt: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E5AC0', outfit: 'giyuKidO', bigEyes: true, bandL: true },
  giyuKidSlap: { skin: '#F4E2D2', hair: '#16161E', hairDark: '#343A56', hairStyle: 'giyu', eye: '#2E5AC0', outfit: 'giyuKidO', bigEyes: true, slap: true },
  tsutako: { skin: '#F6E4D6', hair: '#17161D', hairDark: '#343A56', hairStyle: 'bun', eye: '#3A5AA8', outfit: 'tsutakoO', lashes: true, blush: true, braid: true },
  sabito: { skin: '#F4DCC6', hair: '#F2A07A', hairDark: '#C86A4A', hairStyle: 'sabito', eye: '#8A78A8', outfit: 'sabitoO', mouthScar: true, foxMask: true, swordColor: '#C8D4E4' },
  sabitoNM: { skin: '#F4DCC6', hair: '#F2A07A', hairDark: '#C86A4A', hairStyle: 'sabito', eye: '#8A78A8', outfit: 'sabitoO', mouthScar: true, swordColor: '#C8D4E4' },
  urokodaki: { skin: '#C8302A', hair: '#E8E8EC', hairDark: '#A8A8B4', hairStyle: 'short', eye: '#1A1418', outfit: 'uroO', tengu: true },
  tanjiroSnow: { skin: '#EBCDA6', hair: '#4A1E22', hairDark: '#8C3A36', hairStyle: 'tanjiro', eye: '#9E2B2B', outfit: 'tanjiroSnowO', scar: true, earrings: true, bigEyes: true },
  tanjiroDemon: { skin: '#E8C8AE', hair: '#4A1E22', hairDark: '#B8483E', hairStyle: 'tanjiro', eye: '#F0202C', sclera: '#FFE8E0', slit: true, outfit: 'tanjiro', demonMarks: true, earrings: true, bigEyes: true },
  nezuko: { skin: '#F8E4DA', hair: '#17141A', hairDark: '#E8783A', hairStyle: 'nezuko', eye: '#F27AA8', slit: true, outfit: 'nezukoO', lashes: true, bigEyes: true, bamboo: true, ribbon: true },
  nezukoWild: { skin: '#F8E4DA', hair: '#17141A', hairDark: '#E8783A', hairStyle: 'nezuko', eye: '#F27AA8', slit: true, outfit: 'nezukoO', lashes: true, bigEyes: true, ribbon: true, fangs: true },
  nezukoHuman: { skin: '#F8E4DA', hair: '#17141A', hairDark: '#17141A', hairStyle: 'nezuko', eye: '#C86A8A', outfit: 'nezukoO', lashes: true, bigEyes: true, blush: true, ribbon: true },
  muzanFinal: { skin: '#F2E8E6', hair: '#F2F2F6', hairDark: '#B0A8B8', hairStyle: 'muzanF', eye: '#F0202C', slit: true, outfit: 'muzanF', kagune: true, bodyMouths: true },
  // ----- Demon Slayer (Shinobu)
  shinobu: { skin: '#F8E8DE', hair: '#1A1626', hairDark: '#6A3E9E', hairStyle: 'shinobu', eye: '#8A5AD0', noPupil: true, lashes: true, bigEyes: true, outfit: 'shinobuO', bflyClip: 'back', blush: true, swordColor: '#C8A8F0', stinger: true },
  shinobuHurt: { skin: '#F8E8DE', hair: '#1A1626', hairDark: '#6A3E9E', hairStyle: 'shinobu', eye: '#8A5AD0', noPupil: true, lashes: true, bigEyes: true, outfit: 'shinobuO', bflyClip: 'back', cuts: true, swordColor: '#C8A8F0', stinger: true },
  shinobuTeen: { skin: '#F8E8DE', hair: '#1A1626', hairDark: '#6A3E9E', hairStyle: 'shinobu', eye: '#8A5AD0', noPupil: true, lashes: true, bigEyes: true, outfit: 'shinobuT', bflyClip: 'back', swordColor: '#C8D4E4' },
  shinobuKid: { skin: '#F8E8DE', hair: '#1A1626', hairDark: '#6A3E9E', hairStyle: 'shinobu', eye: '#8A5AD0', noPupil: true, lashes: true, bigEyes: true, outfit: 'shinobuK', bflyClip: 'back', blush: true },
  kanae: { skin: '#F8E8DE', hair: '#15131C', hairDark: '#3A3458', hairStyle: 'kanae', eye: '#B07AD8', noPupil: true, lashes: true, bigEyes: true, outfit: 'kanaeO', bflyClip: 'both', blush: true, swordColor: '#F2A8C8' },
  kanaeKid: { skin: '#F8E8DE', hair: '#15131C', hairDark: '#3A3458', hairStyle: 'kanae', eye: '#B07AD8', noPupil: true, lashes: true, bigEyes: true, outfit: 'kanaeK', bflyClip: 'both', blush: true },
  kanao: { skin: '#F8E4DA', hair: '#17151E', hairDark: '#3E3656', hairStyle: 'kanao', eye: '#D87AB8', lashes: true, bigEyes: true, outfit: 'kanaoO', bflyClip: 'side', swordColor: '#F2A8C8' },
  kanaoRed: { skin: '#F8E4DA', hair: '#17151E', hairDark: '#3E3656', hairStyle: 'kanao', eye: '#F0202C', lashes: true, bigEyes: true, outfit: 'kanaoO', bflyClip: 'side', cuts: true, sclera: '#FFD8D4', swordColor: '#F2A8C8' },
  kanaoKid: { skin: '#F8E4DA', hair: '#17151E', hairDark: '#3E3656', hairStyle: 'casca', eye: '#D87AB8', lashes: true, bigEyes: true, outfit: 'rags', barefoot: true, noPupil: true },
  gyomei: { skin: '#E2C09A', hair: '#16141A', hairDark: '#34323E', hairStyle: 'short', eye: '#E8E8EE', noPupil: true, outfit: 'gyomeiO', beads: true, thickBrows: true, foreScar: true },
  papa: { skin: '#F0D8C0', hair: '#1A1822', hairDark: '#3A3848', hairStyle: 'short', eye: '#5A4A7A', outfit: 'papaO' },
  maman: { skin: '#F8E6DA', hair: '#17151E', hairDark: '#3E3656', hairStyle: 'bun', eye: '#8A5AB0', outfit: 'mamanO', lashes: true, blush: true },
  domaF: { skin: '#F4E8E0', hair: '#F0E4C4', hairDark: '#C8B080', hairStyle: 'doma', eye: '#8A6AC8', outfit: 'domaF', rainbow: true, domaStreak: true, fans: true, thickBrows: true, lashes: true },
  domaNF: { skin: '#F4E8E0', hair: '#F0E4C4', hairDark: '#C8B080', hairStyle: 'doma', eye: '#8A6AC8', outfit: 'domaF', rainbow: true, domaStreak: true, thickBrows: true, lashes: true },
  domaVein: { skin: '#E8D4E4', hair: '#F0E4C4', hairDark: '#C8B080', hairStyle: 'doma', eye: '#8A6AC8', outfit: 'domaF', rainbow: true, domaStreak: true, thickBrows: true, lashes: true, veins: true },
  domaMelt: { skin: '#D8B8D8', hair: '#E4D4B8', hairDark: '#A88AA0', hairStyle: 'doma', eye: '#8A6AC8', outfit: 'domaF', rainbow: true, domaStreak: true, thickBrows: true, lashes: true, veins: true, melt: true },
  // ----- Demon Slayer (Mitsuri)
  mitsuri: { skin: '#FBE6DC', hairStyle: 'mitsuri', eye: '#7ACB5A', lashes: true, bigEyes: true, moles: true, blush: true, hair: '#F9A9C6', hairDark: '#A6DC62', tips: true, outfit: 'mitsuO', swordColor: '#F7A8CC', ribbonSword: true },
  mitsuriT: { skin: '#FBE6DC', hairStyle: 'mitsuri', eye: '#7ACB5A', lashes: true, bigEyes: true, moles: true, blush: true, hair: '#F9A9C6', hairDark: '#A6DC62', tips: true, outfit: 'mitsuT', swordColor: '#F0A050' },
  mitsuriK: { skin: '#FBE6DC', hairStyle: 'mitsuri', eye: '#7ACB5A', lashes: true, bigEyes: true, moles: true, blush: true, hair: '#F9A9C6', hairDark: '#A6DC62', tips: true, outfit: 'mitsuK' },
  mitsuriB: { skin: '#FBE6DC', hairStyle: 'mitsuri', eye: '#7ACB5A', lashes: true, bigEyes: true, moles: true, blush: true, hair: '#1B1820', hairDark: '#45404E', outfit: 'mitsuK' },
  mitsuriDull: { skin: '#F0DCD2', hairStyle: 'mitsuri', eye: '#7ACB5A', lashes: true, bigEyes: true, moles: true, hair: '#1B1820', hairDark: '#45404E', outfit: 'mitsuD' },
  mitsuriKid: { skin: '#FBE6DC', hairStyle: 'mitsuri', eye: '#7ACB5A', lashes: true, bigEyes: true, moles: true, blush: true, hair: '#1B1820', hairDark: '#45404E', kidHair: true, outfit: 'mitsuK' },
  suitor: { skin: '#EBD0B4', hair: '#1D1B22', hairDark: '#3C3A46', hairStyle: 'light', eye: '#3A3440', outfit: 'suitorO', narrow: true },
  suitor2: { skin: '#F0D8C0', hair: '#4A3426', hairDark: '#6E5240', hairStyle: 'messy', eye: '#5A4030', outfit: 'suitor2O' },
  sumo: { skin: '#F0CFAE', hair: '#17151B', hairDark: '#3A3842', hairStyle: 'topknot', eye: '#2A2020', outfit: 'rags', thickBrows: true },
  bear: { skin: '#8A5A38', hair: '#8A5A38', hairDark: '#5E3A22', hairStyle: 'none', eye: '#1A1418', outfit: 'groomO', animal: 'bear' },
  sanglier: { skin: '#7A6A5C', hair: '#7A6A5C', hairDark: '#4A3E36', hairStyle: 'none', eye: '#1A1418', outfit: 'groomO', animal: 'boar' },
  vache: { skin: '#F4F0EA', hair: '#F4F0EA', hairDark: '#2A262C', hairStyle: 'none', eye: '#1A1418', outfit: 'groomO', animal: 'cow' },
  mamanM: { skin: '#F8E6DA', hair: '#17151E', hairDark: '#3E3656', hairStyle: 'bun', eye: '#5A8A4A', outfit: 'mamanMO', lashes: true, blush: true },
  kagaya: { skin: '#F6E8E0', hair: '#17151E', hairDark: '#3A3650', hairStyle: 'casca', eye: '#A89AC8', noPupil: true, lashes: true, outfit: 'kagayaO', kagScar: true },
  sanemi: { skin: '#F0DCC8', hair: '#F0F0F4', hairDark: '#B0B0BC', hairStyle: 'obito', eye: '#6A5A8A', outfit: 'slayer', cuts: true },
  obanai: { skin: '#F4E6DC', hair: '#17151E', hairDark: '#3A3848', hairStyle: 'casca', eye: '#E8C22E', eyeR: '#3EB8C0', lashes: true, outfit: 'obaO', wraps: true, snake: true, swordColor: '#B8A0D8' },
  obanaiNS: { skin: '#F4E6DC', hair: '#17151E', hairDark: '#3A3848', hairStyle: 'casca', eye: '#E8C22E', eyeR: '#3EB8C0', lashes: true, outfit: 'obaO', wraps: true, swordColor: '#B8A0D8' },
  obanaiT: { skin: '#F4E6DC', hair: '#17151E', hairDark: '#3A3848', hairStyle: 'casca', eye: '#E8C22E', eyeR: '#3EB8C0', lashes: true, outfit: 'obaT', wraps: true, snake: true, swordColor: '#C8D4E4' },
  obanaiKid: { skin: '#F8EAE0', hair: '#17151E', hairDark: '#3A3848', hairStyle: 'casca', eye: '#E8C22E', eyeR: '#3EB8C0', lashes: true, bigEyes: true, outfit: 'obaK' },
  obanaiKidB: { skin: '#F4E4DA', hair: '#17151E', hairDark: '#3A3848', hairStyle: 'casca', eye: '#E8C22E', eyeR: '#3EB8C0', lashes: true, bigEyes: true, outfit: 'obaK', wraps: true },
  obanaiKidS: { skin: '#F4E4DA', hair: '#17151E', hairDark: '#3A3848', hairStyle: 'casca', eye: '#E8C22E', eyeR: '#3EB8C0', lashes: true, bigEyes: true, outfit: 'obaK', wraps: true, snake: true },
  iguA: { skin: '#F4E4DA', hair: '#17151E', hairDark: '#3E3656', lashes: true, hairStyle: 'bun', eye: '#6A4A8A', outfit: 'iguAO', blush: true, lips: true },
  iguB: { skin: '#F4E4DA', hair: '#17151E', hairDark: '#3E3656', lashes: true, hairStyle: 'kanae', eye: '#8A5A3A', outfit: 'iguBO', blush: true, lips: true },
  iguC: { skin: '#F4E4DA', hair: '#17151E', hairDark: '#3E3656', lashes: true, hairStyle: 'casca', eye: '#4A5A8A', outfit: 'iguCO', blush: true, lips: true },
  cousine: { skin: '#F4E4DA', hair: '#17151E', hairDark: '#3E3656', lashes: true, hairStyle: 'kanae', eye: '#5A6AA8', outfit: 'cousO', bigEyes: true },
  naga: { skin: '#E4E8DC', hair: '#15131C', hairDark: '#3A4A3E', hairStyle: 'kanae', eye: '#E8D020', slit: true, sclera: '#3A1018', lashes: true, outfit: 'nagaO', slitMouth: true },
  shinjuro: { skin: '#EBCDA6', hair: '#F7C531', hairDark: '#D9361E', hairStyle: 'rengoku', eye: '#F2B230', eyeRing: '#D9361E', outfit: 'rengoku', stubble: true, thickBrows: true, swordColor: '#F2783A' },
  // ----- Naé et la cloche (histoire inventée)
  nae: { skin: '#EFCBA4', hair: '#1D5A66', hairDark: '#58C0BE', hairStyle: 'rize', eye: '#F0982A', bigEyes: true, lashes: true, outfit: 'naeO', barefoot: true, scarf: '#D8383A', freckles: true },
  naeKid: { skin: '#EFCBA4', hair: '#1D5A66', hairDark: '#58C0BE', hairStyle: 'casca', eye: '#F0982A', bigEyes: true, lashes: true, outfit: 'naeKO', barefoot: true, freckles: true },
  ilo: { skin: '#EFCBA4', hair: '#1D5A66', hairDark: '#58C0BE', hairStyle: 'messy', eye: '#F0982A', bigEyes: true, outfit: 'iloO', barefoot: true, scarf: '#D8383A', freckles: true },
  mereN: { skin: '#EBC49C', hair: '#1D5A66', hairDark: '#58C0BE', hairStyle: 'ume', eye: '#F0982A', lashes: true, outfit: 'mereO', barefoot: true, scarf: '#D8383A' },
  mereOld: { skin: '#E2BC98', hair: '#A8C4C8', hairDark: '#58C0BE', hairStyle: 'ume', eye: '#F0982A', lashes: true, outfit: 'mereO', barefoot: true, scarf: '#A83034', scar: true },
  mereEff: { skin: '#DDBFA2', hair: '#A8C4C8', hairDark: '#58C0BE', hairStyle: 'ume', eye: '#F0982A', lashes: true, outfit: 'mereO', barefoot: true, scarf: '#A83034', scar: true, faded: true },
  orsan: { skin: '#D8B08A', hair: '#E4E0D6', hairDark: '#B4AEA2', hairStyle: 'light', eye: '#5A7A8A', old: true, beard: true, outfit: 'orsanO', barefoot: true },
  pecheur: { skin: '#C8AE94', hair: '#C8C4BC', hairDark: '#9A968E', hairStyle: 'short', eye: '#3A3A44', old: true, outfit: 'vilCO', barefoot: true, faded: 2 },
  mereVide: { skin: '#D6C4B4', hair: '#C4D2D4', hairDark: '#8AB0B0', hairStyle: 'ume', eye: '#F0982A', outfit: 'mereO', barefoot: true, scarf: '#A83034', faded: 2 },
  orsanJ: { skin: '#E2B890', hair: '#3E3450', hairDark: '#6A5C84', hairStyle: 'light', eye: '#5A7A8A', outfit: 'orsanO', barefoot: true },
  tiam: { skin: '#E2B890', hair: '#3E3450', hairDark: '#6A5C84', hairStyle: 'messy', eye: '#5A7A8A', bigEyes: true, outfit: 'tiamO', barefoot: true, scarf: '#E0B040' },
  vilAo: { skin: '#E6C6A2', hair: '#4A3A30', hairDark: '#6A5444', hairStyle: 'short', eye: '#4A3A2A', outfit: 'vilAO', barefoot: true },
  vilCo: { skin: '#D2A67E', hair: '#C8C4BC', hairDark: '#9A968E', hairStyle: 'short', eye: '#3A3A44', old: true, outfit: 'vilCO', barefoot: true },
  maro: { skin: '#C89468', hair: '#8A3E22', hairDark: '#B8623A', hairStyle: 'short', eye: '#3A6A4A', beard: true, outfit: 'maroO', barefoot: true },
  lise: { skin: '#F2D8BE', hair: '#D8963E', hairDark: '#A86A22', hairStyle: 'bun', eye: '#4A7AA0', lashes: true, outfit: 'liseO', barefoot: true },
  bastien: { skin: '#E8C49C', hair: '#6A4A2A', hairDark: '#8E6A42', hairStyle: 'light', eye: '#4A3A2A', outfit: 'bastO', barefoot: true },
  anouk: { skin: '#A8744E', hair: '#2A1C1A', hairDark: '#5A3A32', hairStyle: 'casca', eye: '#6A3A1A', lashes: true, bigEyes: true, outfit: 'anoukO', barefoot: true },
  vilA: { skin: '#E6C6A2', hair: '#4A3A30', hairDark: '#6A5444', hairStyle: 'short', eye: '#4A3A2A', outfit: 'vilAO', barefoot: true, cloth: '#B8A888', hood: '#6A6258' },
  vilB: { skin: '#EED2B4', hair: '#7A5638', hairDark: '#5A3C24', hairStyle: 'bun', eye: '#4A5A4A', lashes: true, outfit: 'vilBO', barefoot: true, cloth: '#C8B49A' },
  vilC: { skin: '#D2A67E', hair: '#C8C4BC', hairDark: '#9A968E', hairStyle: 'short', eye: '#3A3A44', old: true, outfit: 'vilCO', barefoot: true, cloth: '#8E9A90', hood: '#4E5A56' },
  vilD: { skin: '#C08E66', hair: '#241C1A', hairDark: '#443632', hairStyle: 'casca', eye: '#3A2A20', lashes: true, outfit: 'vilDO', barefoot: true, cloth: '#B09A7A' },
  vilBo: { skin: '#EED2B4', hair: '#7A5638', hairDark: '#5A3C24', hairStyle: 'bun', eye: '#4A5A4A', lashes: true, outfit: 'vilBO', barefoot: true },
  vilDo: { skin: '#C08E66', hair: '#241C1A', hairDark: '#443632', hairStyle: 'casca', eye: '#3A2A20', lashes: true, outfit: 'vilDO', barefoot: true },
  parentM: { skin: '#F0D6BC', hair: '#2A2430', hairDark: '#45394A', hairStyle: 'bun', eye: '#2A62D8', outfit: 'mom', lashes: true },
};

// ---------------------------------------------------------------- cheveux
// styles Blue Lock : alias vers des coiffures existantes + détails
const HALIAS = { levi: 'none', erwin: 'none', isagi: 'light', ego: 'casca', bachira: 'casca', nagi: 'messy', barou: 'short', kaiser: 'light', giyu: 'none', giyuShort: 'none', sabito: 'none', nezuko: 'none', muzanF: 'none', mitsuri: 'none', shinobu: 'none', kanae: 'none', kanao: 'none', doma: 'none', kaigaku: 'none', jigoro: 'none' };
function longHair(ctx, c, st) {
  if (st === 'nezuko' || st === 'muzanF') {
    const sh = [[130, 160], [382, 160], [434, 330], [446, 520], [420, 660], [400, 610], [376, 690], [352, 620], [160, 620], [136, 690], [112, 610], [92, 660], [66, 520], [78, 330]];
    sp(ctx, sh); const g = ctx.createLinearGradient(0, 430, 0, 690); g.addColorStop(0, c.hair); g.addColorStop(0.35, c.hair); g.addColorStop(1, c.hairDark); fillStroke(ctx, g);
  }
}
// papillon (épingles, décor)
export function butterfly(ctx, x, y, k = 1, rot = 0, c1 = '#B48AF0', c2 = '#5AD0C8', lw = 5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round';
  for (const s2 of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.bezierCurveTo(s2 * 16, -58, s2 * 74, -62, s2 * 66, -20); ctx.bezierCurveTo(s2 * 62, 2, s2 * 30, 6, 0, 4); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(s2 * 30, 4, s2 * 56, 18, s2 * 40, 42); ctx.bezierCurveTo(s2 * 26, 58, s2 * 8, 34, 0, 12); ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); ctx.stroke();
    ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.moveTo(s2 * 6, -4); ctx.lineTo(s2 * 50, -36); ctx.moveTo(s2 * 6, -2); ctx.lineTo(s2 * 54, -16); ctx.moveTo(s2 * 4, 8); ctx.lineTo(s2 * 32, 34); ctx.stroke();
  }
  rr(ctx, -5, -16, 10, 40, 5); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
}
// tresses de Mitsuri : rose → vert
function mix(a, b, k) { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
function tress(ctx, c, x0, y0, x1, y1, n = 9, w = 30) {
  for (let k = n - 1; k >= 0; k--) { const t = k / (n - 1), x = x0 + (x1 - x0) * t + Math.sin(t * 3) * 10 * Math.sign(x1 - x0 || 1), y = y0 + (y1 - y0) * t, f = c.tips ? mix(c.hair, c.hairDark, Math.max(0, (t - 0.45) / 0.4 > 1 ? 1 : (t - 0.45) / 0.4)) : c.hair;
    for (const q of [1, -1]) { ctx.beginPath(); ctx.ellipse(x + q * w * 0.32, y + (q > 0 ? 9 : 0), w * (1 - t * 0.35) * 0.8, 23, q * 0.7, 0, 7); fillStroke(ctx, f, 5); } }
  sp(ctx, [[x1 - 12, y1 + 14], [x1 + 12, y1 + 14], [x1 + 20, y1 + 62], [x1 + 4, y1 + 50], [x1 - 14, y1 + 66]]); fillStroke(ctx, c.tips ? c.hairDark : c.hair, 5);
}
function hairBack(ctx, c, st) {
  if (st === 'mitsuri') {
    if (c.kidHair) { for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s2 * 168, 330, 34, 52, s2 * -0.25, 0, 7); fillStroke(ctx, c.hair); } }
    else for (const s2 of [-1, 1]) tress(ctx, c, 256 + s2 * 150, 372, 256 + s2 * 128, 660);
    headPath(ctx, 256, 240, 356, 340); fillStroke(ctx, c.hair);
    for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 140, 190], [256 + s2 * 184, 280], [256 + s2 * 172, 360], [256 + s2 * 142, 396], [256 + s2 * 122, 320]]); fillStroke(ctx, c.hair); }
  }
  if (st === 'shinobu') {
    // cheveux relevés derrière la tête, mèches qui encadrent le visage
    if (c.bflyClip) butterfly(ctx, 256, 84, 1.25, 0, '#C8A8F6', '#6AD4D0', 5);
    headPath(ctx, 256, 240, 350, 330); fillStroke(ctx, c.hair);
    for (const s2 of [-1, 1]) { const g = ctx.createLinearGradient(0, 250, 0, 420); g.addColorStop(0, c.hair); g.addColorStop(1, c.hairDark); sp(ctx, [[256 + s2 * 138, 200], [256 + s2 * 182, 290], [256 + s2 * 176, 372], [256 + s2 * 148, 418], [256 + s2 * 122, 330]]); fillStroke(ctx, g); }
  }
  if (st === 'kanae') {
    for (const s2 of [-1, 1]) { const g = ctx.createLinearGradient(0, 300, 0, 690); g.addColorStop(0, c.hair); g.addColorStop(1, c.hairDark); sp(ctx, [[256 + s2 * 136, 190], [256 + s2 * 188, 320], [256 + s2 * 192, 560], [256 + s2 * 170, 690], [256 + s2 * 146, 620], [256 + s2 * 128, 660], [256 + s2 * 116, 330]]); fillStroke(ctx, g); }
    headPath(ctx, 256, 242, 356, 344); fillStroke(ctx, c.hair);
  }
  if (st === 'kanao') {
    sp(ctx, [[372, 210], [440, 190], [482, 280], [470, 420], [446, 510], [430, 440], [408, 470], [400, 330]]); fillStroke(ctx, c.hair);
    headPath(ctx, 256, 240, 348, 330); fillStroke(ctx, c.hair);
    sp(ctx, [[118, 220], [84, 300], [92, 384], [120, 400], [138, 320]]); fillStroke(ctx, c.hair);
  }
  if (st === 'doma') {
    headPath(ctx, 256, 240, 360, 340); fillStroke(ctx, c.hair);
    for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 140, 180], [256 + s2 * 188, 260], [256 + s2 * 178, 340], [256 + s2 * 204, 420], [256 + s2 * 166, 430], [256 + s2 * 172, 500], [256 + s2 * 134, 440], [256 + s2 * 120, 320]]); fillStroke(ctx, c.hair); }
  }
  if (c.twinTails) { for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 140, 300], [256 + s2 * 200, 330], [256 + s2 * 214, 420], [256 + s2 * 186, 470], [256 + s2 * 160, 400]]); fillStroke(ctx, c.hair); } }
  if (st === 'levi') { headPath(ctx, 256, 236, 348, 326); fillStroke(ctx, c.hair); for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 146, 210], [256 + s2 * 166, 280], [256 + s2 * 150, 300], [256 + s2 * 130, 250]]); fillStroke(ctx, c.hair); } }
  if (st === 'erwin') { headPath(ctx, 256, 234, 344, 318); fillStroke(ctx, c.hair); }
  if (st === 'giyu' || st === 'giyuShort') {
    const sh = st === 'giyuShort';
    if (!sh) { // queue de cheval basse, en bataille
      sp(ctx, [[300, 392], [352, 404], [414, 398], [396, 424], [446, 446], [402, 452], [424, 496], [380, 480], [372, 526], [340, 476], [300, 440]]); fillStroke(ctx, c.hair);
    }
    const n = 11, pts = [], r = rng(sh ? 91 : 57);
    for (let i = 0; i <= n * 2; i++) { const a = Math.PI * (sh ? 0.96 : 0.9) + (i / (n * 2)) * Math.PI * (sh ? 1.08 : 1.2); const R = i % 2 ? 196 + r() * (sh ? 14 : 24) : 166; pts.push([256 + Math.cos(a) * R, 252 + Math.sin(a) * R * 1.02]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
    if (!sh) for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 136, 230], [256 + s2 * 190, 300], [256 + s2 * 176, 330], [256 + s2 * 196, 384], [256 + s2 * 158, 372], [256 + s2 * 150, 424], [256 + s2 * 122, 340]]); fillStroke(ctx, c.hair); }
  }
  if (st === 'sabito' || st === 'muzanF') {
    const pts = []; const r = rng(33); const n = 13;
    for (let i = 0; i <= n * 2; i++) { const a = Math.PI * 0.72 + (i / (n * 2)) * Math.PI * 1.56; const R = i % 2 ? 206 + r() * 22 : 170; pts.push([256 + Math.cos(a) * R, 258 + Math.sin(a) * R * 1.06]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
  }
  if (st === 'nezuko') {
    headPath(ctx, 256, 244, 350, 340); fillStroke(ctx, c.hair);
  }
  if (c.braid) { for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(392 - k * 4, 356 + k * 34, 24 - k * 1.5, 22, 0.3 * (k % 2 ? 1 : -1), 0, 7); fillStroke(ctx, c.hair, 5); } ctx.beginPath(); ctx.ellipse(368, 556, 12, 10, 0, 0, 7); fillStroke(ctx, '#C8405A', 4); }
  hairBack0(ctx, c, HALIAS[st] || st);
  if (st === 'bachira') { ctx.save(); ctx.fillStyle = c.hairDark; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 124, 330], [256 + s2 * 168, 340], [256 + s2 * 150, 382]]); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  if (st === 'ego') { for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 120, 260], [256 + s2 * 186, 300], [256 + s2 * 170, 440], [256 + s2 * 126, 420]]); fillStroke(ctx, c.hair); } }
}
function hairFront(ctx, c, st) {
  hairFront0(ctx, c, HALIAS[st] || st);
  ctx.save(); ctx.lineJoin = 'round';
  if (['giyu', 'giyuShort', 'sabito', 'nezuko', 'muzanF'].includes(st)) {
    ctx.save(); headPath(ctx, 256, 250, 336, 368); ctx.clip();
    ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 120);
    const Z = {
      giyu: [[92, 340], [104, 214], [124, 322], [146, 190], [164, 252], [184, 176], [206, 268], [228, 172], [250, 236], [270, 168], [296, 262], [316, 176], [340, 246], [362, 190], [390, 322], [408, 214], [420, 340]],
      giyuShort: [[92, 286], [106, 180], [132, 248], [150, 168], [176, 226], [198, 160], [222, 236], [246, 160], [272, 214], [296, 158], [322, 232], [346, 166], [378, 246], [406, 180], [420, 286]],
      sabito: [[92, 330], [102, 210], [126, 290], [150, 170], [176, 224], [204, 150], [232, 206], [258, 146], [288, 212], [314, 154], [342, 226], [366, 176], [388, 290], [410, 210], [420, 330]],
      nezuko: [[92, 380], [104, 220], [134, 330], [142, 210], [180, 160], [250, 126], [262, 126], [332, 160], [370, 210], [378, 330], [408, 220], [420, 380]],
    }[st === 'muzanF' ? 'sabito' : st];
    bangs(ctx, Z, c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
    if (st !== 'nezuko') [[206, 90, 184, 160], [262, 84, 260, 150], [316, 90, 336, 160], [160, 120, 142, 180], [360, 120, 376, 180]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    ctx.restore();
    if (c.ribbon) { for (const s2 of [-1, 1]) { sp(ctx, [[372, 112], [372 + s2 * 44, 84], [372 + s2 * 40, 140]]); fillStroke(ctx, '#F28AB0', 5); } ctx.beginPath(); ctx.arc(372, 112, 11, 0, 7); fillStroke(ctx, '#D8608A', 4); }
  }
  if (st === 'kaigaku') {
    ctx.save(); headPath(ctx, 256, 250, 336, 368); ctx.clip(); ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 116);
    bangs(ctx, [[92, 320], [102, 210], [128, 272], [148, 176], [176, 246], [196, 160], [214, 204], [240, 130], [262, 176], [284, 132], [308, 214], [330, 160], [352, 244], [372, 176], [392, 272], [410, 210], [420, 320]], c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 6; ctx.lineCap = 'round'; [[206, 86, 178, 170], [306, 86, 336, 170], [160, 124, 140, 190], [352, 124, 376, 190]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); ctx.restore();
  }
  if (st === 'jigoro') {
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 104);
    bangs(ctx, [[92, 270], [112, 200], [140, 158], [190, 132], [256, 122], [322, 132], [372, 158], [400, 200], [420, 270]], c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; for (const x of [-90, -45, 0, 45, 90]) { ctx.beginPath(); ctx.moveTo(256 + x * 0.6, 70); ctx.lineTo(256 + x, 126 + Math.abs(x) * 0.12); ctx.stroke(); } ctx.restore();
  }
  if (c.whiteBrows) { ctx.save(); ctx.lineJoin = 'round'; for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 26, 222], [256 + s2 * 66, 194], [256 + s2 * 124, 204], [256 + s2 * 132, 236], [256 + s2 * 70, 220]]); fillStroke(ctx, '#D8D8DE', 5); } ctx.restore(); }
  if (c.bigMustache) { ctx.save(); ctx.lineJoin = 'round'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256, 326); ctx.bezierCurveTo(256 + s2 * 60, 316, 256 + s2 * 120, 340, 256 + s2 * 134, 402); ctx.bezierCurveTo(256 + s2 * 92, 378, 256 + s2 * 50, 372, 256, 350); ctx.closePath(); fillStroke(ctx, '#D8D8DE', 6); } ctx.restore(); }
  if (st === 'mitsuri') {
    ctx.save(); headPath(ctx, 256, 250, 336, 368); ctx.clip(); ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 116);
    bangs(ctx, [[92, 372], [108, 230], [132, 330], [146, 214], [168, 226], [184, 182], [208, 214], [230, 178], [256, 210], [282, 178], [304, 214], [328, 182], [344, 226], [366, 214], [380, 330], [404, 230], [420, 372]], c.hair);
    ctx.strokeStyle = c.tips ? '#D8709C' : c.hairDark; ctx.lineWidth = 5; ctx.lineCap = 'round'; [[226, 90, 206, 172], [286, 90, 306, 172], [180, 110, 158, 184], [332, 110, 354, 184], [256, 84, 256, 160]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    ctx.restore();
  }
  if (['shinobu', 'kanae', 'kanao', 'doma'].includes(st)) {
    ctx.save(); headPath(ctx, 256, 250, 336, 368); ctx.clip(); ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 116);
    bangs(ctx, {
      shinobu: [[92, 340], [106, 230], [132, 322], [152, 210], [178, 236], [204, 150], [246, 122], [262, 120], [306, 152], [336, 238], [360, 210], [380, 322], [406, 230], [420, 340]],
      kanae: [[92, 380], [106, 230], [136, 318], [152, 216], [184, 172], [230, 140], [256, 128], [284, 140], [328, 172], [360, 216], [376, 318], [406, 230], [420, 380]],
      kanao: [[92, 330], [108, 220], [134, 292], [156, 200], [184, 238], [212, 178], [240, 228], [262, 172], [292, 232], [316, 180], [342, 236], [366, 200], [386, 270], [420, 300]],
      doma: [[92, 350], [100, 210], [126, 300], [140, 190], [168, 232], [190, 160], [222, 178], [256, 140], [290, 178], [322, 160], [344, 232], [372, 190], [386, 300], [412, 210], [420, 350]],
    }[st], c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 6; ctx.lineCap = 'round'; [[214, 88, 180, 168], [298, 88, 334, 168], [164, 120, 138, 200], [348, 120, 374, 200]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + d) / 2 - 6, (b + e) / 2 - 8, d, e); ctx.stroke(); });
    ctx.restore();
    if (c.bflyClip === 'both') { butterfly(ctx, 124, 150, 0.72, -0.5, '#F2A8D0', '#8AE0C8', 6); butterfly(ctx, 388, 150, 0.72, 0.5, '#F2A8D0', '#8AE0C8', 6); }
    if (c.bflyClip === 'side') butterfly(ctx, 396, 190, 0.8, 0.4, '#F2A0C8', '#A8E0D0', 6);
  }
  if (c.foxMask) {
    ctx.save(); ctx.translate(392, 150); ctx.rotate(0.45); ctx.scale(0.62, 0.62);
    for (const s2 of [-1, 1]) { sp(ctx, [[s2 * 30, -70], [s2 * 86, -140], [s2 * 92, -30]]); fillStroke(ctx, '#F6F2EA', 9); sp(ctx, [[s2 * 48, -74], [s2 * 78, -110], [s2 * 80, -56]]); ctx.fillStyle = '#D8483A'; ctx.fill(); }
    sp(ctx, [[-96, -40], [-60, -92], [60, -92], [96, -40], [70, 50], [0, 112], [-70, 50]]); fillStroke(ctx, '#F6F2EA', 9);
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s2 * 22, 0); ctx.quadraticCurveTo(s2 * 44, -24, s2 * 68, -14); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 66, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#C8584A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-14, 80); ctx.lineTo(-66, 28); ctx.stroke();
    ctx.restore();
  }
  if (st === 'levi') {
    // raie au milieu, deux rideaux de cheveux qui tombent sur le front, côtés rasés
    ctx.save(); headPath(ctx, 256, 250, 330, 362); ctx.clip();
    ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 120);
    bangs(ctx, [[96, 300], [104, 236], [132, 214], [150, 250], [170, 196], [204, 200], [222, 168], [250, 124], [256, 118], [262, 124], [290, 168], [308, 200], [342, 196], [362, 250], [380, 214], [408, 236], [416, 300]], c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [[240, 70, 206, 190], [214, 76, 160, 210], [272, 70, 306, 190], [298, 76, 352, 210]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + d) / 2 - (d - a) * 0.2, (b + e) / 2, d, e); ctx.stroke(); });
    ctx.restore();
    // tempes rasées
    ctx.fillStyle = 'rgba(40,40,60,0.28)'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s2 * 146, 300, 14, 40, 0, 0, 7); ctx.fill(); }
  }
  if (st === 'erwin') {
    ctx.save(); headPath(ctx, 256, 250, 330, 362); ctx.clip();
    ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, 110);
    bangs(ctx, [[96, 250], [110, 190], [150, 150], [200, 136], [236, 150], [262, 120], [300, 110], [350, 120], [396, 160], [414, 230]], c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; [[262, 60, 300, 112], [230, 60, 180, 140], [320, 60, 380, 130]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    ctx.restore();
  }
  if (st === 'isagi') {
    // deux mèches qui tombent sur le front + épi
    for (const [x0, x1, y1] of [[236, 214, 268], [276, 300, 262]]) { sp(ctx, [[x0 - 14, 150], [x0 + 14, 150], [x1 + 6, y1], [x1 - 4, y1 + 6]]); fillStroke(ctx, c.hair, 5); }
    ctx.beginPath(); ctx.moveTo(250, 94); ctx.quadraticCurveTo(262, 40, 300, 34); ctx.quadraticCurveTo(272, 60, 270, 96); ctx.closePath(); fillStroke(ctx, c.hair, 5);
  }
  if (st === 'kaiser') { ctx.fillStyle = c.hairDark; [[140, 246], [194, 226], [300, 214], [348, 232], [400, 250]].forEach(([x, y]) => { sp(ctx, [[x - 12, y - 46], [x + 12, y - 46], [x, y]]); ctx.fill(); }); }
  if (st === 'bachira') { ctx.fillStyle = c.hairDark; [[150, 236], [214, 214], [290, 200], [370, 226]].forEach(([x, y]) => { sp(ctx, [[x - 12, y - 40], [x + 12, y - 40], [x, y]]); ctx.fill(); }); }
  ctx.restore();
}
function hairBack0(ctx, c, st) {
  ctx.save();
  if (c.hairStyle === 'kaigaku') {
    const pts = [], r = rng(41), n = 19; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * 0.86 + (i / (n * 2)) * Math.PI * 1.28; const R = i % 2 ? 200 + r() * 34 : 166; pts.push([256 + Math.cos(a) * R, 252 + Math.sin(a) * R]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
  } else if (c.hairStyle === 'jigoro') {
    headPath(ctx, 256, 240, 344, 340); fillStroke(ctx, c.hair); for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) { sp(ctx, [[256 + s2 * 150, 190 + k * 44], [256 + s2 * (206 - k * 8), 214 + k * 50], [256 + s2 * 146, 250 + k * 44]]); fillStroke(ctx, c.hair, 6); }
  } else if (st === 'griffith') {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * 0.55 + (i / 40) * Math.PI * 1.9; const R = 200 + Math.sin(i * 1.3) * 12; pts.push([256 + Math.cos(a) * R * 0.92, 290 + Math.sin(a) * R * 1.2]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
    ctx.save(); ctx.strokeStyle = c.hairDark; ctx.lineWidth = 4; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(256 + s * (150 + k * 14), 260 + k * 30); ctx.quadraticCurveTo(256 + s * (200 + k * 6), 360 + k * 30, 256 + s * (170 + k * 10), 470); ctx.stroke(); } ctx.restore();
  } else if (st === 'guts') {
    const pts = []; const r = rng(23); const n = 20;
    for (let i = 0; i <= n * 2; i++) { const a = Math.PI * 0.9 + (i / (n * 2)) * Math.PI * 1.2; const R = i % 2 ? 196 + r() * 22 : 162; pts.push([256 + Math.cos(a) * R, 252 + Math.sin(a) * R]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
  } else if (st === 'casca') {
    headPath(ctx, 256, 250, 356, 350); fillStroke(ctx, c.hair);
    for (const s of [-1, 1]) { sp(ctx, [[256 + s * 140, 220], [256 + s * 178, 330], [256 + s * 150, 380], [256 + s * 124, 300]]); fillStroke(ctx, c.hair); }
  } else if (st === 'horns') {
    for (const s of [-1, 1]) { sp(ctx, [[256 + s * 90, 130], [256 + s * 210, 10], [256 + s * 150, 120]]); fillStroke(ctx, '#D8C8A8'); }
  } else if (st === 'light') {
    headPath(ctx, 256, 238, 362, 338); fillStroke(ctx, c.hair);
    for (const s of [-1, 1]) { sp(ctx, [[256 + s * 150, 200], [256 + s * 172, 300], [256 + s * 158, 372], [256 + s * 132, 330], [256 + s * 128, 240]]); fillStroke(ctx, c.hair); }
  } else if (st === 'L' || st === 'ryuk') {
    const isR = st === 'ryuk'; const n = isR ? 22 : 26; const r = rng(isR ? 91 : 57);
    const pts = [];
    for (let i = 0; i <= n * 2; i++) {
      const a = Math.PI * (isR ? 0.72 : 0.62) + (i / (n * 2)) * Math.PI * (isR ? 1.56 : 1.76);
      const R = i % 2 ? (isR ? 215 + r() * 40 : 200 + r() * 40) : (isR ? 160 : 168);
      pts.push([256 + Math.cos(a) * R, 250 + Math.sin(a) * R * (isR ? 1.0 : 1.08)]);
    }
    sp(ctx, pts); fillStroke(ctx, c.hair);
    if (!isR) for (const s of [-1, 1]) { sp(ctx, [[256 + s * 140, 230], [256 + s * 190, 330], [256 + s * 168, 352], [256 + s * 182, 420], [256 + s * 140, 380], [256 + s * 120, 300]]); fillStroke(ctx, c.hair); }
  } else if (st === 'near') {
    headPath(ctx, 256, 245, 352, 352); fillStroke(ctx, c.hair);
    for (let i = 0; i <= 16; i++) { const a = Math.PI * 0.82 + (i / 16) * Math.PI * 1.36; ctx.beginPath(); ctx.arc(256 + Math.cos(a) * 176, 250 + Math.sin(a) * 176, 38, 0, Math.PI * 2); fillStroke(ctx, c.hair); }
  } else if (st === 'rem') {
    rr(ctx, 84, 110, 344, 380, 110); fillStroke(ctx, c.hair);
  } else if (st === 'gyutaro') {
    const pts = []; const r = rng(31); const n = 22;
    for (let i = 0; i <= n * 2; i++) { const a = Math.PI * 0.7 + (i / (n * 2)) * Math.PI * 1.6; const R = i % 2 ? 214 + r() * 50 : 168; pts.push([256 + Math.cos(a) * R, 250 + Math.sin(a) * R * 1.05]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
    ctx.save(); sp(ctx, pts); ctx.clip(); ctx.fillStyle = c.hairDark; for (let i = 1; i <= n * 2; i += 2) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], 26, 0, 7); ctx.fill(); } ctx.restore();
  } else if (st === 'muichiro' || st === 'amane') {
    const long = st === 'muichiro'; const yEnd = long ? 690 : 420;
    const gr = ctx.createLinearGradient(0, 300, 0, yEnd); gr.addColorStop(0, c.hair); gr.addColorStop(long ? 0.45 : 1, c.hair); gr.addColorStop(1, c.hairDark);
    for (const s of [-1, 1]) { const pts = [[256 + s * 140, 190], [256 + s * 186, 330], [256 + s * 196, yEnd - 60]]; for (let k = 0; k <= 4; k++) pts.push([256 + s * (196 - k * 16), yEnd - (k % 2 ? 40 : 0)]); pts.push([256 + s * 120, 330]); sp(ctx, pts); fillStroke(ctx, gr); }
    headPath(ctx, 256, 240, 362, 352); fillStroke(ctx, c.hair);
  } else if (st === 'kokushibo') {
    for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 140, 190], [256 + s2 * 186, 330], [256 + s2 * 180, 470], [256 + s2 * 150, 500], [256 + s2 * 120, 330]]); fillStroke(ctx, c.hair); } sp(ctx, [[300, 80], [380, 40], [450, 120], [470, 300], [440, 520], [420, 420], [400, 250], [350, 120]]); fillStroke(ctx, c.hair);
    headPath(ctx, 256, 240, 362, 352); fillStroke(ctx, c.hair);
    rr(ctx, 226, 60, 60, 40, 10); fillStroke(ctx, '#8A2A4A');
  } else if (st === 'daki' || st === 'ume') {
    for (const s of [-1, 1]) { sp(ctx, [[256 + s * 140, 190], [256 + s * 190, 360], [256 + s * 200, 560], [256 + s * 210, 700], [256 + s * 140, 700], [256 + s * 130, 520], [256 + s * 122, 330]]); fillStroke(ctx, c.hair); }
    headPath(ctx, 256, 240, 362, 352); fillStroke(ctx, c.hair);
    if (st === 'daki') { ctx.beginPath(); ctx.ellipse(256, 70, 120, 56, 0, 0, 7); fillStroke(ctx, c.hair); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s * 120, 90, 60, 40, s * 0.4, 0, 7); fillStroke(ctx, c.hair); } }
  } else if (st === 'tengen') {
    headPath(ctx, 256, 236, 352, 330); fillStroke(ctx, c.hair);
  } else if (st === 'rize') {
    for (const s of [-1, 1]) { sp(ctx, [[256 + s * 140, 190], [256 + s * 186, 330], [256 + s * 176, 470], [256 + s * 200, 610], [256 + s * 150, 640], [256 + s * 128, 520], [256 + s * 120, 360], [256 + s * 110, 250]]); fillStroke(ctx, c.hair); }
    headPath(ctx, 256, 240, 360, 350); fillStroke(ctx, c.hair);
    ctx.save(); ctx.strokeStyle = c.hairDark; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256 + s * 160, 330); ctx.quadraticCurveTo(256 + s * 180, 470, 256 + s * 168, 600); ctx.stroke(); } ctx.restore();
  } else if (st === 'koyuki') {
    // chignon derrière
    ctx.beginPath(); ctx.ellipse(256, 92, 92, 62, 0, 0, Math.PI * 2); fillStroke(ctx, c.hair);
    headPath(ctx, 256, 255, 336, 356); fillStroke(ctx, c.hair);
  } else if (st === 'bun') {
    ctx.beginPath(); ctx.ellipse(256, 88, 70, 50, 0, 0, Math.PI * 2); fillStroke(ctx, c.hair);
    headPath(ctx, 256, 255, 330, 350); fillStroke(ctx, c.hair);
  } else if (st === 'muzan') {
    const pts = []; const r = rng(7);
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.95 + (i / 40) * Math.PI * 1.1;
      const R = 185 + (i % 2 ? 22 : 0) + r() * 8;
      pts.push([256 + Math.cos(a) * R * 1.0, 265 + Math.sin(a) * R * 0.98]);
    }
    pts.push([380, 360], [132, 360]);
    sp(ctx, pts); fillStroke(ctx, c.hair);
  } else if (st === 'rengoku') {
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * 0.82 + (i / 26) * Math.PI * 1.36;
      const R = (i % 2 ? 250 : 175);
      pts.push([256 + Math.cos(a) * R * 0.95, 250 + Math.sin(a) * R * 0.95]);
    }
    sp(ctx, pts);
    const g = ctx.createRadialGradient(256, 250, 120, 256, 250, 250);
    g.addColorStop(0, c.hair); g.addColorStop(0.72, c.hair); g.addColorStop(1, c.hairDark);
    fillStroke(ctx, g);
  } else if (['obito', 'naruto', 'minato'].includes(st)) {
    const P = { obito: [18, 62, 0.88, 1.24, 41], naruto: [14, 66, 0.86, 1.28, 43], minato: [15, 56, 0.9, 1.2, 47] }[st];
    const pts = []; const r = rng(P[4]);
    for (let i = 0; i <= P[0] * 2; i++) { const a = Math.PI * P[2] + (i / (P[0] * 2)) * Math.PI * P[3]; const R = i % 2 ? 166 + P[1] + r() * 16 : 160; pts.push([256 + Math.cos(a) * R, 252 + Math.sin(a) * R * 1.02]); }
    sp(ctx, pts); fillStroke(ctx, c.hair);
    if (st === 'minato') for (const s of [-1, 1]) { sp(ctx, [[256 + s * 140, 200], [256 + s * 186, 330], [256 + s * 160, 400], [256 + s * 130, 300]]); fillStroke(ctx, c.hair); }
  } else if (st === 'kakashi') {
    const pts = [[100, 300]]; const r = rng(77); const n = 9;
    for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2); const a = Math.PI * (1.02 + t * 0.98); const R = i % 2 ? 250 + r() * 50 : 165; pts.push([256 + Math.cos(a) * R + (i % 2 ? 40 * t + 20 : 0), 250 + Math.sin(a) * R]); }
    pts.push([412, 300]); sp(ctx, pts); fillStroke(ctx, c.hair);
    ctx.save(); sp(ctx, pts); ctx.clip(); ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; for (let i = 1; i < pts.length - 1; i += 2) { ctx.beginPath(); ctx.moveTo(256, 200); ctx.lineTo(256 + (pts[i][0] - 256) * 0.8, 200 + (pts[i][1] - 200) * 0.8); ctx.stroke(); } ctx.restore();
  } else if (['akaza', 'hakuji', 'tanjiro', 'messy', 'keizo', 'short', 'topknot', 'shaved'].includes(st)) {
    const spikes = { akaza: 20, hakuji: 18, tanjiro: 16, messy: 14, keizo: 14, short: 12, topknot: 10, shaved: 0 }[st];
    const len = { akaza: 52, hakuji: 46, tanjiro: 40, messy: 30, keizo: 26, short: 18, topknot: 12, shaved: 0 }[st];
    if (spikes) {
      const pts = []; const r = rng(st.length * 31 + 3);
      for (let i = 0; i <= spikes * 2; i++) {
        const a0 = st === 'akaza' ? 0.97 : 0.92, a1 = st === 'akaza' ? 1.06 : 1.16; const a = Math.PI * a0 + (i / (spikes * 2)) * Math.PI * a1;
        const R = (i % 2 ? 168 + len + r() * 10 : 160);
        pts.push([256 + Math.cos(a) * R, 252 + Math.sin(a) * R * 1.02]);
      }
      sp(ctx, pts); fillStroke(ctx, c.hair);
    }
    if (st === 'topknot') { rr(ctx, 236, 50, 40, 46, 10); fillStroke(ctx, c.hair); }
  }
  ctx.restore();
}

function bangs(ctx, zig, fill) {
  // remplit la frange jusqu'en haut, ne trace que le bord dentelé
  ctx.beginPath(); ctx.moveTo(zig[0][0], 40);
  zig.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(zig[zig.length - 1][0], 40); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.beginPath(); ctx.moveTo(zig[0][0], zig[0][1]); zig.forEach(p => ctx.lineTo(p[0], p[1]));
  ctx.lineWidth = LW; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
}
function hairFront0(ctx, c, st) {
  ctx.save();
  // calotte au-dessus du front
  const cap = (yBottom, extra = 0) => {
    ctx.save();
    headPath(ctx, 256, 250, 316 + extra, 350 + extra); ctx.clip();
    ctx.fillStyle = c.hair; ctx.fillRect(0, 0, 512, yBottom);
    ctx.restore();
  };
  if (c.bangEye) {
    // la mèche de Touka cache un œil
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip();
    sp(ctx, [[130, 140], [250, 140], [236, 230], [210, 300], [150, 320], [110, 260]]); fillStroke(ctx, c.hair); ctx.restore();
  }
  if (st === 'guts') {
    cap(150, 6);
    const pts = [[104, 200], [112, 150], [136, 214], [160, 150], [186, 200], [212, 150], [240, 222], [266, 150], [292, 196], [320, 150], [346, 210], [372, 150], [404, 200], [410, 200]];
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, pts, c.hair);
    if (c.streak) { sp(ctx, [[214, 120], [240, 120], [244, 222], [226, 196]]); ctx.fillStyle = '#F2F2F4'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  } else if (st === 'griffith') {
    cap(140, 8);
    const pts = [[96, 300], [104, 150], [130, 250], [170, 160], [200, 200], [244, 140], [256, 170], [268, 140], [312, 200], [342, 160], [382, 250], [408, 150], [416, 300]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 4; [[200, 100, 170, 170], [312, 100, 342, 170]].forEach(([a1, b1, d, e]) => { ctx.beginPath(); ctx.moveTo(a1, b1); ctx.quadraticCurveTo((a1 + d) / 2 + 10, (b1 + e) / 2, d, e); ctx.stroke(); });
    ctx.restore();
  } else if (st === 'casca') {
    cap(150, 8);
    const pts = [[100, 230], [110, 150], [150, 236], [176, 150], [214, 214], [250, 150], [290, 200], [330, 150], [370, 226], [400, 150], [410, 240]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
  } else if (st === 'none' || st === 'horns') {
  } else if (st === 'light') {
    cap(150, 10);
    const pts = [[100, 250], [112, 150], [140, 246], [160, 150], [194, 226], [212, 150], [236, 200], [262, 150], [300, 214], [318, 150], [348, 232], [372, 150], [400, 250], [410, 250]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [[200, 100, 180, 170], [290, 96, 300, 170], [340, 120, 352, 190]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(255,220,180,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(220, 104); ctx.quadraticCurveTo(256, 92, 300, 104); ctx.stroke();
  } else if (st === 'L') {
    cap(150, 10);
    const pts = [[96, 270], [110, 150], [128, 262], [150, 150], [176, 236], [196, 150], [222, 252], [244, 150], [268, 230], [290, 150], [314, 256], [338, 150], [360, 238], [384, 150], [398, 272], [412, 270]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
  } else if (st === 'ryuk') {
    cap(140, 6);
    const pts = [[100, 210], [114, 140], [140, 196], [168, 140], [196, 186], [226, 140], [256, 198], [286, 140], [316, 186], [344, 140], [372, 196], [398, 140], [410, 210]];
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
  } else if (st === 'near') {
    cap(150, 8);
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip();
    for (let x = 112; x <= 400; x += 36) { ctx.beginPath(); ctx.arc(x, 168 + (x % 72 ? 8 : 0), 30, 0, Math.PI * 2); fillStroke(ctx, c.hair, 5); }
    ctx.restore();
  } else if (st === 'gyutaro') {
    cap(150, 10);
    const pts = [[96, 300], [104, 150], [126, 250], [150, 150], [176, 280], [200, 150], [226, 236], [256, 150], [284, 250], [312, 150], [336, 270], [362, 150], [386, 250], [410, 150], [416, 300]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair);
    ctx.fillStyle = c.hairDark; [[176, 270], [336, 262], [126, 244], [386, 244]].forEach(([x, y]) => { sp(ctx, [[x - 10, y - 40], [x + 10, y - 40], [x, y]]); ctx.fill(); }); ctx.restore();
  } else if (st === 'muichiro' || st === 'amane' || st === 'kokushibo') {
    cap(160, 8);
    const pts = st === 'kokushibo' ? [[96, 300], [100, 150], [140, 140], [372, 140], [412, 150], [416, 300]] : st === 'amane' ? [[96, 300], [100, 196], [150, 200], [362, 200], [412, 196], [416, 300]]
      : [[96, 330], [104, 190], [130, 300], [150, 180], [196, 236], [222, 180], [250, 170], [262, 170], [290, 180], [316, 236], [362, 180], [382, 300], [408, 190], [416, 330]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair);
    if (st === 'muichiro') { ctx.fillStyle = c.hairDark; [[130, 300], [196, 236], [316, 236], [382, 300]].forEach(([x, y]) => { sp(ctx, [[x - 12, y - 36], [x + 12, y - 36], [x, y]]); ctx.fill(); }); }
    ctx.restore();
    if (st === 'amane') { ctx.save(); [[150, 120], [362, 120]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); fillStroke(ctx, '#C8A0E0', 4); }); ctx.restore(); }
  } else if (st === 'daki' || st === 'ume') {
    cap(160, 8);
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, [[96, 300], [100, 196], [140, 196], [140, 290], [150, 200], [362, 200], [372, 290], [372, 196], [412, 196], [416, 300]], c.hair); ctx.restore();
  } else if (st === 'tengen') {
    cap(140, 6);
    ctx.save(); ctx.strokeStyle = c.hairDark; ctx.lineWidth = 4; [[200, 80, 210, 140], [256, 70, 256, 140], [312, 80, 302, 140]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); ctx.restore();
  } else if (st === 'rize') {
    cap(150, 8);
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, [[100, 280], [108, 150], [150, 250], [190, 160], [214, 214], [260, 150], [320, 190], [370, 160], [404, 250], [412, 280]], c.hair); ctx.restore();
  } else if (st === 'rem') {
    cap(150, 8);
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, [[100, 210], [110, 196], [256, 206], [402, 196], [412, 210]], c.hair); ctx.restore();
  } else if (st === 'akaza') {
    cap(150);
    // mèches pointues vers le bas
    const tips = [[150, 218], [186, 196], [222, 214], [256, 188], [292, 214], [328, 196], [362, 218]];
    const pts = [[112, 190], [124, 150]];
    tips.forEach(([x, y], i) => { const nx = i < tips.length - 1 ? (x + tips[i + 1][0]) / 2 : 388; pts.push([x, y], [nx, 150]); });
    pts.push([400, 190]);
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
    // reflets
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [[200, 110, 190, 160], [300, 108, 312, 160], [256, 96, 256, 140]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
  } else if (st === 'hakuji' || st === 'tanjiro' || st === 'messy' || st === 'thug' || st === 'obito' || st === 'naruto' || st === 'minato' || st === 'kakashi') {
    cap(140);
    const n = st === 'tanjiro' ? 6 : 7;
    const pts = [[104, 200], [112, 150]];
    for (let i = 0; i < n; i++) {
      const x = 112 + (i + 0.5) * (288 / n);
      pts.push([x, 196 + (i % 2) * 16], [112 + (i + 1) * (288 / n), 150]);
    }
    pts.push([408, 200]);
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5;
    [[210, 100, 205, 150], [300, 100, 306, 150]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    if (st === 'tanjiro') {
      // reflets rouges
      ctx.strokeStyle = '#B5483F'; ctx.lineWidth = 6;
      [[170, 120, 160, 175], [340, 120, 350, 175]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    }
  } else if (st === 'keizo' || st === 'short' || st === 'topknot') {
    cap(150);
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, [[104, 200], [110, 172], [150, 150], [200, 168], [256, 146], [312, 168], [362, 150], [402, 172], [408, 200]], c.hair); ctx.restore();
  } else if (st === 'shaved' || st === 'bald') {
    // rien (crâne)
    if (st === 'shaved') { ctx.save(); headPath(ctx, 256, 250, 300, 334); ctx.clip(); ctx.fillStyle = 'rgba(40,40,50,0.35)'; ctx.fillRect(0, 0, 512, 160); ctx.restore(); }
  } else if (st === 'koyuki' || st === 'bun') {
    cap(140, 6);
    // raie au milieu, mèches sur les côtés
    sp(ctx, [[256, 96], [210, 128], [150, 176], [112, 250], [108, 330], [132, 330], [140, 230], [190, 165], [256, 122], [322, 165], [372, 230], [380, 330], [404, 330], [400, 250], [362, 176], [302, 128]]);
    fillStroke(ctx, c.hair);
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5;
    [[230, 110, 170, 170], [282, 110, 342, 170]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
    if (st === 'koyuki') {
      // barrettes flocon
      [[176, 104], [208, 80], [336, 104]].forEach(([x, y]) => snowflake(ctx, x, y, 22, '#EAF7FF', '#7FC6EA'));
    } else {
      ctx.beginPath(); ctx.moveTo(296, 70); ctx.lineTo(340, 40); ctx.lineWidth = 6; ctx.strokeStyle = '#C9A15A'; ctx.stroke();
    }
  } else if (st === 'muzan') {
    cap(150);
    const pts = [[104, 230], [112, 150]];
    for (let i = 0; i < 6; i++) { const x = 112 + (i + 0.5) * 48; pts.push([x, 170 + (i % 2) * 30], [112 + (i + 1) * 48, 150]); }
    pts.push([408, 230]);
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
  } else if (st === 'rengoku') {
    cap(140);
    const pts = [[100, 200], [108, 150]];
    for (let i = 0; i < 6; i++) { const x = 108 + (i + 0.5) * 49; pts.push([x, 198 + (i % 2) * 12], [108 + (i + 1) * 49, 150]); }
    pts.push([412, 200]);
    ctx.save(); headPath(ctx, 256, 250, 330, 360); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
    ctx.strokeStyle = c.hairDark; ctx.lineWidth = 6;
    [[180, 120, 170, 170], [256, 110, 256, 160], [332, 120, 342, 170]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
  }
  ctx.restore();
}

export function snowflake(ctx, x, y, r, fill, line, lw = 3) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.8);
    ctx.stroke(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- visage
function eyes(ctx, c, expr) {
  if (c.moles && expr === 'laugh') expr = 'smile';
  const L = [196, 268], R = [316, 268];
  const closed = expr === 'closed' || expr === 'blink' || expr === 'smileClosed' || expr === 'peace';
  ctx.save();
  if (c.ryuk && !closed) {
    for (const [ex, ey] of [L, R]) {
      const rr2 = c.rem ? 26 : 40;
      ctx.beginPath(); ctx.arc(ex, ey, rr2, 0, Math.PI * 2); ctx.fillStyle = c.eye; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, c.rem ? 7 : 9, 0, Math.PI * 2); ctx.fillStyle = '#D21A24'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex - 12, ey - 12, 5, 0, Math.PI * 2); ctx.fillStyle = '#FFF8D0'; ctx.fill();
    }
    ctx.restore(); return;
  }
  if (c.faded === 2) { for (const [ex, ey] of [L, R]) { ctx.beginPath(); ctx.ellipse(ex, ey, 36, 24, 0, 0, 7); ctx.fillStyle = 'rgba(60,66,64,0.45)'; ctx.fill(); } ctx.restore(); return; }
  if (c.faded && !closed) { // yeux presque effacés par la brume
    for (const [ex, ey] of [L, R]) { ctx.beginPath(); ctx.ellipse(ex, ey, 32, 22, 0, 0, 7); ctx.fillStyle = '#E6E8E2'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,60,64,0.55)'; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, ey, 13, 0, 7); ctx.fillStyle = 'rgba(240,152,42,0.22)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,110,100,0.35)'; ctx.stroke(); }
    ctx.restore(); return;
  }
  for (const [ex, ey] of [L, R]) {
    const side = ex < 256 ? -1 : 1;
    if (closed) {
      ctx.beginPath();
      if (expr === 'smileClosed') ctx.arc(ex, ey + 10, 24, Math.PI * 1.15, Math.PI * 1.85);
      else ctx.arc(ex, ey - 14, 28, Math.PI * 0.2, Math.PI * 0.8);
      ctx.lineWidth = 6; ctx.strokeStyle = c.lash || INK; ctx.stroke();
      continue;
    }
    const big = c.bigEyes || expr === 'shock';
    const rx = big ? 34 : 31, ry = c.narrow && expr !== 'shock' ? 17 : big ? 32 : 25;
    const kak = c.kakugan === 'both' || (c.kakugan === 'R' && ex > 256);
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = kak ? '#121016' : (c.sclera || '#FFFFFF'); ctx.fill();
    ctx.save(); ctx.clip();
    const ir = c.narrow ? 13 : big ? 18 : 15;
    const iy = ey + (expr === 'sad' || expr === 'cry' ? 4 : 1);
    ctx.beginPath(); ctx.arc(ex - side * 1, iy, ir, 0, Math.PI * 2);
    ctx.fillStyle = kak ? '#E8202C' : (c.eyeR && ex > 256 ? c.eyeR : c.eye); ctx.fill();
    if (kak) { ctx.save(); ctx.shadowColor = '#FF2030'; ctx.shadowBlur = 12; ctx.fill(); ctx.restore(); }
    if (c.eyeRing) { ctx.lineWidth = 6; ctx.strokeStyle = c.eyeRing; ctx.stroke(); }
    const shE = c.sharingan === 'both' || (c.sharingan === 'L' && ex < 256) || (c.sharingan === 'R' && ex > 256);
    const rnE = c.rinnegan === 'both' || (c.rinnegan === 'R' && ex > 256);
    if (shE || rnE || c.foxEyes) { specialEye(ctx, ex - side, iy, ir * 1.12, c.foxEyes ? 'fox' : rnE ? 'rin' : c.mangekyo ? 'mange' : 'shar'); }
    else if (c.slit) { ctx.beginPath(); ctx.ellipse(ex, iy, 3.5, 13, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); }
    else if (c.kanji && !kak) { ctx.save(); ctx.fillStyle = INK; ctx.font = `900 ${Math.round(ir * 1.25)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ex < 256 ? '上' : c.kanji, ex - side, iy + 1); ctx.restore(); }
    else if (c.rainbow) { const g = ctx.createLinearGradient(ex, iy - ir, ex, iy + ir); ['#F05A5A', '#F2C03A', '#5AC85A', '#4A8AE8', '#A05AD8'].forEach((cc, i) => g.addColorStop(i / 4, cc)); ctx.beginPath(); ctx.arc(ex - side, iy, ir, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.beginPath(); ctx.arc(ex - side, iy, ir * 0.35, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
    else if (c.noPupil) { const g = ctx.createLinearGradient(0, iy - ir, 0, iy + ir); g.addColorStop(0, 'rgba(30,10,60,0.75)'); g.addColorStop(1, 'rgba(255,220,255,0.45)'); ctx.beginPath(); ctx.arc(ex - side, iy, ir, 0, 7); ctx.fillStyle = g; ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(ex - side, iy, ir * 0.45, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); }
    ctx.beginPath(); ctx.arc(ex - side - 5, iy - 6, 4, 0, Math.PI * 2); ctx.fillStyle = '#FFF'; ctx.fill();
    // paupière (regard mi-clos typique)
    const lid = { neutral: 0.32, sad: 0.42, angry: 0.38, cry: 0.4, smile: 0.3, shock: 0.0, fierce: 0.34, pained: 0.48, determined: 0.36, cold: 0.5, blank: 0.2, stare: 0.04, evil: 0.46, smirk: 0.4, laugh: 0.3, scream: 0.0 }[expr] ?? 0.32;
    if (lid > 0) {
      ctx.fillStyle = c.skin;
      if (['angry', 'fierce', 'determined', 'cold', 'evil', 'smirk', 'laugh'].includes(expr)) {
        sp(ctx, [[ex - rx - 4, ey - ry - 4], [ex + rx + 4, ey - ry - 4], [ex + side * rx, ey - ry + ry * 2 * lid + (side > 0 ? -10 : 10)], [ex - side * rx, ey - ry + ry * 2 * lid + (side > 0 ? 10 : -10)]]);
        // sourcil pointé vers le centre
        ctx.fill();
      } else if (expr === 'sad' || expr === 'cry' || expr === 'pained') {
        sp(ctx, [[ex - rx - 4, ey - ry - 4], [ex + rx + 4, ey - ry - 4], [ex + side * rx, ey - ry + ry * 2 * lid + 8], [ex - side * rx, ey - ry + ry * 2 * lid - 8]]);
        ctx.fill();
      } else {
        ctx.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, ry * 2 * lid + 4);
      }
    }
    if (expr === 'blank') { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(ex - rx, ey - ry, rx * 2, ry * 2); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    // trait de paupière épais
    ctx.lineWidth = c.lash ? 8 : 6; ctx.strokeStyle = c.lash || INK;
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    if (c.lashes) { ctx.beginPath(); ctx.moveTo(ex + side * rx, ey - 6); ctx.lineTo(ex + side * (rx + 10), ey - 14); ctx.lineWidth = 5; ctx.stroke(); }
  }
  ctx.restore();
}

export function specialEye(ctx, x, y, r, kind) {
  ctx.save();
  if (kind === 'rin') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#B9A6DA'; ctx.fill();
    ctx.strokeStyle = '#3A2A5A'; ctx.lineWidth = Math.max(1.5, r * 0.07);
    for (const k of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, 7); ctx.fillStyle = '#2A1A3A'; ctx.fill();
  } else if (kind === 'fox') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#F28A1E'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.16, r * 0.8, 0, 0, 7); ctx.fillStyle = '#1A0A04'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#D20E1C'; ctx.fill();
    ctx.save(); ctx.shadowColor = '#FF2030'; ctx.shadowBlur = r * 0.6; ctx.fill(); ctx.restore();
    ctx.fillStyle = '#0E0608'; ctx.strokeStyle = '#0E0608';
    if (kind === 'mange') {
      for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(x, y); ctx.rotate(k * Math.PI * 2 / 3);
        ctx.beginPath(); ctx.moveTo(0, -r * 0.18); ctx.quadraticCurveTo(r * 0.75, -r * 0.55, r * 0.98, r * 0.05); ctx.quadraticCurveTo(r * 0.55, -r * 0.12, r * 0.15, r * 0.1); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(x, y, r * 0.26, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r * 0.1, 0, 7); ctx.fillStyle = '#D20E1C'; ctx.fill();
    } else {
      ctx.lineWidth = Math.max(1.2, r * 0.05); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x, y, r * 0.27, 0, 7); ctx.fill();
      for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 - Math.PI / 2; const tx = x + Math.cos(a) * r * 0.6, ty = y + Math.sin(a) * r * 0.6;
        ctx.beginPath(); ctx.arc(tx, ty, r * 0.15, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(tx + Math.cos(a + 1.57) * r * 0.15, ty + Math.sin(a + 1.57) * r * 0.15); ctx.quadraticCurveTo(tx + Math.cos(a + 0.9) * r * 0.32, ty + Math.sin(a + 0.9) * r * 0.32, x + Math.cos(a + 0.75) * r * 0.62, y + Math.sin(a + 0.75) * r * 0.62); ctx.lineTo(tx + Math.cos(a) * r * 0.1, ty + Math.sin(a) * r * 0.1); ctx.fill(); }
    }
  }
  ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.38, r * 0.16, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  ctx.restore();
}
// symbole de la Feuille sur le bandeau
function leaf(ctx, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = '#3A3E4A'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 3.2; const R = 2 + t * 3.4; const px = Math.cos(t) * R, py = Math.sin(t) * R; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.lineTo(26, 22); ctx.lineTo(-30, 18); ctx.stroke(); ctx.restore();
}
function ninjaBand(ctx, c) {
  ctx.save();
  if (c.goggles) {
    ctx.save(); headPath(ctx, 256, 255, 326, 354); ctx.clip(); rr(ctx, 70, 118, 372, 20, 6); fillStroke(ctx, '#2A2A34', 4); ctx.restore();
    for (const x of [204, 308]) { ctx.beginPath(); ctx.arc(x, 112, 34, 0, 7); fillStroke(ctx, '#3A3A46', 6); ctx.beginPath(); ctx.arc(x, 112, 24, 0, 7); fillStroke(ctx, '#F59A2A', 4); ctx.beginPath(); ctx.arc(x - 8, 104, 7, 0, 7); ctx.fillStyle = '#FFE2A0'; ctx.fill(); }
  }
  const tilt = c.band === 'tilt';
  if (tilt) { ctx.translate(256, 220); ctx.rotate(0.32); ctx.translate(-256, -220); }
  ctx.save(); headPath(ctx, 256, 255, 326, 354); ctx.clip(); rr(ctx, 60, tilt ? 196 : 150, 392, tilt ? 96 : 46, 6); fillStroke(ctx, '#26306A', 5); ctx.restore();
  const py = tilt ? 200 : 140, ph = tilt ? 90 : 62, px = tilt ? 230 : 176, pw = tilt ? 190 : 160;
  rr(ctx, px, py, pw, ph, 10); fillStroke(ctx, '#CDD3DE', 5);
  ctx.fillStyle = '#5A6070'; for (const [a, b] of [[px + 12, py + 12], [px + pw - 12, py + 12], [px + 12, py + ph - 12], [px + pw - 12, py + ph - 12]]) { ctx.beginPath(); ctx.arc(a, b, 4, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 20, py + 8); ctx.lineTo(px + pw * 0.45, py + 8); ctx.stroke();
  if (c.band === 'mist') { ctx.strokeStyle = '#3A3E4A'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(px + 50 + k * 18, py + 14); ctx.quadraticCurveTo(px + 60 + k * 18, py + ph / 2, px + 50 + k * 18, py + ph - 14); ctx.stroke(); } }
  else leaf(ctx, px + pw / 2, py + ph / 2 - 4, tilt ? 1.3 : 0.95);
  ctx.restore();
}

function brows(ctx, c, expr) {
  if (c.moles && expr === 'laugh') expr = 'smile';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = c.thickBrows ? 13 : c.hairStyle === 'rengoku' ? 9 : 6;
  ctx.strokeStyle = c.hairStyle === 'akaza' ? c.lash : (c.hairStyle === 'rengoku' ? c.hairDark : INK);
  for (const side of [-1, 1]) {
    const x = 256 + side * 60;
    let y1 = 222, y2 = 222; // y1 côté centre
    if (['angry', 'fierce', 'determined', 'cold', 'evil', 'smirk', 'laugh'].includes(expr)) { y1 = 236; y2 = 210; }
    if (expr === 'sad' || expr === 'cry' || expr === 'pained') { y1 = 208; y2 = 226; }
    if (expr === 'shock' || expr === 'scream') { y1 = 200; y2 = 200; }
    if (expr === 'smile' || expr === 'smileClosed') { y1 = 218; y2 = 214; }
    ctx.beginPath(); ctx.moveTo(x - side * 30, y1); ctx.lineTo(x + side * 30, y2); ctx.stroke();
  }
  ctx.restore();
}

function mouth(ctx, c, expr) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
  const y = 352;
  switch (expr) {
    case 'smile': case 'smileClosed':
      ctx.beginPath(); ctx.arc(256, y - 24, 30, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); break;
    case 'sad': case 'pained':
      ctx.beginPath(); ctx.arc(256, y + 20, 22, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); break;
    case 'shock':
      ctx.beginPath(); ctx.ellipse(256, y, 16, 22, 0, 0, Math.PI * 2); ctx.fillStyle = '#5A1E24'; ctx.fill(); ctx.stroke(); break;
    case 'cry': case 'angry': {
      // dents serrées (comme Sasuke en larmes)
      rr(ctx, 214, y - 18, 84, 34, 12); ctx.fillStyle = '#FFF'; ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(216, y - 1); ctx.lineTo(296, y - 1);
      for (let i = 1; i < 6; i++) { ctx.moveTo(214 + i * 14, y - 18); ctx.lineTo(214 + i * 14, y + 16); }
      ctx.stroke(); break;
    }
    case 'fierce': {
      // sourire carnassier avec crocs
      ctx.beginPath(); ctx.moveTo(206, y - 12); ctx.quadraticCurveTo(256, y + 26, 306, y - 12); ctx.quadraticCurveTo(256, y + 2, 206, y - 12);
      ctx.fillStyle = '#FFF'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(226, y - 4); ctx.lineTo(232, y + 8); ctx.lineTo(238, y - 1); ctx.moveTo(274, y - 1); ctx.lineTo(280, y + 8); ctx.lineTo(286, y - 4);
      ctx.lineWidth = 3; ctx.stroke(); break;
    }
    case 'smirk': case 'evil':
      ctx.beginPath(); ctx.moveTo(226, y + 4); ctx.quadraticCurveTo(262, y + 8, 296, y - 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(292, y - 22); ctx.lineTo(300, y - 10); ctx.lineWidth = 4; ctx.stroke(); break;
    case 'laugh': case 'scream': {
      ctx.beginPath(); ctx.moveTo(206, y - 16); ctx.quadraticCurveTo(256, y - 4, 306, y - 16); ctx.quadraticCurveTo(300, y + 46, 256, y + 50); ctx.quadraticCurveTo(212, y + 46, 206, y - 16);
      ctx.fillStyle = '#5A1420'; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#FFF'; ctx.fillRect(200, y - 20, 112, 16); ctx.restore();
      ctx.beginPath(); ctx.moveTo(206, y - 16); ctx.quadraticCurveTo(256, y - 4, 306, y - 16); ctx.quadraticCurveTo(300, y + 46, 256, y + 50); ctx.quadraticCurveTo(212, y + 46, 206, y - 16); ctx.stroke();
      break;
    }
    case 'peace':
      ctx.beginPath(); ctx.arc(256, y - 24, 26, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke(); break;
    case 'determined': case 'cold':
      ctx.beginPath(); ctx.moveTo(234, y); ctx.lineTo(278, y); ctx.stroke(); break;
    case 'open':
      ctx.beginPath(); ctx.arc(256, y - 8, 24, 0.1, Math.PI - 0.1); ctx.closePath(); ctx.fillStyle = '#6A2530'; ctx.fill(); ctx.stroke(); break;
    default:
      ctx.beginPath(); ctx.moveTo(240, y); ctx.quadraticCurveTo(256, y + 3, 272, y); ctx.stroke();
  }
  ctx.restore();
}

function face(ctx, c, expr) {
  if (c.femto) {
    // casque de corbeau noir
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.fillStyle = '#1A1820'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#3A3644'; ctx.stroke();
    sp(ctx, [[150, 230], [256, 250], [362, 230], [300, 330], [256, 430], [212, 330]]); fillStroke(ctx, '#1E1C24', 6);
    sp(ctx, [[256, 250], [276, 330], [256, 440], [236, 330]]); fillStroke(ctx, '#2A2832', 4);
    for (const s of [-1, 1]) { sp(ctx, [[256 + s * 40, 266], [256 + s * 104, 250], [256 + s * 90, 280]]); ctx.fillStyle = '#E0202C'; ctx.shadowColor = '#FF2030'; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0; }
    ctx.restore(); return;
  }
  if (c.ryuk) {
    eyes(ctx, c, expr);
    ctx.save(); ctx.lineJoin = 'round';
    if (c.rem) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(232, 352); ctx.lineTo(280, 352); ctx.stroke(); ctx.restore(); return; }
    // grand sourire de Ryuk : lèvres bleu-gris, dents serrées
    const y = 340;
    ctx.beginPath(); ctx.moveTo(150, y - 30); ctx.quadraticCurveTo(256, y + 70, 362, y - 30); ctx.quadraticCurveTo(256, y + 20, 150, y - 30);
    ctx.fillStyle = '#4A5A78'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(166, y - 22); ctx.quadraticCurveTo(256, y + 50, 346, y - 22); ctx.quadraticCurveTo(256, y + 26, 166, y - 22);
    ctx.fillStyle = '#F4F0E0'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.lineWidth = 3; ctx.strokeStyle = INK;
    for (let x = 180; x < 340; x += 16) { ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, y + 60); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(166, y - 20); ctx.quadraticCurveTo(256, y + 40, 346, y - 20); ctx.stroke();
    ctx.restore(); ctx.restore(); return;
  }
  if (c.tobi || c.zetsuFace) {
    // masque orange en spirale (un seul trou, œil droit d'Obito = gauche de l'image)
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.fillStyle = c.zetsuFace ? '#F2F2F4' : '#E8761C'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = c.zetsuFace ? '#1A181E' : '#7A3410'; ctx.lineWidth = c.zetsuFace ? 7 : 9; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 7.2; const R = 26 + t * 11; const px = 196 + Math.cos(t) * R, py = 268 + Math.sin(t) * R; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    if (!c.zetsuFace) { const g = ctx.createRadialGradient(300, 200, 20, 256, 255, 220); g.addColorStop(0, 'rgba(255,220,150,0.35)'); g.addColorStop(1, 'rgba(80,20,0,0.25)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512); }
    ctx.restore();
    headPath(ctx, 256, 255, 310, 340); ctx.lineWidth = LW + 1; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(196, 268, 24, 0, 7); ctx.fillStyle = '#0A0608'; ctx.fill();
    if (!c.zetsuFace) specialEye(ctx, 196, 268, 15, expr === 'mange' ? 'mange' : 'shar');
    else { ctx.beginPath(); ctx.arc(196, 268, 7, 0, 7); ctx.fillStyle = '#E8E4C0'; ctx.fill(); }
    return;
  }
  if (c.tengu) {
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.fillStyle = '#C8302A'; ctx.fill(); ctx.clip();
    const g = ctx.createLinearGradient(0, 100, 0, 430); g.addColorStop(0, 'rgba(255,140,110,0.3)'); g.addColorStop(1, 'rgba(60,0,0,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512); ctx.restore();
    headPath(ctx, 256, 255, 310, 340); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    for (const s2 of [-1, 1]) {
      sp(ctx, [[256 + s2 * 26, 236], [256 + s2 * 60, 196], [256 + s2 * 130, 176], [256 + s2 * 124, 206], [256 + s2 * 66, 226]]); fillStroke(ctx, '#F4F0E8', 5);
      sp(ctx, [[256 + s2 * 34, 262], [256 + s2 * 100, 240], [256 + s2 * 92, 276], [256 + s2 * 50, 284]]); fillStroke(ctx, '#F2D67A', 5); ctx.beginPath(); ctx.arc(256 + s2 * 66, 262, 9, 0, 7); ctx.fillStyle = INK; ctx.fill();
      ctx.strokeStyle = '#7A1410'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(256 + s2 * 56, 316); ctx.quadraticCurveTo(256 + s2 * 104, 330, 256 + s2 * 96, 376); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(180, 372); ctx.quadraticCurveTo(256, 350, 332, 372); ctx.quadraticCurveTo(256, 398, 180, 372); fillStroke(ctx, '#3A0A08', 5);
    sp(ctx, [[232, 270], [280, 270], [322, 344], [300, 362], [262, 352]]); fillStroke(ctx, '#B02420', 5);
    ctx.beginPath(); ctx.ellipse(310, 352, 24, 22, 0, 0, 7); fillStroke(ctx, '#D8443A', 6); ctx.beginPath(); ctx.ellipse(304, 344, 7, 5, 0, 0, 7); ctx.fillStyle = 'rgba(255,220,200,0.7)'; ctx.fill();
    return;
  }
  if (c.giyuMark) { // marque : vagues bleues sur la joue gauche (droite de l'image)
    ctx.save(); headPath(ctx, 256, 255, 308, 338); ctx.clip(); ctx.fillStyle = '#2E7AD8'; ctx.shadowColor = '#5AB8FF'; ctx.shadowBlur = 10;
    for (const [x, y, k] of [[352, 402, 1.2], [386, 356, 1.0], [398, 300, 0.8]]) { ctx.beginPath(); ctx.moveTo(x + 40 * k, y + 34 * k); ctx.bezierCurveTo(x - 20 * k, y + 30 * k, x - 56 * k, y - 4 * k, x - 34 * k, y - 34 * k); ctx.bezierCurveTo(x - 16 * k, y - 52 * k, x + 6 * k, y - 34 * k, x - 6 * k, y - 20 * k); ctx.bezierCurveTo(x - 22 * k, y - 22 * k, x - 14 * k, y + 6 * k, x + 40 * k, y); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  if (c.foreScar) { ctx.save(); ctx.strokeStyle = '#A86A5A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(176, 186); ctx.quadraticCurveTo(256, 172, 336, 190); ctx.stroke(); ctx.restore(); }
  if (c.veins) { ctx.save(); headPath(ctx, 256, 255, 306, 336); ctx.clip(); ctx.strokeStyle = '#7A3AB0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; [[[110, 300], [150, 320], [160, 350], [200, 370]], [[150, 320], [180, 312]], [[402, 290], [362, 316], [350, 350], [310, 380]], [[362, 316], [330, 312]], [[220, 430], [236, 396], [226, 376]], [[330, 170], [322, 200], [340, 222]]].forEach(P => { ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }); ctx.restore(); }
  if (c.melt) { ctx.save(); ctx.lineJoin = 'round'; for (const [x, y, w, h] of [[150, 300, 44, 130], [206, 372, 30, 110], [318, 340, 40, 140], [366, 280, 34, 120]]) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y - 30, x + w / 2, y); ctx.lineTo(x + w * 0.32, y + h * 0.7); ctx.arc(x, y + h * 0.8, w * 0.36, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#A060C8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(x - 4, y + h * 0.74, 5, 0, 7); ctx.fill(); } ctx.restore(); }
  if (c.cuts) { ctx.save(); ctx.strokeStyle = '#B03A3A'; ctx.lineWidth = 5; ctx.lineCap = 'round'; [[140, 316, 176, 330], [150, 340, 176, 344], [236, 206, 268, 212], [320, 330, 340, 320]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); ctx.restore(); }
  if (c.mouthScar) { ctx.save(); ctx.strokeStyle = '#D88A72'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(226, 360); ctx.quadraticCurveTo(180, 352, 130, 306); ctx.stroke(); ctx.strokeStyle = '#A85A48'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  if (c.slap) { ctx.save(); ctx.fillStyle = 'rgba(230,50,60,0.55)'; ctx.beginPath(); ctx.ellipse(356, 326, 42, 30, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(180,20,40,0.7)'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(334 + k * 14, 312); ctx.lineTo(326 + k * 14, 342); ctx.stroke(); } ctx.restore(); }
  if (c.demonMarks) { ctx.save(); headPath(ctx, 256, 255, 308, 338); ctx.clip(); ctx.fillStyle = '#5A0A14'; for (const [x, y, a, k] of [[160, 200, -0.3, 1.2], [128, 330, 0.5, 1], [384, 330, -0.5, 1], [190, 400, 1.2, 0.8], [322, 400, -1.2, 0.8]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-34, 10, -10, -14, -18, -48); ctx.bezierCurveTo(4, -30, 6, -14, 10, -34); ctx.bezierCurveTo(30, -4, 24, 24, 0, 40); ctx.fill(); ctx.restore(); } ctx.restore(); }
  if (c.obitoScar) {
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip();
    ctx.fillStyle = 'rgba(200,160,140,0.25)'; ctx.fillRect(90, 80, 150, 360);
    ctx.strokeStyle = '#9A6E62'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    [[110, 300, 190, 320, 236, 300], [104, 334, 170, 360, 226, 352], [118, 370, 180, 396, 230, 384], [150, 196, 120, 236, 106, 280], [230, 316, 214, 360, 236, 410], [130, 404, 190, 420, 240, 418]].forEach(([a, b, d, e, f, g]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(d, e, f, g); ctx.stroke(); });
    ctx.restore();
  }
  if (c.old) {
    ctx.save(); ctx.strokeStyle = 'rgba(90,60,50,0.7)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(256 + s * 60, 300, 40, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(256 + s * 40, 330); ctx.quadraticCurveTo(256 + s * 60, 370, 256 + s * 44, 400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(256 + s * 100, 230); ctx.lineTo(256 + s * 130, 240); ctx.stroke(); }
    [180, 196].forEach(y => { ctx.beginPath(); ctx.moveTo(200, y); ctx.quadraticCurveTo(256, y - 8, 312, y); ctx.stroke(); });
    ctx.restore();
  }
  if (c.eyebags) {
    ctx.save(); ctx.strokeStyle = 'rgba(40,30,60,0.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const ex of [196, 316]) { ctx.beginPath(); ctx.arc(ex, 268, 44, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, 270, 52, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke(); ctx.lineWidth = 7; }
    ctx.restore();
  }
  // marques d'Akaza (lignes bleues)
  if (c.marks === 'akaza') {
    ctx.save(); ctx.strokeStyle = '#2B47A8'; ctx.lineCap = 'round'; ctx.lineWidth = 7;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(256 + s * 92, 296); ctx.lineTo(256 + s * 132, 290); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(256 + s * 96, 316); ctx.lineTo(256 + s * 136, 312); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(256 + s * 30, 168); ctx.lineTo(256 + s * 40, 140); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(256, 380); ctx.lineTo(256, 398); ctx.stroke();
    ctx.restore();
  }
  if (c.scar) {
    ctx.save(); ctx.fillStyle = '#B0473E';
    sp(ctx, [[150, 205], [178, 184], [196, 200], [184, 222], [160, 226]]); ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore();
  }
  if (c.spots) { ctx.save(); ctx.fillStyle = 'rgba(30,50,36,0.5)'; [[150, 330, 16], [180, 360, 9], [350, 320, 14], [372, 350, 8], [140, 200, 10], [360, 210, 12], [256, 410, 9]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }); ctx.restore(); }
  if (c.eyeMark) { ctx.save(); ctx.strokeStyle = '#C8202C'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, 230); ctx.quadraticCurveTo(190, 200, 236, 222); ctx.moveTo(160, 232); ctx.quadraticCurveTo(170, 180, 200, 186); ctx.moveTo(176, 300); ctx.lineTo(166, 324); ctx.stroke(); ctx.restore(); }
  if (c.sick) { ctx.save(); ctx.fillStyle = 'rgba(120,140,170,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s * 60, 300, 26, 10, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
  if (c.muiMark) { ctx.save(); ctx.fillStyle = '#5AC8B0'; ctx.shadowColor = '#7FFFE0'; ctx.shadowBlur = 8;
    const cl = (x, y, k) => { ctx.beginPath(); for (const [a, b, r] of [[-14, 0, 12], [0, -8, 15], [15, 0, 12], [0, 6, 12]]) { ctx.moveTo(x + (a + r) * k, y + b * k); ctx.arc(x + a * k, y + b * k, r * k, 0, 7); } ctx.fill(); };
    cl(140, 340, 1.4); cl(370, 160, 1.1); cl(150, 180, 0.9); ctx.restore(); }
  if (c.kokuMarks) { ctx.save(); ctx.fillStyle = '#B01828'; ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip(); for (const [x, y, k] of [[150, 200, 1], [372, 400, 0.8]]) { ctx.beginPath(); ctx.moveTo(x - 30 * k, y + 40 * k); ctx.quadraticCurveTo(x - 10 * k, y - 10 * k, x + 20 * k, y - 50 * k); ctx.quadraticCurveTo(x + 6 * k, y, x + 26 * k, y + 30 * k); ctx.quadraticCurveTo(x, y + 20 * k, x - 30 * k, y + 40 * k); ctx.fill(); } ctx.restore(); ctx.restore(); }
  if (c.sixEyes && !['closed', 'blink', 'peace'].includes(expr)) {
    ctx.save();
    for (const [ex, ey, rx, ry] of [[206, 192, 22, 12], [306, 192, 22, 12], [176, 330, 20, 11], [336, 330, 20, 11]]) {
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.fillStyle = c.sclera; ctx.fill(); ctx.save(); ctx.clip();
      ctx.beginPath(); ctx.arc(ex, ey, ry * 0.9, 0, 7); ctx.fillStyle = c.eye; ctx.fill(); ctx.beginPath(); ctx.arc(ex, ey, ry * 0.35, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    }
    ctx.restore();
  }
  if (c.kagScar) { ctx.save(); headPath(ctx, 256, 255, 306, 336); ctx.clip(); const g = ctx.createLinearGradient(0, 90, 0, 262); g.addColorStop(0, '#8A5A8E'); g.addColorStop(0.8, '#A87AA4'); g.addColorStop(1, 'rgba(168,122,164,0)'); ctx.fillStyle = g; ctx.fillRect(60, 60, 400, 210); ctx.restore(); }
  if (c.cracks) { ctx.save(); headPath(ctx, 256, 255, 306, 336); ctx.clip(); ctx.strokeStyle = '#1A1420'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const L of [[[400, 250], [372, 300], [384, 336], [346, 372], [352, 410]], [[384, 336], [410, 350]], [[372, 300], [350, 312]], [[110, 330], [146, 352], [140, 384], [178, 410]], [[146, 352], [170, 344]], [[214, 430], [222, 398], [206, 384]]]) { ctx.beginPath(); L.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); } ctx.restore(); }
  if (c.kaiMarks) { ctx.save(); headPath(ctx, 256, 255, 306, 336); ctx.clip(); ctx.fillStyle = '#23202E'; for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 160, 296], [256 + s2 * 92, 318], [256 + s2 * 160, 324]]); ctx.fill(); sp(ctx, [[256 + s2 * 160, 340], [256 + s2 * 78, 356], [256 + s2 * 160, 372]]); ctx.fill(); sp(ctx, [[256 + s2 * 62, 312], [256 + s2 * 52, 372], [256 + s2 * 74, 314]]); ctx.fill(); } ctx.restore(); }
  if (c.jigoScar) { ctx.save(); ctx.strokeStyle = '#A0563E'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(350, 300); ctx.lineTo(384, 350); ctx.stroke(); ctx.restore(); }
  if (c.bloodNose) { ctx.save(); ctx.fillStyle = 'rgba(150,60,90,0.4)'; for (const [x, y, a, b] of [[340, 316, 34, 22], [170, 340, 30, 18]]) { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); } ctx.restore(); }
  brows(ctx, c, expr);
  eyes(ctx, c, expr);
  if (c.moles) { ctx.save(); ctx.fillStyle = '#3A2028'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(256 + s2 * 78, 312, 5, 0, 7); ctx.fill(); } ctx.restore(); }
  // nez en "L"
  ctx.save(); ctx.strokeStyle = '#9A6A4E'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(254, 288); ctx.lineTo(250, 318); ctx.lineTo(262, 318); ctx.stroke(); ctx.restore();
  if (c.blush || expr === 'smile' || expr === 'smileClosed' || expr === 'blush') {
    ctx.save(); ctx.fillStyle = 'rgba(240,120,130,0.45)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s * 92, 320, 26, 13, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  if (c.kakugan === 'R' && !c.mask) {
    ctx.save(); ctx.strokeStyle = 'rgba(160,20,40,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [[352, 252, 380, 236], [354, 282, 384, 296], [340, 296, 348, 322]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); ctx.restore();
  }
  if (c.patch) {
    ctx.save(); ctx.strokeStyle = '#C8C4BC'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(276, 250); ctx.lineTo(420, 222); ctx.moveTo(280, 292); ctx.lineTo(420, 300); ctx.stroke();
    rr(ctx, 280, 232, 76, 72, 24); ctx.fillStyle = '#F6F4EE'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  if (c.mask) {
    // masque de Kaneki : cuir noir, cache-œil à droite, fermeture éclair sur la bouche
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip();
    ctx.fillStyle = '#16141A'; ctx.beginPath(); ctx.moveTo(90, 300); ctx.quadraticCurveTo(256, 290, 430, 300); ctx.lineTo(430, 440); ctx.lineTo(90, 440); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(196, 268, 52, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F2EEE8'; rr(ctx, 196, 350, 120, 20, 6); ctx.fill();
    ctx.strokeStyle = '#16141A'; ctx.lineWidth = 3; for (let x = 200; x < 316; x += 9) { ctx.beginPath(); ctx.moveTo(x, 350); ctx.lineTo(x, 370); ctx.stroke(); }
    ctx.strokeStyle = '#5A5660'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(150, 236); ctx.quadraticCurveTo(196, 220, 244, 236); ctx.moveTo(120, 316); ctx.quadraticCurveTo(256, 306, 400, 316); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  if (c.gutsScar) {
    // œil droit (à gauche de l'image) fermé et balafré, cicatrice sur le nez
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip();
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.ellipse(196, 268, 40, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(196, 254, 30, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    ctx.strokeStyle = '#9A4A3E'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(190, 200); ctx.lineTo(206, 320); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(176, 300); ctx.lineTo(336, 286); ctx.stroke();
    ctx.restore();
  }
  if (c.leviScar) {
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip(); ctx.strokeStyle = 'rgba(170,90,84,0.8)'; ctx.lineCap = 'round';
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(150, 218); ctx.lineTo(262, 340); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(176, 300); ctx.lineTo(220, 330); ctx.stroke();
    ctx.fillStyle = 'rgba(176,96,90,0.22)'; ctx.beginPath(); ctx.ellipse(196, 268, 38, 22, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  if (c.beard) { ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip(); ctx.beginPath(); ctx.moveTo(110, 300); ctx.quadraticCurveTo(130, 440, 256, 450); ctx.quadraticCurveTo(382, 440, 402, 300); ctx.quadraticCurveTo(380, 380, 300, 384); ctx.quadraticCurveTo(256, 340, 212, 384); ctx.quadraticCurveTo(132, 380, 110, 300); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (c.bandage) {
    ctx.save(); ctx.fillStyle = '#E8E2D4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    sp(ctx, [[96, 180], [416, 160], [416, 214], [96, 236]]); ctx.fill(); ctx.stroke();
    sp(ctx, [[150, 320], [362, 300], [362, 330], [150, 350]]); ctx.globalAlpha = 0.85; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (c.glasses) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (const ex of [196, 316]) { rr(ctx, ex - 46, 236, 92, 66, 14); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(242, 262); ctx.lineTo(270, 262); ctx.stroke(); ctx.restore();
  }
  if (c.mustache) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(212, 336); ctx.quadraticCurveTo(256, 316, 300, 336); ctx.quadraticCurveTo(256, 330, 212, 336); ctx.fillStyle = c.hair; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  if (c.stubble) { ctx.save(); ctx.fillStyle = 'rgba(40,40,50,0.18)'; ctx.beginPath(); ctx.ellipse(256, 372, 70, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  if (c.wraps) {
    ctx.save(); headPath(ctx, 256, 255, 306, 336); ctx.clip(); ctx.beginPath(); ctx.moveTo(80, 300); ctx.quadraticCurveTo(170, 330, 256, 312); ctx.quadraticCurveTo(342, 330, 432, 300); ctx.lineTo(432, 450); ctx.lineTo(80, 450); ctx.closePath(); fillStroke(ctx, '#F4F1EA', 6);
    ctx.strokeStyle = 'rgba(70,64,80,0.55)'; ctx.lineWidth = 4; for (const [a, b, d, e] of [[90, 340, 420, 352], [90, 378, 420, 362], [120, 392, 400, 402], [176, 330, 150, 420], [330, 326, 372, 410]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(256, (b + e) / 2 + 16, d, e); ctx.stroke(); } ctx.restore();
  } else if (c.slitMouth) {
    ctx.save(); headPath(ctx, 256, 255, 306, 336); ctx.clip(); ctx.beginPath(); ctx.moveTo(122, 300); ctx.quadraticCurveTo(190, 372, 256, 352); ctx.quadraticCurveTo(322, 372, 390, 300); const op = ['laugh', 'fierce', 'scream', 'angry'].includes(expr) ? 440 : 392; ctx.quadraticCurveTo(330, op, 256, op); ctx.quadraticCurveTo(182, op, 122, 300); ctx.closePath(); fillStroke(ctx, '#7A0E1E', 6);
    for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 26, 356], [256 + s2 * 48, 360], [256 + s2 * 38, 392]]); fillStroke(ctx, '#FFF', 3); }
    if (op > 400) { ctx.strokeStyle = '#E8506A'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(256, 384); ctx.lineTo(256, 412); ctx.lineTo(246, 428); ctx.moveTo(256, 412); ctx.lineTo(266, 428); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(70,110,84,0.6)'; ctx.lineWidth = 4; for (const s2 of [-1, 1]) for (const [x, y] of [[112, 262], [126, 238], [106, 224]]) { ctx.beginPath(); ctx.arc(256 + s2 * x, y, 11, 0.2, 2.9); ctx.stroke(); } ctx.restore();
  } else if (!c.bamboo) mouth(ctx, c, expr === 'blush' ? 'smile' : expr);
  if (c.fangs || c.demonMarks) { ctx.save(); for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 10, 354], [256 + s2 * 22, 354], [256 + s2 * 16, 374]]); fillStroke(ctx, '#FFFFFF', 3); } ctx.restore(); }
  if (c.bamboo) {
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip(); ctx.strokeStyle = '#D8405A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(90, 330); ctx.lineTo(190, 364); ctx.moveTo(422, 330); ctx.lineTo(322, 364); ctx.stroke(); ctx.restore();
    rr(ctx, 180, 344, 152, 40, 14); fillStroke(ctx, '#7AB04A', 6); ctx.save(); ctx.strokeStyle = '#4A7A2A'; ctx.lineWidth = 6; for (const x of [222, 290]) { ctx.beginPath(); ctx.moveTo(x, 346); ctx.lineTo(x, 382); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(192, 351, 128, 6); ctx.restore();
  }
  if (c.faceMask) {
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip();
    ctx.beginPath(); ctx.moveTo(80, 300); ctx.quadraticCurveTo(256, 286, 432, 300); ctx.lineTo(432, 460); ctx.lineTo(80, 460); ctx.closePath(); ctx.fillStyle = '#26306A'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(256, 296); ctx.quadraticCurveTo(270, 320, 256, 334); ctx.stroke(); ctx.restore();
  }
  if (c.kakaScar) { ctx.save(); ctx.strokeStyle = '#A0463E'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(312, 206); ctx.lineTo(322, 300); ctx.stroke(); ctx.restore(); }
  if (c.rinMarks) { ctx.save(); for (const s of [-1, 1]) { rr(ctx, 256 + s * 92 - 12, 304, 24, 34, 3); ctx.fillStyle = '#8A3AB8'; ctx.fill(); } ctx.restore(); }
  if (c.whiskers) { ctx.save(); ctx.strokeStyle = '#5A3A2A'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(256 + s * 76, 310 + k * 16); ctx.lineTo(256 + s * 120, 306 + k * 20); ctx.stroke(); } ctx.restore(); }
  if (c.bandL) {
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip(); ctx.fillStyle = '#F2EEE6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    sp(ctx, [[80, 120], [440, 90], [440, 150], [80, 186]]); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(190, 270, 62, 52, -0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(140, 236 + k * 18); ctx.lineTo(244, 230 + k * 18); ctx.stroke(); }
    ctx.restore();
  }
  if (expr === 'cry' || expr === 'tears' || expr === 'peace') {
    ctx.save(); ctx.fillStyle = '#A8D8F2'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    for (const s of [-1, 1]) {
      rr(ctx, 256 + s * 60 - 10, 288, 20, 120, 10); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  if (expr === 'blood') {
    ctx.save(); ctx.strokeStyle = '#A3141E'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(270, 356); ctx.lineTo(274, 410); ctx.stroke(); ctx.restore();
  }
  if (c.earrings) {
    for (const s of [-1, 1]) {
      rr(ctx, 256 + s * 160 - 12, 300, 24, 46, 4); fillStroke(ctx, '#F4EFE6', 4);
      ctx.beginPath(); ctx.arc(256 + s * 160, 316, 9, 0, Math.PI * 2); ctx.fillStyle = '#D33A2C'; ctx.fill();
    }
  }
}

// ---------------------------------------------------------------- corps
function limb(ctx, x1, y1, x2, y2, w, fill) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = Math.sin(a) * w / 2, ny = -Math.cos(a) * w / 2;
  sp(ctx, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]);
  fillStroke(ctx, fill, 5);
}
function bands(ctx, x1, y1, x2, y2, w, n, color, from = 0.35, to = 0.85) {
  // bandes tatouées perpendiculaires au membre
  const a = Math.atan2(y2 - y1, x2 - x1), nx = Math.sin(a) * w / 2, ny = -Math.cos(a) * w / 2;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'butt';
  for (let i = 0; i < n; i++) {
    const t = from + (to - from) * (n === 1 ? 0.5 : i / (n - 1));
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    ctx.beginPath(); ctx.moveTo(x + nx * 0.9, y + ny * 0.9); ctx.lineTo(x - nx * 0.9, y - ny * 0.9); ctx.stroke();
  }
  ctx.restore();
}

const POSES = {
  // [épauleG -> mainG], [épauleD -> mainD] ; coordonnées de main
  down: { L: [158, 700], R: [354, 700] },
  fist: { L: [150, 690], R: [400, 470] },
  fists: { L: [190, 560], R: [322, 560] },
  guard: { L: [210, 470], R: [312, 520] },
  punch: { L: [150, 690], R: [500, 500] },
  punchL: { L: [12, 500], R: [362, 690] },
  up: { L: [90, 380], R: [422, 380] },
  pray: { L: [244, 560], R: [268, 560] },
  hold: { L: [220, 590], R: [292, 590] },
  reach: { L: [150, 690], R: [470, 560] },
  cover: { L: [210, 330], R: [302, 330] },
  chest: { L: [150, 690], R: [262, 540] },
  sword: { L: [300, 560], R: [330, 560] },
  blade: { L: [150, 690], R: [418, 610] },
  pull: { L: [150, 690], R: [404, 400] },
  raise: { L: [130, 640], R: [432, 440] },
  wide: { L: [60, 560], R: [452, 560] },
  hips: { L: [140, 600], R: [372, 600] },
  fans: { L: [116, 590], R: [396, 590] },
  hug: { L: [196, 610], R: [316, 610] },
};

function outfitColors(o) {
  return {
    akaza: { top: '#C47AA6', trim: '#23306E', pants: '#E6E2EE', belt: '#23306E', sleeves: null, bare: true },
    naeO: { top: '#E6D6B4', trim: '#B08A4A', pants: '#DCCAA4', belt: '#8A4A2A', sleeves: 'long', dress: true, cape: '#27485A' },
    naeKO: { top: '#D8B880', trim: '#A07A40', pants: '#CCAA70', belt: '#8A4A2A', sleeves: 'long', dress: true },
    iloO: { top: '#E09A3A', trim: '#A8641C', pants: '#5A4A3E', belt: '#6A3A20', sleeves: 'long' },
    mereO: { top: '#8A3A4A', trim: '#C8A050', pants: '#7A3040', belt: '#C8A050', sleeves: 'long', dress: true, cape: '#27485A' },
    orsanO: { top: '#4A4458', trim: '#B8A070', pants: '#3E384A', belt: '#B8A070', sleeves: 'long', dress: true, cape: '#2E2A3A' },
    tiamO: { top: '#4E7A8A', trim: '#C8B070', pants: '#3E3A4A', belt: '#6A4A2A', sleeves: 'long' },
    maroO: { top: '#4A6A5A', trim: '#2E463A', pants: '#4A4238', belt: '#2E261E', sleeves: 'long' },
    liseO: { top: '#C86A6A', trim: '#8A3E44', pants: '#B85E60', belt: '#F0D8A0', sleeves: 'long', dress: true },
    bastO: { top: '#C89A4A', trim: '#8A6426', pants: '#4E4438', belt: '#3A2E22', sleeves: 'long' },
    anoukO: { top: '#7A5AA0', trim: '#C8A0E0', pants: '#6E5092', belt: '#E8C860', sleeves: 'long', dress: true },
    vilAO: { top: '#8A8070', trim: '#5E564A', pants: '#4E483E', belt: '#3A322A', sleeves: 'long' },
    vilBO: { top: '#7E8E7A', trim: '#56645A', pants: '#70806C', belt: '#4A3A2A', sleeves: 'long', dress: true },
    vilCO: { top: '#6A7274', trim: '#444C4E', pants: '#5A6264', belt: '#3A322A', sleeves: 'long', dress: true },
    vilDO: { top: '#A07A5E', trim: '#6E5240', pants: '#906C52', belt: '#3E342C', sleeves: 'long', dress: true },
    rags: { top: '#76624F', trim: '#4E4034', pants: '#4D4339', belt: '#A88F62', sleeves: 'short' },
    gi: { top: '#F1EEE6', trim: '#C9C2B2', pants: '#27304F', belt: '#27304F', sleeves: 'short', hakama: true },
    father: { top: '#7D8797', trim: '#5C6472', pants: '#5C6472', belt: '#4A5160', sleeves: 'long' },
    keizo: { top: '#EDE7D8', trim: '#BDB29A', pants: '#3A3C46', belt: '#3A3C46', sleeves: 'short', hakama: true },
    koyuki: { top: '#F2B3C9', trim: '#E68FAF', pants: '#9EC6E8', belt: '#17151C', sleeves: 'kimono', dress: true },
    muzan: { top: '#16161C', trim: '#F2F2F2', pants: '#16161C', belt: '#16161C', sleeves: 'long', suit: true },
    rengoku: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', haori: 'flame' },
    tanjiro: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', haori: 'check' },
    slayer: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long' },
    rival: { top: '#8A8578', trim: '#5F5B52', pants: '#3B3A40', belt: '#2A292E', sleeves: 'short', hakama: true },
    guard: { top: '#2F3D5C', trim: '#1E2840', pants: '#2A2F3E', belt: '#B8A060', sleeves: 'long', hakama: true },
    merchant: { top: '#8C6A3E', trim: '#5E4628', pants: '#4E3E2A', belt: '#2E2418', sleeves: 'long', dress: true },
    woman: { top: '#4E8C8A', trim: '#356462', pants: '#3E6E6C', belt: '#C24B4B', sleeves: 'kimono', dress: true },
    casual: { top: '#6A7488', trim: '#4A5266', pants: '#3A3A44', belt: null, sleeves: 'long', tee: true },
    kanekiBlack: { top: '#18161C', trim: '#2A2830', pants: '#18161C', belt: null, sleeves: 'long', tee: true },
    rizeDress: { top: '#6A2A4A', trim: '#4A1A32', pants: '#6A2A4A', belt: '#2A1220', sleeves: 'long', dress: true },
    waiter: { top: '#1E1E24', trim: '#2E2E36', pants: '#1E1E24', belt: null, sleeves: 'long', suit: true, tie: '#141418' },
    doctor: { top: '#F2F2F4', trim: '#C8C8D0', pants: '#5A5E6A', belt: null, sleeves: 'long', suit: true, tie: '#4A6AA0' },
    jason: { top: '#ECECF0', trim: '#C8C8D0', pants: '#2A2A30', belt: '#1A1A1E', sleeves: 'long', tee: true },
    mom: { top: '#8A7A8A', trim: '#6A5A6A', pants: '#7A6A7A', belt: '#4A3A4A', sleeves: 'long', dress: true },
    aogiri: { top: '#2A2A30', trim: '#1A1A20', pants: '#2A2A30', belt: '#1A1A20', sleeves: 'long', dress: true },
    gutsArmor: { top: '#24242C', trim: '#3E3E48', pants: '#1C1C22', belt: '#3A2A20', sleeves: 'long', cape: '#141216', plate: true },
    merc: { top: '#4A3A2E', trim: '#7A7C84', pants: '#2E2A28', belt: '#2A1E16', sleeves: 'long', plate: true },
    mercOld: { top: '#5A4A3A', trim: '#6E6E74', pants: '#3A322A', belt: '#2A1E16', sleeves: 'long', plate: true },
    whiteArmor: { top: '#E8ECF2', trim: '#A8B0C0', pants: '#C8CCD8', belt: '#8A92A6', sleeves: 'long', cape: '#F4F4F8', plate: true },
    femto: { top: '#141218', trim: '#2A2832', pants: '#141218', belt: '#2A2832', sleeves: 'long', cape: '#0A080C', wings: true, plate: true },
    hawk: { top: '#5A6070', trim: '#9AA2B0', pants: '#3A3A40', belt: '#2A2228', sleeves: 'long', plate: true },
    peasant: { top: '#8A6A4A', trim: '#6A4E34', pants: '#7A5E42', belt: '#4A3424', sleeves: 'long', dress: true },
    princess: { top: '#F2C4D4', trim: '#D890A8', pants: '#F2C4D4', belt: '#C8A040', sleeves: 'kimono', dress: true },
    demon: { top: '#3A1418', trim: '#5A2228', pants: '#2A0E10', belt: '#1A0A0C', sleeves: 'long' },
    lightSchool: { top: '#C8AC7A', trim: '#8E7448', pants: '#5A4636', belt: null, sleeves: 'long', suit: true, tie: '#B0202A' },
    lightSuit: { top: '#2F3140', trim: '#1E2030', pants: '#2F3140', belt: null, sleeves: 'long', suit: true, tie: '#7A1820' },
    soichiro: { top: '#6A6E7A', trim: '#4A4E5A', pants: '#5A5E6A', belt: null, sleeves: 'long', suit: true, tie: '#2A3050' },
    agent: { top: '#1E1F26', trim: '#121318', pants: '#1E1F26', belt: null, sleeves: 'long', suit: true, tie: '#24262E' },
    lind: { top: '#34405E', trim: '#222A40', pants: '#34405E', belt: null, sleeves: 'long', suit: true, tie: '#C0A040' },
    student: { top: '#2A3350', trim: '#1A2038', pants: '#2A2E3A', belt: null, sleeves: 'long', suit: true, tie: '#3A5AA0' },
    crook: { top: '#4A5A3A', trim: '#34402A', pants: '#2E2E34', belt: '#1E1E22', sleeves: 'long' },
    L: { top: '#F4F4F2', trim: '#D8D8D4', pants: '#4E72AA', belt: null, sleeves: 'long', tee: true },
    pajama: { top: '#F6F6F8', trim: '#DADAE2', pants: '#F0F0F4', belt: null, sleeves: 'long', tee: true, buttons: true },
    ryuk: { top: '#18161C', trim: '#2E2A34', pants: '#1A181E', belt: '#3A3440', sleeves: 'long', ryuk: true },
    rem: { top: '#E4E2EA', trim: '#B8B4C6', pants: '#DAD8E2', belt: '#B8B4C6', sleeves: 'long', dress: true },
    gyutaroO: { top: '#A8AEA6', trim: '#5A6A5A', pants: '#3E4A3E', belt: '#1E2420', sleeves: 'none', thin: true, hakama: true },
    inosukeO: { top: '#EED8C0', trim: '#6A5A48', pants: '#4A5068', belt: '#7A6A50', sleeves: 'none', thin: true, hakama: true, fur: true },
    umeK: { top: '#D88AA0', trim: '#B85A78', pants: '#C87890', belt: '#F2E0A0', sleeves: 'kimono', dress: true },
    motherK: { top: '#7A5A6A', trim: '#5A3A4A', pants: '#6A4A5A', belt: '#C8A040', sleeves: 'kimono', dress: true },
    oiran: { top: '#1E1424', trim: '#E05A9A', pants: '#2A1830', belt: '#E05A9A', sleeves: 'kimono', dress: true, oiran: true },
    domaO: { top: '#E8E2D6', trim: '#A8141C', pants: '#2A2228', belt: '#A8141C', sleeves: 'kimono', hakama: true },
    tengenO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#B8C0C8', sleeves: 'none' },
    zenitsuO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', haori: 'tri' },
    zenK: { top: '#E8B84A', trim: '#B87A20', pants: '#4A4A5A', belt: '#3A3440', sleeves: 'kimono', hakama: true },
    kaigakuO: { top: '#1C1D25', trim: '#C8CCD8', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', haori: 'plain', sideL: '#2A4A8A', sideR: '#2A4A8A', arm: '#1C1D25', uniform: true, kaiTri: true, zipless: true },
    kaigakuK: { top: '#2A3A62', trim: '#16203E', pants: '#2A2A36', belt: '#1A1A22', sleeves: 'kimono', hakama: true },
    jigoroO: { top: '#6A5A4A', trim: '#3E3428', pants: '#4A4238', belt: '#2A241E', sleeves: 'kimono', haori: 'tri', triC: '#C87A2A', hakama: true },
    womanZ: { top: '#D86A8A', trim: '#8A2A4A', pants: '#C85A7A', belt: '#F2E0A0', sleeves: 'kimono', dress: true },
    samuraiO: { top: '#3A3A4A', trim: '#22222E', pants: '#2A2A34', belt: '#8A7040', sleeves: 'long', hakama: true },
    thug: { top: '#5A4E46', trim: '#3E352F', pants: '#3E352F', belt: '#2A221C', sleeves: 'short' },
    obitoKid: { top: '#2C3C92', trim: '#F2902A', pants: '#232C5A', belt: null, sleeves: 'long', zip: true },
    kakashiKid: { top: '#26306A', trim: '#A8ACB8', pants: '#26306A', belt: null, sleeves: 'long', zip: true, strap: true },
    jonin: { top: '#5E7A3C', trim: '#3E5A28', pants: '#26306A', arm: '#26306A', belt: null, sleeves: 'long', zip: true, vest: true },
    mistNin: { top: '#6A7A6A', trim: '#4A5A4A', pants: '#3A4A5A', arm: '#3A4A5A', belt: null, sleeves: 'long', zip: true, vest: true },
    rinO: { top: '#2A2436', trim: '#3A3248', pants: '#2A2436', belt: null, sleeves: 'long', tee: true, skirt: '#C690D4' },
    minatoO: { top: '#5E7A3C', trim: '#3E5A28', pants: '#26306A', arm: '#26306A', belt: null, sleeves: 'long', zip: true, vest: true },
    hokage: { top: '#5E7A3C', trim: '#3E5A28', pants: '#26306A', arm: '#26306A', belt: null, sleeves: 'long', zip: true, vest: true, haori: 'flame' },
    kushinaO: { top: '#EAE2C8', trim: '#7A9A6A', pants: '#6A8A5A', belt: '#7A9A6A', sleeves: 'long', dress: true },
    narutoO: { top: '#F28A1E', trim: '#1E1E28', pants: '#F28A1E', belt: null, sleeves: 'long', zip: true, shoulders: '#1E1E28' },
    kyubiMode: { top: '#FFC040', trim: '#1E1408', pants: '#FFC040', belt: null, sleeves: 'long', zip: true, shoulders: '#1E1408' },
    akatsuki: { top: '#17151C', trim: '#2A2830', pants: '#17151C', belt: null, sleeves: 'long', dress: true, clouds: true, collar: true },
    robeO: { top: '#2E2440', trim: '#1E1630', pants: '#2E2440', belt: null, sleeves: 'long', dress: true, collar: true },
    robeAsh: { top: '#3A3440', trim: '#2A2430', pants: '#3A3440', belt: null, sleeves: 'long', dress: true, collar: true },
    robeBlack: { top: '#1A1A20', trim: '#2E2E36', pants: '#1A1A20', belt: null, sleeves: 'long', dress: true, collar: true },
    whiteSuit: { top: '#ECECEE', trim: '#C8C8D0', pants: '#24242C', belt: null, sleeves: 'long', tee: true },
    zetsuO: { top: '#ECECEE', trim: '#C8C8D0', pants: '#ECECEE', belt: null, sleeves: 'long', tee: true },
    muiO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', hakama: true },
    twinM: { top: '#6A8AA0', trim: '#4A6A80', pants: '#3A4A5A', belt: '#2A3440', sleeves: 'short' },
    twinY: { top: '#7A6A5A', trim: '#5A4A3A', pants: '#3A3A44', belt: '#2A2228', sleeves: 'short' },
    amaneK: { top: '#E8E0F0', trim: '#B8A8D0', pants: '#D8CCE8', belt: '#8A6AB0', sleeves: 'kimono', dress: true },
    kokuO: { top: '#4A2650', trim: '#2A1430', pants: '#1A1420', belt: '#2A1430', sleeves: 'kimono', hakama: true },
    woodO: { top: '#6A5A44', trim: '#4A3E2E', pants: '#4A4038', belt: '#2A221C', sleeves: 'short' },
    ichinan: { top: '#2A62D8', trim: '#F2F4FA', pants: '#F2F4FA', belt: null, sleeves: 'short', tee: true, kit: true, socks: '#2A62D8', numC: '#FFFFFF' },
    matsukaze: { top: '#F4F4F8', trim: '#1E3A8A', pants: '#1E3A8A', belt: null, sleeves: 'short', tee: true, kit: true, socks: '#F4F4F8', numC: '#1E3A8A' },
    keeperO: { top: '#2A9A4A', trim: '#14141A', pants: '#14141A', belt: null, sleeves: 'long', tee: true, kit: true, socks: '#2A9A4A', numC: '#FFFFFF' },
    blSuit: { top: '#16192A', trim: '#2AA8FF', pants: '#16192A', belt: null, sleeves: 'long', tee: true, suitLines: '#2AA8FF', numC: '#2AA8FF' },
    blKit: { top: '#1A3AB8', trim: '#FFFFFF', pants: '#14182A', belt: null, sleeves: 'short', tee: true, kit: true, socks: '#1A3AB8', numC: '#FFFFFF', suitLines: '#5AD0FF' },
    u20: { top: '#F2F4FA', trim: '#1A2A6A', pants: '#1A2A6A', belt: null, sleeves: 'short', tee: true, kit: true, socks: '#F2F4FA', numC: '#1A2A6A' },
    bastard: { top: '#C8141E', trim: '#141216', pants: '#141216', belt: null, sleeves: 'short', tee: true, kit: true, socks: '#C8141E', numC: '#FFFFFF', suitLines: '#141216' },
    hoodie: { top: '#3A4256', trim: '#2A3040', pants: '#2A2E3A', belt: null, sleeves: 'long', tee: true },
    egoO: { top: '#1A1C24', trim: '#2E3240', pants: '#1A1C24', belt: null, sleeves: 'long', tee: true, thinBody: true },
    scout: { top: '#EDEBE4', trim: '#A47448', pants: '#E6E2D6', arm: '#A47448', belt: '#3A2A1E', sleeves: 'long', scout: true, boots: '#5A3A24', cape: null },
    scoutBurnt: { top: '#8A7A6A', trim: '#5A4A3A', pants: '#7A6E62', arm: '#8A7A6A', belt: '#3A2A1E', sleeves: 'long', scout: true, boots: '#3A2A1E' },
    ugO: { top: '#3A3A44', trim: '#24242C', pants: '#4A4640', arm: '#3A3A44', belt: '#2A201A', sleeves: 'long', scout: true, ug: true, boots: '#2A2220' },
    kuchelO: { top: '#C8B8B0', trim: '#9A8A84', pants: '#B8A8A0', belt: '#7A6A64', sleeves: 'long', dress: true },
    kennyO: { top: '#2A2626', trim: '#16141A', pants: '#2A2626', belt: null, sleeves: 'long', dress: true, collar: true },
    zekeO: { top: '#B8A888', trim: '#8A7A5A', pants: '#8A7A5A', arm: '#B8A888', belt: '#4A3A2A', sleeves: 'long', zip: true, boots: '#3A2A1E' },
    giyuO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'kimono', haori: 'half', sideL: '#6E1C2E', sideR: 'geo', hakama: true, uniform: true },
    shinobuO: { top: '#2A2240', trim: '#E9C64A', pants: '#2A2240', belt: '#F2F0EA', sleeves: 'kimono', haori: 'plain', sideL: 'bfly', sideR: 'bfly', hakama: true, uniform: true },
    mitsuO: { top: '#1C1D25', trim: '#E9C64A', pants: '#6CC67A', belt: '#F2F0EA', sleeves: 'kimono', haori: 'plain', sideL: '#FBFAF6', sideR: '#FBFAF6', skirt: '#22232D', uniform: true, stripes: '#3E9A56' },
    mitsuT: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', hakama: true, uniform: true },
    mitsuK: { top: '#F8C8D8', trim: '#D8608C', pants: '#F4B4CA', belt: '#8ACB6A', sleeves: 'kimono', dress: true },
    mitsuD: { top: '#8E8A92', trim: '#6A6670', pants: '#827E88', belt: '#5A5662', sleeves: 'kimono', dress: true },
    suitorO: { top: '#3A4258', trim: '#22283A', pants: '#30374A', belt: '#8A8A96', sleeves: 'kimono', dress: true },
    suitor2O: { top: '#6A8A6E', trim: '#46624A', pants: '#5C7A60', belt: '#D8C8A0', sleeves: 'kimono', dress: true },
    groomO: { top: '#24242E', trim: '#F2F0EA', pants: '#5A5A66', belt: '#F2F0EA', sleeves: 'kimono', hakama: true, haori: 'plain', sideL: '#1A1A22', sideR: '#1A1A22' },
    mamanMO: { top: '#8AB87A', trim: '#4E7A42', pants: '#7CA86C', belt: '#F6E0B0', sleeves: 'kimono', dress: true },
    obaO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'kimono', haori: 'plain', sideL: '#F6F4F0', sideR: '#F6F4F0', obaStripes: true, hakama: true, uniform: true },
    obaT: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'long', hakama: true, uniform: true },
    obaK: { top: '#E4E0EA', trim: '#8A84A0', pants: '#D4CEDE', belt: '#6A6480', sleeves: 'kimono', dress: true },
    iguAO: { top: '#8A2A4E', trim: '#E8C050', pants: '#7A2244', belt: '#E8C050', sleeves: 'kimono', dress: true },
    iguBO: { top: '#4A3A86', trim: '#E8C050', pants: '#3E3074', belt: '#E8A0B8', sleeves: 'kimono', dress: true },
    iguCO: { top: '#2E6A6A', trim: '#E8C050', pants: '#265858', belt: '#F0D8A0', sleeves: 'kimono', dress: true },
    cousO: { top: '#C87A8E', trim: '#8A4258', pants: '#B86A7E', belt: '#F0E0C0', sleeves: 'kimono', dress: true },
    nagaO: { top: '#3A2A4A', trim: '#C8A040', pants: '#3A2A4A', belt: '#C8A040', sleeves: 'kimono' },
    kagayaO: { top: '#4A3E6A', trim: '#2E2648', pants: '#3E3458', belt: '#E8E0F0', sleeves: 'kimono', haori: 'plain', sideL: '#F2EEF6', sideR: '#F2EEF6', dress: true },
    shinobuT: { top: '#2A2240', trim: '#E9C64A', pants: '#2A2240', belt: '#F2F0EA', sleeves: 'long', hakama: true, uniform: true },
    shinobuK: { top: '#A88AD8', trim: '#6A4AA0', pants: '#9A7ACC', belt: '#F2D0E0', sleeves: 'kimono', dress: true },
    kanaeO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'kimono', haori: 'plain', sideL: 'bfly', sideR: 'bfly', hakama: true, uniform: true },
    kanaeK: { top: '#F2A8C4', trim: '#C86A90', pants: '#EC9ABA', belt: '#F6E8B8', sleeves: 'kimono', dress: true },
    kanaoO: { top: '#2A2240', trim: '#E9C64A', pants: '#2A2240', belt: '#F2F0EA', sleeves: 'long', skirt: '#2E2648', cape: '#F6F4F0', uniform: true },
    gyomeiO: { top: '#1C1D25', trim: '#E9C64A', pants: '#1C1D25', belt: '#F2F0EA', sleeves: 'kimono', haori: 'plain', sideL: '#5A7A4E', sideR: '#5A7A4E', hakama: true, uniform: true },
    papaO: { top: '#4A5A7A', trim: '#2E3A54', pants: '#3E4C68', belt: '#22283A', sleeves: 'kimono', dress: true },
    mamanO: { top: '#C89AC8', trim: '#8A5A90', pants: '#BC8CBC', belt: '#F2E0B0', sleeves: 'kimono', dress: true },
    domaF: { top: '#7A1420', trim: '#3A0810', pants: '#E4DCCC', belt: '#C8A040', sleeves: 'long', arm: '#7A1420', hakama: true, collar: true, tee: true },
    giyuK: { top: '#3A4A78', trim: '#22305A', pants: '#2A3252', belt: '#1A2038', sleeves: 'kimono', haori: 'half', sideL: '#6E1C2E', sideR: 'geo', hakama: true },
    giyuKidO: { top: '#4A6AA0', trim: '#2E4474', pants: '#2E3852', belt: '#1E2438', sleeves: 'kimono', hakama: true },
    tsutakoO: { top: '#7A2034', trim: '#4E1020', pants: '#6E1C2E', belt: '#E8C878', sleeves: 'kimono', dress: true },
    sabitoO: { top: 'geo', trim: '#3A2A1A', pants: '#3A4A5A', belt: '#2A2A34', sleeves: 'kimono', haori: 'plain', sideL: '#F2F0EA', sideR: '#F2F0EA', hakama: true },
    uroO: { top: '#5A7AB0', trim: '#2E4474', pants: '#3A4660', belt: '#2A3048', sleeves: 'kimono', haori: 'plain', sideL: '#6AA8D8', sideR: '#6AA8D8', hakama: true, waves: true },
    tanjiroSnowO: { top: '#6A7A8A', trim: '#3A4654', pants: '#3A3A44', belt: '#2A2A30', sleeves: 'long', haori: 'check' },
    nezukoO: { top: '#F2A0B8', trim: '#D0607E', pants: '#F2A0B8', belt: '#D8483A', sleeves: 'kimono', dress: true, haori: 'plain', sideL: '#4A3A34', sideR: '#4A3A34', asanoha: true },
    muzanF: { top: '#EADAD6', trim: '#7A1420', pants: '#2A141A', belt: '#3A0A14', sleeves: 'long', tee: true },
    villagerO: { top: '#8A7A5A', trim: '#6A5A3A', pants: '#4A4A52', belt: '#3A2A1A', sleeves: 'short' },
  }[o];
}

// motif géométrique (losanges jaune / orange / vert) du kimono de Sabito
let geoCv = null, BACK = false;
function geoPattern(ctx) {
  if (!geoCv) {
    geoCv = document.createElement('canvas'); const w = 34, h = 59, k = 4; geoCv.width = w * k; geoCv.height = h * k; const g = geoCv.getContext('2d'); g.scale(k, k);
    const cube = (x, y) => { const a = w / 2, b = h / 6; const f = (p, c) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#2A2018'; g.stroke(); };
      f([[x, y - 2 * b], [x + a, y - b], [x, y], [x - a, y - b]], '#F0C850'); f([[x - a, y - b], [x, y], [x, y + 2 * b], [x - a, y + b]], '#D8682A'); f([[x + a, y - b], [x, y], [x, y + 2 * b], [x + a, y + b]], '#4E7E4A'); };
    for (const [x, y] of [[0, 0], [w, 0], [w / 2, h / 2], [0, h], [w, h]]) cube(x, y);
  }
  const p = ctx.createPattern(geoCv, 'repeat'); p.setTransform(new DOMMatrix().scale(0.25)); return p;
}
function bflyFill(ctx) { const g = ctx.createLinearGradient(0, 480, 0, 780); g.addColorStop(0, '#FBFAF6'); g.addColorStop(0.45, '#F2F6F0'); g.addColorStop(0.68, '#8AE0D0'); g.addColorStop(0.86, '#6AB8E0'); g.addColorStop(0.93, '#F08AC0'); g.addColorStop(1, '#E86AB0'); return g; }
const paint = (ctx, f) => f === 'geo' ? geoPattern(ctx) : f === 'bfly' ? bflyFill(ctx) : f;
function wingVeins(ctx, x0, y0, w, h, dir) { // nervures d'aile de papillon
  ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 3.5; const ox = dir > 0 ? x0 : x0 + w;
  for (const [a, b] of [[0.25, 0.75], [0.6, 0.95], [0.95, 1.0]]) { ctx.beginPath(); ctx.moveTo(ox, y0); ctx.quadraticCurveTo(ox + dir * w * a * 0.4, y0 + h * 0.5, ox + dir * w * a, y0 + h * b); ctx.stroke(); }
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x0 - 6, y0 + h - 3); ctx.lineTo(x0 + w + 6, y0 + h - 3); ctx.stroke();
  ctx.fillStyle = '#FFF'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x0 + w * (k + 0.5) / 4, y0 + h - 14, 4, 0, 7); ctx.fill(); }
  ctx.restore();
}
// dos du haori
function haoriBack(ctx, c) {
  const o = outfitColors(c.outfit); if (!o.haori) return;
  const half = (s2, f) => { sp(ctx, [[256, 474], [256 + s2 * 88, 476], [256 + s2 * 104, 790], [256, 794]]); fillStroke(ctx, f, 6); };
  if (o.haori === 'check') { ctx.save(); sp(ctx, [[168, 476], [344, 476], [358, 790], [154, 790]]); ctx.clip(); for (let y = 470; y < 800; y += 26) for (let x = 140; x < 370; x += 26) { ctx.fillStyle = ((y / 26 | 0) + (x / 26 | 0)) % 2 ? '#1E8A63' : '#141416'; ctx.fillRect(x, y, 27, 27); } ctx.restore(); sp(ctx, [[168, 476], [344, 476], [358, 790], [154, 790]]); fillStroke(ctx, null, 6); return; }
  if (!o.sideL) return;
  half(-1, paint(ctx, o.sideR)); half(1, paint(ctx, o.sideL)); // de dos, les côtés sont inversés
  if (o.obaStripes) { ctx.save(); sp(ctx, [[168, 476], [344, 476], [360, 790], [152, 790]]); ctx.clip(); ctx.fillStyle = '#1A1922'; for (let k = 0; k < 11; k++) ctx.fillRect(156 + k * 19, 470, 9, 330); ctx.restore(); sp(ctx, [[168, 476], [344, 476], [360, 790], [152, 790]]); fillStroke(ctx, null, 6); return; }
  if (o.sideL === 'bfly') { ctx.save(); sp(ctx, [[248, 484], [264, 484], [264, 788], [248, 788]]); ctx.fillStyle = bflyFill(ctx); ctx.fill(); ctx.restore(); wingVeins(ctx, 256, 480, 100, 310, 1); wingVeins(ctx, 156, 480, 100, 310, -1); return; }
  if (o.haori !== 'half') { ctx.save(); sp(ctx, [[250, 484], [262, 484], [262, 784], [250, 784]]); ctx.fillStyle = o.sideL; ctx.fill(); ctx.restore(); }
}
function body(ctx, c, pose) {
  const o = outfitColors(c.outfit);
  o.top = paint(ctx, o.top);
  const sideFill = isL => { const f = BACK ? (isL ? o.sideR : o.sideL) : (isL ? o.sideL : o.sideR); return f ? paint(ctx, f) : o.top; };
  const p = POSES[pose] || POSES.down;
  const skin = c.skin;
  const shL = [182, 492], shR = [330, 492];
  const armFill = o.arm || ((o.sleeves === 'long' || o.sleeves === 'kimono') ? o.top : skin);
  const legY0 = 730, legY1 = 990;
  if (c.obi) {
    for (let k = 0; k < 4; k++) { const s2 = k % 2 ? 1 : -1, f = 1 + (k >> 1) * 0.5;
      ctx.beginPath(); ctx.moveTo(256 + s2 * 40, 660); ctx.bezierCurveTo(256 + s2 * 200 * f, 600 - k * 50, 256 + s2 * 120 * f, 330 - k * 40, 256 + s2 * 240, 220 + k * 70);
      ctx.lineCap = 'round'; ctx.lineWidth = 44; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 34; ctx.strokeStyle = k % 2 ? '#F2A8C8' : '#F4E8EE'; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#B83A7A'; ctx.stroke(); }
  }
  if (c.kagune) {
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? 1 : -1, sp2 = 1 + (k >> 1) * 0.6;
      ctx.beginPath(); ctx.moveTo(256 + s * 30, 700);
      ctx.bezierCurveTo(256 + s * 160 * sp2, 640 - k * 40, 256 + s * 120 * sp2, 380 - k * 60, 256 + s * 230, 160 + k * 60);
      ctx.lineWidth = 46 - k * 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 34 - k * 6; ctx.strokeStyle = '#C8142A'; ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = '#FF5A6A'; ctx.stroke();
    }
  }
  if (c.scoutCape) {
    const pts = [[170, 470], [342, 470], [392, 740], [404, 900]];
    for (let k = 1; k <= 9; k++) pts.push([404 - k * 32.9, 900 + (k % 2 ? -14 : 0)]);
    pts.push([120, 740]); sp(ctx, pts); fillStroke(ctx, '#3E5A3A', 5);
  }
  if (o.cape) {
    const r = rng(c.outfit.length * 7);
    const pts = [[176, 476], [336, 476]]; pts.push([372, 760]);
    for (let k = 0; k <= 10; k++) pts.push([372 - k * 23.2, 900 + (k % 2 ? -50 : 0) + r() * 30]);
    pts.push([140, 760]); sp(ctx, pts); fillStroke(ctx, o.cape, 5);
  }
  if (c.bigSword) {
    // la Dragon Slayer, dans le dos
    ctx.save(); ctx.translate(300, 470); ctx.rotate(0.32);
    rr(ctx, -40, -470, 80, 560, 10); fillStroke(ctx, '#4E5058', 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-24, -450); ctx.lineTo(-24, 70); ctx.stroke();
    ctx.restore();
  }
  if (o.wings) {
    for (const s of [-1, 1]) {
      const pts = [[256 + s * 50, 500]];
      for (let k = 0; k <= 10; k++) { const a = -1.2 + k * 0.22; pts.push([256 + s * (70 + Math.cos(a) * 190 + (k % 2 ? 24 : 0)), 420 + Math.sin(a) * 300]); }
      pts.push([256 + s * 70, 720]); sp(ctx, pts); fillStroke(ctx, '#0A080C', 5);
    }
  }
  if (o.ryuk) {
    for (const s of [-1, 1]) {
      const pts = [[256 + s * 60, 500]]; const r = rng(s > 0 ? 3 : 5);
      for (let k = 0; k <= 8; k++) { const a = -0.2 + k * 0.17; pts.push([256 + s * (90 + Math.cos(a) * 140 + (k % 2 ? 22 : 0)), 470 + Math.sin(a) * 250 + r() * 10]); }
      pts.push([256 + s * 80, 760]); sp(ctx, pts); fillStroke(ctx, '#0E0C12', 5);
    }
  }
  if (pose === 'crouch') {
    // L accroupi : torse, genoux remontés devant
    sp(ctx, [[176, 482], [336, 482], [330, 660], [182, 660]]); fillStroke(ctx, o.top);
    ctx.beginPath(); ctx.arc(256, 482, 30, 0, Math.PI); fillStroke(ctx, c.skin, 4);
    for (const x of [214, 298]) { rr(ctx, x - 44, 560, 88, 230, 40); fillStroke(ctx, o.pants, 5); ctx.beginPath(); ctx.ellipse(x, 800, 40, 16, 0, 0, Math.PI * 2); fillStroke(ctx, c.skin, 4); }
    limb(ctx, 182, 492, 200, 600, 34, o.top); limb(ctx, 330, 492, 300, 560, 34, o.top);
    ctx.beginPath(); ctx.arc(204, 604, 22, 0, Math.PI * 2); fillStroke(ctx, c.skin, 5);
    limb(ctx, 300, 560, 300, 470, 30, o.top);
    return;
  }
  // jambes
  if (o.dress) {
    // kimono long
    sp(ctx, [[180, 700], [332, 700], [346, 990], [166, 990]]);
    if (c.outfit === 'koyuki') {
      const g = ctx.createLinearGradient(0, 700, 0, 990); g.addColorStop(0, o.top); g.addColorStop(1, o.pants);
      fillStroke(ctx, g);
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(190 + (i * 53) % 150, 760 + i * 26, 13, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    } else fillStroke(ctx, o.pants);
    for (const x of [222, 290]) { if (c.barefoot) { ctx.beginPath(); ctx.ellipse(x, 998, 25, 13, 0, 0, 7); fillStroke(ctx, c.skin, 4); } else { rr(ctx, x - 22, 984, 44, 22, 8); fillStroke(ctx, '#3A2E2A', 4); } }
  } else if (o.hakama || c.outfit === 'akaza') {
    sp(ctx, [[186, 700], [326, 700], [350, 975], [262, 975], [256, 820], [250, 975], [162, 975]]);
    fillStroke(ctx, o.pants);
    if (c.outfit === 'akaza') {
      // chevilles et pieds nus avec lignes
      for (const x of [206, 306]) {
        limb(ctx, x, 960, x, 996, 30, skin);
        bands(ctx, x, 960, x, 996, 30, 1, '#2B47A8', 0.5, 0.5);
        ctx.beginPath(); ctx.ellipse(x, 1002, 24, 10, 0, 0, Math.PI * 2); fillStroke(ctx, skin, 4);
      }
    } else {
      for (const x of [206, 306]) { if (c.pegLeg && x === 306) { rr(ctx, x - 40, 930, 90, 80, 2); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fill(); ctx.restore(); limb(ctx, x, 900, x, 998, 18, '#9A6A3E'); continue; } rr(ctx, x - 24, 976, 48, 24, 8); fillStroke(ctx, '#2A2426', 4); }
    }
  } else if (o.kit) {
    for (const x of [220, 292]) {
      limb(ctx, x, 800, x, 900, 34, skin);
      limb(ctx, x, 900, x, legY1, 36, o.socks);
      rr(ctx, x - 24, legY1 - 8, 48, 26, 9); fillStroke(ctx, '#18181E', 4);
    }
    sp(ctx, [[178, 700], [334, 700], [340, 820], [262, 820], [256, 780], [250, 820], [172, 820]]); fillStroke(ctx, o.pants);
  } else {
    for (const x of [220, 292]) {
      limb(ctx, x, legY0, x, legY1, 40, o.pants);
      if (o.zip) { rr(ctx, x - 22, legY1 - 90, 44, 70, 6); fillStroke(ctx, '#E8E4DA', 4); }
      if (c.barefoot) { ctx.beginPath(); ctx.ellipse(x, legY1 + 4, 26, 13, 0, 0, Math.PI * 2); fillStroke(ctx, c.skin, 4); }
      else { rr(ctx, x - 24, legY1 - 8, 48, 26, 9); fillStroke(ctx, c.outfit === 'muzan' ? '#0B0B0E' : '#2A2426', 4); }
      if (['slayer', 'tanjiro', 'rengoku', 'zenitsuO', 'tengenO'].includes(c.outfit)) { rr(ctx, x - 22, legY1 - 70, 44, 64, 6); fillStroke(ctx, '#F2F0EA', 4); }
      if (o.boots) { rr(ctx, x - 24, 862, 48, 146, 10); fillStroke(ctx, o.boots, 5); }
      if (o.scout) { ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = o.belt; [760, 806].forEach(y => { ctx.beginPath(); ctx.moveTo(x - 21, y); ctx.lineTo(x + 21, y + 6); ctx.stroke(); }); ctx.restore(); }
    }
  }
  if (o.stripes) { ctx.save(); ctx.strokeStyle = o.stripes; ctx.lineWidth = 6; for (const x of [220, 292]) for (let y = 840; y < 975; y += 20) { ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.stroke(); } ctx.restore(); }
  if (o.skirt) { sp(ctx, [[180, 690], [332, 690], [356, 830], [156, 830]]); fillStroke(ctx, o.skirt); }
  // bras arrière (dessinés avant le torse)
  const drawArm = (sh, hand, isL) => {
    if ((c.noArm && isL) || (c.noArmR && !isL)) { if (o.sideL) { sp(ctx, [[sh[0] + 14, sh[1] - 10], [sh[0] - 22, sh[1] - 2], [sh[0] - 40, sh[1] + 150], [sh[0] - 20, sh[1] + 162], [sh[0] - 2, sh[1] + 146], [sh[0] + 14, sh[1] + 60]]); fillStroke(ctx, sideFill(isL), 5); return; } ctx.beginPath(); ctx.ellipse(sh[0], sh[1] + 20, 22, 30, 0, 0, 7); fillStroke(ctx, armFill, 5); return; }
    limb(ctx, sh[0], sh[1], hand[0], hand[1], 34, armFill);
    if (c.metalArm && !isL) {
      // bras gauche (à droite de l'image) mécanique
      const mx = sh[0] + (hand[0] - sh[0]) * 0.5, my = sh[1] + (hand[1] - sh[1]) * 0.5;
      limb(ctx, mx, my, hand[0], hand[1], 36, '#6E7078');
      ctx.beginPath(); ctx.arc(hand[0], hand[1], 24, 0, Math.PI * 2); fillStroke(ctx, '#7E8088', 5);
      ctx.beginPath(); ctx.arc(hand[0], hand[1], 8, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
      return;
    }
    if (o.sleeves === 'none') { limb(ctx, sh[0], sh[1], hand[0], hand[1], o.thin ? 26 : 32, skin); }
    else if (o.sleeves === 'short' || o.bare) {
      // avant-bras nu
      const mx = sh[0] + (hand[0] - sh[0]) * 0.42, my = sh[1] + (hand[1] - sh[1]) * 0.42;
      limb(ctx, mx, my, hand[0], hand[1], 30, skin);
      if (c.marks === 'crim') bands(ctx, mx, my, hand[0], hand[1], 30, 3, '#1F2238', 0.25, 0.75);
      if (c.marks === 'akaza') { limb(ctx, sh[0], sh[1], mx, my, 34, skin); bands(ctx, sh[0], sh[1], hand[0], hand[1], 32, 5, '#2B47A8', 0.15, 0.85); }
    }
    if (o.sleeves === 'kimono') {
      // manche large
      const mx = sh[0] + (hand[0] - sh[0]) * 0.75, my = sh[1] + (hand[1] - sh[1]) * 0.75;
      sp(ctx, [[sh[0], sh[1] - 10], [mx + (isL ? -26 : 26), my - 8], [mx + (isL ? -26 : 26), my + 42], [sh[0] + (isL ? 20 : -20), sh[1] + 70]]);
      fillStroke(ctx, sideFill(isL), 5);
      if (o.obaStripes) { ctx.save(); ctx.clip(); ctx.strokeStyle = '#1A1922'; ctx.lineWidth = 8; const vx = mx - sh[0], vy = my - sh[1], L = Math.hypot(vx, vy) || 1; for (let k = -4; k < 6; k++) { const ox = -vy / L * k * 17, oy = vx / L * k * 17; ctx.beginPath(); ctx.moveTo(sh[0] + ox - vx, sh[1] + oy - vy); ctx.lineTo(mx + ox + vx, my + oy + vy); ctx.stroke(); } ctx.restore(); }
    }
    ctx.beginPath(); ctx.arc(hand[0], hand[1], 22, 0, Math.PI * 2); fillStroke(ctx, skin, 5);
    if (c.marks === 'akaza') { ctx.save(); ctx.strokeStyle = '#2B47A8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hand[0] - 14, hand[1] - 6); ctx.lineTo(hand[0] + 14, hand[1] - 6); ctx.stroke(); ctx.restore(); }
  };
  const handsFront = ['pray', 'hold', 'cover', 'chest', 'sword', 'fists', 'guard', 'hug'].includes(pose);
  if (!handsFront) { drawArm(shL, p.L, true); drawArm(shR, p.R, false); }
  // haori (derrière les bras ? -> par-dessus le torse, sur les côtés)
  // torse
  if (o.thin) {
    sp(ctx, [[184, 482], [328, 482], [318, 712], [194, 712]]); fillStroke(ctx, skin);
    ctx.save(); ctx.strokeStyle = 'rgba(40,40,40,0.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    if (o.fur) { [[230, 600, 282, 600], [232, 650, 280, 650], [256, 560, 256, 690]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); }
    else for (let k = 0; k < 4; k++) for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256 + s2 * 12, 540 + k * 30); ctx.quadraticCurveTo(256 + s2 * 50, 530 + k * 30, 256 + s2 * 62, 552 + k * 30); ctx.stroke(); }
    ctx.restore();
    if (c.spots) { ctx.save(); ctx.fillStyle = 'rgba(30,40,30,0.55)'; [[214, 520, 12], [300, 560, 16], [230, 640, 10], [290, 668, 13], [206, 590, 8]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }); ctx.restore(); }
    if (o.fur) { const pts = []; for (let k = 0; k <= 12; k++) pts.push([180 + k * 12.7, 700 + (k % 2 ? 60 : 30)]); sp(ctx, [[180, 690], [332, 690], ...pts.reverse()]); fillStroke(ctx, '#7A6A50', 4); }
    else { rr(ctx, 186, 692, 140, 26, 6); fillStroke(ctx, o.belt, 5); }
  } else if (o.bare) {
    sp(ctx, [[176, 482], [336, 482], [330, 712], [182, 712]]); fillStroke(ctx, skin);
    // tatouages du torse
    ctx.save(); ctx.strokeStyle = '#2B47A8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    [[548, 0.5], [588, 0.7], [628, 0.8], [668, 0.9]].forEach(([y, k]) => { ctx.beginPath(); ctx.moveTo(256 - 70 * k, y); ctx.lineTo(256 + 70 * k, y); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(256, 500); ctx.lineTo(256, 530); ctx.stroke();
    ctx.restore();
    // gilet ouvert sans manches
    sp(ctx, [[172, 482], [226, 482], [214, 720], [168, 720]]); fillStroke(ctx, o.top);
    sp(ctx, [[286, 482], [340, 482], [344, 720], [298, 720]]); fillStroke(ctx, o.top);
    ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(222, 486); ctx.lineTo(211, 716); ctx.moveTo(290, 486); ctx.lineTo(301, 716); ctx.stroke(); ctx.restore();
    rr(ctx, 176, 700, 160, 26, 6); fillStroke(ctx, o.belt, 5);
  } else {
    sp(ctx, [[174, 482], [338, 482], [334, 722], [178, 722]]);
    if (o.haori === 'check') {
      fillStroke(ctx, o.top);
    } else fillStroke(ctx, o.top);
    // col en V
    if (o.scout) {
      if (!o.ug) {
        sp(ctx, [[170, 478], [230, 478], [224, 606], [172, 606]]); fillStroke(ctx, o.trim, 5);
        sp(ctx, [[282, 478], [342, 478], [340, 606], [288, 606]]); fillStroke(ctx, o.trim, 5);
        if (c.outfit === 'scout') { ctx.save(); wingsEmblem(ctx, 312, 540, 0.32); ctx.restore(); }
      }
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 16;
      const straps = [[200, 486, 238, 692], [312, 486, 274, 692], [182, 566, 330, 566]];
      straps.forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
      ctx.strokeStyle = o.belt; ctx.lineWidth = 10; straps.forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); });
      ctx.restore();
      if (c.cravat) { sp(ctx, [[236, 470], [276, 470], [288, 520], [256, 566], [224, 520]]); fillStroke(ctx, '#F8F8F4', 4); ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(256, 480); ctx.lineTo(256, 556); ctx.moveTo(240, 500); ctx.lineTo(250, 540); ctx.moveTo(272, 500); ctx.lineTo(262, 540); ctx.stroke(); ctx.restore(); }
      if (c.cravatB) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(240, 480); ctx.lineTo(256, 520); ctx.lineTo(272, 480); ctx.stroke(); ctx.restore(); ctx.beginPath(); ctx.arc(256, 524, 12, 0, 7); fillStroke(ctx, '#2AA86A', 4); }
    } else if (o.suit) {
      sp(ctx, [[230, 482], [282, 482], [256, 560]]); fillStroke(ctx, '#F2F2F2', 4);
      sp(ctx, [[250, 500], [262, 500], [266, 580], [256, 596], [246, 580]]); fillStroke(ctx, o.tie || '#9B1B2A', 3);
      ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(226, 484); ctx.lineTo(248, 620); ctx.moveTo(286, 484); ctx.lineTo(264, 620); ctx.stroke(); ctx.restore();
    } else if (o.tee) {
      ctx.beginPath(); ctx.arc(256, 482, 30, 0, Math.PI); fillStroke(ctx, c.skin, 4);
      if (o.buttons) [540, 590, 640, 690].forEach(y => { ctx.beginPath(); ctx.arc(256, y, 6, 0, Math.PI * 2); fillStroke(ctx, '#FFFFFF', 3); });
      ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(206, 600); ctx.quadraticCurveTo(232, 640, 220, 700); ctx.moveTo(306, 590); ctx.quadraticCurveTo(286, 640, 296, 700); ctx.stroke(); ctx.restore();
    } else if (o.zip) {
      if (o.shoulders) { sp(ctx, [[174, 482], [338, 482], [336, 540], [176, 540]]); fillStroke(ctx, o.shoulders, 5); }
      if (o.vest) { ctx.save(); for (const s of [-1, 1]) { rr(ctx, 256 + s * 46 - 26, 560, 52, 44, 6); fillStroke(ctx, o.trim, 4); rr(ctx, 256 + s * 46 - 26, 620, 52, 44, 6); fillStroke(ctx, o.trim, 4); } ctx.restore(); }
      rr(ctx, 206, 462, 100, 34, 10); fillStroke(ctx, o.vest ? o.top : o.top, 5);
      ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(256, 470); ctx.lineTo(256, 720); ctx.stroke(); ctx.restore();
      if (o.strap) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(196, 486); ctx.lineTo(330, 700); ctx.stroke(); ctx.strokeStyle = '#B8BCC8'; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
    } else if (o.ryuk) {
      sp(ctx, [[226, 482], [286, 482], [256, 540]]); fillStroke(ctx, c.skin, 4);
      ctx.save(); ctx.strokeStyle = '#3E3A48'; ctx.lineWidth = 4; [560, 600, 640].forEach(y => { ctx.beginPath(); ctx.moveTo(190, y); ctx.lineTo(322, y + 10); ctx.stroke(); }); ctx.restore();
    } else if (['slayer', 'tanjiro', 'rengoku', 'zenitsuO', 'tengenO'].includes(c.outfit) || o.uniform) {
      sp(ctx, [[226, 482], [286, 482], [256, 512]]); fillStroke(ctx, '#2B2C36', 4);
      [540, 590, 640].forEach(y => { ctx.beginPath(); ctx.arc(256, y, 7, 0, Math.PI * 2); fillStroke(ctx, o.trim, 3); });
    } else {
      ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(214, 484); ctx.lineTo(262, 610); ctx.moveTo(298, 484); ctx.lineTo(250, 610); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(214, 484); ctx.lineTo(262, 610); ctx.moveTo(298, 484); ctx.lineTo(250, 610); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    }
    if (o.suitLines) { ctx.save(); ctx.strokeStyle = o.suitLines; ctx.lineWidth = 7; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256 + s2 * 78, 486); ctx.lineTo(256 + s2 * 70, 720); ctx.stroke(); } ctx.restore(); }
    if (o.kit || o.suitLines) { ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(256, 482, 32, 0, Math.PI); ctx.stroke(); ctx.restore(); }
    if (c.num) { ctx.save(); ctx.font = `900 ${c.num.length > 2 ? 70 : 96}px Mont, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(c.num, 256, 610); ctx.fillStyle = o.numC || '#FFF'; ctx.fillText(c.num, 256, 610); ctx.restore(); }
    if (c.rose) { ctx.save(); ctx.fillStyle = '#2A6AE0'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(232 + Math.cos(k * 1.26) * 12, 452 + Math.sin(k * 1.26) * 12, 10, 0, 7); ctx.fill(); } ctx.restore(); }
    if (o.haori) {
      // pans du haori sur les côtés
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? 166 : 300;
        sp(ctx, [[x0, 478], [x0 + 46, 478], [x0 + 46 + s * 6, 770], [x0 + s * 6, 770]]);
        if (o.haori === 'check') {
          ctx.save(); ctx.clip();
          for (let yy = 470; yy < 780; yy += 22) for (let xx = x0 - 10; xx < x0 + 60; xx += 22) {
            ctx.fillStyle = ((Math.floor(yy / 22) + Math.floor(xx / 22)) % 2) ? '#1E8A63' : '#141416'; ctx.fillRect(xx, yy, 22, 22);
          }
          ctx.restore(); fillStroke(ctx, null);
        } else if (o.sideL) {
          fillStroke(ctx, sideFill(s < 0), 5);
          if (o.sideL === 'bfly') { ctx.save(); ctx.clip(); wingVeins(ctx, x0 - 4, 478, 56, 292, s); ctx.restore(); }
          if (o.kaiTri) { ctx.save(); ctx.clip(); ctx.fillStyle = '#8AB4E8'; for (let yy = 500; yy < 780; yy += 44) for (let xx = x0 - 6; xx < x0 + 60; xx += 30) { sp(ctx, [[xx, yy], [xx + 12, yy + 20], [xx + 24, yy]]); ctx.fill(); } ctx.restore(); }
          if (o.obaStripes) { ctx.save(); ctx.clip(); ctx.fillStyle = '#1A1922'; for (let k = 0; k < 4; k++) ctx.fillRect(x0 - 2 + k * 16, 470, 8, 310); ctx.restore(); }
          if (o.waves) { ctx.save(); ctx.clip(); ctx.strokeStyle = '#F2F6FA'; ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x0 + 23, 520 + k * 48, 20, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(x0 + 23, 520 + k * 48, 10, Math.PI, 0); ctx.stroke(); } ctx.restore(); }
        } else if (o.haori === 'tri') {
          fillStroke(ctx, o.triC || '#F2A020');
          ctx.save(); sp(ctx, [[x0, 478], [x0 + 46, 478], [x0 + 46 + s * 6, 770], [x0 + s * 6, 770]]); ctx.clip(); ctx.fillStyle = '#FFF4DC';
          for (let yy = 490; yy < 780; yy += 34) for (let xx = x0 - 10; xx < x0 + 60; xx += 24) { sp(ctx, [[xx, yy + 18], [xx + 12, yy], [xx + 24, yy + 18]]); ctx.fill(); }
          ctx.restore(); fillStroke(ctx, null, 5);
        } else {
          fillStroke(ctx, '#F4F1EA');
          ctx.save(); sp(ctx, [[x0, 478], [x0 + 46, 478], [x0 + 46 + s * 6, 770], [x0 + s * 6, 770]]); ctx.clip();
          ctx.fillStyle = '#E5461F';
          for (let k = 0; k < 4; k++) { const bx = x0 - 6 + k * 16; sp(ctx, [[bx, 772], [bx + 8, 700 + (k % 2) * 20], [bx + 18, 772]]); ctx.fill(); }
          ctx.fillStyle = '#F4A21F';
          for (let k = 0; k < 4; k++) { const bx = x0 - 2 + k * 16; sp(ctx, [[bx, 772], [bx + 6, 730 + (k % 2) * 14], [bx + 12, 772]]); ctx.fill(); }
          ctx.restore();
        }
      }
    }
    if (o.oiran) {
      sp(ctx, [[216, 482], [296, 482], [256, 580]]); fillStroke(ctx, c.skin, 4);
      ctx.save(); ctx.strokeStyle = '#E05A9A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(212, 484); ctx.lineTo(256, 590); ctx.lineTo(300, 484); ctx.stroke(); ctx.restore();
      rr(ctx, 172, 620, 168, 80, 10); fillStroke(ctx, '#F2A8C8', 5);
      ctx.save(); ctx.strokeStyle = '#B83A7A'; ctx.lineWidth = 4; [640, 660, 680].forEach(y => { ctx.beginPath(); ctx.moveTo(176, y); ctx.lineTo(336, y); ctx.stroke(); }); ctx.restore();
    } else if (o.belt) { rr(ctx, 176, 690, 160, 28, 6); fillStroke(ctx, o.belt, 5); }
    if (o.plate) {
      // épaulières et plastron
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s * 86, 500, 46, 30, s * 0.3, 0, Math.PI * 2); fillStroke(ctx, o.trim, 5); }
      sp(ctx, [[204, 540], [308, 540], [300, 640], [256, 662], [212, 640]]); fillStroke(ctx, o.trim, 4);
      if (c.behelit) { ctx.beginPath(); ctx.moveTo(240, 482); ctx.lineTo(256, 560); ctx.lineTo(272, 482); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(256, 572, 12, 15, 0, 0, Math.PI * 2); fillStroke(ctx, '#C0202A', 3); }
    }
    if (o.ryuk) {
      ctx.beginPath(); ctx.arc(256, 704, 22, 0, Math.PI * 2); fillStroke(ctx, '#E8E4DA', 4);
      ctx.fillStyle = INK; [[248, 700], [264, 700]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); });
      // plumes noires sur les épaules
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const x = 256 + s * (60 + k * 22); sp(ctx, [[x - 18, 470], [x + s * 40, 520 + k * 6], [x + 18, 476]]); fillStroke(ctx, '#0E0C12', 4); }
      // chaîne
      ctx.save(); ctx.strokeStyle = '#8A8696'; ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(300 + k * 9, 720 + k * 14, 7, 10, 0.4, 0, Math.PI * 2); ctx.stroke(); } ctx.restore();
    }
    if (c.outfit === 'koyuki') { ctx.save(); ctx.strokeStyle = '#D9384A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(180, 704); ctx.lineTo(332, 704); ctx.stroke(); ctx.restore(); }
  }
  if (c.bodyMouths) { for (const [x, y, a, k] of [[216, 560, 0.3, 1], [300, 610, -0.4, 1.1], [226, 668, -0.2, 0.9], [160, 600, 1.2, 0.7], [352, 590, -1.2, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, -26, 34, 0); ctx.quadraticCurveTo(0, 26, -34, 0); fillStroke(ctx, '#8A0A1A', 4); ctx.fillStyle = '#FFF'; for (let t = -20; t <= 20; t += 10) { ctx.beginPath(); ctx.moveTo(t - 5, -9); ctx.lineTo(t + 5, -9); ctx.lineTo(t, 4); ctx.fill(); } ctx.restore(); } }
  if (o.clouds) {
    const cloud = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); for (const [a, b, r] of [[-18, 4, 16], [0, -8, 20], [20, 2, 16], [2, 10, 16]]) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, 7); } ctx.fillStyle = '#F4F2F0'; ctx.fill(); ctx.scale(0.82, 0.78); ctx.beginPath(); for (const [a, b, r] of [[-18, 4, 16], [0, -8, 20], [20, 2, 16], [2, 10, 16]]) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, 7); } ctx.fillStyle = '#C8141E'; ctx.fill(); ctx.restore(); };
    [[214, 560, 1.1], [300, 650, 1.2], [210, 800, 1.3], [306, 900, 1.2]].forEach(([x, y, k]) => cloud(x, y, k));
  }
  if (o.collar) { sp(ctx, [[196, 500], [206, 420], [306, 420], [316, 500]]); fillStroke(ctx, o.top, 5); }
  if (c.outfit === 'tanjiro' && pose !== 'sword') { limb(ctx, 330, 700, 400, 760, 16, '#1A1A1E'); rr(ctx, 318, 688, 20, 30, 4); fillStroke(ctx, '#C9A23C', 4); }
  if (c.odm && pose !== 'crouch') {
    for (const s2 of [-1, 1]) { const x0 = s2 < 0 ? 116 : 346; rr(ctx, x0, 672, 50, 108, 14); fillStroke(ctx, '#8A8E98', 5); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 14, 684); ctx.lineTo(x0 + 14, 766); ctx.stroke(); ctx.restore(); }
    rr(ctx, 222, 700, 68, 30, 6); fillStroke(ctx, '#6A6E78', 4);
  }
  if (handsFront) { drawArm(shL, p.L, true); drawArm(shR, p.R, false); }
  if (c.blades || c.knife) {
    const hands = c.knife ? [[shR, p.R, false]] : [[shL, p.L, true], [shR, p.R, false]];
    for (const [sh, h, isL] of hands) {
      if ((c.noArm && isL) || (c.noArmR && !isL)) continue;
      let dx = h[0] - sh[0], dy = h[1] - sh[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const len = c.knife ? 80 : 230, w2 = c.knife ? 9 : 11, nx = -dy, ny = dx;
      const x0 = h[0] + dx * 18, y0 = h[1] + dy * 18;
      sp(ctx, [[x0 + nx * w2, y0 + ny * w2], [x0 + dx * len + nx * w2 * 0.6, y0 + dy * len + ny * w2 * 0.6], [x0 + dx * (len + 26), y0 + dy * (len + 26)], [x0 - nx * w2, y0 - ny * w2]]);
      ctx.save(); ctx.shadowColor = '#BFE8FF'; ctx.shadowBlur = 8; fillStroke(ctx, '#DCE4EE', 4); ctx.restore();
      ctx.beginPath(); ctx.arc(h[0], h[1], 20, 0, 7); fillStroke(ctx, c.skin, 5);
    }
  }
  if (c.magatama) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(256, 470, 54, 0.15, Math.PI - 0.15); ctx.stroke(); ctx.restore(); for (let k = 0; k < 5; k++) { const a = Math.PI * (0.14 + k * 0.18); ctx.beginPath(); ctx.arc(256 + Math.cos(a) * 54, 472 + Math.sin(a) * 54, 11, 0, 7); fillStroke(ctx, k % 2 ? '#F2F0EA' : '#3AA8A0', 4); } }
  if (c.beads) { for (let k = 0; k < 9; k++) { const a = Math.PI * (0.08 + k * 0.105); ctx.beginPath(); ctx.arc(256 + Math.cos(a) * 66, 494 + Math.sin(a) * 84, 13, 0, 7); fillStroke(ctx, '#B83A2E', 4); } }
  if (c.fans) {
    for (const h of [p.L, p.R]) { const s2 = h[0] < 256 ? -1 : 1; ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(s2 * 0.25);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 108, -Math.PI * 0.86, -Math.PI * 0.14); ctx.closePath(); fillStroke(ctx, '#E8C050', 5);
      ctx.beginPath(); ctx.arc(0, 0, 92, -Math.PI * 0.86, -Math.PI * 0.14); ctx.lineWidth = 5; ctx.strokeStyle = '#FFF4C8'; ctx.stroke();
      ctx.strokeStyle = '#7A5A1A'; ctx.lineWidth = 3; for (let k = 0; k <= 6; k++) { const a = -Math.PI * (0.86 - k * 0.12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 106, Math.sin(a) * 106); ctx.stroke(); }
      for (const a of [-0.65, -0.35]) { ctx.beginPath(); ctx.arc(Math.cos(Math.PI * a) * 66, Math.sin(Math.PI * a) * 66, 14, 0, 7); fillStroke(ctx, '#F08AB0', 3); }
      ctx.restore(); ctx.beginPath(); ctx.arc(h[0], h[1], 20, 0, 7); fillStroke(ctx, c.skin, 5); }
  }
  if (c.sickles || c.sickle1) {
    const hs = c.sickle1 ? [p.R] : [p.L, p.R];
    for (const h of hs) { const s2 = h[0] < 256 ? -1 : 1;
      limb(ctx, h[0], h[1] + 10, h[0] + s2 * 6, h[1] - 70, 12, c.sickle1 ? '#5A4030' : '#7A0A14');
      ctx.beginPath(); ctx.moveTo(h[0] + s2 * 6, h[1] - 70); ctx.bezierCurveTo(h[0] + s2 * 120, h[1] - 130, h[0] + s2 * 150, h[1] - 10, h[0] + s2 * 90, h[1] + 40);
      ctx.bezierCurveTo(h[0] + s2 * 110, h[1] - 20, h[0] + s2 * 80, h[1] - 80, h[0] + s2 * 6, h[1] - 56); ctx.closePath();
      if (!c.sickle1) { ctx.save(); ctx.shadowColor = '#FF2030'; ctx.shadowBlur = 16; fillStroke(ctx, '#D01828', 5); ctx.restore(); } else fillStroke(ctx, '#A8ACB4', 5);
    }
  }
  if (pose === 'blade' || pose === 'raise') {
    const [hx, hy] = p.R, tx = pose === 'blade' ? 496 : 486, ty = pose === 'blade' ? 236 : 60;
    let dx = tx - hx, dy = ty - hy; const L = Math.hypot(dx, dy); dx /= L; dy /= L; const nx = -dy, ny = dx;
    limb(ctx, hx - dx * 34, hy - dy * 34, hx + dx * 30, hy + dy * 30, 15, '#2A2228');
    const bl = c.brokenSword ? L * 0.45 : L, a = 30;
    if (c.ribbonSword) { // lame souple comme un ruban
      const P = []; const n = 40; for (let i = 0; i <= n; i++) { const t = i / n, a2 = 26 + t * (L - 26), w = Math.sin(t * 9) * 34 * t; P.push([hx + dx * a2 + nx * w, hy + dy * a2 + ny * w]); }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [lw, col] of [[22, INK], [13, '#F7A8CC'], [4, '#FFF0F6']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }
      limb(ctx, hx + dx * a - nx * 18, hy + dy * a - ny * 18, hx + dx * a + nx * 18, hy + dy * a + ny * 18, 12, '#8ACB6A');
      ctx.beginPath(); ctx.arc(hx, hy, 22, 0, Math.PI * 2); fillStroke(ctx, skin, 5); return;
    }
    if (c.stinger) {
      limb(ctx, hx + dx * a, hy + dy * a, hx + dx * bl * 0.86, hy + dy * bl * 0.86, 8, c.swordColor);
      sp(ctx, [[hx + dx * bl * 0.84 + nx * 11, hy + dy * bl * 0.84 + ny * 11], [hx + dx * bl, hy + dy * bl], [hx + dx * bl * 0.84 - nx * 11, hy + dy * bl * 0.84 - ny * 11]]); fillStroke(ctx, '#B07AF0', 4);
      limb(ctx, hx + dx * a - nx * 20, hy + dy * a - ny * 20, hx + dx * a + nx * 20, hy + dy * a + ny * 20, 12, '#8AE0D0');
      ctx.beginPath(); ctx.arc(hx, hy, 22, 0, Math.PI * 2); fillStroke(ctx, skin, 5); return;
    }
    sp(ctx, [[hx + dx * a + nx * 9, hy + dy * a + ny * 9], [hx + dx * bl * 0.93 + nx * 8, hy + dy * bl * 0.93 + ny * 8], [hx + dx * bl, hy + dy * bl], [hx + dx * a - nx * 9, hy + dy * a - ny * 9]]);
    ctx.save(); ctx.shadowColor = c.swordColor || '#BFE8FF'; ctx.shadowBlur = 10; fillStroke(ctx, c.swordColor || '#3A3E48', 5); ctx.restore();
    limb(ctx, hx + dx * a - nx * 22, hy + dy * a - ny * 22, hx + dx * a + nx * 22, hy + dy * a + ny * 22, 12, '#C9A23C');
    ctx.beginPath(); ctx.arc(hx, hy, 22, 0, Math.PI * 2); fillStroke(ctx, skin, 5);
  }
  if (c.cane && ['down', 'fist'].includes(pose)) { const [hx, hy] = p.R; limb(ctx, hx + 6, hy - 60, hx + 14, 1000, 13, '#8A5A34'); ctx.beginPath(); ctx.arc(hx, hy, 22, 0, 7); fillStroke(ctx, skin, 5); }
  if (pose === 'sword') {
    // sabre tenu verticalement devant
    limb(ctx, 315, 560, 315, 470, 16, '#2A2228');
    if (c.bigSword) { rr(ctx, 280, 60, 70, 410, 8); fillStroke(ctx, '#5A5C64', 6); }
    else if (c.brokenSword) { sp(ctx, [[307, 470], [323, 470], [321, 330], [314, 346], [308, 316]]); fillStroke(ctx, c.swordColor, 5); }
    else { sp(ctx, [[307, 470], [323, 470], [318, 120], [312, 100]]); fillStroke(ctx, c.swordColor || (c.outfit === 'rengoku' ? '#F2A23A' : '#2A2D33'), 5); }
    rr(ctx, 290, 462, 50, 14, 6); fillStroke(ctx, '#C9A23C', 4);
  }
}

// écusson du Bataillon d'exploration : ailes blanche et bleue sur un bouclier
export function wingsEmblem(ctx, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
  const shield = () => { ctx.beginPath(); ctx.moveTo(-80, -90); ctx.lineTo(80, -90); ctx.lineTo(80, 30); ctx.quadraticCurveTo(70, 90, 0, 110); ctx.quadraticCurveTo(-70, 90, -80, 30); ctx.closePath(); };
  shield(); ctx.fillStyle = '#E8E2D0'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); shield(); ctx.clip();
  const wing = (s, col) => { ctx.beginPath(); ctx.moveTo(s * 4, 96); ctx.lineTo(s * 4, -74); for (let i = 0; i < 5; i++) { ctx.lineTo(s * (80 - i * 9), -62 + i * 34); ctx.lineTo(s * (46 - i * 7), -44 + i * 34); } ctx.lineTo(s * 16, 96); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); };
  wing(-1, '#FFFFFF'); wing(1, '#2A4A9A');
  ctx.restore(); ctx.restore();
}
export function brandMark(ctx, x, y, k = 1, color = '#E0101C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowColor = color; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 46);
  ctx.moveTo(0, -10); ctx.quadraticCurveTo(-30, -20, -34, -52); ctx.moveTo(0, -10); ctx.quadraticCurveTo(30, -20, 34, -52);
  ctx.moveTo(-14, 20); ctx.lineTo(14, 20); ctx.stroke(); ctx.restore();
}
// ours, sanglier, vache (en habit de marié)
function animalHead(ctx, c, expr) {
  const k = c.animal, f = c.skin, d = c.hairDark, el = (x, y, rx, ry, col, lw = 6, r = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, 7); fillStroke(ctx, col, lw); };
  for (const s of [-1, 1]) {
    if (k === 'bear') { el(256 + s * 128, 130, 54, 54, f, 8); el(256 + s * 128, 134, 28, 28, '#D8A878', 5); }
    if (k === 'boar') { sp(ctx, [[256 + s * 80, 130], [256 + s * 176, 40], [256 + s * 168, 180]]); fillStroke(ctx, f, 8); }
    if (k === 'cow') { sp(ctx, [[256 + s * 92, 130], [256 + s * 150, 96], [256 + s * 156, 20], [256 + s * 190, 90], [256 + s * 150, 160]]); fillStroke(ctx, '#E8DCB8', 7); el(256 + s * 186, 206, 58, 28, f, 7, s * 0.35); el(256 + s * 186, 208, 32, 14, '#F2B0B4', 4, s * 0.35); }
  }
  el(256, 256, 172, 170, f, 9);
  if (k === 'cow') { ctx.save(); ctx.beginPath(); ctx.ellipse(256, 256, 168, 166, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#2A262C'; ctx.beginPath(); ctx.ellipse(356, 200, 78, 92, 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(120, 330, 40, 50, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (k === 'boar') { for (let i = -2; i <= 2; i++) { sp(ctx, [[256 + i * 26 - 16, 106], [256 + i * 30, 50 + Math.abs(i) * 14], [256 + i * 26 + 16, 106]]); fillStroke(ctx, d, 5); } }
  for (const s of [-1, 1]) { el(256 + s * 66, 224, 25, 28, '#FFFFFF', 5); ctx.beginPath(); ctx.arc(256 + s * 62, 228, 14, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(256 + s * 62 - 5, 221, 5, 0, 7); ctx.fillStyle = '#FFF'; ctx.fill(); }
  if (k === 'bear') { el(256, 326, 78, 60, '#E0B88C', 6); el(256, 298, 27, 19, INK, 2); }
  else { el(256, 326, k === 'cow' ? 104 : 74, 58, k === 'cow' ? '#F2B0B4' : '#C89A90', 7); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s * 32, 316, 11, 16, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); } }
  if (k === 'boar') for (const s of [-1, 1]) { sp(ctx, [[256 + s * 58, 362], [256 + s * 92, 356], [256 + s * 98, 296]]); fillStroke(ctx, '#FFF8E8', 5); }
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(256, 338, 26, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); ctx.fillStyle = 'rgba(240,110,130,0.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s * 122, 290, 26, 14, 0, 0, 7); ctx.fill(); } ctx.restore();
}
// ---------------------------------------------------------------- API
const cache = new Map();
// Kaburamaru : tête de serpent blanc (regarde vers la droite) + version autour du cou
export function kabuHead(ctx, x, y, k = 1, dir = 1, open = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k); ctx.lineJoin = 'round';
  ctx.strokeStyle = '#E03048'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(48, 10); ctx.lineTo(74, 12); ctx.lineTo(86, 4); ctx.moveTo(74, 12); ctx.lineTo(86, 20); ctx.stroke();
  if (open) { ctx.beginPath(); ctx.moveTo(-10, 14); ctx.quadraticCurveTo(24, 40, 50, 36); ctx.lineTo(20, 10); ctx.closePath(); fillStroke(ctx, '#C8405A', 5); }
  ctx.beginPath(); ctx.moveTo(-34, -14); ctx.bezierCurveTo(-14, -40, 34, -34, 54, 0); ctx.quadraticCurveTo(58, 14, 40, 18); ctx.bezierCurveTo(10, 26, -20, 28, -36, 16); ctx.closePath(); fillStroke(ctx, '#FBFAF8', 6);
  ctx.beginPath(); ctx.arc(16, -8, 9, 0, 7); fillStroke(ctx, '#F0506E', 4); ctx.beginPath(); ctx.ellipse(17, -8, 2.6, 7, 0, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, 14); ctx.quadraticCurveTo(30, 16, 48, 8); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
}
export function snakeStroke(ctx, path, w = 34) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, col] of [[w, INK], [w - 11, '#FBFAF8']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); path(ctx); ctx.stroke(); }
  ctx.setLineDash([3, 15]); ctx.lineCap = 'butt'; ctx.lineWidth = w - 16; ctx.strokeStyle = 'rgba(150,150,180,0.35)'; ctx.beginPath(); path(ctx); ctx.stroke(); ctx.restore();
}
function kabuNeck(ctx, back) {
  if (back) { snakeStroke(ctx, g => { g.moveTo(150, 486); g.quadraticCurveTo(256, 440, 362, 486); }, 40); return; }
  snakeStroke(ctx, g => { g.moveTo(352, 640); g.bezierCurveTo(376, 560, 380, 500, 330, 474); g.bezierCurveTo(280, 452, 220, 452, 176, 476); }, 36);
  snakeStroke(ctx, g => { g.moveTo(176, 476); g.bezierCurveTo(130, 502, 190, 536, 256, 524); g.bezierCurveTo(330, 510, 400, 520, 414, 470); g.quadraticCurveTo(420, 440, 402, 420); }, 38);
  kabuHead(ctx, 420, 412, 1.05, 1);
}
export function drawCharacter(name, opts = {}) {
  const { expr = 'neutral', pose = 'down', headOnly = false, res = 2, back = false } = opts;
  const key = JSON.stringify([name, expr, pose, headOnly, res, back]);
  if (cache.has(key)) return cache.get(key);
  const c = CHARS[name];
  const cv = document.createElement('canvas');
  cv.width = 512 * res; cv.height = 1024 * res;
  const ctx = cv.getContext('2d');
  ctx.scale(res, res);
  if (pose === 'crouch') ctx.translate(0, 210);
  BACK = back;
  if (!headOnly) longHair(ctx, c, c.hairStyle);
  if (!headOnly) body(ctx, c, pose);
  if (back && !headOnly) { haoriBack(ctx, c); longHair(ctx, c, c.hairStyle); }
  BACK = false;
  if (back && c.scoutCape && !headOnly) {
    const pts = [[160, 466], [352, 466], [384, 720], [398, 910]];
    for (let k = 1; k <= 9; k++) pts.push([398 - k * 31.6, 910 + (k % 2 ? -14 : 0)]);
    pts.push([128, 720]); sp(ctx, pts); fillStroke(ctx, '#3E5A3A', 6);
    ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 5; [[200, 500, 180, 890], [312, 500, 336, 890]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); ctx.restore();
    wingsEmblem(ctx, 256, 640, 1.0);
  }
  // cou
  if (!headOnly) { rr(ctx, 234, 400, 44, 96, 6); fillStroke(ctx, c.skin, 5); }
  if (c.animal) { animalHead(ctx, c, expr); cache.set(key, cv); return cv; }
  hairBack(ctx, c, c.hairStyle);
  headPath(ctx, 256, 255, 310, 340);
  if (back) {
    fillStroke(ctx, c.hairStyle === 'bald' ? c.skin : c.hair, LW + 1);
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip(); ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(256 + i * 30, 90); ctx.quadraticCurveTo(256 + i * 44, 250, 256 + i * 38, 420); ctx.stroke(); }
    ctx.restore();
    if (c.hairStyle === 'mitsuri' && !c.kidHair) tress(ctx, c, 256, 400, 258, 720, 10, 36);
    if (c.hairStyle === 'shinobu') { ctx.beginPath(); ctx.ellipse(256, 250, 84, 66, 0, 0, 7); fillStroke(ctx, c.hairDark, 6); butterfly(ctx, 256, 190, 1.7, 0, '#C8A8F6', '#6AD4D0', 5); }
    if (c.bflyClip === 'both') { butterfly(ctx, 140, 170, 0.8, -0.4, '#F2A8D0', '#8AE0C8', 6); butterfly(ctx, 372, 170, 0.8, 0.4, '#F2A8D0', '#8AE0C8', 6); }
    if (c.hairStyle === 'koyuki') [[200, 90], [300, 84], [256, 70]].forEach(([x, y]) => snowflake(ctx, x, y, 22, '#EAF7FF', '#7FC6EA'));
  } else {
    fillStroke(ctx, c.skin, LW + 1);
    face(ctx, c, expr);
    if (c.lips && !['laugh', 'scream', 'shock', 'angry', 'fierce', 'cry'].includes(expr)) { ctx.save(); ctx.fillStyle = '#D0203A'; ctx.beginPath(); ctx.ellipse(256, 372, 16, 7, 0, 0, 7); ctx.fill(); ctx.restore(); }
    hairFront(ctx, c, c.hairStyle);
    if (c.band) ninjaBand(ctx, c);
    if (c.headband) { ctx.save(); headPath(ctx, 256, 255, 320, 350); ctx.clip(); rr(ctx, 80, 150, 352, 34, 8); fillStroke(ctx, '#C8CCD4', 5); ctx.restore();
      ['#E8506A', '#40B8E0', '#F2C040', '#60D080', '#C060E0'].forEach((cc, i) => { ctx.beginPath(); ctx.arc(150 + i * 53, 166, 11, 0, 7); fillStroke(ctx, cc, 3); }); }
    if (c.domaStreak) { ctx.save(); ctx.fillStyle = '#B01020'; sp(ctx, [[200, 70], [312, 70], [290, 130], [256, 150], [220, 130]]); ctx.fill(); ctx.restore(); }
    if (c.boar) {
      for (const s2 of [-1, 1]) { sp(ctx, [[256 + s2 * 110, 120], [256 + s2 * 190, 50], [256 + s2 * 170, 150]]); fillStroke(ctx, '#6A645A', 5); }
      ctx.beginPath(); ctx.ellipse(256, 250, 176, 178, 0, 0, 7); fillStroke(ctx, '#8A8274', LW);
      ctx.save(); ctx.strokeStyle = 'rgba(40,36,30,0.4)'; ctx.lineWidth = 4; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(256 + k * 34, 90); ctx.lineTo(256 + k * 38, 150); ctx.stroke(); } ctx.restore();
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(256 + s2 * 70, 230, 22, 0, 7); fillStroke(ctx, '#C8D8E0', 4); ctx.beginPath(); ctx.arc(256 + s2 * 70, 232, 8, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(256, 340, 86, 58, 0, 0, 7); fillStroke(ctx, '#A8A090', 6);
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(256 + s2 * 30, 344, 12, 18, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
    }
    if (c.flower) { for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(150 + k * 26, 74 - k * 10, 18, 0, 7); fillStroke(ctx, ['#F25A8A', '#F2D040', '#F2F0F4'][k], 4); } ctx.save(); ctx.strokeStyle = '#E8C040'; ctx.lineWidth = 6; [[330, 60, 400, 10], [340, 80, 420, 40]].forEach(([a, b, d, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); }); ctx.restore(); }
  }
  if (c.cloth && !back) { // bande de tissu sur la bouche : au village, on ne parle pas
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip(); sp(ctx, [[80, 318], [256, 306], [432, 318], [432, 398], [256, 410], [80, 398]]); fillStroke(ctx, c.cloth, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 4; for (const y of [336, 358, 380]) { ctx.beginPath(); ctx.moveTo(110, y + 4); ctx.quadraticCurveTo(256, y - 6, 402, y + 4); ctx.stroke(); } ctx.restore();
  }
  if (c.freckles && !back) { ctx.save(); ctx.fillStyle = '#B87848'; for (const s2 of [-1, 1]) for (const [dx, dy] of [[52, 312], [70, 320], [88, 310]]) { ctx.beginPath(); ctx.arc(256 + s2 * dx, dy, 4, 0, 7); ctx.fill(); } ctx.restore(); }
  if (c.hood) { ctx.beginPath(); ctx.ellipse(256, 262, 186, 206, 0, 0, 7); if (!back) ctx.ellipse(256, 276, 134, 134, 0, 0, 7, true); ctx.fillStyle = c.hood; ctx.fill('evenodd'); ctx.lineWidth = 7; ctx.strokeStyle = INK; for (const q of back ? [[262, 186, 206]] : [[262, 186, 206], [276, 134, 134]]) { ctx.beginPath(); ctx.ellipse(256, q[0], q[1], q[2], 0, 0, 7); ctx.stroke(); } }
  if (c.scarf && !headOnly) {
    sp(ctx, [[318, 470], [366, 480], [392, 640], [352, 660], [346, 622], [326, 640]]); fillStroke(ctx, c.scarf, 6);
    ctx.beginPath(); ctx.ellipse(256, 466, 98, 36, 0, 0, 7); fillStroke(ctx, c.scarf, 7);
    ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(172, 462); ctx.quadraticCurveTo(256, 500, 340, 462); ctx.stroke(); ctx.restore();
  }
  if (c.snake && !headOnly) kabuNeck(ctx, back);
  if (c.brand && !headOnly && !back) brandMark(ctx, 290, 430, 0.6, '#C0101C');
  if (pose === 'crouch' && !headOnly && !back) {
    // pouce à la bouche
    limb(ctx, 300, 470, 296, 400, 28, CHARS[name] && outfitColors(c.outfit).top); ctx.beginPath(); ctx.arc(292, 384, 20, 0, Math.PI * 2); fillStroke(ctx, c.skin, 5);
    ctx.beginPath(); ctx.ellipse(278, 366, 7, 12, -0.4, 0, Math.PI * 2); fillStroke(ctx, c.skin, 3);
  }
  if (c.hat) {
    // fedora blanc
    ctx.beginPath(); ctx.ellipse(256, 132, 210, 34, 0, 0, Math.PI * 2); fillStroke(ctx, '#F3F1EC');
    sp(ctx, [[150, 132], [170, 30], [256, 14], [342, 30], [362, 132]]); fillStroke(ctx, '#F3F1EC');
    rr(ctx, 152, 96, 208, 30, 4); fillStroke(ctx, '#121116', 5);
  }
  if (c.cowboy) {
    ctx.beginPath(); ctx.ellipse(256, 138, 232, 40, 0, 0, Math.PI * 2); fillStroke(ctx, '#2A2622');
    sp(ctx, [[158, 140], [172, 46], [226, 30], [256, 52], [286, 30], [340, 46], [354, 140]]); fillStroke(ctx, '#2A2622');
    rr(ctx, 160, 104, 192, 26, 4); fillStroke(ctx, '#121014', 5);
  }
  if (pose === 'cover' && !headOnly && !back) {
    // mains devant les yeux
    for (const x of [210, 302]) { ctx.beginPath(); ctx.ellipse(x, 300, 42, 48, 0, 0, Math.PI * 2); fillStroke(ctx, c.skin, 5); }
  }
  cache.set(key, cv);
  return cv;
}

// Personnage allongé dans un futon (vue de face, légèrement en hauteur)
export function drawLying(name, opts = {}) {
  const { expr = 'closed', blanket = '#E9E2D2', pattern = '#7E9CC4', sheet = false } = opts;
  const key = 'lying' + JSON.stringify([name, expr, blanket, sheet]);
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
  const ctx = cv.getContext('2d'); ctx.scale(2, 2);
  // futon
  rr(ctx, 40, 80, 432, 420, 26); fillStroke(ctx, '#F4F0E6');
  rr(ctx, 176, 96, 160, 70, 26); fillStroke(ctx, '#E7DCC6', 5);
  if (!sheet) {
    const head = drawCharacter(name, { expr, headOnly: true });
    ctx.drawImage(head, 0, 0, 1024, 1024, 146, 18, 220, 220);
  }
  rr(ctx, 56, sheet ? 100 : 196, 400, sheet ? 392 : 296, 22);
  fillStroke(ctx, sheet ? '#F4F4F2' : blanket);
  if (!sheet) {
    ctx.save(); rr(ctx, 56, 196, 400, 296, 22); ctx.clip(); ctx.strokeStyle = pattern; ctx.lineWidth = 6;
    for (let x = 40; x < 480; x += 46) { ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 60, 500); ctx.stroke(); }
    ctx.restore();
    rr(ctx, 56, 196, 400, 296, 22); fillStroke(ctx, null);
  } else {
    // silhouette sous le drap
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(256, 160, 70, 50, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  cache.set(key, cv);
  return cv;
}

// Gros plan du bras avec les traits tatoués (n = nombre de traits visibles)
export function drawArmCloseup(n, skin = '#EBCFA8') {
  const key = 'arm' + n;
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
  const ctx = cv.getContext('2d'); ctx.scale(2, 2);
  // manche
  sp(ctx, [[-20, 150], [120, 150], [130, 370], [-20, 370]]); fillStroke(ctx, '#76624F');
  sp(ctx, [[110, 180], [440, 200], [440, 320], [110, 340]]); fillStroke(ctx, skin);
  ctx.beginPath(); ctx.ellipse(460, 262, 52, 66, 0, 0, Math.PI * 2); fillStroke(ctx, skin);
  ctx.save(); ctx.strokeStyle = '#1F2238'; ctx.lineWidth = 22;
  for (let i = 0; i < n; i++) { const x = 190 + i * 70; ctx.beginPath(); ctx.moveTo(x, 186 + i * 3); ctx.lineTo(x + 4, 334 - i * 3); ctx.stroke(); }
  ctx.restore();
  cache.set(key, cv);
  return cv;
}
