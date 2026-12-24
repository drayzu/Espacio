import { azar, esf, fbm3, gau, Hebras, Lista, mix, ORO, ROSA, ss, tono, TUR, VIOLETA, type C3, type Mundo, type P3 } from './lista';

/** The thread that writes you: its atoms, its spools, and all of it kept in a nucleus. */
const COL: Record<string, C3> = { P: [1, 0.72, 0.30], O: [1, 0.36, 0.28], C: [0.60, 0.88, 0.92], N: [0.42, 0.55, 1] };
/** A straight stretch of DNA along z (nanometres): ten steps and a half a turn. */
export const PASO_ADN = 0.34, VUELTA = 6.2832 / 10.5;
function adn(n: number) {
  const r = azar(16), L = new Lista(300000), H = new Hebras(), bola = (p: P3, t: string, h: number, fuera: boolean) => { const R = t === 'P' ? 0.10 : t === 'O' ? 0.078 : 0.082, m = Math.round((fuera ? 26 : 74) * n); for (let i = 0; i < m; i++) { const d = esf(r), piel = r() < 0.62, q = R * (piel ? 1 : Math.cbrt(r())); L.add(p[0] + d[0] * q, p[1] + d[1] * q, p[2] + d[2] * q, tono(COL[t], [1, 1, 1], piel ? 0.1 : 0.45), piel ? 0.8 : 0.5, fuera ? 0.012 : 0.0085, h, r()); } };
  const enlace = (a: P3, b: P3, h: number, k: number) => H.add(a, b, [0.8, 0.92, 1], 0.13, 0.007, h, k);
  for (let k = -44; k <= 52; k++) {
    const an = k * VUELTA, z = k * PASO_ADN, h = r(), lejos = Math.abs(k) > 30;
    const P = (R: number, a: number, dz: number): P3 => [Math.cos(an + a) * R, Math.sin(an + a) * R, z + dz];
    for (const s of [0, 1]) { // two rails, a wide and a narrow furrow between them
      const f = s ? 2.55 : 0, q = s ? -1 : 1, fo = P(0.90, f, 0.08 * q), sig: P3 = [Math.cos(an + f + VUELTA) * 0.90, Math.sin(an + f + VUELTA) * 0.90, z + PASO_ADN + 0.08 * q];
      bola(fo, 'P', h, lejos); const o1 = P(1.03, f + 0.07, 0.12 * q), o2 = P(0.99, f - 0.13, 0.02 * q), o3 = P(0.80, f + 0.13, 0.10 * q), o4 = P(0.80, f + 0.42 * q, 0.22 * q); for (const o of [o1, o2, o3, o4]) { bola(o, 'O', h, lejos); enlace(fo, o, h, 0); }
      const az = [P(0.74, f + 0.24, 0.05 * q), P(0.66, f + 0.36, 0.14 * q), P(0.58, f + 0.22, 0.06 * q), P(0.62, f + 0.06, -0.03 * q), P(0.72, f + 0.10, -0.06 * q)]; az.forEach((a, i) => { bola(a, i === 1 ? 'O' : 'C', h, lejos); enlace(a, az[(i + 1) % 5], h, 0); }); enlace(o3, az[0], h, 0); enlace(az[4], sig, h, 0);
      // the letter: a flat ring (or two) that reaches the middle
      const largo = (r() < 0.5) === (s === 0), c0 = az[2], hacia: P3 = [-Math.cos(an + f + 0.22), -Math.sin(an + f + 0.22), 0], lado: P3 = [-hacia[1], hacia[0], 0], anillo = (d: number, R: number, m: number, g: number) => Array.from({ length: m }, (_, i): P3 => { const a = g + (i / m) * 6.2832; return [c0[0] + hacia[0] * (d + Math.cos(a) * R) + lado[0] * Math.sin(a) * R, c0[1] + hacia[1] * (d + Math.cos(a) * R) + lado[1] * Math.sin(a) * R, z]; });
      const A = anillo(0.24, 0.135, largo ? 5 : 6, 3.1416); A.forEach((a, i) => { bola(a, i % 2 ? 'N' : 'C', h, lejos); enlace(a, A[(i + 1) % A.length], h, 1); }); enlace(c0, A[0], h, 1); if (largo) { const B = anillo(0.44, 0.135, 6, 0.52); B.forEach((a, i) => { bola(a, i % 2 ? 'N' : 'C', h, lejos); enlace(a, B[(i + 1) % 6], h, 1); }); }
    }
    for (const f of [0, 2.55]) for (let j = 0; j < 4; j++) { const a = (u: number): P3 => [Math.cos(an + f + VUELTA * u) * 0.92, Math.sin(an + f + VUELTA * u) * 0.92, z + PASO_ADN * u + 0.05]; for (const w of [0.95, 1.02]) { const p = a(j / 4), q = a((j + 1) / 4); H.add([p[0] * w, p[1] * w, p[2]], [q[0] * w, q[1] * w, q[2]], f ? [1, 0.62, 0.40] : [0.55, 0.82, 1], 0.5, 0.012, h, 3); } }
    for (const d of [-0.12, 0, 0.12]) { const c: P3 = [Math.cos(an + 1.27) * 0.30, Math.sin(an + 1.27) * 0.30, z]; H.add([c[0] - Math.sin(an) * d - 0.10 * Math.cos(an), c[1] + Math.cos(an) * d - 0.10 * Math.sin(an), z], [c[0] - Math.sin(an) * d + 0.10 * Math.cos(an), c[1] + Math.cos(an) * d + 0.10 * Math.sin(an), z], ORO, 0.7, 0.008, h, 2); }
  }
  for (let i = 0; i < 9000; i++) { const a = r() * 6.2832, R = 1.4 + 5 * r(); L.add(Math.cos(a) * R, Math.sin(a) * R, (r() * 2 - 1) * 18, [0.5, 0.8, 1], 0.12 + 0.4 * r() ** 8, 0.012, r(), 0, 1); }
  return { granos: L.dar(), hebras: H.dar() };
}

/** A spool: two turns of the thread round eight proteins (unit: 10 nm). */
function carrete(n: number) {
  const r = azar(17), L = new Lista(), H = new Hebras();
  for (let k = 0; k < 8; k++) { const a = (k % 4) * 1.5708 + (k > 3 ? 0.6 : 0), z = k > 3 ? 0.105 : -0.105, c: P3 = [Math.cos(a) * 0.17, z, Math.sin(a) * 0.17], col = k % 2 ? tono(ORO, ROSA, 0.35) : ORO; for (let i = 0; i < 6500 * n; i++) { const d = esf(r), q = fbm3(d[0] * 2.5 + k * 7, d[1] * 2.5, d[2] * 2.5, 3), R = (0.125 + 0.10 * (q - 0.5)) * (r() < 0.7 ? 1 : Math.cbrt(r())); L.add(c[0] + d[0] * R, c[1] + d[1] * R, c[2] + d[2] * R, tono(col, [1, 1, 1], 0.2 * r()), 0.15 + 0.6 * r() ** 9, 0.0042, r(), 0); } }
  // the thread: a few fine lines of light, side by side, that go round and then away
  const eje = (t: number, d: number): P3 => { const e = t < 0 ? 0 : t > 1 ? 1 : t, a = 0.7 + e * 1.67 * 6.2832, s = (t - e) * 5.5, R = 0.42 + d * 0.5; return [Math.cos(a) * R - Math.sin(a) * s, (e - 0.5) * 0.44 + d + s * 0.0998, Math.sin(a) * R + Math.cos(a) * s]; };
  for (let q = 0; q < 7; q++) { const d = (q - 3) * 0.021, c: C3 = q % 3 === 0 ? [1, 0.80, 0.55] : q % 2 ? [0.55, 0.82, 1] : [0.85, 0.94, 1]; for (let k = -60; k < 340; k++) { const t = k / 280; H.add(eje(t, d), eje((k + 1) / 280, d), c, 0.50 * ss(-0.21, -0.02, t) * ss(1.21, 1.02, t), 0.006, 0, t + q * 0.05); } }
  return { granos: L.dar(), hebras: H.dar() };
}

/** All of it, in the nucleus: forty six territories of light. Built of spools near us; a cloud further away. Radius 1. */
function cromatina(n: number) {
  const r = azar(18), L = new Lista(400000), G = new Lista(60000), sem: { p: P3; c: C3 }[] = Array.from({ length: 46 }, (_, i) => { const d = esf(r), R = 0.88 * Math.cbrt(r()), t = i / 46; return { p: [d[0] * R, d[1] * R, d[2] * R], c: tono(tono(TUR, VIOLETA, (t * 3) % 1), i % 4 === 0 ? [1, 0.62, 0.50] : [0.45, 0.62, 1], 0.55 * r()) }; });
  const de = (p: P3) => { let m = 9, c = sem[0].c; for (const s of sem) { const d = Math.hypot(p[0] - s.p[0], p[1] - s.p[1], p[2] - s.p[2]); if (d < m) { m = d; c = s.c; } } return c; };
  for (let i = 0; i < 1500000 * n && L.n < 330000 * n; i++) {
    const d = esf(r), cerca = i % 3 === 0, R = cerca ? 0.004 * (0.98 / 0.004) ** r() : 0.97 * Math.cbrt(r()), p: P3 = [d[0] * R, d[1] * R, d[2] * R], e = cerca && R < 0.25 ? 34 : 9, q = Math.abs(fbm3(p[0] * e + 5, p[1] * e, p[2] * e + 9, 3) - 0.46); if (q > 0.030) continue;
    L.add(p[0], p[1], p[2], de(p), 0.24 + 0.8 * r() ** 9, 0.0001 + 0.0075 * Math.min(0.5, R), r(), R);
  }
  for (let i = 0; i < 42000 * n; i++) { const d = esf(r), R = 0.0042 + 0.32 * Math.sqrt(r()), p: P3 = [d[0] * R, d[1] * R, d[2] * R]; G.add(p[0], p[1], p[2], tono(de(p), [1, 1, 1], 0.45), 0.34 * (0.5 + r()), 0.0016, r(), R); }
  return { granos: L.dar(), carretes: G.dar() };
}
void gau; void mix;
export const ADN: Record<string, Mundo> = {
  adn: { hace: adn, partes: { granos: { tipo: 'granos', fina: true, mueve: 'float f = aS.y * 40.0; p += 0.012 * vec3(sin(uT * 3.0 + f), cos(uT * 2.7 + f * 1.7), sin(uT * 3.3 + f * 2.3)); k *= 0.75 + 2.2 * exp(-pow((position.z - uV) / 0.8, 2.0));' }, hebras: { tipo: 'hilos', mueve: 'k *= 0.8 + 2.2 * exp(-pow((p.z - uV) / 0.8, 2.0)); if (aS.z > 1.5 && aS.z < 2.5) k *= 0.5 + 0.5 * sin(uT * 2.0 + aS.y * 40.0);' } } },
  carrete: { hace: carrete, partes: { granos: { tipo: 'granos', fina: true, mueve: 'p *= 1.0 + 0.012 * sin(uT * 1.2 + aS.y * 6.0);' }, hebras: { tipo: 'hilos', mueve: 'k *= 0.75 + 1.6 * pow(0.5 + 0.5 * sin(aS.z * 9.0 - uT * 1.2), 8.0);' } } },
  cromatina: { hace: cromatina, partes: { granos: { tipo: 'granos', fina: true, mueve: 'float f = aS.y * 6.3; p += 0.004 * vec3(sin(uT * 0.5 + f), cos(uT * 0.4 + f), sin(uT * 0.3 + f * 2.0)); k *= ss(uV * 1.1, uV * 0.6, aS.z) * (0.8 + 0.7 * pow(0.5 + 0.5 * sin(uT * 0.8 - aS.z * 9.0), 6.0));' }, carretes: { tipo: 'arboles', mapa: 'fCarrete', lejos: [0.6, 0.85, 1], mueve: 'k *= ss(uV * 1.1, uV * 0.6, aS.z);' } } },
};
