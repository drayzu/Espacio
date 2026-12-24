// Frames of the hologram test, in a sheet: node tools/prueba.mjs capturas/x.jpg 1,2,3 cols width
import { writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { execFileSync } from 'node:child_process'; import { abrir } from './cromo.mjs';
const [sal, ts, cols = 4, ancho = 640] = process.argv.slice(2), [w, h] = (process.env.CAP ?? '1600x900').split('x').map(Number), c = await abrir({ port: Number(process.env.PUERTO ?? 9361), w, h });
await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
await c.ir(`prueba.html?debug&cap=${w}x${h}&t=0`, 300); if (process.env.N) console.log(JSON.stringify(await c.evaluar('viaje.n'))); await c.evaluar('document.fonts.ready.then(()=>1)');
const d = mkdtempSync(join(tmpdir(), 'holo-')), l = ts.split(',').map(Number); let i = 0;
for (const t of l) { await c.evaluar(`viaje.cuadro(${t}, ${t} + 10)`); writeFileSync(join(d, `${String(i++).padStart(3, '0')}.jpg`), await c.foto(92)); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(d, '%03d.jpg'), '-vf', `scale=${ancho}:-2,tile=${cols}x${Math.ceil(l.length / cols)}:padding=4`, '-frames:v', '1', '-q:v', '2', sal]);
process.exit((await c.cerrar()) ? 1 : 0);
