import { clamp, smoothstep } from './math';

/** The small arithmetic of the script: values that go up and down by beat. */
export const ss = smoothstep;
export const r = (a: number, b: number, x: number) => clamp((x - a) / (b - a), 0, 1);
/** Up at a…b, down at c…d. */
export const entre = (a: number, b: number, c: number, d: number, x: number) => ss(a, b, x) * (1 - ss(c, d, x));
export const mez = (a: number, b: number, k: number) => a + (b - a) * k;
/** Through values by beat, smoothly. */
export const curva = (x: number, ...p: [number, number][]) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) return mez(p[i - 1][1], p[i][1], ss(p[i - 1][0], p[i][0], x)); return p[p.length - 1][1]; };
export const late = (t: number, k = 1.35) => 0.92 + 0.16 * Math.sin(t * k);

