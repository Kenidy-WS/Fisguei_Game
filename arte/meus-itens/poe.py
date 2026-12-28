import sys,base64;P=sys.argv[1]+'/src/'
def ed(f,L):
    s=open(P+f).read()
    for a,b in L:
        assert a in s,(f,a[:80]);s=s.replace(a,b,1)
    open(P+f,'w').write(s)
u=lambda f:'data:image/webp;base64,'+base64.b64encode(open('/home/claude/esc/cena/'+f,'rb').read()).decode()
open(P+'palco.js','w').write(open('/home/claude/esc/cena/palco.js').read())
open(P+'palco-fundos.js','w').write(f"export const FUNDOS={{quarto:'{u('cena0.webp')}',varanda:'{u('cena1.webp')}'}};")
ed('main.js',[("import { criarVitrine } from './vitrine.js';","import { criarVitrine } from './vitrine.js'; import { criarPalco } from './palco.js'; import { FUNDOS } from './palco-fundos.js';\nlet palco = null, catProva = 'traje';"),
 ("provador: (v, comVara) => provar(v, comVara),","provador: (v, comVara, cat) => { catProva = cat; if (v && !palco) { palco = criarPalco(FUNDOS); palco.usar(window.__palco || 'quarto'); } provar(v, comVara); },"),
 ("  if (!window.__semDesenho && !preparando) renderer.render(cena, camera);","  if (provando && palco) { if (!window.__semDesenho) palco.desenhar(renderer, pescador.raiz, catProva, dtS); return; }\n  if (!window.__semDesenho && !preparando) renderer.render(cena, camera);")])
ed('telas-loja.js',[("acoes.provador(true, naVara && cat === 'vara');","acoes.provador(true, naVara && cat === 'vara', cat);")])
open(P+'main.js','a').write("\nwindow.__palcoFoto=(q)=>{palco.usar(q);return new Promise(ok=>setTimeout(()=>{for(let i=0;i<60;i++)palco.desenhar(renderer,pescador.raiz,catProva,1/30);ok(1)},400))};window.__medePalco=()=>{const g=renderer.getContext(),p=new Uint8Array(4),f=(fn)=>{const t=[];for(let i=0;i<14;i++){const a=performance.now();fn();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);t.push(performance.now()-a)}return t.sort((a,b)=>a-b)[7]};return [f(()=>renderer.render(cena,camera)),renderer.info.render.calls,f(()=>palco.desenhar(renderer,pescador.raiz,catProva,1/30)),renderer.info.render.calls]};\n")
