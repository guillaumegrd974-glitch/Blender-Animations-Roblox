// One Piece arc 1 : Romance Dawn — montage dynamique 16:9 (≈1 plan par seconde)
import { SHOTS1 } from './shots1.js';
import { SHOTS2 } from './shots2.js';
import { T2, END2 } from './times2.js';
export const SHOTS = [...SHOTS1, ...SHOTS2.map(s => ({ t: T2[s.w] - 0.05, build: s.build }))];
export const END = END2;
