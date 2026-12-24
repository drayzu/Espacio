import type { Toma } from '../guion';
import { entre, late, mez, ss } from '../engine/curvas';
import { VECINAS } from '../vecinas';
import { OLA } from '../mundos/estrellas';
import { g } from './comun';

/** Where we are in the galaxy (its radius: 53 000 light-years), and how far it has turned at beat b of its year. */
const SOL_G = 0.50, VUELTA = (b: number) => 6.2832 * ss(2, 12.5, b);
/** The flare: it grows, breaks and goes. */
const ARDE = (b: number) => ss(5.2, 7.4, b) * (1 - 0.55 * ss(9, 14, b)), SALE = (b: number) => ss(6.6, 15, b);

/** Among stars. */
export const ACTO4: Toma[] = [
  { id: 'vecinas', m: 17, desde: 508, llega: 5, nido: { en: [0, 0, 0] }, cielo: (b) => 26 * (1 - 0.4 * ss(3, 6, b)), polvo: 0.4,
    via: [[0, [0.05, 0.02, 0.16], [0, 0, 0], 50], [5, [0.30, 0.18, 0.75], [0, -0.03, 0], 52, 0.002], [12, [-0.75, 0.42, 1.25], [0, -0.14, 0], 54, 0.001], [17, [-1.15, 0.50, 1.1], [0, -0.14, 0], 54]],
    luz: ({ b, l }) => [['vecinas', { a: 1, v: ss(3, 8, b), partes: { hebras: 1 } }], ['foco', { a: 1.2, esc: Math.min(0.03 * 10 ** l, 0.012), tinte: [1, 0.86, 0.62] }]], tu: (b, t) => [0, 0, 0, 0.7 * ss(2, 4, b) * late(t)] },
  { id: 'proxima', m: 8.03, desde: 519, llega: 4.5, nido: { en: [VECINAS[2][0], VECINAS[2][1], VECINAS[2][2]] }, cielo: 30, polvo: 0.4, film: [0.5, 0.7, 0.14, 1.05],
    via: [[0, [0.6, 0.6, 3.6], [0, 0, 0], 44], [4.5, [0.7, 0.35, 2.3], [0.45, 0.1, 0], 46, 0.003], [8, [0.4, 0.45, 2.7], [0.75, 0.25, 0], 52, 0.002], [12, [-0.2, 0.6, 3.6], [0.7, 0.3, 0], 52], [17, [-0.6, 0.7, 4.4], [0.6, 0.3, 0], 50]],
    destello: (b) => 0.45 * entre(6.5, 7.1, 7.1, 9.5, b),
    luz: ({ b }) => [['proxima', { a: 0.85, v: ARDE(b), w: SALE(b), partes: { arcos: 0.5 } }], ['solLejos', { a: 1.4, o: [900, 260, -2400], esc: 20, tinte: [1, 0.95, 0.85] }], ['foco', { a: 1.6 * entre(5.8, 7.0, 7.2, 11, b), o: [0.85, 0.35, 0.35], esc: 0.03 + 0.07 * ss(6, 8, b), tinte: [1, 0.72, 0.5] }]] },
  { id: 'ola', m: 19, desde: 531, llega: 6, nido: { en: [1.2, 0.9, 2.2] }, cielo: 22, polvo: 0.5, estela: 0.15,
    via: [[0, [1.6, 1.1, 3.0], [1.2, 0.9, 0], 54], [6, [2.2, 1.9, 3.3], [0.4, 0.0, -0.4], 60, 0.002], [12, [0.3, 2.8, 4.0], [-0.1, -0.1, -0.3], 62, 0.001], [17, [-1.4, 3.9, 5.0], [-0.1, -0.2, 0], 62]],
    luz: ({ b, l }) => [['ola', { a: (0.1 + 0.32 * ss(3, 6.5, b)) * g(l, [-1, 0.1], [0.3, 1]), v: mez(0.25, 1.25, ss(3, 11, b)), w: ss(6, 13, b) }]], tu: (b, t) => [1.2, 0.9 + 0 * OLA(0), 2.2, 0.7 * ss(3, 5, b) * late(t)] },
  { id: 'galaxia', m: 20.7, desde: 548, llega: 7, nido: { en: [SOL_G, 0.0008, 0] }, cielo: 0, polvo: 0.3, cruce: [0.3, 0.75, 0.15, 0.6],
    via: [[0, [0.62, 0.05, 0.16], [0.1, 0, 0], 56], [7, [0.95, 0.16, 0.62], [0, 0, 0], 58, 0.003], [14, [0.55, 0.85, 1.35], [0, 0, 0], 52], [20, [0.2, 1.1, 1.5], [0, 0, 0], 50]],
    luz: () => [['galaxia', { a: 0.75 }], ['foco', { a: 0.35, esc: 0.05, tinte: [1, 0.78, 0.5] }]], tu: (b, t) => [SOL_G, 0.002, 0, 0.85 * ss(4, 7, b) * late(t)] },
  { id: 'anio', m: 20.7, desde: 563, llega: 3, cielo: 0, polvo: 0.2,
    via: [[0, [0.3, 1.1, 1.5], [0, 0, 0], 50], [7, [0.15, 1.7, 0.7], [0, 0, 0], 48], [12, [-0.5, 0.42, 1.05], [-0.05, 0, 0], 52, 0.002], [19, [-0.55, 0.30, 0.8], [0, 0, 0], 50]],
    luz: ({ b, l }) => [['galaxia', { a: 0.75 * g(l, [-3, 0.03], [-1.2, 0.15], [-0.3, 1]), v: VUELTA(b) }], ['foco', { a: 0.35 * ss(-1.2, -0.1, l), esc: 0.05, tinte: [1, 0.78, 0.5] }]], tu: (b) => [SOL_G * Math.cos(VUELTA(b)), 0.002, SOL_G * Math.sin(-VUELTA(b)), 0.95] },
  { id: 'sagitario', m: 10.08, desde: 577, llega: 7, nido: { en: [0, 0, 0] }, cielo: 0, polvo: 0.3, cruce: [0.3, 0.7, 0.25, 0.7], film: [0.5, 0.72, 0.10, 1.02],
    via: [[0, [6, 6, 60], [0, 0, 0], 46], [7, [5, 3.2, 21], [0, 0, 0], 46], [13, [-5, 1.9, 13.5], [0, 0.2, 0], 48], [20, [-9, 0.9, 9.5], [0, 0.3, 0], 50]],
    luz: ({ l }) => [['agujero', { a: 0.19 * g(l, [1.2, 2.6], [1, 0.4]), partes: { aro: 3 } }], ['enjambre', { a: 0.8, partes: { hebras: ss(1.45, 2.3, l), estrellas: ss(1.3, 2.0, l) } }], ['foco', { a: ss(2, 3, l) * (1 - ss(5, 7, l)), esc: Math.min(60, 0.06 * 10 ** l), tinte: [1, 0.8, 0.55] }]] },
];
