set -e
PROVA=/tmp/fisguei-novo bash /home/claude/fisguei_game/ferramentas/visual/preparar.sh >/dev/null
P=/tmp/fisguei-novo/src; cp boneco-jogo.js corpo.js ela.js $P/; cp v2-corpo.bin $P/modelos/novo.bin; cp v2-corpo.jpg $P/modelos/novo-tex.bin; cp v2-corpo-pecas.png $P/modelos/novo-pecas.bin; cp v2-corpo-pecas2.png $P/modelos/novo-pecas2.bin; cp v2-pelos.bin $P/modelos/novo-pelos.bin; cp v2-pelos.jpg $P/modelos/novo-pelos-tex.bin; cp v2-chapeus.bin $P/modelos/novo-chapeus.bin; cp v2-chapeus.jpg $P/modelos/novo-chapeus-tex.bin; cp v2-chapeus-pecas.png $P/modelos/novo-chapeus-pecas.bin; cp tecido.js $P/
python3 - <<'X'
import re
P='/tmp/fisguei-novo/src/'
def ed(f,L):
    s=open(P+f).read()
    for a,b in L:
        assert a in s,(f,a);s=s.replace(a,b,1)
    open(P+f,'w').write(s)
ed('pescador.js',[("const lam = (o)","export const lam = (o)"),("if (o.isMesh) { o.renderOrder = 2;","if (o.isMesh && !o.isSkinnedMesh && !o.userData.nova) { o.renderOrder = 2;")])
ed('main.js',[("import { criarPescador } from './pescador.js';","import { criarPescador, lam as lamP } from './pescador.js'; import { vestirNovo } from './corpo.js';"),("const pescador = criarPescador(cena);","const pescador = vestirNovo(cena, criarPescador(cena), lamP);"),("passo_ * (3.1 - passoV * 0.17)","passo_ * 3.6"),
 ("  pescador.animar(tempo, balancoS, curvaS, pos);","  pescador.luta(fase === 'briga' && br ? { segurando, tensao, puxada, forca: peixe.forca, tam: Math.min(1, Math.max(0, (tam() - 0.4) / 1.5)) } : null);\n  pescador.animar(tempo, balancoS, curvaS, pos);"),
 ("let giro = null, giroY = 0;","let giro = null, giroY = 0, vendo = false, giroVer = 0, verAte = 0; const parar_ = () => { vendo = false; };"),
 ("  if (naVaranda()) return;\n  if (!gesto.andou","  if (vendo || (gesto.boneco && fase === 'livre' && !rota.length && !emCima)) { if (!vendo) { vendo = true; giroVer = -1.35; vibrar('leve'); } else giroVer += dx * 0.012; verAte = tempo + 7; gesto.andou = true; impulso.set(0, 0, 0); return; } // arrastar nele: olhar de perto e girar\n  if (naVaranda()) return;\n  if (!gesto.andou"),
 ("  if (fase !== 'livre') return;\n  const h = acharPonto(e);","  if (fase !== 'livre' || vendo) return;\n  const h = acharPonto(e);"),
 ("  if (valeToque && gesto && !gesto.andou && gesto.boneco","  if (vendo) { if (valeToque && gesto && !gesto.andou) { if (noPescador(e)) verAte = tempo + 7; else parar_(); } gesto = null; return; }\n  if (valeToque && gesto && !gesto.andou && gesto.boneco"),
 ("const quer = olhando ?","const quer = vendo ? giroVer : olhando ?"),
 ("(fase === 'puxando' ? 3 : rota.length ? 9 : 6)","(fase === 'puxando' ? 3 : vendo ? 14 : rota.length ? 9 : 6)"),
 ("  if (!perto && (naAcao || fase === 'espera')) caberOsDois","  if (vendo && (fase !== 'livre' || rota.length || provando || ui.aberta() || tempo > verAte)) vendo = false;\n  if (vendo) { const d_ = 4.5 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); olharAlvo.set(pe.x, chaoY + 0.95, pe.z); camAlvo.set(pe.x, chaoY + 0.95 + d_ * 0.16, pe.z + d_); }\n  if (!perto && (naAcao || fase === 'espera')) caberOsDois"),
 ("(naCapa || provando || fase === 'puxando' || fase === 'resultado' ? 1 : 0) - pertoS","(naCapa || provando || vendo || fase === 'puxando' || fase === 'resultado' ? 1 : 0) - pertoS"),
 ("    if (k < SOLTA) {\n      const v = suave(Math.min(1, k / 0.3));\n      origem.copy(pescador.ponta); origem.y -= 0.6;\n      pos.lerpVectors(saida, origem, v); pos.y += Math.sin(v * Math.PI) * 0.5; origem.copy(pos);\n    } else {\n      const v = 1 - (1 - (k - SOLTA) / (1 - SOLTA)) ** 1.4;\n      pos.lerpVectors(origem, alvo, v); pos.y += Math.sin(v * Math.PI) * (1.6 + origem.distanceTo(alvo) * 0.12);\n    }","""    if (k < SOLTA) { // a isca vai para trás do ombro, atrasada em relação à ponta, com a linha esticada

      const v = suave(Math.min(1, k / 0.34)), ang = -Math.PI / 2 - v * Math.PI * 0.53 - Math.max(0, k - 0.34) * 1.6, comp = THREE.MathUtils.lerp(1.0, 1.95, v);
      origem.copy(alvo).sub(pe).setY(0).normalize().multiplyScalar(Math.cos(ang) * comp).add(pescador.ponta); origem.y = Math.max(chaoY + 0.35, origem.y + Math.sin(ang) * comp);
      pos.lerpVectors(saida, origem, suave(Math.min(1, k / 0.16))); origem.copy(pos);
    } else { // sai com a velocidade que tinha e faz um arco só até a água
      const x0 = (k - SOLTA) / (1 - SOLTA), g_ = (q) => q - 0.07 * (1 - Math.exp(-q / 0.07)), x = g_(x0) / g_(1), v = 1 - (1 - x) ** 1.75, D = origem.distanceTo(alvo), w = 1 - v;
      antesIsca.lerpVectors(origem, alvo, 0.30).setY(origem.y + 1.6 + D * 0.10);
      pos.copy(origem).multiplyScalar(w * w * w).addScaledVector(antesIsca, 3 * w * w * v);
      antesIsca.lerpVectors(alvo, origem, 0.20).setY(alvo.y + 2.2 + D * 0.18); pos.addScaledVector(antesIsca, 3 * w * v * v).addScaledVector(alvo, v * v * v);
    }"""),
 ("const SOLTA = 0.42;","const SOLTA = 0.42, antesIsca = new THREE.Vector3();")])
X
cd /tmp/fisguei-novo && npm run build 2>&1 | grep -iE "error|done|✘" ; ls -la dist | head
