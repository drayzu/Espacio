import type { Escenario } from './pelicula';

/**
 * Keeping up. What costs is almost always the pixels of the film, and not the same at every beat, so
 * its sharpness goes with what each moment asks of this machine: down when it is late, up again a
 * step at a time when there is room. The picture comes first: it only gives way under some 46 a second
 * that last (a passing stumble does not count),
 * and never past `piso` (pixels of film per pixel of page). The page's canvas and its words are never touched (making
 * them again stops the page for an instant), and the grain is laid at full size over it.
 *
 * Where the least sharp is not enough (it is the points that cost), the swarm thins out, little by little,
 * and fills again later: with fewer points each one gives more light, and it reads the same.
 *
 * The time is the video card's own where the browser tells it; otherwise, that between two frames.
 */
const QUIERE = 18, TARDE = 21.5;
/** What a frame costs at a sharpness, over what it costs whole: a part does not depend on the pixels. */
const parte = (n: number) => 0.2 + 0.8 * n * n;

export function crearFluidez(escenario: Escenario, piso: number, puntos?: (parte: number) => void, minimo = 1) {
  const bajo = Math.min(1, piso / escenario.dpr), PASOS = [1, 0.86, 0.74, 0.63].filter((x) => x > bajo + 0.02 || x === 1); if (bajo < 0.98) PASOS.push(bajo);
  const gl = escenario.renderer.getContext() as WebGL2RenderingContext, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const libres: WebGLQuery[] = [], cola: { q: WebGLQuery; n: number }[] = [];
  let tardes = 0, i = 0, ms: number[] = [], entre = 16, holgado = 0, espera = 30, desde = 1e9, hay = 1, quiero = 1, nace = 0, abierta = false, ultimo = 0;
  const pon = (k: number) => { i = k; escenario.nitidez = PASOS[k]; ms = []; entre = 16; holgado = 0; desde = 0; };
  const llena = (d: number) => { quiero = d; ms = []; entre = 16; holgado = 0; desde = 0; };
  /** One more frame took `t` milliseconds. */
  function anota(t: number) {
    ultimo = t; if (hay !== quiero || ++nace < 30) return; ms.push(t); if (ms.length > 5) ms.shift();
    if (ms.length < 3) return;
    const m = [...ms].sort((a, b) => a - b)[ms.length >> 1];
    tardes = m > TARDE ? tardes + 1 : Math.max(0, tardes - 2);
    if (m > TARDE) {
      if (tardes < 50) return; tardes = 0;
      // (It went up and could not stand it: the next time it waits longer.)
      if (desde < 180) espera = Math.min(espera * 2, 3600);
      if (i < PASOS.length - 1) { const cabe = (QUIERE / m) * parte(PASOS[i]); let k = i + 1; while (k < PASOS.length - 1 && parte(PASOS[k]) > cabe) k++; pon(k); }
      else if (puntos && quiero > minimo) llena(Math.max(minimo, quiero * Math.max(0.6, 15 / m)));
      return;
    }
    // (A card with little to do slows down, so what it takes now says less than it could: with some room, it is tried.)
    if (quiero < 1) { holgado = m / quiero * Math.min(1, quiero * 1.3) < QUIERE ? holgado + 3 : m < QUIERE ? holgado + 1 : 0; if (holgado > espera * 3) llena(Math.min(1, quiero * 1.3)); }
    else if (i > 0) { const sube = m * parte(PASOS[i - 1]) / parte(PASOS[i]); holgado = sube < QUIERE ? holgado + 3 : m < QUIERE ? holgado + 1 : 0; if (holgado > espera * 3) pon(i - 1); }
  }
  return {
    get estado() { return { nitidez: PASOS[i], puntos: +hay.toFixed(2), ms: +ultimo.toFixed(1), tarjeta: !!ext, espera }; },
    /** Around the drawing of the film. */
    antes() { if (!ext || cola.length > 5) return; const q = libres.pop() ?? gl.createQuery()!; gl.beginQuery(ext.TIME_ELAPSED_EXT, q); cola.push({ q, n: i }); abierta = true; },
    despues() { if (abierta) { gl.endQuery(ext.TIME_ELAPSED_EXT); abierta = false; } },
    /** Once per frame; `dt`, seconds since the one before. */
    sigue(dt: number) {
      if (document.hidden) return;
      if (hay !== quiero) { hay = Math.abs(quiero - hay) < 0.02 ? quiero : hay + Math.sign(quiero - hay) * 0.02; puntos?.(hay); }
      desde++; if (desde > 1200) espera = Math.max(30, espera >> 1), desde = 200;
      if (!ext) { if (dt > 0.09) return; entre += (dt * 1000 - entre) * 0.12; anota(entre > 20.5 ? entre : entre * 0.75); return; }
      const roto = gl.getParameter(ext.GPU_DISJOINT_EXT);
      while (cola.length && gl.getQueryParameter(cola[0].q, gl.QUERY_RESULT_AVAILABLE)) { const { q, n } = cola.shift()!; const t = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; libres.push(q); if (!roto && n === i && t > 0) anota(t); }
    },
  };
}
