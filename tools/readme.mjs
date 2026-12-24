// The cards of the README, made by the piece itself (headless Chrome, dev server on) and ffmpeg:
//   node tools/readme.mjs cover crash atom row flare heart centre bubbles
// Each: a clip on one side and, on the other, its scale, title and line; dark and light.
// Leaves docs/media/<name>-<theme>.avif (1840 px, 30 per second) and .webp (920 px, 15 per second).
import { abrir } from './cromo.mjs';
import { execFile } from 'node:child_process';
import { rmSync, statSync } from 'node:fs';
import { promisify } from 'node:util';
const correr = promisify(execFile);
// name: [from, to (beats), seconds, count, power, unit, title, line]. A line takes three rows at most.
// The cover: one single climb without a cut, from a cell to the Earth, 11.4 seconds as in the whole series; the cards, 6. (Here with the fade: 0.6 more.)
const T = {
  cover: [237, 369.5, 12, '', '', '', 'Espacio', 'From a quark to the edge of everything.'],
  crash: [86.8, 103.6, 6.6, '10', '−18', 'm', 'The edge of the seen', 'Two protons collide. Anything smaller than this, no one has ever seen.'],
  atom: [152.2, 167.2, 6.6, '10', '−10', 'm', 'If the nucleus were a lentil', 'The atom would be a cathedral. You, too, are almost all emptiness.'],
  row: [391.4, 401.6, 6.6, '10', '8', 'm', 'Seven planets in a row', 'They would all fit between the Earth and the Moon. Just.'],
  flare: [523, 531.2, 6.6, '10', '8', 'm', 'The nearest star', 'Proxima flares. You see it as it was more than four years ago.'],
  heart: [569, 587.6, 6.6, '10', '20', 'm', 'Into the heart of the galaxy', 'Two hundred billion suns, and at the centre, a black hole.'],
  centre: [694.6, 704, 6.6, '10', '27', 'm', 'At the centre, you', 'The centre of what can be seen is always whoever is looking.'],
  bubbles: [726.4, 737.4, 6.6, '∞', '', '', 'One bubble among many', 'Perhaps ours is not the only universe. No one has any proof.'],
};
const ORDEN = Object.keys(T).slice(1), FPS = 30, FUNDE = 18, W = 1840;
const cuales = process.argv.slice(2);
const c = await abrir({ port: Number(process.env.PUERTO ?? 10361) });
await c.ir('index.html?debug&lang=en&cap=1840x1150', 300); await c.evaluar('viaje.listo()'); await c.evaluar('viaje.grabar()');
// The page draws each card whole: clip (each frame, eight instants of it, as a film would), feather, words.
const PINTOR = `(() => {
  const W = 1840, lz = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pluma = (w, h, p, d) => { const o = lz(w, h), x = o.getContext('2d'), im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.abs(i / w * 2 - 1), v = Math.abs(j / h * 2 - 1), t = Math.min(1, Math.max(0, ((u ** p + v ** p) ** (1 / p) - d) / (1 - d))); im.data[(j * w + i) * 4 + 3] = 255 * (1 - t * t * (3 - 2 * t)); } x.putImageData(im, 0, 0); return o; };
  const partir = (x, s, w) => { const o = []; let l = ''; for (const p of s.split(' ')) { const q = l ? l + ' ' + p : p; if (x.measureText(q).width > w && l) { o.push(l); l = p; } else l = q; } return [...o, l]; };
  // (As even as they can be: no word left alone on the last line.)
  const parejo = (x, s, w) => { let o = partir(x, s, w); for (let a = w * 0.97; a > w * 0.4; a *= 0.97) { const q = partir(x, s, a); if (q.length > o.length) break; o = q; } return o; };
  // The cover's time: even in powers of ten, with a little left for the places where the journey stops.
  const paso = (a, b) => { const P = [], S = [0]; for (let i = 0; i <= 2000; i++) { P.push(a + (b - a) * i / 2000); if (i) S.push(S[i - 1] + Math.abs(viaje.escala(P[i]) - viaje.escala(P[i - 1])) * (P[i] > 356.4 && P[i] < 358.6 ? 0.55 : 1) + (P[i] < 244 ? 0.13 : P[i] > 359.6 ? 0.22 : 0.035) * (P[i] - P[i - 1])); } return (x) => { const s = x * S[2000]; let i = S.findIndex((v) => v >= s); if (i < 1) i = 1; return P[i - 1] + (P[i] - P[i - 1]) * (s - S[i - 1]) / (S[i] - S[i - 1]); }; };
  window.tarjeta = async (n, [a, b, seg, cu, pot, uni, tit, lin], izq) => {
    const bs = []; for (let x = a; x <= b + 2; x += 2) bs.push(Math.min(b, x)); await viaje.trae(bs);
    const va = n === 'cover' ? paso(a, b) : (x) => a + (b - a) * x;
    const N = Math.round(seg * ${FPS}), F = ${FUNDE}, S = 8, tapa = n === 'cover', cw = tapa ? W : 1112, ch = tapa ? 1035 : 625, H = tapa ? 330 + ch : 690, cx = tapa || izq ? 0 : W - cw, cy = tapa ? 330 : (H - ch) / 2, m = pluma(cw, ch, 3, tapa ? 0.72 : 0.6), y0 = (1150 - 1035) / 2;
    const uno = (k) => { const o = lz(cw, ch), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; for (let j = 0; j < S; j++) { const q = k + 0.5 * j / S; x.globalAlpha = 1 / (j + 1); x.drawImage(viaje.foto(va(Math.min(1, q / (N - 1))), 60 + q / ${FPS}, false), 0, y0, W, 1035, 0, 0, cw, ch); } x.globalAlpha = 1; return o; };
    for (let k = 0; k < 6; k++) viaje.foto(a, 60 - (6 - k) / ${FPS}, false);
    const cabeza = []; const pinta = async (o, k) => { for (const tema of ['dark', 'light']) {
      const os = tema === 'dark', q = lz(W, H), x = q.getContext('2d'), tinta = os ? '236,231,219' : '31,29,26'; x.fillStyle = os ? '#0d1117' : '#fff'; x.fillRect(0, 0, W, H);
      if (os) { const f = lz(cw, ch), y = f.getContext('2d'); y.drawImage(o, 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(m, 0, 0); x.globalCompositeOperation = 'screen'; x.drawImage(f, cx, cy); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 42); x.clip(); x.drawImage(o, cx, cy); x.restore(); }
      x.textBaseline = 'alphabetic';
      if (tapa) { x.textAlign = 'center'; x.fillStyle = 'rgb(' + tinta + ')'; x.font = '196px "Instrument Serif"'; x.fillText(tit, W / 2, 205); x.font = 'italic 46px "Instrument Serif"'; x.fillStyle = 'rgba(' + tinta + ',.7)'; x.fillText(lin, W / 2, 285); }
      else { const tx = izq ? 1131 : 58, an = 620; x.font = '96px "Instrument Serif"'; const tl = parejo(x, tit, an); x.font = 'italic 50px "Instrument Serif"'; const ll = parejo(x, lin, an); if (ll.length > 3) throw new Error(n + ': ' + ll.length + ' rows'); let y = (H - (84 + 98 * tl.length + 26 + 60 * ll.length)) / 2 + 36;
        x.fillStyle = os ? '#ff5b2e' : '#d6461c'; x.font = '42px "Geist Mono Variable"'; x.fillText(cu, tx, y); let z = tx + x.measureText(cu).width; if (pot) { x.font = '27px "Geist Mono Variable"'; x.fillText(pot, z + 2, y - 20); z += x.measureText(pot).width; } x.font = '42px "Geist Mono Variable"'; x.fillText(uni, z + 18, y);
        y += 100; x.fillStyle = 'rgb(' + tinta + ')'; x.font = '96px "Instrument Serif"'; for (const l of tl) { x.fillText(l, tx, y); y += 98; } y -= 12; x.fillStyle = 'rgba(' + tinta + ',.6)'; x.font = 'italic 50px "Instrument Serif"'; for (const l of ll) { x.fillText(l, tx, y); y += 60; } }
      const d = await new Promise((r) => q.toBlob(r, 'image/jpeg', 0.96)); await fetch('/__guardar?f=capturas/readme/' + n + '-' + tema + '/' + String(k).padStart(4, '0') + '.jpg', { method: 'POST', body: d }); } };
    // Forwards, and its last frames fade into its first: no seam.
    for (let k = 0; k < N; k++) { const o = uno(k); if (k < F) { cabeza.push(o); continue; } if (k >= N - F) { const x = o.getContext('2d'), j = k - (N - F); x.globalAlpha = (j + 1) / (F + 1); x.drawImage(cabeza[j], 0, 0); } await pinta(o, k - F); }
    return N - F;
  };
})()`;
await c.evaluar(PINTOR);
for (const n of cuales) {
  for (const t of ['dark', 'light']) rmSync(`capturas/readme/${n}-${t}`, { recursive: true, force: true });
  const N = await c.evaluar(`tarjeta(${JSON.stringify(n)}, ${JSON.stringify(T[n])}, ${ORDEN.indexOf(n) % 2 === 0})`);
  for (const t of ['dark', 'light']) {
    const de = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `capturas/readme/${n}-${t}/%04d.jpg`], a = `docs/media/${n}-${t}`;
    await Promise.all([
      correr('ffmpeg', [...de, '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-colorspace', 'bt709', '-color_range', 'tv', '-c:v', 'libsvtav1', '-preset', '6', '-crf', n === 'cover' ? '42' : '40', '-g', '600', '-loop', '0', `${a}.avif`]),
      correr('ffmpeg', [...de, '-vf', 'fps=15,scale=920:-2:flags=lanczos', '-c:v', 'libwebp_anim', '-quality', n === 'cover' ? '46' : '60', '-loop', '0', `${a}.webp`]),
    ]);
    console.log(`${a}: ${N} cuadros · avif ${(statSync(`${a}.avif`).size / 1e6).toFixed(2)} MB · webp ${(statSync(`${a}.webp`).size / 1e6).toFixed(2)} MB`);
  }
}
process.exit((await c.cerrar()) ? 1 : 0);
