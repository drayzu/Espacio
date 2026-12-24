import { TRAMOS } from './guion';

/** The journey's moments for the sound: which scene of its score each stretch plays (src/sonido.ts). */
const ESCENA: Record<string, string> = {
  aqui: 'Aquí', caida: 'Más adentro', espuma: 'planck', union: 'unificacion', choque: 'colisionador', solo: 'Nadie ha visto un quark solo', carrete: 'nucleosomas', divide: 'Una célula se divide', respira: 'tejido', mitad: 'A mitad de camino', tu: 'Tu tamaño',
  estacion: 'La Estación Espacial', fila: 'luna', salida: 'La salida de la Tierra', sol: 'solar', sistema: 'solar', hielo: 'Saturno', saturno: 'Saturno', azul: 'Un punto azul pálido', vecinas: 'vecindario', proxima: 'La luz de Próxima', ola: 'radcliffe', anio: 'Un año galáctico', sagitario: 'Sagitario A*',
  grupo: 'grupoLocal', andromeda: 'Andrómeda', red: 'redCosmica', laniakea: 'Laniakea', grano: 'Un grano de arena de cielo', primera: 'La luz más antigua', centro: 'En el centro', masalla: 'masAlla', multi: 'multiverso', lamina: 'matematico', donde: '¿Dónde estamos?', atras: 'Hacia atrás', punto: 'Todo cabía aquí',
};
export const MOMENTOS: [number, string][] = [...TRAMOS.map((t): [number, string] => [t.desde + (t.desde ? 1 : 0), ESCENA[t.id] ?? t.id]), [803.5, '¿Cuándo?']];
