// Asks the page something at a beat: node tools/mira.mjs <beat> "<js expression>"
import { abrir } from './cromo.mjs';
const [b, js] = process.argv.slice(2), c = await abrir({ port: Number(process.env.PUERTO ?? 9371) });
await c.ir('index.html?debug&cap=1600x900', 500);
await c.evaluar(`viaje.hoja('capturas/mira.jpg', [${b}], 1, 1200, false)`);
console.log(JSON.stringify(await c.evaluar(js), null, 1)); process.exit((await c.cerrar()) ? 1 : 0);
