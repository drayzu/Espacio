// Listens to the score without ears: renders it and measures it, every five seconds.
//   node tools/oir.mjs 1/4     (one part of four; they can run at once)
// Says how loud each stretch is, how high the peaks get, and how much of it is held bass (under 90 Hz).
import { abrir } from './cromo.mjs';
import { readFileSync } from 'node:fs';
const [n, de] = (process.argv[2] ?? '1/1').split('/').map(Number);
const c = await abrir({ port: 9800 + n });
await c.ir('index.html?debug&cap=320x180&n=2000', 300);
await c.evaluar('viaje.listo()'); await c.evaluar('viaje.grabar()');
const T = await c.evaluar('viaje.total'), a = (T / de) * (n - 1), b = (T / de) * n;
await c.evaluar(`viaje.sonar(${a}, ${b}, 'p${n}')`);
const f = readFileSync(`capturas/sonido/p${n}.wav`);
let p = 12, fmt; while (f.toString('ascii', p, p + 4) !== 'data') { if (f.toString('ascii', p, p + 4) === 'fmt ') fmt = p + 8; p += 8 + f.readUInt32LE(p + 4); }
const ch = f.readUInt16LE(fmt + 2), sr = f.readUInt32LE(fmt + 4), bits = f.readUInt16LE(fmt + 14), tag = f.readUInt16LE(fmt), by = bits / 8, N = Math.floor((f.length - p - 8) / by / ch);
const val = (i) => { const o = p + 8 + i * ch * by; return tag === 3 ? f.readFloatLE(o) : bits === 16 ? f.readInt16LE(o) / 32768 : f.readIntLE(o, by) / 2 ** (bits - 1); };
const k = 1 - Math.exp((-2 * Math.PI * 90) / sr), W = sr * 5; let l1 = 0, l2 = 0; const db = (x) => (20 * Math.log10(x + 1e-9)).toFixed(0);
const o = [];
for (let i = 0; i < N; i += W) { let s = 0, g = 0, m = 0; const z = Math.min(N, i + W); for (let j = i; j < z; j++) { const v = val(j); l1 += k * (v - l1); l2 += k * (l1 - l2); s += v * v; g += l2 * l2; m = Math.max(m, Math.abs(v)); } const w = z - i; o.push(`${(a + (i / sr) * 0.85).toFixed(0)}:${db(Math.sqrt(s / w))}/${db(m)}/${((100 * g) / (s + 1e-9)).toFixed(0)}%`); }
console.log(`beat:volumen/pico/grave · ${o.join('  ')}`);
process.exit((await c.cerrar()) ? 1 : 0);
