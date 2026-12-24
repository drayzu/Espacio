import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import * as THREE from 'three';
import { crearEscenario } from '../motor/escenario';
import { arboles, granos, hilos, hojas, U, type Capa } from './luz';
import * as W from './mundos';

/** One minute of Espacio as a hologram: a cell, a leaf, a tree, a valley. Every world is made of the one before. */
const q = new URLSearchParams(location.search), cap = /^(\d+)x(\d+)$/.exec(q.get('cap') ?? ''), fijo = cap ? { w: +cap[1], h: +cap[2] } : null;
const canvas = document.querySelector<HTMLCanvasElement>('#luz')!, E = crearEscenario(canvas, fijo, 1.5), { ss } = W, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
if (fijo) Object.assign(canvas.style, { width: `${fijo.w}px`, height: `${fijo.h}px` });
E.camera.near = 0.01; E.camera.far = 400;

// How the leaf hangs, seen from where we come.
const N_L = V(0.30, 0.60, 0.74).normalize(), X_L = V(0.92, 0.06, -0.42); X_L.addScaledVector(N_L, -X_L.dot(N_L)).normalize();
const R_L = new THREE.Matrix4().makeBasis(X_L, N_L.clone().cross(X_L), N_L), I = new THREE.Matrix4();
const cel = W.celula(), tej = W.tejido(), hoj = W.hoja(), arb = W.arbol(V(0.38, 0, 0.92).normalize()), val = W.valle();
const MIA = `vec3(${arb.mia.toArray().map((v) => v.toFixed(4)).join(', ')})`;

interface Mundo { m: number; rot: THREE.Matrix4; o: THREE.Vector3; capas: Capa[] }
const mundo = (m: number, rot: THREE.Matrix4, o: THREE.Vector3, ...capas: Capa[]): Mundo => { for (const c of capas) { c.obj.matrixAutoUpdate = false; E.scene.add(c.obj); } return { m, rot, o, capas }; };
const cCel = granos(cel, W.CEL_MUEVE), cTejH = hilos(tej.hebras, W.TEJ_MUEVE), cTejG = granos(tej.granos, W.TEJ_MUEVE), cHojH = hilos(hoj.hebras, W.HOJ_MUEVE), cHojG = granos(hoj.granos, W.HOJ_MUEVE);
for (const c of [cCel, cTejG, cHojG]) c.u.uFina.value = 1;
const CRECE = `{ float x = ss(aS.z - 0.10, aS.z + 0.16, uV); k *= x * (1.0 + 2.0 * exp(-pow((x - 0.7) * 5.0, 2.0)) * ss(1.25, 1.1, uV)); }`;
const cArbH = hilos(arb.hebras, CRECE), cArbG = granos(arb.granos, `if (aS.w < 4.5) ${CRECE} else k *= ss(0.6, 1.2, uV);`);
const cArbL = hojas(arb.hojas, `{ float o = aS.z, x = ss(uV * 1.10, uV * 0.55, o); vec3 d = position - ${MIA}; float a = (1.0 - x) * (2.0 + 2.5 * aS.y); d.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.xz; p = ${MIA} + d * mix(0.35, 1.0, x); X = gira(X, normalize(vec3(aS.y - 0.5, 1.0, 0.3)), (1.0 - x) * 7.0 + 0.16 * sin(uT * 1.1 + aS.y * 40.0 + position.x)); p.x += 0.02 * sin(uT * 0.7 + position.y * 0.8); k *= x * (1.0 + 1.6 * exp(-pow((x - 0.8) * 5.0, 2.0)) * ss(14.0, 9.0, uV)); }`);
// The tree, photographed: with that picture the forest is made.
const foto = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
const cValG = granos(val.granos, `if (aS.w > 5.5) { k *= 0.35 + 1.3 * pow(0.5 + 0.5 * sin(uT * (0.7 + aS.y) + aS.y * 90.0), 3.0); } ${W.VAL_MUEVE}`, true), cValT = arboles(val.arboles, foto.texture, `${W.VAL_MUEVE} tam *= mix(0.5, 1.0, ss(uV * 1.1, uV * 0.62, aS.z));`);
const cEsp = granos(val.espejo, W.VAL_MUEVE + ' p.x += 0.004 * sin(uT * 1.3 + position.y * 60.0 + aS.y * 6.0);', true); cValG.u.uFina.value = 1;
const tapa = new THREE.Mesh(val.tapa, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); tapa.renderOrder = -1; tapa.frustumCulled = false;
const oHoja = V(W.EN_HOJA[0], W.EN_HOJA[1], 0).applyMatrix4(R_L).multiplyScalar(-W.M_HOJA), oArbol = arb.mia.clone().negate(), oValle = oArbol.clone().add(V(0, -val.y0 * 1000, 0));
const mCel = mundo(W.M_CEL, R_L, V(0, 0, 0), cCel, cTejH, cTejG), mHoj = mundo(W.M_HOJA, R_L, oHoja, cHojH, cHojG), mArb = mundo(1, I, oArbol, cArbH, cArbG, cArbL), mVal = mundo(1000, I, oValle, cValG, cValT, cEsp, { obj: tapa, u: { uEsc: { value: 1 }, uA: { value: 1 } } });
const MUNDOS = [mCel, mHoj, mArb, mVal];

// Sky, for the valley; and dust that passes by at every size, so the climb is felt.
const r = W.azar(99), cie = new W.Lista(), via = V(0.80, 0.50, 0.20).normalize();
for (let i = 0; i < 26000; i++) { const v = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); if (v.length() > 1) { i--; continue; } v.normalize(); const b = v.dot(via); if (i > 9000) { v.addScaledVector(via, -b * (1 - 0.30 * r() ** 1.5)).normalize(); } if (v.y < -0.1) continue; const t = r(); v.multiplyScalar(60); cie.add(v.x, v.y, v.z, t < 0.3 ? [1, 0.88, 0.76] : [0.82, 0.90, 1], i > 9000 ? 0.12 + 0.12 * r() : 0.25 + 2.6 * r() ** 14, 0.02 + 0.06 * r() ** 20, r()); }
const TITILA = 'k *= 0.85 + 0.15 * sin(uT * 2.0 + aS.y * 90.0);', cCielo = granos(cie.dar(), TITILA, true), cCieloE = granos(cie.dar(), TITILA + ' p.y = -p.y;', true), pol = new W.Lista();
for (let i = 0; i < 2600; i++) { const v = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(); pol.add(v.x, v.y, v.z, r() < 0.5 ? [0.7, 1, 0.9] : [1, 0.86, 0.66], 0.10 + 0.5 * r() ** 6, 0.0016 + 0.003 * r() ** 4, r()); }
const cPolvo = granos(pol.dar(), 'float f = fract(aS.y - uV); p *= 0.10 * exp(f * 4.6); tam *= 0.10 * exp(f * 4.6) * 1.2; k *= ss(0.0, 0.25, f) * ss(1.0, 0.75, f);');
const tuP = new W.Lista(); tuP.add(0, 0, 0, [0.62, 1, 0.92], 4, 1, 0.5); const cTu = granos(tuP.dar());
for (const c of [cCielo, cCieloE, cPolvo, cTu]) { c.obj.matrixAutoUpdate = false; E.scene.add(c.obj); }

// ---------------------------------------------------------------- the way
/** t (s), log10 of the distance (m), direction to the camera (azimuth, height, °), where it looks (m from C), lens (°), blur. */
type Clave = [number, number, number, number, THREE.Vector3, number, number];
const O = V(0, 0, 0), hojaC = oHoja.clone().add(V(0.03, 0, 0).applyMatrix4(R_L).multiplyScalar(W.M_HOJA)), arbC = oArbol.clone().add(V(0, 5.9, 0)), pie = (x: number, y: number, z: number) => oArbol.clone().add(V(x, y, z));
const CLAVES: Clave[] = [
  [0, Math.log10(2.1e-5), 78, 14, O, 46, 0.030], [6, Math.log10(5.6e-5), 62, 22, O, 42, 0.016], [12, Math.log10(6.6e-5), 18, 50, O, 42, 0.012], [18.5, Math.log10(9e-4), 6, 18, O, 44, 0.014], [25, Math.log10(1.7e-2), 22, 26, hojaC.clone().multiplyScalar(0.3), 42, 0.012],
  [30, Math.log10(0.125), 27, 40, hojaC, 42, 0.014], [34, Math.log10(0.17), 32, 34, hojaC, 42, 0.022], [39.5, Math.log10(3.4), 42, 8, V(-0.8, 0.0, -0.8), 52, 0.012], [45, Math.log10(20), 30, 2, arbC, 44, 0.004], [50, Math.log10(22), -28, 4, arbC, 44, 0.003],
  [56, Math.log10(330), -22, 17, pie(0, 30, -60), 48, 0.0015], [62, Math.log10(2600), -10, 12, pie(-100, 330, -900), 50, 0], [70, Math.log10(4100), 2, 11, pie(-200, 560, -1350), 52, 0],
];
export const FIN = 70;
const dir = (a: number, e: number) => { const A = (a * Math.PI) / 180, B = (e * Math.PI) / 180; return V(Math.sin(A) * Math.cos(B), Math.sin(B), Math.cos(A) * Math.cos(B)); };
const K = CLAVES.map(([t, l, a, e, m, f, b]) => { const D = 10 ** l, d = dir(a, e); return { t, v: [l, d.x, d.y, d.z, m.x / D, m.y / D, m.z / D, f, b] }; });
const TG = K.map((k, i) => k.v.map((_, j) => { if (i === 0 || i === K.length - 1) return 0; const a = K[i - 1], b = K[i + 1], s0 = (k.v[j] - a.v[j]) / (k.t - a.t), s1 = (b.v[j] - k.v[j]) / (b.t - k.t), h0 = k.t - a.t, h1 = b.t - k.t; return s0 * s1 <= 0 ? 0 : (h0 + h1) * 3 / ((2 * h1 + h0) / s0 + (h1 + 2 * h0) / s1); }));
const camino = (t: number) => { t = Math.min(FIN, Math.max(0, t)); let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], h = b.t - a.t, x = (t - a.t) / h, x2 = x * x, x3 = x2 * x; return a.v.map((p, j) => (2 * x3 - 3 * x2 + 1) * p + (x3 - 2 * x2 + x) * h * TG[i][j] + (3 * x2 - 2 * x3) * b.v[j] + (x3 - x2) * h * TG[i + 1][j]); };

const FRASES: [number, number, string, string][] = [
  [0.6, 6, 'Una célula', ''], [6.6, 12.6, 'Una célula se divide', 'Así nació cada célula de esta hoja, y cada una de las tuyas: de otra que se partió en dos.'], [14, 21.5, 'A mitad de camino', 'Ese tamaño tenías cuando eras una sola célula.'],
  [26.5, 34.5, 'Una hoja', 'Sus nervaduras llevan agua a millones de células, como tus venas a las tuyas.'], [41.5, 51, 'Un árbol', 'Miles de hojas, y en cada una, millones de células.'], [58, 70, 'Un valle', 'Millones de árboles, y bajo cada uno, raíces, hojas y células.'],
];
const [h1, p1, b1] = ['h1', 'p', 'b'].map((s) => document.querySelector<HTMLElement>(`#dice ${s}`)!), hilo = document.querySelector<HTMLElement>('#barra i')!;
let escrito = '', potencia = 99;
const camM = new THREE.Matrix4(), M = new THREE.Matrix4(), S = new THREE.Matrix4();
function cuadro(t: number, reloj = t) {
  const [l, dx, dy, dz, qx, qy, qz, f, ap] = camino(t), D = 10 ** l, d = V(dx, dy, dz).normalize(), mira = V(qx, qy, qz), alto = E.size.x / E.size.y < 1, fov = alto ? Math.min(74, f * 1.5) : f;
  const pos = d.multiplyScalar(alto ? 1.12 : 1).add(mira); // in units of D
  E.camera.fov = fov; E.camera.position.set(0, 0, 0); const giro = (-58 * Math.PI / 180) * (1 - ss(9, 24, t)); camM.lookAt(pos, mira, V(0, 1, 0).applyAxisAngle(pos.clone().sub(mira).normalize(), giro)); E.camera.quaternion.setFromRotationMatrix(camM); E.camera.updateProjectionMatrix();
  for (const w of MUNDOS) { const s = w.m / D; M.copy(w.rot).multiply(S.makeScale(s, s, s)); M.setPosition(w.o.x / D - pos.x, w.o.y / D - pos.y, w.o.z / D - pos.z); for (const c of w.capas) { c.obj.matrix.copy(M); c.obj.matrixWorldNeedsUpdate = true; c.u.uEsc.value = s; } }
  U.uT.value = reloj; U.uH.value = E.H; U.uPx.value = E.H / (2 * Math.tan((fov * Math.PI) / 360)); U.uFoco.value = pos.clone().sub(mira).length() * (t < 4 ? 0.8 + 0.2 * ss(0, 4, t) : 1); U.uAp.value = ap;
  const g = (...k: [number, number][]) => { let i = 0; while (i < k.length - 2 && l > k[i + 1][0]) i++; return Math.exp(Math.log(k[i][1]) + (Math.log(k[i + 1][1]) - Math.log(k[i][1])) * Math.min(1, Math.max(0, (l - k[i][0]) / (k[i + 1][0] - k[i][0])))); };
  const pon = (c: Capa, a: number, v = 0, w = 0) => { c.obj.visible = a > 0.002; c.u.uA.value = a; if (c.u.uV) { c.u.uV.value = v; c.u.uW.value = w; } };
  const div = Math.min(1, Math.max(0, (t - 5.2) / 6.4)), anillos = t < 11 ? -1 : 2 ** ((t - 11) * 0.86) - 1, aCel = 1 - ss(-3.75, -3.2, l), aTej = 1 - ss(-2.35, -1.6, l), aArb = 1 - ss(2.0, 2.55, l);
  pon(cCel, aCel * g([-4.2, 1], [-3.4, 0.35]), div); const gT = g([-3.0, 1], [-2.55, 0.42], [-2.1, 0.10], [-1.6, 0.03]), verde = ss(-3.0, -2.45, l); for (const c of [cTejH, cTejG]) (c.u.uTinte.value as THREE.Vector3).set(1 - 0.72 * verde, 1 + 0.25 * verde, 1 - 0.1 * verde);
  pon(cTejH, t < 11 ? 0 : aTej * gT, anillos, 1); pon(cTejG, t < 11 ? 0 : aTej * gT * 1.5, anillos, 1 - aCel);
  const aHoj = ss(-3.0, -2.3, l) * (1 - ss(-0.35, 0.3, l)), vh = (D / W.M_HOJA) * 1.25; pon(cHojH, aHoj * g([-2.6, 0.30], [-1.7, 0.42], [-1.0, 0.62], [-0.5, 0.5]), vh); pon(cHojG, aHoj * g([-3, 0.13], [-2.4, 0.10], [-1.7, 0.13], [-1.0, 0.34], [-0.4, 0.2]), vh);
  const crece = 0.05 + 1.3 * ss(-0.6, 1.25, l); pon(cArbH, ss(-0.55, 0.05, l) * aArb * g([-0.2, 0.7], [0.5, 0.42], [1.3, 1.4], [2.2, 0.6]), crece); pon(cArbG, ss(-0.55, 0.05, l) * aArb * g([1.0, 0.6], [1.4, 0.9], [2.2, 0.15]), crece); pon(cArbL, ss(-1.0, -0.1, l) * aArb * g([-0.8, 0.55], [-0.2, 0.20], [0.5, 0.034], [1.0, 0.060], [1.3, 0.10], [2.2, 0.05]), D * 0.95 + 0.5);
  const vv = (D / 1000) * 1.6 + 0.02; pon(cValG, ss(1.75, 2.5, l) * g([2.3, 0.35], [2.9, 0.75], [3.3, 1.5], [3.6, 2.2]), vv * 1.6); pon(cValT, ss(1.2, 1.75, l) * g([1.6, 2.4], [2.0, 1.6], [2.5, 0.9], [2.9, 0.42], [3.25, 0.09], [3.6, 0.035]), vv * 1.6, 1 - aArb); pon(cEsp, ss(2.6, 3.2, l) * 0.55, vv * 1.6); tapa.visible = l > 2.2;
  pon(cCielo, 70 * ss(1.7, 3.2, l)); pon(cCieloE, 36 * ss(2.6, 3.3, l)); cCielo.obj.matrixWorldNeedsUpdate = true; pon(cPolvo, 0.55 * (1 - ss(1.2, 2.6, l)), (l / 4.6) * 2.302585); cPolvo.obj.matrix.makeTranslation(mira.x - pos.x, mira.y - pos.y, mira.z - pos.z);
  pon(cTu, ss(18.6, 20.5, t) * (0.8 + 0.2 * Math.sin(reloj * 1.7))); cTu.obj.matrix.copy(S.makeScale(1, 1, 1)).setPosition(-pos.x, -pos.y, -pos.z); cTu.u.uEsc.value = (l > 2.2 ? 0.9 : 1) * 0.022; cTu.obj.matrixWorldNeedsUpdate = true;
  E.bloom.strength = 0.42; E.bloom.radius = 0.65; E.bloom.threshold = 0.10; E.renderer.toneMappingExposure = 1.1 * (0.12 + 0.88 * ss(0, 2.6, t)); E.render(reloj);
  const fr = FRASES.find((x) => t >= x[0] && t < x[1]), id = fr?.[2] ?? ''; if (id !== escrito) { escrito = id; if (fr) { h1.textContent = fr[2]; p1.textContent = fr[3]; } }
  const a = fr ? ss(fr[0], fr[0] + 0.8, t) * ss(fr[1], fr[1] - 0.8, t) : 0; h1.style.opacity = String(a); p1.style.opacity = String(a * 0.78); const e = Math.floor(Math.log10(0.72 * D)); if (e !== potencia) { potencia = e; b1.innerHTML = `10<sup>${String(e).replace('-', '−')}</sup><i>m</i>`; } hilo.style.width = `${(t / FIN) * 100}%`;
}
function fotografiar() {
  const c = new THREE.OrthographicCamera(-6.8, 6.8, 6.8 + 5.4, -6.8 + 5.4, 0.1, 60), cam = E.camera; c.position.set(0, 0, 0); void cam;
  for (const o of E.scene.children) o.visible = false;
  const m = new THREE.Matrix4().makeTranslation(0, 0, -20); U.uPx.value = (256 / 13.6) * 20; U.uH.value = 900; U.uFoco.value = 20; U.uAp.value = 0;
  for (const k of [cArbH, cArbL]) { k.obj.visible = true; k.obj.matrix.copy(m); k.obj.matrixWorldNeedsUpdate = true; k.u.uEsc.value = 1; k.u.uV.value = 30; } cArbH.u.uA.value = 0.14; cArbL.u.uA.value = 0.035;
  c.updateProjectionMatrix(); c.updateMatrixWorld(); const g = E.renderer; g.setRenderTarget(foto); g.clear(); g.render(E.scene, c); g.setRenderTarget(null);
}

let t = Number(q.get('t') ?? 0), corre = !q.has('t'), antes = 0, suave = 16, bajo = 0; const boton = document.querySelector<HTMLButtonElement>('#pausa')!;
const pausar = (v: boolean) => { corre = v; boton.textContent = v ? 'Pausa' : t >= FIN ? 'Otra vez' : 'Seguir'; };
const alterna = () => { if (!corre && t >= FIN) t = 0; pausar(!corre); };
boton.onclick = alterna; addEventListener('keydown', (e) => { if (e.key === ' ' && e.target !== boton) { e.preventDefault(); alterna(); } if (e.key === 'ArrowRight') t = Math.min(FIN, t + 1); if (e.key === 'ArrowLeft') t = Math.max(0, t - 1); });
let meta = 0; addEventListener('wheel', (e) => { meta += e.deltaY * 0.006; }, { passive: true });
const barra = document.querySelector<HTMLElement>('#barra')!; barra.onpointerdown = (e) => { barra.setPointerCapture(e.pointerId); t = (e.clientX / innerWidth) * FIN; }; barra.onpointermove = (e) => { if (e.buttons) t = (e.clientX / innerWidth) * FIN; };
let y0 = 0; canvas.onpointerdown = (e) => { y0 = e.clientY; }; canvas.onpointermove = (e) => { if (e.buttons) { meta += (y0 - e.clientY) * 0.03; y0 = e.clientY; } };
if (matchMedia('(pointer: coarse)').matches) document.querySelector('#ayuda')!.textContent = 'desliza: avanzar o volver';
fotografiar();
// Everything goes to the graphics card now, so nothing stops when a world comes in.
if (!fijo) { for (const x of [1, 12, 17, 21, 30, 38, 44, 48, 53, 60, FIN]) cuadro(x); E.renderer.getContext().finish(); }
if (!fijo) requestAnimationFrame(function vuelta(ms) {
  const dt = Math.min(0.1, (ms - (antes || ms)) / 1000); antes = ms; if (dt && dt < 0.09) suave += (dt * 1000 - suave) * 0.04; if (corre) t += dt; const paso = meta * Math.min(1, dt * 6); meta -= paso; t = Math.min(FIN, Math.max(0, t + paso)); if (corre && t >= FIN) pausar(false);
  // Lower the resolution if the machine cannot keep up.
  if (suave > 21 && ms - bajo > 2500 && E.dpr > 0.75 && ms > 4000) { bajo = ms; E.dpr = Math.max(0.75, E.dpr * 0.85); }
  cuadro(t, ms / 1000); requestAnimationFrame(vuelta);
});
Object.assign(window, { viaje: { FIN, cuadro, ir: (x: number) => { t = x; }, estado: () => ({ t, ms: +suave.toFixed(1), dpr: E.dpr }), n: { cel: cel.p.length / 3, tejH: tej.hebras.a.length / 3, tejG: tej.granos.p.length / 3, hojH: hoj.hebras.a.length / 3, hojG: hoj.granos.p.length / 3, arbH: arb.hebras.a.length / 3, arbG: arb.granos.p.length / 3, valG: val.granos.p.length / 3, valT: val.arboles.p.length / 3, mia: arb.mia.toArray(), alto: arb.alto, listo: performance.now() } } });
