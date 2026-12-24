import { azar, bolaNegra, esf, fbm3, gau, Hebras, Lista, MARFIL, mix, ORO, rui, ss, tono, TUR, VIOLETA, type C3, type Mundo, type P3 } from './lista';

/** Our address: the Earth, those who go round the Sun with it, the Sun, and what we have sent away. */

/** Where our valley is on the Earth, in its own axes (north up): 39° S, 71.5° W. */
const punto = (la: number, lo: number): P3 => { const a = (la * Math.PI) / 180, o = (lo * Math.PI) / 180; return [Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o)]; };
export const AQUI_T = punto(-39, -71.5);
const esfera = (n: number, tam: number, s = 1): ReturnType<Lista['dar']> => { const r = azar(20 + s), L = new Lista(n); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.399963 + r() * 0.9, q = Math.sqrt(Math.max(0, 1 - y * y)); L.add(q * Math.cos(a), y + gau(r) * 0.0012, q * Math.sin(a), [1, 1, 1], 0.5, tam * (0.8 + 0.5 * r()), r()); } return L.dar(); };
/** Points gathered round a place c of a ball: as many near it at every distance. */
const cerca = (c: P3, n: number, d0: number, d1: number, s: number, alto: (a: number, b: number, d: number) => number = () => 0, k = 0.006, ang: [number, number] = [0, 6.2832]) => {
  const r = azar(s), L = new Lista(n), u: P3 = Math.abs(c[1]) < 0.9 ? [c[2], 0, -c[0]] : [1, 0, 0], m = Math.hypot(...u); u[0] /= m; u[2] /= m; const v: P3 = [c[1] * u[2] - c[2] * u[1], c[2] * u[0] - c[0] * u[2], c[0] * u[1] - c[1] * u[0]];
  for (let i = 0; i < n; i++) { const d = d0 * (d1 / d0) ** r(), a = ang[1] > 6 || r() < 0.38 ? r() * 6.2832 : (ang[0] + ang[1]) / 2 + (ang[1] - ang[0]) * 0.42 * Math.max(-2.5, Math.min(2.5, Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()))), x = Math.cos(a) * d, y = Math.sin(a) * d, q = Math.cos(d), z = Math.sin(d) / d, h = 1 + alto(x, y, d); L.add((c[0] * q + (u[0] * x + v[0] * y) * z) * h, (c[1] * q + (u[1] * x + v[1] * y) * z) * h, (c[2] * q + (u[2] * x + v[2] * y) * z) * h, [1, 1, 1], 0.5, d * k * (0.7 + 0.6 * r()), r(), x, y); }
  return L;
};
// ---- light on a ball: uQ.xyz: where the Sun is (its own axes)
const LUZ = 'vec3 n = normalize(position); float sol = dot(n, uQ.xyz), dia = ss(-0.10, 0.30, sol);';
const VISTA = 'vec3 nv = normalize(mat3(modelViewMatrix) * n), ver = normalize(-(modelViewMatrix * vec4(p, 1.0)).xyz); float canto = 1.0 - abs(dot(nv, ver));';
const TIERRA = `${LUZ} vec3 c = deMapa(n).rgb; float mar = ss(0.02, 0.12, c.b - c.r); vec3 seco = pow(c, vec3(1.25)) * vec3(1.15, 1.20, 0.80) + vec3(0.02, 0.05, 0.0); col = mix(seco * 1.5, vec3(0.012, 0.055, 0.16) + 0.4 * c * c, mar); float bajo = ss(-0.2, 0.05, sol) * ss(0.35, 0.05, sol); col += vec3(0.28, 0.10, 0.02) * bajo * (0.4 + c.r); k *= 0.035 + 1.5 * dia; k *= mix(1.0, 0.75, mar); { ${VISTA} col += mar * vec3(0.10, 0.28, 0.55) * pow(canto, 3.0); }`;
const NUBES = `${LUZ} float c = deMapa(n).r; k *= ss(0.22, 0.85, c) * (0.03 + 1.25 * dia); col = mix(vec3(1.0, 0.62, 0.40), vec3(0.86, 0.93, 1.0), ss(0.0, 0.35, sol)); tam *= 1.2;`;
const CIUDAD = `${LUZ} float c = deMapa(n).r; k *= ss(0.12, 0.7, c) * ss(0.06, -0.12, sol) * 5.0; col = mix(vec3(1.0, 0.55, 0.20), vec3(1.0, 0.86, 0.62), c);`;
const AIRE = `${LUZ} ${VISTA} k *= pow(canto, 3.0) * (0.03 + 1.1 * ss(-0.30, 0.35, sol)); col = mix(vec3(1.0, 0.42, 0.18), vec3(0.22, 0.52, 1.0), ss(-0.12, 0.22, sol));`;
const planeta = (n: number, mapa: string, tinte: string, amb = 0.03): Mundo => ({ hace: (q) => ({ tapa: bolaNegra(0.992), granos: esfera(Math.round(n * q), 0.0058) }), partes: { tapa: { tipo: 'negro' }, granos: { tipo: 'granos', tapado: true, mapa, mueve: `float gi = uV; p.xz = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p.xz; vec3 n = p; float sol = dot(n, uQ.xyz), dia = ss(-0.08, 0.45, sol); vec3 c = deMapa(normalize(position)).rgb; col = pow(c, vec3(2.3)) * vec3(${tinte}) * 1.75; { ${VISTA} col += vec3(${tinte}) * 0.22 * pow(canto, 3.0) + uQ.w * vec3(1.0, 0.80, 0.50) * pow(canto, 7.0) * 3.0; k *= step(0.0, dot(nv, ver)); } k *= ${amb.toFixed(3)} + 1.35 * dia;` } } });

/** The Station: struts, wings, rooms. Unit 50 m. */
function estacion() {
  const r = azar(31), H = new Hebras(), L = new Lista(), W: C3 = [0.90, 0.95, 1], Z: P3 = [0, 0, 0]; void Z;
  // the long beam: a lattice
  const n = 44, a = 0.028; for (let i = 0; i < n; i++) { const x0 = -1 + (2 * i) / n, x1 = -1 + (2 * (i + 1)) / n; for (const [y, z] of [[-a, -a], [a, -a], [a, a], [-a, a]] as const) { H.add([x0, y, z], [x1, y, z], W, 0.55, 0.004); } const s = i % 2 ? 1 : -1; H.add([x0, -a * s, a], [x1, a * s, a], W, 0.3, 0.003); H.add([x0, a, -a * s], [x1, a, a * s], W, 0.3, 0.003); H.add([x0, -a, -a], [x0, a, -a], W, 0.3, 0.003); H.add([x0, a, a], [x0, -a, a], W, 0.3, 0.003); }
  // eight wings
  for (const x of [-0.94, -0.66, 0.66, 0.94]) for (const s of [-1, 1]) for (const w of [-1, 1]) { const c: P3 = [x + w * 0.062, 0.02 * s, s * 0.43], hx = 0.050, hz = 0.33; for (let i = 0; i <= 5; i++) H.add([c[0] - hx + (2 * hx * i) / 5, c[1], c[2] - hz], [c[0] - hx + (2 * hx * i) / 5, c[1], c[2] + hz], ORO, i === 0 || i === 5 ? 0.6 : 0.22, 0.003, 0, 1); for (let i = 0; i <= 30; i++) H.add([c[0] - hx, c[1], c[2] - hz + (2 * hz * i) / 30], [c[0] + hx, c[1], c[2] - hz + (2 * hz * i) / 30], ORO, 0.26, 0.003, 0, 1); H.add([x, 0, s * 0.03], [x, 0.02 * s, s * 0.76], W, 0.5, 0.005); for (let i = 0; i < 1500; i++) L.add(c[0] + (r() * 2 - 1) * hx, c[1], c[2] + (r() * 2 - 1) * hz, tono([1, 0.62, 0.25], [0.35, 0.5, 1], r()), 0.26, 0.0045, r(), 1); }
  // what cools it, and the rooms where they live
  for (const x of [-0.30, 0.30]) for (let q = 0; q < 3; q++) { const z0 = -0.10, z1 = -0.52, x0 = x - 0.09 + q * 0.06; for (let i = 0; i <= 8; i++) { const z = z0 + ((z1 - z0) * i) / 8; H.add([x0, 0, z], [x0 + 0.05, 0, z], W, 0.3, 0.003); } H.add([x0, 0, z0], [x0, 0, z1], W, 0.4, 0.003); H.add([x0 + 0.05, 0, z0], [x0 + 0.05, 0, z1], W, 0.4, 0.003); }
  const cuarto = (p: P3, eje: 0 | 1 | 2, l: number, R: number) => { const f = (eje + 1) % 3, g = (eje + 2) % 3, P = (t: number, u: number): P3 => { const q: P3 = [...p]; q[eje] += t * l; q[f] += Math.cos(u) * R; q[g] += Math.sin(u) * R; return q; }; for (const t of [-0.5, -0.46, 0.46, 0.5]) H.curva((u) => P(t, u * 6.2832), 28, W, 0.42, 0.003); for (let i = 0; i < 14; i++) H.add(P(-0.5, (i / 14) * 6.2832), P(0.5, (i / 14) * 6.2832), W, 0.24, 0.003); for (let i = 0; i < 2600 * l; i++) { const q = P(r() - 0.5, r() * 6.2832); L.add(q[0], q[1], q[2], MARFIL, 0.24, 0.004, r(), 0); } for (let i = 0; i < 3; i++) { const q = P(r() * 0.7 - 0.35, 4.2 + r()); L.add(q[0], q[1], q[2], [1, 0.80, 0.45], 3, 0.014, r(), 2); } };
  cuarto([0, -0.07, 0.10], 2, 0.24, 0.042); cuarto([0, -0.07, 0.36], 2, 0.24, 0.042); cuarto([0, -0.07, -0.16], 2, 0.22, 0.040); cuarto([-0.13, -0.07, 0.40], 0, 0.17, 0.042); cuarto([0.15, -0.07, 0.40], 0, 0.22, 0.044); cuarto([0, -0.07, -0.42], 2, 0.24, 0.036); cuarto([0, -0.16, 0.22], 1, 0.10, 0.040);
  return { hebras: H.dar(), granos: L.dar() };
}
/** In front of the Station as it goes, on the Earth's own axes (worked out in src/actos/direccion.ts). */
export const FRENTE: P3 = [0.7544, -0.5013, 0.4238];
/** Curtains of light round the south pole of the magnet. Radius of the Earth: 1. */
function aurora() {
  const r = azar(32), H = new Hebras(), polo = FRENTE, u: P3 = [polo[2], 0, -polo[0]], m = Math.hypot(...u); u[0] /= m; u[2] /= m; const v: P3 = [polo[1] * u[2] - polo[2] * u[1], polo[2] * u[0] - polo[0] * u[2], polo[0] * u[1] - polo[1] * u[0]];
  for (let q = 0; q < 5; q++) for (let i = 0; i < 3400; i++) { const a = (i / 3400) * 6.2832, an = 0.30 + q * 0.026 + 0.05 * (rui(Math.cos(a) * 4 + 9 + q, Math.sin(a) * 4 + 9) - 0.5) + 0.018 * Math.sin(a * 23 + q * 2), c = Math.cos(an), s = Math.sin(an), d: P3 = [0, 1, 2].map((k) => polo[k] * c + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * s) as P3, h0 = 1.015, h1 = h0 + 0.018 + 0.040 * r() ** 2, hm = h0 + (h1 - h0) * 0.4, l = 0.30 + 0.5 * r() ** 3, e = r(); const P = (h: number): P3 => [d[0] * h, d[1] * h, d[2] * h]; H.add(P(h0), P(hm), [0.25, 1, 0.55], l, 0.0035, e, a, q); H.add(P(hm), P(h1), tono([0.55, 0.45, 1], [1, 0.35, 0.6], r()), l * 0.55, 0.0035, e, a, q); }
  return { hebras: H.dar() };
}

// ---- the Moon's ground near the one who looks
const crateres = (() => { const r = azar(33); return Array.from({ length: 900 }, () => { const d = 0.004 * (0.6 / 0.004) ** r(), a = r() * 6.2832; return [Math.cos(a) * d, Math.sin(a) * d, d * (0.05 + 0.30 * r() ** 2.2)] as const; }); })();
export const EN_LUNA: P3 = (() => { const v: P3 = [0.1183, 0, 1], m = Math.hypot(...v); return [v[0] / m, 0, v[2] / m]; })();
/** Which ones reach each piece of ground (rings and wedges), so as not to ask all of them each time. */
const CAJA = 28, casilla = (x: number, y: number) => { const d = Math.max(0.002, Math.hypot(x, y)); return [Math.min(CAJA - 1, Math.max(0, Math.floor((Math.log(d / 0.002) / Math.log(600)) * CAJA))), Math.min(CAJA - 1, Math.floor(((Math.atan2(y, x) + Math.PI) / 6.28319) * CAJA))] as const; };
let cajas: (readonly [number, number, number])[][] | null = null;
const enCaja = (x: number, y: number) => { cajas ??= Array.from({ length: CAJA * CAJA }, (_, k) => { const i = Math.floor(k / CAJA), a = ((k % CAJA) + 0.5) / CAJA * 6.28319 - Math.PI, d = 0.002 * 600 ** ((i + 0.5) / CAJA), X = Math.cos(a) * d, Y = Math.sin(a) * d, q = d * 0.24 + (i === 0 ? 0.003 : 0); return crateres.filter(([u, v, R]) => Math.hypot(u - X, v - Y) < R * 1.6 + q); }); const [i, j] = casilla(x, y); return cajas[i * CAJA + j]; };
const relieve = (x: number, y: number) => { let h = 0; for (const [a, b, R] of enCaja(x, y)) { const dx = x - a, dy = y - b; if (Math.abs(dx) > R * 1.6 || Math.abs(dy) > R * 1.6) continue; const q = Math.hypot(dx, dy) / R; if (q < 1.6) h += R * 0.16 * (q < 1 ? q * q * 1.35 - 1 : 0.35 * Math.exp(-(q - 1) * 5)); } return h + 0.004 * (rui(x * 40 + 5, y * 40) - 0.5) + 0.0012 * (rui(x * 160, y * 160 + 3) - 0.5); };
/** The same ground in black, a little lower: hills hide what is behind them. */
function suelo() {
  const A = 170, B = 300, [cx, cy, cz] = EN_LUNA, u: P3 = [cz, 0, -cx], v: P3 = [cy * u[2] - cz * u[1], cz * u[0] - cx * u[2], cx * u[1] - cy * u[0]], P: P3[] = [], bola = bolaNegra(0.985, 64), bp = bola.p as Float32Array, bi = bola.i as Uint32Array, n0 = bp.length / 3, t: number[] = [];
  for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const d = 0.0012 * (0.36 / 0.0012) ** (i / A), a = (6.28319 * j) / B, x = Math.cos(a) * d, y = Math.sin(a) * d, q = Math.cos(d), z = Math.sin(d) / d, h = 1 + relieve(x, y) - 0.00012 - 0.004 * d; P.push([(cx * q + (u[0] * x + v[0] * y) * z) * h, (cy * q + (u[1] * x + v[1] * y) * z) * h, (cz * q + (u[2] * x + v[2] * y) * z) * h]); }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const k = i * (B + 1) + j; for (const e of [k, k + 1, k + B + 1, k + 1, k + B + 2, k + B + 1]) t.push(n0 + e); }
  const s = new Float32Array(bp.length + P.length * 3), q = new Uint32Array(bi.length + t.length); s.set(bp); s.set(P.flat(), bp.length); q.set(bi); q.set(t, bi.length); return { p: s, i: q };
}
function lunaCerca(n: number) {
  const L = cerca(EN_LUNA, Math.round(680000 * n), 0.0012, 0.36, 34, (x, y) => relieve(x, y), 0.0024, [2.5, 3.783]), e = 0.0008;
  for (let i = 0; i < L.n; i++) { const x = L.s[i * 4 + 2], y = L.s[i * 4 + 3], h = relieve(x, y); L.s[i * 4 + 2] = (relieve(x + e, y) - h) / e; L.s[i * 4 + 3] = (relieve(x, y + e) - h) / e; const v = 0.75 + 0.5 * rui(x * 14 + 3, y * 14); L.c[i * 4] = 225 * Math.min(1, v); L.c[i * 4 + 1] = 222 * Math.min(1, v); L.c[i * 4 + 2] = 228 * Math.min(1, v); }
  return { tapa: suelo(), granos: L.dar() };
}

/** The Sun: grains that boil, arches, and the wind that leaves it. */
function sol(n: number) {
  const r = azar(35), H = new Hebras(), R = new Hebras();
  for (let k = 0; k < 90; k++) { const c = esf(r); c[1] *= 0.55; const m = Math.hypot(...c), d: P3 = [c[0] / m, c[1] / m, c[2] / m], t = esf(r), p = d[0] * t[0] + d[1] * t[1] + d[2] * t[2], u: P3 = [t[0] - p * d[0], t[1] - p * d[1], t[2] - p * d[2]], mu = Math.hypot(...u); if (mu < 0.1) continue; const w = 0.05 + 0.15 * r() ** 2, al = w * (0.8 + 1.1 * r()), h = r(); for (let s = 0; s < 16; s++) { const f = 0.75 + 0.5 * r(), g = gau(r) * 0.012; const lado: P3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; H.curva((q) => { const a = q * Math.PI, x = -Math.cos(a) * w * f, y = 0.99 + Math.sin(a) * al * f; return [d[0] * y + (u[0] * x) / mu + lado[0] * g, d[1] * y + (u[1] * x) / mu + lado[1] * g, d[2] * y + (u[2] * x) / mu + lado[2] * g]; }, 22, tono([1, 0.45, 0.16], ORO, r()), 0.16, 0.0035, h, (q) => q); } }
  for (let i = 0; i < 5200; i++) { const d = esf(r), q = fbm3(d[0] * 2.4 + 3, d[1] * 2.4, d[2] * 2.4, 3), a = 1.0 + 0.02 * r(), l = 0.12 + 1.5 * r() ** 3 * ss(0.35, 0.65, q); R.add([d[0] * a, d[1] * a, d[2] * a], [d[0] * (a + l), d[1] * (a + l), d[2] * (a + l)], tono([1, 0.62, 0.30], MARFIL, r()), 0.17 * ss(0.3, 0.6, q), 0.005, r(), q); }
  return { tapa: bolaNegra(0.985), granos: esfera(Math.round(430000 * n), 0.0062, 5), arcos: H.dar(), viento: R.dar() };
}

/** The planets' ways (unit: 1,5 · 10¹² m, ten times the Earth's). a, size, colour, where. */
export const PLANETAS: [string, number, number, C3, number][] = [['mercurio', 0.0387, 0.5, [0.85, 0.78, 0.70], 2.2], ['venus', 0.0723, 0.8, [1, 0.90, 0.66], 4.0], ['tierra', 0.1, 0.85, [0.45, 0.75, 1], 0], ['marte', 0.1524, 0.65, [1, 0.50, 0.32], 1.2], ['jupiter', 0.5203, 1.8, [1, 0.80, 0.60], 5.3], ['saturno', 0.9537, 1.6, [1, 0.87, 0.60], 5.573], ['urano', 1.919, 1.2, [0.60, 0.95, 1], 3.7], ['neptuno', 3.007, 1.2, [0.42, 0.58, 1], 1.9]];
function sistema(n: number) {
  const r = azar(36), H = new Hebras(), L = new Lista(), B = new Lista(16);
  for (const [, a, t, c, f] of PLANETAS) { H.curva((q) => { const g = f + q * 6.2832; return [Math.cos(g) * a, Math.sin(g * 1 + a * 40) * a * 0.010, -Math.sin(g) * a]; }, 260, tono(c, MARFIL, 0.2), (q) => 0.28 + 0.9 * q ** 5, 0.0010 + a * 0.0010, 0, a); B.add(Math.cos(f) * a, Math.sin(f + a * 40) * a * 0.010, -Math.sin(f) * a, c, 0.9, 0.0055 * t * (0.6 + a * 0.75), r(), a, 0.6); }
  for (let i = 0; i < 90000 * n; i++) { const g = r() * 6.2832, a = 0.21 + 0.12 * Math.sqrt(r()); L.add(Math.cos(g) * a, gau(r) * a * 0.045, -Math.sin(g) * a, tono([0.9, 0.72, 0.52], MARFIL, r()), 0.20 + 0.8 * r() ** 10, 0.0008, r(), a, 0); }
  for (let i = 0; i < 90000 * n; i++) { const g = r() * 6.2832, a = 3.1 + 1.7 * r() ** 1.4; L.add(Math.cos(g) * a, gau(r) * a * 0.07, -Math.sin(g) * a, tono([0.55, 0.72, 1], MARFIL, r()), 0.10 + 0.8 * r() ** 10, 0.0040, r(), a, 0); }
  for (let i = 0; i < 26000 * n; i++) { const d = esf(r); L.add(d[0], d[1], d[2], tono(ORO, [1, 1, 1], r()), 0.22, 0.0030, r(), 0, 1); }
  return { hebras: H.dar(), granos: L.dar(), planetas: B.dar() };
}

/** Inside the rings: rocks of ice, drifting (metres × 20). */
function hielo(n: number) {
  const r = azar(37), H = new Hebras(), L = new Lista(), f = 1.618, V: P3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  for (let k = 0; k < 1250; k++) {
    const R0 = 0.03 + 0.42 * r() ** 5, x = gau(r) * 7, y = gau(r) * 0.55, z = 6 - 34 * r(), h = r(), c = tono([0.62, 0.82, 1], MARFIL, r()), lej = Math.hypot(x, z); if (lej < 1.2 && R0 > 0.1) continue; const e = V.map((v) => { const q = (0.65 + 0.7 * r()) * R0 * 0.55; return [v[0] * q * 1.25, v[1] * q * 0.85, v[2] * q] as P3; });
    V.forEach((a, i) => V.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.1) H.add([x + e[i][0], y + e[i][1], z + e[i][2]], [x + e[j][0], y + e[j][1], z + e[j][2]], c, 0.75, 0.004 + R0 * 0.012, h, 0); }));
    const m = Math.round((40 + 2600 * R0 * R0 * 6) * n); for (let i = 0; i < Math.min(m, 3600); i++) { const a = Math.floor(r() * 12), b = Math.floor(r() * 12), q = Math.floor(r() * 12); let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } if (Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1], V[a][2] - V[b][2]) > 2.1 || Math.hypot(V[a][0] - V[q][0], V[a][1] - V[q][1], V[a][2] - V[q][2]) > 2.1) continue; const s = 1 - u - v; L.add(x + e[a][0] * s + e[b][0] * u + e[q][0] * v, y + e[a][1] * s + e[b][1] * u + e[q][1] * v, z + e[a][2] * s + e[b][2] * u + e[q][2] * v, c, 0.2 + 0.9 * r() ** 7, 0.006 + R0 * 0.012, h, 0, 1); }
  }
  for (let i = 0; i < 160000 * n; i++) { const d = 1.2 * (900 / 1.2) ** r(), a = r() * 6.2832; L.add(Math.cos(a) * d, gau(r) * (0.5 + 0.0006 * d), Math.sin(a) * d, tono([0.72, 0.86, 1], ORO, 0.5 * r()), (0.24 + 0.9 * r() ** 8) * Math.min(1, 9 / d), 0.004 + 0.0022 * d, r(), 0, 0); }
  return { hebras: H.dar(), granos: L.dar() };
}
/** How much ice there is at each distance (radii of Saturn): C, B, the gap, A, its fine gap, F. */
const anillo = (x: number) => { const b = (a: number, c: number, e = 0.006) => ss(a - e, a + e, x) * ss(c + e, c - e, x); return 0.16 * b(1.24, 1.52) + b(1.525, 1.95) * (0.75 + 0.25 * Math.sin(x * 160)) + 0.05 * b(1.95, 2.025) + 0.62 * b(2.025, 2.269) * (1 - b(2.212, 2.217, 0.001)) + 0.5 * b(2.325, 2.331, 0.002); };
function anillos(n: number) {
  const r = azar(38), L = new Lista(600000);
  for (let i = 0; L.n < 560000 * n && i < 4e6; i++) { const x = Math.sqrt(1.5 + 4.0 * r()), d = anillo(x) * (0.55 + 0.75 * rui(x * 70, 2) * rui(x * 260, 7) * 1.8); if (r() > d) continue; const a = r() * 6.2832; L.add(Math.cos(a) * x, gau(r) * 0.0006, Math.sin(a) * x, tono(tono(ORO, MARFIL, 0.5), x < 1.53 ? [0.7, 0.62, 0.55] : [0.86, 0.90, 1], ss(1.9, 2.1, x)), 0.30 + 0.9 * r() ** 12, 0.0046, r(), x); }
  return { granos: L.dar() };
}

/** Voyager 1. Unit 4 m. */
function voyager() {
  const r = azar(39), H = new Hebras(), L = new Lista(), W: C3 = [0.92, 0.95, 1], plato = (q: number, a: number): P3 => [Math.cos(a) * q * 0.46, 0.10 + q * q * 0.13, Math.sin(a) * q * 0.46];
  for (let k = 1; k <= 7; k++) H.curva((t) => plato(k / 7, t * 6.2832), 72, W, k === 7 ? 0.9 : 0.28, 0.003); for (let k = 0; k < 36; k++) H.curva((t) => plato(0.08 + 0.92 * t, (k / 36) * 6.2832), 8, W, 0.24, 0.0025); for (let i = 0; i < 26000; i++) { const q = plato(Math.sqrt(r()), r() * 6.2832); L.add(q[0], q[1], q[2], MARFIL, 0.24, 0.0038, r(), 0); }
  for (let k = 0; k < 3; k++) { const a = k * 2.0944 + 0.4; H.add(plato(0.72, a), [0, 0.40, 0], W, 0.6, 0.003); } H.curva((t) => [Math.cos(t * 6.2832) * 0.05, 0.40, Math.sin(t * 6.2832) * 0.05], 24, W, 0.6, 0.003);
  const dec = (y: number) => Array.from({ length: 11 }, (_, i): P3 => [Math.cos((i / 10) * 6.2832) * 0.225, y, Math.sin((i / 10) * 6.2832) * 0.225]), A = dec(0.06), B = dec(-0.06); for (let i = 0; i < 10; i++) { H.add(A[i], A[i + 1], W, 0.6, 0.004); H.add(B[i], B[i + 1], W, 0.6, 0.004); H.add(A[i], B[i], W, 0.6, 0.004); for (let j = 0; j < 700; j++) { const u = r(), v = r() * 2 - 1; L.add(mix(A[i][0], A[i + 1][0], u), v * 0.06, mix(A[i][2], A[i + 1][2], u), i % 2 ? [0.7, 0.8, 0.95] : [1, 0.86, 0.6], 0.25, 0.0035, r(), 0); } }
  const brazo = (a: P3, b: P3, w: number, n: number, l: number) => { const d: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = Math.hypot(...d), u: P3 = [-d[2] / m, 0, d[0] / m], P = (t: number, k: number): P3 => { const f = (k / 3) * 6.2832; return [a[0] + d[0] * t + u[0] * Math.cos(f) * w, a[1] + d[1] * t + Math.sin(f) * w, a[2] + d[2] * t + u[2] * Math.cos(f) * w]; }; for (let k = 0; k < 3; k++) { H.add(P(0, k), P(1, k), W, l, 0.0025); for (let i = 0; i < n; i++) H.add(P(i / n, k), P((i + 1) / n, k + 1), W, l * 0.6, 0.002); } };
  brazo([0.22, 0, 0.05], [3.3, 0.10, 0.8], 0.018, 70, 0.34); brazo([-0.20, -0.02, 0.10], [-0.62, -0.10, 0.34], 0.022, 9, 0.5); brazo([0.12, -0.02, -0.20], [0.42, -0.12, -0.62], 0.022, 9, 0.5);
  for (let k = 0; k < 3; k++) { const c: P3 = [-0.66 - k * 0.11, -0.11 - k * 0.012, 0.36 + k * 0.06]; for (const s of [-1, 1]) H.curva((t) => [c[0] + s * 0.045, c[1] + Math.cos(t * 6.2832) * 0.045, c[2] + s * 0.024 + Math.sin(t * 6.2832) * 0.045], 20, [1, 0.70, 0.42], 0.6, 0.003); for (let j = 0; j < 8; j++) { const f = (j / 8) * 6.2832; H.add([c[0] - 0.045, c[1] + Math.cos(f) * 0.045, c[2] - 0.024 + Math.sin(f) * 0.045], [c[0] + 0.045, c[1] + Math.cos(f) * 0.045, c[2] + 0.024 + Math.sin(f) * 0.045], [1, 0.62, 0.36], 0.5, 0.003); } }
  H.caja([0.46, -0.13, -0.68], [0.055, 0.045, 0.045], W, 0.7, 0.003); H.caja([0.56, -0.15, -0.62], [0.03, 0.03, 0.05], [0.7, 0.9, 1], 0.7, 0.003); for (const s of [-1, 1]) H.add([0.05 * s, -0.06, 0.22], [1.6 * s, -0.55, 1.9], W, 0.45, 0.002);
  // the golden record
  const o: P3 = [0.0, 0, 0.232]; for (let k = 1; k <= 9; k++) H.curva((t) => [o[0] + Math.cos(t * 6.2832) * 0.0062 * k, o[1] + Math.sin(t * 6.2832) * 0.0062 * k, o[2]], 40, ORO, k === 9 ? 1.6 : 0.5, 0.0015, 0, 5); for (let i = 0; i < 4200; i++) { const q = 0.056 * Math.sqrt(r()), a = r() * 6.2832; L.add(o[0] + Math.cos(a) * q, o[1] + Math.sin(a) * q, o[2], [1, 0.78, 0.32], 0.8, 0.0018, r(), 5); }
  return { hebras: H.dar(), granos: L.dar() };
}
/** The photograph from 6 000 million kilometres: bands of sunlight in the lens, and a speck. */
function rayos() {
  const r = azar(40), H = new Hebras(), L = new Lista(), C: C3[] = [[1, 0.84, 0.66], [0.74, 0.95, 0.78], [0.72, 0.80, 1], [1, 0.70, 0.70], [1, 0.92, 0.78]];
  [[-1.70, 0.62, 0.013], [-0.78, 0.44, 0.011], [0.40, 0.58, 0.024], [1.36, 0.40, 0.010], [2.15, 0.60, 0.010]].forEach(([x, w, l], i) => { for (let k = 0; k < 9; k++) H.add([x - 0.62, -2.6, -0.02 * k], [x + 0.62 + gau(r) * 0.02, 2.6, -0.02 * k], C[i], l, w * (0.3 + 0.10 * k), 0, i); });
  for (let i = 0; i < 26000; i++) L.add(gau(r) * 2.4, gau(r) * 1.5, gau(r) * 0.5, [0.7, 0.72, 0.8], 0.10, 0.006, r(), 0);
  return { hebras: H.dar(), granos: L.dar() };
}
/** The last thing that is the Sun's: a trillion comets, perhaps. */
function oort(n: number) {
  const r = azar(41), L = new Lista(), H = new Hebras();
  for (let i = 0; i < 240000 * n; i++) { const d = esf(r), dentro = r() < 0.35, R = dentro ? 0.10 * (0.7 / 0.10) ** r() : 0.75 + 2.4 * r() ** 0.9, ap = dentro ? 0.25 + 0.5 * R : 1; L.add(d[0] * R, d[1] * R * ap, d[2] * R, tono([0.60, 0.78, 1], tono(TUR, VIOLETA, r()), 0.7 * r()), 0.20 + 0.9 * r() ** 9, 0.0032 + 0.003 * R, r(), R); }
  for (let i = 0; i < 420; i++) { const d = esf(r), R = 0.5 + 2.4 * r(), l = 0.03 + 0.10 * r(); H.add([d[0] * R, d[1] * R, d[2] * R], [d[0] * (R + l), d[1] * (R + l), d[2] * (R + l)], [0.75, 0.92, 1], 0.5, 0.006, r(), R); }
  return { granos: L.dar(), hebras: H.dar() };
}
const luzVoy = 'k *= 0.85; if (aS.z > 4.5) k *= 1.0 + 1.5 * pow(0.5 + 0.5 * sin(uT * 1.1), 6.0);';
export const DIRECCION: Record<string, Mundo> = {
  tierra: { hace: (n) => ({ tapa: bolaNegra(0.994, 64), granos: esfera(Math.round(620000 * n), 0.0046), nubes: esfera(Math.round(260000 * n), 0.0062, 2), ciudades: esfera(Math.round(330000 * n), 0.0042, 3), aire: esfera(Math.round(110000 * n), 0.016, 4) }), partes: { tapa: { tipo: 'negro' }, granos: { tipo: 'granos', tapado: true, mapa: 'tierra', mueve: TIERRA }, nubes: { tipo: 'granos', tapado: true, mapa: 'nubes', mueve: `p *= 1.006; ${NUBES}` }, ciudades: { tipo: 'granos', tapado: true, mapa: 'ciudades', mueve: CIUDAD }, aire: { tipo: 'granos', tapado: true, mueve: `p *= 1.016 + 0.012 * aS.y; ${AIRE}` } } },
  tierraCerca: { hace: (n) => ({ tapa: bolaNegra(0.9985, 240), granos: cerca(AQUI_T, Math.round(624000 * n), 0.00002, 0.62, 42, undefined, 0.0048).dar(), nubes: cerca(AQUI_T, Math.round(338000 * n), 0.00002, 0.62, 43, undefined, 0.0055).dar(), ciudades: cerca(AQUI_T, Math.round(230000 * n), 0.01, 0.62, 44, undefined, 0.0046).dar(), aire: cerca(AQUI_T, Math.round(120000 * n), 0.16, 0.56, 45, undefined, 0.012).dar() }), partes: { tapa: { tipo: 'negro' },
    granos: { tipo: 'granos', fina: true, tapado: true, mapa: 'tierra', mueve: `${TIERRA} k *= 0.65 + 0.7 * n3(position * 260.0);` }, nubes: { tipo: 'granos', fina: true, tapado: true, mapa: 'nubes', mueve: `p *= 1.0015; ${NUBES} k *= 0.4 + 1.2 * ss(0.3, 0.7, n3(position * 190.0) * 0.6 + n3(position * 610.0) * 0.4);` }, ciudades: { tipo: 'granos', fina: true, tapado: true, mapa: 'ciudades', mueve: `${CIUDAD} k *= 0.7;` }, aire: { tipo: 'granos', fina: true, tapado: true, mueve: `p *= 1.002 + 0.016 * aS.y; ${LUZ} k *= exp(-aS.y * 3.0) * (0.02 + 0.9 * ss(-0.30, 0.10, sol)); col = mix(vec3(1.0, 0.36, 0.12), vec3(0.20, 0.50, 1.0), ss(-0.10, 0.16, sol - aS.y * 0.08));` } } },
  aurora: { hace: aurora, partes: { hebras: { tipo: 'hilos', tapado: true, mueve: 'float a = aS.z, w = aS.w; vec3 n = normalize(p); p += n * 0.004 * sin(a * 40.0 + uT * 0.9 + w); vec3 l = normalize(vec3(-n.z, 0.0, n.x)); p += l * 0.010 * sin(a * 17.0 + uT * 0.5 + w * 2.0); k *= uV * (0.25 + 1.5 * pow(0.5 + 0.5 * sin(a * 9.0 - uT * 0.35 + w * 1.7), 2.0)) * (0.5 + 0.9 * pow(0.5 + 0.5 * sin(a * 160.0 + uT * 1.5), 2.0));' } } },
  estacion: { hace: estacion, partes: { hebras: { tipo: 'hilos', mueve: 'col = mix(col * vec3(0.5, 0.7, 1.0), col * vec3(1.25, 1.0, 0.75), uV); k *= 0.55 + 0.75 * uV;' }, granos: { tipo: 'granos', mueve: 'if (aS.z < 1.5) { col = mix(col * vec3(0.3, 0.45, 0.8), col * vec3(1.3, 1.05, 0.75), uV); k *= 0.35 + 1.1 * uV; }' } } },
  luna: planeta(300000, 'luna', '1.0, 0.98, 0.96', 0.02), marte: planeta(150000, 'marte', '1.15, 0.85, 0.70'), venus: planeta(150000, 'venus', '1.1, 0.95, 0.75'), mercurio: planeta(130000, 'mercurio', '1.1, 1.0, 0.92'), jupiter: planeta(330000, 'jupiter', '1.1, 0.95, 0.82'), saturno: planeta(300000, 'saturno', '1.1, 0.96, 0.76'), urano: planeta(170000, 'urano', '0.75, 1.1, 1.2'), neptuno: planeta(170000, 'neptuno', '0.7, 0.9, 1.4'),
  lunaCerca: { hace: lunaCerca, partes: { tapa: { tipo: 'negro' }, granos: { tipo: 'granos', tapado: true, fina: true, mueve: `vec3 n = normalize(position), u = normalize(vec3(${EN_LUNA[2].toFixed(4)}, 0.0, ${(-EN_LUNA[0]).toFixed(4)})), v = cross(vec3(${EN_LUNA.map((x) => x.toFixed(4)).join(', ')}), u); vec3 m = normalize(n - u * aS.z - v * aS.w); float l = max(0.0, dot(m, uQ.xyz)); k *= 0.09 + 1.7 * l * l + 0.2 * l; { float hd = length((modelViewMatrix * vec4(p, 1.0)).xyz) / uEsc; k *= ss(0.45, 0.05, hd) * 0.6 + 0.4; }` } } },
  anillos: { hace: anillos, partes: { granos: { tipo: 'granos', tapado: true, mueve: 'float a = uT * 0.02 / pow(aS.z, 1.5); p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; float s = dot(p, uQ.xyz); vec3 e = p - uQ.xyz * s; float sombra = s < 0.0 ? ss(0.96, 1.02, length(e)) : 1.0; k *= 0.03 + sombra * (1.0 + uV * 1.2);' } } },
  sol: { hace: sol, partes: { tapa: { tipo: 'negro' }, granos: { tipo: 'granos', tapado: true, mueve: 'vec3 n = normalize(position); float g = n3(n * 14.0 + uT * 0.06) * 0.34 + n3(n * 38.0 - uT * 0.16) * 0.36 + n3(n * 90.0 + uT * 0.3) * 0.30, f = n3(n * 3.2 + 4.0); float man = ss(0.70, 0.78, f) * ss(0.5, 0.2, abs(n.y)); col = fuego(0.30 + 0.50 * ss(0.25, 0.80, g) - 0.6 * man); k *= 0.35 + 1.5 * pow(ss(0.3, 0.8, g), 2.0); p *= 1.0 + 0.006 * g;' }, arcos: { tipo: 'hilos', tapado: true, pulso: 0.5, mueve: 'float q = aS.z; k *= (0.5 + 1.4 * pow(0.5 + 0.5 * sin(q * 9.0 - uT * 1.6 + aS.y * 40.0), 3.0)) * (0.6 + 0.4 * sin(uT * 0.4 + aS.y * 60.0));' }, viento: { tipo: 'hilos', tapado: true, mueve: 'float f = fract(uT * 0.05 + aS.y); p += normalize(aA) * f * 0.5; k *= sin(PI * f) * (1.0 - fin);' } } },
  sistema: { hace: sistema, partes: { hebras: { tipo: 'hilos', mueve: 'float d = length(p); k *= 1.0 + 3.0 * exp(-pow((d - uV) / (0.02 + 0.05 * uV), 2.0));' }, granos: { tipo: 'granos', fina: true, mueve: 'if (aS.w > 0.5) { p *= uV; tam *= 0.4 + uV; k *= uW; } else { float a = uT * 0.004 / pow(aS.z, 1.5); p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; k *= 1.0 + 4.0 * uW * exp(-pow((aS.z - uV) / (0.02 + 0.05 * uV), 2.0)); }' }, planetas: { tipo: 'lumbres', lejana: true, mueve: 'k *= 1.0 + 2.5 * uW * exp(-pow((aS.z - uV) / (0.03 + 0.05 * uV), 2.0));' } } },
  hielo: { hace: hielo, partes: { hebras: { tipo: 'hilos', mueve: 'float f = aS.y * 40.0; p += 0.10 * vec3(sin(uT * 0.10 + f), sin(uT * 0.13 + f * 2.0), cos(uT * 0.09 + f)); k *= 0.6 + 0.8 * pow(0.5 + 0.5 * sin(uT * 0.7 + f), 4.0);' }, granos: { tipo: 'granos', mueve: 'if (aS.w > 0.5) { float f = aS.y * 40.0; p += 0.10 * vec3(sin(uT * 0.10 + f), sin(uT * 0.13 + f * 2.0), cos(uT * 0.09 + f)); } else k *= 0.7 + 0.8 * pow(0.5 + 0.5 * sin(uT * 0.9 + aS.y * 90.0), 5.0);' } } },
  voyager: { hace: voyager, partes: { hebras: { tipo: 'hilos', mueve: luzVoy }, granos: { tipo: 'granos', mueve: luzVoy } } },
  rayos: { hace: rayos, partes: { hebras: { tipo: 'hilos', mueve: 'k *= 0.85 + 0.15 * sin(uT * 0.4 + aS.z * 2.0);' }, granos: { tipo: 'granos' } } },
  oort: { hace: oort, partes: { granos: { tipo: 'granos', fina: true, mueve: 'float a = uT * 0.006 * (0.4 + aS.y); p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; k *= ss(uV * 1.15, uV * 0.7, aS.z) * (1.0 + 2.0 * exp(-pow((aS.z - uV * 0.85) / (0.12 * uV + 0.01), 2.0)) * ss(4.4, 3.4, uV));' }, hebras: { tipo: 'hilos', mueve: 'k *= ss(uV * 1.15, uV * 0.7, aS.z) * (0.4 + 0.8 * pow(0.5 + 0.5 * sin(uT * 0.7 + aS.y * 40.0), 4.0));' } } },
};
