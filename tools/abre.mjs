// The page as a visitor opens it: does it get ready, does ▷ move it, does it complain? node tools/abre.mjs
import { abrir } from './cromo.mjs';
const c = await abrir({ port: Number(process.env.PUERTO ?? 9379) }); await c.ir('index.html?debug&p=0', 300);
await c.evaluar('viaje.listo()'); console.log(JSON.stringify(await c.evaluar(`(async()=>{ const a=viaje.P; dispatchEvent(new KeyboardEvent('keydown',{key:'a'})); await new Promise(r=>setTimeout(r,5000)); return {antes:a, despues:viaje.P, ...viaje.estado}; })()`)));
process.exit((await c.cerrar()) ? 1 : 0);
