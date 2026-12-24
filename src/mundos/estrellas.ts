import { azar, AZUL, bolaNegra, esf, fbm3, gau, Hebras, Lista, MARFIL, mix, ORO, ROSA, rui, ss, tono, TUR, type C3, type Mundo, type P3 } from './lista';
import { VECINAS } from '../vecinas';

/** Among stars: the near ones, a flare, the wave, the galaxy and what is at its centre. */
const hex = (c: number): C3 => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255].map((v) => Math.sqrt(v * v)) as C3;

/** The neighbours (unit 10¹⁷ m): where each one is, over a sheet that measures the way in light-years. */
function vecinas(n: number) {
  const r = azar(50), B = new Lista(64), H = new Hebras(), L = new Lista(), Y0 = -0.62;
  VECINAS.forEach((v, i) => { const c = hex(v[3]), t = 0.0055 + 0.012 * Math.min(1, v[4] ** 0.22 * 0.5); B.add(v[0], v[1], v[2], c, 1.0 + 0.7 * Math.min(1, v[4]), t, r(), i, 0.55); H.add([v[0], v[1], v[2]], [v[0], Y0, v[2]], tono(c, TUR, 0.4), 0.16, 0.0016, r(), 1); for (let k = 0; k < 2; k++) H.curva((q) => [v[0] + Math.cos(q * 6.2832) * 0.016 * (k + 1), Y0, v[2] + Math.sin(q * 6.2832) * 0.016 * (k + 1)], 24, c, 0.30, 0.0014, r(), 1); });
  // four, eight, twelve light-years
  for (let k = 1; k <= 12; k++) H.curva((q) => [Math.cos(q * 6.2832) * 0.0946 * k, Y0, Math.sin(q * 6.2832) * 0.0946 * k], 140, TUR, k % 4 ? 0.07 : 0.36, k % 4 ? 0.0012 : 0.002, 0, 0); for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832; H.add([Math.cos(a) * 0.0946, Y0, Math.sin(a) * 0.0946], [Math.cos(a) * 1.135, Y0, Math.sin(a) * 1.135], TUR, k % 6 ? 0.05 : 0.16, 0.0012, 0, 0); }
  for (let i = 0; i < 42000 * n; i++) { const d = esf(r), R = 1.6 * r() ** 0.45; L.add(d[0] * R, d[1] * R * 0.8, d[2] * R, tono(AZUL, ORO, r()), 0.10 + 0.5 * r() ** 9, 0.0014, r(), 0); }
  return { estrellas: B.dar(), hebras: H.dar(), granos: L.dar() };
}

/** Proxima, on one of its nights: a small red star that burns. */
function proxima(n: number) {
  const r = azar(51), N = Math.round(330000 * n), L = new Lista(N), H = new Hebras(), G = new Lista(); for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.399963 + r() * 0.9, q = Math.sqrt(Math.max(0, 1 - y * y)); L.add(q * Math.cos(a), y, q * Math.sin(a), [1, 0.4, 0.2], 0.5, 0.0062 * (0.8 + 0.5 * r()), r()); }
  // where it breaks: towards d
  const d: P3 = [0.86, 0.36, 0.36], m = Math.hypot(...d); d[0] /= m; d[1] /= m; d[2] /= m; const u: P3 = [-d[2], 0, d[0]], mu = Math.hypot(...u); u[0] /= mu; u[2] /= mu; const v: P3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  for (let k = 0; k < 260; k++) { const w = 0.10 + 0.34 * r(), al = w * (1.2 + 1.3 * r()), g = gau(r) * 0.30, f = 0.7 + 0.6 * r(); H.curva((q) => { const a = q * Math.PI, x = -Math.cos(a) * w * f, y = 0.985 + Math.sin(a) * al * f; return [0, 1, 2].map((j) => d[j] * y + u[j] * (x + 0.4 * g) + v[j] * g) as P3; }, 26, tono([1, 0.42, 0.20], [1, 0.90, 0.75], r() ** 1.5), 0.20, 0.0035, r(), (q) => q); }
  for (let i = 0; i < 240000 * n; i++) { const e = esf(r), w0 = 0.80, q0 = [0, 1, 2].map((j) => d[j] * 1.15 + e[j] * w0), m0 = Math.hypot(...q0), nu = fbm3(e[0] * 3.2 + 7, e[1] * 3.2, e[2] * 3.2, 4), s = (0.55 + 1.5 * ss(0.3, 0.7, nu)) * (r() < 0.7 ? 0.86 + 0.14 * r() : r() ** 0.5) * m0; if (r() > ss(0.25, 0.62, nu) + 0.08) continue; G.add(q0[0] / m0, q0[1] / m0, q0[2] / m0, tono([1, 0.30, 0.14], [1, 0.86, 0.66], ss(0.4, 0.75, nu) * r()), 0.30 + 1.0 * r() ** 6, 0.007, r(), s); }
  return { tapa: bolaNegra(0.985), granos: L.dar(), arcos: H.dar(), chorro: G.dar() };
}

/** The Radcliffe wave (unit 10¹⁹ m, a thousand light-years): a sea of cold clouds, nine long, that rises and falls; and stars being born on its crests. */
export const OLA = (x: number) => 0.52 * Math.sin(x * 1.35 + 0.4) * (0.55 + 0.45 * Math.cos(x * 0.28));
function ola(n: number) {
  const r = azar(52), L = new Lista(), B = new Lista(300);
  for (let i = 0; i < 460000 * n; i++) { const x = -6.5 + 13 * r(), z = (r() * 2 - 1) * 4.6, q = fbm3(x * 1.1 + 4, z * 1.1, 2.2, 5), f = ss(0.36, 0.72, q); if (r() > f + 0.22) { i -= 0.6; continue; } const h = fbm3(x * 2.1, z * 2.1, 8, 3) - 0.45, y = h * 0.42 + gau(r) * (0.04 + 0.10 * r()), cr = ss(0.0, 0.5, OLA(x) + 0.1); L.add(x, y, z, tono(tono([0.20, 0.32, 0.85], [0.35, 0.85, 1], r()), tono([1, 0.42, 0.62], [1, 0.72, 0.50], r()), ss(0.40, 0.75, q) * cr), 0.09 + 0.24 * f, 0.016 + 0.026 * r() * f, r(), Math.abs(z)); }
  for (let i = 0; i < 80000 * n; i++) L.add(gau(r) * 3.6, gau(r) * 1.3, gau(r) * 2.6, tono(AZUL, ORO, r()), 0.14 + 0.9 * r() ** 9, 0.006, r(), -1, 1);
  for (let i = 0; i < 90; i++) { const x = [-3.4, 1.15, 3.6][i % 3] + gau(r) * 0.4, z = gau(r) * 1.3; B.add(x, 0.10 + gau(r) * 0.14, z, tono([0.72, 0.85, 1], [1, 0.72, 0.80], r()), 0.4 + 0.8 * r() ** 3, 0.010 + 0.016 * r() ** 3, r(), Math.abs(z), 0.5); }
  return { granos: L.dar(), estrellas: B.dar() };
}

/** A galaxy of light: a core, a bar, arms that open, and the pink clouds where stars are born. Radius 1. */
export interface Gal { n: number; s: number; brazos: number; vuelta: number; barra: number; bulbo: number; ancho: number; anillo?: number; frio: C3; tam: number }
export function espiral(g: Gal) {
  const r = azar(g.s), L = new Lista(), r0 = 0.10 + 0.6 * g.barra, ang = (R: number) => -Math.log(R / 0.08) * g.vuelta, frio2 = tono(g.frio, [0.75, 0.88, 1], 0.5);
  for (let i = 0; i < g.n; i++) {
    const q = r();
    if (q < g.bulbo) { const R = 0.11 * (-Math.log(1 - r() * 0.985)) ** 1.1, d = esf(r); L.add(d[0] * R * (1 + g.barra * 1.4), d[1] * R * 0.55, d[2] * R, tono([1, 0.72, 0.42], [1, 0.93, 0.78], r()), 0.10 + 0.9 * r() ** 14, g.tam, r(), R, 0); continue; }
    let R: number, a: number, brazo = 0; const y = gau(r) * 0.010;
    if (q < g.bulbo + 0.07 * (g.barra > 0 ? 1 : 0)) { const x = (r() * 2 - 1) * r0, z = gau(r) * 0.030; L.add(x, y * 1.6, z, [1, 0.84, 0.60], 0.14 + 0.8 * r() ** 12, g.tam, r(), Math.abs(x), 0); continue; }
    if (r() < 0.40) { R = -0.30 * Math.log(1 - r() * 0.965); a = r() * 6.2832; }
    else { R = r0 * 0.9 + (1.02 - r0 * 0.9) * r() ** 0.85; const k = Math.floor(r() * g.brazos), b = k % 2 === 1 && g.brazos > 2 ? 0.75 : 1; if (r() > b) { i--; continue; } a = (k / g.brazos) * 6.2832 + ang(R) + (gau(r) * g.ancho * (0.55 + 0.7 * R) * (0.75 + 0.6 * rui(R * 9, k * 7)) + (r() < 0.25 ? -0.10 * r() : 0)) / Math.max(R, 0.12) + 0.55 * (fbm3(R * 7, k * 5, 1, 4) - 0.45); brazo = 1; if (r() > (1 - 0.72 * R * R) * (0.30 + 0.70 * ss(0.38, 0.58, fbm3(Math.cos(a) * R * 30 + 5, Math.sin(a) * R * 30, 3, 4)))) { i -= 0.8; continue; } }
    if (g.anillo && r() < 0.3) { R = g.anillo + gau(r) * 0.035; a = r() * 6.2832; brazo = 1; }
    const joven = brazo * r(), c = joven > 0.985 ? ROSA : tono(tono([1, 0.80, 0.55], MARFIL, r()), tono(g.frio, frio2, r()), brazo * ss(0.10, 0.50, R)); L.add(Math.cos(a) * R, y * (1 + 0.6 * R), Math.sin(a) * R, c, joven > 0.985 ? 0.85 : 0.16 + 0.2 * brazo + 1.1 * r() ** 16, joven > 0.985 ? g.tam * 2.6 : g.tam, r(), R, brazo);
  }
  return L;
}
function galaxia(n: number) {
  const r = azar(53), L = espiral({ n: Math.round(620000 * n), s: 54, brazos: 4, vuelta: 3.3, barra: 0.22, bulbo: 0.10, ancho: 0.115, frio: [0.42, 0.62, 1], tam: 0.0034 });
  for (let k = 0; k < 150; k++) { const d = esf(r), R = 0.18 + 0.85 * r() ** 1.6, m = Math.round(70 * n); for (let i = 0; i < m; i++) L.add(d[0] * R + gau(r) * 0.0025, d[1] * R * 0.8 + gau(r) * 0.0025, d[2] * R + gau(r) * 0.0025, [1, 0.86, 0.62], 0.3, 0.0016, r(), R, 2); }
  for (let i = 0; i < 26000 * n; i++) { const d = esf(r), R = 1.7 * r() ** 0.6; L.add(d[0] * R, d[1] * R * 0.7, d[2] * R, tono(AZUL, ORO, r()), 0.13, 0.0022, r(), R, 2); }
  return { granos: L.dar() };
}

/** The black hole (unit: its radius): a disc whose light is bent on its way to you; and the stars that whirl round it. */
function agujero(n: number) {
  const r = azar(55), L = new Lista(), A = new Hebras();
  for (let i = 0; i < 260000 * n; i++) { const R = 3.0 + 9.5 * r() ** 1.35, a = r() * 6.2832, v = 0.5 + 0.8 * rui(R * 7, 3) * rui(R * 19 + 4, 9); L.add(Math.cos(a) * R, gau(r) * 0.028 * R ** 0.6, Math.sin(a) * R, tono([1, 0.88, 0.66], [1, 0.36, 0.12], ss(3, 11, R)), (0.40 + 1.2 * r() ** 9) * v * ss(12.5, 9, R), 0.026 + 0.004 * R, r(), R); }
  for (let k = 0; k < 7; k++) A.curva((q) => [q * 6.2832, 2.62 + 0.016 * k, 0], 220, tono([1, 0.95, 0.86], [1, 0.62, 0.30], k / 7), 1.5 * Math.exp(-k * 0.6), 0.012, 0, 0);
  return { tapa: bolaNegra(2.55), disco: L.dar(), segunda: L.dar(), aro: A.dar() };
}
function enjambre(n: number) {
  const r = azar(56), H = new Hebras(), B = new Lista(80), L = new Lista();
  for (let k = 0; k < 44; k++) { const a = 90 * (9000 / 90) ** r(), e = 0.35 + 0.55 * r(), w = r() * 6.2832, b = a * Math.sqrt(1 - e * e), X = esf(r), T = esf(r), p = X[0] * T[0] + X[1] * T[1] + X[2] * T[2], Y: P3 = [T[0] - p * X[0], T[1] - p * X[1], T[2] - p * X[2]], m = Math.hypot(...Y); const c = tono([0.55, 0.75, 1], [1, 0.92, 0.80], r()); const P = (q: number): P3 => { const u = q * 6.2832 + w, x = a * (Math.cos(u) - e), y = b * Math.sin(u); return [0, 1, 2].map((j) => X[j] * x + (Y[j] / m) * y) as P3; }; H.curva(P, 150, c, (q) => 0.10 + 0.9 * q ** 4, a * 0.0016, r(), a); const f = P(1); B.add(f[0], f[1], f[2], c, 1, a * 0.010, r(), a, 0.6); }
  for (let i = 0; i < 90000 * n; i++) { const d = esf(r), R = 60 * (3e5 / 60) ** r(); L.add(d[0] * R, d[1] * R * 0.8, d[2] * R, tono(ORO, [0.8, 0.9, 1], r()), 0.18 + 0.9 * r() ** 9, 0.0040 * R, r(), R); }
  return { hebras: H.dar(), estrellas: B.dar(), granos: L.dar() };
}
void mix;

/** The way light bends near it (a thin lens, on the plane of the centre): 1, the image that arrives over it; −1, the one that comes round underneath. */
const LENTE = (s: 1 | -1) => `vec3 ojo = (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float D = length(ojo), g0 = uT * 1.9 / pow(aS.z, 1.5); p.xz = mat2(cos(g0), -sin(g0), sin(g0), cos(g0)) * p.xz; vec3 vel = normalize(vec3(-p.z, 0.0, p.x)); vec3 e = ojo / D; float zz = -dot(p, e); vec3 q = p + e * zz; float b = max(length(q), 1e-3), E = 2.0 * max(zz, 0.0) * D / (D + max(zz, 0.0)); float bi = 0.5 * (b ${s > 0 ? '+' : '-'} sqrt(b * b + 4.0 * E)); float be = 0.62 / sqrt(max(aS.z - 1.0, 0.5)) * 1.25; float dop = 1.0 / max(1.0 + be * dot(vel, -e), 0.25); k *= pow(dop, 2.6) * (1.0 + ${s > 0 ? '1.8 * ss(0.5, 7.0, zz) * ss(6.0, 2.0, b)' : '0.0'}) * (0.65 + 0.7 * n3(vec3(aS.z * 3.0, atan(position.z, position.x) * 2.0, 1.0))); col = mix(col, col * vec3(0.95, 1.05, 1.35), ss(1.0, 1.6, dop)); ${s > 0 ? '' : 'if (abs(bi) < 2.62 || zz < 0.0) k = 0.0; k *= 1.6; tam *= 0.5;'} p = q / b * bi - e * zz;`;
export const ESTRELLAS: Record<string, Mundo> = {
  vecinas: { hace: vecinas, partes: { estrellas: { tipo: 'lumbres', lejana: true, mueve: 'k *= 0.85 + 0.25 * sin(uT * (0.7 + aS.y) + aS.y * 40.0);' }, hebras: { tipo: 'hilos', mueve: 'k *= uV;' }, granos: { tipo: 'granos', fina: true } } },
  proxima: { hace: proxima, partes: { tapa: { tipo: 'negro' },
    granos: { tipo: 'granos', tapado: true, mueve: 'vec3 n = normalize(position); float g = n3(n * 11.0 + uT * 0.05) * 0.4 + n3(n * 34.0 - uT * 0.14) * 0.35 + n3(n * 80.0 + uT * 0.3) * 0.25, f = n3(n * 2.6 + 9.0), c = dot(n, normalize(vec3(0.86, 0.36, 0.36))); col = mix(vec3(0.75, 0.05, 0.015), vec3(1.0, 0.34, 0.12), ss(0.25, 0.75, g)); k *= (0.30 + 1.5 * pow(ss(0.25, 0.8, g), 2.0)) * (1.0 - 0.75 * ss(0.62, 0.70, f)); float z = uV * ss(0.80, 1.0, c); col = mix(col, vec3(1.0, 0.86, 0.66), z); k *= 1.0 + 5.0 * z;' },
    arcos: { tipo: 'hilos', tapado: true, mueve: 'float s = ss(aS.y * 0.6, aS.y * 0.6 + 0.4, uV); vec3 n = vec3(0.848, 0.355, 0.355); float al = dot(p, n) - 0.985; p += n * al * (s * 1.5 - 1.0 + 0.5 * uW); k *= s * (0.35 + 1.6 * pow(0.5 + 0.5 * sin(aS.z * 8.0 - uT * 3.0 + aS.y * 40.0), 3.0)) * (1.0 - 0.5 * uW);' },
    chorro: { tipo: 'granos', tapado: true, mueve: 'float f = uW * aS.z * 1.7; p = vec3(0.848, 0.355, 0.355) * 0.98 + p * f + 0.05 * f * vec3(sin(p.y * 9.0 + uT * 0.2), sin(p.z * 9.0), sin(p.x * 9.0 + uT * 0.2)); tam *= 0.6 + f * 1.1; k *= ss(0.0, 0.05, uW) * (1.0 - 0.75 * uW) * (0.6 + 0.6 * sin(aS.y * 60.0 + uT * 3.0));' } } },
  ola: { hace: ola, partes: { granos: { tipo: 'granos', mueve: 'if (aS.w < 0.5) { float x = p.x; p.y += uV * 0.52 * sin(x * 1.35 + 0.4 + 0.10 * sin(uT * 0.10)) * (0.55 + 0.45 * cos(x * 0.28)) * (1.0 - 0.10 * aS.z); p.y += 0.03 * sin(x * 3.0 + p.z * 4.0 + uT * 0.25); k *= (0.45 + 0.8 * n3(vec3(p.xz * 2.2, uT * 0.05))) * ss(4.6, 3.0, aS.z) * ss(6.5, 4.6, abs(position.x)); }' }, estrellas: { tipo: 'lumbres', mueve: 'p.y += uV * 0.52 * sin(p.x * 1.35 + 0.4) * (0.55 + 0.45 * cos(p.x * 0.28)) * (1.0 - 0.10 * aS.z); k *= ss(aS.y * 0.6, aS.y * 0.6 + 0.4, uW) * (0.8 + 0.3 * sin(uT * 1.3 + aS.y * 40.0));' } } },
  galaxia: { hace: galaxia, partes: { granos: { tipo: 'granos', fina: true, mueve: 'float a = uV; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; k *= ss(0.012, 0.09, aS.z + 0.02) * (aS.w > 0.5 && aS.w < 1.5 ? 0.8 + 0.45 * sin(uT * 0.5 + aS.y * 60.0) : 1.0);' } } },
  agujero: { hace: agujero, partes: { tapa: { tipo: 'negro' }, disco: { tipo: 'granos', tapado: true, mueve: LENTE(1) }, segunda: { tipo: 'granos', tapado: true, mueve: LENTE(-1) }, aro: { tipo: 'hilos', mueve: 'vec3 e = normalize((inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz), u = normalize(cross(e, vec3(0.0, 1.0, 0.0))), v = cross(u, e); float a = p.x; k *= 0.7 + 0.5 * cos(a + 2.6); p = (u * cos(a) + v * sin(a)) * p.y;' } } },
  enjambre: { hace: enjambre, partes: { hebras: { tipo: 'hilos', mueve: 'k *= ss(0.03, 0.2, length(p) / length((modelViewMatrix * vec4(p, 1.0)).xyz) * uEsc);' }, estrellas: { tipo: 'lumbres', lejana: true }, granos: { tipo: 'granos', fina: true } } },
};
