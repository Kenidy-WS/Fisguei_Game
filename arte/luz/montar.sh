set -e
PROVA=/tmp/fisguei-proto bash /home/claude/fisguei_game/ferramentas/visual/preparar.sh
python3 /home/claude/fisguei_game/arte/luz/efeitos.py; cd /tmp/fisguei-proto; npm run build 2>&1 | grep -iE "error|done"
