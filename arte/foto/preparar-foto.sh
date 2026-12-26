#!/bin/bash
# Monta a cópia de teste com o protótipo da foto (window.__fotoNova). Não muda o jogo.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; PROVA="${PROVA:-/tmp/fisguei-prova}"
bash "$AQUI/../../ferramentas/visual/preparar.sh"
cd "$PROVA"; sed -i 's/    mostrarVara(v) {/    get aVara() { return vara?.grupo; },\n&/' src/pescador.js
grep -q 'get aVara' src/pescador.js
python3 - <<'P'
# o que precisa mudar no jogo: na foto, o que atrapalha some inteiro (sem ficar meio transparente), o capim de perto abaixa e a lâmpada fica redonda
f='src/mundo.js';s=open(f).read()
def t(a,b):
    global s; assert a in s,a; s=s.replace(a,b,1)
t("function abrirVista(material","export const fotoLigada = { value: new THREE.Vector4(0, 0, -1, 0) }; // na foto da captura: meio do peixe na vista da câmera; w = 1\nfunction abrirVista(material")
t("sh.uniforms.furo = furo;","sh.uniforms.furo = furo; sh.uniforms.foto = fotoLigada;")
t("uniform vec4 furo; uniform vec2 vento;","uniform vec4 furo; uniform vec4 foto; uniform vec2 vento;")
t("*0.008*vento.y; }`)","*0.008*vento.y;\n        if (foto.w > 0.5 && inteiro.w < 0.0) transformed.y = -0.7;\n        if (foto.w > 0.5 && inteiro.w <= 0.0 && position.y < 1.2 && (folha > 0.5 || position.y > 0.36) && -(modelViewMatrix*vec4(position, 1.0)).z < -furo.z*0.96) transformed.y = -0.7; }`)")
t("vCheio = 1.0 - frente * perto * furo.w;","vCheio = 1.0 - frente * perto * furo.w; if (foto.w > 0.5) { vCheio = step(0.6, vCheio); float rp_ = length(c.xy/cz - foto.xy/-foto.z)*-foto.z; if (raio < 1.5 && cz < pz + 4.5 && (r - raio < (raio < 0.3 ? 1.15 : 0.75) || rp_ - raio < 0.55)) vCheio = 0.0; } // poste, enfeite ou bicho colado atrás dos dois também sai")
t("  add(cil(0.045, 0.06, 1.3), '#2d3c42', poste","  inteiro = [poste.x, 1.1, poste.z, -0.32]; // raio negativo: sólido no jogo, fora da foto\n  add(cil(0.045, 0.06, 1.3), '#2d3c42', poste"); t("'#2d3c42', poste.clone().add(V(0, 1.65, 0)));","'#2d3c42', poste.clone().add(V(0, 1.65, 0))); inteiro = [0, 0, 0, 0];")
open(f,'w').write(s)
f='src/festas.js';s=open(f).read();a="const lamp = new THREE.IcosahedronGeometry(1);";assert a in s
s=s.replace(a,"const lamp = new THREE.IcosahedronGeometry(1, 1).deleteAttribute('uv'); lamp.setAttribute('normal', lamp.attributes.position.clone());");a='cenario(sh); sh.fragmentShader';assert a in s;s=s.replace(a,"cenario(sh); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'if (foto.w > 0.5 && inteiro.w > 0.0 && inteiro.w < 0.008) transformed = mix(inteiro.xyz * 40.0, transformed, 0.55);\\n#include <project_vertex>'); sh.fragmentShader");open(f,'w').write(s)
P
sed -i "s/import { criarMundo, NIVEL_AGUA, furo, bruma }/import { criarMundo, NIVEL_AGUA, furo, bruma, fotoLigada }/" src/main.js
echo 'window.__vara = () => pescador.aVara; window.__estado = estado; window.__vestir = vestirPescador; window.__porEm = (x, z, ax, az) => { pe.set(x, pe.y, z); praAgua.set(ax, 0, az).normalize(); }; window.__mapa = () => mapa; window.__peAgora = () => pe.toArray();' >> src/main.js; cat "$AQUI/foto-nova.js" >> src/main.js
npm run build 2>&1 | grep -iE "error|done"
