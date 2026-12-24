import * as THREE from 'three';
import { azar, cresta, esf, fbm3, gau, Hebras, Lista, mix, NAR, ORO, ROSA, rui, ss, tono, TUR, VER, VIOLETA, type C3, type Mundo } from './lista';

/** What is alive, as one climb round one point C: the middle of a cell of a leaf of a tree of a valley. Sizes: metres per unit. */
export const M_CEL = 2e-5, M_HOJA = 0.05, M_ARBOL = 1, M_VALLE = 1000;
// ---------------------------------------------------------------- the cell and its tissue
const R3 = Math.sqrt(3), ALTO = 0.62;
/** The wall of the cell at the middle: a hexagon (corners at distance 1). */
const esquina = (i: number): [number, number] => [Math.cos((i + 0.5) * Math.PI / 3), Math.sin((i + 0.5) * Math.PI / 3)];
const dentro = (x: number, y: number, m: number) => { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; if (x * Math.cos(a) + y * Math.sin(a) > R3 / 2 - m) return false; } return true; };
/** Kinds: 0 still, 1 nucleus (gathers in a disc, parts in two), 2 new wall, 3 what floats, each with its own drift, 4 dust, 5 folds round the nucleus. */
function celula(n: number) {
  const r = azar(5), L = new Lista(300000, true), H = new Hebras(), N = (k: number) => Math.round(k * n);
  for (let i = 0; i < N(110000); i++) { // the wall, brighter at its edges, and a second skin inside
    const k = Math.floor(r() * 6), [ax, ay] = esquina(k), [bx, by] = esquina(k + 1), piel = r() < 0.32, borde = !piel && r() < 0.5, u = borde && r() < 0.42 ? (r() < 0.5 ? 0 : 1) + gau(r) * 0.012 : r(), v = borde ? (r() < 0.5 ? -1 : 1) * (1 - Math.abs(gau(r)) * 0.02) : r() * 2 - 1;
    const f = (piel ? 0.915 + 0.03 * fbm3(u * 6 + k * 9, v * 4, 3, 3) : 1) + 0.035 * (1 - v * v) + gau(r) * 0.006; L.add(mix(ax, bx, u) * f, mix(ay, by, u) * f, v * ALTO * (piel ? 0.92 : 1), piel ? tono([1, 0.44, 0.40], NAR, r()) : tono(NAR, ORO, r() * 0.6), borde ? 0.62 : piel ? 0.24 : 0.30, 0.006, r());
  }
  for (let i = 0; i < N(26000); i++) { let x, y; do { x = r() * 2 - 1; y = r() * 2 - 1; } while (!dentro(x, y, 0)); const z = r() < 0.5 ? -1 : 1; L.add(x, y, z * (ALTO + 0.05 * (1 - x * x - y * y)), NAR, 0.15, 0.006, r()); }
  for (let i = 0; i < N(90000); i++) { // the nucleus: its skin with its doors, the threads of its light, its heart
    const d = esf(r), cas = r(), h = r(), lado = h < 0.5 ? -1 : 1; let rad = 1, luz = 0.15, c = tono(TUR, [0.62, 0.80, 1], r() * 0.6);
    if (cas < 0.40) { const q = fbm3(d[0] * 9 + 4, d[1] * 9, d[2] * 9, 2); luz = q > 0.56 ? 0.42 : 0.12; } else if (cas < 0.88) { let t = 0; do { rad = Math.cbrt(r()) * 0.96; const q = [d[0] * rad, d[1] * rad, d[2] * rad]; t = Math.abs(fbm3(q[0] * 4.2 + 2, q[1] * 4.2 + 7, q[2] * 4.2, 3) - 0.45); } while (t > 0.05 && r() < 0.85); luz = 0.075; c = tono(TUR, [0.55, 0.62, 1], ss(0.2, 0.9, rad) * 0.8); } else { rad = 0.27 * Math.cbrt(r()); c = tono(TUR, ORO, r() * 0.8); luz = 0.045; }
    const o = cas >= 0.88 ? 0.10 : 0; L.add(d[0] * rad * 0.40 + o, d[1] * rad * 0.40 + o, d[2] * rad * 0.40, c, luz, 0.0062, h, r(), 1, lado * 0.45 + d[0] * rad * 0.27, d[1] * rad * 0.29, d[2] * rad * 0.29);
  }
  for (let i = 0; i < N(46000); i++) { // folds round it, like lace
    const d = esf(r), capa = Math.floor(r() * 4), q = fbm3(d[0] * 3 + capa * 5, d[1] * 3, d[2] * 3 + capa, 3); if (q < 0.47) continue; const R = 0.455 + capa * 0.045 + 0.03 * (q - 0.5); if (Math.abs(d[2] * R) > ALTO * 0.92) continue;
    L.add(d[0] * R, d[1] * R, d[2] * R, tono(VIOLETA, ROSA, r() * 0.6 + capa * 0.1), 0.10 + 0.5 * ss(0.47, 0.50, q) * ss(0.53, 0.50, q) + 0.3 * r() ** 8, 0.0055, r(), 0, 5);
  }
  for (let i = 0; i < N(26000); i++) { let y, z; do { y = r() * 2 - 1; z = r() * 2 - 1; } while (Math.abs(y) > 0.99 || Math.abs(z) > 1); const e = Math.hypot(y, z * ALTO); L.add(gau(r) * 0.010, y, z * ALTO, tono([1, 1, 1], NAR, 0.4 + 0.6 * r()), 0.5, 0.0065, r(), e, 2); }
  // what floats in it: green discs, embers, bubbles
  const pos: [number, number, number, number, number][] = [], cabe = (x: number, y: number, z: number, R: number) => dentro(x, y, R + 0.05) && Math.abs(z) < ALTO - R * 0.7 && Math.hypot(x, y, z) > 0.50 + R && Math.abs(x) > R + 0.03 && !pos.some((q) => Math.hypot(q[0] - x, q[1] - y, q[2] - z) < (R + q[3]) * 1.04);
  for (let i = 0; i < 24000 && pos.length < 150; i++) { const k = pos.length < 26 ? 0 : pos.length < 60 ? 1 : 2, R = k === 0 ? 0.10 + 0.03 * r() : k === 1 ? 0.045 + 0.02 * r() : 0.016 + 0.02 * r() ** 2, x = r() * 2 - 1, y = r() * 2 - 1, z = (r() * 2 - 1) * ALTO; if (cabe(x, y, z, R)) pos.push([x, y, z, R, k]); }
  for (const [x, y, z, R, k] of pos) {
    const e = new THREE.Euler(r() * 3, r() * 3, 0), h = r(), v = new THREE.Vector3(), m = N(k === 0 ? 1700 : k === 1 ? 800 : 220), c0: C3 = k === 0 ? VER : k === 1 ? [1, 0.45, 0.42] : r() < 0.5 ? TUR : [1, 0.80, 0.62];
    for (let i = 0; i < m; i++) { const d = esf(r), piel = r() < (k === 2 ? 0.9 : 0.5), b = piel ? 1 : Math.cbrt(r()) * 0.9, brasa = !piel && r() < 0.25; v.set(d[0] * b, d[1] * b, d[2] * b * (k === 2 ? 1 : 0.8)).multiplyScalar(R).applyEuler(e); L.add(x + v.x, y + v.y, z + v.z, piel ? c0 : tono(c0, ORO, r() * 0.7), piel ? (k === 2 ? 0.42 : 0.30) : brasa ? 0.9 : 0.14, k === 2 ? 0.0045 : 0.0055, h, h, 3); }
  }
  for (let i = 0; i < N(50000); i++) { let x, y; do { x = r() * 2 - 1; y = r() * 2 - 1; } while (!dentro(x, y, 0.03)); L.add(x, y, (r() * 2 - 1) * ALTO * 0.95, tono(TUR, ORO, r()), 0.12 + 0.5 * r() ** 8, 0.004 + 0.006 * r() ** 6, r(), 0, 4); }
  // rails from the nucleus to the wall (order 0), and the ropes that part it (order 1)
  for (let i = 0; i < 520; i++) { const d = esf(r), a = 0.42, k = Math.min(...[0, 1, 2, 3, 4, 5].map((j) => { const c = d[0] * Math.cos((j * Math.PI) / 3) + d[1] * Math.sin((j * Math.PI) / 3); return c > 0.01 ? (R3 / 2) / c : 9; }), Math.abs(d[2]) > 0.01 ? ALTO / Math.abs(d[2]) : 9) * 0.97; H.add([d[0] * a, d[1] * a, d[2] * a], [d[0] * k, d[1] * k, d[2] * k], tono([1, 0.9, 0.7], TUR, r()), 0.16, 0.0022, r() * 6, 0, r()); }
  for (let i = 0; i < 900; i++) { const l = i % 2 ? 1 : -1, a = r() * 6.2832, R = 0.36 * Math.sqrt(r()), g = r() < 0.35 ? esf(r) : null; H.add([l * 0.62, 0, 0], g ? [l * (0.62 + 0.30 * Math.abs(g[0])), g[1] * 0.42, g[2] * 0.42] : [0, Math.cos(a) * R, Math.sin(a) * R], tono([1, 1, 1], g ? TUR : [0.75, 1, 0.9], r()), g ? 0.12 : 0.085, 0.0022, r() * 6, 1, r()); }
  return { granos: L.dar(), hilos: H.dar() };
}
const CEL_MUEVE = /* glsl */ `
  // uV: the division, 0 … 1. A breath of light goes out from the nucleus.
  if (aS.w > 0.5 && aS.w < 1.5) { float q = aS.z * 0.12, j = ss(0.02 + q, 0.34 + q, uV), s = ss(0.44 + q, 0.86 + q, uV); vec3 disco = vec3((aS.y - 0.5) * 0.10, position.yz * 0.92); p = mix(p, disco, j); p = mix(p, aP2, s); k *= 1.0 + 1.5 * j * (1.0 - s); p.x += 0.10 * s * (1.0 - s) * sign(aS.y - 0.5); }
  else if (aS.w > 1.5 && aS.w < 2.5) { float e = ss(0.55, 0.98, uV) * 1.15; k *= ss(e, e - 0.10, aS.z) * (0.55 + 2.2 * ss(0.16, 0.0, abs(aS.z - e)) * (1.0 - ss(0.95, 1.0, uV))); }
  else if (aS.w > 2.5 && aS.w < 3.5) { float f = aS.y * 40.0; p += 0.022 * vec3(sin(uT * 0.6 + f), cos(uT * 0.5 + f * 1.7), sin(uT * 0.4 + f * 2.3)); p.x += 0.05 * sign(p.x) * ss(0.4, 0.9, uV); }
  else if (aS.w > 3.5 && aS.w < 4.5) { float f = aS.y * 60.0; p += 0.05 * vec3(sin(uT * 0.31 + f), cos(uT * 0.27 + f * 1.3), sin(uT * 0.23 + f * 0.7)); }
  else if (aS.w > 4.5) { float s = ss(0.03, 0.40, uV); p *= 1.0 + 0.25 * s + 0.02 * sin(uT * 0.5 + p.x * 9.0); k *= 1.0 - s; }
  { float o = length(position), x = fract(uT * 0.16) * 1.9; k *= 1.0 + 1.3 * exp(-pow((o - x) / 0.09, 2.0)) * ss(1.5, 0.9, x); }
`;

/** The tissue: thousands of cells wall against wall, born ring by ring from ours. */
function tejido(N = 46) {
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
    if (an === 0) { for (let d = 0; d < 16; d++) { const w = (d / 16) * 6.28 + 0.2 * r(), b = 0.50 + 0.14 * r(), z = (r() - 0.5) * 0.8; for (let q = 0; q < 110; q++) { const a = r() * 2 - 1, f = r() * 6.28, s = Math.sqrt(1 - a * a), R = 0.11 * Math.cbrt(r()); L.add(Math.cos(w) * b + s * Math.cos(f) * R, Math.sin(w) * b + s * Math.sin(f) * R, z + a * R * 0.6, tono(VER, ORO, 0.3 * r()), 0.5, 0.014, h, 0); } } continue; }
    // a pore: two cells that open, and the air that goes in through them
    if (an >= 2 && (((i + 3 * j) % 7) + 7) % 7 === 2) {
      const w = r() * 3.14, X = Math.cos(w), Y = Math.sin(w), P = (u: number, v: number, z: number): C3 => [c[0] + X * u - Y * v, c[1] + Y * u + X * v, c[2] + z], nl = an < 9 ? 5 : an < 18 ? 2 : 1;
      for (const l of [-1, 1]) for (let q = 0; q < nl; q++) for (const b of [0.17, 0.46]) H.curva((t) => { const u = t * 2 - 1; return P(u * (b < 0.2 ? 0.50 : 0.72), l * (b + 0.022 * q) * Math.sqrt(Math.max(0, 1 - u * u)), 0.30 + 0.05 * q); }, an < 9 ? 20 : 8, tono(VER, TUR, 0.35), an < 9 ? 0.34 : 0.5, 0.020, h * 6, an);
      const na = an < 6 ? 1500 : an < 12 ? 380 : an < 22 ? 60 : 12, ta = an < 6 ? 0.012 : an < 12 ? 0.024 : 0.05; for (let q = 0; q < na; q++) { const u = (r() * 2 - 1) * 0.42, v = (r() * 2 - 1) * 0.13 * Math.sqrt(1 - (u / 0.45) ** 2), p = P(u, v, 0.2); L.add(p[0], p[1], p[2], tono(TUR, [0.85, 0.95, 1], r()), 0.9, ta, r(), an, 1); }
      const ng = an < 6 ? 1100 : an < 12 ? 260 : 40; for (let q = 0; q < ng; q++) { const u = r() * 2 - 1, l = r() < 0.5 ? -1 : 1, b = 0.19 + 0.26 * r(), p = P(u * mix(0.52, 0.72, (b - 0.19) / 0.26), l * b * Math.sqrt(1 - u * u), 0.2 * r()); L.add(p[0], p[1], p[2], tono(VER, ORO, 0.35 * r()), 0.34, ta, h, an); } continue;
    }
    const m = an < 3 ? 2600 : an < 7 ? 620 : an < 14 ? 120 : 34, dis = Array.from({ length: an < 14 ? 14 : 5 }, () => { const a = r() * 6.28, b = 0.46 + 0.16 * r(); return [Math.cos(a) * b, Math.sin(a) * b, (r() - 0.5) * 0.9]; }), nx = (r() - 0.5) * 0.3, ny = (r() - 0.5) * 0.3, gr = an < 7 ? 0.010 : an < 14 ? 0.022 : 0.055, ba = an < 7 ? 0.62 : an < 14 ? 1.4 : 2.0;
    for (let q = 0; q < m; q++) { const a = r() * 2 - 1, f = r() * 6.28, s = Math.sqrt(1 - a * a), b = Math.cbrt(r()); if (r() < 0.42) { const R = 0.27 * (r() < 0.6 ? 1 : b); L.add(c[0] + nx + s * Math.cos(f) * R, c[1] + ny + s * Math.sin(f) * R, c[2] + a * R, TUR, 0.5 * ba, gr, h, an); } else { const d = dis[Math.floor(r() * dis.length)], R = 0.11 * b; L.add(c[0] + d[0] + s * Math.cos(f) * R, c[1] + d[1] + s * Math.sin(f) * R, c[2] + d[2] + a * R * 0.6, tono(VER, ORO, r() * 0.3), 0.42 * ba, gr, h, an); } }
  }
  return { hebras: H.dar(), granos: L.dar() };
}

/** uV: how many rings have been born. Each cell comes out of the one behind it. */
const TEJ_MUEVE = /* glsl */ `{ float o = aS.z, x = ss(o * 0.86 - 0.6, o * 1.05 + 0.4, uV); p.xy *= mix(0.78, 1.0, x); p.z += (1.0 - x) * 0.6; k *= x * (1.0 + 2.2 * exp(-pow((x - 0.75) * 5.0, 2.0))) * ss(47.0, 26.0, o) * (o < 0.5 ? uW : 1.0); }`;


// ---------------------------------------------------------------- the leaf
export const EN_HOJA: [number, number] = [0.20, 0.13];
const ancho = (x: number) => (Math.abs(x) < 1 ? 0.46 * (1 - x * x) ** 0.8 * (1 - 0.24 * x) : 0);
const combaPura = (x: number, y: number) => -0.16 * x * x + 0.42 * Math.abs(y) ** 1.6 + 0.022 * Math.sin(x * 7 + 1) * Math.abs(y) * 3;
const Z0 = combaPura(...EN_HOJA);
const comba = (x: number, y: number) => (combaPura(x, y) - Z0) * ss(0, 0.12, Math.hypot(x - EN_HOJA[0], y - EN_HOJA[1]) + 0.004);
const COSTILLAS = Array.from({ length: 12 }, (_, i) => -0.86 + i * 0.145);
/** The side vein k at height t (0 at the midrib … 1 at the edge). */
const costilla = (x0: number, l: number, t: number): [number, number] => { const x = x0 + 0.30 * t + 0.10 * t * t, w = ancho(Math.min(0.995, x)); return [x, l * w * t]; };
function hoja() {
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
const HOJ_MUEVE = /* glsl */ `{ float o = aS.z, x = ss(uV * 1.05, uV * 0.55, o); k *= x * (1.0 + 2.6 * exp(-pow((o - uV * 0.72) / (0.13 * uV + 1e-4), 2.0)) * ss(2.6, 1.2, uV)); }`;


// ---------------------------------------------------------------- the tree (metres; the foot at zero)
const MIRA = new THREE.Vector3(0.38, 0, 0.92).normalize();
/** The roots: what holds it, as wide as its crown, seen through the ground. */
function raices(H: Hebras, L: Lista, r: () => number) {
  const rama = (p: THREE.Vector3, d: THREE.Vector3, R: number, l: number, prof: number) => {
    let a = p.clone(); const v = d.clone(); const m = 5 + Math.floor(r() * 4);
    for (let i = 0; i < m; i++) { v.add(new THREE.Vector3(gau(r) * 0.22, gau(r) * 0.12 - 0.02, gau(r) * 0.22)).normalize(); const b = a.clone().addScaledVector(v, l / m), k = R > 0.03 ? 6 : 2, w = R * (1 - (0.35 * i) / m); if (b.y > -0.06) b.y = -0.06 - 0.02 * r();
      const u = new THREE.Vector3(0.2, 1, 0.1).cross(v).normalize(), z = v.clone().cross(u); for (let j = 0; j < k; j++) { const f = (j / k) * 6.2832, o = u.clone().multiplyScalar(Math.cos(f) * w).addScaledVector(z, Math.sin(f) * w); H.add(a.clone().add(o).toArray(), b.clone().add(o).toArray(), tono([1, 0.55, 0.32], [1, 0.8, 0.5], prof / 5), 0.075 - 0.008 * prof, Math.max(0.004, w * 0.25), 0, 0.02 * prof, r() * 9); }
      for (let j = 0; j < 14 - prof * 2; j++) { const q = a.clone().lerp(b, r()); L.add(q.x + gau(r) * w, q.y + gau(r) * w, q.z + gau(r) * w, [1, 0.72, 0.45], 0.14, 0.010, r(), 0.5, 5); }
      if (prof < 4 && i > 0 && r() < 0.85) rama(b, v.clone().add(new THREE.Vector3(gau(r), gau(r) * 0.4 - 0.25, gau(r)).multiplyScalar(0.9)).normalize(), w * 0.62, l * 0.68, prof + 1); a = b; }
  };
  for (let i = 0; i < 9; i++) { const f = (i / 9) * 6.2832 + r() * 0.4; rama(new THREE.Vector3(Math.cos(f) * 0.16, -0.05, Math.sin(f) * 0.16), new THREE.Vector3(Math.cos(f), -0.35 - 0.5 * r(), Math.sin(f)).normalize(), 0.085, 2.7, 0); }
}

function arbol() {
  const mira = MIRA;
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
  raices(H, L, r);
  // ground: a breath of grass round the foot
  for (let i = 0; i < 60000; i++) { const R = 0.3 * (26 / 0.3) ** r(), a = r() * 6.2832; L.add(Math.cos(a) * R, 0.10 * r() ** 2 - 0.05 + 0.03 * Math.sin(R * 2 + a * 3), Math.sin(a) * R, tono([0.36, 0.8, 0.5], TUR, r() * 0.6), 0.32 * ss(26, 4, R) * (0.4 + r()), 0.010 + 0.004 * R, r(), 0.5, 5); }
  // leaves
  const finos = N.map((n, i) => i).filter((i) => N[i].r < 0.0135 && i > 12), h = { p: [] as number[], x: [] as number[], y: [] as number[], c: [] as number[], s: [] as number[] };
  let mia = new THREE.Vector3(), mejor = -1e9; for (const i of finos) { const p = N[i].p, v = p.x * mira.x + p.z * mira.z - 1.4 * Math.abs(p.y - 6.6) - 0.6 * Math.abs(p.x * mira.z - p.z * mira.x - 0.9); if (v > mejor) { mejor = v; mia = p.clone().addScaledVector(mira, 0.2); } }
  for (let i = 0; i < 62000; i++) {
    const n = N[finos[Math.floor(r() * finos.length)]], o = new THREE.Vector3(gau(r), gau(r), gau(r)).multiplyScalar(0.15), p = n.p.clone().add(o); if (p.distanceTo(mia) < 0.16) continue; const fuera = p.clone().sub(new THREE.Vector3(0, 6.6, 0)).normalize(), nor = new THREE.Vector3(gau(r) * 0.6, 0.8 + gau(r) * 0.4, gau(r) * 0.6).addScaledVector(fuera, 0.7).normalize(), x = fuera.clone().add(new THREE.Vector3(gau(r), gau(r) - 0.8, gau(r)).multiplyScalar(0.6)); x.addScaledVector(nor, -x.dot(nor)).normalize(); const y = nor.clone().cross(x), al = ss(3.6, 11, p.y), c = tono(tono([0.30, 0.86, 0.42], VER, al), [0.95, 1, 0.55], r() ** 3 * 0.8 * (0.4 + al));
    h.p.push(p.x, p.y, p.z); h.x.push(x.x, x.y, x.z); h.y.push(y.x, y.y, y.z); h.c.push(c[0] * 255, c[1] * 255, c[2] * 255, (0.30 + 0.45 * al + 0.3 * r()) * 63.75); h.s.push(0.10 + 0.07 * r(), r(), p.distanceTo(mia), 0);
  }
  return { hebras: H.dar(), granos: L.dar(), hojas: { p: new Float32Array(h.p), x: new Float32Array(h.x), y: new Float32Array(h.y), c: new Uint8Array(h.c), s: new Float32Array(h.s) } };
}


// ---------------------------------------------------------------- the valley (kilometres)
/** Height, km. The lake is at zero. */
export const suelo = (x: number, z: number) => {
  const eje = 0.55 * Math.sin(z * 0.42 + 0.7) - 0.25, d = Math.abs(x - eje + 0.9 * (rui(x * 0.9 + 11, z * 0.9) - 0.5) + 0.4 * (rui(x * 2.3, z * 2.3 + 6) - 0.5)), lado = ss(0.75, 3.6, d + 0.5 * (rui(x * 0.8, z * 0.8) - 0.5)), fondo = ss(-6.0, -9.5, z), a = Math.max(lado, fondo);
  const lago = ss(0.7, 1.7, Math.hypot(x, z)) * ss(1.5, 0.55, Math.hypot((x - eje) / 1.35, (z + 4.3) / 2.5) + 0.75 * (rui(x * 1.1 + 5, z * 1.1) - 0.5) + 0.3 * (rui(x * 3.1, z * 3.1) - 0.5)); return 0.075 + 0.05 * (rui(x * 3, z * 3) - 0.5) * (1 - lago) - 0.16 * lago + a * (0.25 + 2.7 * cresta(x * 0.36 + 3.7, z * 0.36 + 1.2)) * (0.75 + 0.25 * fondo);
};
function valle(n: number) {
  const r = azar(8), L = new Lista(), ESP = new Lista(), T = { p: [] as number[], c: [] as number[], s: [] as number[] }, y0 = suelo(0, 0), sol = new THREE.Vector3(-0.74, 0.48, 0.30).normalize();
  const nor = (x: number, z: number, e: number) => { const h = suelo(x, z), a = suelo(x + e, z) - h, b = suelo(x, z + e) - h, l = Math.hypot(a, b, e); return [h, -a / l, e / l, -b / l] as const; };
  for (let i = 0; i < 470000 * n; i++) {
    let x, z; if (i < 120000 * n) { const R = 0.003 * (3.5 / 0.003) ** r(), a = r() * 6.2832; x = Math.cos(a) * R; z = Math.sin(a) * R; } else { z = 2.4 - 13.4 * r() ** 0.62; x = (r() * 2 - 1) * (3.2 + 0.55 * (2.4 - z)); }
    const R = Math.hypot(x, z), [h, nx, ny, nz] = nor(x, z, 0.03); if (h < 0.002) continue;
    const l = Math.max(0, nx * sol.x + ny * sol.y + nz * sol.z), roca = ss(0.86, 0.62, ny), nieve = ss(0.95, 1.35, h + 0.25 * (rui(x * 5, z * 5) - 0.5)) * ss(0.45, 0.75, ny), bosque: C3 = tono([0.26, 0.80, 0.46], [0.62, 1, 0.5], l), c = tono(tono(bosque, [0.62, 0.56, 0.78], Math.max(roca * 0.8, ss(0.75, 1.15, h))), [0.86, 0.94, 1], nieve);
    L.add(x, h + 0.003, z, c, (0.19 + 0.72 * l ** 1.6) * (0.55 + 2.4 * nieve + 1.5 * ss(0.8, 1.3, h)) * (0.6 + 0.4 * rui(x * 1.7 + 2, z * 1.7) + 0.4 * rui(x * 5.3 + 1, z * 5.3)) + 0.5 * r() ** 14, Math.min(0.0085, 0.0001 + R * 0.012) * (1 + 0.16 * Math.max(0, -z - 3)), r(), R);
    if (z < -3.2 && h > 0.03) ESP.add(x, -h, z, c, (0.10 + 0.85 * l ** 1.6) * (0.55 + 2.4 * nieve + 0.9 * ss(0.8, 1.3, h)), 0.010, r(), R);
  }
  for (let i = 0; i < 90000 * n; i++) { const x = (r() * 2 - 1) * 2.8 - 0.4, z = -4.3 + (r() * 2 - 1) * 3.6; if (suelo(x, z) > -0.001) continue; L.add(x, 0, z, tono([0.42, 0.72, 1], TUR, r() * 0.5), 0.05 + 1.8 * r() ** 14, 0.007, r(), Math.hypot(x, z), 6); }
  const ocupa = new Set<string>(); T.p.push(0, y0 + 0.0115 * 0.44, 0); T.c.push(200, 255, 190, 50); T.s.push(0.0125, 0.2, 0, 0);
  for (let i = 0; i < 150000 * n && T.p.length < 3 * 62000; i++) {
    const R = 0.013 * (5.5 / 0.013) ** (r() ** 0.70), a = r() * 6.2832, x = Math.cos(a) * R, z = Math.sin(a) * R, paso = 0.0125, k = Math.round(x / paso) + ',' + Math.round(z / paso); if (z > 2.2 || ocupa.has(k)) continue; const [h, , ny] = nor(x, z, 0.03); if (h < 0.012 || h > 0.95 || ny < 0.66 || (R > 0.05 && rui(x * 2.2 + 9, z * 2.2) < 0.22)) continue; ocupa.add(k);
    const s = 0.0115 * (0.6 + 0.75 * r()); T.p.push(x, h + s * 0.44, z); const t = r(); T.c.push(255 * (0.70 + 0.3 * t), 255, 255 * (0.75 + 0.2 * r()), 255 * 0.25 * (0.45 + 0.6 * r()) * (0.4 + 0.6 * rui(x * 2.6 + 4, z * 2.6) + 0.6 * rui(x * 7.1, z * 7.1 + 3))); T.s.push(s * 1.1, r(), R, 0);
  }
  // what hides: the ground, in black
  const g = new THREE.PlaneGeometry(1, 1, 330, 330), P = g.attributes.position as THREE.BufferAttribute, agua = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 0.5, z = 2.6 - 14 * v, x = P.getX(i) * 2 * (3.6 + 0.6 * (2.6 - z)); const h = suelo(x, z); agua[i] = h < -0.004 ? 1 : 0; P.setXYZ(i, x, Math.max(h, -0.004) - (h > 0.03 ? 0.016 : 0.004), z); }
  const ix = g.index!.array, nuevo: number[] = []; for (let i = 0; i < ix.length; i += 3) if (!(agua[ix[i]] && agua[ix[i + 1]] && agua[ix[i + 2]])) nuevo.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(nuevo);
  return { tapa: { p: P.array as Float32Array, i: new Uint32Array(nuevo) }, granos: L.dar(), espejo: ESP.dar(), arboles: { p: new Float32Array(T.p), c: new Uint8Array(T.c), s: new Float32Array(T.s) } };
}

const VAL_MUEVE = /* glsl */ `{ float o = aS.z, x = ss(uV * 1.1, uV * 0.62, o); k *= x * (1.0 + 2.0 * exp(-pow((o - uV * 0.8) / (0.14 * uV + 1e-4), 2.0)) * ss(9.0, 5.0, uV)); if (o < 0.0001) k = uW; }`;

/** The point C: the leaf that is ours, on the tree (metres; the tree is always the same one, so this is known). */
export const MIA: [number, number, number] = [2.1528, 6.6268, 3.6791];
const miaG = `vec3(${MIA.map((v) => v.toFixed(4)).join(', ')})`;
const CRECE = '{ float x = ss(aS.z - 0.10, aS.z + 0.16, uV); k *= x * (1.0 + 2.0 * exp(-pow((x - 0.7) * 5.0, 2.0)) * ss(1.25, 1.1, uV)); }';
export const VIVO: Record<string, Mundo> = {
  celula: { hace: celula, partes: { granos: { tipo: 'granos', mueve: CEL_MUEVE, fina: true }, hilos: { tipo: 'hilos', pulso: 0.8, mueve: 'k *= aS.z < 0.5 ? 1.0 - ss(0.0, 0.2, uV) : ss(0.12, 0.34, uV) * (1.0 - ss(0.62, 0.86, uV)); if (aS.z > 0.5) { float s = ss(0.44, 0.86, uV); if (fin > 0.5 && abs(p.x) < 0.01) p.x = sign(aA.x) * s * 0.42; }' } } },
  tejido: { hace: (n) => tejido(n < 0.6 ? 34 : 46), partes: { hebras: { tipo: 'hilos', mueve: TEJ_MUEVE, pulso: 0.5 }, granos: { tipo: 'granos', mueve: `if (aS.w > 0.5) { float f = fract(aS.y * 7.0 + uT * 0.07), z = mix(2.8, -0.7, f), w = aS.y * 77.0; p.z += z; p.xy += vec2(cos(w), sin(w)) * max(z, 0.0) * 0.28; k *= sin(PI * f); } ${TEJ_MUEVE}`, fina: true } } },
  hoja: { hace: hoja, partes: { hebras: { tipo: 'hilos', mueve: HOJ_MUEVE, pulso: 1 }, granos: { tipo: 'granos', mueve: HOJ_MUEVE, fina: true } } },
  arbol: { hace: arbol, partes: {
    hebras: { tipo: 'hilos', mueve: CRECE, pulso: 0.6 }, granos: { tipo: 'granos', mueve: `if (aS.w < 4.5) ${CRECE} else k *= ss(0.6, 1.2, uV);` },
    hojas: { tipo: 'hojas', mueve: `{ float o = aS.z, x = ss(uW * 1.10, uW * 0.55, o); vec3 d = position - ${miaG}; float a = (1.0 - x) * (2.0 + 2.5 * aS.y); d.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.xz; p = ${miaG} + d * mix(0.35, 1.0, x); X = gira(X, normalize(vec3(aS.y - 0.5, 1.0, 0.3)), (1.0 - x) * 7.0 + 0.16 * sin(uT * 1.1 + aS.y * 40.0 + position.x)); p.x += 0.02 * sin(uT * 0.7 + position.y * 0.8); k *= x * (1.0 + 1.6 * exp(-pow((x - 0.8) * 5.0, 2.0)) * ss(14.0, 9.0, uW)); }` } } },
  valle: { hace: valle, partes: {
    tapa: { tipo: 'negro' }, granos: { tipo: 'granos', tapado: true, fina: true, mueve: `if (aS.w > 5.5) { k *= 0.35 + 1.3 * pow(0.5 + 0.5 * sin(uT * (0.7 + aS.y) + aS.y * 90.0), 3.0); } ${VAL_MUEVE}` },
    espejo: { tipo: 'granos', tapado: true, mueve: VAL_MUEVE + ' p.x += 0.004 * sin(uT * 1.3 + position.y * 60.0 + aS.y * 6.0);' }, arboles: { tipo: 'arboles', tapado: true, mapa: 'fArbol', mueve: `${VAL_MUEVE} tam *= mix(0.5, 1.0, ss(uV * 1.1, uV * 0.62, aS.z));` } } },
};

