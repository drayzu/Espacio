# Two sheets at once: sh tools/h2.sh name "beats" "beats" [cols] [width]
(PUERTO=9361 timeout 60 node tools/hoja.mjs capturas/$1a.jpg "$2" - - ${4:-4} ${5:-480} 2>&1 | head -30) &
[ -n "$3" ] && (PUERTO=9362 timeout 60 node tools/hoja.mjs capturas/$1b.jpg "$3" - - ${4:-4} ${5:-480} 2>&1 | head -30) & wait
