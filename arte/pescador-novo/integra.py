import re,io
from PIL import Image
ESC='/home/claude/esc/'
old=open('pescador.js').read();c=open(ESC+'corpo.js').read()
# ---- texturas: WebP no lugar de JPEG e PNG
def webp(src,dst,**k): Image.open(ESC+src).save(dst,'WEBP',method=6,**k)
webp('v2-corpo.jpg','modelos/corpo-cor.bin',quality=88);webp('v2-pelos.jpg','modelos/cabelos-cor.bin',quality=86);webp('v2-chapeus.jpg','modelos/chapeus-cor.bin',quality=88)
webp('v2-corpo-pecas.png','modelos/corpo-pecas.bin',lossless=True);webp('v2-corpo-pecas2.png','modelos/corpo-pecas2.bin',lossless=True);webp('v2-chapeus-pecas.png','modelos/chapeus-pecas.bin',lossless=True)
for a,b in (('v2-corpo.bin','corpo'),('v2-pelos.bin','cabelos'),('v2-chapeus.bin','chapeus')): open(f'modelos/{b}.bin','wb').write(open(ESC+a,'rb').read())
for a,b in (('boneco-jogo.js','pescador-ossos.js'),('ela.js','pescador-ela.js'),('tecido.js','pescador-tecido.js')):
    open(b,'w').write(open(ESC+a).read().replace("'./ela.js'","'./pescador-ela.js'"))
# ---- pescador.js: cabeçalho e cadeirinha do antigo, corpo do novo
i=old.index("/** Contorno claro do céu");j=old.index("/** Lê as peças esculpidas");luz=old[i:j]
i=old.index("  // cadeirinha de praia");j=old.index("  // silhueta: desenhada");cad=old[i:j]
i=old.index("  const vulto = new THREE.MeshBasicMaterial");vul=old[i:old.index("\n",i)]
vul=vul[:vul.index("vultos")].rstrip() if False else vul
print(vul[-260:])
i=old.index("  const lanterna = new THREE.Group()");j=old.index("  let vara = null, varaVe = true",i);lant=old[i:j]
i=old.index("    cadeirinha(aberta, junto, nova, dt) {");j=old.index("    /** Posição neutra",i);cadf=old[i:j]
def t(a,b,n=1):
    global c
    assert a in c,a[:100];c=c.replace(a,b,n)
corpo0=c.index("export function vestirNovo(cena,velho,lam){")
topo=c[c.index("const V="):corpo0]
c=c[corpo0:]
t("export function vestirNovo(cena,velho,lam){","/** Pescador e pescadora: um esqueleto só, roupa e pele pintadas na hora, cabelo, barba, chapéu e acessório em peças. Ver arte/pescador-novo. */\nexport function criarPescador(cena){\n  const raiz=new THREE.Group();cena.add(raiz);\n  const m=(pai,geo,mat,p,esc,rot)=>{const o=new THREE.Mesh(geo,mat);o.position.copy(p);if(esc)o.scale.copy(esc);if(rot)o.rotation.set(...rot);o.castShadow=true;pai.add(o);return o};\n"+cad+vul+"\n  let altura=.3;")
t("abre(textura,'image/jpeg')","abre(textura,'image/webp')");c=c.replace("'image/png'","'image/webp'").replace("abre(b,'image/jpeg')","abre(b,'image/webp')")
t("raiz=velho.raiz;","");t("B=montar(malha,mat),G=new THREE.Group(),G.rotation","B=montar(malha,mat),G=new THREE.Group();G.rotation") if "G=new THREE.Group(),G.rotation" in c else None
t("  const some=()=>{for(const o of raiz.children)if(o!==G)o.visible=false};some();\n","""  // silhueta do corpo e das peças, só onde algo o esconde
  const sombraDele=new THREE.SkinnedMesh(B.malha.geometry,vulto);sombraDele.bind(B.malha.skeleton,B.malha.bindMatrix);sombraDele.frustumCulled=false;const vultoDe=(o,v)=>{v.renderOrder=1;v.visible=cobertoV;v.castShadow=false;v.raycast=()=>{};o.add(v);vultos.push(v)};
  const fazerVultos=()=>{for(const v of vultos)v.removeFromParent();vultos.length=0;sombraDele.geometry=B.malha.geometry;vultoDe(G,sombraDele);for(const o of Object.values(postas))if(o)vultoDe(o,new THREE.Mesh(o.geometry,vulto))};
"""+lant.replace("  const lanterna","  // lanterna no cinto, só à noite\n  const lanterna",1).replace("lanterna.position.set(-0.1, -0.12, 0.5); lanterna.visible = false; tronco.add(lanterna);","lanterna.position.set(LANTERNA); lanterna.visible = false; B.R.quadril.add(lanterna);"))
t("tA=t;some();raiz.position.y=chao;","tA=t;raiz.position.y=chao;")
t("vestir(r){velho.vestir(r);some();const ela","vestir(r){const ela")
t("'barba-'+(r.barba||'cheia')","'barba-'+(usa.includes('bigode')?'bigode':r.barba||'cheia')")
t("const usa=acessoriosDe(r);for(const a of['oculos'","for(const a of['oculos'");t("vestir(r){const ela=r.corpo==='ela';","vestir(r){const ela=r.corpo==='ela',usa=acessoriosDe(r);")
t("?'acess-'+a:null,mBone)},coberto(){},noite(v){velho.noite(v);","?'acess-'+a:null,mBone);fazerVultos()},\n    /** Atrás de árvore ou telhado, aparece só a silhueta dele por cima. */\n    coberto(v){if(v===cobertoV)return;cobertoV=v;for(const o of vultos)o.visible=v},noite(v){lanterna.visible=v;")
t("sentar(v){sent=v;velho.sentar(v)},cadeirinha:(...x)=>velho.cadeirinha(...x),","sentar(v){sent=sentado=v},\n    /** aberta: existe no cenário. junto: ele está no lugar dela, então ela acompanha a direção dele. nova: acabou de mudar de lugar. */\n"+cadf.rstrip())
t("chao=y;velho.andar(f,k,y)}","chao=altura=y}")
assert 'velho' not in c,c[c.index('velho')-80:][:200]
h="""// O pescador do jogo (28/12): malha com esqueleto, esculpida em arte/pescador-novo. As chamadas são as mesmas do anterior.
import * as THREE from 'three';
import { montar } from './pescador-ossos.js';
import { tronco, remodela } from './pescador-ela.js';
import { tecido, pelos, lerPecas, corPelo, chapeus, ABERTOS } from './pescador-tecido.js';
import { criarVara } from './varas3d.js';
import { COR_CHAPEU, acessoriosDe } from './roupas.js';
import malha from './modelos/corpo.bin';
import textura from './modelos/corpo-cor.bin';
import pecas from './modelos/corpo-pecas.bin';
import pecas2 from './modelos/corpo-pecas2.bin';
import bPelos from './modelos/cabelos.bin';
import tPelos from './modelos/cabelos-cor.bin';
import bCh from './modelos/chapeus.bin';
import tCh from './modelos/chapeus-cor.bin';
import mCh from './modelos/chapeus-pecas.bin';

"""
c=h+luz+topo+c
c=c.replace("LANTERNA)",".33, -.10, .06)").replace("const cil = ","const cil = ")
open('pescador.js','w').write(c)
