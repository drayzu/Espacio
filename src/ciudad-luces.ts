import * as THREE from 'three';
import { CIUDADES } from './ciudades';

/**
 * Where people are, at night: real metropolitan areas (src/ciudades.ts) and, around them, the towns
 * that gather near a big city, drawn only on land (the map of the Earth says where). Red: today.
 * Green: the places that lit first, two hundred years ago.
 */
const azarDe = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Lit first: western Europe, the north east of America, Japan. */
const primeras = (la: number, lo: number) => (la > 40 && la < 60 && lo > -9 && lo < 20 ? 1 : la > 36 && la < 45 && lo > -90 && lo < -68 ? 0.8 : la > 33 && la < 37 && lo > 134 && lo < 141 ? 0.4 : 0);

export function luzDeCiudades(mapa: HTMLImageElement | ImageBitmap) {
  const W = 4096, H = 2048, c = document.createElement('canvas'); c.width = W; c.height = H;
  const m = document.createElement('canvas'); m.width = 1024; m.height = 512; const gm = m.getContext('2d', { willReadFrequently: true })!; gm.drawImage(mapa, 0, 0, 1024, 512); const d = gm.getImageData(0, 0, 1024, 512).data;
  const tierra = (x: number, y: number) => { const i = (Math.min(511, Math.max(0, Math.floor(y / 4))) * 1024 + (((Math.floor(x / 4) % 1024) + 1024) % 1024)) * 4; return d[i + 2] < d[i] + 14 || d[i] > 200; };
  const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  const az = azarDe(7), gauss = () => Math.sqrt(-2 * Math.log(1 - az())) * Math.cos(6.2831853 * az());
  const punto = (x: number, y: number, r: number, a: number, p: number) => { const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4), v = Math.round(255 * Math.min(1, a)), w = Math.round(255 * Math.min(1, a * p)); gr.addColorStop(0, `rgb(${v},${w},0)`); gr.addColorStop(0.35, `rgb(${v * 0.42 | 0},${w * 0.42 | 0},0)`); gr.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = gr; g.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); };
  const total = CIUDADES.reduce((a, x) => a + x[2], 0);
  for (const [la, lo, mill] of CIUDADES) {
    const x = ((lo + 180) / 360) * W, y = ((90 - la) / 180) * H, k = Math.sqrt(mill), p = primeras(la, lo), es = 1 / Math.max(0.3, Math.cos((la * Math.PI) / 180));
    punto(x, y, 2.0 + 0.95 * k, 0.95, p);
    // Its towns, near and then farther, and the roads that leave it.
    const n = Math.round((mill / total) * 17000) + 40;
    for (let i = 0; i < n; i++) { const lejos = az() < 0.35, s = (lejos ? 52 : 15) * (0.6 + 0.12 * k), px = x + gauss() * s * es, py = y + gauss() * s; if (tierra(px, py)) punto(px, py, 0.7 + 1.5 * az() ** 4, (lejos ? 0.30 : 0.48) * (0.4 + 0.8 * az()), p * (az() < 0.4 ? 1 : 0.2)); }
    for (const [la2, lo2] of CIUDADES) { const dx = ((lo2 - lo) / 360) * W, dy = ((la - la2) / 180) * H, L = Math.hypot(dx, dy); if (L < 6 || L > 150) continue; for (let t = 0; t < L; t += 2.6) { const px = x + (dx * t) / L + gauss() * 1.2, py = y + (dy * t) / L + gauss() * 1.2; if (tierra(px, py) && az() < 0.6) punto(px, py, 0.7, 0.24, p * 0.5); } }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

