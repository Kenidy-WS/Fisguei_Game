# Cópia de teste em $PROVA com o que está no ramo mais as copas e cores em avaliação (copas.py). Não muda o jogo.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; export PROVA="${PROVA:-/tmp/fisguei-proto}"
bash "$AQUI/../../ferramentas/visual/preparar.sh"
python3 "$AQUI/copas.py" "$PROVA"; echo 'window.__zera = () => { tempo = 100; };' >> "$PROVA/src/main.js"
cd "$PROVA"; npm run build 2>&1 | grep -iE "error|done"
