import * as THREE from 'three';
import { camino, type Lejos, type Toma } from '../guion';
import type { Puesto } from '../motor/mundos';
import type { V3 } from '../viaje';
import { entre, late, r, ss } from '../engine/curvas';
import { EN_HOJA, M_CEL, M_HOJA, MIA, suelo } from '../mundos/vivo';
import { base, g, v3 } from './comun';

// How the leaf hangs, seen from where we come; and where everything is, in metres, from our cell.
const N_L = v3([0.30, 0.60, 0.74]).normalize(), X_L = v3([0.92, 0.06, -0.42]); X_L.addScaledVector(N_L, -X_L.dot(N_L)).normalize();
const Y_L = N_L.clone().cross(X_L), R_L = base(X_L.toArray() as V3, Y_L.toArray() as V3, N_L.toArray() as V3);
const O: V3 = [0, 0, 0], oHoja = v3([EN_HOJA[0], EN_HOJA[1], 0]).applyMatrix3(R_L).multiplyScalar(-M_HOJA), oArbol = v3(MIA).negate(), oValle = oArbol.clone().add(new THREE.Vector3(0, -suelo(0, 0) * 1000, 0));
const hojaC = oHoja.clone().add(v3([0.03, 0, 0]).applyMatrix3(R_L).multiplyScalar(M_HOJA)), de = (x: number, y: number, z: number): V3 => [oArbol.x + x, oArbol.y + y, oArbol.z + z], ar = (v: THREE.Vector3) => v.toArray() as V3, L = Math.log10;
/** Beats from the first sight of the cell: it divides at 19, the leaf breathes at 36, half way at 55, leaf 67, you 81, tree 93, valley 108. */
const SUBE: Lejos[] = [
  [0, L(1.1e-5), 84, 6, O, 50, 0.030, -58], [7, L(3.2e-5), 74, 16, O, 46, 0.018, -58], [16, L(5.4e-5), 52, 26, O, 42, 0.012, -58], [26, L(5.2e-5), 24, 40, O, 42, 0.012, -54], [34, L(7.0e-5), 6, 44, O, 42, 0.012, -40],
  [43, L(1.6e-4), -6, 20, O, 46, 0.018, -22], [55, L(2.6e-4), 6, 14, O, 44, 0.016, -6], [62, L(8e-4), 14, 20, O, 44, 0.014], [68, L(1.5e-2), 22, 28, ar(hojaC.clone().multiplyScalar(0.3)), 42, 0.012], [74, L(0.125), 27, 40, ar(hojaC), 42, 0.014],
  [80, L(0.20), 34, 32, ar(hojaC), 42, 0.020], [87, L(3.6), 46, -4, [-0.9, -0.6, -0.9], 56, 0.012], [94, L(12), 40, -9, de(0, 4.0, 0), 52, 0.005], [101, L(20), 8, 1, de(0, 4.6, 0), 44, 0.004], [108, L(23), -30, 5, de(0, 4.8, 0), 44, 0.003],
  [114, L(330), -22, 17, de(0, 30, -60), 48, 0.0015], [120, L(2600), -10, 12, de(-100, 330, -900), 50], [128, L(4100), 2, 11, de(-200, 560, -1350), 52], [136, L(9000), 6, 24, de(-200, 560, -1350), 52],
];
const C = camino(SUBE);
/** The living worlds, at their place, seen from l (log10, metres). parte: how far the cell has divided; anillos: how many rings of cells there are. */
export function vida(l: number, D: number, parte: number, anillos: number): [string, Puesto][] {
  const s: [string, Puesto][] = [], pon = (n: string, m: number, o: THREE.Vector3, p: Puesto) => s.push([n, { ...p, esc: m / D, o: [o.x / D, o.y / D, o.z / D] }]), Z = new THREE.Vector3();
  const aCel = 1 - ss(-3.75, -3.2, l), verde = ss(-3.0, -2.45, l), tinte: V3 = [1 - 0.72 * verde, 1 + 0.25 * verde, 1 - 0.1 * verde];
  if (l < -3.1) pon('celula', M_CEL, Z, { a: aCel * g(l, [-5, 0.7], [-4.25, 1], [-4.02, 0.22], [-3.7, 0.04]), v: parte, m: R_L });
  if (anillos > -1 && l < -1.5) { const a = (1 - ss(-2.35, -1.6, l)) * g(l, [-3.0, 1], [-2.55, 0.42], [-2.1, 0.10], [-1.6, 0.03]); pon('tejido', M_CEL, Z, { a: a * ss(0, 0.6, anillos), v: anillos, w: 1, m: R_L, tinte, partes: { granos: 1.5 } }); }
  if (l > -3.1 && l < 0.4) { const a = ss(-3.0, -2.3, l) * (1 - ss(-0.35, 0.3, l)); pon('hoja', M_HOJA, oHoja, { a, v: (D / M_HOJA) * 1.25, m: R_L, partes: { hebras: g(l, [-2.6, 0.30], [-1.7, 0.42], [-1.0, 0.62], [-0.5, 0.5]), granos: g(l, [-3, 0.13], [-2.4, 0.10], [-1.7, 0.13], [-1.0, 0.34], [-0.4, 0.2]) } }); }
  if (l > -1.1 && l < 2.6) pon('arbol', 1, oArbol, { a: 1 - ss(2.0, 2.55, l), v: 0.05 + 1.3 * ss(-0.6, 1.25, l), w: D * 0.95 + 0.5, partes: { hebras: ss(-0.55, 0.05, l) * g(l, [-0.2, 0.7], [0.5, 0.42], [1.3, 1.4], [2.2, 0.6]), granos: ss(-0.55, 0.05, l) * g(l, [1.0, 0.6], [1.4, 0.9], [2.2, 0.15]), hojas: ss(-1.0, -0.1, l) * g(l, [-0.8, 0.55], [-0.2, 0.20], [0.5, 0.034], [1.0, 0.060], [1.3, 0.10], [2.2, 0.05]) } });
  if (l > 1.2) { const v = ((D / 1000) * 1.6 + 0.02) * 1.6; pon('valle', 1000, oValle, { a: 1, v, w: ss(2.0, 2.55, l), partes: { tapa: ss(2.1, 2.4, l), granos: ss(1.75, 2.5, l) * g(l, [2.3, 0.35], [2.9, 0.75], [3.3, 1.5], [3.6, 2.2]), arboles: ss(1.2, 1.75, l) * g(l, [1.6, 2.4], [2.0, 1.6], [2.5, 0.9], [2.9, 0.42], [3.25, 0.09], [3.6, 0.035]), espejo: ss(2.6, 3.2, l) * 0.55 } }); }
  return s;
}
/** How far the cell's division has got. */
const PARTE = (b: number) => r(19.5, 32, b);

export { oArbol, R_L };
/** The nucleus of our cell: how big it is (log10, metres). */
const M_NUC = Math.log10(0.40 * M_CEL);
export const ACTO2: Toma[] = [
  { id: 'adn', m: -9, desde: 182, llega: 5, nido: { en: [0.42, 0, 0] }, polvo: 0.3,
    up: [0, 0.12, 1], via: [[0, [2.0, 1.2, 0.5], [0.2, 0, 0], 48, 0.012], [6, [2.1, -1.9, 0.6], [0, 0, 0.1], 56, 0.010], [13, [-1.2, -3.0, 0.9], [0, 0, 0.2], 56, 0.012], [18, [-3.6, -2.6, 1.6], [0, 0, 0.4], 56, 0.012], [23, [-4.4, -1.0, 2.0], [0, 0, 0.6], 54, 0.012]],
    luz: ({ b, l }) => [['adn', { a: 1.5 * g(l, [0, 0.6], [0.5, 1]), v: 6 - 1.6 * ((b + 1) % 13) }]] },
  { id: 'carrete', m: -8, desde: 200, llega: 4.5, nido: { en: [0.85, 0.27, 0.2], gira: [0, 1.57, 0] }, cruce: [0.1, 0.45, 0.1, 0.5], polvo: 0.4,
    via: [[0, [1.6, 0.9, 1.4], [0.1, 0, 0], 46, 0.014], [6, [0.7, 0.8, 1.5], [0, 0, 0], 44, 0.012], [12, [-0.6, 0.9, 2.0], [0, 0, 0], 46, 0.010], [17, [-1.0, 1.0, 3.0], [0, 0, 0], 48, 0.010]],
    luz: ({ b, l }) => [['carrete', { a: 0.8 }], ['cromatina', { a: ss(3, 7, b) * 0.9, v: 3 * 10 ** (l - M_NUC - 8), esc: 10 ** (M_NUC + 8), partes: { granos: 0.5, carretes: 1.6 } }]] },
  { id: 'cromatina', m: M_NUC, desde: 212, llega: 6, nido: { en: [0, 0, 0] }, cruce: [0.3, 0.7, 0.1, 0.5], polvo: 0.4,
    via: [[0, [0.05, 0.03, 0.12], [0, 0, 0], 56, 0.012], [6, [0.20, 0.16, 0.62], [0, 0, 0], 56, 0.012], [12, [-0.45, 0.35, 1.15], [0, 0, 0], 52, 0.010], [19, [-0.7, 0.4, 1.5], [0, 0, 0], 50, 0.010]],
    luz: ({ l }) => [['cromatina', { a: 0.8, v: 10 ** l * 3, partes: { granos: 1, carretes: 1.6 } }]] },
  { id: 'celula', marcas: [['divide', 245], ['respira', 262], ['mitad', 281], ['hoja', 293], ['tu', 307], ['arbol', 319], ['valle', 334]], desde: 226, llega: 5, nido: { en: [0, 0, 0] }, cruce: [0.4, 0.95, 0.1, 0.6], m: C.m, camino: C, cielo: (b) => 70 * ss(1.7, 3.2, C.m(b)), polvo: 0.5,
    luz: ({ b }) => { const s = vida(C.m(b), 10 ** C.m(b), PARTE(b), b < 31 ? -1 : 2 ** ((b - 31) * 0.30) - 1); if (b > 127) for (const [n, p] of s) if (n === 'valle') p.partes!.tapa = 1 - ss(128, 130.2, b); return s; },
    tu: (b, t) => [0, 0, 0, ss(35, 38, b) * late(t)] },
];
void entre;
