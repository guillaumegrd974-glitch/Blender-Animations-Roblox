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
  villagerW: { skin: '#F0D6BC', hair: '#211C1C', hairDark: '#45393A', hairStyle: 'bun', eye: '#4A3030', outfit: 'peasant', lashes: true },
  // ---- One Piece (arc Romance Dawn)
  luffyKid: { skin: '#F2D2AE', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true },
  luffyKidScar: { skin: '#F2D2AE', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, luffyScar: true },
  luffyKidHurt: { skin: '#F2D2AE', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, plaster: true },
  luffyKidHat: { skin: '#F2D2AE', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, luffyScar: true, strawHat: true },
  luffy: { skin: '#F0CCA4', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, luffyScar: true, strawHat: true },
  luffyNoHat: { skin: '#F0CCA4', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, luffyScar: true },
  shanks: { skin: '#F0D2B0', hair: '#C8261E', hairDark: '#8A140E', hairStyle: 'light', eye: '#2A2020', outfit: 'shanksO', shanksScar: true, strawHat: true, stubble: true },
  shanksNoHat: { skin: '#F0D2B0', hair: '#C8261E', hairDark: '#8A140E', hairStyle: 'light', eye: '#2A2020', outfit: 'shanksO', shanksScar: true, stubble: true },
  shanksOneArm: { skin: '#F0D2B0', hair: '#C8261E', hairDark: '#8A140E', hairStyle: 'light', eye: '#2A2020', outfit: 'shanksO', shanksScar: true, stubble: true, oneArm: true },
  roger: { skin: '#E8C8A4', hair: '#141218', hairDark: '#34323E', hairStyle: 'messy', eye: '#2A2020', outfit: 'rogerO', bigMustache: true },
  makino: { skin: '#F4DCC4', hair: '#2E7A4A', hairDark: '#1E5A34', hairStyle: 'casca', eye: '#3A2A22', outfit: 'makinoO', lashes: true, blush: true, scarf: '#E8762A' },
  higuma: { skin: '#D8B08A', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'bald', eye: '#2A2020', outfit: 'banditO', beard: true, scar: true },
  bandit: { skin: '#D8B08A', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'messy', eye: '#2A2020', outfit: 'banditO', stubble: true },
  pirateA: { skin: '#E0BC96', hair: '#3A2A20', hairDark: '#5A4430', hairStyle: 'short', eye: '#2A2020', outfit: 'pirateO', scarf: '#B8242A', stubble: true },
  pirateB: { skin: '#D8B08A', hair: '#2A2420', hairDark: '#4A403A', hairStyle: 'shaved', eye: '#2A2020', outfit: 'pirateO', scarf: '#2A4A8A' },
  redPirate: { skin: '#E8C8A4', hair: '#3A2A20', hairDark: '#5A4430', hairStyle: 'messy', eye: '#2A2020', outfit: 'redCrewO', stubble: true },
  alvida: { skin: '#F0D0B0', hair: '#141218', hairDark: '#34323E', hairStyle: 'alvida', eye: '#2A2020', outfit: 'alvidaO', freckles: true, lips: true, lashes: true },
  koby: { skin: '#F4DCC4', hair: '#F28AB0', hairDark: '#C85A88', hairStyle: 'koby', eye: '#3A3040', outfit: 'kobyO', roundGlasses: true, bigEyes: true },
  kobyMarine: { skin: '#F4DCC4', hair: '#F28AB0', hairDark: '#C85A88', hairStyle: 'koby', eye: '#3A3040', outfit: 'marineO', roundGlasses: true, bigEyes: true, marineCap: true },
  zoro: { skin: '#E8C49C', hair: '#3E9A4A', hairDark: '#22702E', hairStyle: 'short', eye: '#2A2020', outfit: 'zoroO', swords3: true, earrings3: true },
  zoroTied: { skin: '#E0B890', hair: '#3E9A4A', hairDark: '#22702E', hairStyle: 'short', eye: '#2A2020', outfit: 'zoroO', earrings3: true, ropes: true },
  zoroBandana: { skin: '#E8C49C', hair: '#3E9A4A', hairDark: '#22702E', hairStyle: 'short', eye: '#2A2020', outfit: 'zoroO', swords3: true, earrings3: true, zoroBandana: true },
  helmeppo: { skin: '#F2D8BC', hair: '#F2D04A', hairDark: '#C8A028', hairStyle: 'bowl', eye: '#2A2020', outfit: 'helmeppoO', chin: true },
  morgan: { skin: '#E0BC98', hair: '#E8C84A', hairDark: '#B89A28', hairStyle: 'shaved', eye: '#2A2020', outfit: 'morganO', metalJaw: true, axeHand: true },
  marine: { skin: '#E8CCAA', hair: '#3A3026', hairDark: '#22180E', hairStyle: 'short', eye: '#2A2020', outfit: 'marineO', marineCap: true },
  // ---- Elbaf
  luffyE: { skin: '#F0CCA4', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, luffyScar: true, strawHat: true, xScar: true },
  nika: { skin: '#F6F2EE', hair: '#FFFFFF', hairDark: '#C8D0E0', hairStyle: 'nika', eye: '#E81C24', outfit: 'nikaO', bigEyes: true, barefoot: true, luffyScar: true, xScar: true },
  zoroE: { skin: '#E8C49C', hair: '#3E9A4A', hairDark: '#22702E', hairStyle: 'short', eye: '#2A2020', outfit: 'zoroE', swords3: true, earrings3: true, zoroEyeScar: true },
  sanji: { skin: '#F2D8BC', hair: '#F2D04A', hairDark: '#C8A028', hairStyle: 'light', eye: '#2A2020', outfit: 'agent', bangEye: true, cig: true, stubble: true },
  robin: { skin: '#E8C8A8', hair: '#141218', hairDark: '#34323E', hairStyle: 'ume', eye: '#3A5A8A', outfit: 'robinO', lashes: true },
  robinKid: { skin: '#E8C8A8', hair: '#141218', hairDark: '#34323E', hairStyle: 'casca', eye: '#3A5A8A', outfit: 'rikaO', lashes: true, bigEyes: true },
  brook: { skin: '#F2F0EA', hair: '#141218', hairDark: '#34323E', hairStyle: 'alvida', eye: '#141218', outfit: 'agent', skull: true, topHat: true },
  usopp: { skin: '#8A5A3A', hair: '#141218', hairDark: '#34323E', hairStyle: 'alvida', eye: '#2A2020', outfit: 'usoppO', longNose: true, bigEyes: true },
  chopper: { skin: '#8A5A3A', hair: '#6A3A1A', hairDark: '#4A2A10', hairStyle: 'none', eye: '#141218', outfit: 'chopperO', chopperHat: true, bigEyes: true, blueNose: true, barefoot: true },
  loki: { skin: '#E8C8A0', hair: '#F2D04A', hairDark: '#C8A028', hairStyle: 'ume', eye: '#3A6A9A', outfit: 'lokiO', beard: true, chains: true },
  lokiFree: { skin: '#E8C8A0', hair: '#F2D04A', hairDark: '#C8A028', hairStyle: 'ume', eye: '#3A6A9A', outfit: 'lokiO', beard: true },
  lokiTeen: { skin: '#EED2AE', hair: '#F2D04A', hairDark: '#C8A028', hairStyle: 'ume', eye: '#3A6A9A', outfit: 'lokiO' },
  harald: { skin: '#E8C8A0', hair: '#C8C0A0', hairDark: '#9A9278', hairStyle: 'ume', eye: '#3A4A6A', outfit: 'haraldO', beard: true, crown: true },
  haraldCursed: { skin: '#C8A890', hair: '#C8C0A0', hairDark: '#9A9278', hairStyle: 'ume', eye: '#E81C24', outfit: 'haraldO', beard: true, crown: true, curseMarks: true },
  saul: { skin: '#E0B890', hair: '#141218', hairDark: '#34323E', hairStyle: 'short', eye: '#2A2020', outfit: 'saulO', beard: true },
  hajrudin: { skin: '#D8A880', hair: '#6A3A1A', hairDark: '#4A2A10', hairStyle: 'ume', eye: '#2A2020', outfit: 'lokiO', beard: true, horned: true },
  dorry: { skin: '#E0B890', hair: '#E8E8EC', hairDark: '#B8B8C0', hairStyle: 'short', eye: '#2A2020', outfit: 'dorryO', beard: true, horned: true },
  brogy: { skin: '#E0B890', hair: '#E8E8EC', hairDark: '#B8B8C0', hairStyle: 'short', eye: '#2A2020', outfit: 'brogyO', beard: true, horned: true },
  dorryDemon: { skin: '#5A2A3A', hair: '#2A1A20', hairDark: '#1A0A10', hairStyle: 'short', eye: '#FF2030', sclera: '#1A0008', outfit: 'demon', beard: true, horned: true },
  shamrock: { skin: '#F0D2B0', hair: '#C8261E', hairDark: '#8A140E', hairStyle: 'light', eye: '#2A2020', outfit: 'whiteArmor' },
  gunko: { skin: '#F4E0D0', hair: '#E890B0', hairDark: '#B86080', hairStyle: 'casca', eye: '#2A2020', outfit: 'whiteArmor', mummy: true },
  gunkoImu: { skin: '#F4E0D0', hair: '#E890B0', hairDark: '#B86080', hairStyle: 'casca', eye: '#FF2030', sclera: '#2A0008', outfit: 'whiteArmor', mummy: true },
  shuri: { skin: '#F4E0D0', hair: '#E890B0', hairDark: '#B86080', hairStyle: 'casca', eye: '#5A3A6A', outfit: 'whiteArmor', lashes: true },
  knight: { skin: '#F0D8C0', hair: '#E8E8EC', hairDark: '#A8A8B8', hairStyle: 'short', eye: '#2A2020', outfit: 'whiteArmor', helmet: true },
  sommers: { skin: '#F0D8C0', hair: '#5A3A8A', hairDark: '#3A2A6A', hairStyle: 'light', eye: '#2A2020', outfit: 'whiteArmor', stubble: true },
  killingham: { skin: '#F0D8C0', hair: '#E8E0D0', hairDark: '#B8B0A0', hairStyle: 'ume', eye: '#2A2020', outfit: 'whiteArmor', mustache: true },
  imu: { skin: '#0C0A12', hair: '#050408', hairDark: '#1A1424', hairStyle: 'ume', eye: '#FF2030', sclera: '#FF4A50', outfit: 'robeBlack', crown: true },
  gaban: { skin: '#E0B890', hair: '#D8D8DC', hairDark: '#A8A8B0', hairStyle: 'ume', eye: '#2A2020', outfit: 'mercOld', beard: true },
  gabanOneArm: { skin: '#E0B890', hair: '#D8D8DC', hairDark: '#A8A8B0', hairStyle: 'ume', eye: '#2A2020', outfit: 'mercOld', beard: true, oneArm: true },
  rocks: { skin: '#D8B08A', hair: '#141218', hairDark: '#34323E', hairStyle: 'alvida', eye: '#E8C040', outfit: 'robeBlack', beard: true },
  lili: { skin: '#F2D8BC', hair: '#5A9AE8', hairDark: '#3A7AC8', hairStyle: 'ume', eye: '#2A3A6A', outfit: 'princess', lashes: true, crown: true },
  joyboy: { skin: '#F0CCA4', hair: '#141218', hairDark: '#34323E', hairStyle: 'luffy', eye: '#141218', outfit: 'luffyO', bigEyes: true, barefoot: true, strawHat: true },
  giantKid: { skin: '#F0D2B0', hair: '#E8A040', hairDark: '#B87020', hairStyle: 'casca', eye: '#3A2A22', outfit: 'peasant', bigEyes: true, blush: true },
  giantKid2: { skin: '#E8C8A0', hair: '#6A3A1A', hairDark: '#4A2A10', hairStyle: 'messy', eye: '#3A2A22', outfit: 'villagerO', bigEyes: true },
  giantW: { skin: '#E8C8A0', hair: '#C8462A', hairDark: '#8A2A10', hairStyle: 'ume', eye: '#3A2A22', outfit: 'peasant', lashes: true },
  giantM: { skin: '#D8B08A', hair: '#6A3A1A', hairDark: '#4A2A10', hairStyle: 'messy', eye: '#2A2020', outfit: 'lokiO', beard: true, horned: true },
  rika: { skin: '#F6DCC4', hair: '#7A4A2A', hairDark: '#5A3218', hairStyle: 'casca', eye: '#5A3A22', outfit: 'rikaO', bigEyes: true, blush: true, lashes: true },
};

// ---------------------------------------------------------------- cheveux
function hairBack(ctx, c, st) {
  ctx.save();
  if (st === 'griffith') {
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
  } else if (st === 'koby' || st === 'bowl') {
    headPath(ctx, 256, 246, 356, 350); fillStroke(ctx, c.hair);
    if (st === 'bowl') { rr(ctx, 92, 150, 328, 150, 30); fillStroke(ctx, c.hair); }
  } else if (st === 'alvida') {
    const r = rng(61);
    for (let i = 0; i <= 22; i++) { const a = Math.PI * 0.62 + (i / 22) * Math.PI * 1.76; const R = 190 + r() * 20; ctx.beginPath(); ctx.arc(256 + Math.cos(a) * R, 270 + Math.sin(a) * R * 1.05, 52, 0, 7); fillStroke(ctx, c.hair, 5); }
    headPath(ctx, 256, 250, 380, 380); fillStroke(ctx, c.hair);
  } else if (['akaza', 'hakuji', 'tanjiro', 'messy', 'keizo', 'short', 'topknot', 'shaved', 'luffy', 'nika'].includes(st)) {
    const spikes = { akaza: 20, hakuji: 18, tanjiro: 16, messy: 14, keizo: 14, short: 12, topknot: 10, shaved: 0, luffy: 15, nika: 18 }[st];
    const len = { akaza: 52, hakuji: 46, tanjiro: 40, messy: 30, keizo: 26, short: 18, topknot: 12, shaved: 0, luffy: 40, nika: 110 }[st];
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
function hairFront(ctx, c, st) {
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
  } else if (st === 'koby') {
    cap(140, 6);
    sp(ctx, [[256, 96], [200, 128], [140, 186], [112, 250], [134, 250], [160, 200], [220, 156], [256, 124], [292, 156], [352, 200], [378, 250], [400, 250], [372, 186], [312, 128]]); fillStroke(ctx, c.hair);
  } else if (st === 'bowl') {
    cap(150, 8);
    ctx.save(); headPath(ctx, 256, 250, 350, 380); ctx.clip(); bangs(ctx, [[96, 230], [100, 212], [180, 220], [256, 214], [332, 220], [412, 212], [416, 230]], c.hair); ctx.restore();
  } else if (st === 'alvida') {
    cap(150, 8);
    const pts = [[100, 230], [110, 150], [150, 206], [176, 150], [214, 196], [250, 150], [290, 196], [330, 150], [370, 206], [400, 150], [410, 240]];
    ctx.save(); headPath(ctx, 256, 250, 340, 370); ctx.clip(); bangs(ctx, pts, c.hair); ctx.restore();
  } else if (st === 'hakuji' || st === 'tanjiro' || st === 'messy' || st === 'thug' || st === 'obito' || st === 'naruto' || st === 'minato' || st === 'kakashi' || st === 'luffy' || st === 'nika') {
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
    const rx = big ? 34 : 31, ry = big ? 32 : 25;
    const kak = c.kakugan === 'both' || (c.kakugan === 'R' && ex > 256);
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = kak ? '#121016' : (c.sclera || '#FFFFFF'); ctx.fill();
    ctx.save(); ctx.clip();
    const ir = big ? 18 : 15;
    const iy = ey + (expr === 'sad' || expr === 'cry' ? 4 : 1);
    ctx.beginPath(); ctx.arc(ex - side * 1, iy, ir, 0, Math.PI * 2);
    ctx.fillStyle = kak ? '#E8202C' : c.eye; ctx.fill();
    if (kak) { ctx.save(); ctx.shadowColor = '#FF2030'; ctx.shadowBlur = 12; ctx.fill(); ctx.restore(); }
    if (c.eyeRing) { ctx.lineWidth = 6; ctx.strokeStyle = c.eyeRing; ctx.stroke(); }
    const shE = c.sharingan === 'both' || (c.sharingan === 'L' && ex < 256) || (c.sharingan === 'R' && ex > 256);
    const rnE = c.rinnegan === 'both' || (c.rinnegan === 'R' && ex > 256);
    if (shE || rnE || c.foxEyes) { specialEye(ctx, ex - side, iy, ir * 1.12, c.foxEyes ? 'fox' : rnE ? 'rin' : c.mangekyo ? 'mange' : 'shar'); }
    else if (c.slit) { ctx.beginPath(); ctx.ellipse(ex, iy, 3.5, 13, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); }
    else if (c.kanji && !kak) { ctx.save(); ctx.fillStyle = INK; ctx.font = `900 ${Math.round(ir * 1.25)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ex < 256 ? '上' : c.kanji, ex - side, iy + 1); ctx.restore(); }
    else if (c.rainbow) { const g = ctx.createLinearGradient(ex, iy - ir, ex, iy + ir); ['#F05A5A', '#F2C03A', '#5AC85A', '#4A8AE8', '#A05AD8'].forEach((cc, i) => g.addColorStop(i / 4, cc)); ctx.beginPath(); ctx.arc(ex - side, iy, ir, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.beginPath(); ctx.arc(ex - side, iy, ir * 0.35, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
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
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = c.hairStyle === 'rengoku' ? 9 : 6;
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
  brows(ctx, c, expr);
  eyes(ctx, c, expr);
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
  if (c.bandage) {
    ctx.save(); ctx.fillStyle = '#E8E2D4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    sp(ctx, [[96, 180], [416, 160], [416, 214], [96, 236]]); ctx.fill(); ctx.stroke();
    sp(ctx, [[150, 320], [362, 300], [362, 330], [150, 350]]); ctx.globalAlpha = 0.85; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (c.longNose) { ctx.save(); ctx.beginPath(); ctx.moveTo(244, 296); ctx.lineTo(372, 320); ctx.lineTo(372, 334); ctx.lineTo(248, 330); ctx.closePath(); ctx.fillStyle = c.skin; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (c.blueNose) { ctx.save(); ctx.beginPath(); ctx.ellipse(256, 318, 22, 15, 0, 0, 7); ctx.fillStyle = '#3A7AE8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (c.cig) { ctx.save(); ctx.translate(300, 372); ctx.rotate(0.25); rr(ctx, 0, -5, 60, 10, 3); ctx.fillStyle = '#F4F2EA'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#E8762A'; ctx.fillRect(54, -5, 8, 10); ctx.restore(); }
  if (c.roundGlasses) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 7; for (const ex of [196, 316]) { ctx.beginPath(); ctx.arc(ex, 268, 50, 0, 7); ctx.fillStyle = 'rgba(200,230,255,0.25)'; ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(246, 262); ctx.lineTo(266, 262); ctx.stroke(); ctx.restore(); }
  if (c.bigMustache) { ctx.save(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256, 336); ctx.bezierCurveTo(256 + s * 50, 318, 256 + s * 110, 330, 256 + s * 150, 280); ctx.bezierCurveTo(256 + s * 130, 350, 256 + s * 60, 360, 256, 350); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); }
  if (c.glasses) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (const ex of [196, 316]) { rr(ctx, ex - 46, 236, 92, 66, 14); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(242, 262); ctx.lineTo(270, 262); ctx.stroke(); ctx.restore();
  }
  if (c.mustache) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(212, 336); ctx.quadraticCurveTo(256, 316, 300, 336); ctx.quadraticCurveTo(256, 330, 212, 336); ctx.fillStyle = c.hair; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  if (c.stubble) { ctx.save(); ctx.fillStyle = 'rgba(40,40,50,0.18)'; ctx.beginPath(); ctx.ellipse(256, 372, 70, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  mouth(ctx, c, expr === 'blush' ? 'smile' : expr);
  if (c.faceMask) {
    ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip();
    ctx.beginPath(); ctx.moveTo(80, 300); ctx.quadraticCurveTo(256, 286, 432, 300); ctx.lineTo(432, 460); ctx.lineTo(80, 460); ctx.closePath(); ctx.fillStyle = '#26306A'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(256, 296); ctx.quadraticCurveTo(270, 320, 256, 334); ctx.stroke(); ctx.restore();
  }
  if (c.skull) { ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.fillStyle = c.skin; ctx.fill(); for (const ex of [196, 316]) { ctx.beginPath(); ctx.ellipse(ex, 270, 40, 44, 0, 0, 7); ctx.fillStyle = '#141016'; ctx.fill(); } ctx.beginPath(); ctx.moveTo(256, 310); ctx.lineTo(240, 340); ctx.lineTo(272, 340); ctx.closePath(); ctx.fill(); rr(ctx, 190, 362, 132, 40, 8); ctx.fillStyle = '#F8F6F0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#141016'; ctx.stroke(); for (let x = 206; x < 322; x += 16) { ctx.beginPath(); ctx.moveTo(x, 362); ctx.lineTo(x, 402); ctx.stroke(); } ctx.restore(); return; }
  if (c.mummy) { ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip(); ctx.fillStyle = '#ECE6DA'; ctx.fillRect(0, 0, 512, 512); ctx.strokeStyle = 'rgba(120,100,80,0.5)'; ctx.lineWidth = 4; for (let y = 100; y < 460; y += 22) { ctx.beginPath(); ctx.moveTo(80, y + ((y / 22) % 2 ? 8 : -8)); ctx.lineTo(440, y - ((y / 22) % 2 ? 8 : -8)); ctx.stroke(); } ctx.restore(); ctx.save(); for (const ex of [196, 316]) { ctx.beginPath(); ctx.ellipse(ex, 268, 36, 20, 0, 0, 7); ctx.fillStyle = c.sclera || '#FFFFFF'; ctx.fill(); ctx.beginPath(); ctx.arc(ex, 268, 13, 0, 7); ctx.fillStyle = c.eye; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#141016'; ctx.beginPath(); ctx.ellipse(ex, 268, 36, 20, 0, 0, 7); ctx.stroke(); } ctx.restore(); return; }
  if (c.helmet) { ctx.save(); headPath(ctx, 256, 255, 330, 360); ctx.fillStyle = '#E8ECF2'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#141016'; ctx.stroke(); rr(ctx, 130, 250, 252, 34, 10); ctx.fillStyle = '#141016'; ctx.fill(); ctx.strokeStyle = '#A8B0C0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(256, 90); ctx.lineTo(256, 240); ctx.moveTo(256, 300); ctx.lineTo(256, 420); ctx.stroke(); ctx.fillStyle = '#C8A040'; ctx.beginPath(); ctx.arc(256, 140, 14, 0, 7); ctx.fill(); ctx.restore(); return; }
  if (c.curseMarks) { ctx.save(); ctx.strokeStyle = '#C8101C'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256 + s2 * 40, 140); ctx.quadraticCurveTo(256 + s2 * 120, 200, 256 + s2 * 110, 330); ctx.stroke(); ctx.beginPath(); ctx.moveTo(256 + s2 * 70, 330); ctx.lineTo(256 + s2 * 130, 360); ctx.stroke(); } ctx.restore(); }
  if (c.zoroEyeScar) { ctx.save(); ctx.strokeStyle = '#8A3A30'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(306, 214); ctx.lineTo(326, 326); ctx.stroke(); ctx.restore(); }
  if (c.luffyScar) { ctx.save(); ctx.strokeStyle = '#8A3A30'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(292, 312); ctx.quadraticCurveTo(316, 320, 340, 310); ctx.stroke(); ctx.lineWidth = 3; for (const x of [304, 316, 328]) { ctx.beginPath(); ctx.moveTo(x, 306); ctx.lineTo(x, 322); ctx.stroke(); } ctx.restore(); }
  if (c.plaster) { ctx.save(); ctx.translate(316, 314); ctx.rotate(-0.15); rr(ctx, -34, -12, 68, 24, 6); fillStroke(ctx, '#F2E2C8', 4); ctx.strokeStyle = 'rgba(200,40,40,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke(); ctx.restore(); }
  if (c.shanksScar) { ctx.save(); ctx.strokeStyle = '#8A2A24'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(284 + k * 20, 206); ctx.quadraticCurveTo(300 + k * 20, 268, 296 + k * 20, 330); ctx.stroke(); } ctx.restore(); }
  if (c.freckles) { ctx.save(); ctx.fillStyle = 'rgba(150,80,50,0.6)'; for (const s of [-1, 1]) for (const [dx, dy] of [[70, 316], [90, 330], [104, 312], [84, 344]]) { ctx.beginPath(); ctx.arc(256 + s * dx, dy, 4, 0, 7); ctx.fill(); } ctx.restore(); }
  if (c.beard) { ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip(); ctx.beginPath(); ctx.moveTo(100, 320); ctx.quadraticCurveTo(140, 400, 200, 392); ctx.quadraticCurveTo(256, 360, 312, 392); ctx.quadraticCurveTo(372, 400, 412, 320); ctx.lineTo(430, 470); ctx.lineTo(82, 470); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.moveTo(190, 410); ctx.quadraticCurveTo(256, 500, 322, 410); ctx.fillStyle = c.hair; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (c.metalJaw) { ctx.save(); headPath(ctx, 256, 255, 316, 346); ctx.clip(); ctx.beginPath(); ctx.moveTo(90, 340); ctx.lineTo(422, 340); ctx.lineTo(422, 470); ctx.lineTo(90, 470); ctx.closePath(); ctx.fillStyle = '#9AA0AA'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#5A606A'; for (const x of [150, 200, 312, 362]) { ctx.beginPath(); ctx.arc(x, 370, 7, 0, 7); ctx.fill(); } ctx.fillStyle = '#F2F0E8'; rr(ctx, 196, 384, 120, 22, 4); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); for (let x = 208; x < 316; x += 15) { ctx.beginPath(); ctx.moveTo(x, 384); ctx.lineTo(x, 406); ctx.stroke(); } ctx.restore(); }
  if (c.chin) { ctx.save(); ctx.beginPath(); ctx.ellipse(256, 418, 44, 22, 0, 0, Math.PI); ctx.fillStyle = c.skin; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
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
  wide: { L: [60, 560], R: [452, 560] },
  hips: { L: [140, 600], R: [372, 600] },
};

function outfitColors(o) {
  return {
    akaza: { top: '#C47AA6', trim: '#23306E', pants: '#E6E2EE', belt: '#23306E', sleeves: null, bare: true },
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
    villagerO: { top: '#8A7A5A', trim: '#6A5A3A', pants: '#4A4A52', belt: '#3A2A1A', sleeves: 'short' },
    luffyO: { top: '#D8242A', trim: '#B01820', pants: '#3A68B8', belt: '#E8C040', sleeves: null, bare: true, shorts: true },
    shanksO: { top: '#F2F0E8', trim: '#D8D4C8', pants: '#6A4A30', belt: '#3A2A1A', sleeves: 'long', bare: true, cape: '#141216' },
    rogerO: { top: '#F2F0E8', trim: '#C8A040', pants: '#2A2A30', belt: '#1A1A1E', sleeves: 'long', arm: '#B81C24', cape: '#B81C24' },
    makinoO: { top: '#E8E2CC', trim: '#C8BEA0', pants: '#5A7AA8', belt: '#E8762A', sleeves: 'short', dress: true },
    banditO: { top: '#6A5A44', trim: '#4A3E30', pants: '#3E352F', belt: '#2A221C', sleeves: 'none' },
    pirateO: { top: '#F2F0EA', trim: '#2A3A6A', pants: '#3A3A44', belt: '#2A221C', sleeves: 'short', tee: true, stripes: '#2A3A6A' },
    redCrewO: { top: '#F2E8D8', trim: '#8A6A4A', pants: '#5A4A3A', belt: '#2A1E16', sleeves: 'short', tee: true },
    alvidaO: { top: '#E8E2D8', trim: '#C8C0B0', pants: '#3A3A44', belt: '#C8A040', sleeves: 'long', dress: true, cape: '#5A2A6A' },
    kobyO: { top: '#E8DCC0', trim: '#C8B890', pants: '#4A5A7A', belt: '#6A4A30', sleeves: 'short', tee: true },
    zoroO: { top: '#F4F4F2', trim: '#D8D8D4', pants: '#1E1E24', belt: null, sleeves: 'short', tee: true, haramaki: '#3E8A3A' },
    helmeppoO: { top: '#7A4A9A', trim: '#5A2A7A', pants: '#7A4A9A', belt: null, sleeves: 'long', suit: true, tie: '#E8C040' },
    marineO: { top: '#F2F2F4', trim: '#2A4A9A', pants: '#E8E8EC', belt: null, sleeves: 'long', tee: true, sailor: true },
    morganO: { top: '#E8E8EC', trim: '#2A4A9A', pants: '#2A3A6A', belt: '#1A1A1E', sleeves: 'long', suit: true, tie: '#2A4A9A', cape: '#F4F4F6' },
    nikaO: { top: '#F4F4F6', trim: '#D8DCE4', pants: '#F4F4F6', belt: '#E8E8EC', sleeves: null, bare: true, shorts: true },
    zoroE: { top: '#2A5A3A', trim: '#1A3A28', pants: '#1E1E24', belt: '#C83A2A', sleeves: 'long', dress: false, haramaki: '#C83A2A' },
    robinO: { top: '#5A3A7A', trim: '#3A2A5A', pants: '#2A2A3A', belt: '#C8A040', sleeves: 'long' },
    usoppO: { top: '#E8D8A8', trim: '#C8B888', pants: '#6A5A3A', belt: '#3A2A1A', sleeves: 'short', tee: true },
    chopperO: { top: '#8A5A3A', trim: '#6A3A1A', pants: '#3A68B8', belt: null, sleeves: 'none', thin: true, shorts: true },
    lokiO: { top: '#3A2E2A', trim: '#6A5A44', pants: '#2A2420', belt: '#8A6A3A', sleeves: 'short', cape: '#7A6A50' },
    haraldO: { top: '#8A1A2A', trim: '#C8A040', pants: '#2A2028', belt: '#C8A040', sleeves: 'long', cape: '#4A1A6A' },
    saulO: { top: '#6A4A2A', trim: '#4A3018', pants: '#3A2A1A', belt: '#2A1E10', sleeves: 'short' },
    dorryO: { top: '#3A6AA8', trim: '#2A4A88', pants: '#5A4A3A', belt: '#8A6A3A', sleeves: 'short', cape: '#7A6A50' },
    brogyO: { top: '#A83A2A', trim: '#882A1A', pants: '#5A4A3A', belt: '#8A6A3A', sleeves: 'short', cape: '#7A6A50' },
    rikaO: { top: '#E88AA0', trim: '#C86A80', pants: '#E88AA0', belt: '#F2E0A0', sleeves: 'short', dress: true },
  }[o];
}

function body(ctx, c, pose) {
  const o = outfitColors(c.outfit);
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
    for (const x of [222, 290]) { rr(ctx, x - 22, 984, 44, 22, 8); fillStroke(ctx, '#3A2E2A', 4); }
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
      for (const x of [206, 306]) { rr(ctx, x - 24, 976, 48, 24, 8); fillStroke(ctx, '#2A2426', 4); }
    }
  } else {
    for (const x of [220, 292]) {
      if (o.shorts) { limb(ctx, x, 850, x, legY1, 32, c.skin); limb(ctx, x, legY0, x, 860, 44, o.pants); } else
      limb(ctx, x, legY0, x, legY1, 40, o.pants);
      if (o.zip) { rr(ctx, x - 22, legY1 - 90, 44, 70, 6); fillStroke(ctx, '#E8E4DA', 4); }
      if (c.barefoot) { ctx.beginPath(); ctx.ellipse(x, legY1 + 4, 26, 13, 0, 0, Math.PI * 2); fillStroke(ctx, c.skin, 4); if (o.shorts) { rr(ctx, x - 28, legY1 + 10, 56, 10, 4); fillStroke(ctx, '#8A5A30', 3); ctx.save(); ctx.strokeStyle = '#8A5A30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 12, legY1 + 10); ctx.lineTo(x, legY1 - 6); ctx.lineTo(x + 12, legY1 + 10); ctx.stroke(); ctx.restore(); } }
      else { rr(ctx, x - 24, legY1 - 8, 48, 26, 9); fillStroke(ctx, c.outfit === 'muzan' ? '#0B0B0E' : '#2A2426', 4); }
      if (['slayer', 'tanjiro', 'rengoku', 'zenitsuO', 'tengenO'].includes(c.outfit)) { rr(ctx, x - 22, legY1 - 70, 44, 64, 6); fillStroke(ctx, '#F2F0EA', 4); }
    }
  }
  if (o.skirt) { sp(ctx, [[180, 690], [332, 690], [356, 830], [156, 830]]); fillStroke(ctx, o.skirt); }
  // bras arrière (dessinés avant le torse)
  const drawArm = (sh, hand, isL) => {
    if (c.oneArm && !isL) { limb(ctx, sh[0], sh[1], sh[0] + 14, sh[1] + 170, 30, o.top); return; }
    limb(ctx, sh[0], sh[1], hand[0], hand[1], 34, armFill);
    if (c.axeHand && isL) {
      ctx.save(); ctx.translate(hand[0], hand[1]); ctx.scale(0.75, 0.75); const a = Math.atan2(hand[1] - sh[1], hand[0] - sh[0]); ctx.rotate(a - Math.PI / 2);
      rr(ctx, -12, -10, 24, 70, 5); fillStroke(ctx, '#5A606A', 5);
      ctx.beginPath(); ctx.moveTo(-10, 40); ctx.quadraticCurveTo(-150, 30, -150, 120); ctx.quadraticCurveTo(-140, 190, -10, 140); ctx.closePath(); fillStroke(ctx, '#B8C0CC', 6);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-136, 70); ctx.quadraticCurveTo(-148, 120, -132, 166); ctx.stroke();
      ctx.restore(); return;
    }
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
      fillStroke(ctx, o.top, 5);
    }
    ctx.beginPath(); ctx.arc(hand[0], hand[1], 22, 0, Math.PI * 2); fillStroke(ctx, skin, 5);
    if (c.marks === 'akaza') { ctx.save(); ctx.strokeStyle = '#2B47A8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hand[0] - 14, hand[1] - 6); ctx.lineTo(hand[0] + 14, hand[1] - 6); ctx.stroke(); ctx.restore(); }
  };
  const handsFront = ['pray', 'hold', 'cover', 'chest', 'sword', 'fists', 'guard'].includes(pose);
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
    if (c.outfit === 'akaza') ctx.save(); else { ctx.save(); ctx.globalAlpha = 0; } ctx.strokeStyle = '#2B47A8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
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
    if (o.suit) {
      sp(ctx, [[230, 482], [282, 482], [256, 560]]); fillStroke(ctx, '#F2F2F2', 4);
      sp(ctx, [[250, 500], [262, 500], [266, 580], [256, 596], [246, 580]]); fillStroke(ctx, o.tie || '#9B1B2A', 3);
      ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(226, 484); ctx.lineTo(248, 620); ctx.moveTo(286, 484); ctx.lineTo(264, 620); ctx.stroke(); ctx.restore();
    } else if (o.tee) {
      ctx.beginPath(); ctx.arc(256, 482, 30, 0, Math.PI); fillStroke(ctx, c.skin, 4);
      if (o.stripes) { ctx.save(); sp(ctx, [[174, 482], [338, 482], [334, 722], [178, 722]]); ctx.clip(); ctx.fillStyle = o.stripes; for (let y = 520; y < 730; y += 36) ctx.fillRect(170, y, 172, 14); ctx.restore(); }
      if (o.sailor) { sp(ctx, [[184, 482], [328, 482], [300, 500], [256, 590], [212, 500]]); fillStroke(ctx, o.trim, 4); ctx.save(); ctx.strokeStyle = '#F2F2F4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(206, 500); ctx.lineTo(256, 578); ctx.lineTo(306, 500); ctx.stroke(); ctx.restore(); sp(ctx, [[242, 590], [270, 590], [282, 630], [256, 618], [230, 630]]); fillStroke(ctx, '#2A4A9A', 3); }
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
    } else if (['slayer', 'tanjiro', 'rengoku', 'zenitsuO', 'tengenO'].includes(c.outfit)) {
      sp(ctx, [[226, 482], [286, 482], [256, 512]]); fillStroke(ctx, '#2B2C36', 4);
      [540, 590, 640].forEach(y => { ctx.beginPath(); ctx.arc(256, y, 7, 0, Math.PI * 2); fillStroke(ctx, o.trim, 3); });
    } else {
      ctx.save(); ctx.strokeStyle = o.trim; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(214, 484); ctx.lineTo(262, 610); ctx.moveTo(298, 484); ctx.lineTo(250, 610); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(214, 484); ctx.lineTo(262, 610); ctx.moveTo(298, 484); ctx.lineTo(250, 610); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    }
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
        } else if (o.haori === 'tri') {
          fillStroke(ctx, '#F2A020');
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
    if (o.haramaki) { rr(ctx, 174, 630, 164, 92, 10); fillStroke(ctx, o.haramaki, 5); ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4; for (let y = 648; y < 720; y += 16) { ctx.beginPath(); ctx.moveTo(178, y); ctx.lineTo(334, y); ctx.stroke(); } ctx.restore(); }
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
  if (o.clouds) {
    const cloud = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); for (const [a, b, r] of [[-18, 4, 16], [0, -8, 20], [20, 2, 16], [2, 10, 16]]) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, 7); } ctx.fillStyle = '#F4F2F0'; ctx.fill(); ctx.scale(0.82, 0.78); ctx.beginPath(); for (const [a, b, r] of [[-18, 4, 16], [0, -8, 20], [20, 2, 16], [2, 10, 16]]) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, 7); } ctx.fillStyle = '#C8141E'; ctx.fill(); ctx.restore(); };
    [[214, 560, 1.1], [300, 650, 1.2], [210, 800, 1.3], [306, 900, 1.2]].forEach(([x, y, k]) => cloud(x, y, k));
  }
  if (o.collar) { sp(ctx, [[196, 500], [206, 420], [306, 420], [316, 500]]); fillStroke(ctx, o.top, 5); }
  if (c.swords3 && pose !== 'sword') { [['#F2F2F4', 0], ['#1A1A1E', 1], ['#B8242A', 2]].forEach(([hc, k]) => { const x0 = 200 - k * 10, y0 = 700 + k * 8, x1 = 150 - k * 46, y1 = 930 - k * 30; limb(ctx, x0, y0, x1, y1, 15, '#2A2228'); limb(ctx, x0, y0, x0 + (x0 - x1) * 0.25, y0 - (y1 - y0) * 0.25, 17, hc); rr(ctx, x0 - 14, y0 - 6, 28, 12, 4); fillStroke(ctx, '#C9A23C', 3); }); }
  if (c.ropes) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 16; for (const y of [560, 640]) { ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(362, y + 8); ctx.stroke(); } ctx.strokeStyle = '#C8A070'; ctx.lineWidth = 9; for (const y of [560, 640]) { ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(362, y + 8); ctx.stroke(); } ctx.restore(); }
  if (c.mace) { const h = p.R; limb(ctx, h[0], h[1] + 20, h[0] + 60, h[1] - 300, 30, '#4A4E58'); ctx.beginPath(); ctx.ellipse(h[0] + 52, h[1] - 250, 46, 110, 0.18, 0, 7); fillStroke(ctx, '#5A5E68', 6); ctx.fillStyle = '#3A3E48'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(h[0] + 40 + k * 8, h[1] - 320 + k * 46, 9, 0, 7); ctx.fill(); } }
  if (c.outfit === 'tanjiro' && pose !== 'sword') { limb(ctx, 330, 700, 400, 760, 16, '#1A1A1E'); rr(ctx, 318, 688, 20, 30, 4); fillStroke(ctx, '#C9A23C', 4); }
  if (handsFront) { drawArm(shL, p.L, true); drawArm(shR, p.R, false); }
  if (c.sickles || c.sickle1) {
    const hs = c.sickle1 ? [p.R] : [p.L, p.R];
    for (const h of hs) { const s2 = h[0] < 256 ? -1 : 1;
      limb(ctx, h[0], h[1] + 10, h[0] + s2 * 6, h[1] - 70, 12, c.sickle1 ? '#5A4030' : '#7A0A14');
      ctx.beginPath(); ctx.moveTo(h[0] + s2 * 6, h[1] - 70); ctx.bezierCurveTo(h[0] + s2 * 120, h[1] - 130, h[0] + s2 * 150, h[1] - 10, h[0] + s2 * 90, h[1] + 40);
      ctx.bezierCurveTo(h[0] + s2 * 110, h[1] - 20, h[0] + s2 * 80, h[1] - 80, h[0] + s2 * 6, h[1] - 56); ctx.closePath();
      if (!c.sickle1) { ctx.save(); ctx.shadowColor = '#FF2030'; ctx.shadowBlur = 16; fillStroke(ctx, '#D01828', 5); ctx.restore(); } else fillStroke(ctx, '#A8ACB4', 5);
    }
  }
  if (pose === 'sword') {
    // sabre tenu verticalement devant
    limb(ctx, 315, 560, 315, 470, 16, '#2A2228');
    if (c.bigSword) { rr(ctx, 280, 60, 70, 410, 8); fillStroke(ctx, '#5A5C64', 6); }
    else { sp(ctx, [[307, 470], [323, 470], [318, 120], [312, 100]]); fillStroke(ctx, c.outfit === 'rengoku' ? '#F2A23A' : '#2A2D33', 5); }
    rr(ctx, 290, 462, 50, 14, 6); fillStroke(ctx, '#C9A23C', 4);
  }
}

export function brandMark(ctx, x, y, k = 1, color = '#E0101C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowColor = color; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 46);
  ctx.moveTo(0, -10); ctx.quadraticCurveTo(-30, -20, -34, -52); ctx.moveTo(0, -10); ctx.quadraticCurveTo(30, -20, 34, -52);
  ctx.moveTo(-14, 20); ctx.lineTo(14, 20); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- API
const cache = new Map();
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
  if (!headOnly) body(ctx, c, pose);
  // cou
  if (!headOnly) { rr(ctx, 234, 400, 44, 96, 6); fillStroke(ctx, c.skin, 5); }
  hairBack(ctx, c, c.hairStyle);
  headPath(ctx, 256, 255, 310, 340);
  if (back) {
    fillStroke(ctx, c.hairStyle === 'bald' ? c.skin : c.hair, LW + 1);
    ctx.save(); headPath(ctx, 256, 255, 310, 340); ctx.clip(); ctx.strokeStyle = c.hairDark; ctx.lineWidth = 5;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(256 + i * 30, 90); ctx.quadraticCurveTo(256 + i * 44, 250, 256 + i * 38, 420); ctx.stroke(); }
    ctx.restore();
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
  if (c.scarf) { ctx.save(); headPath(ctx, 256, 255, 326, 354); ctx.clip(); ctx.beginPath(); ctx.moveTo(60, 190); ctx.quadraticCurveTo(256, 60, 452, 190); ctx.lineTo(452, 0); ctx.lineTo(60, 0); ctx.closePath(); fillStroke(ctx, c.scarf, 6); ctx.restore(); headPath(ctx, 256, 255, 316, 346); ctx.lineWidth = LW; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(400, 160); ctx.lineTo(450, 130); ctx.lineTo(440, 190); ctx.closePath(); fillStroke(ctx, c.scarf, 5); }
  if (c.zoroBandana) { ctx.save(); headPath(ctx, 256, 255, 326, 354); ctx.clip(); ctx.beginPath(); ctx.moveTo(60, 210); ctx.quadraticCurveTo(256, 150, 452, 210); ctx.lineTo(452, 0); ctx.lineTo(60, 0); ctx.closePath(); fillStroke(ctx, '#1A1A1E', 6); ctx.restore(); }
  if (c.earrings3 && !back) { ctx.save(); ctx.strokeStyle = '#E8C040'; ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(404, 290 + k * 20, 6, 9, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
  if (c.strawHat) {
    ctx.beginPath(); ctx.ellipse(256, 156, 236, 44, 0, 0, Math.PI * 2); fillStroke(ctx, '#EAC35A');
    sp(ctx, [[150, 152], [160, 64], [210, 36], [302, 36], [352, 64], [362, 152]]); fillStroke(ctx, '#EAC35A');
    ctx.save(); sp(ctx, [[150, 152], [160, 64], [210, 36], [302, 36], [352, 64], [362, 152]]); ctx.clip(); ctx.strokeStyle = 'rgba(140,100,30,0.35)'; ctx.lineWidth = 3; for (let y = 50; y < 150; y += 12) { ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(372, y); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(140,100,30,0.35)'; ctx.lineWidth = 3; for (let r2 = 0.55; r2 < 1; r2 += 0.15) { ctx.beginPath(); ctx.ellipse(256, 156, 236 * r2, 44 * r2, 0, 0, Math.PI); ctx.stroke(); } ctx.restore();
    rr(ctx, 152, 110, 208, 30, 4); fillStroke(ctx, '#C8242C', 5);
  }
  if (c.crown) { sp(ctx, [[160, 120], [170, 40], [210, 90], [256, 20], [302, 90], [342, 40], [352, 120]]); fillStroke(ctx, '#E8C040', 6); for (const x of [210, 256, 302]) { ctx.beginPath(); ctx.arc(x, 104, 10, 0, 7); ctx.fillStyle = '#C8101C'; ctx.fill(); } }
  if (c.horned) { ctx.save(); ctx.beginPath(); ctx.ellipse(256, 150, 168, 110, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#8A8E98', 7); rr(ctx, 86, 140, 340, 28, 6); fillStroke(ctx, '#6A6E78', 5); for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(256 + s2 * 140, 110); ctx.quadraticCurveTo(256 + s2 * 250, 80, 256 + s2 * 230, -10); ctx.quadraticCurveTo(256 + s2 * 200, 60, 256 + s2 * 120, 70); ctx.closePath(); fillStroke(ctx, '#F2ECDC', 6); } ctx.restore(); }
  if (c.topHat) { rr(ctx, 150, 120, 212, 22, 6); fillStroke(ctx, '#141218', 5); rr(ctx, 180, 0, 152, 130, 6); fillStroke(ctx, '#1E1C22', 6); rr(ctx, 180, 96, 152, 18, 2); ctx.fillStyle = '#C8242C'; ctx.fill(); }
  if (c.chopperHat) { for (const s2 of [-1, 1]) { ctx.save(); ctx.strokeStyle = '#8A5A30'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(256 + s2 * 110, 110); ctx.lineTo(256 + s2 * 190, 30); ctx.moveTo(256 + s2 * 160, 60); ctx.lineTo(256 + s2 * 210, 70); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.ellipse(256, 140, 190, 36, 0, 0, 7); fillStroke(ctx, '#E8608A', 6); rr(ctx, 150, 20, 212, 124, 40); fillStroke(ctx, '#E8608A', 6); ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(226, 50); ctx.lineTo(286, 110); ctx.moveTo(286, 50); ctx.lineTo(226, 110); ctx.stroke(); ctx.restore(); }
  if (c.chains && !headOnly) { ctx.save(); for (const [x0, y0, x1, y1] of [[120, 470, 400, 760], [390, 470, 110, 780], [100, 640, 420, 650], [150, 860, 370, 880]]) { const n = 14; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; ctx.beginPath(); ctx.ellipse(x, y, 14, 9, Math.atan2(y1 - y0, x1 - x0) + (k % 2 ? 1.57 : 0), 0, 7); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#8A9098'; ctx.stroke(); } } ctx.restore(); }
  if (c.xScar && !headOnly && !back) { ctx.save(); ctx.strokeStyle = '#A0503A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(230, 540); ctx.lineTo(282, 610); ctx.moveTo(282, 540); ctx.lineTo(230, 610); ctx.stroke(); ctx.restore(); }
  if (c.marineCap) {
    ctx.beginPath(); ctx.ellipse(256, 146, 176, 30, 0, 0, Math.PI * 2); fillStroke(ctx, '#F4F4F6');
    sp(ctx, [[110, 146], [124, 84], [256, 66], [388, 84], [402, 146]]); fillStroke(ctx, '#F4F4F6');
    rr(ctx, 112, 112, 288, 30, 4); fillStroke(ctx, '#2A4A9A', 5);
    if (!back) { ctx.save(); ctx.fillStyle = '#F4F4F6'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MARINE', 256, 128); ctx.restore(); }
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
