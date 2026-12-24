# Every test, two at a time; the pace alone at the end. Touch no file of src/ meanwhile.   sh tools/todas.sh
mkdir -p capturas/pr; rm -f capturas/pr/*
par() { for t in $1; do timeout 180 node tools/pruebas.mjs $t > capturas/pr/$(echo $t | tr ":/" "--").txt 2>&1 || echo "FALLA o colgada: $t"; done; }
par "fino:1/6 fino:3/6 fino:5/6 barrido:1/6 barrido:3/6 barrido:5/6 saltos:1/8 saltos:3/8 saltos:5/8 saltos:7/8 scroll formas" &
par "fino:2/6 fino:4/6 fino:6/6 barrido:2/6 barrido:4/6 barrido:6/6 saltos:2/8 saltos:4/8 saltos:6/8 saltos:8/8 mano empalmes" & wait
par ritmo; tail -qn 4 capturas/pr/*.txt | cut -c1-400
