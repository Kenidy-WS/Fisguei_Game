"""Clica em todas as abas e itens de Meus itens e da Loja; confere seleção, voltar, recolher a linha e cadeirinha."""
from jogo import *
from PIL import Image
fs=[]
def f(j,n,ms=900): j.foto(n,ms); fs.append(n)
gr=["acessorio:"+x for x in "barba bigode colar lenco mochila oculos remo".split()]+["chapeu:palha","chapeu:gorro","corChapeu:#3f8a45","boia:#f2b441","vara:rio","camisa:#c23b3b|xadrez|#3a1f1a","colete:#8a3b24","calca:#3f6c9e"]
j=Jogo(estado(regiao='pantanal',luz='noite',moedas=62000,guardaRoupa=gr,varas=[0,1,2],equip={"polarizado":True,"cadeira":True}))
P="""(async()=>{const espera=(n)=>new Promise(r=>setTimeout(r,n)),R=[];const vis=(s)=>[...document.querySelectorAll(s)];let falhas=0,cliques=0;
const bt=(sel,t)=>vis(sel).find(b=>b.textContent.includes(t)),clica=async(b)=>{if(!b){falhas++;R.push('botao ausente');return}b.click();cliques++;await espera(220)};
const nomes=()=>vis('#folha .roupa').map(b=>b.querySelector('b').textContent);
const itens=async(onde,aces)=>{const l=nomes();for(const nome of l){const b=vis('#folha .roupa').find(x=>x.querySelector('b').textContent===nome),antes=b.classList.contains('sel');await clica(b);const s=vis('#folha .roupa.sel').map(x=>x.querySelector('b').textContent);
 if(aces&&onde==='itens'?s.includes(nome)===antes&&nome!=='Nenhum':!s.includes(nome)){falhas++;R.push([onde,nome,antes,s])}}};
const cores=async()=>{const n=vis('#folha .paleta .cor').length;for(let i=0;i<n;i++){await clica(vis('#folha .paleta .cor')[i]);if(!vis('#folha .paleta .cor')[i]?.classList.contains('sel')){falhas++;R.push(['cor',i])}}};
await clica(bt('#menu button','Itens'));
await clica(bt('#folha .comIcone button','Vestuário'));
for(const sub of ['Roupas','Chapéus','Acessórios']){await clica(bt('#folha .abas button',sub));await itens('itens',sub==='Acessórios')}
await clica(bt('#folha .comIcone button','Pessoa'));await itens('pessoa');await cores();
await clica(bt('#folha .comIcone button','Vara'));const nv=vis('#folha .fileira button:not(:disabled)').length;if(nv){await clica(vis('#folha .fileira button:not(:disabled)')[0])}
await clica(bt('#folha .comIcone button','Equipam'));for(let i=0;i<2;i++)await clica(vis('#folha .chave')[0]);
await clica(vis('#folha .fechar')[0]);await espera(400);
await clica(bt('#menu button','Loja'));
for(const c of ['Varas','Equipamentos','Iscas']){await clica(bt('#folha .ladr',c));await clica(vis('#folha .volta')[0]);if(vis('#folha .ladr').length!==4){falhas++;R.push(['voltar',c])}}
await clica(bt('#folha .ladr','Varas'));await clica(bt('#folha .abas button','Pinturas'));await itens('loja');await clica(bt('#folha .abas button','Boias'));await cores();await clica(vis('#folha .volta')[0]);
await clica(bt('#folha .ladr','Vestuário'));for(const sub of ['Roupas','Chapéus','Acessórios']){await clica(bt('#folha .abas button',sub));await itens('loja')}
await clica(vis('#folha .fechar')[0]);await espera(500);
return JSON.stringify({cliques,falhas,R,baixa:document.querySelector('#janela').classList.contains('baixa')})})()"""
print(j.g.evaluate(P)[:2500]); print(j.er)
def ab(t): j.g.locator('#folha button',has_text=t).first.click(); j.g.wait_for_timeout(400)
j.g.locator('#menu button',has_text='Itens').click(); j.g.wait_for_timeout(500); ab('Vestuário'); ab('Acessórios'); ab('Nenhum'); ab('Barba'); ab('Mochila'); ab('Óculos escuros'); ab('Colar'); f(j,'a1',1500)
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
