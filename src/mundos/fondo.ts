import { azar, esf, gau, Hebras, Lista, MARFIL, mix, ORO, ROJO, rui, ss, tono, TUR, VIOLETA, type C3, type Mundo, type P3 } from './lista';

/** The bottom: what nobody has seen, and the edge of the seen. */
const FUEGO: C3 = [1, 0.36, 0.18];

/** The fall: rings of light, the same at every size, and streaks between them. uV: how deep. */
function pozo() {
  const r = azar(3), H = new Hebras();
  for (let k = 0; k < 16; k++) { const R = 1, tx = gau(r) * 0.10, ty = gau(r) * 0.10, h = (k + 0.5) / 16, f0 = r() * 6; H.curva((t) => { const a = t * 6.2832 + f0; return [Math.cos(a) * R, Math.sin(a) * R, Math.cos(a) * tx + Math.sin(a) * ty]; }, 180, k % 4 ? MARFIL : TUR, k % 4 ? 0.22 : 0.5, 0.002, h); for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.2832, q = i % 6 ? 1.03 : 1.08; H.add([Math.cos(a), Math.sin(a), 0], [Math.cos(a) * q, Math.sin(a) * q, 0], MARFIL, 0.25, 0.002, h); } }
  for (let i = 0; i < 1400; i++) { const d = esf(r); H.add([d[0], d[1], d[2] * 0.7], [d[0] * 1.10, d[1] * 1.10, d[2] * 0.77], tono(TUR, VIOLETA, r()), 0.35 * r() ** 2, 0.0025, r()); }
  return { hebras: H.dar() };
}

/** Space, boiling: a cloth whose weave folds, swells and bursts. */
const ESPUMA = /* glsl */ `
  float bulto(vec2 q) { return n3(vec3(q * 0.9, uT * 0.22)) * 1.5 + n3(vec3(q * 2.3 + 7.0, uT * 0.42)) * 0.62 + n3(vec3(q * 5.2 + 3.0, uT * 0.8)) * 0.24 - 1.0; }
  vec3 tela(vec3 p) { vec2 q = p.xz; float h = bulto(q), v = uV; vec2 w = vec2(n3(vec3(q * 1.7, 3.0 + uT * 0.3)), n3(vec3(q * 1.7 + 9.0, uT * 0.3))) - 0.5; p.xz += w * 0.42 * v; float pico = ss(0.10, 0.75, h); p.y += h * v * (0.7 + 0.9 * pico); return p; }
`;
function espuma() {
  const r = azar(4), H = new Hebras(), S = new Hebras(), L = new Lista(), n = 170, a = 7;
  for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) { const u = (i / n) * 2 - 1, v0 = (j / n) * 2 - 1, v1 = ((j + 1) / n) * 2 - 1, l = 0.36 * ss(1.0, 0.45, Math.hypot(u, v0)); if (l < 0.01) continue; H.add([u * a, 0, v0 * a], [u * a, 0, v1 * a], MARFIL, l, 0.004); H.add([v0 * a, 0, u * a], [v1 * a, 0, u * a], MARFIL, l, 0.004); }
  // strings: closed loops that ring (perhaps)
  for (let k = 0; k < 46; k++) { const R = 0.10 + 0.22 * r(), A = r() * 6.3, h = r(), x = gau(r) * 1.5, z = gau(r) * 1.5, y = 0.1 + r() * 1.5, e = esf(r), u: P3 = Math.abs(e[1]) < 0.9 ? [e[2], 0, -e[0]] : [1, 0, 0], m = Math.hypot(...u); u[0] /= m; u[2] /= m; const w: P3 = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]]; const P = (t: number): P3 => { const c = Math.cos(t * 6.2832 + A) * R, s = Math.sin(t * 6.2832 + A) * R; return [x + u[0] * c + w[0] * s, y + u[1] * c + w[1] * s, z + u[2] * c + w[2] * s]; }; for (let i = 0; i < 72; i++) S.add(P(i / 72), P((i + 1) / 72), k % 5 ? FUEGO : ORO, 0.62, 0.004, h, i / 72, k); }
  // bubbles that come up and burst
  for (let k = 0; k < 130; k++) { const h = r(), x = gau(r) * 2.2, z = gau(r) * 2.2, m = 520; for (let i = 0; i < m; i++) { const d = esf(r); L.add(d[0], d[1], d[2], tono(MARFIL, k % 6 ? TUR : FUEGO, 0.3 + 0.5 * r()), 0.30 + 0.5 * r() ** 6, 0.007, h, x, z); } }
  for (let i = 0; i < 40000; i++) L.add(gau(r) * 3, gau(r) * 1.3 + 0.4, gau(r) * 3, r() < 0.04 ? FUEGO : MARFIL, 0.16 + 0.7 * r() ** 10, 0.005, r() + 2, 0, 0);
  return { hebras: H.dar(), cuerdas: S.dar(), granos: L.dar() };
}

/** Three forces that were one: three curtains that come apart. uV: how far. */
function union() {
  const r = azar(6), H = new Hebras(), L = new Lista(), COL: C3[] = [[1, 0.42, 0.30], [0.40, 0.66, 1], [0.45, 1, 0.78]];
  for (let i = 0; i < 2700; i++) { const j = i % 3, a = r(), n = 30, s = gau(r); for (let k = 0; k < n; k++) { const P = (t: number): P3 => [t, a, s]; H.add(P(k / n), P((k + 1) / n), COL[j], 0.20 + 0.5 * r() ** 9, 0.006, r(), j, k / n + r() * 0.01); } }
  for (let i = 0; i < 110000; i++) L.add(r(), r(), gau(r), COL[i % 3], 0.22 + 0.8 * r() ** 10, 0.010, r(), i % 3);
  return { hebras: H.dar(), granos: L.dar() };
}
const UNION = /* glsl */ `{ float t = p.x, a = p.y - 0.5, s = p.z, j = aS.z, f = j * 2.0944 + 0.5 + 0.10 * uT, ab = ss(0.16, 1.0, t) * uV; float R = 0.10 + 0.10 * ss(0.3, 0.0, t) + 5.4 * ab * ab; vec2 d = vec2(cos(f + ab * 0.9), sin(f + ab * 0.9)), e = vec2(-d.y, d.x);
  float on = sin(t * 9.0 + a * 7.0 + uT * 0.5 + j * 2.0) * 0.30 * ab; p = vec3(d * (R * (0.75 + 0.5 * abs(a)) + on + s * 0.05 * (0.3 + ab * 3.0)) + e * a * (0.25 + 6.5 * ab), -9.0 + 19.0 * t); col = mix(vec3(1.0, 0.95, 0.86), col, ss(0.05, 0.45, ab + 0.35 * uV * t)); k *= ss(0.0, 0.04, t) * ss(1.0, 0.86, t) * (0.6 + 0.9 * pow(0.5 + 0.5 * sin(t * 22.0 - uT * 2.2 + aS.y * 6.3), 4.0)); }`;

/** The desert: dunes to the horizon, and the numbers, standing like gates. */
export const PASO = 11, PUERTAS = 14, OJO = 4.0;
const duna = (x: number, z: number) => { const c = (a: number) => { const n = 1 - Math.abs(2 * a - 1); return n * n; }; return 1.7 * c(rui(x * 0.10 + 0.5 * rui(x * 0.05, z * 0.05) + 3, z * 0.055)) + 0.5 * c(rui(x * 0.27, z * 0.16 + 5)) - 1.0; };
function desierto(n: number) {
  const r = azar(7), L = new Lista(300000), N = new Lista(120000), H = new Hebras(), lar = PASO * (PUERTAS + 2);
  for (let i = 0; i < 330000 * n; i++) { const z = 18 - (lar + 70) * r(), w = 26 + 0.25 * Math.max(0, -z - 100), x = (r() * 2 - 1) * w, h = duna(x, z), a = duna(x + 0.15, z) - h, l = ss(-0.05, 0.09, -a), cr = ss(0.02, 0.0, Math.abs(a)) * ss(0.2, 1.0, h); L.add(x, h, z, tono([0.55, 0.62, 0.9], ORO, l), (0.06 + 0.42 * l + 0.5 * cr) * ss(1, 0.6, Math.abs(x) / w), 0.022, r()); }
  for (let i = 0; i < 1500; i++) { const x = gau(r) * 40, y = 0.2 + 9 * r() ** 2.5, z = -lar - 40; H.add([x - 14 * r() - 3, y, z], [x + 14 * r() + 3, y, z], tono(ORO, [1, 0.6, 0.55], r()), 0.10 * Math.exp(-y * 0.3), 0.05); }
  const cv = new OffscreenCanvas(900, 420), g = cv.getContext('2d', { willReadFrequently: true })!; g.textBaseline = 'alphabetic';
  for (let k = 0; k < PUERTAS; k++) {
    g.clearRect(0, 0, 900, 420); g.fillStyle = '#fff'; g.font = '320px "Instrument Serif", Georgia, serif'; g.fillText('10', 60, 360); const w1 = g.measureText('1').width, w0 = g.measureText('0').width, w = w1 + w0; g.font = '150px "Instrument Serif", Georgia, serif'; g.fillText(`−${31 - k}`, 64 + w, 215);
    const d = g.getImageData(0, 0, 900, 420).data, cx = 60 + w1 + w0 / 2, cy = 360 - 104, E = 0.032, on = (x: number, y: number) => d[(Math.round(y) * 900 + Math.round(x)) * 4 + 3] > 128; let m = 0;
    for (let i = 0; i < 90000 && m < 7000; i++) { const x = 5 + r() * 885, y = 10 + r() * 400; if (!on(x, y)) continue; const borde = !(on(x - 4, y) && on(x + 4, y) && on(x, y - 4) && on(x, y + 4)); if (!borde && r() < 0.72) continue; m++; N.add((x - cx) * E, (cy - y) * E + OJO, -PASO * (k + 1) + gau(r) * 0.02, borde ? [1, 0.93, 0.80] : [0.75, 0.85, 1], borde ? 0.75 : 0.25, 0.026, r(), k); }
  }
  return { granos: L.dar(), hebras: H.dar(), numeros: N.dar() };
}

/** Two protons meet. uV: seconds since (before: negative). */
function choque() {
  const r = azar(9), H = new Hebras(), D = new Hebras(), T = new Hebras(), L = new Lista(), J: P3[] = [[0.75, 0.55, 0.25], [-0.70, -0.62, -0.20]];
  for (let k = 0; k < 460; k++) {
    const jet = k < 130; let d = esf(r); d = [d[0], d[1], d[2] * 0.9]; if (jet) { const j = J[k % 2]; d = [j[0] + gau(r) * 0.15, j[1] + gau(r) * 0.15, j[2] + gau(r) * 0.15]; } const m = Math.hypot(...d); d = [d[0] / m, d[1] / m, d[2] / m];
    const muon = !jet && r() < 0.03, cur = muon ? 0.01 : (r() - 0.5) * (jet ? 0.10 : r() < 0.4 ? 1.6 : 0.45), largo = muon ? 5.5 : jet ? 2.2 + 1.2 * r() : 1.2 + 1.7 * r(), c: C3 = jet ? tono(FUEGO, ORO, r()) : muon ? ROJO : tono([0.45, 0.78, 1], [0.6, 1, 0.85], r()), a0 = Math.atan2(d[1], d[0]), s = Math.hypot(d[0], d[1]), n = Math.abs(cur) > 0.3 ? 40 : 18;
    // (a circle seen along the field, stretched along the beam)
    const P = (t: number): P3 => { const l = t * largo, w = cur * 1.6; return Math.abs(w) < 1e-3 ? [d[0] * l, d[1] * l, d[2] * l] : [(s / w) * (Math.sin(a0 + w * l) - Math.sin(a0)), (s / w) * (-Math.cos(a0 + w * l) + Math.cos(a0)), d[2] * l]; };
    for (let i = 0; i < n; i++) H.add(P(i / n), P((i + 1) / n), c, (jet ? 0.42 : muon ? 0.9 : 0.34) * (0.6 + 0.6 * r()), muon ? 0.009 : 0.005, r(), (i / n) * largo, (i / n) * largo);
  }
  const cil = (R: number, an: number, du: number, l: number) => { for (let k = 0; k < an; k++) { const z = -4.5 + (9 * k) / (an - 1); D.curva((t) => [Math.cos(t * 6.2832) * R, Math.sin(t * 6.2832) * R, z], 96, MARFIL, l, 0.004, 0, R); } for (let k = 0; k < du; k++) { const a = (k / du) * 6.2832; D.add([Math.cos(a) * R, Math.sin(a) * R, -4.5], [Math.cos(a) * R, Math.sin(a) * R, 4.5], MARFIL, l * 0.7, 0.004, 0, R); } };
  for (const R of [0.35, 0.6, 0.85, 1.1, 1.4]) cil(R, 7, 0, 0.10); for (const R of [2.0, 2.75]) cil(R, 13, 48, 0.12); for (const R of [3.5, 4.3]) cil(R, 9, 16, 0.10); for (let k = 0; k < 48; k++) for (const z of [-4.5, -1.5, 1.5, 4.5]) { const a = (k / 48) * 6.2832; D.add([Math.cos(a) * 2, Math.sin(a) * 2, z], [Math.cos(a) * 2.75, Math.sin(a) * 2.75, z], MARFIL, 0.10, 0.004, 0, 2.4); }
  // the towers that measure the energy
  for (let i = 0; i < 1500; i++) { const jet = i < 520, j = J[i % 2], a = jet ? Math.atan2(j[1], j[0]) + gau(r) * 0.20 : r() * 6.2832, z = jet ? j[2] * 2.4 + gau(r) * 0.45 : (r() * 2 - 1) * 4.2, e = jet ? 0.3 + 1.1 * r() ** 2 : 0.05 + 0.35 * r() ** 4, c = Math.cos(a), s = Math.sin(a); T.add([c * 2.02, s * 2.02, z], [c * (2.02 + e), s * (2.02 + e), z], jet ? tono(FUEGO, ORO, r()) : [0.45, 0.8, 1], jet ? 0.62 : 0.4, 0.035, r(), 2.0); }
  for (let i = 0; i < 9000; i++) L.add(gau(r) * 0.035, gau(r) * 0.035, gau(r) * 0.55, i % 2 ? [1, 0.75, 0.5] : [0.7, 0.85, 1], 0.5, 0.012, r(), i % 2 ? 1 : -1, 1);
  for (let i = 0; i < 70000; i++) { const d = esf(r), v = r() ** 0.6; L.add(d[0], d[1], d[2] * 0.9, tono(ORO, r() < 0.5 ? FUEGO : [0.5, 0.8, 1], r()), 0.35 + 0.9 * r() ** 6, 0.010, r(), v, 2); }
  return { haces: L.dar(), trazas: H.dar(), detector: D.dar(), torres: T.dar() };
}
void mix;
export const FONDO: Record<string, Mundo> = {
  pozo: { hace: pozo, partes: { hebras: { tipo: 'hilos', mueve: 'float f = fract(aS.y - uV), e = 0.05 * exp(f * 6.4); p *= e; float an = (aS.y * 9.0 + uT * 0.12); p.xy = mat2(cos(an), -sin(an), sin(an), cos(an)) * p.xy; k *= ss(0.0, 0.3, f) * ss(1.0, 0.8, f);' } } },
  espuma: { hace: espuma, partes: {
    hebras: { tipo: 'hilos', antes: ESPUMA, mueve: 'p = tela(p); float h = p.y; k *= 0.45 + 1.8 * ss(0.1, 1.1, h); col = mix(col, vec3(1.0, 0.52, 0.30), ss(0.55, 1.5, h) * 0.8);' },
    cuerdas: { tipo: 'hilos', mueve: 'float t = (aS.z + fin / 72.0) * TAU, n = 2.0 + floor(aS.y * 4.0); vec3 c = vec3(aS.w); float w = 0.16 * sin(n * t) * sin(uT * (3.0 + 4.0 * aS.y) + aS.y * 20.0); p.y += w * 0.30 + 0.10 * sin(uT * 0.4 + aS.y * 30.0); p.x += w * 0.22 * cos(t); k *= uW * (0.6 + 1.0 * abs(w) * 6.0);' },
    granos: { tipo: 'granos', mueve: 'if (aS.y < 1.5) { float f = fract(uT * (0.05 + 0.06 * aS.y) + aS.y * 7.0), R = 0.05 + 0.22 * ss(0.0, 0.8, f), pum = ss(0.86, 1.0, f); p = vec3(aS.z, -0.5 + 1.9 * f, aS.w) + position * (R + pum * 0.35); k *= ss(0.0, 0.2, f) * (1.0 - pum) * (1.0 + 3.0 * ss(0.8, 0.88, f)) * uV; } else { p += 0.2 * flujo(position * 0.7 + uT * 0.15); k *= uV; }' } } },
  union: { hace: union, partes: { hebras: { tipo: 'hilos', mueve: UNION }, granos: { tipo: 'granos', mueve: `p.x = fract(p.x + uT * 0.03 * (0.4 + aS.y)); ${UNION}` } } },
  desierto: { hace: desierto, partes: { granos: { tipo: 'granos', fina: true }, hebras: { tipo: 'hilos', mueve: 'k *= uV;' }, numeros: { tipo: 'granos', mueve: 'float d = uQ.x - position.z; k *= ss(46.0, 20.0, d) * (1.0 + 2.0 * ss(6.0, 0.0, abs(d))) * ss(-3.0, 0.5, d); p.xy += (vec2(aS.y, fract(aS.y * 7.0)) - 0.5) * 3.0 * ss(0.8, -3.0, d);' } } },
  choque: { hace: choque, partes: {
    haces: { tipo: 'granos', mueve: 'if (aS.w < 1.5) { p.z += aS.z * max(0.0, -uV) * 5.5; k *= step(uV, 0.0) * 1.5; } else { p *= 0.02 + 5.2 * (1.0 - exp(-max(uV, 0.0) * 1.1 * aS.z)); k *= step(0.0, uV) * exp(-uV * 1.1) * 1.6; }' },
    trazas: { tipo: 'hilos', mueve: 'float o = aS.z + 0.05 * fin, h = uV * 2.6; k *= step(0.0, uV) * ss(h, h - 0.06, o) * (0.55 + 3.0 * exp(-(h - o) * 2.2));', pulso: 0.5 },
    detector: { tipo: 'hilos', mueve: 'float h = uV * 2.6; k *= uW * (0.75 + step(0.0, uV) * 6.0 * exp(-pow((h - aS.z) * 1.6, 2.0)));' },
    torres: { tipo: 'hilos', mueve: 'float x = ss(0.75, 1.5, uV - 0.1 * aS.y); if (fin > 0.5) p.xy = normalize(p.xy) * mix(2.02, length(p.xy), x); k *= x * (0.6 + 1.6 * exp(-(uV - 0.8) * 1.2));' } } },
};
