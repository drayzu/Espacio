import * as THREE from 'three';
import type { Toma } from '../guion';
import type { Puesto } from '../motor/mundos';
import type { V3 } from '../viaje';
import { curva, entre, late, mez, r, ss } from '../engine/curvas';
import { AQUI_T, PLANETAS } from '../mundos/direccion';
import { base, g, v3 } from './comun';

/** Our address: from the ground to the last comet of the Sun. */
const a3 = (v: THREE.Vector3) => v.toArray() as V3;
/** Two directions made one frame: x the first; y the part of the second that is square to it. */
const marco = (a: THREE.Vector3, b: THREE.Vector3) => { const x = a.clone().normalize(), y = b.clone().addScaledVector(x, -b.dot(x)).normalize(); return base(a3(x), a3(y), a3(x.clone().cross(y))); };
// Where the valley is on the Earth as we see it (at dawn), and how the Earth is turned for it to be there.
const AQUI = v3([0.42, -0.36, 0.83]).normalize(), LUZ = v3([0.66, 0.30, 0.50]).normalize(), M_T = marco(AQUI, v3([-0.22, 1, 0.1])).multiply(marco(v3(AQUI_T), v3([0, 1, 0])).transpose()), M_TI = M_T.clone().transpose();
/** The Sun, over the horizon of the valley: how high (degrees). */
const HACIA = LUZ.clone().addScaledVector(AQUI, -LUZ.dot(AQUI)).normalize(), solA = (e: number) => HACIA.clone().multiplyScalar(Math.cos((e * Math.PI) / 180)).addScaledVector(AQUI, Math.sin((e * Math.PI) / 180)), E0 = (Math.asin(LUZ.dot(AQUI)) * 180) / Math.PI;
const luz = (s: THREE.Vector3): [number, number, number, number] => [...a3(s.clone().applyMatrix3(M_TI)), 0];
/** Standing on that place: up is up, and the Sun comes out in front. */
const PIE = base(a3(AQUI.clone().cross(HACIA.clone().negate())), a3(AQUI), a3(HACIA.clone().negate())), PIE_I = PIE.clone().transpose(), GIRA = (() => { const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().setFromMatrix3(PIE)); return [e.x, e.y, e.z] as V3; })();
const M_TP = PIE_I.clone().multiply(M_T), R_E = 127420, BAJO: V3 = [0, -1.063 * R_E, 0];
/** At the Station there are sixteen sunrises a day: one of them. */
const ALTURA = (b: number) => curva(b, [0, E0], [5, -34], [7.5, -30], [12.5, 3.5], [20, 13]);

// The row: every planet that fits between the Earth and the Moon (unit 100 000 km).
const RT = 0.06371, LUNA = 4.03, FILA: [string, number, number][] = [['mercurio', 0.02440, 0], ['venus', 0.06052, 1.2], ['marte', 0.03390, 2.0], ['jupiter', 0.69911, 0.6], ['saturno', 0.58232, 0.4], ['urano', 0.25362, 1.0], ['neptuno', 0.24622, 2.2]];
const HUECO = (LUNA - RT - 0.01737 - FILA.reduce((a, [, R]) => a + 2 * R, 0)) / (FILA.length + 1);
const PUESTOS = (() => { let x = RT; return FILA.map(([n, R, w]) => { x += HUECO + R; const o = x; x += R; return [n, R, w, o] as const; }); })();
const LADO = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationX(0.42)), girada = (s: V3, m?: THREE.Matrix3): [number, number, number, number] => { const v = v3(s).normalize(); if (m) v.applyMatrix3(m.clone().transpose()); return [v.x, v.y, v.z, 0]; };
const R_SOL = 8.8428, SOL_LEJOS = a3(LUZ.clone().multiplyScalar(-215));
/** How far the flash of light has got (units of ten times the way to the Sun). */
const DESTELLO = (b: number) => 3.6 * r(3.6, 13, b) ** 1.5;
/** On the Moon the Sun is behind us (another day of the month): the Earth is almost full. */
const LUZ_L = (b: number) => { const k = ss(0.5, 3.5, b); return v3([mez(LUZ.x, 0.70, k), mez(LUZ.y, 0.35, k), mez(LUZ.z, 0.30, k)]).normalize(); };
/** The Sun goes behind Saturn: an eclipse. */
const SAT = (b: number): V3 => { const k = ss(7, 14.5, b); return [mez(-0.62, -0.045, k), mez(0.40, 0.03, k), mez(-0.30, -1, k)]; }, enSistema = (n: string): V3 => { const [, a, , , f] = PLANETAS.find((p) => p[0] === n)!; return [Math.cos(f) * a, Math.sin(f + a * 40) * a * 0.01, -Math.sin(f) * a]; };
const S_TIERRA = enSistema('tierra');
const saturno = (b: number, o: V3 = [0, 0, 0], esc = 1, a = 1, tapa = 1, an = 0.5): [string, Puesto][] => { const [x, y, z] = girada(SAT(b)), e = ss(9, 14.5, b); return [['saturno', { a: 1.3 * a, v: 0.4, q: [x, y, z, e], o, esc, partes: { tapa } }], ['anillos', { a: an * a, v: 1, q: [x, y, z, 0], o, esc }]]; };

export const FRENTE_T = a3(AQUI.clone().multiplyScalar(Math.cos(0.62)).addScaledVector(v3([0.65, 0, -0.76]).applyMatrix3(PIE), Math.sin(0.62)).applyMatrix3(M_TI));
export const ACTO3: Toma[] = [
  { id: 'tierra', m: 6.8042, desde: 354, llega: 7, nido: { en: a3(AQUI), gira: [0, 0, 0] }, cruce: [0.12, 0.40, 0.05, 0.32], cielo: 26, polvo: 0.3,
    via: [[0, [0.9, -0.7, 1.75], [0.25, -0.2, 0], 44, 0], [7, [0.9, -0.2, 2.5], [0.05, 0, 0], 42, 0], [15, [0.2, 0.25, 3.0], [0, 0, 0], 40, 0], [20, [0.0, 0.3, 3.0], [0, 0, 0], 40, 0]],
    luz: ({ l }) => [['tierra', { a: g(l, [-0.3, 0.12], [0.3, 1]), m: M_T, q: luz(LUZ), partes: { aire: 0.8, tapa: 2 } }], ['tierraCerca', { a: 1 - ss(-0.1, 0.15, l), m: M_T, q: luz(LUZ), partes: { tapa: 0 } }]], tu: (b, t) => [AQUI.x * 1.004, AQUI.y * 1.004, AQUI.z * 1.004, ss(3, 6, b) * late(t)] },
  { id: 'estacion', m: 1.699, desde: 370, llega: 6, nido: { en: a3(AQUI.clone().multiplyScalar(1.063)), gira: GIRA }, cielo: (b) => 34 * (1 - 0.7 * ss(10, 13, b)), polvo: 0,
    via: [[0, [-1.6, 1.4, 2.9], [0, 0, 0], 48, 0.004], [6, [-1.7, 0.75, 1.9], [0.05, 0.1, 0], 50, 0.006], [12, [-0.5, 0.30, 2.0], [0.05, 0.12, 0], 54, 0.005], [18, [0.9, 0.45, 1.8], [0.0, 0.05, 0], 52, 0.006]],
    destello: (b) => 0.10 * ss(9.6, 10.6, b) * (1 - ss(10.6, 13, b)),
    luz: ({ b }) => { const e = ALTURA(b), s = solA(e), q = luz(s), d = s.clone().applyMatrix3(PIE_I).multiplyScalar(3.6e5), c = { m: M_TP, o: BAJO, esc: R_E, q }; return [['tierraCerca', { a: 1 - 0.62 * ss(13.5, 16, b), ...c, partes: { aire: 0.7 - 0.4 * ss(13.5, 16, b) } }], ['aurora', { a: 0.17, v: 1 - 0.85 * ss(-14, 2, e), ...c }], ['estacion', { a: 0.75, v: ss(-10, 3, e) }], ['solLejos', { a: 1, o: a3(d), esc: 4200 }]]; } },
  { id: 'fila', m: 8, desde: 384, llega: 6, nido: { en: a3(AQUI.clone().multiplyScalar(1.063 * RT)), gira: GIRA }, cielo: 26, polvo: 0.2,
    via: [[0, [-0.10, 0.10, 0.42], [0.1, 0, 0], 46, 0], [6, [-0.45, 0.20, 0.80], [1.0, 0.0, 0], 50, 0], [12, [0.2, 0.42, 2.2], [1.75, 0, 0], 50, 0], [17, [2.9, 0.30, 2.5], [2.2, 0, 0], 50, 0], [22, [3.7, 0.22, 2.0], [2.7, 0, 0], 48, 0]],
    luz: ({ b, l }) => [['tierra', { a: g(l, [-1.4, 0.12], [-0.5, 1]), m: M_T, q: luz(LUZ), esc: RT, partes: { tapa: 2, aire: g(l, [-1.2, 0.06], [-0.4, 0.8]) } }], ['tierraCerca', { a: 0.38 * (1 - ss(-1.1, -0.9, l)), m: M_T, q: luz(LUZ), esc: RT, partes: { tapa: 0, aire: 0.3 } }], ['luna', { a: 1, q: girada(a3(LUZ)), v: 1.2, o: [LUNA, 0, 0], esc: 0.01737 }],
      // They come one by one, from behind you, and stop at their place.
      ...PUESTOS.flatMap(([n, R, w, x], i): [string, Puesto][] => { const k = 1 - (1 - r(4.6 + i * 0.75, 8.6 + i * 0.75, b)) ** 3; if (k < 0.001) return []; const o: V3 = [x + (1 - k) * 0.6, (1 - k) * 0.5, (1 - k) * 7], m = n === 'saturno' ? LADO : undefined, p: Puesto = { a: 1, v: w + 0.03 * b, q: girada(a3(LUZ), m), o, esc: R, m }; return n === 'saturno' ? [[n, p], ['anillos', { ...p, a: 0.7, v: 0 }]] : [[n, p]]; })] },
  { id: 'salida', m: 6.2398, desde: 402, llega: 6, nido: { en: [LUNA, 0, 0] }, up: [0.2, 0, 1], cielo: 20, polvo: 0.2,
    via: [[0, [0.50, 0.02, 1.10], [0.39167, 0.01967, 1.05167], 30, 0], [6, [0.118, 0.01, 0.9968], [0.0178, 0.00998, 0.99447], 30, 0], [13.2, [0.0985, 0.0, 1.0070], [-0.00166, 0, 1.00300], 14, 0], [14.2, [0.15, 0, 1.035], [-0.05, 0, 1.020], 18, 0], [15, [0.36, 0, 1.15], [-0.14, 0, 1.06], 26, 0], [16, [1.05, 0, 1.42], [0.05, 0, 1.12], 36, 0], [17.5, [2.7, 0, 1.75], [-0.3, 0, 0.75], 44, 0], [20.5, [3.6, 0, 2.0], [0, 0, 0.7], 46, 0]],
    luz: ({ b, l }) => { const s = LUZ_L(b), aqui = 1 - ss(1.7, 2.2, l), alla = 1 - ss(2.9, 3.3, l); return [['lunaCerca', { a: aqui * ss(1.5, 4.5, b) * (1 - ss(14.6, 15.8, b)), q: girada(a3(s)), partes: { tapa: b > 4.9 && b < 14.4 ? 1 : 0 } }], ['luna', { a: aqui - aqui * entre(2.5, 5.5, 14.4, 15.6, b), v: 1.2, q: girada(a3(s)) }], ['tierra', { a: 0.7 * alla, m: M_T, q: luz(s), o: [-232, 0, 0], esc: 3.668 }]]; } },
  { id: 'sol', m: R_SOL, desde: 418, llega: 4.5, nido: { en: SOL_LEJOS, lejos: true }, polvo: 0.5, cielo: 14, film: [0.55, 0.7, 0.10, 1.05],
    via: [[0, [1.2, 0.5, 3.0], [0.2, 0, 0], 44, 0], [4.5, [1.2, 0.30, 1.25], [0.55, 0.12, 0], 56, 0.004], [8, [0.4, 0.4, 1.75], [0.25, 0.05, 0], 52, 0.003], [14, [0, 0.8, 3.4], [0, 0, 0], 48, 0]],
    luz: ({ l }) => [['sol', { a: 0.8 * (1 - ss(1.5, 2.0, l)), partes: { arcos: 1.2, viento: 0.9 } }], ['foco', { a: 0.5 * ss(0.25, 0.7, l) + 2 * ss(1, 1.8, l), esc: 1.05, tinte: [1, 0.72, 0.42] }]] },
  { id: 'sistema', m: 12.175, desde: 427, llega: 5, nido: { en: [0, 0, 0] }, cielo: 26, polvo: 0.5,
    via: [[0, [0.05, 0.10, 0.34], [0, 0, 0], 48, 0], [5, [0.12, 0.11, 0.40], [0, 0, 0], 50, 0.003], [13, [-0.8, 1.25, 3.3], [0, -0.1, 0], 50, 0], [18, [-1.0, 1.7, 4.6], [0, -0.1, 0], 48, 0]],
    luz: ({ b, l }) => [['sistema', { a: 0.9, v: Math.max(0.001, DESTELLO(b)), w: entre(3.6, 4.2, 11.5, 13.4, b), partes: { planetas: g(l, [-0.4, 0.9], [0.7, 1.6]) } }], ['foco', { a: 0.8 + 0.8 * entre(3.2, 3.7, 3.9, 5.5, b), esc: Math.min(0.05 * 10 ** l, 0.0045 + 0.03 * ss(-0.4, 0.7, l)), tinte: [1, 0.88, 0.62] }]], destello: (b) => 0.16 * entre(3.4, 3.7, 3.7, 5, b),
    tu: (b, t) => [S_TIERRA[0], S_TIERRA[1], S_TIERRA[2], 0.8 * ss(2, 4, b) * late(t)] },
  { id: 'hielo', m: 1.3, desde: 441, llega: 6, cruce: [0.04, 0.26, 0.26, 0.38], nido: { en: enSistema('saturno') }, cielo: 22, polvo: 0.5,
    via: [[0, [0, 2.6, 9], [0, 0, 0], 56, 0], [6, [0.6, 0.75, 5.5], [0, 0.6, -10], 60, 0.002], [12, [1.2, 0.35, -5], [0, 1.4, -22], 62, 0.002], [16, [1.6, 1.0, -10], [0, 1.8, -28], 60, 0.002]],
    luz: () => [['hielo', { a: 0.9 }], ...saturno(0, [0, -1, -1.72 * 2.9116e6], 2.9116e6, 1, 0, 0.07)] },
  { id: 'saturno', m: 7.7651, desde: 453, llega: 5.5, nido: { en: [0, 0, 1.72] }, cielo: 22, polvo: 0.4, estela: 0.15,
    via: [[0, [0.3, 0.35, 2.7], [0, 0, 0], 48, 0], [5.5, [1.4, 1.1, 3.0], [0, 0, 0], 50, 0.003], [10, [0.9, 0.55, 3.7], [0, 0, 0], 48, 0], [15, [0.2, 0.16, 4.4], [0, 0, 0], 46, 0], [20, [-0.3, 0.10, 5.0], [0, 0, 0], 44, 0]],
    luz: ({ b }) => [...saturno(b), ['solLejos', { a: 1.2, o: a3(v3(SAT(b)).normalize().multiplyScalar(60)), esc: 0.8 }]] },
  { id: 'voyager', m: 0.6, desde: 468, llega: 6, nido: { en: [9e4, 3e4, 2.4e5], lejos: true }, cielo: 34, polvo: 0.5,
    via: [[0, [1.5, 0.8, 2.6], [0, 0, 0], 44, 0.006], [6, [0.9, 0.35, 1.5], [0.05, -0.02, 0], 46, 0.012], [12, [-0.2, 0.15, 1.15], [0, 0.03, 0], 50, 0.014], [17, [-1.1, 0.4, 1.5], [0, 0.03, 0], 48, 0.012]],
    luz: () => [['voyager', { a: 0.62 }], ['solLejos', { a: 0.8, o: [-1400, 520, -2400], esc: 14 }]] },
  { id: 'azul', m: 12.778, desde: 481, llega: 4, nido: { en: [0.3, -0.35, 5.6] }, cielo: 6, polvo: 0,
    via: [[0, [0, 0, 6], [0, 0, 0], 34, 0], [14, [0, 0, 4.6], [0.1, 0.03, 0], 32, 0]], film: [0.30, 0.6, 0.12, 1.1],
    luz: ({ b }) => [['rayos', { a: ss(1.5, 5, b), partes: { hebras: 0.85 } }], ['foco', { a: 1.1 * ss(3, 5, b), o: [0.42, 0.16, 0], esc: 0.0085, tinte: [0.42, 0.72, 1.4] }]] },
  { id: 'oort', m: 15.5, desde: 494, llega: 5.5, nido: { en: [0, 0, 0] }, cielo: 26, polvo: 0.5,
    via: [[0, [0.1, 0.1, 1.0], [0, 0, 0], 50, 0], [5.5, [0.4, 0.35, 1.9], [0, 0, 0], 54, 0.006], [13, [-1.4, 1.3, 5.4], [0, 0, 0], 52, 0.002], [18, [-2.2, 2.0, 8.5], [0, 0, 0], 50, 0]],
    luz: ({ b, l }) => [['oort', { a: 0.7 * g(l, [0, 0.6], [0.8, 1.3]), v: 0.05 + 4.6 * ss(1, 10, b) }], ['foco', { a: 1, esc: Math.min(0.03 * 10 ** l, 0.012 + 0.02 * ss(0, 0.8, l)), tinte: [1, 0.86, 0.62] }]] },
];
