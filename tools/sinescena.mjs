// Moments without a scene of sound, and stretches without a sheet: both must be empty.
import { abrir } from './cromo.mjs';
const c = await abrir({ port: 9372 }); await c.ir('index.html?debug&cap=640x360', 500); console.log('sin escena:', JSON.stringify(await c.evaluar('viaje.sinEscena()'))); process.exit((await c.cerrar()) ? 1 : 0);
