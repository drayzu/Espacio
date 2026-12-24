// How smoothly the test runs, played for real in stretches: node tools/ritmop.mjs (each stretch 5 s)
import { abrir } from './cromo.mjs';
const [w, h] = (process.env.CAP ?? '1920x1080').split('x').map(Number), c = await abrir({ port: 9361, w, h });
await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: Number(process.env.DPR ?? 1), mobile: false }); await c.ir('prueba.html?debug', 300); await new Promise((r) => setTimeout(r, 3000));
for (const t of [1, 8, 14, 20, 27, 36, 40, 47, 52, 57, 64]) { console.log(t, JSON.stringify(await c.evaluar(`(async()=>{viaje.ir(${t});await new Promise(r=>setTimeout(r,600));const v=[];let a=performance.now();const z=a+3200;while(a<z){const b=await new Promise(requestAnimationFrame);const n=performance.now();v.push(n-a);a=n}v.sort((x,y)=>x-y);return {fps:+(1000/(v.reduce((x,y)=>x+y)/v.length)).toFixed(0),p95:+v[Math.floor(v.length*.95)].toFixed(1),max:+v.at(-1).toFixed(0),dpr:viaje.estado().dpr}})()`))); }
process.exit((await c.cerrar()) ? 1 : 0);
