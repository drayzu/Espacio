import { azar, AZUL, cresta, esf, fbm3, gau, Hebras, Lista, MARFIL, mix, ORO, ROJO, ROSA, rui, ss, tono, TUR, VER, VIOLETA, type C3, type Mundo, type P3 } from './lista';
import * as F from '../lib/figuras';

/** Beyond: what nobody has seen (drawn above all with threads), and the way back. */
const GLOBO: C3[] = [ORO, AZUL, VIOLETA, ROSA, TUR, [1, 0.6, 0.35], VER];
/** One whole universe, small: the web, and its first light round it. */
function globo() {
  const r = azar(80), L = new Lista(); for (let i = 0; i < 60000; i++) { const y = 1 - (2 * (i + 0.5)) / 60000, a = i * 2.399963, q = Math.sqrt(1 - y * y); L.add(q * Math.cos(a), y, q * Math.sin(a), tono([0.45, 0.66, 1], [1, 0.62, 0.42], ss(0.35, 0.65, fbm3(q * Math.cos(a) * 3 + 4, y * 3, q * Math.sin(a) * 3, 3))), 0.5, 0.012, r(), 0); }
  for (let i = 0; L.n < 130000 && i < 1e6; i++) { const d = esf(r), R = r() ** 0.4 * 0.97, x = d[0] * R, y = d[1] * R, z = d[2] * R, c = 1 - Math.abs(2 * fbm3(x * 5 + 2, y * 5, z * 5, 3) - 0.95) * 5; if (r() > c) continue; L.add(x, y, z, [1, 0.88, 0.66], 0.22 * c, 0.011, r(), 1); }
  return { granos: L.dar() };
}
/** If space does not end: the same, again and again (unit 10²⁷·⁵ m; ours is 0,138 wide each way). */
export const PASO = 0.62, COPIA: P3 = [2 * PASO, PASO, -5 * PASO];
function copias() {
  const r = azar(81), B = new Lista(), H = new Hebras(), T = new Lista(4), N = 9;
  for (let x = -N; x <= N; x++) for (let y = -N; y <= N; y++) for (let z = -N * 2; z <= N; z++) { const d = Math.hypot(x, y, z); if (d < 0.5) continue; const mia = x === 2 && y === 1 && z === -5, j = mia ? 0 : 0.92 * PASO, p: P3 = [x * PASO + (r() - 0.5) * j, y * PASO + (r() - 0.5) * j, z * PASO + (r() - 0.5) * j]; if (Math.hypot(...p) < 0.5 || (!mia && r() < 0.35)) continue; if (d < N + 6) B.add(p[0], p[1], p[2], tono(MARFIL, GLOBO[Math.floor(r() * 7)], 0.35), 0.8 * ss(13, 2, d) ** 1.5, mia ? 0.32 : 0.20 + 0.18 * r(), r(), d); }
  for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) { const d = Math.hypot(a, b), l = 0.15 * ss(10, 1, d), w = 0.0014 + 0.0004 * d; for (let c = -N; c < N; c++) { const u = c * PASO, v = (c + 1) * PASO, h = r(); H.add([u, a * PASO, b * PASO], [v, a * PASO, b * PASO], ORO, l, w, h, Math.hypot(c, a, b)); H.add([a * PASO, u, b * PASO], [a * PASO, v, b * PASO], ORO, l, w, h, Math.hypot(c, a, b)); H.add([a * PASO, b * PASO, u], [a * PASO, b * PASO, v], ORO, l, w, h, Math.hypot(c, a, b)); } }
  T.add(COPIA[0], COPIA[1], COPIA[2], [0.62, 1, 0.92], 3, 0.020, 0, 0, 0.6);
  return { globos: B.dar(), hebras: H.dar(), otra: T.dar() };
}

/** A bubble: its skin, shining at the edge; rings that go round it; and inside, its own universe. */
function burbuja(n: number) {
  const r = azar(82), L = new Lista(), H = new Hebras(), M = Math.round(150000 * n);
  for (let i = 0; i < M; i++) { const y = 1 - (2 * (i + 0.5)) / M, a = i * 2.399963, q = Math.sqrt(1 - y * y); L.add(q * Math.cos(a), y, q * Math.sin(a), [1, 1, 1], 0.55, 0.009, r(), 0); }
  for (let k = 0; k < 14; k++) { const X = esf(r), T = esf(r), p = X[0] * T[0] + X[1] * T[1] + X[2] * T[2], Y: P3 = [T[0] - p * X[0], T[1] - p * X[1], T[2] - p * X[2]], m = Math.hypot(...Y); H.curva((q) => { const a = q * 6.2832; return [0, 1, 2].map((j) => X[j] * Math.cos(a) + (Y[j] / m) * Math.sin(a)) as P3; }, 120, MARFIL, 0.16, 0.003, r(), k); }
  for (let i = 0; i < 40000 * n; i++) { const d = esf(r), R = 0.55 * r() ** 0.6; L.add(d[0] * R, d[1] * R, d[2] * R, [1, 0.9, 0.7], 0.10 * ss(0.35, 0.6, fbm3(d[0] * R * 7 + 3, d[1] * R * 7, d[2] * R * 7, 3)), 0.011, r(), 1); }
  return { granos: L.dar(), hebras: H.dar() };
}
/** Bubbles that are born and grow, none touching another; ours in the middle (radius 0,6). */
function espumaU() {
  const r = azar(83), P: [number, number, number, number][] = [[0, 0, 0, 0.62]], B = new Lista(), N = new Lista();
  for (let i = 0; i < 60000 && P.length < 1500; i++) { const d = esf(r), R = 0.9 + 15 * r() ** 0.8, x = d[0] * R, y = d[1] * R * 0.8, z = d[2] * R, s = Math.min(1.5, (0.10 + 0.95 * r() ** 2.4) * (0.7 + 0.10 * R)); if (P.some((p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < (p[3] + s) * 1.03)) continue; P.push([x, y, z, s]); B.add(x, y, z, GLOBO[Math.floor(r() * 7)], 0.9 * ss(17, 5, R), s * 2.06, r(), R); }
  for (let i = 0; i < 120000; i++) { const d = esf(r), R = 0.7 + 14 * r() ** 0.7; N.add(d[0] * R, d[1] * R * 0.8, d[2] * R, tono(VIOLETA, ORO, r()), 0.10 + 0.6 * r() ** 9, 0.010, r(), R); }
  return { burbujas: B.dar(), granos: N.dar() };
}

/** The landscape: every valley, other laws. Ours is at the middle. */
export const ALTO = (x: number, z: number) => { const d = Math.hypot(x, z), h = 1.9 * cresta(x * 0.34 + 11.3, z * 0.34 + 4.1) + 0.5 * rui(x * 0.8 + 3, z * 0.8) - 0.95, pozo = 1 - ss(0.0, 1.5, d); return mix(h, -0.95 + 0.30 * d * d, pozo); };
function paisaje(n: number) {
  const r = azar(84), L = new Lista(), B = new Lista(), M = Math.round(560000 * n);
  for (let i = 0; i < M; i++) { const R = 11 * r() ** 0.62, a = r() * 6.2832, x = Math.cos(a) * R, z = Math.sin(a) * R, y = ALTO(x, z), e = 0.02, p = Math.hypot(ALTO(x + e, z) - y, ALTO(x, z + e) - y) / e; L.add(x, y, z, tono(tono([0.34, 0.42, 1], [0.98, 0.45, 0.80], ss(-0.6, 0.35, y)), [1, 0.88, 0.62], ss(0.25, 1.1, y)), 0.52 * (1 + 0.7 * ss(-0.5, -0.95, y)), 0.007 + 0.0010 * R, r(), R, p); }
  // the levels, as threads
  const H = new Hebras(); for (let k = 0; k < 24; k++) { const y = -0.93 + k * 0.10, s = F.contours(ALTO, -10, 10, -10, 10, 250, [y]), c = tono(tono([0.36, 0.36, 1], [1, 0.48, 0.80], ss(-0.6, 0.35, y)), [1, 0.88, 0.62], ss(0.25, 1.1, y)); for (let i = 0; i < s.length; i += 6) { const R = Math.hypot(s[i], s[i + 2]); if (R < 10.5) H.add([s[i], y, s[i + 2]], [s[i + 3], y, s[i + 5]], c, 0.62, 0.0022 + 0.0004 * R, k / 24, R); } }
  // at the bottom of each hollow, a light: a world with its own laws
  const V: P3[] = []; for (let i = 0; i < 9000 && V.length < 260; i++) { let x = (r() * 2 - 1) * 9, z = (r() * 2 - 1) * 9; for (let k = 0; k < 40; k++) { const h = ALTO(x, z), e = 0.05, gx = (ALTO(x + e, z) - h) / e, gz = (ALTO(x, z + e) - h) / e, m = Math.hypot(gx, gz) + 1e-6, s = Math.min(0.09, m * 0.09); x -= (gx / m) * s; z -= (gz / m) * s; } if (Math.hypot(x, z) < 0.7 || V.some((v) => Math.hypot(v[0] - x, v[2] - z) < 0.5)) continue; V.push([x, ALTO(x, z) + 0.05, z]); }
  for (const v of V) B.add(v[0], v[1], v[2], GLOBO[Math.floor(r() * 7)], 0.75, 0.026, r(), Math.hypot(v[0], v[2]), 0.3);
  return { granos: L.dar(), niveles: H.dar(), valles: B.dar() };
}

/** The plate without end: every figure that can be described. Ours, one more (0, 0). */
export const CELDA = 1.3; const COL = 17, FIL = 13;
function lamina() {
  const r = azar(85), H = new Hebras(), I: C3 = [1, 0.93, 0.80], R = new Hebras(), rnd = azar(9);
  const uno = F.contours((x, z) => ALTO(x * 5, z * 5), -0.5, 0.5, -0.5, 0.5, 54, [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1]);
  const T = [F.torus(), F.mobius(), F.mandelbrot(), F.sierpinski(), F.koch(), F.hypercube(), F.fibonacci(), F.hexagons(), F.graph(rnd), F.dragon(), F.icosphere(), F.hilbert(), F.rose(), F.apollonius(), F.rule30(), F.lorenz()];
  for (let f = 0; f < FIL; f++) for (let c = 0; c < COL; c++) {
    const x = c - (COL - 1) / 2, y = f - (FIL - 1) / 2, yo = !x && !y, s = yo ? uno : T[(c * 5 + f * 7 + Math.floor(r() * 2)) % T.length], h = r(), d = Math.hypot(x, y), paso = Math.max(1, Math.ceil(s.length / 6 / (d < 2.5 ? 2600 : 900))), col = yo ? TUR : tono(I, GLOBO[(c * 3 + f) % 7], 0.45);
    if (paso > 2 && d >= 2.5 && s.length / 6 / paso < 200) continue;
    const plana = !s.some((_, i) => i % 3 === 1 && Math.abs(s[i]) > 1e-4);
    for (let i = 0; i < s.length / 6; i++) { if (paso > 1 && i % paso) continue; const j = i * 6, P = (o: number): P3 => { const a = s[j + o], b = s[j + o + 1], e = s[j + o + 2]; return plana ? [a * 0.86, -e * 0.86, 0] : [a * 0.86, b * 0.86, e * 0.86]; }; H.add(P(0), P(3), col, yo ? 0.40 : 0.34, yo ? 0.0014 : 0.0036, h, f * COL + c, plana ? 0 : 1); }
  }
  // the plate's own rules
  for (let c = 0; c <= COL; c++) R.add([(c - COL / 2) * CELDA, (-FIL / 2) * CELDA, 0], [(c - COL / 2) * CELDA, (FIL / 2) * CELDA, 0], ORO, 0.12, 0.003, 0, 0); for (let f = 0; f <= FIL; f++) R.add([(-COL / 2) * CELDA, (f - FIL / 2) * CELDA, 0], [(COL / 2) * CELDA, (f - FIL / 2) * CELDA, 0], ORO, 0.12, 0.003, 0, 0);
  return { hebras: H.dar(), reglas: R.dar() };
}

/** Everything seen on the way, falling back to where it all fitted. orden: when it starts; the greatest first. */
const VUELVEN = ['fGlobo', 'fGalA', 'fGalB', 'fSaturno', 'fTierra', 'fArbol', 'fHoja', 'fCelula', 'fCarrete', 'fAtomo'], CUANTOS = [10, 26, 22, 9, 9, 15, 13, 15, 16, 20], TALLA = [1.5, 1.1, 1.0, 1.0, 0.8, 1.2, 0.8, 0.8, 0.6, 0.7];
function vueltos(n: number) {
  const r = azar(86), out: Record<string, ReturnType<Lista['dar']>> = {}, L = new Lista();
  VUELVEN.forEach((m, k) => { const B = new Lista(64); for (let i = 0; i < CUANTOS[k]; i++) { const a = r() * 6.2832, z = -6 + 8.5 * r(), R = (1.0 + 2.6 * Math.sqrt(r())) * (1 + 0.16 * Math.max(0, -z)); B.add(Math.cos(a) * R * 1.5, Math.sin(a) * R * 0.95, z, [1, 1, 1], 0.9, TALLA[k] * (0.6 + 0.6 * r()), r(), k / 10 + 0.08 * r()); } out[m] = B.dar(); });
  for (let i = 0; i < 260000 * n; i++) { const d = esf(r), R = 0.5 + 7 * r() ** 0.6; L.add(d[0] * R * 1.3, d[1] * R, d[2] * R, GLOBO[Math.floor(r() * 7)], 0.22 + 0.9 * r() ** 8, 0.010, r(), r()); }
  out.granos = L.dar(); return out;
}
const CAE = 'float f = ss(aS.z * 0.62, aS.z * 0.62 + 0.38, uV); f = f * f; float q = 1.0 - f; float gi = f * 1.4 + uT * 0.01; p.xy = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p.xy; p *= q; tam *= mix(0.05, 1.0, pow(q, 0.8)); k *= (1.0 + 1.6 * f) * ss(0.0, 0.015, q);';
export const MASALLA: Record<string, Mundo> = {
  globo: { hace: globo, partes: { granos: { tipo: 'granos', mueve: 'if (aS.z < 0.5) { vec3 nv = normalize(mat3(modelViewMatrix) * p); k *= pow(1.0 - abs(nv.z), 2.0); }' } } },
  copias: { hace: copias, partes: { globos: { tipo: 'arboles', mapa: 'fGlobo', lejos: [1, 0.86, 0.72], mueve: 'float s = ss(aS.z * 0.055, aS.z * 0.055 + 0.16, uV); tam *= s; k *= s;' }, hebras: { tipo: 'hilos', mueve: 'float s = ss(aS.z * 0.055, aS.z * 0.055 + 0.16, uV); k *= s * (0.5 + 0.9 * pow(0.5 + 0.5 * sin(aS.z * 1.3 - uT * 0.8), 4.0)) * (1.0 + 4.0 * s * (1.0 - s));' }, otra: { tipo: 'lumbres', mueve: 'k *= uW * (0.75 + 0.25 * sin(uT * 1.4));' } } },
  burbuja: { hace: burbuja, partes: { granos: { tipo: 'granos', mueve: 'if (aS.z < 0.5) { vec3 n = normalize(p), nv = normalize(mat3(modelViewMatrix) * n), v = normalize((modelViewMatrix * vec4(p, 1.0)).xyz); float c = 1.0 - abs(dot(nv, v)); k *= 0.02 + 1.2 * pow(c, 3.0) * (0.6 + 0.8 * n3(n * 3.0 + uT * 0.08)); col = 0.55 + 0.45 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 0.8 * c + n3(n * 1.6 + uT * 0.04))); }' }, hebras: { tipo: 'hilos', mueve: 'k *= 0.6 + 0.8 * pow(0.5 + 0.5 * sin(aS.w * 3.0 - uT * 0.7 + aS.y * 40.0), 4.0);' } } },
  burbujas: { hace: espumaU, partes: { burbujas: { tipo: 'arboles', mapa: 'fBurbuja', mueve: 'float o = aS.z * 0.040 + 0.30 * aS.y, s = ss(o, o + 0.22, uV); tam *= s * (1.0 + 0.03 * sin(uT * 0.6 + aS.y * 40.0)); k *= s + 2.2 * s * (1.0 - s);' }, granos: { tipo: 'granos', mueve: 'k *= uV;' } } },
  paisaje: { hace: paisaje, partes: { granos: { tipo: 'granos', fina: true, mueve: 'k *= (0.55 + 0.5 * n3(p * 1.3)) * ss(uV * 12.5, uV * 12.5 - 2.5, aS.z) * ss(11.0, 7.0, aS.z) * (1.0 + 2.5 * exp(-pow((aS.z - uV * 12.0) / 0.5, 2.0)));' }, niveles: { tipo: 'hilos', mueve: 'k *= ss(0.45, 1.1, length((modelViewMatrix * vec4(p, 1.0)).xyz) / uD); k *= ss(uV * 12.5, uV * 12.5 - 2.5, aS.z) * ss(10.5, 6.5, aS.z) * (0.6 + 0.6 * sin(uT * 0.5 - p.y * 6.0)) * (1.0 + 2.5 * exp(-pow((aS.z - uV * 12.0) / 0.5, 2.0)));' }, valles: { tipo: 'lumbres', lejana: true, mueve: 'k *= ss(uV * 12.0, uV * 12.0 - 1.5, aS.z) * (0.6 + 0.4 * sin(uT * (0.6 + aS.y) + aS.y * 50.0));' } } },
  lamina: { hace: lamina, partes: { hebras: { tipo: 'hilos', mueve: `float c = mod(aS.z, ${COL}.0) - ${(COL - 1) / 2}.0, f = floor(aS.z / ${COL}.0) - ${(FIL - 1) / 2}.0, a = uT * (0.16 + 0.12 * aS.y) + aS.y * 6.0, dc = length(vec2(c, f)); if (dc < 0.5) k *= 1.0 + 0.8 * uW; k *= ss(uV * 9.5, uV * 9.5 - 1.2, dc) * ss(9.0, 5.0, dc); p += vec3(c, f, 0.0) * ${CELDA.toFixed(1)};`, antes: '' }, reglas: { tipo: 'hilos', mueve: 'k *= uV * ss(11.0, 5.0, length(p));' } } },
  vueltos: { hace: vueltos, partes: { ...Object.fromEntries(VUELVEN.map((m) => [m, { tipo: 'arboles', mapa: m, lejos: [1, 0.9, 0.75], mueve: CAE }])) as Mundo['partes'], granos: { tipo: 'granos', mueve: CAE } } },
};
void ROJO; void gau;
