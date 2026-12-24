import type { Mundo } from './lista';
import { DIRECCION } from './direccion';
import { ESTRELLAS } from './estrellas';
import { BORDE } from './borde';
import { MASALLA } from './masalla';
import { ADN } from './adn';
import { foco } from './aire';
import { FONDO } from './fondo';
import { MATERIA } from './materia';
import { VIVO } from './vivo';

/** Every world of light, by its name. */
/** (focoB: the light of the shot that is coming, while that of the last one is still there.) */
export const MUNDOS: Record<string, Mundo> = { focoB: { hace: foco, partes: { luz: { tipo: 'lumbres' } } }, foco: { hace: foco, partes: { luz: { tipo: 'lumbres' } } }, solLejos: { hace: foco, partes: { luz: { tipo: 'lumbres', tapado: true } } }, ...FONDO, ...MATERIA, ...ADN, ...VIVO, ...DIRECCION, ...ESTRELLAS, ...BORDE, ...MASALLA };
