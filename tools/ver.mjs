// Runs an expression in the page (?debug&cap): node tools/ver.mjs "await viaje.…"
import { abrir } from './cromo.mjs';
const c = await abrir({ port: Number(process.env.PUERTO ?? 9371) });
await c.ir(`index.html?debug&cap=${process.env.CAP ?? '1600x900'}`, 300); await c.evaluar('viaje.listo()'); await c.evaluar('viaje.grabar()');
console.log(JSON.stringify(await c.evaluar(process.argv[2])));
process.exit((await c.cerrar()) ? 1 : 0);
