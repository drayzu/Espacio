/** The stars near us: distance (light-years), right ascension (h), declination (°), colour, light (Suns). Alpha Centauri A and B, Proxima, … */
const D: [number, number, number, number, number][] = [
  [4.37, 14.66, -60.83, 0xfff4e0, 1.5], [4.371, 14.661, -60.84, 0xffd2a0, 0.5], [4.24, 14.5, -62.68, 0xff6040, 0.0017], [5.96, 17.96, 4.69, 0xff6a40, 0.0035], [7.86, 10.94, 7.01, 0xff5a3a, 0.001], [8.31, 11.06, 35.97, 0xff7a4a, 0.02], [8.6, 6.75, -16.72, 0xcfe0ff, 25],
  [8.73, 1.65, -17.95, 0xff5a3a, 0.001], [9.69, 18.83, -23.84, 0xff6040, 0.004], [10.3, 23.7, 44.17, 0xff5a3a, 0.002], [10.5, 3.55, -9.46, 0xffc080, 0.34], [10.7, 23.1, -35.85, 0xff8050, 0.03], [11.0, 11.8, 0.8, 0xff6040, 0.004], [11.1, 22.65, -15.3, 0xff5a3a, 0.002], [11.4, 7.66, 5.22, 0xfff6e8, 7],
  [11.4, 21.12, 38.75, 0xffb070, 0.15], [11.5, 18.71, 59.63, 0xff6a40, 0.03], [11.6, 0.3, 44.02, 0xff6a40, 0.006], [11.8, 22.05, -56.79, 0xffb070, 0.22], [11.9, 1.73, -15.94, 0xffe8b0, 0.52], [12.0, 3.6, -44.51, 0xff5030, 0.001], [12.2, 7.46, 5.23, 0xff6040, 0.01], [12.5, 2.89, 16.88, 0xff4a30, 0.0007], [12.8, 5.19, -45.02, 0xff7040, 0.012],
  [12.9, 21.29, -38.87, 0xff7a4a, 0.07], [13.1, 22.47, 57.7, 0xff6040, 0.01], [16.7, 19.85, 8.87, 0xf0f4ff, 10.6], [25.0, 18.62, 38.78, 0xd8e4ff, 40], [25.1, 22.96, -29.62, 0xe8eeff, 16.6], [33.8, 7.76, 28.03, 0xffc890, 43], [36.7, 14.26, 19.18, 0xffb878, 170],
];
/** x, y, z (units of 10¹⁷ m), colour, light. */
export const VECINAS = D.map(([d, a, s, c, l]) => { const A = (a / 12) * Math.PI, S = (s / 180) * Math.PI, R = d * 0.09461; return [R * Math.cos(S) * Math.cos(A), R * Math.sin(S), -R * Math.cos(S) * Math.sin(A), c, l] as [number, number, number, number, number]; });
const n = (x: number) => x.toFixed(4);
export const VECINAS_GLSL = `const vec4 VE[${D.length}] = vec4[${D.length}](${VECINAS.map(([x, y, z, , l]) => `vec4(${n(x)}, ${n(y)}, ${n(z)}, ${n(0.010 + 0.0075 * (Math.log10(l) + 3))})`).join(', ')}); const vec3 VC[${D.length}] = vec3[${D.length}](${VECINAS.map(([, , , c]) => `vec3(${n((c >> 16) / 255)}, ${n(((c >> 8) & 255) / 255)}, ${n((c & 255) / 255)})`).join(', ')});`;
