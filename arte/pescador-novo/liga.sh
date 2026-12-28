set -e
PROVA=/tmp/fisguei-novo bash /home/claude/fisguei_game/ferramentas/visual/preparar.sh >/dev/null
P=/tmp/fisguei-novo/src; cp boneco-jogo.js corpo.js $P/; cp leve37.bin $P/modelos/novo.bin; cp leve37.jpg $P/modelos/novo-tex.bin
python3 - <<'X'
import re
P='/tmp/fisguei-novo/src/'
def ed(f,L):
    s=open(P+f).read()
    for a,b in L:
        assert a in s,(f,a);s=s.replace(a,b,1)
    open(P+f,'w').write(s)
ed('pescador.js',[("const lam = (o)","export const lam = (o)"),("if (o.isMesh) { o.renderOrder = 2;","if (o.isMesh && !o.isSkinnedMesh) { o.renderOrder = 2;")])
ed('main.js',[("import { criarPescador } from './pescador.js';","import { criarPescador, lam as lamP } from './pescador.js'; import { vestirNovo } from './corpo.js';"),("const pescador = criarPescador(cena);","const pescador = vestirNovo(cena, criarPescador(cena), lamP);"),("passo_ * (3.1 - passoV * 0.17)","passo_ * 3.6"),
 ("  pescador.animar(tempo, balancoS, curvaS, pos);","  pescador.luta(fase === 'briga' && br ? { segurando, tensao, puxada, forca: peixe.forca, tam: Math.min(1, Math.max(0, (tam() - 0.4) / 1.5)) } : null);\n  pescador.animar(tempo, balancoS, curvaS, pos);"),
 ("if (k >= 1 && tf - dt < RETIRADA) {","if (k >= 1 && tf - dt < RETIRADA) { pescador.comemora();"),
 ("let giro = null, giroY = 0;","let giro = null, giroY = 0, vendo = false, giroVer = 0, verAte = 0; const parar_ = () => { vendo = false; };"),
 ("  if (naVaranda()) return;\n  if (!gesto.andou","  if (vendo || (gesto.boneco && fase === 'livre' && !rota.length && !emCima)) { if (!vendo) { vendo = true; giroVer = -1.35; pescador.acena(); vibrar('leve'); } else giroVer += dx * 0.012; verAte = tempo + 7; gesto.andou = true; impulso.set(0, 0, 0); return; } // arrastar nele: olhar de perto e girar\n  if (naVaranda()) return;\n  if (!gesto.andou"),
 ("  if (fase !== 'livre') return;\n  const h = acharPonto(e);","  if (fase !== 'livre' || vendo) return;\n  const h = acharPonto(e);"),
 ("  if (valeToque && gesto && !gesto.andou && gesto.boneco","  if (vendo) { if (valeToque && gesto && !gesto.andou) { if (noPescador(e)) { pescador.acena(); verAte = tempo + 7; } else parar_(); } gesto = null; return; }\n  if (valeToque && gesto && !gesto.andou && gesto.boneco"),
 ("const quer = olhando ?","const quer = vendo ? giroVer : olhando ?"),
 ("(fase === 'puxando' ? 3 : rota.length ? 9 : 6)","(fase === 'puxando' ? 3 : vendo ? 14 : rota.length ? 9 : 6)"),
 ("  if (!perto && (naAcao || fase === 'espera')) caberOsDois","  if (vendo && (fase !== 'livre' || rota.length || provando || ui.aberta() || tempo > verAte)) vendo = false;\n  if (vendo) { const d_ = 4.5 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); olharAlvo.set(pe.x, chaoY + 0.95, pe.z); camAlvo.set(pe.x, chaoY + 0.95 + d_ * 0.16, pe.z + d_); }\n  if (!perto && (naAcao || fase === 'espera')) caberOsDois"),
 ("(naCapa || provando || fase === 'puxando' || fase === 'resultado' ? 1 : 0) - pertoS","(naCapa || provando || vendo || fase === 'puxando' || fase === 'resultado' ? 1 : 0) - pertoS")])
X
cd /tmp/fisguei-novo && npm run build 2>&1 | grep -iE "error|done|✘" ; ls -la dist | head
