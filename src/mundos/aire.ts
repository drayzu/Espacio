import type { Datos } from '../motor/luz';
import { azar, esf, gau, Lista, tono, type C3 } from './lista';

/** What is not a place: the night, and the dust that goes by at every size, so the climb is felt. */
export function cielo(): Datos {
  const r = azar(99), L = new Lista(40000), via = [0.80, 0.50, 0.20], n = Math.hypot(...via); for (let i = 0; i < 3; i++) via[i] /= n;
  const cen = [-0.45, 0.35, 0.82], m = Math.hypot(...cen);
  for (let i = 0; i < 40000; i++) {
    let v = esf(r); const banda = i > 9000;
    if (banda) { const b = v[0] * via[0] + v[1] * via[1] + v[2] * via[2], k = b * (1 - 0.26 * r() ** 1.4) + gau(r) * 0.02; v = [v[0] - k * via[0], v[1] - k * via[1], v[2] - k * via[2]]; const h = Math.hypot(...v); v = [v[0] / h, v[1] / h, v[2] / h]; if (r() > 0.45 + 0.55 * ((v[0] * cen[0] + v[1] * cen[1] + v[2] * cen[2]) / m)) continue; }
    const t = r(), c: C3 = t < 0.3 ? [1, 0.86, 0.72] : tono([0.72, 0.84, 1], [1, 1, 1], r()); L.add(v[0], v[1], v[2], c, banda ? 0.10 + 0.14 * r() : 0.22 + 2.6 * r() ** 14, 0.0004 + 0.0011 * r() ** 20, r());
  }
  return L.dar();
}
export function polvo(): Datos {
  const r = azar(98), L = new Lista(3000);
  for (let i = 0; i < 2600; i++) { const v = esf(r); L.add(v[0], v[1], v[2], r() < 0.5 ? [0.7, 1, 0.9] : [1, 0.86, 0.66], 0.10 + 0.5 * r() ** 6, 0.0016 + 0.003 * r() ** 4, r()); }
  return L.dar();
}
/** One light, for what is only a light. */
export const foco = (): Record<string, Datos> => { const L = new Lista(4); L.add(0, 0, 0, [1, 0.86, 0.80], 2.4, 1, 0.5, 0, 0.7); return { luz: L.dar() }; };
