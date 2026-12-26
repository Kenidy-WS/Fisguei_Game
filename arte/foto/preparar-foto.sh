#!/bin/bash
# Monta a cópia de teste com o protótipo da foto (window.__fotoNova). Não muda o jogo.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; PROVA="${PROVA:-/tmp/fisguei-prova}"
bash "$AQUI/../../ferramentas/visual/preparar.sh"
cd "$PROVA"; sed -i 's/    mostrarVara(v) {/    get aVara() { return vara?.grupo; },\n&/' src/pescador.js
grep -q 'get aVara' src/pescador.js
echo 'window.__vara = () => pescador.aVara; window.__estado = estado; window.__vestir = vestirPescador;' >> src/main.js; cat "$AQUI/foto-nova.js" >> src/main.js
npm run build 2>&1 | grep -iE "error|done"
