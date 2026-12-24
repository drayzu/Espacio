# Two sheets at once: sh tools/hojap.sh nombre "tiempos" "tiempos" cols ancho
PUERTO=9361 node tools/prueba.mjs capturas/$1a.jpg $2 $4 $5 & PUERTO=9362 node tools/prueba.mjs capturas/$1b.jpg $3 $4 $5 & wait
