/**
 * Where we are, in beats: a number on the screen to point at things with («en el 268,4 veo algo raro»).
 * Only for whoever is making the piece: it starts on in this computer and off anywhere else. `N` shows
 * and hides it; a click copies the link to that very moment.
 */
export function crearNumero() {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !/Headless/.test(navigator.userAgent);
  let hay = local, dicho = '';
  const el = document.createElement('button');
  el.type = 'button'; el.title = 'N: mostrar u ocultar · clic: copiar el enlace a este momento';
  el.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:60;padding:5px 12px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(0,0,0,.62);color:#fff;font:500 17px/1.2 ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums;letter-spacing:.04em;cursor:pointer';
  const pone = () => { el.style.display = hay ? '' : 'none'; };
  pone(); document.body.append(el);
  let aviso = 0;
  el.addEventListener('click', () => { void navigator.clipboard?.writeText(`${location.origin}${location.pathname}?p=${dicho}`).then(() => { el.textContent = 'enlace copiado'; aviso = performance.now() + 1100; }); el.blur(); });
  addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) { hay = !hay; pone(); } });
  return (P: number) => { const x = P.toFixed(1); if (!hay || performance.now() < aviso || (x === dicho && el.textContent === x)) return; dicho = x; el.textContent = x; };
}
