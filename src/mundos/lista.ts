import type { Datos, Parte } from '../motor/luz';

/** Writing worlds: lists of grains and threads. This code runs in workers: no page, no canvas. */
export type C3 = [number, number, number];
export type P3 = [number, number, number];
/** A world: what makes its parts (n: the share of grains this machine takes, 1 on a computer) and how each part is drawn. */
export interface Mundo { hace: (n: number) => Record<string, Datos>; partes: Record<string, Parte> }

export const azar = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const gau = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r() * 0.99999)) * Math.cos(6.2832 * r());
export const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const tono = (a: C3, b: C3, t: number): C3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** A direction, evenly. */
export const esf = (r: () => number): P3 => { const a = r() * 2 - 1, f = r() * 6.283185, s = Math.sqrt(1 - a * a); return [s * Math.cos(f), a, s * Math.sin(f)]; };
export const NAR: C3 = [1, 0.62, 0.36], TUR: C3 = [0.50, 0.98, 0.95], VER: C3 = [0.55, 1, 0.52], ORO: C3 = [1, 0.84, 0.55], MARFIL: C3 = [0.97, 0.95, 0.89], AZUL: C3 = [0.50, 0.72, 1], ROSA: C3 = [1, 0.56, 0.72], ROJO: C3 = [1, 0.36, 0.26], VIOLETA: C3 = [0.72, 0.56, 1], BLANCO: C3 = [1, 1, 1];

const crece = <T extends Float32Array | Uint8Array>(a: T, n: number): T => { const b = new (a.constructor as new (n: number) => T)(n); b.set(a as never); return b; };
const oct = (v: number) => (v > 255 ? 255 : v);
/** Grains. Colours as the eye sees them (0 … 1), light 0 … 4; h: hash; orden, tipo: for the shader. */
export class Lista {
  n = 0; private cap: number; p: Float32Array; c: Uint8Array; s: Float32Array; q: Float32Array | null;
  constructor(cap = 65536, dos = false) { this.cap = cap; this.p = new Float32Array(cap * 3); this.c = new Uint8Array(cap * 4); this.s = new Float32Array(cap * 4); this.q = dos ? new Float32Array(cap * 3) : null; }
  add(x: number, y: number, z: number, c: C3, luz: number, tam: number, h: number, orden = 0, tipo = 0, x2 = x, y2 = y, z2 = z) {
    if (this.n === this.cap) { this.cap *= 2; this.p = crece(this.p, this.cap * 3); this.c = crece(this.c, this.cap * 4); this.s = crece(this.s, this.cap * 4); if (this.q) this.q = crece(this.q, this.cap * 3); }
    const i = this.n++, a = i * 3, b = i * 4; this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.c[b] = oct(c[0] * 255); this.c[b + 1] = oct(c[1] * 255); this.c[b + 2] = oct(c[2] * 255); this.c[b + 3] = oct(luz * 63.75);
    this.s[b] = tam; this.s[b + 1] = h; this.s[b + 2] = orden; this.s[b + 3] = tipo; if (this.q) { this.q[a] = x2; this.q[a + 1] = y2; this.q[a + 2] = z2; }
  }
  dar(): Datos { const n = this.n; return { p: this.p.slice(0, n * 3), c: this.c.slice(0, n * 4), s: this.s.slice(0, n * 4), ...(this.q ? { p2: this.q.slice(0, n * 3) } : {}) }; }
}
/** Threads: from a to b; ancho: how wide (world). */
export class Hebras {
  n = 0; private cap = 8192; a = new Float32Array(8192 * 3); b = new Float32Array(8192 * 3); c = new Uint8Array(8192 * 4); s = new Float32Array(8192 * 4);
  add(a: ArrayLike<number>, b: ArrayLike<number>, c: C3, luz: number, ancho: number, h = 0, orden = 0, largo = 0) {
    if (this.n === this.cap) { this.cap *= 2; this.a = crece(this.a, this.cap * 3); this.b = crece(this.b, this.cap * 3); this.c = crece(this.c, this.cap * 4); this.s = crece(this.s, this.cap * 4); }
    const i = this.n++, u = i * 3, v = i * 4; for (let k = 0; k < 3; k++) { this.a[u + k] = a[k]; this.b[u + k] = b[k]; this.c[v + k] = oct(c[k] * 255); } this.c[v + 3] = oct(luz * 63.75); this.s[v] = ancho; this.s[v + 1] = h; this.s[v + 2] = orden; this.s[v + 3] = largo;
  }
  /** A line through n + 1 points of f(0 … 1). */
  curva(f: (t: number) => P3, n: number, c: C3, luz: number | ((t: number) => number), ancho: number | ((t: number) => number), h = 0, orden: number | ((t: number) => number) = 0) {
    let l = 0, a = f(0); for (let i = 0; i < n; i++) { const b = f((i + 1) / n), t = (i + 0.5) / n; this.add(a, b, c, typeof luz === 'number' ? luz : luz(t), typeof ancho === 'number' ? ancho : ancho(t), h, typeof orden === 'number' ? orden : orden(t), l); l += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); a = b; }
  }
  /** A box, by its edges. */
  caja(c: P3, m: P3, col: C3, luz: number, ancho: number, orden = 0) { for (let e = 0; e < 3; e++) for (const u of [-1, 1]) for (const v of [-1, 1]) { const a: P3 = [...c], b: P3 = [...c], f = (e + 1) % 3, g = (e + 2) % 3; a[f] += u * m[f]; b[f] += u * m[f]; a[g] += v * m[g]; b[g] += v * m[g]; a[e] -= m[e]; b[e] += m[e]; this.add(a, b, col, luz, ancho, 0, orden); } }
  dar(): Datos { const n = this.n; return { a: this.a.slice(0, n * 3), b: this.b.slice(0, n * 3), c: this.c.slice(0, n * 4), s: this.s.slice(0, n * 4) }; }
}
/** A black ball, to hide what is behind it. */
export const bolaNegra = (R = 1, n = 48, ey = 1): Datos => { const p: number[] = [], i: number[] = []; for (let a = 0; a <= n; a++) for (let b = 0; b <= n * 2; b++) { const f = (a / n) * Math.PI, g = (b / n) * Math.PI; p.push(R * Math.sin(f) * Math.cos(g), R * ey * Math.cos(f), R * Math.sin(f) * Math.sin(g)); if (a < n && b < n * 2) { const k = a * (n * 2 + 1) + b; i.push(k, k + 1, k + n * 2 + 1, k + 1, k + n * 2 + 2, k + n * 2 + 1); } } return { p: new Float32Array(p), i: new Uint32Array(i) }; };

// Noise.
export const hash = (x: number, y: number) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const rui = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
export const rui3 = (x: number, y: number, z: number) => { const k = Math.floor(z); let f = z - k; f = f * f * (3 - 2 * f); return mix(rui(x + k * 37.13, y + k * 17.7), rui(x + (k + 1) * 37.13, y + (k + 1) * 17.7), f); };
export const fbm3 = (x: number, y: number, z: number, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * rui3(x, y, z); a *= 0.5; x = x * 2.03 + 3.1; y = y * 2.03 + 7.7; z = z * 2.03 + 1.3; } return s; };
export const cresta = (x: number, y: number) => { let a = 0, m = 0.55, w = 1; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(2 * rui(x, y) - 1); n *= n * w; a += n * m; w = Math.min(1, n * 1.7); m *= 0.5; const X = x * 1.62 - y * 1.18 + 7.3; y = x * 1.18 + y * 1.62 + 3.1; x = X; } return a; };
