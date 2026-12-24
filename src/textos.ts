import { TRAMOS } from './guion';

/** Everything the piece says, in both languages. (Its sources are in src/laminas.ts.) Beats count from the start of each stretch. */
export type Lang = 'es' | 'en';
export type T = [es: string, en: string];

export const UI = { es: { sub: 'De un quark al borde de todo.', lamina: 'Lámina' }, en: { sub: 'From a quark to the edge of everything.', lamina: 'Plate' } };
const D = new Map(TRAMOS.map((t) => [t.id, t.desde]));
const en = (id: string, b = 0) => (D.get(id) ?? 1e9) + b;

export const CAPITULOS: [desde: number, T][] = ([
  ['aqui', ['', '']], ['espuma', ['El fondo', 'The bottom']], ['proton', ['I · De qué estás hecho', 'I · What you are made of']], ['adn', ['II · Lo vivo', 'II · What is alive']], ['tierra', ['III · Nuestra dirección', 'III · Our address']],
  ['vecinas', ['IV · Entre estrellas', 'IV · Among stars']], ['grupo', ['V · El borde', 'V · The edge']], ['masalla', ['VI · Más allá', 'VI · Beyond']], ['donde', ['', '']],
] as [string, T][]).map(([i, t]) => [en(i), t]);

/** On the ruler. */
export const MARCAS: [e: number, T][] = [[0.23, ['tú', 'you']], [-4, ['la mitad', 'halfway']]];

/** What the scale says where a power of ten is not enough: from when, what, and under it. */
export const SIGNOS: [desde: number, hasta: number, signo: string, bajo: T][] = ([
  ['masalla', 'multi', '10^10²⁹', ['hipótesis · hasta otra copia exacta de ti', 'hypothesis · to another exact copy of you']],
  ['multi', 'paisaje', '∞', ['hipótesis · multiverso inflacionario', 'hypothesis · inflationary multiverse']],
  ['paisaje', 'lamina', '10^500', ['hipótesis · leyes posibles de la física', 'hypothesis · possible laws of physics']],
  ['lamina', 'donde', '∞^∞', ['hipótesis · todas las estructuras matemáticas', 'hypothesis · every mathematical structure']],
] as [string, string, string, T][]).map(([a, b, s, t]) => [en(a, 3), en(b, 3), s, t]);

type R = [tramo: string, desde: number, hasta: number, nombre: T, texto: T];
const RO: R[] = [
  ['espuma', 13.5, 26, ['Espuma de Planck', 'Planck foam'], ['Nadie lo ha visto: es una hipótesis. A esta escala el espacio burbujea, y quizá todo sean cuerdas que vibran.', 'No one has seen it: it is a hypothesis. At this scale space bubbles, and perhaps everything is vibrating strings.']],
  ['union', 3, 13.8, ['La gran unificación', 'Grand unification'], ['Un poco más arriba, quizá, tres de las fuerzas de la naturaleza son una sola.', 'A little higher, perhaps, three of the forces of nature are one.']],
  ['desierto', 4, 17.6, ['El desierto', 'The desert'], ['Ahora, catorce potencias de diez de las que no sabemos nada. Solo pasan los números.', 'Now, fourteen powers of ten we know nothing about. Only the numbers go by.']],
  ['choque', 6.5, 17.8, ['El límite de lo visto', 'The edge of the seen'], ['Aquí termina lo que hemos visto. Más abajo, todo es suposición; de aquí hacia arriba, todo es real.', 'Here ends what we have seen. Below, everything is guesswork; from here up, everything is real.']],
  ['proton', 3.6, 14.6, ['Protón', 'Proton'], ['Tres quarks atados por la fuerza más intensa que conocemos. En tu cuerpo hay más de estos que estrellas en todo lo que se ve.', 'Three quarks bound by the strongest force we know. There are more of these in your body than stars in all we can see.']],
  ['solo', 2.6, 12.6, ['Nadie ha visto un quark solo', 'No one has ever seen a lone quark'], ['Si tiras de uno, la cuerda no se afloja: se rompe, y de su energía nacen dos quarks nuevos. Nunca quedan solos.', 'Pull one and the string does not slacken: it snaps, and from its energy two new quarks are born. They are never alone.']],
  ['nucleo', 3.6, 12.8, ['Núcleo de carbono', 'Carbon nucleus'], ['Seis protones y seis neutrones. Casi todo lo que pesas está en núcleos como este.', 'Six protons and six neutrons. Almost everything you weigh is in nuclei like this one.']],
  ['vacio', 6, 18.4, ['El vacío del átomo', "The atom's emptiness"], ['Si el núcleo fuera una lenteja, el átomo sería una catedral. Tú también eres casi todo vacío.', 'If the nucleus were a lentil, the atom would be a cathedral. You, too, are almost all emptiness.']],
  ['atomo', 2.6, 13.6, ['Un átomo de carbono', 'A carbon atom'], ['Sigue a este. Con sus cuatro brazos se agarra a otros átomos, y así se arma todo lo vivo.', 'Follow this one. With its four arms it holds on to other atoms, and that is how everything alive is built.']],
  ['adn', 5, 17.6, ['ADN', 'DNA'], ['Cada punto de luz es un átomo; el que seguías es uno de ellos. Cada célula tuya guarda una escalera como esta.', 'Every point of light is an atom; the one you were following is one of them. Every cell of yours keeps a ladder like this.']],
  ['carrete', 3, 11.8, ['Nucleosomas', 'Nucleosomes'], ['En cada una de tus células hay dos metros de esto, enrollado como hilo en carretes.', 'In each of your cells there are two metres of this, wound like thread on spools.']],
  ['cromatina', 3, 13.4, ['Cromatina', 'Chromatin'], ['El mismo hilo, plegado sobre sí mismo una y otra vez.', 'The same thread, folded over on itself again and again.']],
  ['celula', 5, 17.6, ['Una célula', 'A cell'], ['Cien billones de átomos que trabajan juntos. Y están vivos.', 'A hundred trillion atoms working together. And they are alive.']],
  ['divide', 1, 13, ['Una célula se divide', 'A cell divides'], ['Así nació cada célula de esta hoja, y cada una de las tuyas: de otra que se partió en dos.', 'This is how every cell in this leaf was born, and every one of yours: from another that split in two.']],
  ['respira', 3, 17, ['Una hoja respira', 'A leaf breathes'], ['Por estos poros respira la hoja. El carbono que seguías entró por aquí, en el aire. Quizá lo exhalaste tú.', 'Through these pores the leaf breathes. The carbon you were following came in here, in the air. Perhaps you breathed it out.']],
  ['hoja', 2.6, 13, ['Una hoja', 'A leaf'], ['Sus nervaduras llevan agua a millones de células, como tus venas a las tuyas.', 'Its veins carry water to millions of cells, as yours do to yours.']],
  ['arbol', 3, 14.4, ['Un árbol', 'A tree'], ['Miles de hojas, y en cada una, millones de células.', 'Thousands of leaves, and in each one, millions of cells.']],
  ['valle', 4, 18.6, ['Un valle', 'A valley'], ['Millones de árboles, y en cada uno, raíces, hojas y células.', 'Millions of trees, and in each one, roots, leaves and cells.']],
  ['tierra', 5.6, 15.8, ['La Tierra', 'The Earth'], ['Todos los que has conocido están aquí. Y todos los que no.', "Everyone you have ever known is here. And everyone you haven't."]],
  ['estacion', 4.6, 14.4, ['La Estación Espacial', 'The Space Station'], ['Lo más lejos de la Tierra que vive alguien hoy: a cuatrocientos kilómetros.', 'The farthest from Earth that anyone lives today: four hundred kilometres up.']],
  ['fila', 5, 18.6, ['La Tierra y la Luna', 'The Earth and the Moon'], ['Entre las dos cabrían todos los demás planetas, uno junto a otro.', 'All the other planets would fit between the two, side by side.']],
  ['salida', 5, 16.6, ['La salida de la Tierra', 'Earthrise'], ['Nochebuena de 1968: por primera vez, alguien vio la Tierra asomar sobre el horizonte de otro mundo.', "Christmas Eve, 1968: for the first time, someone saw the Earth rise over another world's horizon."]],
  ['sol', 3.6, 9.8, ['El Sol', 'The Sun'], ['Dentro cabría un millón de Tierras.', 'A million Earths would fit inside.']],
  ['sistema', 4.4, 14.6, ['El Sistema Solar', 'The Solar System'], ['La luz del Sol tarda ocho minutos en llegarte. A Neptuno, más de cuatro horas.', 'Sunlight takes eight minutes to reach you. To reach Neptune, more than four hours.']],
  ['saturno', 4.6, 15, ['Saturno', 'Saturn'], ['Sus anillos cubrirían tres cuartos del camino a la Luna, y son tan delgados que de canto desaparecen.', 'Its rings would cover three quarters of the way to the Moon, and are so thin that edge on they vanish.']],
  ['voyager', 4.6, 13.6, ['Voyager 1', 'Voyager 1'], ['Lo más lejos que ha llegado algo nuestro. Salió hace casi cincuenta años y sigue.', 'The farthest anything of ours has gone. It left almost fifty years ago and is still going.']],
  ['azul', 3.6, 13.6, ['Un punto azul pálido', 'A pale blue dot'], ['Así vio la Tierra la Voyager, desde seis mil millones de kilómetros. Todo lo que conoces cabe en un píxel.', 'This is how Voyager saw the Earth, from six billion kilometres. Everything you know fits in a pixel.']],
  ['oort', 4.6, 14.6, ['La nube de Oort', 'The Oort cloud'], ['Quizá un billón de cometas helados. Hasta aquí llega el Sol.', 'Perhaps a trillion icy comets. This is as far as the Sun reaches.']],
  ['vecinas', 4, 11.8, ['Las estrellas vecinas', 'The neighbouring stars'], ['Treinta estrellas cerca de nosotros, y casi ninguna se ve a simple vista.', 'Thirty stars near us, and hardly any can be seen with the naked eye.']],
  ['proxima', 3.6, 12.6, ['La luz de Próxima', "Proxima's light"], ['Esa luz salió hace más de cuatro años. Ves la estrella como era entonces.', 'That light left more than four years ago. You see the star as it was then.']],
  ['ola', 5, 17.6, ['La ola de Radcliffe', 'The Radcliffe Wave'], ['Una ola de nubes pasa junto al Sol, y en su cresta nacen estrellas. Nadie la vio hasta 2020.', 'A wave of clouds passes beside the Sun, and on its crest stars are born. No one saw it until 2020.']],
  ['galaxia', 5.6, 15.6, ['La Vía Láctea', 'The Milky Way'], ['Doscientos mil millones de soles. El nuestro es uno.', 'Two hundred billion suns. Ours is one.']],
  ['anio', 2, 14, ['Un año galáctico', 'A galactic year'], ['La última vez que el Sol pasó por aquí, aparecían los primeros dinosaurios.', 'The last time the Sun passed this way, the first dinosaurs were appearing.']],
  ['sagitario', 5.6, 16.6, ['Sagitario A*', 'Sagittarius A*'], ['Estrellas que giran a toda velocidad alrededor de algo que no se ve: un agujero negro de cuatro millones de soles.', 'Stars whirling at full speed around something that cannot be seen: a black hole of four million suns.']],
  ['grupo', 6, 14.8, ['El Grupo Local', 'The Local Group'], ['Andrómeda viene hacia nosotros. Quizá algún día las dos galaxias sean una.', 'Andromeda is coming towards us. Perhaps one day the two galaxies will be one.']],
  ['andromeda', 5, 15, ['Andrómeda', 'Andromeda'], ['Un billón de estrellas: lo más lejos que puedes ver sin telescopio. Su luz salió cuando todavía no había nadie como tú.', 'A trillion stars: the farthest you can see without a telescope. Its light set out before there was anyone like you.']],
  ['red', 5.6, 15.8, ['La red cósmica', 'The cosmic web'], ['Las galaxias no están repartidas al azar: forman hilos alrededor de vacíos inmensos.', 'Galaxies are not scattered at random: they form threads around immense voids.']],
  ['laniakea', 5, 14.6, ['Laniakea', 'Laniakea'], ['«Cielo inmenso»: cien mil galaxias que caen juntas. La nuestra va en un borde.', '“Immense heaven”: a hundred thousand galaxies falling together. Ours rides on one edge.']],
  ['universo', 5.6, 13.8, ['El universo observable', 'The observable universe'], ['Todo lo que podrás ver jamás. Más allá, la luz no ha tenido tiempo de llegar.', 'All you will ever be able to see. Beyond it, light has not had time to arrive.']],
  ['grano', 4, 17, ['Un grano de arena de cielo', 'A grain of sand of sky'], ['Un trocito de cielo oscuro, del tamaño de un grano de arena a un brazo de distancia: diez mil galaxias.', "A patch of dark sky the size of a grain of sand at arm's length: ten thousand galaxies."]],
  ['primera', 5, 12.8, ['La luz más antigua', 'The oldest light'], ['Luz que salió cuando el universo tenía 380 000 años, y que te llega ahora.', 'Light that set out when the universe was 380,000 years old, and reaches you now.']],
  ['masalla', 4, 15, ['Más allá del horizonte', 'Beyond the horizon'], ['Si el espacio no se acaba, quizá muy lejos de aquí haya una copia exacta de ti.', 'If space never ends, perhaps very far from here there is an exact copy of you.']],
  ['multi', 5, 15, ['El multiverso', 'The multiverse'], ['Y quizá nuestro universo sea una burbuja entre infinitas, cada una con sus propias leyes.', 'And perhaps our universe is one bubble among infinitely many, each with its own laws.']],
  ['paisaje', 5, 15, ['El paisaje de cuerdas', 'The string landscape'], ['Quizá hay unas 10⁵⁰⁰ maneras de ser un universo. Cada valle, otras leyes; el nuestro es uno de ellos.', 'Perhaps there are some 10⁵⁰⁰ ways to be a universe. Each valley, other laws; ours is one of them.']],
  ['lamina', 5, 15.4, ['El universo matemático', 'The mathematical universe'], ['Quizá todo lo que se puede describir existe. El nuestro sería un dibujo más en una lámina sin fin.', 'Perhaps everything that can be described exists. Ours would be one more drawing on an endless plate.']],
];
export const ROTULOS: [desde: number, hasta: number, nombre: T, texto: T][] = RO.map(([i, a, b, n, t]) => [en(i, a), en(i, b), n, t]);

type F = [tramo: string, desde: number, hasta: number, texto: T, y: number, tam: number];
const FR: F[] = [
  ['aqui', 1.2, 5.4, ['Estás aquí.', 'You are here.'], 0.70, 40],
  ['aqui', 5.8, 11.6, ['Todo lo que ves, y tú también, está hecho de algo más pequeño.', 'Everything you see, and you too, is made of something smaller.'], 0.72, 34],
  ['caida', 3.0, 8.6, ['Y eso, de algo más pequeño todavía.', 'And that, of something smaller still.'], 0.80, 34],
  ['caida', 9.2, 15.4, ['Vamos a bajar hasta donde ya no se puede más.', 'Let’s go down as far as it goes.'], 0.80, 34],
  ['espuma', 1.2, 5.0, ['Aquí el espacio deja de ser liso.', 'Here, space itself stops being smooth.'], 0.80, 34],
  ['mitad', 0.8, 5.6, ['Entre lo más pequeño y el borde de lo que vemos, la mitad del camino cae aquí.', 'Between the smallest thing and the edge of what we see, the halfway point falls here.'], 0.76, 34],
  ['mitad', 6.2, 11.6, ['Un décimo de milímetro. Ese tamaño tenías cuando eras una sola célula.', 'A tenth of a millimetre. That was your size when you were a single cell.'], 0.76, 34],
  ['tu', 3, 10.8, ['Volviste a tu tamaño. Aquí empezó la caída.', 'Back to your size. This is where the fall began.'], 0.76, 36],
  ['centro', 4.2, 8.8, ['Y en el centro de todo esto estás tú.', 'And at the centre of all this, you.'], 0.82, 38],
  ['centro', 9.4, 16, ['No porque seas especial: el centro de lo que se ve siempre es quien mira.', 'Not because you are special: the centre of what can be seen is always whoever is looking.'], 0.80, 34],
  ['donde', 3.4, 6.6, ['¿Dónde estamos?', 'Where are we?'], 0.80, 38],
  ['donde', 7.0, 12.2, ['En uno de esos dibujos, a mitad de camino entre lo más pequeño y lo más grande.', 'In one of those drawings, halfway between the smallest and the largest.'], 0.86, 32],
  ['atras', 1.4, 5.8, ['Pero no siempre fue así de grande.', 'But it was not always this big.'], 0.80, 34],
  ['atras', 6.4, 11.4, ['Míralo hacia atrás.', 'Watch it backwards.'], 0.80, 38],
  ['punto', 1.6, 7.2, ['Cada átomo, cada estrella, cada galaxia que viste, y tú, cupieron una vez en un punto más pequeño que un protón.', 'Every atom, every star, every galaxy you saw, and you, once fitted in a point smaller than a proton.'], 0.72, 32],
  ['punto', 8.0, 12.2, ['¿Y antes de eso?', 'And before that?'], 0.72, 38],
];
export const FRASES: [desde: number, hasta: number, texto: T, y: number, tam: number][] = FR.map(([i, a, b, t, y, z]) => [en(i, a), en(i, b), t, y, z]);
