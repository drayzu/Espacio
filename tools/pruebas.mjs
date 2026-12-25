// The journey's tests, without a window: headless Chrome (with the GPU) against the dev server.
//   node tools/pruebas.mjs barrido:1/3     (1: console, black, burnt and still; one part of three)
//   node tools/pruebas.mjs saltos:1/3      (2: a jump draws the same frame as getting there)
//   node tools/pruebas.mjs scroll          (3: the scroll and ?p)
//   node tools/pruebas.mjs mano           (5: the hand looks round; the keys L, I and A)
//   node tools/pruebas.mjs fino:1/6      (6: twenty looks per beat: no cut, however small, from one to the next)
//   node tools/pruebas.mjs empalmes        (7: with the hand to one side, nothing jumps where one shot meets the next)
//   node tools/pruebas.mjs formas          (8: no form has a broken number in its lists: it draws black strips)
//   node tools/pruebas.mjs ritmo           (4: alone, or the times mean nothing)
// The parts of 1 and 2 can run at once. Exit code 1 if any fails.
import { abrir } from './cromo.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

const [parte, trozo] = (process.argv[2] ?? 'todo').split(':');
const [n, de] = (trozo ?? '1/1').split('/').map(Number);
const hace = (x) => parte === 'todo' || parte === x;
const fallos = [];
const falla = (s) => { fallos.push(s); console.log('  FALLA ·', s); };
/** Beats, as stretches. */
const junta = (l) => { const o = []; for (const x of l) { const u = o.at(-1); if (u && x - u[1] < 0.6) u[1] = x; else o.push([x, x]); } return o.map(([a, z]) => (a === z ? a.toFixed(1) : `${a.toFixed(1)}–${z.toFixed(1)}`)); };
const dif = (a, b, piso = 50) => { let d = 0, s = 0; for (let i = 0; i < a.length; i++) { d += Math.abs(a[i] - b[i]); s += Math.max(a[i], b[i]); } return d / (s + piso); };
const c = await abrir({ port: 11100 + { todo: 0, barrido: 10 + n, saltos: 20 + n, scroll: 30, ritmo: 31, mano: 32, empalmes: 33, formas: 34, fino: 40 + n }[parte] });
await c.ir('index.html?debug&cap=1600x900', 200);
await c.evaluar('viaje.listo()');
await c.evaluar('viaje.grabar()');
const total = await c.evaluar('viaje.total');
const tramos = await c.evaluar('viaje.tramos()');

if (hace('barrido')) {
  const a = (total / de) * (n - 1), b = (total / de) * n, PASO = 0.25;
  const S = await c.evaluar(`(async () => { const o = []; let hecho = -9; for (let b = ${a}; b <= ${b}; b += ${PASO}) { if (b > hecho) { hecho = b + 4; await viaje.trae([b, b + 1, b + 2, b + 3, b + 4]); } o.push([b, viaje.sonda(b)]); } return o; })()`);
  // The first beats and the last light: hardly anything, on purpose.
  const nada = (b) => b < 3 || b > 793;
  // On purpose: in the fall the number fills the screen, and a breath of black before the collision and on leaving the black hole; and the flashes (the collision, the first light, everything in one point).
  const calla = (b) => (b > 18 && b < 34.5) || (b > 72.9 && b < 73.4) || (b > 92 && b < 93) || (b > 595 && b < 596), fulgor = (b) => (b > 94 && b < 95) || (b > 684 && b < 687.5) || (b > 792 && b < 795.5);
  // (In a flight a world can come and go in a moment.)
  const vuela = (b) => tramos.some(([, d]) => b > d - 2 && b < d + 8);
  const negros = S.filter(([b, s]) => !nada(b) && !calla(b) && s.max < 260).map(([b]) => b);
  const quema = S.filter(([b, s]) => s.quema > (fulgor(b) ? 0.5 : 0.13)).map(([b, s]) => `${b.toFixed(1)} (${(s.quema * 100).toFixed(0)} %)`);
  if (S.some(([, s]) => s.pos.some((v) => !Number.isFinite(v)))) falla('la cámara tiene un valor que no es un número');
  const quietos = []; let desde = 0;
  for (let i = 1; i <= S.length; i++) { if (i < S.length && dif(S[i][1].firma, S[i - 1][1].firma) < 0.004) continue; if ((i - 1 - desde) * PASO >= 1.5) if (!nada(S[desde][0] + 1)) quietos.push(`${S[desde][0].toFixed(1)}–${S[i - 1][0].toFixed(1)}`); desde = i; }
  // (Out of the black a light may come up at its own pace: hence the floor.)
  // Nothing changes at once: the light of the whole frame moves by little from one step to the next.
  const saltos = S.slice(1).map(([b, s], i) => [b, dif(s.firma, S[i][1].firma, 3000)]).filter(([b, d]) => !nada(b) && !calla(b) && !fulgor(b) && d > (vuela(b) ? 0.92 : 0.72)).map(([b, d]) => `${b.toFixed(2)} (${(d * 100).toFixed(0)} %)`);
  console.log(`1 · beats ${a.toFixed(0)}–${b.toFixed(0)}: ${S.length} cuadros, ${c.errores} errores · negros: ${junta(negros).join(', ') || 'no'} · quemados: ${quema.join(', ') || 'no'} · quietos: ${quietos.join(', ') || 'no'} · cambios bruscos: ${saltos.join(', ') || 'no'}`);
  if (negros.length) falla('la luz se corta'); if (quema.length) falla('cuadros quemados'); if (quietos.length) falla('tramos quietos'); if (saltos.length) falla('cambios bruscos');
  const sn = await c.evaluar('viaje.sinEscena()'); if (sn.length) falla(`momentos sin su sonido: ${sn}`);
}

if (hace('fino')) {
  // A cut: between two looks the picture changes far more than just before and just after.
  const a = (total / de) * (n - 1), b = (total / de) * n, PASO = 0.05;
  const S = await c.evaluar(`(async () => { const o = []; let hecho = -9; for (let i = 0; i <= ${Math.round((b - a) / PASO)}; i++) { const b = ${a} + i * ${PASO}; if (b > hecho) { hecho = b + 4; await viaje.trae([b, b + 1, b + 2, b + 3, b + 4]); } o.push([b, viaje.sonda(b).firma]); } return o; })()`);
  // On purpose, each with its sound: the collision, and the quark that snaps.
  const golpe = (b) => (b > 94.05 && b < 94.3) || (b > 129.7 && b < 129.9);
  const D = S.slice(1).map(([b, f], i) => [b, dif(f, S[i][1], 1500)]);
  const cortes = D.filter(([b, d], i) => { const v = D.slice(Math.max(0, i - 5), i + 6).map((x) => x[1]).sort((x, y) => x - y), m = v[Math.floor(v.length / 2)]; return !golpe(b) && d > 0.05 && d > 3 * m + 0.02; });
  console.log(`6 · beats ${a.toFixed(0)}–${b.toFixed(0)}: cortes: ${cortes.map(([b, d]) => `${b.toFixed(2)} (${(d * 100).toFixed(0)} %)`).join(', ') || 'no'}`);
  if (process.env.VER) console.log('  más rápidos: ' + [...D].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([b, d]) => `${b.toFixed(2)} ${(d * 100).toFixed(0)}`).join(' · '));
  if (cortes.length) falla('hay cortes');
}

if (hace('empalmes')) {
  const m = await c.evaluar(`(async () => { for (const [, b] of viaje.tramos()) await viaje.trae([Math.max(0, b - 1), b, b + 1]); return viaje.empalmes(); })()`);
  console.log(`7 · empalmes: ${m.length ? '' : 'nada salta'}`); for (const [b, s, d] of m) console.log(`   ${b.toFixed(2)} · ${s} (${d.toFixed(3)})`); if (m.length) falla('algo salta de una toma a otra');
}

if (hace('formas')) {
  const m = await c.evaluar(`(async () => { const { MUNDOS } = await import('/src/mundos/index.ts'), o = []; for (const [n, x] of Object.entries(MUNDOS)) { const d = x.hace(0.25); for (const [k, p] of Object.entries(d)) for (const [l, a] of Object.entries(p)) { let malos = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) malos++; if (malos) o.push(n + '.' + k + '.' + l + ': ' + malos); } await new Promise((r) => setTimeout(r)); } return [Object.keys(MUNDOS).length, o]; })()`);
  console.log(`8 · formas: ${m[0]} revisadas · rotas: ${m[1].join(', ') || 'no'}`); if (m[1].length) falla('números rotos');
}

if (hace('saltos')) {
  const bs = tramos.slice(1).flatMap(([, d], i) => [d + (i % 2 ? 1.6 : 7)]).filter((_, i) => i % de === n - 1);
  const antes = await c.evaluar(`(async () => { const o = []; for (const b of ${JSON.stringify(bs)}) { await viaje.trae([b]); o.push(viaje.sonda(b).firma); } return o; })()`);
  let peor = 0;
  for (const [i, b] of bs.entries()) { await c.ir(`index.html?debug&cap=1600x900&p=${b}`, 200); await c.evaluar(`viaje.listo().then(() => viaje.trae([${b}]))`); const d = dif(antes[i], await c.evaluar(`viaje.sonda(${b}).firma`)); peor = Math.max(peor, d); if (d > 0.02) falla(`saltar a ${b} no da el mismo cuadro (${(d * 100).toFixed(1)} %)`); }
  console.log(`2 · saltar = llegar: ${bs.length} saltos, diferencia máxima ${(peor * 100).toFixed(2)} %`);
}

if (hace('ritmo')) {
  const ms = await c.evaluar(`(async () => { const o = []; for (let b = ${(n - 1) * total / de + 0.5}; b <= ${n * total / de}; b += 2) { await viaje.trae([b]); o.push([b, viaje.ritmo(b, 8)]); } return o; })()`);
  const t = ms.reduce((a, x) => (x[1] > a[1] ? x : a));
  console.log(`4 · ritmo: el cuadro más caro ${t[1].toFixed(1)} ms (beat ${t[0]}); media ${(ms.reduce((a, x) => a + x[1], 0) / ms.length).toFixed(1)} ms`);
  // What the page does when a frame costs too much: a film less sharp, and fewer points (src/motor/fluidez.ts). It fails if not even so.
  const caros = ms.filter(([, m]) => m > 16.6); if (caros.length) {
    const alivio = await c.evaluar(`(async () => { const o = []; for (const b of ${JSON.stringify(caros.map(([b]) => b))}) { await viaje.trae([b]); o.push([b, viaje.costo(b, 8, 0.48, 0.4)]); } return o; })()`), l = alivio.filter(([, m]) => m > 16.6);
    console.log(`    a calidad completa pasan de 16,6 ms: ${caros.map(([b, m]) => `${b} (${m.toFixed(0)})`).join(', ')}`);
    if (l.length) falla(`ni aligerado llega a 60 por segundo en: ${l.map(([b, m]) => `${b} (${m.toFixed(0)})`).join(', ')}`);
  }
}

if (hace('scroll')) {
  await c.ir('index.html?debug', 200); await c.evaluar('viaje.listo()');
  for (const b of [120, 530, 40]) { await c.evaluar(`scrollTo(0, viaje.pxDe(${b}))`); let P; for (let i = 0; i < 40; i++) { await sleep(300); P = await c.evaluar('viaje.P'); if (Math.abs(P - b) <= 0.05) break; } if (Math.abs(P - b) > 0.05) falla(`el scroll a ${b} dejó el viaje en ${P.toFixed(2)}`); }
  await c.ir('index.html?debug&p=210', 200); await c.evaluar('viaje.listo()');
  let P = await c.evaluar('viaje.P'); if (Math.abs(P - 210) > 0.05) falla(`?p=210 dejó el viaje en ${P}`);
  await c.ir('index.html?debug&p=basura', 200); await c.evaluar('viaje.listo()');
  P = await c.evaluar('viaje.P'); if (P !== 0) falla(`?p=basura dejó el viaje en ${P}`);
  console.log('3 · scroll y ?p');
}

if (hace('mano')) {
  // The hand looks round: the picture moves with it. And the keys: the plate, the language, the journey on its own.
  await c.ir('index.html?debug&p=116', 200); await c.evaluar('viaje.listo()'); await sleep(2500);
  const mover = (x, y) => c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }), tecla = async (key) => { for (const type of ['keyDown', 'keyUp']) await c.send('Input.dispatchKeyEvent', { type, key, text: type === 'keyDown' ? key : undefined }); await sleep(700); };
  const mira = async (x) => { for (let j = 0; j < 8; j++) { await mover(x + (j % 2), 400); await sleep(120); } return c.evaluar('viaje.ojo'); };
  const A = await mira(200), B = await mira(1300); if (Math.hypot(...A.map((v, i) => v - B[i])) < 1e-3) falla('la mano no mueve la mirada');
  const L0 = await c.evaluar('document.documentElement.lang'); await tecla('l'); const L1 = await c.evaluar('document.documentElement.lang'); if (L0 === L1) falla('la tecla L no cambia el idioma'); await tecla('l');
  await tecla('i'); if (!(await c.evaluar('viaje.lamina')) ) falla('la tecla I no abre la lámina'); await tecla('i');
  const P0 = await c.evaluar('viaje.P'); await tecla('a'); await sleep(2500); if ((await c.evaluar('viaje.P')) - P0 < 1) falla('la tecla A no hace andar el viaje');
  console.log('5 · la mano y las teclas');
}

const errores = await c.cerrar();
if (errores) falla(`${errores} errores en la consola`);
console.log(fallos.length ? `${fallos.length} FALLAS` : 'Todo bien.');
process.exit(fallos.length ? 1 : 0);
