#!/bin/bash
# Monta em $PROVA uma cópia do jogo com ganchos de teste (window.__pega, __passo, __ui, __cena...). Não muda o jogo de verdade.
set -e
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"; PROVA="${PROVA:-/tmp/fisguei-prova}"
[ -d "$RAIZ/web/node_modules" ] || (cd "$RAIZ/web" && npm ci --silent)
mkdir -p "$PROVA"; rm -rf "$PROVA/src"; cp -r "$RAIZ/web/src" "$PROVA/src"; cp "$RAIZ/web/index.html" "$RAIZ/web/package.json" "$PROVA/"; ln -sfn "$RAIZ/web/node_modules" "$PROVA/node_modules"; cd "$PROVA"
[ -d "$RAIZ/site" ] && grep -rl "\.\./\.\./site/" src | xargs -r sed -i "s#\.\./\.\./site/#$RAIZ/site/#g"
sed -i 's/window.__fisguei = {/window.__fisguei = { cena, renderer, camera, mundo, THREE, pescador,/' src/main.js
sed -i 's/c = climaDe(estado.regiao, hora);/c = window.__clima || climaDe(estado.regiao, hora);/' src/main.js
echo "window.__pega = (id, kg) => { peixe = PEIXES.find((p) => p.id === id); peso = kg || peixe.max * 0.8; dourado = false; sorte = 'mordida'; const h = praAgua; alvo.set(pe.x + h.x * 4, 0, pe.z + h.z * 4); zona = 'raso'; mostrarPeixe(); acharChegada(); progresso = 1; trazido = 1; origem.copy(alvo).setY(NIVEL_AGUA); armarPose(); mudar('puxando'); };" >> src/main.js
echo 'window.__peixe3D = (id) => pegarPeixe(PEIXES.find((p) => p.id === id), false);' >> src/main.js; echo 'window.__pos = () => pos.clone(); window.__isca = (i) => { iscaUsada = i; };' >> src/main.js; echo 'window.__achado = () => { alvo.set(pe.x + praAgua.x * 4, 0, pe.z + praAgua.z * 4); puxarAchado(); };' >> src/main.js; echo 'window.__passo = (dt) => { passo(dt); if (!naCapa) ui.recados(dt, fase, cenaNaTela); }; window.__ui = ui; window.__cena = cenaNaTela;' >> src/main.js; echo 'window.__estado = estado; window.__vestir = vestirPescador; window.__mapa = () => mapa; window.__pe = () => pe.toArray(); window.__porEm = (x, z, ax, az) => { pe.set(x, pe.y, z); praAgua.set(ax, 0, az).normalize(); }; window.__fotografar = fotografar; window.__soltarFoto = soltarFoto; window.__vara = () => pescador.aVara;' >> src/main.js
sed -i 's/^renderer.setAnimationLoop(() => {/&\n  if (window.__semDesenho === 2) return;/' src/main.js
cat >> src/main.js <<'J'
window.__zera = () => { tempo = 100; };
window.__viaja = (id) => { estado.regiao = id; const a = performance.now(); vestirRegiao(); aplicarLuz(); return Math.round(performance.now() - a); };
let qz_ = 0; window.__quadro = () => { pintar(tomAgora); renderer.shadowMap.needsUpdate = ++qz_ % 2 === 0; renderer.render(cena, camera); };
J
npm run build 2>&1 | grep -iE "error|done"
