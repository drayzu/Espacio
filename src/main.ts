import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import * as THREE from 'three';
import { damp, smoothstep } from './lib/math';
import { Chain, type WorldData, type WorldModule } from './engine/cadena';
import { Timeline } from './engine/timeline';
import { createPost } from './engine/post';
import { createScroll } from './engine/scroll';
import { createScaleDust } from './engine/polvo';
import { createHud } from './engine/hud';
import { crearSonido, type SonandoEspacio } from './engine/sonido';
import { createLamina } from './engine/lamina';
import { aperturaChoreo, createApertura } from './engine/apertura';
import { codaChoreo, DIAMETRO } from './engine/coda';
import { contactSheet } from './engine/contactos';
import { crearMundos } from './mundos';
import { AJUSTE } from './engine/cuerpos';
import { lang, switchLang, tx } from './i18n';
import { crearMarco } from './marco/marco';

/**
 * Espacio. The journey opens on you, a point in the black, and falls to the foam (engine/apertura.ts);
 * from there it is a chain of world modules, smallest first. Each brings its own choreography;
 * together they form one timeline that the page scroll moves through.
 */

const MODULES: WorldModule[] = crearMundos();

/** Scene units visible vertically at the focus, whatever the field of view (dolly zoom keeps it). */
const VIEW_H = 2;

const post = createPost(document.querySelector<HTMLCanvasElement>('#scene')!);
const { renderer, scene, camera } = post;
const root = new THREE.Group();
scene.add(root);

/**
 * Two workers generate the worlds off the main thread (the heaviest take over a second), so the
 * journey never stalls. Without workers, worlds are generated in place.
 */
function workshop(): ((id: string) => Promise<WorldData>) | undefined {
  try {
    const pending = new Map<number, { resolve: (d: WorldData) => void; reject: (e: unknown) => void }>();
    const workers = [0, 1].map(() => {
      const w = new Worker(new URL('./engine/taller.ts', import.meta.url), { type: 'module' });
      w.onmessage = (ev: MessageEvent<{ ticket: number; data?: WorldData; error?: string }>) => {
        const job = pending.get(ev.data.ticket);
        pending.delete(ev.data.ticket);
        if (ev.data.error !== undefined) job?.reject(ev.data.error);
        else job?.resolve(ev.data.data!);
      };
      w.onerror = () => {
        for (const job of pending.values()) job.reject('worker');
        pending.clear();
      };
      return w;
    });
    let ticket = 0;
    return (id) =>
      new Promise((resolve, reject) => {
        const t = ++ticket;
        pending.set(t, { resolve, reject });
        workers[t % workers.length].postMessage({ id, ticket: t });
      });
  } catch {
    return undefined;
  }
}

const chain = new Chain(
  MODULES.map((m) => m.spec),
  root,
  workshop(),
);
// The worlds' words in the visitor's language (the page's own copy too).
for (const w of chain.worlds) {
  w.name = tx(w.name);
  w.fact = tx(w.fact);
  w.ficha = w.ficha?.map(tx);
  w.label = tx(w.label);
  w.territory = tx(w.territory);
  for (const n of w.notes ?? []) n.text = tx(n.text);
  if (w.scaleLabel) w.scaleLabel = { ...w.scaleLabel, unit: tx(w.scaleLabel.unit) };
}
document.documentElement.lang = lang;
document.title = tx(document.title);
for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
  const text = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
  if (text) text.textContent = tx(text.textContent!.trim());
}
for (const el of document.querySelectorAll<HTMLElement>('[data-i18n-label]')) el.setAttribute('aria-label', tx(el.getAttribute('aria-label')!));
document.querySelector('meta[name="description"]')?.setAttribute('content', tx(document.querySelector('meta[name="description"]')!.getAttribute('content')!));

const tl = new Timeline({ e: chain.worlds[0].home, yaw: 0, pitch: 0, roll: 0, fov: 36 });
// The opening: from you down to the foam, where the first world takes over.
const FONDO = chain.worlds[0].home;
aperturaChoreo(tl, FONDO);
// Where each world's stretch of the journey begins (its arrival), for the ruler.
const starts = new Map<string, number>();
MODULES.forEach((m, i) => {
  starts.set(chain.worlds[i].id, tl.length);
  m.choreo(tl, chain.worlds[i]);
});
// The coda: back to our universe, which runs backwards into a point, and on to Tiempo.
codaChoreo(tl, chain.worlds.find((w) => w.id === 'universo')!.home);

const scroll = createScroll(document.querySelector<HTMLElement>('#spacer')!, tl.length);
const dust = createScaleDust(post.dpr);
scene.add(dust.points);
const sound = crearSonido();
/** The journey's moments, for the sound: a caption by its Spanish name, a world by its id (a caption wins). */
const MOMENTOS: [number, string][] = (() => {
  const m = new Map<number, string>();
  for (const [b, n] of [...[...starts].map(([id, b]): [number, string] => [b, id]), ...tl.momentos]) m.set(b, n);
  return [...m].sort((a, b) => a[0] - b[0]);
})();
/** The scene the sound plays at beat p: the last moment that has begun, and how many beats ago. */
const escenaEn = (p: number) => {
  const m = MOMENTOS.filter(([b]) => b <= p).at(-1);
  return { escena: m?.[1] ?? null, desde: m ? p - m[0] : 0 };
};
// The sound is off until asked for.
const lamina = createLamina(chain.worlds, camera);
const togglePlate = () => {
  const on = lamina.toggle();
  hud.showPlate(on);
  return on;
};
const marco = crearMarco({
  obra: 'espacio',
  lang,
  acciones: { play: () => scroll.togglePlay(), lamina: togglePlate, sonido: () => sound.toggle(), idioma: switchLang },
});
// `?lamina` opens the page with the plate layer on.
if (new URLSearchParams(location.search).has('lamina')) queueMicrotask(() => marco.lamina(togglePlate()));
// Past this exponent the scale is symbolic (the hypothetical worlds): no scale bar there.
const scaleBreaks = (() => {
  const w = chain.worlds.find((x) => x.scaleLabel);
  return w ? w.home - (w.nameSpan ?? 0.4) : Infinity;
})();
const hud = createHud(chain.worlds, (w) => tl.at(w.id), tl.length, {
  jump: (b) => scroll.jump(b),
}, (p) => tl.captionAt(p), (w) => starts.get(w.id) ?? 0);
// The foam first: the journey opens far above it, but it is the first world to show.
chain.prebuild(FONDO);

/**
 * Worlds are framed by height. On a portrait screen that would crop them at the sides, so the
 * camera shows a little more (and the readout says so).
 */
let fit = 1;
const refit = () => {
  fit = Math.max(1, Math.min(1.7, 0.78 / (innerWidth / innerHeight)));
};
refit();
addEventListener('resize', () => {
  post.resize();
  refit();
});

const apertura = createApertura(scene, VIEW_H);

const mouse = new THREE.Vector2();
const mouseTarget = new THREE.Vector2();
addEventListener('pointermove', (ev) => mouseTarget.set((ev.clientX / innerWidth) * 2 - 1, -((ev.clientY / innerHeight) * 2 - 1)));
// The keys (A, S, I, F, L) are the frame's.

// Reduced motion: the view does not lean with the pointer.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const travel = new THREE.Vector3();
const aimAt = new THREE.Vector3();
const orbit = new THREE.Quaternion();
const look = new THREE.Quaternion();
const spin = new THREE.Quaternion();
const SCREEN_AXIS = new THREE.Vector3(0, 0, 1);
const shrink = new THREE.Matrix4();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const tint = new THREE.Color();
const tintB = new THREE.Color();
const alphas = new Map<string, number>();
const alphaOf = (id: string) => alphas.get(id) ?? 0;

let last = performance.now();
let prevE = tl.get('e', 0);
let prevP = 0;
function step(now: number) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  // Reduced motion: the ambient motions (trembling particles, turning figures, pulses) hold still;
  // the journey itself still follows the scroll.
  const time = calm.matches ? 0 : now / 1000;

  const p = scroll.update(dt);
  const e = tl.get('e', p);
  // The coda shrinks the universe instead of moving the camera (orders of magnitude): for the dust
  // and the blur that reads as pulling away.
  const encoge = tl.get('encoge', p);
  const zoomSpeed = (e + encoge - prevE) / Math.max(dt, 1e-3);
  prevE = e + encoge;

  // Dolly zoom: the field of view changes, the scale at the focus does not.
  const fov = tl.get('fov', p);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  camera.fov = fov;
  camera.position.set(0, 0, VIEW_H / 2 / tanHalf);
  // A long lens sets the camera far back (the deep field's is 0.06°): the far plane follows it.
  camera.far = Math.max(200, camera.position.z * 4);
  camera.near = Math.max(0.001, camera.position.z * 1e-5);
  camera.updateProjectionMatrix();

  // The opening's veil: while it is on, no world shows (the fall passes all of them).
  const velo = tl.get('velo', p);
  chain.place(
    e,
    VIEW_H / fit,
    (i) => {
      const id = chain.worlds[i].id;
      travel.set(tl.get(`${id}.tx`, p), tl.get(`${id}.ty`, p), tl.get(`${id}.tz`, p));
      return travel.lengthSq() > 0 ? travel : null;
    },
    (i) => (velo > 0.001 ? -velo : tl.get(`${chain.worlds[i].id}.keep`, p)),
    (i) => {
      const id = chain.worlds[i].id;
      const k = tl.get(`${id}.aim`, p);
      if (k <= 0) return null;
      aimAt.set(tl.get(`${id}.ax`, p), tl.get(`${id}.ay`, p), tl.get(`${id}.az`, p));
      return { k, at: aimAt };
    },
  );

  // The coda: everything shrinks towards us, the centre of the frame.
  if (encoge > 0.0001) {
    const k = Math.pow(10, -Math.min(encoge, 6));
    shrink.makeScale(k, k, k);
    for (const w of chain.worlds) if (w.group.visible) w.group.matrix.premultiply(shrink);
  }

  // Building ahead is for the worlds the journey is about to show: during the fall, only near the foam.
  if (velo < 0.5 || e < FONDO + 4) chain.warm(e);

  // Camera: the chain's view of the current worlds, the choreography's orbit, a little mouse.
  mouse.x = damp(mouse.x, mouseTarget.x, 3, dt);
  mouse.y = damp(mouse.y, mouseTarget.y, 3, dt);
  orbit.setFromEuler(euler.set(tl.get('pitch', p), tl.get('yaw', p), tl.get('roll', p), 'YXZ'));
  look.setFromEuler(euler.set(calm.matches ? 0 : -mouse.y * 0.12, calm.matches ? 0 : mouse.x * 0.2, 0, 'YXZ'));
  // `giro` turns the picture about the line of sight (the focus stays put): a planet seen north up.
  spin.setFromAxisAngle(SCREEN_AXIS, tl.get('giro', p));
  root.quaternion.copy(spin).multiply(look).multiply(orbit).multiply(chain.view);

  // Worlds. In the coda the shrinking universe keeps its light: its points, smaller than a pixel,
  // would dim by the area they lose; instead it gathers into a white-hot point (as it was).
  const focal = renderer.domElement.height / 2 / tanHalf;
  const brillo = encoge > 0.0001 ? Math.min(40, Math.pow(10, 2 * encoge)) : 1;
  for (const w of chain.worlds) alphas.set(w.id, w.alpha);
  for (const w of chain.worlds) {
    if (!w.content || !w.group.visible) continue;
    for (const c of w.content.clouds) {
      c.u.uTime.value = time;
      c.u.uFocal.value = focal;
      c.u.uMinPx.value = 1.6 * post.dpr;
      c.u.uMaxPx.value = 22 * post.dpr;
      c.u.uAlpha.value = w.alpha * brillo;
      c.u.uCamDist.value = camera.position.z;
    }
    w.content.update?.({ time, p, e, home: w.home, tl, alpha: w.alpha * brillo, alphaOf, camera, focal, dpr: post.dpr });
  }

  const a = chain.worlds[chain.segment];
  const b = chain.worlds[chain.segment + 1];
  tint.setHex(a.tint).lerp(tintB.setHex(b.tint), chain.blend);
  // During the fall the dust is the point's colour, not that of the worlds it passes unseen, and
  // only shows while falling: before it, the point is alone in the black.
  if (velo > 0.001) tint.lerp(tintB.setRGB(0.45, 1.0, 0.85).multiplyScalar(0.8 * Math.min(1, Math.abs(zoomSpeed) / 1.5)), velo);
  // At the very end the point that hands on to Tiempo is alone in the black.
  const tono = tl.get('tono', p);
  if (tono > 1) tint.multiplyScalar(1 - 0.9 * Math.min(1, tono - 1));
  dust.update(e + encoge, zoomSpeed, innerWidth / innerHeight, tint);
  apertura.update(tl, p, e, fit, time);
  // What the readout measures: the height on screen, or in the coda the universe's own size.
  const seen = encoge > 0.0001 ? DIAMETRO - encoge : e + Math.log10(fit);
  const cromo = tl.get('cromo', p);
  hud.update(e, p, seen, { titulo: tl.get('titulo', p), cromo });
  marco.update({ p: p / tl.length, playing: scroll.playing, cromo, inicio: 1 - smoothstep(0.05, 0.6, p), fin: tl.get('relevo', p) });
  if (sound.on) sound.update({ ...escenaEn(p), ritmo: (p - prevP) / Math.max(dt, 1e-3), salto: Math.abs(p - prevP) > 3, tiempo: now / 1000, e, velocidad: zoomSpeed });
  prevP = p;

  post.render(time, zoomSpeed);
  lamina.update(e, seen, e > scaleBreaks);
}
/**
 * Adaptive quality: if frames run slow for a couple of seconds, render fewer pixels (down to 60%
 * of the density); with room to spare for a while, step back up. Only while the page is visible,
 * after the first seconds (worlds being built), and ignoring stalls (a hidden tab, a long pause).
 */
let quality = 1;
let avg = 1 / 60;
let slow = 0;
let fast = 0;
let lastRaw = performance.now();
function adapt(now: number) {
  const raw = (now - lastRaw) / 1000;
  lastRaw = now;
  if (now < 4000 || raw > 0.1 || document.visibilityState !== 'visible') return;
  avg += (raw - avg) * 0.05;
  if (avg > 1 / 40) {
    slow += raw;
    fast = 0;
  } else if (avg < 1 / 57) {
    fast += raw;
    slow = 0;
  } else {
    slow = fast = 0;
  }
  if (slow > 2 && quality > 0.6) {
    quality = Math.max(0.6, quality * 0.85);
    post.setQuality(quality);
    slow = 0;
    avg = 1 / 50;
  } else if (fast > 8 && quality < 1) {
    quality = Math.min(1, quality * 1.12);
    post.setQuality(quality);
    fast = 0;
  }
}

function frame(now: number) {
  adapt(now);
  step(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Debugging aid: `?debug` exposes the chain and timeline in the console, and
// `potencias.sheet([beats])` lays a contact sheet of the journey over the page.
if (new URLSearchParams(location.search).has('debug')) {
  const sheet = contactSheet({
    freeze: (b) => scroll.freeze(b),
    held: () => scroll.held,
    step,
    worlds: chain.worlds,
    canvas: renderer.domElement,
    labelOf: (b) => {
      let id = '';
      for (const w of chain.worlds) if (tl.at(w.id) <= b + 1e-6) id = w.id;
      return id;
    },
  });
  /** The sound of a stretch at autoplay's pace, rendered offline: a WAV file's bytes. */
  const sonar = (desde = 0, hasta = tl.length) => {
    const fps = 15;
    const cuadros: SonandoEspacio[] = [];
    for (let b = desde, k = 0; b < hasta; b += 0.55 / fps, k++) cuadros.push({ ...escenaEn(b), ritmo: 0.55, tiempo: k / fps, e: tl.get('e', b), velocidad: (tl.get('e', b + 0.01) - tl.get('e', b) + tl.get('encoge', b + 0.01) - tl.get('encoge', b)) * 55 });
    return sound.renderizar(cuadros, fps);
  };
  /** The moments the sound's score has no scene for. */
  const sinEscena = () => MOMENTOS.map(([, n]) => n).filter((n) => !sound.tiene(n));
  Object.assign(window, { potencias: { sonar, sinEscena, momentos: () => MOMENTOS, total: tl.length, chain, tl, camera, root, sound, post, renderer, sheet, step, cuerpos: AJUSTE, seek: (b: number | null) => scroll.freeze(b) } });
}
