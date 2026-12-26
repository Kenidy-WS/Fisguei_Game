#!/bin/bash
# Cópia de teste com os acessórios novos (window.__acNovo = false volta aos de hoje). Não muda o jogo.
set -e
A="$(cd "$(dirname "$0")" && pwd)"; PROVA="${PROVA:-/tmp/fisguei-prova}"
bash "$A/../foto/preparar-foto.sh"; cp "$A/acessorios.js" "$PROVA/src/"
python3 - "$PROVA/src/pescador.js" <<'P'
import re
import sys
f=sys.argv[1];s=open(f).read()
s=s.replace("import { RoundedBoxGeometry }","import { criarAcessorios } from './acessorios.js';\nimport { RoundedBoxGeometry }",1)
s=s.replace("  function vestir(r) {","  const novos_ = criarAcessorios(lam); window.__acNovo = true;\n  function vestir(r) {",1)
s=s.replace("ACESSORIOS[a]?.();","{ if (window.__acNovo && novos_[a]) novos_[a](['mochila', 'remo', 'colar', 'lenco'].includes(a) ? noCorpo : naCara, r.corCabelo); else ACESSORIOS[a]?.(); }",1)
open(f,'w').write(s)
P
cd "$PROVA"; npm run build 2>&1 | grep -iE 'error|done'
