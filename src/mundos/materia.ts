import { CATEDRAL } from './catedral';
import { azar, esf, gau, Hebras, Lista, MARFIL, mix, ORO, ROSA, ss, tono, TUR, VIOLETA, type C3, type Mundo, type P3 } from './lista';

/** What you are made of: quarks, nucleus, a great deal of nothing, an atom. */
const RGB: C3[] = [[1, 0.30, 0.26], [0.34, 1, 0.45], [0.38, 0.55, 1]];
/** Where the quarks are. uV: how far the blue one is pulled; uW: after it breaks, how far the new pair has got (0: whole). 3: the new blue, 4: the new antiblue. */
const QUARKS = /* glsl */ `
  vec3 Q(float j) { float a = j * 2.0944 + uT * 0.22, r = 0.50 + 0.05 * sin(uT * 1.1 + j * 2.0); return vec3(cos(a) * r, sin(a) * r, 0.22 * sin(uT * 0.5 + j * 2.1)); }
  vec3 fuera() { vec3 q = Q(2.0); return normalize(q) * (length(q) + uV * 2.6); }
  vec3 quark(float j) { if (j < 1.5) return Q(j); if (j < 2.5) return fuera() * (1.0 + 0.9 * uW); vec3 m = mix(Q(2.0), fuera(), 0.52); if (j < 3.5) return mix(m, Q(2.0), ss(0.0, 1.0, uW)); return mix(m, fuera() * (1.0 + 0.9 * uW) - 0.16 * vec3(cos(uT * 3.0), sin(uT * 3.0), 0.3), ss(0.0, 0.6, uW)); }
  float vive(float j) { return j < 2.5 ? 1.0 : ss(0.0, 0.05, uW); }
`;
function proton() {
  const r = azar(12), L = new Lista(), B = new Lista(16), H = new Hebras();
  for (let j = 0; j < 5; j++) { const c = j < 3 ? RGB[j] : j === 3 ? RGB[2] : ([1, 0.95, 0.35] as C3); B.add(0, 0, 0, c, 0.62, 0.13, r(), j, 0.25); for (let i = 0; i < 5200; i++) { const d = esf(r), R = 0.20 * r() ** 1.6; L.add(d[0] * R, d[1] * R, d[2] * R, tono(c, [1, 1, 1], 0.4 * r()), 0.34, 0.006, r(), j, 1); } }
  for (let i = 0; i < 120000; i++) { const d = esf(r), R = r() < 0.3 ? 1 + gau(r) * 0.012 : Math.cbrt(r()), c = RGB[Math.floor(r() * 3)]; L.add(d[0] * R, d[1] * R, d[2] * R, tono(c, MARFIL, 0.35 + 0.3 * r()), R > 0.95 ? 0.20 : 0.16 + 0.8 * r() ** 9, 0.006, r(), 0, 2); }
  for (let arm = 0; arm < 4; arm++) for (let s = 0; s < 34; s++) { const n = 22, h = r(); for (let i = 0; i < n; i++) H.add([i / n, 0, 0], [(i + 1) / n, 0, 0], s < 4 ? [1, 0.97, 0.88] : tono(ORO, arm < 3 ? RGB[arm] : [1, 1, 0.6], 0.5 * r()), s < 4 ? 0.75 : 0.20, 0.006, h, arm, s < 4 ? 0.25 : 1); }
  return { granos: L.dar(), quarks: B.dar(), hebras: H.dar() };
}

const ICO: P3[] = (() => { const f = 1.618, s = 1 / Math.hypot(1, f), L: P3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) L.push([0, a * s, b * s], [a * s, b * s, 0], [b * s, 0, a * s]); return L; })();
/** Carbon's heart: six protons and six neutrons, each with its three lights. */
function nucleo(n: number) {
  const r = azar(13), L = new Lista(), H = new Hebras();
  ICO.forEach((c, k) => { const R = 1.62 + 0.1 * gau(r), prot = k % 2 === 0, col: C3 = prot ? [1, 0.55, 0.62] : [0.60, 0.74, 1], cen: P3 = [c[0] * R, c[1] * R, c[2] * R], h = k / 12;
    for (let i = 0; i < 11000 * n; i++) { const d = esf(r), piel = r() < 0.6, q = piel ? 0.98 + gau(r) * 0.012 : Math.cbrt(r()); L.add(cen[0] + d[0] * q, cen[1] + d[1] * q, cen[2] + d[2] * q, tono(col, MARFIL, 0.35 * r()), piel ? 0.24 : 0.12 + 0.6 * r() ** 10, 0.0095, h, r(), 0); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 700; i++) { const d = esf(r), q = 0.17 * r() ** 1.3, a = j * 2.094 + k; L.add(cen[0] + d[0] * q, cen[1] + d[1] * q, cen[2] + d[2] * q, RGB[prot && j === 2 ? 0 : !prot && j === 1 ? 2 : j], 0.38, 0.010, h, a, 1); }
    ICO.forEach((o, m) => { if (m <= k || Math.hypot(o[0] - c[0], o[1] - c[1], o[2] - c[2]) > 1.2) return; for (let s = 0; s < 7; s++) { const g = r(); for (let i = 0; i < 12; i++) { const P = (t: number): P3 => [mix(cen[0], o[0] * 1.62, t), mix(cen[1], o[1] * 1.62, t), mix(cen[2], o[2] * 1.62, t)]; H.add(P(i / 12), P((i + 1) / 12), ORO, 0.20, 0.010, g, i / 12, k * 12 + m); } } }); });
  return { granos: L.dar(), hebras: H.dar() };
}

/** Carbon: where its six electrons may be. Four wide clouds and a small bright one in the middle. */
function atomo(n: number) {
  const r = azar(15), L = new Lista(), COL: C3[] = [[0.28, 0.95, 0.95], [1, 0.42, 0.68], [0.62, 0.46, 1], [0.36, 0.62, 1]], E: P3[] = [[0.577, 0.577, 0.577], [-0.577, -0.577, 0.577], [-0.577, 0.577, -0.577], [0.577, -0.577, -0.577]];
  for (let k = 0; k < 270000 * n;) { // sp³: 2s and 2p together, one lobe to each corner of a tetrahedron
    const j = k & 3, d = esf(r), R = 2.1 * r() ** 0.8, c = d[0] * E[j][0] + d[1] * E[j][1] + d[2] * E[j][2], x = R * 3.6, pr = Math.max(0, c) ** 2.6 * (x * Math.exp(-x / 2.5)) ** 2 * R * 0.62 + 0.012 * Math.exp(-x * 0.6); if (r() > pr) { continue; } k++;
    L.add(d[0] * R, d[1] * R, d[2] * R, tono(COL[j], [1, 1, 1], 0.25 * r()), 0.13 + 0.7 * r() ** 10, 0.0085, r(), j);
  }
  for (let i = 0; i < 16000; i++) { const d = esf(r), R = 0.11 * -Math.log(1 - r() * 0.999) * 0.5; L.add(d[0] * R, d[1] * R, d[2] * R, tono([1, 1, 1], ORO, r()), 0.13, 0.007, r(), 4); }
  return { granos: L.dar() };
}
void ss; void VIOLETA;
const HOGAR = /* glsl */ `{ float f = aS.y * 6.2832; p += 0.10 * vec3(sin(uT * 0.7 + f), cos(uT * 0.6 + f * 2.0), sin(uT * 0.8 + f * 3.0)); }`;
export const MATERIA: Record<string, Mundo> = {
  proton: { hace: proton, partes: {
    granos: { tipo: 'granos', antes: QUARKS, mueve: `if (aS.w < 1.5) { vec3 d = position; float a = uT * (1.0 + aS.y); d.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.xz; p = quark(aS.z) + d; k *= vive(aS.z); } else { p *= 1.0 + 0.03 * sin(uT * 1.3 + aS.y * 9.0); vec3 e = normalize(Q(2.0)); float al = max(0.0, dot(p, e)); p += e * al * uV * 0.75 * (1.0 - ss(0.0, 0.25, uW)); k *= pow(0.5 + 0.5 * sin(uT * (2.0 + 5.0 * fract(aS.y * 17.0)) + aS.y * 400.0), 3.0) * 1.8; }`, fina: true },
    quarks: { tipo: 'lumbres', antes: QUARKS, mueve: 'p = quark(aS.z); k *= vive(aS.z) * (0.9 + 0.15 * sin(uT * 3.0 + aS.z * 2.0));' },
    hebras: { tipo: 'hilos', antes: QUARKS, mueve: `float t = p.x, j = aS.z; vec3 a = j < 2.5 ? (Q(0.0) + Q(1.0) + Q(2.0)) * 0.12 : quark(4.0), b = j < 1.5 ? Q(j) : j < 2.5 ? (uW > 0.0 ? quark(3.0) : quark(2.0)) : quark(2.0); vec3 d = b - a; float L = length(d); p = mix(a, b, t); float am = 0.10 * aS.w * sin(PI * t) * (1.0 / (1.0 + 0.5 * L)); vec3 q = vec3(t * 7.0 * max(L, 0.5), aS.y * 50.0, floor(uT * 13.0)); p += am * (vec3(n3(q), n3(q + 31.0), n3(q + 67.0)) - 0.5) * 2.4; k *= (j > 2.5 ? ss(0.0, 0.05, uW) : 1.0) * (0.75 + 0.5 * h1(uint(uT * 17.0) + uint(aS.y * 999.0))) * (1.0 + 0.8 * uV * step(1.5, j));` } } },
  nucleo: { hace: nucleo, partes: {
    granos: { tipo: 'granos', fina: true, mueve: `if (aS.w > 0.5) { float a = aS.z + uT * 1.4; p += 0.42 * vec3(cos(a), sin(a) * 0.8, sin(a * 1.3 + aS.y * 9.0)); } ${HOGAR}` },
    hebras: { tipo: 'hilos', mueve: 'float t = aS.z + fin / 12.0; vec3 q = vec3(t * 5.0, aS.y * 50.0, floor(uT * 11.0)); p += 0.35 * sin(PI * t) * (vec3(n3(q), n3(q + 31.0), n3(q + 67.0)) - 0.5); k *= ss(0.55, 0.95, sin(uT * 2.0 + aS.w * 1.7));' } } },
  catedral: CATEDRAL,
  atomo: { hace: atomo, partes: { granos: { tipo: 'granos', fina: true, mueve: 'float f = aS.y * 6.2832; p += 0.035 * vec3(sin(uT * 1.1 + f * 3.0), cos(uT * 0.9 + f * 5.0), sin(uT * 1.3 + f * 7.0)); p *= mix(0.05, 1.0, uV); k *= 0.45 + 1.3 * pow(0.5 + 0.5 * sin(uT * (1.0 + 3.0 * aS.y) + aS.y * 300.0), 2.0); if (uW > 0.0) k *= aS.z > 3.5 || abs(aS.z - floor(uQ.x)) < 0.5 ? 1.0 : 1.0 - 0.6 * uW;' } } },
};
