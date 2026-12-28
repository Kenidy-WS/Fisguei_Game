import json,sys,re
P,op=sys.argv[1:3];A,B=json.load(open('/home/claude/esc/iscas/iscas.json'));S=P+'/src/'
A['artificial']=A['popper'];B['artificial']=B['popper']
open(S+'desenhos.js','w').write("// Fotos das iscas, esculpidas fora do jogo (arte/iscas).\nexport const FOTO_ISCA = "+json.dumps(A)+";\nexport const QUEIMADA = "+json.dumps(B)+";\nexport const ISCA = Object.fromEntries(Object.entries(FOTO_ISCA).map(([k, u]) => [k, `<img class=\"isca3\" src=\"${u}\" alt=\"\" draggable=\"false\">`]));\n")
s=open(S+'ui.js').read();a="`${placa(id, 52, n)}${qtd(id)}<span>";assert a in s
if op=='A': s=s.replace(a,"`<b class=\"medalha\">${ISCA[art ? estado.modelo || 'popper' : id]}</b>${qtd(id)}<span>",1)
else: s=s.replace(a,"`${placa(id, 56, n).replace(/<g transform=\"translate\\(22 21\\)[\\s\\S]*<\\/g><\\/svg>$/, `<image href=\"${QUEIMADA[art ? estado.modelo || 'popper' : id]}\" x=\"17\" y=\"16\" width=\"66\" height=\"66\"/></svg>`)}${qtd(id)}<span>",1).replace("import { ISCA } from","import { ISCA, QUEIMADA } from",1)
open(S+'ui.js','w').write(s)
open(S+'estilo.css','a').write("""
.isca3{display:block;width:62px;height:62px;object-fit:contain;filter:drop-shadow(0 3px 2px rgba(60,40,20,.28))}
.isca3{object-fit:contain!important}.amostra .isca3{width:66px!important;height:60px!important;margin:auto;background:none!important;border:0!important}#iscas>button{opacity:1!important}
#modelos .bola{overflow:visible}#modelos .bola .isca3{width:54px;height:54px}
button.modelo .isca3{width:78px;height:78px;flex:none}
#iscas .medalha{display:grid;place-items:center;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff6dd,#f0d9aa 75%);border:4px solid #8a5a30;box-shadow:0 0 0 1.5px #5a3518,0 4px 5px rgba(16,40,30,.4)}
#iscas .medalha .isca3{width:47px;height:47px}#iscas .sel .medalha{border-color:#ffd34d}#iscas button span{margin-top:3px}
""")
