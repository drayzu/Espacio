import { azar, esf, Hebras, Lista, mix, ORO, tono, type C3, type Mundo, type P3 } from './lista';

/**
 * A cathedral of light, for the size of nothing: if the nucleus were a lentil on its floor, the atom would reach its walls.
 * Unit: some 80 m. The lentil is at the crossing (0, 0, 0); the nave runs along z, to the great rose of the front (z = FRENTE).
 * uV: how far the light has got from the lentil; uW: the stone goes out, and each grain of the stained glass flies to its place in the atom's cloud. uQ.x: seen from outside, only the great rose is left; uQ.y: and the nave behind it goes; uQ.zw: how the atom is turned.
 */
const N = 0.10, A = 0.215, FRENTE = 0.95, FONDO = -0.70, CRUZ = 0.42, C = 0.10, IMP = 0.30, CIMA = 0.465;
export const ROSA_Y = 0.285;
/** The four colours of the glass are those of carbon's four clouds; and a little gold. */
const VID: C3[] = [[0.28, 0.95, 0.95], [1, 0.36, 0.62], [0.62, 0.42, 1], [0.30, 0.56, 1], [1, 0.76, 0.34]];
const E: P3[] = [[0.577, 0.577, 0.577], [-0.577, -0.577, 0.577], [-0.577, 0.577, -0.577], [0.577, -0.577, -0.577]];
const cerca = (x: number, y: number, z: number) => Math.min(1, Math.hypot(x, y * 1.15, z) / 1.12);
/** A pointed arch of span 2a and rise h: how far along (0 … 2a) and how high, for t 0 … 1. */
const ojiva = (a: number, h: number, t: number): [number, number] => { const R = (a * a + h * h) / (2 * a), m = Math.asin(Math.min(1, h / R)), f = h > R ? Math.PI - m : m, u = t < 0.5 ? t * 2 : 2 - t * 2, x = R - R * Math.cos(f * u), y = R * Math.sin(f * u); return [t < 0.5 ? x : 2 * a - x, y]; };

function catedral(n: number) {
  const r = azar(14), L = new Lista(400000, true), H = new Hebras(), piedra: C3 = [0.66, 0.78, 1], clara: C3 = [0.86, 0.93, 1];
  const grano = (p: P3, c: C3, luz: number, tam: number, tipo = 0) => L.add(p[0], p[1], p[2], c, luz, tam, r(), cerca(...p), tipo);
  const linea = (a: P3, b: P3, c: C3, luz: number, ancho = 0.0016, k = 6) => { for (let i = 0; i < k; i++) { const P = (t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], u = P(i / k), v = P((i + 1) / k); H.add(u, v, c, luz, ancho, r(), cerca(...u)); } };
  const curva = (f: (t: number) => P3, k: number, c: C3, luz: number, ancho = 0.0016) => H.curva(f, k, c, luz, ancho, r(), (t) => cerca(...f(t)));
  /** A grain of glass, and its place in the cloud. */
  const vidrio = (p: P3, j: number, luz: number, tam = 0.0021) => {
    const l = j > 3 ? Math.floor(r() * 4) : j; let q: P3 = [0, 0, 0];
    for (let i = 0; i < 400; i++) { const d = esf(r), R = 2.1 * r() ** 0.8, c = d[0] * E[l][0] + d[1] * E[l][1] + d[2] * E[l][2], x = R * 3.6, pr = Math.max(0, c) ** 2.6 * (x * Math.exp(-x / 2.5)) ** 2 * R * 0.62; q = [d[0] * R * 0.5, d[1] * R * 0.5, d[2] * R * 0.5]; if (r() < pr) break; }
    L.add(p[0], p[1], p[2], tono(VID[j], [1, 1, 1], 0.10 * r()), luz * (0.6 + 0.8 * r()), tam, r(), cerca(...p), 2, q[0], q[1], q[2]);
  };
  /** A plane: a point u along, y up, at c. eje 0: the window looks along x; 2: along z. */
  const en = (eje: number, c: P3) => (u: number, y: number): P3 => (eje === 0 ? [c[0], c[1] + y, c[2] + u] : [c[0] + u, c[1] + y, c[2]]);

  /** A lancet: a = half its width, h: up to where it bends, k: grains. */
  const lanceta = (eje: number, c: P3, a: number, h: number, k: number, luz = 0.5) => {
    const P = en(eje, c), al = a * 1.9, filas = Math.max(3, Math.round((h + al) / (a * 1.15))), s = Math.floor(r() * 97);
    H.curva((t) => { const v = ojiva(a, al, t); return P(v[0] - a, h + v[1]); }, 14, clara, 0.42, 0.0013, r(), cerca(...P(0, h))); for (const u of [-a, a]) linea(P(u, 0), P(u, h), clara, 0.38, 0.0013, 3); linea(P(-a, 0), P(a, 0), clara, 0.3, 0.0013, 1);
    for (let i = 0; i < k * n; i++) { const u = r() * 2 - 1, y = r() * (h + al); if (y > h) { const [x] = [ancho(a, al, y - h)]; if (Math.abs(u) > x) { i--; continue; } }
      const v = (y / (h + al)) * filas, d1 = v + u, d2 = v - u, f1 = Math.abs(d1 - Math.round(d1)), f2 = Math.abs(d2 - Math.round(d2)); if (Math.min(f1, f2) < 0.07 || Math.abs(u) > 0.93) continue;
      const q = (Math.floor(d1) * 7 + Math.floor(d2) * 13 + s) % 23; vidrio(P(u * a, y), q < 7 ? 3 : q < 12 ? 0 : q < 17 ? 1 : q < 21 ? 2 : 4, luz); }
  };
  /** Half the width of a pointed arch at a height (share of a). */
  const ancho = (a: number, h: number, y: number) => { const R = (a * a + h * h) / (2 * a); return Math.max(0, (Math.sqrt(Math.max(0, R * R - y * y)) - (R - a)) / a); };
  /** A rose of glass: a flower of six, twelve petals, twenty-four petals. (Not discs with a dot: they looked like eyes.) */
  const petalo = (v: number) => (v < 0.55 ? mix(0.42, 1, Math.sin((v / 0.55) * 1.5708)) : Math.max(0, Math.cos(((v - 0.55) / 0.45) * 1.5708)) ** 0.8);
  const ANILLOS = [[6, 0.03, 0.22], [12, 0.25, 0.60], [24, 0.63, 0.97]] as const;
  const roseton = (eje: number, c: P3, R: number, k: number, luz = 0.5) => {
    const P = en(eje, c), O = (f: number, q: number) => P(Math.cos(f) * q * R, Math.sin(f) * q * R), aro = (q: number, l: number, w = 0.0016) => curva((t) => O(t * 6.2832, q), 72, clara, l, w);
    aro(1.07, 0.5, 0.0022); aro(1, 0.6); aro(0.615, 0.3, 0.0012); aro(0.235, 0.4, 0.0012);
    for (const [m, q0, q1] of ANILLOS) for (let a = 0; a < m; a++) curva((t) => { const s = t < 0.5 ? 1 : -1, v = 1 - Math.abs(t * 2 - 1); return O(((a + 0.5 + s * 0.46 * petalo(v)) / m) * 6.2832, mix(q0, q1, v)); }, 26, clara, m === 24 ? 0.30 : 0.40, 0.0012);
    for (let i = 0; i < k * n; i++) { const q = Math.sqrt(r()), f = r() * 6.2832, A = ANILLOS.find(([, a, b]) => q > a && q < b); if (!A) continue;
      const [m, q0, q1] = A, s = (f / 6.2832) * m, a = Math.floor(s), u = Math.abs(s - a - 0.5) / 0.46, v = (q - q0) / (q1 - q0), h = petalo(v), par = a % 2; let j: number;
      if (u < h * 0.90) { if (m > 6 && (Math.abs(v - 0.34 - 0.10 * u) < 0.018 || Math.abs(v - 0.68 - 0.10 * u) < 0.018)) continue; j = m === 6 ? 4 : v < 0.34 + 0.10 * u ? (m === 12 ? 1 : 2) : v < 0.68 + 0.10 * u ? (m === 12 ? (par ? 3 : 2) : par ? 1 : 3) : m === 12 ? 0 : par ? 2 : 0; }
      else if (v > 0.70 && u > h * 1.12 + 0.06 && m > 6) j = m === 12 ? 2 : 1; else continue;
      vidrio(O(f, q), j, luz * (j === 4 ? 0.6 : 1)); }
  };

  // Where the piers stand.
  const naveZ = Array.from({ length: 7 }, (_, i) => mix(C, FRENTE, i / 6)), coroZ = Array.from({ length: 5 }, (_, i) => mix(-C, FONDO, i / 4));
  const pilar = (x: number, z: number, alto: number, R = 0.0085) => {
    for (let i = 0; i < 8; i++) { const f = (i / 8) * 6.2832 + 0.39; linea([x + Math.cos(f) * R, 0, z + Math.sin(f) * R], [x + Math.cos(f) * R, alto, z + Math.sin(f) * R], i % 2 ? piedra : clara, 0.26, 0.0013, 8); }
    for (const [y, q] of [[0.004, 1.7], [0.012, 1.4], [0.128, 1.35], [0.134, 1.6], [alto, 1.3]] as const) curva((t) => [x + Math.cos(t * 6.2832) * R * q, y, z + Math.sin(t * 6.2832) * R * q], 10, clara, 0.36, 0.0012);
    for (let i = 0; i < 1500 * n; i++) { const f = r() * 6.2832, y = r() * alto; grano([x + Math.cos(f) * R, y, z + Math.sin(f) * R], tono(piedra, ORO, 0.5 * Math.exp(-y * 14)), 0.10 + 0.25 * r() ** 6, 0.0016); }
  };
  /** A wall of the nave between two piers: arcade, gallery, high windows. */
  const tramo = (x: number, z0: number, z1: number) => {
    const m = (z0 + z1) / 2, w = Math.abs(z1 - z0) / 2 - 0.012, s = Math.sign(z1 - z0);
    for (const [d, l] of [[0, 0.5], [0.006, 0.3], [0.012, 0.2]] as const) curva((t) => { const v = ojiva(w + d, 0.062 + d, t); return [x, 0.132 + v[1], m + s * (v[0] - w - d)]; }, 20, clara, l, 0.0015);
    for (const y of [0.205, 0.243]) linea([x, y, z0], [x, y, z1], clara, 0.28, 0.0013, 3);
    for (let i = 0; i < 4; i++) { const c = mix(z0, z1, (i + 0.5) / 4), b = Math.abs(z1 - z0) / 9.5; curva((t) => { const v = ojiva(b, b * 1.4, t); return [x, 0.222 + v[1], c + v[0] - b]; }, 8, piedra, 0.28, 0.0012); for (const u of [-b, b]) linea([x, 0.205, c + u], [x, 0.222, c + u], piedra, 0.24, 0.0012, 1); }
    for (const u of [-0.29, 0.29]) lanceta(0, [x, 0.258, m + u * w * 1.7], w * 0.36, 0.070, 1900, 0.46);
    // the aisle beyond, and its window
    const X = Math.sign(x) * A; lanceta(0, [X, 0.035, m], w * 0.52, 0.075, 2300, 0.42); curva((t) => { const v = ojiva((A - N) / 2, 0.055, t); return [Math.sign(x) * (N + v[0]), 0.132 + v[1], z1]; }, 12, piedra, 0.26, 0.0013); linea([X, 0, z1], [X, 0.132, z1], piedra, 0.2, 0.0014, 4);
  };
  /** The ribs over a bay (along z), and the stone between them. */
  const boveda = (z0: number, z1: number) => {
    const H0 = CIMA - IMP, alto = (x: number) => { const a = N, R = (a * a + H0 * H0) / (2 * a), d = R - (a - Math.abs(x)); return Math.sqrt(Math.max(0, R * R - (R - (a - Math.abs(x))) ** 2)) + 0 * d; };
    curva((t) => { const v = ojiva(N, H0, t); return [v[0] - N, IMP + v[1], z1]; }, 26, clara, 0.52, 0.0020);
    for (const s of [-1, 1]) curva((t) => { const x = (t * 2 - 1) * N; return [x, IMP + alto(x), mix(z0, z1, s > 0 ? t : 1 - t)]; }, 26, [1, 0.94, 0.80], 0.40, 0.0016);
    linea([0, CIMA, z0], [0, CIMA, z1], ORO, 0.26, 0.0013, 4); curva((t) => [Math.cos(t * 6.2832) * 0.006, CIMA - 0.001, (z0 + z1) / 2 + Math.sin(t * 6.2832) * 0.006], 12, ORO, 0.6, 0.0014);
    for (let i = 0; i < 4200 * n; i++) { const x = (r() * 2 - 1) * N, z = r(); grano([x, IMP + alto(x) - 0.012 * (1 - Math.abs(2 * z - 1)) * (1 - Math.abs(x) / N), mix(z0, z1, z)], tono([0.42, 0.52, 0.95], [0.75, 0.60, 1], r()), 0.07 + 0.35 * r() ** 9, 0.0019); }
  };
  for (const Z of [naveZ, coroZ]) Z.forEach((z, i) => { for (const x of [-N, N]) { pilar(x, z, IMP); if (i) tramo(x, Z[i - 1], z); } if (i) boveda(Z[i - 1], z); });
  boveda(-C, C);

  // The arms of the cross, each with five tall lights at its end. (Two roses, one at each side, looked like eyes.)
  for (const s of [-1, 1]) {
    for (const z of [-C, C]) for (const x of [0.25, CRUZ]) { pilar(s * x, z, IMP); }
    for (const x of [N, 0.25, CRUZ]) curva((t) => { const v = ojiva(C, CIMA - IMP, t); return [s * x, IMP + v[1], v[0] - C]; }, 24, clara, 0.46, 0.0018);
    for (const z of [-C, C]) for (const [a, b] of [[N, 0.25], [0.25, CRUZ]]) { const m = (a + b) / 2, w = (b - a) / 2 - 0.012; curva((t) => { const v = ojiva(w, 0.062, t); return [s * (m + v[0] - w), 0.132 + v[1], z]; }, 18, clara, 0.4, 0.0014); for (const u of [-0.45, 0.45]) lanceta(2, [s * (m + u * w), 0.225, z], w * 0.34, 0.095, 1500, 0.42); }
    linea([s * N, CIMA, 0], [s * CRUZ, CIMA, 0], ORO, 0.26, 0.0013, 5);
    for (let i = 0; i < 5; i++) lanceta(0, [s * CRUZ, 0.045, (i - 2) * 0.038], 0.0150, 0.27 + (i === 2 ? 0.05 : i % 2 ? 0.03 : 0), 4600, 0.5);
  }

  // The far wall: the first thing you see, a rose over five tall lights.
  roseton(2, [0, 0.315, FONDO], 0.082, 26000, 0.62); for (let i = 0; i < 5; i++) lanceta(2, [(i - 2) * 0.037, 0.045, FONDO], 0.0145, 0.115 + (i === 2 ? 0.02 : i % 2 ? 0.01 : 0), 3600, 0.6);
  curva((t) => { const v = ojiva(N, CIMA - IMP, t); return [v[0] - N, IMP + v[1], FONDO]; }, 26, clara, 0.6, 0.0022);

  // The way out: the great rose. (There was a front with towers; from outside it was a wire box. Now the rose is left alone in the dark.)
  roseton(2, [0, ROSA_Y, FRENTE], 0.086, 62000, 0.60);

  // The floor: slabs, the circles round the lentil, and the colours the glass lets fall on it (soft and far apart: in a row they looked like the pieces of one body).
  for (let i = 0; i < 70000 * n; i++) { const brazo = r() < 0.18, x = (r() * 2 - 1) * (brazo ? CRUZ : A), z = brazo ? (r() * 2 - 1) * C : mix(FONDO, FRENTE, r()), q = (Math.floor((x + 9) / 0.0333) + Math.floor((z + 9) / 0.0333)) & 1; grano([x, 0, z], tono([0.44, 0.58, 1], ORO, 0.7 * Math.exp(-Math.hypot(x, z) * 9)), (q ? 0.15 : 0.06) * (0.6 + 0.8 * r()), 0.0017); }
  for (const [R, l] of [[0.030, 0.5], [0.052, 0.3], [0.086, 0.42]] as const) curva((t) => [Math.cos(t * 6.2832) * R, 0.0005, Math.sin(t * 6.2832) * R], 72, ORO, l, 0.0013);
  const caen = L.n; for (let i = 0; i < caen; i++) { if (L.s[i * 4 + 3] !== 2 || r() > 0.5) continue; const x = L.p[i * 3], y = L.p[i * 3 + 1], z = L.p[i * 3 + 2]; if (Math.abs(x - N) > 0.001 || y < 0.25) continue; const X = x - (y - 0.0) * 0.44, Z = z - y * 0.10; if (Math.hypot(X, Z) < 0.16 || (z > 0 ? Math.floor((z - C) / 0.1417) % 2 === 0 : Math.floor((-z - C) / 0.15) % 2 === 0)) continue; grano([X + (r() + r() + r() - 1.5) * 0.034, 0.001, Z + (r() + r() + r() - 1.5) * 0.034], [L.c[i * 4] / 255, L.c[i * 4 + 1] / 255, L.c[i * 4 + 2] / 255], 0.34, 0.0026, 3); if (r() < 0.03) H.add([x, y, z], [X, 0, Z], [L.c[i * 4] / 255, L.c[i * 4 + 1] / 255, L.c[i * 4 + 2] / 255], 0.045, 0.0055, r(), cerca(x, 0.1, z), 9); }
  // Dust in the air.
  for (let i = 0; i < 9000 * n; i++) grano([(r() * 2 - 1) * N, r() * 0.42, mix(FONDO, FRENTE, r())], tono(ORO, [0.7, 0.85, 1], r()), 0.16 + 0.8 * r() ** 8, 0.0013, 1);
  return { hebras: H.dar(), granos: L.dar() };
}
/** What is far gives less light, or the whole nave adds up to white; from outside, the rose comes first. */
const LEJOS = 'float dl = -(modelViewMatrix * vec4(p, 1.0)).z / uEsc; float rosa = ss(0.0965, 0.0935, length(p.xy - vec2(0.0, 0.285))) * step(0.94, p.z), lj = mix(p.z < -0.695 ? 1.0 / (1.0 + dl * dl * 1.2) : 1.0 / (1.0 + dl * dl * 7.0), mix(0.05 * (1.0 - uQ.y), 0.34, rosa), uQ.x);';
const LLEGA = 'float d0 = uV * 1.18 - aS.z; k *= ss(-0.02, 0.14, d0) * (1.0 + 2.2 * exp(-pow((d0 - 0.06) * 11.0, 2.0)) * ss(1.0, 0.85, uV));';
export const CATEDRAL: Mundo = { hace: catedral, partes: {
  hebras: { tipo: 'hilos', mueve: `${LEJOS} ${LLEGA} k *= lj * (1.0 - ss(0.0, 0.62, uW * 1.25 - 0.25 * aS.y)) * (aS.w > 5.0 ? ss(0.40, 0.85, uV) : 1.0);` },
  granos: { tipo: 'granos', fina: true, mueve: `${LEJOS} ${LLEGA} float f = aS.y * 6.2832;
    if (abs(aS.w - 2.0) < 0.5) { k *= 0.85 + 0.35 * sin(uT * 0.7 + p.x * 23.0 + p.y * 17.0 + p.z * 9.0); float s = fract(aS.y * 57.31) * 0.42, t = ss(s, s + 0.58, uW); vec3 e = vec3(n3(p * 5.0 + f), n3(p * 5.0 + 31.0 + f), n3(p * 5.0 + 67.0 + f)) - 0.5; vec3 g2 = aP2; float ay = uQ.w, ax = uQ.z; g2 = vec3(cos(ay) * g2.x + sin(ay) * g2.z, g2.y, -sin(ay) * g2.x + cos(ay) * g2.z); g2 = vec3(g2.x, cos(ax) * g2.y - sin(ax) * g2.z, sin(ax) * g2.y + cos(ax) * g2.z); p = mix(p, g2 + 0.018 * vec3(sin(uT * 1.1 + f * 3.0), cos(uT * 0.9 + f * 5.0), sin(uT * 1.3 + f * 7.0)), t) + e * 0.55 * sin(PI * t); tam *= 1.0 + 1.0 * t; k *= mix(lj, 0.95, t * t) * (1.0 - ss(0.78, 1.0, uW)); }
    else { if (aS.w > 2.5) k *= ss(0.40, 0.85, uV); else if (aS.w > 0.5) p += 0.012 * vec3(sin(uT * 0.23 + f * 3.0), cos(uT * 0.19 + f * 5.0), sin(uT * 0.21 + f * 7.0)); k *= lj * (1.0 - ss(0.0, 0.62, uW * 1.25 - 0.25 * aS.y)); }` } } };
