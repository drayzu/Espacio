// A contact sheet of the published version (its page is DOM + canvas): node tools/hoy.mjs out.jpg from to step cols width
import { abrir } from './cromo.mjs'; import { writeFileSync, mkdirSync, rmSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const [out, a, b, s, cols = 8, w = 320] = process.argv.slice(2); const P = Number(process.env.PUERTO ?? 9361);
const c = await abrir({ port: P }); await c.ir('index.html?debug&lang=es', 1500);
const d = `capturas/hoy-${P}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); let n = 0;
for (let x = +a; x <= +b + 1e-6; x += +s) {
  await c.evaluar(`(async()=>{const t=potencias;t.seek(${x});for(let i=0;i<120;i++){t.step(performance.now());if(i>2&&!t.chain.worlds.some(w=>w.pending))break;await new Promise(r=>setTimeout(r,30));}for(const w of t.chain.worlds)w.born=-1e9;t.step(performance.now());t.step(performance.now());await new Promise(r=>setTimeout(r,650));})()`);
  writeFileSync(`${d}/${String(n++).padStart(4, '0')}.jpg`, await c.foto(88));
}
console.log(n, await c.evaluar('potencias.total'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${d}/%04d.jpg`, '-vf', `scale=${w}:-1,tile=${cols}x${Math.ceil(n / cols)}`, '-q:v', '3', '-frames:v', '1', out]);
await c.cerrar(); process.exit(0);
