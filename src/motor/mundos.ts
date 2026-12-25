import { ss } from '../engine/curvas';
import * as THREE from 'three';
import { MUNDOS } from '../mundos';
import { crearCapa, type Capa, type Datos } from './luz';
import type { Marco } from '../viaje';

/** How a world is set at a moment: light, two values and four more for its shader, the light of each part, its place in its stretch. */
export interface Puesto { a: number; v?: number; w?: number; q?: [number, number, number, number]; partes?: Record<string, number>; tinte?: [number, number, number]; o?: [number, number, number]; esc?: number; m?: THREE.Matrix3; /** Its light is its own: it does not come and go with its stretch. */ propio?: boolean }
interface Vivo { capas: Record<string, Capa>; nace: number; puesto: boolean }

/**
 * The worlds: made in workers, in the order of the journey, and kept (on a phone, only those near).
 * A world that is not ready yet is simply dark, and lights up when it comes.
 */
export function crearMundos(scene: THREE.Scene, renderer: THREE.WebGLRenderer, texturas: Record<string, THREE.IUniform>, parte: number, quieto = false) {
  const vivos = new Map<string, Vivo>(), pedidos = new Set<string>(), cola: string[] = [], libres: Worker[] = [], esperan = new Map<string, (() => void)[]>(), nuevos: { n: string; capas: Capa[] }[] = [];
  const mezcla = new THREE.Matrix4(), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true }), ojo = new THREE.PerspectiveCamera(); let alLlegar: ((n: string, v: Record<string, Capa>) => void) | null = null;
  const reparte = () => { while (cola.length && libres.length) { const n = cola.shift()!; libres.pop()!.postMessage({ nombre: n, n: parte }); } };
  for (let i = 0; i < Math.max(2, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)); i++) {
    const w = new Worker(new URL('../mundos/obrero.ts', import.meta.url), { type: 'module' }); libres.push(w);
    w.onmessage = (e: MessageEvent<{ nombre: string; datos: Record<string, Datos> }>) => { libres.push(w); const { nombre, datos } = e.data, capas: Record<string, Capa> = {}; for (const [k, d] of Object.entries(datos)) { const o = MUNDOS[nombre].partes[k]; capas[k] = crearCapa(d, o, o.mapa ? texturas[o.mapa] : undefined); scene.add(capas[k].obj); } vivos.set(nombre, { capas, nace: -1, puesto: false });
      // (Its programs first, on the side: a world drawn before they are ready stops the page until they are.)
      const solo = new THREE.Scene(); solo.children = Object.values(capas).map((c) => c.obj); const r = renderer.getRenderTarget(); renderer.setRenderTarget(rt); const pronto = renderer.compileAsync(solo, ojo); renderer.setRenderTarget(r);
      void pronto.catch(() => {}).then(() => nuevos.push({ n: nombre, capas: Object.values(capas) })); reparte(); };
    w.onerror = (e) => console.error('mundo', e.message);
  }
  /** What has just come goes to the graphics card now, one layer at a time, before it is needed. */
  const estrenar = () => {
    if (!nuevos.length) return false; const { n, capas } = nuevos[0], v = vivos.get(n), c = capas.shift(); if (!capas.length) nuevos.shift(); if (!v || !c) return true; const antes = scene.children.filter((o) => o.visible); for (const o of antes) o.visible = false;
    c.obj.visible = true; c.u.uA && (c.u.uA.value = 0); const r = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene, ojo); renderer.setRenderTarget(r); c.obj.visible = false; for (const o of antes) o.visible = true;
    if (capas.length) return true; v.puesto = true; alLlegar?.(n, v.capas); for (const f of esperan.get(n) ?? []) f(); esperan.delete(n); return true;
  };
  return {
    pedir(ns: string[]) { for (const n of ns) { if (!MUNDOS[n]) throw new Error(`mundo: ${n}`); if (!pedidos.has(n)) { pedidos.add(n); cola.push(n); } } reparte(); },
    /** To the front of the queue. */
    urge(n: string) { const i = cola.indexOf(n); if (i > 0) { cola.splice(i, 1); cola.unshift(n); } },
    listos: (ns: string[]) => Promise.all(ns.filter((n) => !vivos.get(n)?.puesto).map((n) => new Promise<void>((r) => esperan.set(n, [...(esperan.get(n) ?? []), r])))),
    estrenar,
    al(f: typeof alLlegar) { alLlegar = f; },
    cuantos: () => [...vivos].map(([n, v]) => [n, ...Object.entries(v.capas).map(([k, c]) => `${k}:${((c.obj as THREE.Points).geometry as THREE.InstancedBufferGeometry).instanceCount < 1e9 ? ((c.obj as THREE.Points).geometry as THREE.InstancedBufferGeometry).instanceCount : (c.obj as THREE.Points).geometry.attributes.position.count}`)]),
    nombre: (o: THREE.Object3D) => { for (const [n, v] of vivos) for (const [k, c] of Object.entries(v.capas)) if (c.obj === o) return `${n}.${k}`; },
    get faltan() { return [...pedidos].filter((n) => !vivos.get(n)?.puesto); },
    soltar(n: string) { const v = vivos.get(n); if (!v?.puesto) return; for (const c of Object.values(v.capas)) c.soltar(); vivos.delete(n); pedidos.delete(n); },
    apagar() { for (const v of vivos.values()) for (const c of Object.values(v.capas)) c.obj.visible = false; },
    poner(n: string, p: Puesto, d: Marco, a: number, ahora: number) {
      const v = vivos.get(n); if (!v?.puesto) return; if (v.nace < 0) v.nace = ahora; const nace = quieto ? 1 : Math.min(1, (ahora - v.nace) / 0.7 + 0.001);
      const esc = (p.esc ?? 1) * d.esc, m = (p.m ? new THREE.Matrix3().multiplyMatrices(d.m, p.m) : d.m).elements, o = p.o ? new THREE.Vector3(...p.o).multiplyScalar(d.esc).applyMatrix3(d.m).add(d.o) : d.o;
      mezcla.set(m[0] * esc, m[3] * esc, m[6] * esc, o.x, m[1] * esc, m[4] * esc, m[7] * esc, o.y, m[2] * esc, m[5] * esc, m[8] * esc, o.z, 0, 0, 0, 1);
      for (const [k, c] of Object.entries(v.capas)) { const negro = MUNDOS[n].partes[k].tipo === 'negro', q = p.partes?.[k] ?? 1, f = negro ? (q > 1 ? 1 : q * ss(0.2, 0.5, a)) : a * nace * q; c.obj.visible = f > (negro ? 0.02 : 0.0015); if (!c.obj.visible) continue; c.obj.matrix.copy(mezcla); c.obj.matrixWorldNeedsUpdate = true; c.u.uA.value = f; c.u.uEsc.value = esc; c.u.uV.value = p.v ?? 0; c.u.uW.value = p.w ?? 0; if (p.q) (c.u.uQ.value as THREE.Vector4).set(...p.q); (c.u.uTinte.value as THREE.Vector3).set(...(p.tinte ?? [1, 1, 1])); }
    },
  };
}
