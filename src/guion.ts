import * as THREE from 'three';
import { clamp } from './engine/math';
import type { Puesto } from './motor/mundos';
import type { Nido, V3 } from './viaje';
import { ACTO0 } from './actos/fondo';
import { ACTO1 } from './actos/materia';
import { ACTO2 } from './actos/vivo';
import { ACTO3 } from './actos/direccion';
import { ACTO4 } from './actos/estrellas';
import { ACTO5 } from './actos/borde';
import { ACTO6 } from './actos/masalla';

/**
 * The journey: a chain of shots (`Toma`). Each has its own unit and its place inside the next one, and
 * the camera flies from one to the other without a cut (src/viaje.ts). A long climb round one same point
 * is a single shot whose unit grows with it (`camino`). Everything is a function of the beat.
 */

/** beat, camera, what it looks at, lens (degrees), how open the lens is (blur out of focus). */
export type Clave = [b: number, cam: V3, mira: V3, fov: number, ap?: number];
/** beat, distance (log10, metres), direction to the camera (azimuth, height: degrees), what it looks at (metres), lens, blur, roll (degrees). */
export type Lejos = [b: number, l: number, az: number, al: number, mira: V3, fov: number, ap?: number, giro?: number];
export type Q4 = [number, number, number, number];
/** b: beats of this shot; t: seconds; l: how far the camera is from its middle (log10, in its own unit). */
export interface Ahora { b: number; t: number; l: number; /** The same as l, but to a point of the shot. */ lA: (p: [number, number, number]) => number }
export interface Toma {
  id: string;
  /** Other moments inside this same shot (texts, sound and plates are told by them). */
  marcas?: [id: string, desde: number][];
  /** How big its unit is: metres, as a power of ten. */
  m: number | ((b: number) => number);
  /** Where the smaller one of this shot and the last sits in the larger one. */
  nido?: Nido;
  desde: number;
  /** How many beats the flight to it lasts. */
  llega: number;
  via?: Clave[];
  camino?: Camino;
  up?: V3;
  /** The worlds of light it is made of. */
  luz: (a: Ahora) => [nombre: string, p: Puesto][];
  /** You: where, and how strong. */
  tu?: (b: number, t: number) => Q4;
  /** Bloom: strength, radius, threshold; exposure. */
  film?: Q4;
  /** The shares of the flight in which the last one goes and this one comes. */
  cruce?: [number, number, number, number];
  /** How much of the night sky is seen from it; the dust that passes by. */
  cielo?: number | ((b: number) => number);
  polvo?: number;
  /** How much its speed streaks the picture (1). */
  estela?: number;
  /** A white flash (0 … 1). */
  destello?: (b: number) => number;
  /** The scale it says, where it is not the camera's (a power of ten). */
  lee?: (b: number) => number;
}

export const FIN = 808;
export const TOMAS: Toma[] = [...ACTO0, ...ACTO1, ...ACTO2, ...ACTO3, ...ACTO4, ...ACTO5, ...ACTO6];
TOMAS.forEach((t, i) => { if (i && t.desde <= TOMAS[i - 1].desde) throw new Error(`orden: ${t.id}`); });
/** Every moment, by its name. */
export const TRAMOS: { id: string; desde: number }[] = TOMAS.flatMap((t) => [{ id: t.id, desde: t.desde }, ...(t.marcas ?? []).map(([id, desde]) => ({ id, desde }))]);
export const unidad = (t: Toma, b: number) => (typeof t.m === 'number' ? t.m : t.m(b));

/** Which shot beat P is in, and how far its arrival has got (1: it is alone). */
export function donde(P: number) {
  let i = 0; while (i < TOMAS.length - 1 && P >= TOMAS[i + 1].desde) i++;
  return { i, w: i ? clamp((P - TOMAS[i].desde) / TOMAS[i].llega, 0, 1) : 1 };
}
/** A smooth curve through marks, number by number: it never passes a mark and comes back, and does not stop at them. */
function curvas(T: number[], V: number[][]) {
  const n = T.length, M = V.map((v, i) => v.map((_, j) => { if (i === 0 || i === n - 1) return 0; const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], a = (V[i][j] - V[i - 1][j]) / h0, c = (V[i + 1][j] - V[i][j]) / h1; return a * c <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / c); }));
  return (b: number) => { if (n === 1) return V[0]; let i = 0; while (i < n - 2 && b > T[i + 1]) i++; const h = T[i + 1] - T[i], x = clamp((b - T[i]) / h, 0, 1), x2 = x * x, x3 = x2 * x; return V[i].map((p, j) => (2 * x3 - 3 * x2 + 1) * p + (x3 - 2 * x2 + x) * h * M[i][j] + (3 * x2 - 2 * x3) * V[i + 1][j] + (x3 - x2) * h * M[i + 1][j]); };
}
export interface Ojo { pos: THREE.Vector3; mira: THREE.Vector3; up: THREE.Vector3; fov: number; ap: number }
export interface Camino { m: (b: number) => number; ver: (b: number) => Ojo }
/** A climb round one point, by powers of ten: its unit is, at each moment, how far the camera is. */
export function camino(L: Lejos[]): Camino {
  const f = curvas(L.map((k) => k[0]), L.map(([, l, az, al, m, fov, ap = 0, g = 0]) => { const D = 10 ** l, a = (az * Math.PI) / 180, e = (al * Math.PI) / 180; return [l, Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e), m[0] / D, m[1] / D, m[2] / D, fov, ap, (g * Math.PI) / 180]; }));
  return { m: (b) => f(b)[0], ver: (b) => { const [, x, y, z, u, v, w, fov, ap, g] = f(b), d = new THREE.Vector3(x, y, z).normalize(), mira = new THREE.Vector3(u, v, w); return { pos: d.clone().add(mira), mira, up: new THREE.Vector3(0, 1, 0).applyAxisAngle(d, g), fov, ap }; } };
}
const VIAS = new Map<Toma, (b: number) => number[]>();
export function vista(t: Toma, b: number): Ojo {
  if (t.camino) return t.camino.ver(b);
  let f = VIAS.get(t); if (!f) VIAS.set(t, (f = curvas(t.via!.map((k) => k[0]), t.via!.map((k) => [...k[1], ...k[2], k[3], k[4] ?? 0]))));
  const v = f(b); return { pos: new THREE.Vector3(v[0], v[1], v[2]), mira: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], ap: v[7], up: new THREE.Vector3(...(t.up ?? [0, 1, 0])) };
}
