import { azar, AZUL, bolaNegra, esf, fbm3, gau, Hebras, Lista, MARFIL, ORO, ROSA, ss, tono, TUR, VIOLETA, type C3, type Mundo, type P3 } from './lista';
import { espiral } from './estrellas';

/** The edge: the other galaxy, the web they all hang from, and the first light. */
const esfera = (n: number, tam: number, s: number) => { const r = azar(s), L = new Lista(n); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.399963 + r() * 0.9, q = Math.sqrt(Math.max(0, 1 - y * y)); L.add(q * Math.cos(a), y, q * Math.sin(a), [1, 1, 1], 0.5, tam * (0.8 + 0.5 * r()), r()); } return L.dar(); };

function andromeda(n: number) {
  const r = azar(60), L = espiral({ n: Math.round(560000 * n), s: 61, brazos: 2, vuelta: 5.0, barra: 0, bulbo: 0.20, ancho: 0.20, anillo: 0.56, frio: [0.36, 0.58, 1], tam: 0.0034 });
  // its two small ones
  for (const [x, y, z, R] of [[0.30, 0.10, 0.12, 0.030], [-0.42, -0.10, -0.42, 0.055]]) for (let i = 0; i < 16000 * n; i++) { const d = esf(r), q = R * (-Math.log(1 - r() * 0.98)) ** 0.9; L.add(x + d[0] * q * 1.3, y + d[1] * q * 0.8, z + d[2] * q, [1, 0.88, 0.70], 0.18, 0.003, r(), 0.5, 2); }
  return { granos: L.dar() };
}

/** The Local Group (unit 2,4 million light-years): the two halos that already touch, and the small galaxies. */
export const NOS: P3 = [-0.35, -0.15, 0.1], ELLA: P3 = [0.62, 0.30, -0.35];
function halos(n: number) {
  const r = azar(62), L = new Lista(), H = new Hebras();
  for (const [c, R, a, b] of [[NOS, 0.55, AZUL, VIOLETA], [ELLA, 0.66, ORO, ROSA]] as [P3, number, C3, C3][]) {
    for (let i = 0; i < 120000 * n; i++) { const d = esf(r), q = fbm3(d[0] * 2.3 + R * 9, d[1] * 2.3, d[2] * 2.3, 4), s = R * (0.12 + 0.88 * r() ** 0.75) * (0.7 + 0.7 * ss(0.25, 0.7, q)); L.add(c[0] + d[0] * s, c[1] + d[1] * s, c[2] + d[2] * s, tono(a, b, r()), (0.10 + 0.5 * r() ** 9) * ss(0.2, 0.6, q), 0.0045, r(), s / R); }
    for (let k = 0; k < 26; k++) { const d = esf(r), s = R * (0.15 + 0.9 * r()), g = 0.004 + 0.012 * r() ** 2, col = tono([1, 0.88, 0.66], [0.7, 0.85, 1], r()); for (let i = 0; i < 420 * n; i++) { const e = esf(r), q = g * (-Math.log(1 - r() * 0.98)); L.add(c[0] + d[0] * s + e[0] * q, c[1] + d[1] * s + e[1] * q * 0.6, c[2] + d[2] * s + e[2] * q, col, 0.3, 0.0014, r(), 2, 1); } }
  }
  // the way she comes
  for (let k = 0; k < 9; k++) { const o = (k - 4) * 0.004, a: P3 = [ELLA[0] - 0.12, ELLA[1] - 0.05 + o, ELLA[2] + 0.05], b: P3 = [NOS[0] + 0.12, NOS[1] + 0.06 + o, NOS[2] - 0.05]; for (let i = 0; i < 40; i++) { const f = i / 40, g = (i + 1) / 40, P = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.10 * Math.sin(t * 3.1416), a[2] + (b[2] - a[2]) * t]; H.add(P(f), P(g), TUR, 0.12, 0.0010, k / 9, f); } }
  return { granos: L.dar(), hebras: H.dar() };
}

/** The web, as gravity draws it: an even mist, and where each grain goes when what is dense pulls (Zel'dovich). */
function campo(s: number, modos: number, k0: number, k1: number, fuerza: number) {
  const r = azar(s), M: number[][] = []; for (let i = 0; i < modos; i++) { const d = esf(r), k = k0 * (k1 / k0) ** r(); M.push([d[0] * k, d[1] * k, d[2] * k, r() * 6.2832, d[0], d[1], d[2], (fuerza * gau(r) * (k0 / k) ** 0.55) / Math.sqrt(modos), k]); }
  return (x: number, y: number, z: number, o: number[]) => { let a = 0, b = 0, c = 0, d = 0; for (const m of M) { const f = m[0] * x + m[1] * y + m[2] * z + m[3], s0 = Math.sin(f) * m[7]; a += m[4] * s0; b += m[5] * s0; c += m[6] * s0; d += Math.cos(f) * m[7] * m[8]; } o[0] = x + a; o[1] = y + b; o[2] = z + c; o[3] = d; };
}
const FRIO: C3 = [0.34, 0.30, 0.95], TIBIO: C3 = [0.92, 0.42, 0.78], CALOR: C3 = [1, 0.84, 0.55];
/** By how much it has gathered: violet mist, rose threads, gold knots. d: how much is pulled together (< 0). */
const densa = (d: number, r: () => number): [C3, number] => { const q = ss(0.2, -1.9, d); return [tono(tono(FRIO, TIBIO, ss(0.25, 0.62, q)), CALOR, ss(0.55, 0.95, q)), 0.11 + 0.14 * q + 0.55 * q ** 3 + (r() < 0.02 * q ? 1.2 : 0)]; };
function telar(n: number) {
  const r = azar(63), F = campo(64, 60, 2.2, 9, 0.62), L = new Lista(600000, true), G = new Lista(), G2 = new Lista(), G3 = new Lista(), o = [0, 0, 0, 0], M = Math.round(560000 * n);
  for (let i = 0; i < M; i++) { const x = (r() * 2 - 1) * 3.6, y = (r() * 2 - 1) * 3.0, z = (r() * 2 - 1) * 3.6; F(x, y, z, o); const [c, l] = densa(o[3], r); L.add(x, y, z, c, l, 0.0095, r(), Math.hypot(o[0], o[1], o[2]), 0, o[0], o[1], o[2]); if (o[3] < -1.0 && r() < 0.10) [G, G2, G3][Math.floor(r() * 3)].add(o[0] + gau(r) * 0.02, o[1] + gau(r) * 0.02, o[2] + gau(r) * 0.02, tono(CALOR, [0.8, 0.88, 1], r()), 0.9, 0.030 + 0.05 * r() ** 3, r()); }
  return { granos: L.dar(), g1: G.dar(), g2: G2.dar(), g3: G3.dar() };
}
function universo(n: number) {
  const r = azar(65), F = campo(66, 70, 14, 60, 0.115), L = new Lista(700000, true), o = [0, 0, 0, 0], M = Math.round(640000 * n);
  for (let i = 0; i < M; i++) { const d = esf(r), R = r() ** (1 / 2.5), x = d[0] * R, y = d[1] * R, z = d[2] * R; F(x, y, z, o); const [c, l] = densa(o[3] * 1.1, r), m = Math.hypot(o[0], o[1], o[2]), f = m > 1 ? 1 / m : 1; L.add(x, y, z, c, l * 1.1, 0.0034, r(), R, 0, o[0] * f, o[1] * f, o[2] * f); }
  return { granos: L.dar() };
}

/** Laniakea (unit 530 million light-years): the ways a hundred thousand galaxies are falling, all to one place. */
export const EN_LANI: P3 = [0.62, 0.10, 0.42];
function cielos(n: number) {
  const r = azar(67), H = new Hebras(), L = new Lista(), F = campo(68, 26, 2, 7, 1.5), A: P3 = [-0.12, 0.02, -0.05], o = [0, 0, 0, 0], M = Math.round(2100 * n);
  for (let k = 0; k <= M; k++) {
    let p: P3; if (k === M) p = [...EN_LANI]; else { const d = esf(r), R = 0.20 + 0.95 * r() ** 0.6; p = [A[0] + d[0] * R * 1.15, A[1] + d[1] * R * 0.55, A[2] + d[2] * R * 0.85]; }
    const yo = k === M, R0 = Math.hypot(p[0] - A[0], p[1] - A[1], p[2] - A[2]), h = r(), c0 = yo ? TUR : tono([0.42, 0.40, 1], [1, 0.50, 0.66], r() ** 1.5);
    for (let i = 0; i < 46; i++) { const v: P3 = [A[0] - p[0], A[1] - p[1], A[2] - p[2]], m = Math.hypot(...v); if (m < 0.035) break; F(p[0], p[1], p[2], o); const w = 0.55 * ss(0.05, 0.6, m), u: P3 = [v[0] / m + (o[0] - p[0]) * w * 3, v[1] / m + (o[1] - p[1]) * w * 2 - p[1] * 0.4, v[2] / m + (o[2] - p[2]) * w * 3], q = Math.hypot(...u), st = 0.012 + 0.024 * m, b: P3 = [p[0] + (u[0] / q) * st, p[1] + (u[1] / q) * st, p[2] + (u[2] / q) * st]; H.add(p, b, tono([1, 0.88, 0.62], c0, ss(0.03, 0.55, m)), yo ? 1.1 : 0.13 + 0.10 * ss(0.6, 0.1, m), yo ? 0.0045 : 0.0022, h, i / 46 + (yo ? 10 : 0), R0); p = b; }
  }
  for (let i = 0; i < 90000 * n; i++) { const d = esf(r), R = 1.5 * r() ** 0.8, x = A[0] + d[0] * R * 1.15, y = A[1] + d[1] * R * 0.6, z = A[2] + d[2] * R * 0.9; F(x, y, z, o); L.add(x + (o[0] - x) * 0.4, y + (o[1] - y) * 0.3, z + (o[2] - z) * 0.4, tono(CALOR, FRIO, ss(0.1, 0.9, R)), 0.16 + 0.8 * r() ** 12, 0.0042, r(), R); }
  return { hebras: H.dar(), granos: L.dar() };
}

/** A grain of sand of dark sky: galaxies behind galaxies, redder the farther. */
function profundo(n: number) {
  const r = azar(69), K = [new Lista(), new Lista(), new Lista(), new Lista()], P = new Lista();
  for (let i = 0; i < 9000 * n; i++) { const z = 0.8 * (26 / 0.8) ** r() ** 0.8, w = (1.05 * z + 0.3) * Math.sqrt(r()), an = r() * 6.2832, x = Math.cos(an) * w, y = Math.sin(an) * w, le = ss(2, 24, z); K[Math.min(3, Math.floor(r() * 4.6))].add(x, y, 1 - z, tono(tono([0.75, 0.88, 1], [1, 0.90, 0.72], r()), [1, 0.36, 0.20], le * (0.4 + 0.6 * r())), 0.85, (0.05 + 0.16 * r() ** 3) * (0.5 + 0.06 * z), r(), z); }
  for (let i = 0; i < 26000 * n; i++) { const z = 3 * (30 / 3) ** r(), w = 1.05 * z * Math.sqrt(r()), an = r() * 6.2832; P.add(Math.cos(an) * w, Math.sin(an) * w, 1 - z, tono([0.8, 0.85, 1], [1, 0.42, 0.26], r()), 0.3, 0.0040 * z, r(), z); }
  return { g1: K[0].dar(), g2: K[1].dar(), g3: K[2].dar(), g4: K[3].dar(), granos: P.dar() };
}
/** A round old galaxy, for the portraits. */
function redonda() { const r = azar(70), L = new Lista(); for (let i = 0; i < 26000; i++) { const d = esf(r), R = 0.20 * (-Math.log(1 - r() * 0.985)) ** 1.15; L.add(d[0] * R * 1.3, d[1] * R * 0.9, d[2] * R, tono([1, 0.74, 0.46], MARFIL, r()), 0.10, 0.012, r(), 1); } return { granos: L.dar() }; }

const ABRE = 'float s0 = uV; p.xy *= s0; k *= ss(0.0, 0.10, s0) * ss(aS.z * 0.028, aS.z * 0.028 + 0.10, s0 + 0.05); tam *= mix(0.25, 1.0, s0);', G = (m: string, mueve = ''): Mundo['partes'][string] => ({ tipo: 'arboles', mapa: m, lejos: [1, 0.86, 0.66], mueve });
export const BORDE: Record<string, Mundo> = {
  andromeda: { hace: andromeda, partes: { granos: { tipo: 'granos', fina: true, mueve: 'float a = uT * 0.004; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; k *= 0.85 + 0.35 * sin(uT * 0.5 + aS.y * 60.0);' } } },
  halos: { hace: halos, partes: { granos: { tipo: 'granos', fina: true, mueve: 'if (aS.w < 0.5) k *= ss(uV * 1.2, uV * 0.75, aS.z) * (1.0 + 1.8 * exp(-pow((aS.z - uV * 0.95) / 0.10, 2.0)) * ss(1.25, 0.9, uV));' }, hebras: { tipo: 'hilos', mueve: 'k *= uW * (0.25 + 2.2 * pow(0.5 + 0.5 * sin(aS.z * 14.0 - uT * 1.4), 6.0));' } } },
  telar: { hace: telar, partes: { granos: { tipo: 'granos', fina: true, mueve: 'p = mix(p, aP2, uV); k *= mix(0.9, 1.0, uV) * ss(3.7, 2.4, aS.z);' }, g1: G('fGalA', 'k *= ss(0.6, 1.0, uV);'), g2: G('fGalB', 'k *= ss(0.6, 1.0, uV);'), g3: G('fGalC', 'k *= ss(0.6, 1.0, uV);') } },
  laniakea: { hace: cielos, partes: { hebras: { tipo: 'hilos', mueve: 'float o = fract(aS.z), yo = step(9.5, aS.z); k *= (0.35 + 1.7 * pow(0.5 + 0.5 * sin(o * 15.0 - uT * 0.9 + aS.y * 40.0), 5.0)) * ss(uV * 1.4, uV * 1.4 - 0.25, aS.w) + yo * 0.5;' }, granos: { tipo: 'granos', fina: true } } },
  universo: { hace: universo, partes: { granos: { tipo: 'granos', fina: true, mueve: 'p = mix(p, aP2, uV); float a = uT * 0.006; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; k *= 1.0 + 2.4 * uW * exp(-pow((aS.z - uW * 1.15) / 0.05, 2.0)) * ss(1.0, 0.85, uW);' } } },
  profundo: { hace: profundo, partes: { g1: G('fGalA', ABRE), g2: G('fGalB', ABRE), g3: G('fGalC', ABRE), g4: G('fRedonda', ABRE), granos: { tipo: 'granos', mueve: ABRE } } },
  redonda: { hace: redonda, partes: { granos: { tipo: 'granos' } } },
  primera: { hace: (n) => ({ granos: esfera(Math.round(420000 * n), 0.0088, 71) }), partes: { granos: { tipo: 'granos', mueve: 'vec3 n = normalize(position); float g = 0.0, a = 0.5, f = 5.0; for (int i = 0; i < 4; i++) { g += a * n3(n * f + 7.0 + uT * 0.012 * f * 0.2); a *= 0.56; f *= 2.15; } g = ss(0.36, 0.68, g / 1.03); col = mix(mix(vec3(0.05, 0.14, 0.85), vec3(0.42, 0.75, 1.0), ss(0.0, 0.42, g)), mix(vec3(1.0, 0.80, 0.42), vec3(1.0, 0.22, 0.05), ss(0.58, 1.0, g)), ss(0.36, 0.62, g)); k *= 0.55 + 1.0 * pow(abs(g - 0.5) * 2.0, 1.4) + 0.15 * sin(uT * 0.9 + aS.y * 60.0); k *= mix(1.0, pow(1.0 - abs(dot(normalize(mat3(modelViewMatrix) * n), normalize((modelViewMatrix * vec4(p, 1.0)).xyz))), 2.5), uV);' } } },
};
void bolaNegra;
