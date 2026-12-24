/** Portraits: a world already seen, drawn small, with which another is built. r: half of what fits in it (world units). */
export interface Foto { mundo: string; px: number; r: number; c: [number, number, number]; gira?: [number, number, number]; partes: Record<string, number>; v?: number; w?: number; q?: [number, number, number, number] }
export const FOTOS: Record<string, Foto> = {
  fArbol: { mundo: 'arbol', px: 256, r: 6.8, c: [0, 5.4, 0], partes: { hebras: 0.14, hojas: 0.035 }, v: 30, w: 30 },
  fGalA: { mundo: 'galaxia', px: 192, r: 1.05, c: [0, 0, 0], gira: [1.05, 0, 0.3], partes: { granos: 0.55 } },
  fGalB: { mundo: 'andromeda', px: 192, r: 1.05, c: [0, 0, 0], gira: [0.45, 0.4, -0.5], partes: { granos: 0.55 } },
  fGalC: { mundo: 'galaxia', px: 192, r: 1.05, c: [0, 0, 0], gira: [0.12, 0.7, 0.8], partes: { granos: 0.5 } },
  fRedonda: { mundo: 'redonda', px: 96, r: 1.1, c: [0, 0, 0], partes: { granos: 0.9 } },
  fGlobo: { mundo: 'globo', px: 160, r: 1.06, c: [0, 0, 0], partes: { granos: 0.45 } },
  fBurbuja: { mundo: 'burbuja', px: 256, r: 1.03, c: [0, 0, 0], gira: [0.3, 0.4, 0], partes: { granos: 0.55, hebras: 0.7 } },
  fTierra: { mundo: 'tierra', px: 192, r: 1.1, c: [0, 0, 0], gira: [0.2, 1.2, 0.2], partes: { granos: 0.5, nubes: 0.4, aire: 0.4 }, q: [0.5, 0.35, 0.79, 0] },
  fSaturno: { mundo: 'anillos', px: 192, r: 2.4, c: [0, 0, 0], gira: [0.42, 0, 0.25], partes: { granos: 0.5 }, v: 0, q: [0.4, 0.6, 0.7, 0] },
  fHoja: { mundo: 'hoja', px: 192, r: 0.85, c: [0, 0, 0], gira: [0.25, 0.35, 0.5], partes: { hebras: 0.30, granos: 0.10 }, v: 1.6 },
  fCelula: { mundo: 'celula', px: 192, r: 1.15, c: [0, 0, 0], partes: { granos: 0.35 }, v: 0 },
  fAtomo: { mundo: 'atomo', px: 160, r: 2.1, c: [0, 0, 0], partes: { granos: 0.5 }, v: 1 },
  fCarrete: { mundo: 'carrete', px: 128, r: 0.72, c: [0, 0, 0], gira: [0.45, 0.4, 0.2], partes: { hebras: 0.5, granos: 0.35 } },
};
