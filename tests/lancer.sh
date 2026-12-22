#!/bin/bash
# Assemble l'app puis lance les tests, 3 à la fois. Usage : tests/lancer.sh [t15 t46 …]
cd "$(dirname "$0")/.." && python3 outils/construire.py || exit 1
mkdir -p /tmp/ce-soir-tests; export D=/tmp/ce-soir-tests
[ -s $D/faux.mp4 ] || ffmpeg -v error -y -f lavfi -i testsrc=s=320x568:r=10:d=6 -c:v libvpx-vp9 -f mp4 $D/faux.mp4 # fausse vidéo pour t24
un() { out=$(timeout 300 node "tests/$1.js" 2>&1); code=$?; echo "$out" > "$D/$1.log"
  if [ $code -ne 0 ] || echo "$out" | grep -qE "^ERR |errs [1-9]|PROBLÈMES" || { [ "$1" = t20 ] && ! echo "$out" | grep -q "no overflow"; }; then echo "✗ $1"; echo "$out" | tail -15; return 1; fi; echo "✓ $1"; }
export -f un
liste=("$@"); [ $# -eq 0 ] && liste=($(cd tests && ls t*.js | sed 's/\.js$//'))
printf '%s\n' "${liste[@]}" | xargs -P 3 -I{} bash -c 'un {}'
