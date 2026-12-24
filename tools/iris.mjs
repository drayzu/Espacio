// Measures how far the iris must close along the journey, and writes src/cierres.ts.
//   node tools/iris.mjs 1/4   (one part; leaves capturas/iris-1.json)      node tools/iris.mjs junta
import { readFileSync, writeFileSync } from 'node:fs';
const PASO = 0.2, a0 = process.argv[2] ?? 'junta';
if (a0 === 'junta') {
  const S = [1, 2, 3, 4].flatMap((n) => JSON.parse(readFileSync(`capturas/iris-${n}.json`, 'utf8'))).sort((a, b) => a[0] - b[0]), L = S.map(([, v]) => Math.log(v));
  // It begins to close a little before, and opens slowly.
  const M = L.map((_, i) => Math.min(...L.slice(Math.max(0, i - 1), i + 2))), G = M.map((_, i) => { let s = 0, w = 0; for (let j = -3; j <= 3; j++) if (M[i + j] !== undefined) { const p = Math.exp(-(j * j) / 3); s += p * M[i + j]; w += p; } return Math.min(s / w, L[i]); });
  const T = S.map(([b], i) => [b, Math.max(0.005, Math.exp(G[i]))]).filter(([, v], i, x) => v < 0.985 || (x[i - 1]?.[1] ?? 1) < 0.985 || (x[i + 1]?.[1] ?? 1) < 0.985);
  const K = [[0, 1], ...T.map(([b, v]) => [+b.toFixed(1), v > 0.985 ? 1 : +v.toFixed(3)]), [S.at(-1)[0] + 1, 1]];
  writeFileSync('src/cierres.ts', `/** beat, how open. Written by tools/iris.mjs. */\nexport const CIERRES: [number, number][] = ${JSON.stringify(K)};\n`); console.log(K.length, 'claves; el más cerrado', Math.min(...K.map((k) => k[1])));
} else {
  const { abrir } = await import('./cromo.mjs'), [n, de] = a0.split('/').map(Number), c = await abrir({ port: 9740 + n });
  await c.ir('index.html?debug&cap=960x540', 200); await c.evaluar('viaje.listo()'); await c.evaluar('viaje.grabar()'); const total = await c.evaluar('viaje.total');
  const i0 = Math.round((total / de) * (n - 1) / PASO), i1 = Math.round((total / de) * n / PASO);
  const S = await c.evaluar(`(async () => { const o = []; let h = -9; for (let i = ${i0}; i < ${i1}; i++) { const b = i * ${PASO}; if (b > h) { h = b + 4; await viaje.trae([b, b + 1, b + 2, b + 3, b + 4]); } o.push([b, viaje.cierre(b)]); } return o; })()`);
  writeFileSync(`capturas/iris-${n}.json`, JSON.stringify(S)); console.log(n, S.length, S.filter((s) => s[1] < 1).length); process.exit((await c.cerrar()) ? 1 : 0);
}
