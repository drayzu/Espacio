import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import * as THREE from 'three';
import { clamp, damp, smoothstep as ss } from './engine/math';
import { crearEscenario } from './motor/pelicula';
import { crearCapa, U, type Datos } from './motor/luz';
import { crearMundos, type Puesto } from './motor/mundos';
import { donde, FIN, TOMAS, TRAMOS, unidad, vista, type Toma } from './guion';
import { enMarco, NADIE, volar, type Marco } from './viaje';
import { iris } from './iris';
import { crearNumero } from './numero';
import { cielo as datosCielo, polvo as datosPolvo } from './mundos/aire';
import { Lista } from './mundos/lista';
import { FOTOS } from './mundos/fotos';
import { MUNDOS } from './mundos';
import { luzDeCiudades } from './ciudad-luces';
import { dibujar, escala, FONT, ink, lamina, regla, titulo, type Mundo } from './placa';
import { SIGNOS, type Lang } from './textos';
import { LAMINAS } from './laminas';
import { crearMarco } from './marco/marco';
import { crearSonido } from './sonido';
import { CARBONO } from './mano';
import { MOMENTOS } from './momentos';
import mapaTierra from './texturas/4k_earth_daymap.jpg';
import mapaNubes from './texturas/4k_earth_clouds.jpg';
import mapaLuna from './texturas/2k_moon.jpg';
import mapaVenus from './texturas/2k_venus_atmosphere.jpg';
import mapaJupiter from './texturas/2k_jupiter.jpg';
import mapaSaturno from './texturas/2k_saturn.jpg';
import mapaMarte from './texturas/2k_mars.jpg';
import mapaMercurio from './texturas/2k_mercury.jpg';
import mapaUrano from './texturas/2k_uranus.jpg';
import mapaNeptuno from './texturas/2k_neptune.jpg';

/**
 * Espacio. One climb without a cut, from the bottom of space to the edge of what can be seen: a hologram,
 * light on black, where every world is made of the one before it.
 *
 * What there is: worlds of light (src/mundos/, made in workers), drawn by src/motor/luz.ts. The script is
 * in src/guion.ts and src/actos/, the flight in src/viaje.ts, what it says in src/textos.ts.
 *
 * URL: ?lang=en ?p=beat (start there) &ver=beat (freeze) &cap=1600x900 (render at that size)
 * &n=share of grains &beat (say where we are) &debug (leaves `viaje` in the console).
 */

const params = new URLSearchParams(location.search);
const num = (k: string, d: number) => { const v = Number(params.get(k)); return params.has(k) && Number.isFinite(v) ? v : d; };
const capM = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = capM ? { w: +capM[1], h: +capM[2] } : null;
if (fijo) document.body.classList.add('is-cap');
/** Its language: the one asked for, the last one chosen, or the browser's. */
const lang: Lang = (() => {
  const q = params.get('lang'); if (q === 'es' || q === 'en') { try { if (!fijo) localStorage.setItem('potencias.lang', q); } catch {} return q; }
  try { const g = localStorage.getItem('potencias.lang'); if (g === 'es' || g === 'en') return g; } catch {}
  return fijo || navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
})();
document.documentElement.lang = lang;
const tactil = matchMedia('(pointer: coarse)').matches;
const calma = matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const plate = document.querySelector<HTMLCanvasElement>('#placa')!;
const g = plate.getContext('2d')!;
const escenario = (() => {
  try { return crearEscenario(canvas, fijo, tactil ? 1.4 : 1.5); } catch {
    const p = document.createElement('p'); p.className = 'sin-gl';
    p.textContent = lang === 'es' ? 'Esta obra necesita WebGL 2, y este navegador no lo tiene encendido.' : 'This piece needs WebGL 2, and this browser does not have it on.';
    document.body.append(p); throw new Error('no webgl2');
  }
})();
const { renderer, scene, camera } = escenario;
renderer.getContext().getExtension('EXT_color_buffer_float');

// ---------------------------------------------------------------- what there is

/** How much of the page a beat takes. */
const PX = 400;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** The pictures some worlds take their colours from: maps of the planets, and portraits of other worlds. */
const texturas: Record<string, THREE.IUniform> = {};
const faltan = new Set<string>();
{
  const carga = new THREE.TextureLoader(), max = renderer.capabilities.maxVertexTextures;
  const tex = (u: string, hecho?: (t: THREE.Texture) => void) => { faltan.add(u); const t = carga.load(u, () => { hecho?.(t); renderer.initTexture(t); faltan.delete(u); }, undefined, () => faltan.delete(u)); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  if (max > 0) for (const [n, u] of Object.entries({ nubes: mapaNubes, luna: mapaLuna, marte: mapaMarte, venus: mapaVenus, mercurio: mapaMercurio, jupiter: mapaJupiter, saturno: mapaSaturno, urano: mapaUrano, neptuno: mapaNeptuno })) texturas[n] = { value: tex(u) };
  texturas.ciudades = { value: null }; texturas.tierra = { value: tex(mapaTierra, (t) => { texturas.ciudades.value = luzDeCiudades(t.image as HTMLImageElement); }) };
}
for (const [n, f] of Object.entries(FOTOS)) texturas[n] = { value: new THREE.WebGLRenderTarget(f.px, f.px, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }).texture };
const mundos = crearMundos(scene, renderer, texturas, num('n', tactil ? 0.4 : 1), !!fijo);
/** The portrait of a world, for the glyphs that build others with it. */
const retratar = (mundo: string, capas: Record<string, ReturnType<typeof crearCapa>>) => {
  for (const [n, f] of Object.entries(FOTOS)) if (f.mundo === mundo) {
    const c = new THREE.OrthographicCamera(-f.r, f.r, f.r, -f.r, 0.1, 60), m = new THREE.Matrix4().makeTranslation(-f.c[0], -f.c[1], -f.c[2]); if (f.gira) m.premultiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...f.gira))); m.premultiply(new THREE.Matrix4().makeTranslation(0, 0, -20));
    const antes = scene.children.filter((o) => o.visible), guarda = [U.uPx.value, U.uH.value, U.uFoco.value, U.uAp.value, U.uD.value]; for (const o of antes) o.visible = false;
    U.uPx.value = (f.px / (2 * f.r)) * 20; U.uH.value = 900; U.uFoco.value = 20; U.uAp.value = 0; U.uD.value = 20;
    for (const [k, a] of Object.entries(f.partes)) { const x = capas[k]; x.obj.visible = true; x.obj.matrix.copy(m); x.obj.matrixWorldNeedsUpdate = true; x.u.uEsc.value = 1; x.u.uV.value = f.v ?? 0; x.u.uW.value = f.w ?? 0; if (f.q) (x.u.uQ.value as THREE.Vector4).set(...f.q); x.u.uA.value = a; }
    c.updateProjectionMatrix(); c.updateMatrixWorld(); const rt = (texturas[n].value as THREE.Texture & { renderTarget: THREE.WebGLRenderTarget }).renderTarget; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null);
    for (const k of Object.keys(f.partes)) capas[k].obj.visible = false; for (const o of antes) o.visible = true; [U.uPx.value, U.uH.value, U.uFoco.value, U.uAp.value, U.uD.value] = guarda;
  }
};
mundos.al(retratar);
// The night, the dust that goes by, and you.
const suelta = (d: Datos, mueve = '') => { const c = crearCapa(d, { tipo: 'granos', mueve }); scene.add(c.obj); return c; };
const noche = suelta(datosCielo(), 'k *= 0.85 + 0.15 * sin(uT * 2.0 + aS.y * 90.0);');
const polvo = suelta(datosPolvo(), 'float f = fract(aS.y - uV), e = 0.10 * exp(f * 4.6); p *= e; tam *= e * 1.2; k *= ss(0.0, 0.25, f) * ss(1.0, 0.75, f);');
const verdes = [0, 1].map(() => { const l = new Lista(1); l.add(0, 0, 0, [0.62, 1, 0.92], 4, 1, 0.5); return suelta(l.dar()); });

/** The worlds a shot uses, asking it at several of its moments. */
const suyos = (x: Toma) => { const s = new Set<string>(), fin = (TOMAS[TOMAS.indexOf(x) + 1]?.desde ?? FIN) - x.desde + 8; for (let b = 0; b <= fin; b += 1) for (const [n] of x.luz({ b, t: 0, l: 0, lA: () => 0 })) s.add(n); return [...s]; };
/** The worlds of a stretch, and those whose portraits build them. */
const DE = new Map(TOMAS.map((x) => [x, [...new Set(suyos(x).flatMap((n) => [...Object.values(MUNDOS[n]?.partes ?? {}).flatMap((p) => (p.mapa && FOTOS[p.mapa] ? [FOTOS[p.mapa].mundo] : [])), n, ...(n === 'foco' ? ['focoB'] : [])]))]]));
const mundosEn = (P: number) => { const { i, w } = donde(P); return [...(w < 1 && i ? DE.get(TOMAS[i - 1])! : []), ...DE.get(TOMAS[i])!]; };
let compilado = false;
const listo = (async () => {
  // (Asked for by name: the plate is a canvas, and a canvas does not wait for a letter it has never used.)
  await Promise.all(['40px "Instrument Serif"', 'italic 40px "Instrument Serif"', '500 16px "Geist Variable"', '500 11px "Geist Mono Variable"'].map((f) => document.fonts.load(f, 'aé¿·⁻¹²')));
  while (faltan.size) await new Promise((r) => setTimeout(r, 30));
  if (!fijo) {
    const de = donde(Math.max(num('p', 0), num('ver', 0), scrollY / PX)).i, pronto = [...TOMAS.slice(Math.max(0, de - 1), de + 2)];
    const ya = pronto.flatMap((x) => DE.get(x)!); mundos.pedir(ya); for (const x of [...TOMAS.slice(de), ...TOMAS.slice(0, de)]) if (!tactil || TOMAS.indexOf(x) < de + 4) mundos.pedir(DE.get(x)!);
    await mundos.listos(ya);
  }
  compilado = true; document.documentElement.dataset.listo = '1';
})();

// ---------------------------------------------------------------- scroll and autoplay

/** Beats a second with ▷. */
const RITMO = 0.85;
const spacer = document.querySelector<HTMLElement>('#spacer')!;
const largo = () => (spacer.style.height = `${FIN * PX + innerHeight}px`);
largo();
addEventListener('resize', largo);
let P = clamp(num('p', 0), 0, FIN);
let meta = P;
let auto = false;
const quieta: number | null = params.has('ver') ? num('ver', 0) : null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, P * PX);
addEventListener('scroll', () => { if (!auto || Math.abs(scrollY / PX - meta) > 0.5) meta = clamp(scrollY / PX, 0, FIN); });
addEventListener('wheel', () => (auto = false), { passive: true });
let toque: [number, number] | null = null;
addEventListener('touchstart', (e) => (toque = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
addEventListener('touchmove', (e) => { if (toque && Math.abs(e.touches[0].clientY - toque[1]) > 12) auto = false; }, { passive: true });
addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) auto = false; });

let laminaAbierta = params.has('lamina');
let laminaK = laminaAbierta ? 1 : 0;
const sonido = crearSonido();
const marco = crearMarco({
  obra: 'espacio', lang,
  acciones: {
    play: () => { if (!auto && meta >= FIN - 0.05) { scrollTo(0, 0); meta = 0; } auto = !auto; },
    lamina: () => (laminaAbierta = !laminaAbierta),
    sonido: () => sonido.toggle(),
    idioma: () => { const q = new URLSearchParams(location.search); q.set('lang', lang === 'es' ? 'en' : 'es'); q.set('p', meta.toFixed(1)); location.search = q.toString(); },
  },
});

// ---------------------------------------------------------------- the visitor

/** The hand: where it is (−1 … 1), when it last moved, and how much it counts. */
const mano = { x: 0, y: 0, cuando: -1e9, k: 0 };
/** Tests: a hand that stays where it is told. */
let forzada: [number, number] | null = null;
const toca = (e: PointerEvent) => { mano.x = (e.clientX / innerWidth) * 2 - 1; mano.y = 1 - (e.clientY / innerHeight) * 2; mano.cuando = performance.now(); };
addEventListener('pointermove', toca);
addEventListener('pointerdown', toca);
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { mano.x = e.key === 'ArrowLeft' ? -0.7 : 0.7; mano.y = 0; mano.cuando = performance.now(); } });
const VIVO = { mx: 0, my: 0 }, dAtomo = TRAMOS.find((x) => x.id === 'atomo')!.desde;
function vivir(P: number, t: number, dt: number) {
  const con = !fijo && performance.now() - mano.cuando < 5000 ? 1 : 0;
  mano.k = damp(mano.k, con, con ? 5 : 1.2, dt);
  const sx = Math.sin(t * 0.31) * 0.5, sy = Math.sin(t * 0.23 + 0.8) * 0.4, mx = sx + (mano.x - sx) * mano.k, my = sy + (mano.y - sy) * mano.k;
  if (forzada) { [VIVO.mx, VIVO.my] = [CARBONO.x, CARBONO.y] = forzada; return; }
  if (fijo) { VIVO.mx = 0; VIVO.my = 0; } else { VIVO.mx = damp(VIVO.mx, mx, 4, dt); VIVO.my = damp(VIVO.my, my, 4, dt); }
  if (!fijo && P > dAtomo + 3 && P < dAtomo + 14) { CARBONO.x = damp(CARBONO.x, VIVO.mx, 3, dt); CARBONO.y = damp(CARBONO.y, VIVO.my, 3, dt); }
}

// ---------------------------------------------------------------- one frame

const mez = (a: number, b: number, k: number) => a + (b - a) * k;
const FILM: [number, number, number, number] = [0.42, 0.65, 0.10, 1.1];
/** How the night is turned in the axes of each shot. */
const NOCHES = (() => { const L = [new THREE.Matrix3()]; for (let i = 1; i < TOMAS.length; i++) { const a = TOMAS[i - 1], b = TOMAS[i], G = b.nido?.gira, R = new THREE.Matrix3(); if (G) R.setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...G))); if (unidad(a, b.desde - a.desde) > unidad(b, 0)) R.transpose(); L.push(R.multiply(L[i - 1])); } return L; })();
/** The camera at beat P, and where the shots on the screen are: `log`, how far it really is from its pivot (log10, metres). */
function ojoEn(P: number) {
  const { i, w } = donde(P), en = i > 0 && w < 1, A = en ? TOMAS[i - 1] : TOMAS[i], B = en ? TOMAS[i] : null, bA = P - A.desde, bB = B ? P - B.desde : 0, vA = vista(A, bA), mA = unidad(A, bA);
  if (!B) return { i, w: 1, en, A, B, bA, bB, k: 0, dA: NADIE, dB: NADIE, pos: vA.pos, mira: vA.mira, up: vA.up, fov: vA.fov, ap: vA.ap, alza: 0, log: mA + Math.log10(Math.max(vA.pos.length(), 1e-30)) };
  const vB = vista(B, bB), mB = unidad(B, bB), f = volar(mA, mB, B.nido, vA, vB, w);
  return { i, w, en, A, B, bA, bB, k: f.k, dA: f.dA, dB: f.dB, pos: f.pos, mira: f.mira, up: f.up, fov: mez(vA.fov, vB.fov, f.k), ap: mez(vA.ap, vB.ap, f.k), log: mB + (mA - mB) * (1 - f.k) + Math.log10(Math.max(f.D, 1e-30)), alza: f.alza };
}
/**
 * How far out the camera is, for the dust and the streaks: ojoEn's log is measured to another place when a
 * flight starts and when it ends, and those steps are not movement, so they are taken away.
 */
const PASOS: [number, number][] = [];
{ let s = 0; const e = 1e-6; for (const x of TOMAS.slice(1)) for (const P of [x.desde, x.desde + x.llega]) { s += ojoEn(P - e).log - ojoEn(P + e).log; PASOS.push([P, s]); } PASOS.sort((a, b) => a[0] - b[0]); }
function fuera(P: number) { let s = 0; for (const [Q, v] of PASOS) { if (Q > P) break; s = v; } return ojoEn(P).log + s; }
/** The scale at beat P (a power of ten, metres): what the camera sees from top to bottom, whatever it is. */
function altoDe(x: Toma, b: number) { if (x.lee) return x.lee(b); const v = vista(x, b); return unidad(x, b) + Math.log10(2 * v.pos.distanceTo(v.mira) * Math.tan(THREE.MathUtils.degToRad(v.fov / 2))); }
function escalaEn(P: number) {
  const { i, w } = donde(P), B = TOMAS[i], b = altoDe(B, P - B.desde); if (w >= 1) return b;
  const A = TOMAS[i - 1], a = altoDe(A, P - A.desde), k = w * w * w * (w * (w * 6 - 15) + 10); return mez(a, b, k) + ojoEn(P).alza;
}
const mezT = (a: Puesto, b: Puesto, k: number) => { const o: Record<string, number> = {}; for (const n of [...Object.keys(a.partes ?? {}), ...Object.keys(b.partes ?? {})]) o[n] = mez(a.partes?.[n] ?? 1, b.partes?.[n] ?? 1, k); return o; };
const mezP = (a: Puesto, b: Puesto, k: number): Puesto => ({ ...(k < 0.5 ? a : b), partes: mezT(a, b, k), tinte: a.tinte || b.tinte ? ([0, 1, 2].map((i) => mez(a.tinte?.[i] ?? 1, b.tinte?.[i] ?? 1, k)) as Puesto['tinte']) : undefined, a: mez(a.a, b.a, k), v: mez(a.v ?? 0, b.v ?? 0, k), w: mez(a.w ?? 0, b.w ?? 0, k), q: a.q && b.q ? (a.q.map((x, i) => mez(x, b.q![i], k)) as Puesto['q']) : (b.q ?? a.q) });
/** A point of light that two shots share goes from its place in one to its place in the other, as the camera sees it. */
const pasa = (p: Puesto, q: Puesto, dA: Marco, dB: Marco, k: number): Pick<Puesto, 'o' | 'esc'> => {
  const c = camera.position, a = enMarco(dA, p.o ?? [0, 0, 0]).clone().sub(c), b = enMarco(dB, q.o ?? [0, 0, 0]).clone().sub(c), la = Math.max(a.length(), 1e-12), lb = Math.max(b.length(), 1e-12), l = Math.exp(mez(Math.log(la), Math.log(lb), k));
  const v = a.divideScalar(la).lerp(b.divideScalar(lb), k).normalize().multiplyScalar(l).add(c); return { o: [v.x, v.y, v.z], esc: l * mez(((p.esc ?? 1) * dA.esc) / la, ((q.esc ?? 1) * dB.esc) / lb, k) };
};
let limpia = false, abierto = 0;
const numero = crearNumero();

function cuadro(P: number, t: number, dt: number) {
  const { W, H } = escenario;
  vivir(P, t, dt);
  const o = ojoEn(P), { A, B, en, bA, bB, k, w, dA, dB, mira } = o;
  let fov = o.fov;
  // On a screen taller than wide the same things must still fit.
  const asp = camera.aspect;
  if (asp < 1.35) fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.min(1.7, (1.35 / asp) ** 0.62)));
  const foco = Math.max(o.pos.distanceTo(mira), 1e-9);
  camera.fov = fov; camera.near = 0.01 * foco; camera.far = 1e6 * foco; camera.position.copy(o.pos); camera.up.copy(o.up); camera.lookAt(mira);
  if ((!fijo || forzada) && !calma.matches) { const d = foco * 0.04 * (forzada ? 1 : mano.k); camera.translateX(VIVO.mx * d); camera.translateY(VIVO.my * d * 0.6); camera.lookAt(mira); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  U.uT.value = t; U.uH.value = H; U.uPx.value = H / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))); U.uFoco.value = foco; U.uAp.value = o.ap; U.uD.value = foco;

  // ---- The worlds on the screen.
  mundos.apagar();
  const [c0, c1, c2, c3] = B?.cruce ?? [0.45, 0.95, 0.08, 0.6], sale = en ? 1 - ss(c0, c1, w) : 1, entra = en ? ss(c2, c3, w) : 0, ahora = performance.now() / 1000;
  const lejos = (d: Marco) => Math.log10(Math.max(camera.position.distanceTo(d.o) / d.esc, 1e-12));
  const a_ = (d: Marco) => (p: [number, number, number]) => Math.log10(Math.max(camera.position.distanceTo(enMarco(d, p)) / d.esc, 1e-12));
  const LA = new Map(A.luz({ b: bA, t, l: lejos(dA), lA: a_(dA) })), LB = B ? new Map(B.luz({ b: Math.max(bB, 0), t, l: lejos(dB), lA: a_(dB) })) : new Map<string, Puesto>();
  const juntos = !!B && !B.nido && unidad(A, bA) === unidad(B, bB);
  for (const [n, p] of LA) { const q = LB.get(n); if (q && n === 'foco' && !juntos) { mundos.poner(n, p, dA, p.a * sale, ahora); mundos.poner('focoB', q, dB, q.a * entra, ahora); } else if (q && (n === 'foco' || n === 'solLejos')) mundos.poner(n, { ...mezP(p, q, k), ...pasa(p, q, dA, dB, k) }, NADIE, mez(p.a, q.a, k), ahora); else if (q) mundos.poner(n, mezP(p, q, k), k < 0.5 ? dA : dB, mez(p.a, q.a, k), ahora); else mundos.poner(n, p, dA, p.a * (p.propio ? 1 : sale), ahora); }
  for (const [n, p] of LB) if (!LA.has(n)) mundos.poner(n, p, dB, p.a * (p.propio ? 1 : entra), ahora);

  // ---- The night, the dust, you.
  const mide = (x: Toma, b: number) => (typeof x.cielo === 'function' ? x.cielo(b) : (x.cielo ?? 0)), aN = mez(mide(A, bA), B ? mide(B, bB) : 0, k), aP = mez(A.polvo ?? 0.55, B?.polvo ?? 0.55, k);
  noche.obj.visible = aN > 0.003; if (noche.obj.visible) { const e = (en && B ? NOCHES[o.i] : NOCHES[o.i]).elements, r = 1e4 * foco, c = camera.position; noche.obj.matrix.set(e[0] * r, e[3] * r, e[6] * r, c.x, e[1] * r, e[4] * r, e[7] * r, c.y, e[2] * r, e[5] * r, e[8] * r, c.z, 0, 0, 0, 1); noche.obj.matrixWorldNeedsUpdate = true; noche.u.uEsc.value = r; noche.u.uA.value = aN; }
  polvo.obj.visible = aP > 0.003; if (polvo.obj.visible) { const e = NOCHES[o.i].elements, r = foco; polvo.obj.matrix.set(e[0] * r, e[3] * r, e[6] * r, mira.x, e[1] * r, e[4] * r, e[7] * r, mira.y, e[2] * r, e[5] * r, e[8] * r, mira.z, 0, 0, 0, 1); polvo.obj.matrixWorldNeedsUpdate = true; polvo.u.uEsc.value = foco; polvo.u.uA.value = aP; polvo.u.uV.value = (fuera(P) / 4.6) * 2.302585; }
  const alt = Math.tan(THREE.MathUtils.degToRad(fov / 2)), verde = (j: number, p: THREE.Vector3 | null, a: number) => { const c = verdes[j]; c.obj.visible = !!p && a > 0.01; if (!c.obj.visible) return; const d = p!.distanceTo(camera.position); c.obj.matrix.identity().setPosition(p!); c.obj.matrixWorldNeedsUpdate = true; c.u.uEsc.value = 0.052 * d * alt; c.u.uA.value = a; };
  const tA = A.tu?.(bA, t), tB = B?.tu?.(Math.max(bB, 0), t), ap = U.uAp.value; U.uAp.value = 0;
  verde(0, tA ? enMarco(dA, [tA[0], tA[1], tA[2]]) : null, tA ? tA[3] * (en ? 1 - ss(0.4, 0.9, w) : 1) : 0); verde(1, tB ? enMarco(dB, [tB[0], tB[1], tB[2]]) : null, tB ? tB[3] * ss(0.2, 0.7, w) : 0); U.uAp.value = ap;

  // ---- The film.
  const fA = A.film ?? FILM, fB = B ? (B.film ?? FILM) : fA, vel = calma.matches ? 0 : Math.abs(fuera(Math.min(FIN, P + 0.04)) - fuera(P)) / 0.04;
  escenario.bloom.strength = mez(fA[0], fB[0], k); escenario.bloom.radius = mez(fA[1], fB[1], k); escenario.bloom.threshold = mez(fA[2], fB[2], k); renderer.toneMappingExposure = mez(fA[3], fB[3], k) * (abierto || iris(P));
  escenario.acabado.uniforms.uVuelo.value = ss(0.35, 2.6, vel) * mez(A.estela ?? 1, B?.estela ?? A.estela ?? 1, k); escenario.acabado.uniforms.uDestello.value = Math.min(1, (A.destello?.(bA) ?? 0) + (B?.destello?.(Math.max(bB, 0)) ?? 0)) * (abierto ? 0 : 1) * (calma.matches ? 0.25 : 1);
  escenario.render(t);

  // ---- The words.
  const uu = Math.min(H / 860, W / 400);
  if (plate.width !== W || plate.height !== H) { plate.width = W; plate.height = H; limpia = true; }
  g.setTransform(1, 0, 0, 1, 0, 0); if (!limpia) g.clearRect(0, 0, W, H); limpia = false;
  const mundo: Mundo = { t, reposo: marco.reposo, calma: calma.matches, lamina: laminaK };
  titulo(g, Math.min(uu, W / 480), W, H, P, dEsp + 5.4, lang);
  const e = escalaEn(P), sg = SIGNOS.find(([a, b]) => P >= a && P < b), sa = sg ? ss(sg[0], sg[0] + 1, P) * (1 - ss(sg[1] - 1, sg[1], P)) : 0, primero = SIGNOS[0]?.[0] ?? 1e9, ultimoS = SIGNOS.at(-1)?.[1] ?? 1e9;
  const nota = ss(dCaida + 1.5, dCaida + 3.5, P) * (1 - ss(dFin + 6, dFin + 8, P)) * (P > primero - 1 && P < ultimoS + 1 ? (P < primero ? primero - P : P > ultimoS ? P - ultimoS : sa) : 1) * (1 - ss(dEsp + 5, dEsp + 5.8, P) * (1 - ss(dEsp + 12, dEsp + 13, P))) * (P > ultimoS ? ss(dAtras + 2.5, dAtras + 4.5, P) : 1);
  escala(g, uu, W, H, lang, { e, a: nota, grande: 1 - ss(dEsp + 0.5, dEsp + 4.5, P), signo: sg?.[2], bajo: sg ? sg[3][lang === 'es' ? 0 : 1] : undefined, calma: calma.matches });
  regla(g, uu, W, H, e, lang, ss(dCaida + 2, dCaida + 4, P) * (1 - ss(dFin + 5, dFin + 7, P)) * (0.45 + 0.55 * (1 - marco.reposo)));
  dibujar(g, uu, W, H, P, lang, mundo);
  laminaK = damp(laminaK, laminaAbierta ? 1 : 0, 9, dt);
  if (laminaK > 0.005) lamina(g, uu, W, H, LAMINAS.filter(([d]) => P >= (TRAMOS.find((x) => x.id === d)?.desde ?? 1e9) + 1).at(-1)?.[1][lang] ?? LAMINAS[0][1][lang], laminaK, lang);
  if (params.has('beat')) { g.font = FONT.mono(12 * uu); g.fillStyle = ink(0.7); g.fillText(`${A.id} ${P.toFixed(1)}`, 44 * uu, 96 * uu); }
}
const inicio = (id: string) => TRAMOS.find((x) => x.id === id)!.desde, dCaida = inicio('caida'), dEsp = inicio('espuma'), dFin = inicio('punto'), dAtras = inicio('atras');

// ---------------------------------------------------------------- keeping up

/** If the machine cannot keep up, the film gets smaller. */
let lentos = 0, mediaMs = 16;
function alcanza(dt: number) {
  if (fijo || document.hidden || !compilado || dt > 0.09) return;
  mediaMs = mez(mediaMs, dt * 1000, 0.05); lentos = mediaMs > 21.5 ? lentos + 1 : Math.max(0, lentos - 2); if (lentos < 50) return;
  lentos = 0; mediaMs = 16; if (escenario.dpr > 0.62) escenario.dpr = Math.max(0.6, escenario.dpr * 0.82);
}
/** On a phone only the worlds near are kept. */
function cerca(P: number) {
  if (!tactil) return; const { i } = donde(P), si = new Set(TOMAS.slice(Math.max(0, i - 2), i + 4).flatMap((x) => DE.get(x)!)); mundos.pedir([...si]);
  for (const x of TOMAS) for (const n of DE.get(x)!) if (!si.has(n)) mundos.soltar(n);
}
/** What this piece leaves in the light you carry through the series: your carbon atom, and how your hand left it turned. */
let llevada = false;
function llevar() {
  if (llevada || fijo) return; llevada = true;
  try { localStorage.setItem('horizontes:luz', JSON.stringify({ ...JSON.parse(localStorage.getItem('horizontes:luz') ?? '{}'), espacio: [Math.round(CARBONO.x * 100), Math.round(CARBONO.y * 100)] })); } catch {}
}

/** The scene the sound plays at beat P: the last moment that has begun, and how many beats ago. */
const escenaEn = (P: number) => { const m = MOMENTOS.filter(([b]) => b <= P).at(-1); return { escena: m?.[1] ?? null, desde: m ? P - m[0] : 0 }; };
let antes = performance.now(), grabando = false, eA = escalaEn(P), vuelta = 0;
function bucle(now: number) {
  if (grabando) return;
  const dt = clamp((now - antes) / 1000, 0, 0.1); antes = now;
  if (auto && compilado) { meta = Math.min(FIN, meta + dt * RITMO); scrollTo(0, meta * PX); if (meta >= FIN) auto = false; }
  const Pa = P; P = quieta ?? damp(P, meta, 4.2, dt); if (Math.abs(P - meta) < 0.0005) P = quieta ?? meta;
  const e = escalaEn(P);
  if (sonido.on) sonido.update({ ...escenaEn(P), ritmo: dt > 0 ? (P - Pa) / dt : 0, salto: Math.abs(P - Pa) > 2, tiempo: now / 1000, e, velocidad: dt > 0 ? (e - eA) / dt : 0 });
  eA = e; if (++vuelta % (compilado ? 6 : 1) === 0) { for (const n of mundosEn(P)) mundos.urge(n); mundos.estrenar(); } if (vuelta % 40 === 0) cerca(P);
  cuadro(P, now / 1000, dt); alcanza(dt);
  if (P > FIN - 6) llevar();
  numero(P); marco.update({ p: P / FIN, playing: auto, cromo: ss(dEsp + 11, dEsp + 13, P), inicio: compilado ? 1 - ss(0.1, 0.9, P) : 0, fin: ss(FIN - 3.6, FIN - 1.6, P) });
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// ---------------------------------------------------------------- captures and tests (?debug)

async function guardar(ruta: string, c: HTMLCanvasElement, q = 0.88) { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', q)); await fetch(`/__guardar?f=${encodeURIComponent(ruta)}`, { method: 'POST', body: blob }); }
/** Everything beats `bs` need, made. */
async function trae(bs: number[]) { await listo; const ns = [...new Set(bs.flatMap(mundosEn))]; mundos.pedir(ns); while (mundos.faltan.length) { mundos.estrenar(); await new Promise((r) => setTimeout(r, 5)); } }
/** A still at beat b. */
function foto(b: number, t = 40 + b, marcas = true) { cuadro(b, t, 1 / 60); const o = document.createElement('canvas'); o.width = escenario.W; o.height = escenario.H; const x = o.getContext('2d')!; x.drawImage(canvas, 0, 0); if (marcas) x.drawImage(plate, 0, 0); return o; }
const nombreDe = (o: THREE.Object3D) => mundos.nombre(o) ?? (o === noche.obj ? 'noche' : o === polvo.obj ? 'polvo' : verdes.some((v) => v.obj === o) ? 'tú' : 'otro');
const espera = () => new Promise((r) => setTimeout(r, 0));
let lienzo: HTMLCanvasElement | undefined;
const api = {
  listo: async () => { await listo; }, trae,
  get total() { return FIN; }, get P() { return P; }, get carbono() { return { ...CARBONO }; },
  get estado() { return { dpr: escenario.dpr, ms: +mediaMs.toFixed(1), auto, faltan: mundos.faltan.length }; },
  pxDe: (b: number) => b * PX,
  get dentro() { return { vuelo: escenario.acabado.uniforms.uVuelo.value, foco: U.uFoco.value, ap: U.uAp.value, exp: renderer.toneMappingExposure, bloom: escenario.bloom.strength, noche: noche.u.uA.value, polvo: polvo.u.uA.value }; },
  foto,
  tramos: () => TRAMOS.map((t) => [t.id, t.desde]),
  escala: (b: number) => escalaEn(b),
  get ojo() { return camera.position.toArray(); }, get lamina() { return laminaAbierta; },
  grabar() { grabando = true; },
  momentos: () => MOMENTOS,
  sinEscena: () => MOMENTOS.map(([, n]) => n).filter((n) => !sonido.tiene(n)),
  mundos: () => mundos.cuantos(),
  /** How open the iris must be at beat b for no more than a part of the frame to burn (without the flashes). */
  cierre(b: number, tope = 0.05) { try { abierto = 1; if (this.sonda(b).quema <= tope) return 1; let lo = -5, hi = 0; for (let j = 0; j < 6; j++) { const m = (lo + hi) / 2; abierto = Math.exp(m); if (this.sonda(b).quema <= tope) lo = m; else hi = m; } return Math.exp(lo); } finally { abierto = 0; } },
  /** Tests: one frame (needs ?cap): the camera, the brightest pixel, the share of lit pixels, a 32×18 signature. */
  sonda(b: number, t = 50) {
    cuadro(b, t, 1 / 60); const c = (lienzo ??= document.createElement('canvas')); c.width = 320; c.height = 180; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(canvas, 0, 0, 320, 180);
    const d = x.getImageData(0, 0, 320, 180).data, firma = new Array<number>(32 * 18).fill(0); let max = 0, con = 0, quema = 0;
    for (let j = 0; j < 180; j++) for (let n = 0; n < 320; n++) { const o = (j * 320 + n) * 4, v = d[o] + d[o + 1] + d[o + 2]; if (v > max) max = v; if (v > 45) con++; if (v > 690) quema++; firma[Math.floor(j / 10) * 32 + Math.floor(n / 10)] += v; }
    return { pos: camera.position.toArray(), fov: camera.fov, max, luz: con / 57600, quema: quema / 57600, firma: firma.map((v) => Math.round(v / 100)) };
  },
  /** Tests: where a flight starts, crosses its middle and ends, does anything on the screen change place or value at once? With the hand to one side, as it is when someone looks. */
  empalmes(e = 1e-6) {
    forzada = [0.8, -0.7]; const malos: [number, string, number][] = [], q = new THREE.Vector4(), mv = new THREE.Matrix4();
    const mira = (b: number) => { cuadro(b, 50, 1 / 60); const o = new Map<THREE.Object3D, { a: number; u: number[]; p: THREE.Vector3[] }>(); for (const x of scene.children) { const u = ((x as THREE.Points).material as THREE.ShaderMaterial | undefined)?.uniforms; if (!x.visible || !u?.uA) continue; mv.multiplyMatrices(camera.matrixWorldInverse, x.matrix); o.set(x, { a: u.uA.value, u: [u.uV?.value ?? 0, u.uW?.value ?? 0, ...((u.uQ?.value as THREE.Vector4 | undefined)?.toArray() ?? [])], p: [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, -1, -1], [0, 0, 0]].map(([i, j, l]) => { q.set(i, j, l, 1).applyMatrix4(mv); return new THREE.Vector3(q.x, q.y, q.z).normalize(); }) }); } return o; };
    // (The same light, in the same place, handed from one object to another is not a jump; a black mask has no light of its own.)
    const lejosDe = (a: THREE.Vector3[], b: THREE.Vector3[]) => Math.max(...a.map((v, i) => v.distanceTo(b[i]))), negra = (o: THREE.Object3D) => /tapa|negro/.test(nombreDe(o));
    try { for (const x of TOMAS.slice(1)) { let lo = x.desde, hi = x.desde + x.llega; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (ojoEn(m).k < 0.5) lo = m; else hi = m; }
      for (const P of [x.desde, lo, x.desde + x.llega]) { const A = mira(P - e), B = mira(P + e), relevo = (x: { a: number; p: THREE.Vector3[] }, M: typeof A, otro: typeof A) => [...M].some(([o, y]) => !otro.has(o) && Math.abs(x.a - y.a) < 0.02 && x.p[4].distanceTo(y.p[4]) < 0.004); for (const [o, a] of A) { const b = B.get(o); if (!b) { if (a.a > 0.02 && !negra(o) && !relevo(a, B, A)) malos.push([P, `se apaga ${nombreDe(o)}`, a.a]); continue; } const u = Math.max(...a.u.map((v, i) => Math.abs(v - b.u[i]))), g = /foco|tú/.test(nombreDe(o)) ? a.p[4].distanceTo(b.p[4]) : o === noche.obj ? lejosDe(a.p.slice(0, 4), b.p) : lejosDe(a.p, b.p); if (Math.min(a.a, b.a) < 0.01) continue; if (g > 0.004) malos.push([P, `salta de lugar ${nombreDe(o)}`, g]); if (u > 0.01) malos.push([P, `salta de valor ${nombreDe(o)}`, u]); if (Math.abs(a.a - b.a) > 0.02) malos.push([P, `salta de luz ${nombreDe(o)}`, Math.abs(a.a - b.a)]); } for (const [o, b] of B) if (!A.has(o) && b.a > 0.02 && !negra(o) && !relevo(b, A, B)) malos.push([P, `se enciende ${nombreDe(o)}`, b.a]); } } } finally { forzada = null; }
    return malos;
  },
  /** Tests: the mean cost of a frame at beat b (ms, waiting for the card). */
  ritmo(b: number, n = 20) {
    const gl = renderer.getContext(), px = new Uint8Array(4), fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    cuadro(b, 50, 1 / 60); fin(); const t0 = performance.now(); for (let j = 0; j < n; j++) cuadro(b, 50 + j / 60, 1 / 60); fin(); return (performance.now() - t0) / n;
  },
  async sonar(desde = 0, hasta = FIN, nombre = 'viaje') {
    const fps = 15, cuadros = []; for (let b = desde, k = 0; b < hasta; b += RITMO / fps, k++) cuadros.push({ ...escenaEn(b), ritmo: RITMO, salto: false, tiempo: k / fps, e: escalaEn(b), velocidad: (escalaEn(b + 0.01) - escalaEn(b)) * 100 * RITMO });
    const datos = await sonido.renderizar(cuadros, fps); await fetch(`/__guardar?f=capturas/sonido/${nombre}.wav`, { method: 'POST', body: datos }); return { segundos: cuadros.length / fps };
  },
  async hoja(ruta: string, beats: number[], cols = 4, tw = 480, marcas = true) {
    grabando = true; await trae(beats); const th = Math.round((tw * escenario.H) / escenario.W), out = document.createElement('canvas'); out.width = cols * tw; out.height = Math.ceil(beats.length / cols) * th; const o = out.getContext('2d')!; o.imageSmoothingQuality = 'high';
    for (const [n, b] of beats.entries()) { const x = (n % cols) * tw, y = Math.floor(n / cols) * th; o.drawImage(foto(b, 40 + b, marcas), x, y, tw, th); o.font = `500 ${Math.round(tw / 32)}px "Geist Mono Variable"`; o.fillStyle = '#6fe3c1'; o.fillText(b.toFixed(1), x + 8, y + tw / 26); await espera(); }
    await guardar(ruta, out); return [out.width, out.height];
  },
};
if (params.has('debug')) Object.assign(window, { viaje: api });
