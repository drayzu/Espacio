// A contact sheet without a window (headless Chrome with the GPU) against the dev server.
//   node tools/hoja.mjs <out.jpg> <from> <to> <step> [cols] [width] [extra query] [nowords]
//   node tools/hoja.mjs <out.jpg> <b1,b2,b3> - - [cols] [width] [extra query] [nowords]
// `out` is inside docs/ or capturas/. PUERTO: Chrome's debugging port, so several can run at once.
import { abrir } from './cromo.mjs';
const [out, a, b, paso, cols = 4, w = 480, q = '', sin = ''] = process.argv.slice(2);
const beats = a.includes(',') || b === '-' ? a.split(',').map(Number) : Array.from({ length: Math.floor((b - a) / paso + 1e-6) + 1 }, (_, i) => +(Number(a) + i * paso).toFixed(3));
const c = await abrir({ port: Number(process.env.PUERTO ?? 9361) });
await c.ir(`index.html?debug&cap=${process.env.CAP ?? '1600x900'}${q ? '&' + q : ''}`, 500);
console.log(await c.evaluar(`viaje.hoja(${JSON.stringify(out)}, ${JSON.stringify(beats)}, ${cols}, ${w}, ${!sin})`), out);
process.exit((await c.cerrar()) ? 1 : 0);
