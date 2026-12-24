import letra from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url';
import { MUNDOS } from './index';

/** A worker: it is asked for a world by its name and gives back its lists. (Some worlds write: they need the work's letter.) */
const lista = (async () => { try { const f = new FontFace('Instrument Serif', `url(${new URL(letra, self.location.href).href})`); await f.load(); (self as unknown as { fonts: FontFaceSet }).fonts.add(f); } catch { /* another serif, then */ } })();
self.onmessage = async (e: MessageEvent<{ nombre: string; n: number }>) => {
  await lista;
  const { nombre, n } = e.data, datos = MUNDOS[nombre].hace(n), t: Transferable[] = [];
  for (const p of Object.values(datos)) for (const a of Object.values(p)) t.push(a.buffer as ArrayBuffer);
  (self as unknown as Worker).postMessage({ nombre, datos }, t);
};
