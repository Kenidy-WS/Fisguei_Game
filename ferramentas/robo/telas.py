"""Clica em todas as abas e itens do Armário e das Roupas da Loja; confere seleção, deslize, recolher a linha e cadeirinha."""
from jogo import *
from PIL import Image
fs=[]
def f(j,n,ms=900): j.foto(n,ms); fs.append(n)
gr=["acessorio:"+x for x in "barba bigode colar lenco mochila oculos remo".split()]+["chapeu:palha","chapeu:gorro","corChapeu:#3f8a45","boia:#f2b441","vara:rio","camisa:#c23b3b|xadrez|#3a1f1a","colete:#8a3b24","calca:#3f6c9e"]
j=Jogo(estado(regiao='pantanal',luz='noite',moedas=62000,guardaRoupa=gr,varas=[0,1,2],equip={"polarizado":True,"cadeira":True}))
P="""(async()=>{const espera=(n)=>new Promise(r=>setTimeout(r,n)),R=[];const ab=()=>[...document.querySelectorAll('#folha .abas')],vis=(s)=>[...document.querySelectorAll(s)];
const clica=async(b)=>{b.click();let m=0;for(let i=0;i<6;i++){await espera(35);for(const a of ab()){const x=a.getBoundingClientRect();m=Math.max(m,Math.abs(x.left-(innerWidth-x.width)/2)*(a.closest('.balcao')?0:1))}}return Math.round(m)};
let falhas=0,cliques=0,mexe=0;
const itens=async(onde)=>{const n=vis('#folha .roupa').length;for(let i=0;i<n;i++){const b=vis('#folha .roupa')[i],nome=b.querySelector('b').textContent;const antes=b.classList.contains('sel');await clica(b);cliques++;const s=vis('#folha .roupa.sel').map(x=>x.querySelector('b').textContent);const ac=vis('#folha .abas.rolar .sel')[0].textContent==='Acessórios'&&onde==='A';
 if(ac?s.includes(nome)===antes&&nome!=='Nenhum':!(s.length===1&&s[0]===nome)){falhas++;R.push([onde,nome,antes,s])}
 if(ac)R.push(nome+' => '+s.join('+'))}};
for(const T of ['Armário','Loja']){[...document.querySelectorAll('#menu button')].find(b=>b.innerText.includes(T)).click();await espera(500);
 if(T==='Loja'){vis('#folha .abas button').find(b=>b.textContent==='Roupas').click();await espera(400)}
 const g=T==='Armário'?['Roupa','Aparência','Pesca']:['x'];
 for(const G of g){if(G!=='x')mexe=Math.max(mexe,await clica(vis('#folha .grupos button').find(b=>b.textContent===G)));
  const t=vis('#folha .abas.rolar button').map(b=>b.textContent);for(const q of t){const m=await clica(vis('#folha .abas.rolar button').find(b=>b.textContent===q));mexe=Math.max(mexe,m);const s=vis('#folha .abas.rolar .sel').map(b=>b.textContent);if(s.length!==1||s[0]!==q){falhas++;R.push(['aba',q,s])}await itens(T[0])}}
 document.querySelector('.fechar').click();await espera(500)}
return JSON.stringify({cliques,falhas,mexe,R})})()"""
print(j.g.evaluate(P)[:2500]); print(j.er)
def ab(t): j.g.locator('#folha button',has_text=t).first.click(); j.g.wait_for_timeout(400)
j.g.locator('#menu button',has_text='Armário').click(); j.g.wait_for_timeout(500); ab('Roupa'); ab('Acessórios'); ab('Nenhum'); ab('Barba'); ab('Mochila'); ab('Óculos escuros'); ab('Colar'); f(j,'a1',1500)
j.e("document.querySelector('.fechar').click()"); j.g.wait_for_timeout(700); f(j,'a2',800)
# recolher
def fase(): return j.e("__fisguei.fase")
for d in ((5,-2),(4,-4),(6,0),(0,-6)):
    j.e(f"__fisguei.lancar({d[0]},{d[1]})"); j.g.wait_for_timeout(200)
    if fase()!='livre': break
j.ate('espera',9000); f(j,'a3',400); iscas=j.e("JSON.stringify(__fisguei.estado.iscas)")
b=j.g.locator('#btAcao'); x=b.bounding_box(); j.g.mouse.move(x['x']+60,x['y']+60); j.g.mouse.down(); j.g.wait_for_timeout(1100); f(j,'a4',100)
for i in range(40):
    if fase()!='espera': break
    j.g.wait_for_timeout(200)
print('fim do recolher',fase(),i, j.e("document.querySelector('#acao').classList.contains('fora')"), iscas==j.e("JSON.stringify(__fisguei.estado.iscas)")); j.g.mouse.up(); f(j,'a5',1200)
j.g.click('#btCadeira'); f(j,'a6',900); print(j.e("JSON.stringify(__fisguei.estado.equip)")); print(j.er); j.fim()
o=Image.new('RGB',(393*6,852))
for i,n in enumerate(fs): o.paste(Image.open(f'{SAIDA}{n}.png'),(i*393,0))
o.save(SAIDA+'ma.png')
