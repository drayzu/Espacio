import * as THREE from 'three';

/** The four worlds of the test. Sizes in metres per unit. C, the point everything is measured from, is the middle of one cell. */
export const M_CEL = 2e-5, M_HOJA = 0.05, M_ARBOL = 1, M_VALLE = 1000;
type C3 = [number, number, number];
export const azar = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gau = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r() * 0.99999)) * Math.cos(6.2832 * r());
export const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A list of grains being written. Colours in the eye's scale (0–1), light 0–4. */
export class Lista {
  p: number[] = []; c: number[] = []; s: number[] = []; q: number[] | null;
  constructor(dos = false) { this.q = dos ? [] : null; }
  add(x: number, y: number, z: number, c: C3, luz: number, tam: number, h: number, orden = 0, tipo = 0, x2 = x, y2 = y, z2 = z) { this.p.push(x, y, z); this.c.push(Math.min(255, c[0] * 255), Math.min(255, c[1] * 255), Math.min(255, c[2] * 255), Math.min(255, luz * 63.75)); this.s.push(tam, h, orden, tipo); this.q?.push(x2, y2, z2); }
  get n() { return this.p.length / 3; }
  dar() { return { p: new Float32Array(this.p), c: new Uint8Array(this.c), s: new Float32Array(this.s), ...(this.q ? { p2: new Float32Array(this.q) } : {}) }; }
}
export class Hebras {
  a: number[] = []; b: number[] = []; c: number[] = []; s: number[] = [];
  add(a: C3 | number[], b: C3 | number[], c: C3, luz: number, ancho: number, h: number, orden = 0, largo = 0) { this.a.push(a[0], a[1], a[2]); this.b.push(b[0], b[1], b[2]); this.c.push(Math.min(255, c[0] * 255), Math.min(255, c[1] * 255), Math.min(255, c[2] * 255), Math.min(255, luz * 63.75)); this.s.push(ancho, h, orden, largo); }
  dar() { return { a: new Float32Array(this.a), b: new Float32Array(this.b), c: new Uint8Array(this.c), s: new Float32Array(this.s) }; }
}
const NAR: C3 = [1, 0.62, 0.36], TUR: C3 = [0.50, 0.98, 0.95], VER: C3 = [0.55, 1, 0.52], ORO: C3 = [1, 0.84, 0.55];
const tono = (a: C3, b: C3, t: number): C3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// ---------------------------------------------------------------- the cell and its tissue
const R3 = Math.sqrt(3), ALTO = 0.62;
/** The wall of the cell at the middle: a hexagon (corners at distance 1). */
const esquina = (i: number): [number, number] => [Math.cos((i + 0.5) * Math.PI / 3), Math.sin((i + 0.5) * Math.PI / 3)];
const dentro = (x: number, y: number, m: number) => { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; if (x * Math.cos(a) + y * Math.sin(a) > R3 / 2 - m) return false; } return true; };
/** Kinds: 0 still, 1 nucleus (gathers in a disc, parts in two), 2 new wall, 3 green discs, 4 dust. */
export function celula() {
  const r = azar(5), L = new Lista(true);
  for (let i = 0; i < 95000; i++) { // the wall, brighter at its edges
    const k = Math.floor(r() * 6), [ax, ay] = esquina(k), [bx, by] = esquina(k + 1), borde = r() < 0.5, u = borde && r() < 0.42 ? (r() < 0.5 ? 0 : 1) + gau(r) * 0.012 : r(), v = borde ? (r() < 0.5 ? -1 : 1) * (1 - Math.abs(gau(r)) * 0.02) : r() * 2 - 1;
    const f = 1 + 0.035 * (1 - v * v) + gau(r) * 0.006; L.add(mix(ax, bx, u) * f, mix(ay, by, u) * f, v * ALTO, tono(NAR, ORO, r() * 0.6), borde ? 0.62 : 0.30, 0.006, r());
  }
  for (let i = 0; i < 26000; i++) { let x, y; do { x = r() * 2 - 1; y = r() * 2 - 1; } while (!dentro(x, y, 0)); const z = r() < 0.5 ? -1 : 1; L.add(x, y, z * (ALTO + 0.05 * (1 - x * x - y * y)), NAR, 0.16, 0.006, r()); }
  for (let i = 0; i < 62000; i++) { // the nucleus
    const a = r() * 2 - 1, f = r() * 6.2832, s = Math.sqrt(1 - a * a), cas = r(), rad = cas < 0.5 ? 1 : cas < 0.86 ? Math.cbrt(r()) * 0.96 : 0.30 * Math.cbrt(r()), h = r(), lado = h < 0.5 ? -1 : 1;
    const d: C3 = [s * Math.cos(f), s * Math.sin(f), a], cx = cas > 0.86 ? 0.10 : 0, c = cas > 0.86 ? tono([1, 1, 1], ORO, r() * 0.5) : tono(TUR, [0.7, 0.85, 1], r() * 0.6);
    L.add(d[0] * rad * 0.40 + cx, d[1] * rad * 0.40 + cx, d[2] * rad * 0.40, c, cas < 0.5 ? 0.17 : cas < 0.86 ? 0.085 : 0.11, 0.0065, h, r(), 1, lado * 0.45 + d[0] * rad * 0.27, d[1] * rad * 0.29, d[2] * rad * 0.29);
  }
  for (let i = 0; i < 24000; i++) { let y, z; do { y = r() * 2 - 1; z = r() * 2 - 1; } while (Math.abs(y) > 0.99 || Math.abs(z) > 1); const e = Math.hypot(y, z * ALTO); L.add(gau(r) * 0.010, y, z * ALTO, tono([1, 1, 1], NAR, 0.4 + 0.6 * r()), 0.5, 0.0065, r(), e, 2); }
  const pos: C3[] = [];
  for (let i = 0; i < 4000 && pos.length < 34; i++) { const x = r() * 2 - 1, y = r() * 2 - 1, z = (r() * 2 - 1) * (ALTO - 0.10); if (!dentro(x, y, 0.17) || Math.hypot(x, y, z) < 0.60 || Math.abs(x) < 0.17 || pos.some((q) => Math.hypot(q[0] - x, q[1] - y, q[2] - z) < 0.29)) continue; pos.push([x, y, z]); }
  for (const [x, y, z] of pos) { // green discs, with their little stacks inside
    const e = new THREE.Euler(r() * 3, r() * 3, 0), h = r(), rr = 0.115 + 0.035 * r();
    for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(), t = r(); let luz = 0.3, c = VER; if (t < 0.55) { const a = r() * 2 - 1, f = r() * 6.28, s = Math.sqrt(1 - a * a); v.set(s * Math.cos(f), s * Math.sin(f), a * 0.80); } else { const a = r() * 2 - 1, f = r() * 6.28, s = Math.sqrt(1 - a * a), b = Math.cbrt(r()) * 0.9; v.set(s * Math.cos(f) * b, s * Math.sin(f) * b, a * b * 0.8); luz = 0.16 + 0.8 * r() ** 6; c = tono(VER, ORO, r() * 0.5); }
      v.multiplyScalar(rr).applyEuler(e); L.add(x + v.x, y + v.y, z + v.z, c, luz, 0.0055, h, h, 3); }
  }
  for (let i = 0; i < 46000; i++) { let x, y; do { x = r() * 2 - 1; y = r() * 2 - 1; } while (!dentro(x, y, 0.03)); L.add(x, y, (r() * 2 - 1) * ALTO * 0.95, tono(TUR, ORO, r()), 0.15 + 0.5 * r() ** 8, 0.004 + 0.006 * r() ** 6, r(), 0, 4); }
  return L.dar();
}
export const CEL_MUEVE = /* glsl */ `
  // uV: the division, 0 … 1.
  if (aS.w > 0.5 && aS.w < 1.5) { float q = aS.z * 0.12, j = ss(0.02 + q, 0.34 + q, uV), s = ss(0.44 + q, 0.86 + q, uV); vec3 disco = vec3((aS.y - 0.5) * 0.10, position.yz * 0.92); p = mix(p, disco, j); p = mix(p, aP2, s); k *= 1.0 + 1.5 * j * (1.0 - s); p.x += 0.10 * s * (1.0 - s) * sign(aS.y - 0.5); }
  else if (aS.w > 1.5 && aS.w < 2.5) { float e = ss(0.55, 0.98, uV) * 1.15; k *= ss(e, e - 0.10, aS.z) * (0.55 + 2.2 * ss(0.16, 0.0, abs(aS.z - e)) * (1.0 - ss(0.95, 1.0, uV))); }
  else if (aS.w > 2.5 && aS.w < 3.5) { float f = aS.y * 40.0; p += 0.022 * vec3(sin(uT * 0.6 + f), cos(uT * 0.5 + f * 1.7), sin(uT * 0.4 + f * 2.3)); p.x += 0.05 * sign(p.x) * ss(0.4, 0.9, uV); }
  else if (aS.w > 3.5) { float f = aS.y * 60.0; p += 0.05 * vec3(sin(uT * 0.31 + f), cos(uT * 0.27 + f * 1.3), sin(uT * 0.23 + f * 0.7)); }
`;
/** The tissue: thousands of cells wall against wall, born ring by ring from ours. */
export function tejido(N = 46) {
  const r = azar(11), H = new Hebras(), L = new Lista(), cen = new Map<string, C3>(), key = (i: number, j: number) => i + ',' + j;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const an = (Math.abs(i) + Math.abs(j) + Math.abs(i + j)) / 2; if (an > N) continue; const jit = 0.46 * ss(1.2, 3, an), x = R3 * (i + j / 2), y = 1.5 * j; cen.set(key(i, j), [x + (r() - 0.5) * 2 * jit, y + (r() - 0.5) * 2 * jit, 0.5 * ss(3, 9, an) * (Math.sin(x * 0.23) * Math.cos(y * 0.19) + 0.6 * Math.sin(y * 0.41 + 1))]); }
  const med = (a: C3, b: C3, c: C3): C3 => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
  const sube = (v: C3, z: number): C3 => [v[0], v[1], v[2] + z];
  for (const [k, c] of cen) {
    const [i, j] = k.split(',').map(Number), an = (Math.abs(i) + Math.abs(j) + Math.abs(i + j)) / 2, g = (a: number, b: number) => cen.get(key(i + a, j + b));
    const e = g(1, 0), n = g(0, 1), no = g(-1, 1), se = g(1, -1); const h = r(), col = tono(NAR, ORO, r() * 0.5);
    // corners between this cell and two neighbours
    const v1 = e && n ? med(c, e, n) : null, v2 = n && no ? med(c, n, no) : null, v3 = e && se ? med(c, e, se) : null;
    const pared = (a: C3 | null, b: C3 | null) => { if (!a || !b) return; H.add(sube(a, ALTO), sube(b, ALTO), col, 0.62, 0.042, h * 6, an); H.add(sube(a, -ALTO), sube(b, -ALTO), col, 0.22, 0.036, h * 6, an); };
    pared(v1, v2); pared(v1, v3);
    const v0 = g(-1, 0) && no ? med(c, g(-1, 0)!, no) : null; pared(v2, v0);
    for (const v of [v1, v2]) if (v) H.add(sube(v, -ALTO), sube(v, ALTO), col, 0.34, 0.036, h * 6, an);
    if (an === 0) { for (const l of [-1, 1]) for (let q = 0; q < 700; q++) { const a = r() * 2 - 1, f = r() * 6.28, s = Math.sqrt(1 - a * a), R = 0.27 * Math.cbrt(r()); L.add(l * 0.45 + s * Math.cos(f) * R, s * Math.sin(f) * R, a * R, TUR, 0.5, 0.02, h, 0); } continue; }
    const m = an < 3 ? 2600 : an < 7 ? 620 : an < 14 ? 120 : 34, dis = Array.from({ length: an < 14 ? 14 : 5 }, () => { const a = r() * 6.28, b = 0.46 + 0.16 * r(); return [Math.cos(a) * b, Math.sin(a) * b, (r() - 0.5) * 0.9]; }), nx = (r() - 0.5) * 0.3, ny = (r() - 0.5) * 0.3, gr = an < 7 ? 0.010 : an < 14 ? 0.022 : 0.055, ba = an < 7 ? 0.62 : an < 14 ? 1.4 : 2.0;
    for (let q = 0; q < m; q++) { const a = r() * 2 - 1, f = r() * 6.28, s = Math.sqrt(1 - a * a), b = Math.cbrt(r()); if (r() < 0.42) { const R = 0.27 * (r() < 0.6 ? 1 : b); L.add(c[0] + nx + s * Math.cos(f) * R, c[1] + ny + s * Math.sin(f) * R, c[2] + a * R, TUR, 0.5 * ba, gr, h, an); } else { const d = dis[Math.floor(r() * dis.length)], R = 0.11 * b; L.add(c[0] + d[0] + s * Math.cos(f) * R, c[1] + d[1] + s * Math.sin(f) * R, c[2] + d[2] + a * R * 0.6, tono(VER, ORO, r() * 0.3), 0.42 * ba, gr, h, an); } }
  }
  return { hebras: H.dar(), granos: L.dar() };
}
/** uV: how many rings have been born. Each cell comes out of the one behind it. */
export const TEJ_MUEVE = /* glsl */ `{ float o = aS.z, x = ss(o * 0.86 - 0.6, o * 1.05 + 0.4, uV); p.xy *= mix(0.78, 1.0, x); p.z += (1.0 - x) * 0.6; k *= x * (1.0 + 2.2 * exp(-pow((x - 0.75) * 5.0, 2.0))) * ss(47.0, 26.0, o) * (o < 0.5 ? uW : 1.0); }`;

// ---------------------------------------------------------------- the leaf
export const EN_HOJA: [number, number] = [0.20, 0.13];
const ancho = (x: number) => (Math.abs(x) < 1 ? 0.46 * (1 - x * x) ** 0.8 * (1 - 0.24 * x) : 0);
const combaPura = (x: number, y: number) => -0.16 * x * x + 0.42 * Math.abs(y) ** 1.6 + 0.022 * Math.sin(x * 7 + 1) * Math.abs(y) * 3;
const Z0 = combaPura(...EN_HOJA);
export const comba = (x: number, y: number) => (combaPura(x, y) - Z0) * ss(0, 0.12, Math.hypot(x - EN_HOJA[0], y - EN_HOJA[1]) + 0.004);
const COSTILLAS = Array.from({ length: 12 }, (_, i) => -0.86 + i * 0.145);
/** The side vein k at height t (0 at the midrib … 1 at the edge). */
const costilla = (x0: number, l: number, t: number): [number, number] => { const x = x0 + 0.30 * t + 0.10 * t * t, w = ancho(Math.min(0.995, x)); return [x, l * w * t]; };
export function hoja() {
  const r = azar(21), L = new Lista(), H = new Hebras(), P = (x: number, y: number): C3 => [x, y, comba(x, y)], d0 = (x: number, y: number) => Math.hypot(x - EN_HOJA[0], y - EN_HOJA[1]);
  const poly = (f: (t: number) => [number, number], n: number, c: C3, luz: (t: number) => number, an: (t: number) => number, l0 = 0) => { let l = l0; const h = r(); for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), t = (i + 0.5) / n; H.add(P(...a), P(...b), c, luz(t), an(t), h, d0(...a), l); l += Math.hypot(a[0] - b[0], a[1] - b[1]); } };
  poly((t) => [-1.42 + 2.42 * t, 0], 120, [0.95, 1, 0.70], (t) => 1.5 - 0.7 * t, (t) => 0.030 * (1 - 0.86 * t)); // midrib and stalk
  for (const x0 of COSTILLAS) for (const l of [-1, 1]) poly((t) => costilla(x0, l, t * 0.985), 30, [0.80, 1, 0.55], (t) => 1.0 - 0.55 * t, (t) => 0.011 * (1 - 0.72 * t), x0 + 1.4);
  for (const l of [-1, 1]) poly((t) => { const x = -1 + 2 * t; return [x, l * (ancho(x) + 0.006 * Math.abs(((x * 26) % 1 + 1) % 1 - 0.4) * ss(0, 0.2, ancho(x)))]; }, 420, [0.72, 1, 0.55], () => 0.95, () => 0.010, 0);
  // the fine net: cells of a cell-like pattern, three sizes, the finest round our place
  const red = (paso: number, radio: number, luz: number, an: number, sem: number) => {
    const q = azar(sem), M = new Map<string, [number, number]>(), nx = Math.ceil(1.1 / paso / R3 * 2) + 2, k = (i: number, j: number) => i + ',' + j;
    const ox = radio < 2 ? EN_HOJA[0] : 0, oy = radio < 2 ? EN_HOJA[1] : 0, R = Math.min(1.1, radio), ni = Math.min(nx * 2, Math.ceil(R / paso * 1.3) + 1);
    for (let j = -ni; j <= ni; j++) for (let i = -ni - Math.round(j / 2); i <= ni - Math.round(j / 2); i++) { const x = ox + R3 * paso * (i + j / 2) + (q() - 0.5) * paso * 0.95, y = oy + 1.5 * paso * j + (q() - 0.5) * paso * 0.95; if (Math.hypot(x - ox, y - oy) > R || Math.abs(x) > 1.05 || Math.abs(y) > 0.55) continue; M.set(k(i, j), [x, y]); }
    const med = (...a: ([number, number] | undefined)[]): [number, number] | null => (a.every(Boolean) ? [(a[0]![0] + a[1]![0] + a[2]![0]) / 3, (a[0]![1] + a[1]![1] + a[2]![1]) / 3] : null);
    for (const [kk, c] of M) { const [i, j] = kk.split(',').map(Number), g = (a: number, b: number) => M.get(k(i + a, j + b)), v1 = med(c, g(1, 0), g(0, 1)), v2 = med(c, g(0, 1), g(-1, 1)), v3 = med(c, g(1, 0), g(1, -1)), v0 = med(c, g(-1, 0), g(-1, 1));
      for (const [a, b] of [[v1, v2], [v1, v3], [v2, v0]] as const) if (a && b && Math.abs(a[1]) < ancho(a[0]) && Math.abs(b[1]) < ancho(b[0])) { const lej = radio < 2 ? ss(1, 0.55, Math.hypot(a[0] - ox, a[1] - oy) / radio) : 1; H.add(P(...a), P(...b), [0.48, 1, 0.42], luz * lej * (0.9 + 0.25 * q()), an, 9 * d0(...a) + a[0] * 5, d0(...a), 0); } }
  };
  red(0.046, 9, 0.42, 0.0042, 3); red(0.0125, 9, 0.22, 0.0014, 4); red(0.0034, 0.17, 0.26, 0.0005, 7);
  // the flesh: grains, as many near our place at every size
  for (let i = 0; i < 300000; i++) {
    const cerca = i < 170000; let x, y; if (cerca) { const R = 0.0012 * (1.6 / 0.0012) ** r(), a = r() * 6.2832; x = EN_HOJA[0] + Math.cos(a) * R; y = EN_HOJA[1] + Math.sin(a) * R; } else { x = r() * 2 - 1; y = (r() * 2 - 1) * 0.5; }
    if (Math.abs(y) > ancho(x)) continue; const v = r(); L.add(x, y, comba(x, y) + gau(r) * 0.006, v < 0.06 ? TUR : tono(VER, [0.86, 1, 0.5], r() * r()), (0.22 + 0.9 * r() ** 9), cerca ? 0.00012 + 0.028 * Math.min(0.13, d0(x, y)) : 0.0036, r(), d0(x, y));
  }
  return { hebras: H.dar(), granos: L.dar() };
}
/** uV: how far the light has run from our cell. */
export const HOJ_MUEVE = /* glsl */ `{ float o = aS.z, x = ss(uV * 1.05, uV * 0.55, o); k *= x * (1.0 + 2.6 * exp(-pow((o - uV * 0.72) / (0.13 * uV + 1e-4), 2.0)) * ss(2.6, 1.2, uV)); }`;

// ---------------------------------------------------------------- the tree (metres; the foot at zero)
export interface Arbol { hebras: ReturnType<Hebras['dar']>; granos: ReturnType<Lista['dar']>; hojas: { p: Float32Array; x: Float32Array; y: Float32Array; c: Uint8Array; s: Float32Array }; mia: THREE.Vector3; alto: number }
export function arbol(mira: THREE.Vector3): Arbol {
  const r = azar(77), N: { p: THREE.Vector3; pa: number; hijos: number; r: number; l: number }[] = [], paso = 0.24;
  const nodo = (p: THREE.Vector3, pa: number) => { N.push({ p, pa, hijos: 0, r: 0, l: pa < 0 ? 0 : N[pa].l + p.distanceTo(N[pa].p) }); if (pa >= 0) N[pa].hijos++; return N.length - 1; };
  nodo(new THREE.Vector3(0, 0, 0), -1); for (let i = 1; i <= 11; i++) nodo(new THREE.Vector3(0.10 * Math.sin(i * 0.25), i * paso, 0.06 * Math.sin(i * 0.3 + 1)), i - 1);
  // where there is light to reach: seven clouds that make one crown
  const nubes: [number, number, number, number][] = [[0, 8.6, 0, 3.0], [2.7, 6.9, 0.9, 2.2], [-2.6, 7.2, 0.7, 2.3], [0.5, 6.5, 2.6, 2.1], [-0.4, 6.8, -2.6, 2.2], [1.7, 9.0, -1.2, 2.0], [-1.6, 9.4, 1.0, 1.9], [3.6, 5.5, -1.1, 1.4], [-3.7, 5.7, -0.8, 1.5], [1.2, 5.0, 3.5, 1.2]];
  const luz: { p: THREE.Vector3; n: number; d: number }[] = [];
  while (luz.length < 6400) { const c = nubes[Math.floor(r() * nubes.length)], u = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1), m = u.length(); if (m > 1 || m < 0.25 * r()) continue; luz.push({ p: new THREE.Vector3(c[0] + u.x * c[3], c[1] + u.y * c[3] * 0.78, c[2] + u.z * c[3]), n: -1, d: 1e9 }); }
  let desde = 0;
  for (let it = 0; it < 120 && luz.length; it++) {
    for (const a of luz) for (let i = desde; i < N.length; i++) { const d = a.p.distanceToSquared(N[i].p); if (d < a.d) { a.d = d; a.n = i; } }
    desde = N.length; for (let i = luz.length; i--;) if (luz[i].d < 0.10) luz.splice(i, 1);
    const tira = new Map<number, THREE.Vector3>(); for (const a of luz) { const v = tira.get(a.n) ?? new THREE.Vector3(); v.add(a.p.clone().sub(N[a.n].p).normalize()); tira.set(a.n, v); }
    for (const [i, v] of tira) { if (N[i].hijos > 2) continue; v.normalize(); if (N[i].pa >= 0) v.addScaledVector(N[i].p.clone().sub(N[N[i].pa].p).normalize(), 0.9); v.add(new THREE.Vector3(gau(r), gau(r), gau(r)).multiplyScalar(0.10)).normalize(); nodo(N[i].p.clone().addScaledVector(v, paso), i); }
    if (desde === N.length) break;
  }
  const E = 2.35, pot = new Float64Array(N.length); for (let i = N.length; i--;) { pot[i] = Math.max(pot[i], 0.0055 ** E); N[i].r = pot[i] ** (1 / E); if (N[i].pa >= 0) pot[N[i].pa] += pot[i]; }
  const hijo = new Int32Array(N.length).fill(-1); for (let i = 1; i < N.length; i++) hijo[N[i].pa] = i;
  for (let v = 0; v < 4; v++) for (let i = 1; i < N.length; i++) if (N[i].hijos === 1) N[i].p.lerp(N[N[i].pa].p.clone().add(N[hijo[i]].p).multiplyScalar(0.5), 0.4);
  const maxL = Math.max(...N.map((n) => n.l)), H = new Hebras(), L = new Lista(), MAD: C3 = [1, 0.62, 0.42];
  const base = (d: THREE.Vector3) => { const a = new THREE.Vector3(0.13, 0.2, 1).cross(d).normalize(); return [a, d.clone().cross(a).normalize()] as const; };
  for (let i = 1; i < N.length; i++) {
    const n = N[i], q = N[n.pa], d = n.p.clone().sub(q.p).normalize(), [u, v] = base(d), pie = (y: number) => 1 + 1.1 * Math.exp(-y * 2.4), ra = q.r * pie(q.p.y), rb = n.r * pie(n.p.y), k = n.r > 0.02 ? Math.min(26, Math.round(5 + n.r * 90)) : n.r > 0.009 ? 3 : 1;
    const dq = q.pa >= 0 ? q.p.clone().sub(N[q.pa].p).normalize() : d, [u0, v0] = base(dq), ajusta = q.r < n.r * 2.2;
    for (let j = 0; j < k; j++) { const a = (j / k) * 6.2832, A = k === 1 ? q.p : q.p.clone().addScaledVector(ajusta ? u0 : u, Math.cos(a) * (ajusta ? ra : rb)).addScaledVector(ajusta ? v0 : v, Math.sin(a) * (ajusta ? ra : rb)), B = k === 1 ? n.p : n.p.clone().addScaledVector(u, Math.cos(a) * rb).addScaledVector(v, Math.sin(a) * rb); H.add(A.toArray(), B.toArray(), tono(MAD, ORO, 0.7 * ss(0.02, 0.004, n.r)), k > 3 ? 0.36 : k > 1 ? 0.4 : 0.42, k === 1 ? n.r * 1.8 : 0.009, 0, 1 - n.l / maxL, n.l * 0.35); }
    const m = Math.min(1400, Math.round(n.r * n.r * 26000 + n.r * 900)); for (let j = 0; j < m; j++) { const t = r(), a = r() * 6.2832, R = mix(ajusta ? ra : rb, rb, t) * (1 + gau(r) * 0.04), p = q.p.clone().lerp(n.p, t).addScaledVector(u, Math.cos(a) * R).addScaledVector(v, Math.sin(a) * R); L.add(p.x, p.y, p.z, tono(MAD, ORO, r() * 0.5), 0.26, 0.010, r(), 1 - (n.l - 0.2 * t) / maxL); }
  }
  // ground: a breath of grass round the foot
  for (let i = 0; i < 60000; i++) { const R = 0.3 * (26 / 0.3) ** r(), a = r() * 6.2832; L.add(Math.cos(a) * R, 0.10 * r() ** 2 - 0.05 + 0.03 * Math.sin(R * 2 + a * 3), Math.sin(a) * R, tono([0.36, 0.8, 0.5], TUR, r() * 0.6), 0.32 * ss(26, 4, R) * (0.4 + r()), 0.010 + 0.004 * R, r(), 0.5, 5); }
  // leaves
  const finos = N.map((n, i) => i).filter((i) => N[i].r < 0.0135 && i > 12), h = { p: [] as number[], x: [] as number[], y: [] as number[], c: [] as number[], s: [] as number[] };
  let mia = new THREE.Vector3(), mejor = -1e9; for (const i of finos) { const p = N[i].p, v = p.x * mira.x + p.z * mira.z - 1.4 * Math.abs(p.y - 6.6) - 0.6 * Math.abs(p.x * mira.z - p.z * mira.x - 0.9); if (v > mejor) { mejor = v; mia = p.clone().addScaledVector(mira, 0.2); } }
  for (let i = 0; i < 62000; i++) {
    const n = N[finos[Math.floor(r() * finos.length)]], o = new THREE.Vector3(gau(r), gau(r), gau(r)).multiplyScalar(0.15), p = n.p.clone().add(o); if (p.distanceTo(mia) < 0.16) continue; const fuera = p.clone().sub(new THREE.Vector3(0, 6.6, 0)).normalize(), nor = new THREE.Vector3(gau(r) * 0.6, 0.8 + gau(r) * 0.4, gau(r) * 0.6).addScaledVector(fuera, 0.7).normalize(), x = fuera.clone().add(new THREE.Vector3(gau(r), gau(r) - 0.8, gau(r)).multiplyScalar(0.6)); x.addScaledVector(nor, -x.dot(nor)).normalize(); const y = nor.clone().cross(x), al = ss(3.6, 11, p.y), c = tono(tono([0.30, 0.86, 0.42], VER, al), [0.95, 1, 0.55], r() ** 3 * 0.8 * (0.4 + al));
    h.p.push(p.x, p.y, p.z); h.x.push(x.x, x.y, x.z); h.y.push(y.x, y.y, y.z); h.c.push(c[0] * 255, c[1] * 255, c[2] * 255, (0.30 + 0.45 * al + 0.3 * r()) * 63.75); h.s.push(0.10 + 0.07 * r(), r(), p.distanceTo(mia), 0);
  }
  return { hebras: H.dar(), granos: L.dar(), hojas: { p: new Float32Array(h.p), x: new Float32Array(h.x), y: new Float32Array(h.y), c: new Uint8Array(h.c), s: new Float32Array(h.s) }, mia, alto: Math.max(...N.map((n) => n.p.y)) };
}

// ---------------------------------------------------------------- the valley (kilometres)
const hash = (x: number, y: number) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const rui = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
const cresta = (x: number, y: number) => { let a = 0, m = 0.55, w = 1; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(2 * rui(x, y) - 1); n *= n * w; a += n * m; w = Math.min(1, n * 1.7); m *= 0.5; const X = x * 1.62 - y * 1.18 + 7.3; y = x * 1.18 + y * 1.62 + 3.1; x = X; } return a; };
/** Height, km. The lake is at zero. */
export const suelo = (x: number, z: number) => {
  const eje = 0.55 * Math.sin(z * 0.42 + 0.7) - 0.25, d = Math.abs(x - eje + 0.9 * (rui(x * 0.9 + 11, z * 0.9) - 0.5) + 0.4 * (rui(x * 2.3, z * 2.3 + 6) - 0.5)), lado = ss(0.75, 3.6, d + 0.5 * (rui(x * 0.8, z * 0.8) - 0.5)), fondo = ss(-6.0, -9.5, z), a = Math.max(lado, fondo);
  const lago = ss(0.7, 1.7, Math.hypot(x, z)) * ss(1.5, 0.55, Math.hypot((x - eje) / 1.35, (z + 4.3) / 2.5) + 0.75 * (rui(x * 1.1 + 5, z * 1.1) - 0.5) + 0.3 * (rui(x * 3.1, z * 3.1) - 0.5)); return 0.075 + 0.05 * (rui(x * 3, z * 3) - 0.5) * (1 - lago) - 0.16 * lago + a * (0.25 + 2.7 * cresta(x * 0.36 + 3.7, z * 0.36 + 1.2)) * (0.75 + 0.25 * fondo);
};
export function valle() {
  const r = azar(8), L = new Lista(), ESP = new Lista(), T = { p: [] as number[], c: [] as number[], s: [] as number[] }, y0 = suelo(0, 0), sol = new THREE.Vector3(-0.74, 0.48, 0.30).normalize();
  const nor = (x: number, z: number, e: number) => { const h = suelo(x, z), a = suelo(x + e, z) - h, b = suelo(x, z + e) - h, l = Math.hypot(a, b, e); return [h, -a / l, e / l, -b / l] as const; };
  for (let i = 0; i < 470000; i++) {
    let x, z; if (i < 120000) { const R = 0.003 * (3.5 / 0.003) ** r(), a = r() * 6.2832; x = Math.cos(a) * R; z = Math.sin(a) * R; } else { z = 2.4 - 13.4 * r() ** 0.62; x = (r() * 2 - 1) * (3.2 + 0.55 * (2.4 - z)); }
    const R = Math.hypot(x, z), [h, nx, ny, nz] = nor(x, z, 0.03); if (h < 0.002) continue;
    const l = Math.max(0, nx * sol.x + ny * sol.y + nz * sol.z), roca = ss(0.86, 0.62, ny), nieve = ss(0.95, 1.35, h + 0.25 * (rui(x * 5, z * 5) - 0.5)) * ss(0.45, 0.75, ny), bosque: C3 = tono([0.26, 0.80, 0.46], [0.62, 1, 0.5], l), c = tono(tono(bosque, [0.62, 0.56, 0.78], Math.max(roca * 0.8, ss(0.75, 1.15, h))), [0.86, 0.94, 1], nieve);
    L.add(x, h + 0.003, z, c, (0.19 + 0.72 * l ** 1.6) * (0.55 + 2.4 * nieve + 1.5 * ss(0.8, 1.3, h)) * (0.6 + 0.4 * rui(x * 1.7 + 2, z * 1.7) + 0.4 * rui(x * 5.3 + 1, z * 5.3)) + 0.5 * r() ** 14, Math.min(0.0085, 0.0001 + R * 0.012) * (1 + 0.16 * Math.max(0, -z - 3)), r(), R);
    if (z < -3.2 && h > 0.03) ESP.add(x, -h, z, c, (0.10 + 0.85 * l ** 1.6) * (0.55 + 2.4 * nieve + 0.9 * ss(0.8, 1.3, h)), 0.010, r(), R);
  }
  for (let i = 0; i < 90000; i++) { const x = (r() * 2 - 1) * 2.8 - 0.4, z = -4.3 + (r() * 2 - 1) * 3.6; if (suelo(x, z) > -0.001) continue; L.add(x, 0, z, tono([0.42, 0.72, 1], TUR, r() * 0.5), 0.05 + 1.8 * r() ** 14, 0.007, r(), Math.hypot(x, z), 6); }
  const ocupa = new Set<string>(); T.p.push(0, y0 + 0.0115 * 0.44, 0); T.c.push(200, 255, 190, 50); T.s.push(0.0125, 0.2, 0, 0);
  for (let i = 0; i < 150000 && T.p.length < 3 * 62000; i++) {
    const R = 0.013 * (5.5 / 0.013) ** (r() ** 0.70), a = r() * 6.2832, x = Math.cos(a) * R, z = Math.sin(a) * R, paso = 0.0125, k = Math.round(x / paso) + ',' + Math.round(z / paso); if (z > 2.2 || ocupa.has(k)) continue; const [h, , ny] = nor(x, z, 0.03); if (h < 0.012 || h > 0.95 || ny < 0.66 || (R > 0.05 && rui(x * 2.2 + 9, z * 2.2) < 0.22)) continue; ocupa.add(k);
    const s = 0.0115 * (0.6 + 0.75 * r()); T.p.push(x, h + s * 0.44, z); const t = r(); T.c.push(255 * (0.70 + 0.3 * t), 255, 255 * (0.75 + 0.2 * r()), 255 * 0.25 * (0.45 + 0.6 * r()) * (0.4 + 0.6 * rui(x * 2.6 + 4, z * 2.6) + 0.6 * rui(x * 7.1, z * 7.1 + 3))); T.s.push(s * 1.1, r(), R, 0);
  }
  // what hides: the ground, in black
  const n = 330, g = new THREE.PlaneGeometry(1, 1, n, n), P = g.attributes.position as THREE.BufferAttribute, agua = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 0.5, z = 2.6 - 14 * v, x = P.getX(i) * 2 * (3.6 + 0.6 * (2.6 - z)); const h = suelo(x, z); agua[i] = h < -0.004 ? 1 : 0; P.setXYZ(i, x, Math.max(h, -0.004) - (h > 0.03 ? 0.016 : 0.004), z); }
  const ix = g.index!.array, nuevo: number[] = []; for (let i = 0; i < ix.length; i += 3) if (!(agua[ix[i]] && agua[ix[i + 1]] && agua[ix[i + 2]])) nuevo.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(nuevo);
  return { granos: L.dar(), espejo: ESP.dar(), arboles: { p: new Float32Array(T.p), c: new Uint8Array(T.c), s: new Float32Array(T.s) }, tapa: g, y0 };
}
export const VAL_MUEVE = /* glsl */ `{ float o = aS.z, x = ss(uV * 1.1, uV * 0.62, o); k *= x * (1.0 + 2.0 * exp(-pow((o - uV * 0.8) / (0.14 * uV + 1e-4), 2.0)) * ss(9.0, 5.0, uV)); if (o < 0.0001) k = uW; }`;
