import type { Plan } from '../horizontes/sonido/motor';
import type { Config, Director, Escena, Lluvia, Toque } from '../horizontes/sonido/director';
import { crearSonido as crear, type Sonando } from '../horizontes/sonido/obra';
import { hz } from '../horizontes/sonido/notas';
import { clamp } from '../lib/math';

/**
 * Espacio's score, played on the series' engine (made in the browser, no files). Off until asked for.
 *
 * - **The scale is heard** (BIBLIA.md): what is small sounds high and glassy, what is vast sounds lower
 *   and wide. The whole score moves by steps with the size on screen, a fifth above you among the
 *   quarks, a fourth below among the galaxies. At your own size, and only there, it is in your key.
 * - **You are two notes**, A D. They open the journey, are found again half way, at your own size, and
 *   once more at the centre of everything that can be seen.
 * - **Each world arrives with its bell** and sounds like itself: foam that bubbles, a leaf in the wind,
 *   a field at night, the Voyager's radio, the oldest light (the same sound the young universe has in
 *   Tiempo).
 * - **The speed of the zoom is wind.**
 *
 * One scene per moment: a caption by its Spanish name, a world by its id. The third number of a layer
 * is its low-pass (Hz). No held bass (it was taken out once: it felt unsettling).
 */

const PLAN: Plan = {
  sostenidos: {
    calido: [hz('D3'), hz('A3')],
    cuerdas: [hz('D3'), hz('A3')],
    vidrio: [hz('D4'), hz('A4'), hz('D5')],
    brillo: [hz('A5')],
    plasma: [hz('A3')],
  },
  texturas: ['aire', 'radio', 'enjambre', 'burbujas', 'rafaga', 'rumor', 'mar', 'fuego', 'grillos', 'lluvia'],
  golpes: {
    'piano-suave': ['D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'].map(hz),
    vibrafono: ['A4', 'D5', 'E5', 'F#5', 'A5', 'D6'].map(hz),
    gota: ['A4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6'].map(hz),
    cristal: ['A5', 'D6', 'E6'].map(hz),
    destello: [hz('D5')],
    chispa: [hz('A5'), hz('D6')],
    golpe: [hz('Bb1')],
    soplo: [hz('G4')],
  },
};

const CFG: Config = {
  plan: PLAN,
  capas: {
    calido: { instr: 'calido', base: 0.45, seco: 0.45, envio: 0.65, deriva: 0.25 },
    cuerdas: { instr: 'cuerdas', base: 0.4, seco: 0.42, envio: 0.72, deriva: 0.25 },
    vidrio: { instr: 'vidrio', base: 0.27, seco: 0.38, envio: 0.72, deriva: 0.2 },
    brillo: { instr: 'brillo', base: 0.17, seco: 0.3, envio: 0.8, deriva: 0.3 },
    radio: { instr: 'radio', base: 0.2, seco: 0.65, envio: 0.35, deriva: 0.4, transpone: false },
    enjambre: { instr: 'enjambre', base: 0.27, seco: 0.38, envio: 0.72, transpone: false },
    burbujas: { instr: 'burbujas', base: 0.28, seco: 0.55, envio: 0.55, deriva: 0.2, transpone: false },
    viento: { instr: 'rafaga', base: 0.36, seco: 0.7, envio: 0.35, deriva: 0.1, transpone: false },
    rumor: { instr: 'rumor', base: 0.16, seco: 0.7, envio: 0.35, deriva: 0.3, transpone: false },
    mar: { instr: 'mar', base: 0.38, seco: 0.7, envio: 0.35, deriva: 0.1, transpone: false },
    fuego: { instr: 'fuego', base: 0.34, seco: 0.7, envio: 0.35, deriva: 0.1, transpone: false },
    grillos: { instr: 'grillos', base: 0.22, seco: 0.55, envio: 0.45, transpone: false },
    lluvia: { instr: 'lluvia', base: 0.4, seco: 0.7, envio: 0.4, transpone: false },
  },
  campana: { instr: 'piano-suave', nivel: 0.12, envio: 0.8, seco: 0.4 },
  tu: { instr: 'vidrio', notas: 'A4 D5', nivel: 0.14 },
  aire: { nivel: 0.11, desde: 260, hasta: 1900 },
};

/** Notes one after another: `paso` seconds apart, starting `tras` seconds after the moment does. */
const frase = (notas: string, o: { paso?: number; tras?: number; nivel?: number; pan?: number; instr?: string } = {}): Toque[] =>
  notas.split(' ').map((nota, i) => ({
    instr: o.instr ?? 'piano-suave',
    nota,
    nivel: (o.nivel ?? 0.13) * (1 - 0.06 * i),
    pan: o.pan ?? 0,
    envio: 0.8,
    seco: 0.45,
    tras: (o.tras ?? 0.8) + i * (o.paso ?? 0.6),
  }));
const gotas = (notas: string, ritmo: number, nivel = 0.04, arpegio = false): Lluvia => ({ instr: 'gota', notas, ritmo, nivel, arpegio });
const vibra = (notas: string, ritmo: number, nivel = 0.035, arpegio = false): Lluvia => ({ instr: 'vibrafono', notas, ritmo, nivel, arpegio });
const chispas = (ritmo: number, nivel = 0.035): Lluvia => ({ instr: 'chispa', notas: 'A5 D6', ritmo, nivel, envio: 0.65 });
const destello = (nivel: number, tras = 0): Toque => ({ instr: 'destello', nota: 'D5', nivel, envio: 0.85, tras });
const soplo = (nivel: number, tras = 0): Toque => ({ instr: 'soplo', nota: 'G4', nivel, envio: 0.6, tras });
const golpe = (nivel: number, tras = 0): Toque => ({ instr: 'golpe', nota: 'Bb1', nivel, envio: 0.5, tras });
const ESCENAS: Record<string, Escena> = {
  // ---- the opening: from you, down
  Aquí: { capas: { calido: ['D3 A3', 0.24, 1200] }, tu: true, fundido: 3 },
  'Hecho de algo': { capas: { calido: ['D3 A3', 0.34, 1700] }, tu: true, llegada: frase('A4 D5', { tras: 1.2, paso: 1 }), fundido: 4 },
  'Más adentro': { capas: { cuerdas: ['D3 A3 F#4', 0.42], calido: ['D3 A3', 0.4, 2400], vidrio: ['A4', 0.25] }, llegada: soplo(0.18), fundido: 4 },
  'El fondo': { capas: { burbujas: ['', 0.35, 2200], vidrio: ['D4 A4', 0.3] }, fundido: 5 },

  // ---- what nobody has seen
  planck: { capas: { burbujas: ['', 0.55, 2800], vidrio: ['D4 A4 E5', 0.38], cuerdas: ['D3 A3', 0.3], brillo: ['A5', 0.2] }, campana: 'D5', fundido: 4 },
  unificacion: { capas: { cuerdas: ['D3 A3 F#4', 0.46], vidrio: ['D4 A4', 0.35], brillo: ['A5', 0.3] }, llegada: frase('D4 F#4 A4', { paso: 0.03, nivel: 0.09 }), fundido: 4 },
  // nothing for many powers of ten
  desierto: { capas: { viento: ['', 0.24, 900], vidrio: ['A4', 0.16] }, fundido: 5 },
  colisionador: { capas: { enjambre: ['', 0.4], vidrio: ['D4 A4', 0.35], calido: ['D3 A3', 0.3, 1800] }, llegada: [soplo(0.18), destello(0.16, 0.9)], lluvia: chispas(5), campana: 'A4', fundido: 3 },
  proton: { capas: { enjambre: ['', 0.45], calido: ['D3 A3', 0.4, 2300], vidrio: ['D4', 0.25] }, campana: 'D5', fundido: 4 },
  // three tied; pull one, and there are pairs
  'Nadie ha visto un quark solo': {
    capas: { enjambre: ['', 0.4], calido: ['D3 A3 F#4', 0.42, 2400], cuerdas: ['D3 A3', 0.34] },
    llegada: frase('D5 F#5 A5', { paso: 0.4 }),
    fundido: 4,
  },
  nucleo: { capas: { calido: ['G3 D4 B4', 0.44, 2400], enjambre: ['', 0.3], cuerdas: ['G3 D4', 0.32] }, campana: 'B4', fundido: 4 },
  // almost all of it is this
  vacio: { capas: { viento: ['', 0.12, 700], vidrio: ['A4', 0.18] }, fundido: 5 },
  atomo: { capas: { vidrio: ['D4 A4 E5', 0.45], brillo: ['A5', 0.3], calido: ['D3 A3', 0.3, 1900] }, lluvia: gotas('D5 E5 A5 D6', 1.2, 0.035), campana: 'E5', fundido: 4 },

  // ---- life
  // a ladder of notes, up one side
  adn: { capas: { vidrio: ['D4 A4', 0.35], cuerdas: ['D3 A3 F#4', 0.42], calido: ['D3 A3', 0.36, 2200] }, lluvia: vibra('A4 D5 E5 F#5 A5', 0.3, 0.04, true), campana: 'D5', fundido: 4 },
  nucleosomas: { capas: { calido: ['G3 D4 B4', 0.44, 2300], vidrio: ['D5', 0.2], burbujas: ['', 0.12, 900] }, lluvia: gotas('B5 A5 D5', 0.8, 0.035), campana: 'B4', fundido: 4 },
  cromatina: { capas: { calido: ['G3 D4', 0.44, 2000], cuerdas: ['G3 D4 A4', 0.38], burbujas: ['', 0.16, 900] }, campana: 'A4', fundido: 4 },
  celula: { capas: { burbujas: ['', 0.4, 1500], calido: ['D3 A3 F#4', 0.46, 2200], mar: ['', 0.14, 900] }, lluvia: gotas('D5 F#5 A5', 1, 0.04), campana: 'F#4', fundido: 5 },
  // one, and then two
  'Una célula se divide': { capas: { burbujas: ['', 0.35, 1400], calido: ['D3 A3 F#4', 0.44, 2200], cuerdas: ['D3 A3', 0.3] }, fundido: 5 },
  // it breathes
  tejido: { capas: { viento: ['', 0.22, 1300], burbujas: ['', 0.2, 1100], calido: ['D3 A3 E4', 0.42, 2200] }, campana: 'E5', fundido: 5 },
  'A mitad de camino': { capas: { viento: ['', 0.22, 1400], calido: ['D3 A3 F#4', 0.44, 2400], cuerdas: ['D3 A3', 0.34] }, tu: true, llegada: frase('A4 D5', { tras: 1.5, paso: 1, nivel: 0.12 }), fundido: 5 },
  hoja: { capas: { viento: ['', 0.42, 2600], calido: ['D3 A3 F#4', 0.42, 2500] }, lluvia: gotas('A5 D6 B5', 0.5, 0.03), campana: 'A4', fundido: 4 },
  'Tu tamaño': { capas: { viento: ['', 0.32, 2200], calido: ['D3 A3 F#4', 0.44, 2500], cuerdas: ['D3 A3', 0.36] }, tu: true, llegada: frase('A4 D5', { tras: 1, paso: 1, nivel: 0.15 }), fundido: 4 },
  arbol: { capas: { viento: ['', 0.48, 2800], grillos: ['', 0.3, 5000], calido: ['D3 A3 F#4', 0.42, 2500] }, campana: 'D5', fundido: 4 },
  valle: { capas: { viento: ['', 0.4, 1800], mar: ['', 0.2, 1600], grillos: ['', 0.14, 4000], cuerdas: ['G3 D4 B4', 0.44], calido: ['G3 D4', 0.42, 2600] }, campana: 'B4', fundido: 5 },

  // ---- home, and around it
  tierra: { capas: { mar: ['', 0.25, 1500], cuerdas: ['D3 A3 F#4', 0.48], calido: ['D3 A3 E4', 0.46, 2900], brillo: ['A5', 0.25] }, tu: true, campana: 'F#4', fundido: 5 },
  'La Estación Espacial': { capas: { cuerdas: ['D3 A3 F#4', 0.48], calido: ['D3 A3 E4', 0.46, 2900], brillo: ['A5', 0.3], radio: ['', 0.22, 2600] }, llegada: frase('E5', { instr: 'vibrafono', tras: 2, nivel: 0.08 }), fundido: 5 },
  luna: { capas: { calido: ['D3 A3 E4', 0.44, 2500], cuerdas: ['D3 A3', 0.38], vidrio: ['A4 E5', 0.3] }, campana: 'A4', fundido: 5 },
  // Christmas Eve, 1968
  'La salida de la Tierra': { capas: { radio: ['', 0.35, 2600], calido: ['D3 A3 F#4', 0.46, 2600], cuerdas: ['D3 A3 F#4', 0.44], vidrio: ['A4', 0.2] }, llegada: frase('D4 A4 D5 F#5', { tras: 2.4, paso: 1.1 }), fundido: 5 },
  solar: { capas: { fuego: ['', 0.24, 2000], calido: ['D3 A3 E4', 0.46, 2800], cuerdas: ['D3 A3', 0.36], brillo: ['A5', 0.25] }, lluvia: vibra('D5 A5 E5 F#5', 0.4, 0.04), campana: 'E5', fundido: 5 },
  // rings: thin ice
  Saturno: { capas: { vidrio: ['D4 A4 E5', 0.48], cuerdas: ['D3 A3 F#4', 0.42], brillo: ['A5 E6', 0.35] }, lluvia: { instr: 'cristal', notas: 'A5 D6 E6', ritmo: 1.2, nivel: 0.018, envio: 0.85 }, campana: 'A4', fundido: 5 },
  voyager: { capas: { radio: ['', 0.5, 2400], calido: ['B3 F#4', 0.36, 1700], viento: ['', 0.1, 700] }, campana: 'F#4', fundido: 5 },
  // all you know, in one pixel
  'Un punto azul pálido': { capas: { radio: ['', 0.22, 1500], calido: ['D3 A3', 0.3, 1400] }, llegada: frase('A4 D5', { tras: 3, paso: 1.4, nivel: 0.13 }), fundido: 6 },
  oort: { capas: { viento: ['', 0.16, 700], vidrio: ['A4 E5', 0.35], calido: ['A3 E4', 0.34, 1700] }, lluvia: gotas('E5 A5 B5', 0.5, 0.03), campana: 'A4', fundido: 5 },

  // ---- the stars
  vecindario: { capas: { calido: ['A3 E4 C#5', 0.46, 2800], cuerdas: ['A3 E4', 0.42], brillo: ['A5', 0.35] }, lluvia: vibra('A5 E5 D6', 0.6, 0.04), campana: 'A4', fundido: 5 },
  // it left four years ago: the note, and later its light
  'La luz de Próxima': { capas: { fuego: ['', 0.16, 1500], calido: ['A3 E4', 0.42, 2400], cuerdas: ['A3 E4', 0.36] }, llegada: [...frase('E5', { tras: 0.8, nivel: 0.05, pan: 0.6 }), ...frase('E5', { tras: 4.8, nivel: 0.14 })], fundido: 5 },
  radcliffe: { capas: { cuerdas: ['G3 D4 B4', 0.5], calido: ['G3 D4 A4', 0.44, 2700], mar: ['', 0.16, 1100], brillo: ['B5', 0.3] }, campana: 'B4', fundido: 6 },
  galaxia: { capas: { cuerdas: ['A3 E4 A4', 0.52], calido: ['A3 E4 B4', 0.46, 3000], enjambre: ['', 0.35], brillo: ['A5 E6', 0.35] }, campana: 'D5', fundido: 5 },
  'Un año galáctico': { capas: { cuerdas: ['A3 E4 A4', 0.54], calido: ['A3 E4 B4', 0.46, 3000], enjambre: ['', 0.4], brillo: ['A5', 0.35] }, lluvia: vibra('A4 D5 E5 A5', 0.3, 0.035, true), fundido: 5 },
  // stars racing round something that is not seen
  'Sagitario A*': { capas: { enjambre: ['', 0.5], cuerdas: ['B3 F#4', 0.46, 1900], rumor: ['', 0.4], fuego: ['', 0.12, 1200] }, lluvia: vibra('F#5 E5 D5 A4', 0.45, 0.045, true), fundido: 6 },
  grupoLocal: { capas: { cuerdas: ['G3 D4 B4', 0.5], calido: ['G3 D4', 0.42, 2800], brillo: ['B5', 0.35] }, campana: 'B4', fundido: 5 },
  Andrómeda: { capas: { cuerdas: ['G3 D4 B4 F#5', 0.54], calido: ['G3 D4 A4', 0.46, 3000], enjambre: ['', 0.35], brillo: ['B5', 0.35] }, llegada: frase('D5 F#5', { tras: 1.5, paso: 1 }), fundido: 5 },

  // ---- all there is to see
  redCosmica: { capas: { cuerdas: ['A3 E4 B4', 0.52], calido: ['A3 E4', 0.46, 3000], vidrio: ['E5', 0.2], brillo: ['A5', 0.35] }, campana: 'A4', fundido: 6 },
  // «immense heaven»
  Laniakea: { capas: { cuerdas: ['A3 E4 C#5', 0.62], calido: ['A3 E4 B4', 0.52, 3200], brillo: ['A5 E6', 0.4], enjambre: ['', 0.3] }, campana: 'E5', fundido: 6 },
  universo: { capas: { cuerdas: ['A3 E4 A4', 0.54], calido: ['A3 E4 C#5', 0.48, 3000], brillo: ['A5 E6', 0.35] }, campana: 'E5', fundido: 6 },
  // ten thousand galaxies: a grain each
  'Un grano de arena de cielo': { capas: { vidrio: ['A4 E5', 0.42], calido: ['A3 E4', 0.36, 1900], brillo: ['A5', 0.35] }, lluvia: [gotas('A4 D5 E5 A5 B5 D6', 3.5, 0.035), chispas(2, 0.025)], fundido: 5 },
  'La luz más antigua': { capas: { plasma: ['A3', 0.5], calido: ['A3 E4', 0.4, 2000], brillo: ['A5', 0.25] }, fundido: 6 },
  'En el centro': { capas: { calido: ['D4 A4', 0.32, 1500], plasma: ['A3', 0.15] }, tu: true, llegada: frase('A4 D5', { tras: 2.4, paso: 1.1, nivel: 0.14 }), fundido: 5 },

  // ---- past it: hypotheses
  masAlla: { capas: { vidrio: ['A4 E5', 0.42], cuerdas: ['A3 E4 B4', 0.44], brillo: ['E6', 0.3] }, campana: 'E5', fundido: 6 },
  multiverso: { capas: { burbujas: ['', 0.42, 1900], cuerdas: ['A3 E4 C#5', 0.46], vidrio: ['A4', 0.3], brillo: ['A5', 0.3] }, lluvia: gotas('A4 D5 A5', 1, 0.04), campana: 'A4', fundido: 5 },
  paisaje: { capas: { viento: ['', 0.24, 1300], cuerdas: ['G3 D4 A4', 0.46], vidrio: ['D5', 0.3], enjambre: ['', 0.25] }, campana: 'D5', fundido: 5 },
  // exact, in step
  matematico: { capas: { vidrio: ['D4 A4 E5', 0.48], brillo: ['A5', 0.3] }, pulso: { instr: 'gota', nota: 'A5', cada: 0.75, nivel: 0.03, envio: 0.7 }, lluvia: vibra('A4 D5 F#5 A5', 0.35, 0.035, true), campana: 'D5', fundido: 4 },

  // ---- where are we?
  '¿Dónde estamos?': { capas: { cuerdas: ['D4 A4 F#4', 0.48], calido: ['A3 D4', 0.44, 2600], brillo: ['A5', 0.3] }, tu: true, llegada: frase('A4 D5', { tras: 2, paso: 1.1 }), fundido: 5 },
  // everything, backwards
  'Hacia atrás': { capas: { viento: ['', 0.24, 1700], cuerdas: ['D4 A4', 0.45], vidrio: ['A4', 0.3] }, llegada: soplo(0.18, 1.5), lluvia: vibra('A5 F#5 E5 D5 A4', 0.5, 0.04, true), fundido: 5 },
  // all of it in one point: one chord, all at once
  'Todo cabía aquí': { capas: { calido: ['D4 A4', 0.3, 1400] }, tu: true, llegada: frase('D4 A4 D5 F#5 A5', { tras: 1, paso: 0.02, nivel: 0.07 }), fundido: 4 },
  // a question: it is left in the air
  '¿Cuándo?': { capas: { calido: ['D4 A4', 0.24, 1200] }, tu: true, llegada: frase('D5 E5', { tras: 1, paso: 1.2, nivel: 0.12 }), fundido: 5 },
};
// (the oldest light sounds as Tiempo's plasma does)
CFG.capas.plasma = { instr: 'plasma', base: 0.4, seco: 0.45, envio: 0.65, filtro: 1800, deriva: 0.3 };

/** One note, now. */
const nota = (n: string, nivel: number, pan = 0, instr = 'piano-suave'): Toque => ({ instr, nota: n, nivel, pan, envio: 0.8, seco: 0.45 });
/** What happens inside a moment, by beats after it begins (from each world's choreography). */
const A_COMPAS: Record<string, [beat: number, Toque[]][]> = {
  // the string snaps: two pairs
  'Nadie ha visto un quark solo': [
    [4.6, [nota('A5', 0.11, 0.6), nota('E5', 0.09, 0.6), nota('F#5', 0.1, -0.5), nota('D5', 0.1, -0.5)]],
  ],
  // one, and then two
  'Una célula se divide': [
    [1.0, [nota('D5', 0.13)]],
    [6.6, [nota('D5', 0.1, -0.6), nota('D5', 0.1, 0.6)]],
    [7.2, [nota('A4', 0.1, -0.6), nota('F#5', 0.1, 0.6)]],
  ],
};

/** What the page tells the sound each frame, besides the moment and the pace. */
export interface SonandoEspacio extends Sonando {
  /** Beats since the moment began (what happens inside it is struck on its beat). */
  desde: number;
  /** The scale on screen (log10 of metres). */
  e: number;
  /** Orders of magnitude per second. */
  velocidad: number;
}

/**
 * Strikes what a moment shows on the beat it shows it, however fast the hand goes: when the journey
 * crosses it, going forward.
 */
const alCompas = (d: Director) => {
  let escena: string | null = null;
  let antes = 0;
  return (s: SonandoEspacio) => {
    if (s.escena !== escena) antes = 0;
    escena = s.escena;
    if (s.ritmo > 0.02 && !s.salto)
      for (const [b, toques] of A_COMPAS[escena ?? ''] ?? [])
        if (antes < b && s.desde >= b) for (const q of toques) d.toque(q.instr, q.nota, q.nivel, { pan: q.pan, envio: q.envio, seco: q.seco });
    antes = s.desde;
  };
};

/** The step the score is transposed by (semitones), by the scale: always a consonance with you. */
const paso = (e: number) => (e < -12 ? 7 : e < -7 ? 5 : e < -3.9 ? 2 : e < 15 ? 0 : e < 20 ? -2 : -5);

export const crearSonido = () =>
  crear<SonandoEspacio>(CFG, ESCENAS, {
    nivel: 1.1,
    gancho: (_, d) => {
      const compas = alCompas(d);
      return (s) => {
        compas(s);
        return { tono: Math.pow(2, paso(s.e) / 12), viento: clamp(Math.abs(s.velocidad) / 6, 0, 1) };
      };
    },
  });
