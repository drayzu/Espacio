import { clamp, smoothstep as ss } from './engine/math';
import { CAPITULOS, FRASES, MARCAS, ROTULOS, UI, type Lang } from './textos';

/** Everything drawn in 2D over the film: the captions, the phrases, the scale and its ruler, the sheet. */

export const FONT = {
  serif: (px: number) => `${px}px "Instrument Serif"`,
  italic: (px: number) => `italic ${px}px "Instrument Serif"`,
  mono: (px: number) => `500 ${px}px "Geist Mono Variable"`,
  sans: (px: number) => `500 ${px}px "Geist Variable"`,
};
export const ink = (a = 1) => `rgba(236,231,219,${a})`;
export const ac = (a = 1) => `rgba(130,240,208,${a})`;
const TINTA_LUZ = 'rgba(255,178,142,1)';
type G = CanvasRenderingContext2D;

export function wrap(g: G, text: string, maxW: number) {
  const out: string[] = [];
  let l = '';
  for (const w of text.split(' ')) {
    const t = l ? `${l} ${w}` : w;
    if (g.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t;
  }
  if (l) out.push(l);
  return out;
}
export const angosto = (W: number, u: number) => W / u < 760;
const asoma = (P: number, a: number, b: number) => ss(a, a + 0.9, P) * (1 - ss(b - 0.7, b, P));

interface Palabra { t: string; x: number; y: number; w: number }
/** A phrase laid out word by word, centred at (cx, cy). */
function componer(g: G, texto: string, cx: number, cy: number, ancho: number, alto: number): Palabra[] {
  // (As even as they can be: no word left alone on the last line.)
  let ls = wrap(g, texto, ancho); const n = ls.length;
  if (n > 1) for (let a = ancho * 0.96; a > ancho / n * 0.9; a *= 0.96) { const l2 = wrap(g, texto, a); if (l2.length > n) break; ls = l2; }
  const e = g.measureText(' ').width, out: Palabra[] = [];
  ls.forEach((l, i) => {
    let x = cx - g.measureText(l).width / 2; const y = cy + (i - (ls.length - 1) / 2) * alto;
    for (const t of l.split(' ')) { const w = g.measureText(t).width; out.push({ t, x, y, w }); x += w + e; }
  });
  return out;
}

/** Each word comes into its place on its own, out of the dark; they leave together. */
function decir(g: G, u: number, ps: Palabra[], P: number, d: number, h: number, calma: boolean) {
  const n = ps.length, reparto = Math.min(1.6, 0.18 * n), sale = 1 - ss(h - 0.9, h, P);
  ps.forEach((w, i) => {
    const e = ss(0, 0.9, P - d - (i / n) * reparto), a = e * sale;
    if (a < 0.01) return;
    g.globalAlpha = a;
    g.fillText(w.t, w.x, w.y + (calma ? 0 : (1 - e) * 11 * u - (1 - sale) * 7 * u));
  });
}
/** A soft shade behind words that go over the film. */
function velar(g: G, u: number, cx: number, cy: number, R: number, a: number) {
  if (a < 0.01) return;
  g.save(); g.globalAlpha = a; g.shadowBlur = 0; g.translate(cx, cy); g.scale(1, 0.32);
  const so = g.createRadialGradient(0, 0, 0, 0, 0, R); so.addColorStop(0, 'rgba(0,0,0,0.60)'); so.addColorStop(0.6, 'rgba(0,0,0,0.28)'); so.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = so; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
}

export interface Mundo { t: number; reposo: number; calma: boolean; /** How far the plate is open (0–1): the phrases move over to make room. */ lamina: number }

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const potencia = (n: number) => `10${n < 0 ? '⁻' : ''}${String(Math.abs(n)).split('').map((d) => SUP[+d]).join('')}`;
/** A size said in the unit one would use. e: metres, as a power of ten. */
export function tamano(e: number, lang: Lang) {
  const es = lang === 'es', num = (x: number) => { const y = Number(x.toPrecision(x < 10 ? 2 : 2)); return y.toLocaleString(es ? 'es-CL' : 'en-US', { maximumFractionDigits: y < 10 ? 1 : 0 }).replace(/\./g, es && y >= 1000 ? ' ' : '.'); };
  const U: [number, string, string][] = [[-34.79, 'longitudes de Planck', 'Planck lengths'], [-15, 'femtómetros', 'femtometres'], [-12, 'picómetros', 'picometres'], [-9, 'nanómetros', 'nanometres'], [-6, 'micrómetros', 'micrometres'], [-3, 'milímetros', 'millimetres'], [0, 'metros', 'metres'], [3, 'kilómetros', 'kilometres'], [11.175, 'distancias al Sol', 'times the distance to the Sun'], [15.976, 'años luz', 'light-years'], [21.976, 'millones de años luz', 'million light-years'], [24.976, es ? 'mil millones de años luz' : '', 'billion light-years']];
  if (e < -30) return `${num(10 ** (e + 34.79))} ${es ? U[0][1] : U[0][2]}`; if (e < -17.5) return '';
  let u = U[1]; for (const x of U.slice(1)) if (e >= x[0] - 0.02) u = x; const v = 10 ** (e - u[0]); if (v > 99999 && u[0] === 3) { const M = v / 1e6; return es ? `${num(M)} ${M < 1.5 ? 'millón' : 'millones'} de kilómetros` : `${num(M)} million kilometres`; } if (u[0] === 24.976 && es) return `${num(v * 1000)} millones de años luz`; return `${num(v)} ${es ? u[1] : u[2]}`;
}
/** The scale: ten to the something. In the fall it is as large as the screen; then it goes to its corner. grande 1 … 0. */
export function escala(g: G, u: number, W: number, H: number, lang: Lang, o: { e: number; a: number; grande: number; signo?: string; bajo?: string; calma: boolean }) {
  if (o.a < 0.01) return;
  const chico = angosto(W, u), x0 = (chico ? 26 : 44) * u, k = o.grande, px = (chico ? 40 : 46) * u * (1 - k) + Math.min(H * 0.34, W * 0.26) * k, n = Math.round(o.e), [b, ex] = o.signo ? o.signo.split('^') : ['10', String(n).replace('-', '−')];
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 16 * u; g.globalAlpha = o.a * (1 - 0.22 * k); g.fillStyle = ink();
  g.font = FONT.serif(px); const wb = g.measureText(b).width; g.font = FONT.serif(px * 0.56); const we = ex ? g.measureText(ex).width : 0, w = wb + we + px * 0.05, x = x0 * (1 - k) + (W / 2 - w / 2) * k, y = (H - (chico ? 58 : 50) * u) * (1 - k) + (H * 0.5 + px * 0.34) * k;
  g.font = FONT.serif(px); g.fillText(b, x, y); if (ex) { g.font = FONT.serif(px * 0.56); g.fillText(ex, x + wb + px * 0.04, y - px * 0.40); }
  g.font = FONT.serif(px * 0.40); g.globalAlpha *= 0.55; if (!o.signo) g.fillText('m', x + w + px * 0.10, y);
  const t = o.bajo ?? (k < 0.5 ? tamano(o.e, lang) : ''); if (t) { g.globalAlpha = o.a * 0.62 * (1 - k); g.font = FONT.mono((chico ? 9 : 10) * u); g.letterSpacing = `${0.7 * u}px`; g.fillText((o.bajo ? '' : lang === 'es' ? '≈ ' : '≈ ') + t + (o.bajo ? '' : lang === 'es' ? ' de alto' : ' tall'), x0, H - (chico ? 40 : 30) * u); }
  g.restore();
}

export function dibujar(g: G, u: number, W: number, H: number, P: number, lang: Lang, o: Mundo) {
  const L = lang === 'es' ? 0 : 1, chico = angosto(W, u), x = (chico ? 26 : 44) * u, ancho = chico ? W - 2 * x - 14 * u : 440 * u;
  const cap = CAPITULOS.filter(([d]) => P >= d).at(-1)![1][L], hay = ROTULOS.filter(([d, h]) => P > d && P < h), velo = Math.max(...hay.map(([d, h]) => asoma(P, d, h)), 0);
  g.save();
  if (velo > 0.01) {
    const R = 560 * u; g.save(); g.translate(x + 170 * u, H - 100 * u); g.scale(1.15, 0.58); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(0,0,0,${0.70 * velo * (0.5 + 0.5 * Math.cos((Math.PI * i) / 8))})`);
    g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
  }
  g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 14 * u;
  for (const [d, h, n, t] of hay) {
    const a = asoma(P, d, h); g.font = FONT.sans(16 * u); const ls = wrap(g, t[L], ancho), y0 = H - (chico ? 128 : 122) * u - (ls.length - 1) * 23 * u; g.globalAlpha = a;
    if (cap) { g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = TINTA_LUZ; g.fillText(cap.toUpperCase(), x, y0 - 70 * u); g.letterSpacing = '0px'; }
    g.font = FONT.italic(36 * u); { const m = g.measureText(n[L]).width, cabe = W - 2 * x; if (m > cabe) g.font = FONT.italic((36 * u * cabe) / m); } g.fillStyle = ink(); g.fillText(n[L], x, y0 - 30 * u);
    g.font = FONT.sans(16 * u); g.fillStyle = ink(0.9); ls.forEach((l, i) => { g.globalAlpha = a * ss(0.25 + i * 0.22, 1.1 + i * 0.22, P - d); g.fillText(l, x, y0 + i * 23 * u); });
  }
  // ---- Alone, on the film.
  const libre = W - (chico ? 0 : 514 * u * o.lamina), cx = libre / 2;
  for (const [d, h, t, y, tam] of FRASES) {
    if (P < d || P > h) continue; const px = Math.max(tam * (chico ? 0.76 : 1), 19) * u, an = libre * (chico ? 0.84 : 0.60 + 0.24 * o.lamina);
    g.font = FONT.italic(px); g.fillStyle = ink(0.97); g.shadowBlur = 26 * u; g.shadowColor = 'rgba(0,0,0,0.9)'; const ps = componer(g, t[L], cx, H * y, an, px * 1.18);
    if (P > 10) velar(g, u, cx, H * y, (chico ? 320 : 520) * u, asoma(P, d, h)); decir(g, u, ps, P, d, h, o.calma);
  }
  g.restore();
}

/** The ruler, at the right: every power of ten from the bottom to the edge of what can be seen, and the dotted ones past it. A light climbs it. */
export function regla(g: G, u: number, W: number, H: number, e: number, lang: Lang, k: number) {
  if (k < 0.01) return; const chico = angosto(W, u), x = W - (chico ? 13 : 40) * u, y0 = H * (chico ? 0.70 : 0.82), y1 = H * (chico ? 0.20 : 0.17), A = -35, B = 31, Y = (l: number) => y0 + ((l - A) / (B - A)) * (y1 - y0), y = Y(clamp(e, A, B)), L = lang === 'es' ? 0 : 1;
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'right'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10 * u; g.fillStyle = ink();
  for (let l = A; l <= B; l++) { const c = Math.abs(Y(l) - y), sabe = l >= -19 && l <= 27, w = (l % 5 === 0 ? 9 : 5) * u; g.globalAlpha = k * (0.15 + 0.55 * Math.exp(-((c / (30 * u)) ** 2))); if (sabe) g.fillRect(x - w, Y(l) - 0.5 * u, w, Math.max(1, u)); else { g.beginPath(); g.arc(x - 2 * u, Y(l), 0.9 * u, 0, 7); g.fill(); } }
  // Where you are in it: your size, and the middle of it all.
  for (const [l, t] of MARCAS) { const c = Math.abs(Y(l) - y), a = 0.34 + 0.5 * Math.exp(-((c / (26 * u)) ** 2)); g.globalAlpha = k * a; g.fillStyle = ac(); g.fillRect(x - 13 * u, Y(l) - 0.7 * u, 13 * u, Math.max(1.2, 1.4 * u)); if (!chico && c > 13 * u) { g.font = FONT.mono(9 * u); g.fillText(t[L], x - 20 * u, Y(l)); } }
  const gr = g.createLinearGradient(0, y, 0, y0); gr.addColorStop(0, ink(0.9)); gr.addColorStop(1, ink(0)); g.globalAlpha = k * 0.8; g.fillStyle = gr; g.fillRect(x - 0.7 * u, y, Math.max(1, 1.2 * u), Math.max(0, y0 - y));
  g.globalAlpha = k; g.shadowColor = 'rgba(255,190,150,1)'; g.shadowBlur = 16 * u; g.fillStyle = '#fff6ee'; g.beginPath(); g.arc(x, y, 3 * u, 0, 7); g.fill(); g.restore();
}

/** The title, over the foam. */
export function titulo(g: G, u: number, W: number, H: number, P: number, d: number, lang: Lang) {
  const a = ss(d, d + 1.2, P) * (1 - ss(d + 6.2, d + 7.4, P)); if (a < 0.01) return; const y = H * 0.48;
  g.save(); velar(g, u, W / 2, y - 10 * u, 560 * u, a); velar(g, u, W / 2, y - 10 * u, 420 * u, a); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 24 * u; g.globalAlpha = a;
  g.font = FONT.mono(11 * u); g.letterSpacing = `${3 * u}px`; g.fillStyle = TINTA_LUZ; g.fillText('HORIZONTES · 01', W / 2, y - 92 * u);
  g.font = FONT.serif(128 * u); g.fillStyle = ink(); g.letterSpacing = `${(1 - ss(d, d + 3, P)) * 34 * u}px`; g.fillText('Espacio', W / 2, y + 16 * u); g.letterSpacing = '0px';
  g.font = FONT.italic(27 * u); g.fillStyle = ink(0.88); g.globalAlpha = a * ss(d + 1.2, d + 2.4, P); g.fillText(UI[lang].sub, W / 2, y + 64 * u); g.restore();
}

/** The sheet (key I). */
export function lamina(g: G, u: number, W: number, H: number, l: { titulo: string; parrafos: string[]; fuentes: string }, a: number, lang: Lang) {
  if (a <= 0.01) return;
  const chico = angosto(W, u), w = chico ? W - 48 * u : 440 * u, x = W - w - (chico ? 24 : 44) * u + (1 - a) * 30 * u;
  g.save(); g.globalAlpha = a; g.fillStyle = chico ? 'rgba(6,8,9,0.97)' : 'rgba(6,8,9,0.93)'; g.fillRect(x - 30 * u, 0, w + 90 * u, H);
  g.fillStyle = ink(0.18); g.fillRect(x - 30 * u, 0, Math.max(1, u), H);
  g.textBaseline = 'alphabetic'; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = TINTA_LUZ; g.fillText(UI[lang].lamina.toUpperCase(), x, 96 * u); g.letterSpacing = '0px';
  g.font = FONT.italic(34 * u); g.fillStyle = ink(); g.fillText(l.titulo, x, 140 * u);
  let z = 15; const alto = () => { g.font = FONT.sans(z * u); let y = 184 * u; for (const p of l.parrafos) y += wrap(g, p, w).length * z * 1.5 * u + z * 0.9 * u; g.font = FONT.sans(z * 0.8 * u); return y + wrap(g, l.fuentes, w).length * z * 1.2 * u + 20 * u; };
  while (z > 9 && alto() > H - 30 * u) z -= 0.5;
  let y = 184 * u; g.font = FONT.sans(z * u); g.fillStyle = ink(0.86);
  for (const p of l.parrafos) { for (const s of wrap(g, p, w)) { g.fillText(s, x, y); y += z * 1.5 * u; } y += z * 0.9 * u; }
  g.font = FONT.sans(z * 0.8 * u); g.fillStyle = ink(0.55); for (const s of wrap(g, l.fuentes, w)) { g.fillText(s, x, y); y += z * 1.2 * u; }
  g.restore();
}
