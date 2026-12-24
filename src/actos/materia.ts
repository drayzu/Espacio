import type { Toma } from '../guion';
import { curva, late, ss } from '../engine/curvas';
import { CARBONO } from '../mano';
import { giro } from './comun';

/** How far the quark is pulled, when it breaks, and what is born. */
const TIRA = (b: number) => curva(b, [0, 0], [1.5, 0.02], [6.4, 1]), ROMPE = 6.8;
/** How the hand has turned the atom: the same in both shots, or it jumps from one to the other. */
const GIRO = (): [number, number] => [-CARBONO.y * 1.6, CARBONO.x * 2.2];
/** What you are made of. */
export const ACTO1: Toma[] = [
  { id: 'proton', m: -15.08, desde: 108, llega: 4, nido: { en: [0.1, 0.05, 0] }, polvo: 0.3,
    via: [[0, [0, 0.3, 3.6], [0, 0, 0], 40, 0.01], [6, [0.5, 0.4, 2.6], [0, 0, 0], 42, 0.014], [15, [1.9, 0.5, 2.4], [0, 0, 0], 44, 0.012], [20, [2.2, 0.4, 3.0], [0.2, 0, 0], 44, 0.01]],
    luz: () => [['proton', { a: 0.55, v: 0, w: 0 }]] },
  { id: 'solo', m: -15.08, desde: 123, llega: 3, polvo: 0.3,
    via: [[0, [2.1, 0.4, 2.6], [0.2, 0, 0], 44, 0.01], [6, [1.0, 0.3, 4.4], [0, 0, 0], 50, 0.008], [12, [0.2, 0.5, 4.2], [0, 0, 0], 48, 0.006], [18, [0, 0.6, 4.6], [0, 0, 0], 44, 0.006]],
    destello: (b) => 0.55 * ss(ROMPE - 0.06, ROMPE, b) * Math.exp(-Math.max(0, b - ROMPE) * 3.2),
    luz: ({ b }) => [['proton', { a: 0.55, v: TIRA(b), w: ss(ROMPE, ROMPE + 3.4, b) }]] },
  { id: 'nucleo', m: -15.08, desde: 136, llega: 4.5, nido: { en: [0, 0, 1.55] }, cruce: [0.5, 0.95, 0.1, 0.6], polvo: 0.4,
    via: [[0, [0.4, 0.8, 7.0], [0, 0, 0], 42, 0.01], [8, [3.0, 1.6, 6.0], [0, 0, 0], 44, 0.014], [15, [5.2, 1.4, 4.0], [0, 0, 0], 44, 0.012], [19, [6.0, 1.6, 4.0], [0, 0, 0], 44, 0.01]],
    luz: () => [['nucleo', { a: 1.5 }]] },
  // Out from the lentil, down the nave, and back through the great rose (z 0.95, y 0.285).
  { id: 'vacio', m: -10, desde: 149, llega: 6, nido: { en: [0, 0.012, 0] }, polvo: 0.3, cielo: (b) => 10 * ss(13, 16, b),
    via: [[0, [0.012, 0.026, 0.13], [0, 0.012, 0], 50, 0.01], [4.5, [0.022, 0.034, 0.36], [0, 0.11, -0.20], 66, 0.006], [9.4, [0, 0.18, 0.70], [0, 0.18, -0.4], 68, 0.005], [11.6, [0, 0.285, 0.93], [0, 0.26, -0.3], 62, 0.004], [13.4, [0, 0.285, 1.27], [0, 0.283, 0.3], 54, 0.003], [15.6, [0.05, 0.32, 1.62], [0, 0.24, 0.3], 54, 0.004], [20, [0.3, 1.0, 2.6], [0, 0, 0], 46, 0.004]],
    luz: ({ b, lA }) => { const cerca = lA([0, 0.012, 0]); return [['catedral', { a: 0.9, v: ss(1.0, 8.5, b), w: Math.min(1, Math.max(0, (b - 14.2) / 4.8)), q: [ss(11.2, 12.8, b), ss(12.6, 14.4, b), ...GIRO()] }], ['atomo', { a: 1.5 * ss(17, 19.4, b), v: 1, m: giro(...GIRO(), 0), esc: 0.5 }], ['foco', { a: (1 - 0.6 * ss(15, 19, b)) * ss(-3.0, -1.9, cerca), o: [0, 0.012, 0], esc: Math.min(0.004, 0.022 * 10 ** cerca) }]]; } },
  { id: 'atomo', m: -10, desde: 168, llega: 3.5, polvo: 0.4,
    via: [[0, [0.4, 0.7, 2.5], [0, 0, 0], 44, 0.006], [7, [1.3, 0.5, 1.9], [0, 0, 0], 44, 0.012], [14, [2.0, 0.4, 1.4], [0, 0, 0], 44, 0.012], [18, [2.0, 0.4, 1.2], [0, 0, 0], 44, 0.012]],
    luz: () => [['atomo', { a: 1.5, v: 1, m: giro(...GIRO(), 0), esc: 0.5 }], ['foco', { a: 0.4, esc: 0.004 }]] },
];
void late;
