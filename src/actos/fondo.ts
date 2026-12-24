import { camino, type Lejos, type Toma } from '../guion';
import type { Puesto } from '../motor/mundos';
import type { V3 } from '../viaje';
import { entre, late, r, ss } from '../engine/curvas';
import { OJO, PASO } from '../mundos/fondo';
import { oArbol, vida } from './vivo';
import { giro } from './comun';

const O: V3 = [0, 0, 0], L = Math.log10, arb = (y: number): V3 => [oArbol.x * 0.9, oArbol.y + y, oArbol.z * 0.9];
/** From you to the bottom: thirty four powers of ten in one fall, through everything there is on the way. */
const BAJA: Lejos[] = [
  [0, L(16), 24, 3, O, 40, 0], [5.4, L(17), 22, 3, O, 40, 0], [9.5, L(19), 18, 2, arb(5.6), 42, 0.003], [12.0, L(9), 22, 6, arb(6.2), 46, 0.004], [14.2, L(0.25), 28, 34, O, 50, 0.012], [16.2, L(2.2e-3), 14, 40, O, 54, 0.012], [18.2, L(5.0e-5), 30, 34, O, 56, 0.014],
  [20.4, -8.3, 60, 20, O, 60, 0.010], [21.8, -9.9, 90, 10, O, 60, 0.004], [23.6, -14.1, 130, 0, O, 60, 0.004], [24.8, -15.2, 160, -6, O, 60, 0.004], [27.5, -21, 200, 0, O, 64], [30.5, -30, 230, 6, O, 66], [33.5, -34.4, 240, 14, O, 60], [37, -34.8, 246, 18, O, 52],
];
const C = camino(BAJA);
const dentro = (n: string, m: number, l: number, a: number, p: Partial<Puesto> = {}): [string, Puesto] => [n, { a, esc: 10 ** (m - l), ...p }];

/** Here, and the bottom. */
export const ACTO0: Toma[] = [
  { id: 'aqui', marcas: [['caida', 9.5]], desde: 0, llega: 1, m: C.m, camino: C, polvo: 0.3, cielo: (b) => 26 * ss(7, 10, b) * (1 - ss(13, 14.5, b)),
    luz: ({ b }) => {
      const l = C.m(b), nace = ss(5.6, 10.5, b), s = l > -5.2 ? vida(l, 10 ** l, 0, 60).filter(([n]) => n !== 'valle') : [];
      for (const [n, p] of s) if (n === 'celula') p.a *= 0.26 - 0.18 * ss(-4.3, -4.9, l); else if (n === 'arbol') { p.w = 0.01 + 24 * nace ** 1.6; p.v = 0.05 + 1.3 * ss(8.2, 11.5, b); p.a *= ss(5.6, 6.6, b); }
      if (l < -4.7 && l > -7) s.push(dentro('cromatina', -5.1, l, entre(-7, -6.4, -5.2, -4.7, l) * 0.5, { v: 3 }));
      if (l < -8.2 && l > -9.7) s.push(dentro('adn', -9, l, 0.45 * entre(-9.6, -9.1, -8.6, -8.2, l), { m: giro(0, 1.2, 0) }));
      if (l < -8.9 && l > -14) s.push(dentro('atomo', -9.95, l, 0.9 * ss(-13.2, -10.4, l) * ss(-8.9, -9.3, l), { v: 1 }));
      if (l < -12 && l > -16) s.push(dentro('nucleo', -15.08, l, ss(-12, -13, l) * ss(-15.6, -15, l)));
      if (l < -14.6 && l > -17) s.push(dentro('proton', -15.08, l, ss(-14.6, -15, l) * ss(-16.4, -15.6, l)));
      if (b > 12) s.push(['pozo', { a: ss(12, 14, b) * (0.35 + 0.65 * ss(-15, -17, l)) * (1 - ss(-33.2, -34.6, l)), v: (-l * 2.302585) / 6.4 }]);
      return s;
    },
    tu: (b, t) => [0, 0, 0, ss(-0.2, 0.8, b) * (1 - ss(17, 18.6, b)) * late(t)] },

  { id: 'espuma', m: -35, desde: 32, llega: 5, nido: { en: [0, 0.3, 0] }, polvo: 0.2, cruce: [0.3, 0.9, 0.1, 0.7],
    via: [[0, [0.6, 0.9, 2.4], [0, 0.3, 0], 50, 0.014], [6, [0.5, 1.3, 4.4], [0, 0.2, 0], 48, 0.010], [16, [1.6, 1.6, 3.6], [0.1, 0.2, -0.3], 50, 0.012], [26, [2.2, 0.75, 1.5], [0.2, 0.45, -1.4], 56, 0.020], [32, [1.6, 1.0, 1.2], [0, 0.9, -2], 56, 0.016]],
    luz: ({ b }) => [['espuma', { a: 0.62, v: ss(0.5, 11, b), w: ss(9, 16, b) }]] },

  { id: 'union', m: -31.5, desde: 58, llega: 5, nido: { en: [0, 0, -8.6] }, polvo: 0.4, cruce: [0.25, 0.75, 0.1, 0.5],
    via: [[0, [0.3, 0.4, -6.4], [0, 0, -8.6], 50, 0.01], [6, [1.1, 0.9, 4.5], [0, 0, -3], 60, 0.004], [11, [1.6, 1.3, 11.5], [0, 0, 2], 66, 0.003], [15, [0.4, 0.8, 15], [0, 0, 4], 66, 0.002], [20, [0, 0.6, 18], [0, 0, 6], 62, 0.002]],
    luz: ({ b }) => [['union', { a: 0.34 * ss(2.7, 6.5, b), v: ss(2.5, 11, b) }]] },

  // It leaves the three forces ahead, a light on the horizon; and the crash comes out of that same horizon.
  { id: 'desierto', m: (b) => -30.2 + 11.3 * ss(3.5, 18, b), desde: 72, llega: 4, estela: 0, nido: { en: [0, OJO, -40] }, polvo: 0.3, cruce: [0.55, 1, 0.25, 0.85], cielo: (b) => 16 * ss(1, 5, b) * (1 - ss(17, 19, b)),
    via: [[0, [0, OJO + 0.4, 8], [0, OJO, -20], 46, 0], [4, [0, OJO, -PASO * 1.2], [0, OJO - 0.2, -60], 50, 0.002], [17, [0, OJO, -PASO * 13.4], [0, OJO, -PASO * 13.4 - 40], 54, 0.002], [19, [0, OJO, -PASO * 15.4], [0, OJO, -PASO * 15.4 - 40], 58, 0], [24, [0, OJO, -PASO * 17], [0, OJO, -PASO * 17 - 40], 58, 0]],
    lee: (b) => -31 + 12 * r(1, 18, b),
    luz: ({ b }) => { const v = -PASO * 1.2 + 0, z = b < 4 ? v : v - (b - 4) * PASO; return [['desierto', { a: 1, v: 0.8, q: [z, 0, 0, 0], partes: { numeros: 3.6, granos: 2.6 + 2 * ss(4, 7, b) } }]]; } },

  { id: 'choque', m: -19, desde: 90, llega: 3.2, nido: { en: [0, OJO, -PASO * 17 - 30] }, polvo: 0.2, cruce: [0.2, 0.7, 0.2, 0.7],
    via: [[0, [0.4, 0.25, 6.4], [0, 0, 0], 52, 0], [4, [0.75, 0.40, 3.4], [0, 0, 0], 60, 0.006], [7, [2.0, 0.9, 4.4], [0, 0, 0], 64, 0.003], [12, [4.4, 1.6, 3.2], [0, 0, 0], 62, 0.003], [17, [3.2, 1.0, 1.6], [0, 0, 0], 62, 0.006], [21, [1.6, 0.5, 0.8], [0, 0, 0], 62, 0.006]],
    destello: (b) => 0.85 * ss(4.10, 4.22, b) * Math.exp(-Math.max(0, b - 4.22) * 2.6),
    luz: ({ b }) => [['choque', { a: 1, v: (b - 4.2) * (b < 4.2 ? 0.42 : 0.42), w: ss(0.6, 3.6, b), partes: { trazas: 0.62, haces: 0.8, detector: 0.8, torres: 0.6 } }]] },
];
