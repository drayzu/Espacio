# Espacio · «¿Dónde estamos?» · el remake

*23 de diciembre de 2026. Reemplaza a `GUION.md`, que se conserva. La versión publicada sigue intacta en `main`.*

> **El guion vale; el aspecto cambió.** Se escribió para la versión realista. Desde el 23 de diciembre todo es luz sobre negro, como un holograma (ver `ESTADO.md`): donde dice materiales, tinta o arena, leer puntos e hilos de luz. Los tiempos verdaderos están en `src/actos/`.

> Diego: «básicamente lo pequeño construye lo más grande y así. El resto tienes libertad para hacerlo demasiado efecto wow.»

## El punto, en una frase

**Todo lo grande está hecho de lo pequeño, y tú estás justo en el medio.**

## La ley de su luz: lo pequeño construye lo grande

Es la idea de imagen propia de Espacio y no la tiene ninguna otra obra:

1. **El sello.** Cada mundo se mira entero y de cerca. Después la cámara se aleja y aparece otro igual al lado, y otro, y miles. Con ellos se arma, a la vista, el mundo siguiente. No son puntos cualquiera: cada uno es, de verdad, una copia viva del mundo que se acaba de ver (`src/motor/sellos.ts`). Los protones hacen el núcleo; los átomos, el ADN; las células, la hoja; las hojas, el árbol; los árboles, el valle; los soles, la galaxia; las galaxias, la red; los universos, la espuma.
2. **Una sola subida, sin cortes.** Cada lugar está dentro del siguiente, en su sitio y a su tamaño (`src/viaje.ts`). Una luz verde agua queda siempre en el lugar de donde venimos.
3. **El color es lo que se sabe.** Lo que nadie ha visto (la espuma, la unificación, el desierto, y todo lo de más allá del horizonte) está hecho de tinta clara, sin color. El color llega de golpe en el choque de partículas, donde empieza lo que hemos visto, y se va al cruzar el borde del universo.

## La vara

- Ningún cuadro chico en medio de lo negro, salvo a propósito: el principio, el punto azul pálido y el final.
- Ninguna imagen se repite. La única rima buscada: la espuma de universos se parece a la espuma del fondo. Lo más grande termina pareciéndose a lo más pequeño.
- **Nada de gusanos.** Se van la fila de nucleosomas, la maraña de cromatina, las mitocondrias alargadas, los cromosomas en X y la ola de Radcliffe hecha de cuentas. Quedan un carrete, una nebulosa, una célula de hoja con sus discos verdes, un reparto de luz y una ola de gas.

## Los momentos supremos

1. **La caída.** El punto que eres se abre en miles, uno de ellos se abre en miles, y así treinta y cuatro veces, cada vez más rápido.
2. **El desierto.** Un desierto de verdad, de noche: catorce potencias de diez como monumentos en la arena.
3. **Llega el color.** El choque, dentro del detector.
4. **La catedral.** De noche, con una lucecita del tamaño de una lenteja en el crucero. La nave se enciende desde ella, se sale por el rosetón y cada grano de los vitrales vuela a su lugar en la nube de electrones. (Era un estadio; a Diego nunca lo convenció.)
5. **Dentro del ADN,** mirando a lo largo, como en una escalera sin fin.
6. **Una hoja por fuera es un paisaje,** con bocas que respiran.
7. **Tu tamaño.** Bajo un árbol hecho con la hoja que acabas de ver, once mil veces.
8. **Todos los planetas en fila** entre la Tierra y la Luna. Caben de verdad.
9. **Entre el hielo de los anillos,** y de canto desaparecen.
10. **Un punto azul pálido.** Silencio.
11. **La ola.** Una marejada de gas donde nacen estrellas.
12. **Un grano de arena de cielo.** Un trocito negro que se llena de galaxias.
13. **La lámina sin fin.** Todo era un dibujo.
14. **Todo cabía aquí.** Todos los mundos que viste, en miniatura, caen juntos a un punto. Y el punto eres tú.

## El viaje

A 0,85 tiempos por segundo con `A`. La publicada dura 383 tiempos a 0,55: unos once minutos y medio. Esta: 800, unos quince y medio.

| Acto | Desde | Escenas | Lo que se siente |
|---|---|---|---|
| Aquí | 0 | el punto · la caída | intimidad, y vértigo |
| El fondo | 33 | espuma y título · una sola fuerza · el desierto · el límite de lo visto | extrañeza, soledad, asombro |
| I · De qué estás hecho | 108 | protón · un quark solo · núcleo · la catedral · carbono | fuerza, y vacío |
| II · Lo vivo | 182 | ADN · el carrete · dentro del núcleo · una célula · se divide · una hoja respira · a mitad de camino · una hoja · tu tamaño · un árbol · un valle | ternura, y reconocerse |
| III · Nuestra dirección | 354 | la Tierra · la Estación · la fila · la salida de la Tierra · el Sol · Saturno · Voyager · un punto azul pálido · Oort | orgullo, y pequeñez |
| IV · Entre estrellas | 498 | las vecinas · Próxima · la ola · la Vía Láctea · un año galáctico · Sagitario A* | inmensidad |
| V · El borde | 586 | Grupo Local · Andrómeda · la red · Laniakea · el universo · un grano de arena · la luz más antigua · en el centro | lejanía, y volver a uno |
| VI · Más allá | 696 | el horizonte · el multiverso · el paisaje · la lámina | duda |
| ¿Dónde estamos? | 754 | de vuelta · hacia atrás · todo cabía aquí · ¿y antes? | un nudo en la garganta |

Los tiempos exactos están en `src/guion.ts` y las frases en `src/textos.ts`.

## El texto

- Las frases aprobadas se quedan. A la izquierda, abajo: nombre, frase y la **escala** (10ⁿ), que se calcula de la cámara y siempre dice la verdad.
- En las pausas (*A mitad de camino*, *Tu tamaño*, *Un punto azul pálido*, *En el centro*) la frase va sola, al centro, sobre la imagen.
- En la caída, los números son la imagen. En el desierto, son monumentos.
- A la derecha, una regla con las 62 potencias: una luz sube por ella. Lo hipotético va punteado.

## El principio y el final

- **Entra** con el último cuadro de Vida: una luz sola en lo negro.
- **Sale** con el primero de Tiempo: el punto verde agua que respira, solo, al centro. El universo entero se junta en un punto blanco, y el punto se calma hasta ser tú.
- **Lo que se lleva la luz:** tu átomo de carbono. Mientras se ve, la mano lo gira; así queda guardado (`localStorage['horizontes:luz'].espacio`).
