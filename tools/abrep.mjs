// The hologram test as a visitor uses it: it runs, pauses, follows the wheel and the bar, ends and starts again, without a complaint. node tools/abrep.mjs
import { abrir } from './cromo.mjs';
const c = await abrir({ port: 9361 }); await c.ir('prueba.html?debug', 300);
console.log(JSON.stringify(await c.evaluar(`(async()=>{ const w=(s)=>new Promise(r=>setTimeout(r,s*1000)), T=()=>+viaje.estado().t.toFixed(2), b=document.querySelector('#pausa'), o={}; await w(2); o.a=T(); await w(1); o.anda=T()-o.a; b.click(); const p=T(); await w(.5); o.pausa=T()-p; dispatchEvent(new WheelEvent('wheel',{deltaY:1000})); await w(1.5); o.rueda=T()-p; dispatchEvent(new KeyboardEvent('keydown',{key:' '})); viaje.ir(69.5); await w(1.5); o.fin=T(); o.boton=b.textContent; b.click(); await w(.5); o.otra=T(); return o })()`)));
process.exit((await c.cerrar()) ? 1 : 0);
