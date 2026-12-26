import base64,json
b=lambda n:base64.b64encode(open(n,'rb').read()).decode()
I=open('icones.json').read()
html='''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Fisguei: avisos do jogo</title>
<meta name="claude:search" content="Protótipo interativo dos avisos do jogo de pesca Fisguei, sobre cenas do próprio jogo. Compara três desenhos: tábua pendurada na corda, bilhete no anzol e fala do pescador. Dá para puxar, balançar e guardar cada aviso.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:Lilita;src:url(data:font/woff2;base64,@LIL@)}@font-face{font-family:Baloo;font-weight:600;src:url(data:font/woff2;base64,@BAL@)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{height:100%}
body{margin:0;background:#2a180d;color:#fdf1da;font:600 16px/1.3 Baloo,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:hidden;-webkit-user-select:none;user-select:none}
#caixa{position:relative;flex:1;min-height:0;overflow:hidden}
#tela{position:absolute;left:0;top:0;width:393px;height:852px;transform-origin:0 0;overflow:hidden}
#tela video,#tela .hud{position:absolute;inset:0;width:393px;height:852px;pointer-events:none;transition:opacity .35s}
#tela .fora{opacity:0}
#cordas{position:absolute;inset:0;width:393px;height:852px;pointer-events:none}
.av{position:absolute;left:0;top:0;touch-action:none;cursor:grab;visibility:hidden}.av:active{cursor:grabbing}
.av svg.fundo{position:absolute;overflow:visible;left:0;top:0}
.dentro{position:relative;display:flex;align-items:center;gap:10px;color:#43230f}
.dentro b{display:block;font:400 19px/1.08 Lilita;letter-spacing:.2px}.dentro p{margin:0;font:600 16px/1.16 Baloo}
.dentro .pr{display:inline-flex;align-items:center;gap:4px;font:400 17px/1 Lilita;margin-top:4px}
.sel{flex:none;width:50px;height:52px;display:grid;place-items:center}.sel svg{display:block}
.bate .sel{animation:bate .5s .42s both cubic-bezier(.3,1.6,.5,1)}@keyframes bate{from{transform:scale(2.3) rotate(-28deg);opacity:0}45%{opacity:1}}
.tabua b,.tabua p{text-shadow:0 1px 0 #f3cf96}
.papel .sel{color:#b8431d;width:44px}.fala .sel{width:42px;height:42px;border-radius:50%;background:#e2562b;color:#fff;--furo:#e2562b}.fala .sel svg{width:28px;height:28px}.fala .conquista .sel{background:#d8941c;--furo:#d8941c}.fala b{color:#c8431c}
.voa{position:absolute;left:0;top:0;pointer-events:none;width:26px;height:26px}
#pulso{position:absolute;left:289px;top:15px;width:27px;height:27px;border-radius:50%;box-shadow:0 0 0 4px #ffd34d;opacity:0;pointer-events:none}
#barra{width:100%;max-width:520px;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}
#barra div{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px}#barra div+div{margin-top:7px}
button{min-height:44px;border:0;border-radius:11px;background:#4a2d1a;color:#fdf1da;font:600 15px/1.1 Baloo;padding:4px;cursor:pointer}
#op button[aria-pressed=true]{background:#e2562b;color:#fff}#ms button{background:#3a2314;box-shadow:inset 0 0 0 1.500px #6d472a}#ms button[aria-pressed=true]{background:#6d472a}
button:focus-visible{outline:3px solid #ffd34d;outline-offset:1px}
</style></head><body>
<div id="caixa"><div id="tela">
<video id="vlivre" src="livre.mp4" poster="livre.jpg" muted loop playsinline autoplay></video><video id="vespera" class="fora" src="espera.mp4" poster="espera.jpg" muted loop playsinline autoplay></video>
<svg id="cordas"></svg><img class="hud" id="hlivre" src="hud-livre.webp" alt=""><img class="hud fora" id="hespera" src="hud-espera.webp" alt=""><i id="pulso"></i>
<div class="av" id="av" role="status"></div></div></div>
<div id="barra"><div id="op" style="--n:3"></div><div id="ms" style="--n:4"></div></div>
<script>{
const I=@ICO@,$=s=>document.querySelector(s),av=$('#av'),cordas=$('#cordas'),tela=$('#tela'),caixa=$('#caixa'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const OP=[['tabua','1. Tábua'],['papel','2. Bilhete'],['fala','3. Fala']];
const MS={dica:{n:'Dica',cena:'livre',ic:'dedo',p:'Toque na água para lançar a linha'},beliscou:{n:'Beliscou',cena:'espera',ic:'boia',b:'Beliscou!',p:'Não mexa. Espere a boia afundar.'},missao:{n:'Missão',cena:'livre',ic:'certo',b:'Missão cumprida',p:'Pesque 3 lambaris',pr:60},conquista:{n:'Conquista',cena:'livre',ic:'medalha',b:'Conquista',p:'Primeiro dourado',pr:120}};
let op='tabua',ms='dica',W=0,H=0,E=1,sai=0,vivo=false,toque=null,some=0,vez=0;
const S={x:0,vx:0,y:0,vy:0,a:0,va:0,f:0,vf:0,k:0,vk:0}; // deslocamento, altura, giro, giro do papel, tamanho
const CX=241; let ALTO=66;
const boca=()=>MS[ms].cena==='espera'?(ms==='beliscou'?[277,334]:[196,306]):[238,292];
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function madeira(w,h){const r=rnd(77),B=m=>'M'+[[m+3,m+5],[w*.22,m+2],[w*.55,m+4],[w*.83,m+1.5],[w-m-4,m+4],[w-m-1,h*.34],[w-m-5,h*.52],[w-m-2,h*.75],[w-m-5,h-m-5],[w*.7,h-m-2],[w*.38,h-m-5],[m+6,h-m-2],[m+2,h*.68],[m+5,h*.46],[m+1,h*.28]].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')+'Z';
 let v='';const n=Math.round(h/8);for(let i=0;i<n;i++){const y=h*.12+i*(h*.78/(n-1)),a=r()*6-3;v+=`<path d="M${8+r()*w*.16} ${y}C${w*.3} ${y+a} ${w*.6} ${y-a} ${w-8-r()*w*.2} ${y+a*.6}" stroke="#a8713a" stroke-width="${(.7+r()).toFixed(1)}" opacity="${(.3+r()*.35).toFixed(2)}" fill="none"/>`}
 v+=`<ellipse cx="${w*.88}" cy="${h*.72}" rx="8" ry="4" fill="none" stroke="#a8713a" stroke-width="1.400" opacity=".7"/><ellipse cx="${w*.88}" cy="${h*.72}" rx="3.500" ry="1.700" fill="#8a5a2e" opacity=".7"/>`;
 return `<path d="${B(0)}" transform="translate(0 7)" fill="#33200f" stroke="#33200f" stroke-width="4" stroke-linejoin="round"/><path d="${B(0)}" fill="#6d4526" stroke="#6d4526" stroke-width="4" stroke-linejoin="round"/><path d="${B(3)}" fill="#ddab6b" stroke="#ddab6b" stroke-width="2" stroke-linejoin="round"/><path d="M7 8L${w*.22} 5 ${w*.55} 7.500 ${w*.83} 4.500 ${w-8} 7.500" fill="none" stroke="#f6d49c" stroke-width="2" stroke-linecap="round"/>${v}`}
function papel(w,h){const r=rnd(31),p=[];const lado=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++){const k=i/n;p.push([x0+(x1-x0)*k+(r()-.5)*3,y0+(y1-y0)*k+(r()-.5)*3])}};lado(2,3,w-3,1,9);lado(w-2,3,w-1,h-3,4);lado(w-3,h-2,3,h-1,13);lado(1,h-3,2,4,4);
 const d='M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';
 return `<path d="${d}" transform="translate(2 6)" fill="#1d2a20" opacity=".34"/><path d="${d}" fill="#f0d9a8" stroke="#8d6233" stroke-width="2.200" stroke-linejoin="round"/><path d="M${w*.34} 2L${w*.31} ${h-2}M${w*.68} 2L${w*.7} ${h-2}" stroke="#c9a566" stroke-width="1.600" opacity=".6"/><path d="M${w*.34} 2L${w*.31} ${h-2}L${w*.7} ${h-2}L${w*.68} 2Z" fill="#fff3cf" opacity=".4"/><path d="M${w-22} ${h-2}L${w-2} ${h-20}L${w-19} ${h-17}Z" fill="#d3b173" stroke="#8d6233" stroke-width="1.600" stroke-linejoin="round"/>`}
function monta(){const m=MS[ms];av.className='av '+op;av.innerHTML='';
 const d=document.createElement('div');d.className='dentro '+ms+(m.pr&&!calmo?' bate':'');
 d.innerHTML=`<span class="sel">${op==='tabua'?I.placa[m.ic]:I.solto[m.ic]}</span><div>${m.b?`<b>${m.b}</b>`:''}<p>${m.p}</p>${m.pr?`<span class="pr">${I.moeda}+${m.pr}</span>`:''}</div>`;
 d.style.cssText='width:max-content;max-width:'+(op==='fala'?236:258)+'px;padding:'+({tabua:'13px 20px 13px 13px',papel:'19px 18px 12px 13px',fala:'10px 17px 11px 11px'})[op];
 av.append(d);W=d.offsetWidth;H=d.offsetHeight;
 if(op!=='fala')av.insertAdjacentHTML('afterbegin',`<svg class="fundo" width="${W}" height="${H}">${op==='tabua'?madeira(W,H):papel(W,H)}</svg>`)}
function mostra(){clearTimeout(some);document.querySelectorAll('.voa').forEach(e=>e.remove());toque=null;monta();const m=MS[ms];for(const c of['livre','espera'])for(const p of['#v','#h'])$(p+c).classList.toggle('fora',m.cena!==c);
 ALTO=op==='papel'?88:68;vivo=true;sai=0;Object.assign(S,{x:0,vx:0,y:calmo?ALTO:-150,vy:0,a:calmo?0:.16,va:0,f:calmo?0:-.3,vf:0,k:calmo?1:0,vk:0});av.style.visibility='visible';
 const id=++vez;if(m.pr&&!calmo)setTimeout(()=>moedas(id),1000);some=setTimeout(guarda,m.pr?5600:5000);pinta()}
function moedas(id){if(id!==vez||!vivo)return;const r=av.getBoundingClientRect(),t=tela.getBoundingClientRect(),x=(r.left+r.width/2-t.left)/E,y=(r.top+r.height/2-t.top)/E;
 for(let i=0;i<6;i++){const e=document.createElement('i');e.className='voa';e.innerHTML=I.moeda;tela.append(e);const mx=x+(i-2.5)*22,my=y+46;e.animate([{transform:`translate(${x-13}px,${y-13}px) scale(.4)`},{transform:`translate(${mx-13}px,${my}px) scale(1.1)`,offset:.38,easing:'ease-in'},{transform:'translate(290px,16px) scale(.9)'}],{duration:760,delay:i*70,fill:'both',easing:'ease-out'}).onfinish=()=>{e.remove();$('#pulso').animate([{opacity:.9,transform:'scale(.9)'},{opacity:0,transform:'scale(1.7)'}],320)}}}
function guarda(){if(!vivo||sai)return;clearTimeout(some);if(calmo){vivo=false;av.style.visibility='hidden';cordas.innerHTML='';return}sai=.0001;if(op==='fala')S.vk=2.4;else S.vy=230}
function corda(x0,y0,x1,y1){const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/7));let s=`<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#3f2611" stroke-width="7.500" stroke-linecap="round"/><path d="M${x0} ${y0}L${x1} ${y1}" stroke="#c99a58" stroke-width="5"/>`;for(let i=0;i<n;i++){const k=(i+.5)/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;s+=`<path d="M${x-2.4} ${y+2}L${x+2.4} ${y-2}" stroke="#7d5427" stroke-width="1.500"/>`}return s}
const gira=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function pinta(){if(op==='fala'){const[bx,by]=boca(),cx=Math.max(W/2+12,Math.min(381-W/2,bx+6))+S.x,cy=by-30-H/2+S.y0,k=Math.max(.01,S.k),w=W*k*(1+S.vk*.012),h=H*k*(1-S.vk*.012),l=cx-w/2,t=cy-h/2,r=Math.min(24,h/2),esq=cx-l,raiz=Math.max(l+r+13,Math.min(l+w-r-13,bx+(cx-bx)*.35)),abre=11*k;
  const d=`M${l+r} ${t}Q${cx} ${t-3*k} ${l+w-r} ${t}Q${l+w} ${t} ${l+w} ${t+r}L${l+w+1} ${t+h-r}Q${l+w} ${t+h} ${l+w-r} ${t+h}L${raiz+abre} ${t+h+1}Q${raiz+abre*.3} ${(t+h+by)/2+3} ${bx} ${by}Q${raiz-abre*.7} ${(t+h+by)/2} ${raiz-abre} ${t+h+1}L${l+r} ${t+h}Q${l} ${t+h} ${l} ${t+h-r}L${l-1} ${t+r}Q${l} ${t} ${l+r} ${t}Z`;
  cordas.innerHTML=`<path d="${d}" transform="translate(0 5)" fill="#1d2a20" opacity=".3"/><path d="${d}" fill="#fff6df" stroke="#4a2812" stroke-width="4" stroke-linejoin="round"/><path d="M${l+r} ${t+h-5}Q${cx} ${t+h-2} ${l+w-r} ${t+h-5}" stroke="#ecd3a0" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  av.style.transformOrigin='50% 50%';av.style.transform=`translate(${cx-W/2}px,${cy-H/2}px) scale(${k})`;av.style.opacity=Math.max(0,Math.min(1,k*2.4-1));return}
 av.style.opacity=1;const px=CX+S.x+Math.sin(S.a)*(S.y+60);
 if(op==='tabua'){const g=S.a*-.32,c=[px,S.y];av.style.transformOrigin='50% 0';av.style.transform=`translate(${px-W/2}px,${S.y}px) rotate(${g}rad)`;const e=W*.3,A=gira(-e,8,g),B=gira(e,8,g);
  const no=(x,y)=>`<circle cx="${x}" cy="${y}" r="6" fill="#3f2611"/><circle cx="${x}" cy="${y-1}" r="4.200" fill="#c99a58"/><path d="M${x-2.500} ${y}l5 -2.400" stroke="#7d5427" stroke-width="1.400"/>`;
  cordas.innerHTML=corda(CX-46,-14,c[0]+A[0],c[1]+A[1])+corda(CX+46,-14,c[0]+B[0],c[1]+B[1]);let n=$('#nos');if(!n){av.insertAdjacentHTML('beforeend','<svg id="nos" class="fundo" style="pointer-events:none"></svg>');n=$('#nos')}if(!n.innerHTML)n.innerHTML=no(W/2-e,9)+no(W/2+e,9);return}
 const g=S.f;av.style.transformOrigin='50% 9px';av.style.transform=`translate(${px-W/2}px,${S.y-9}px) rotate(${g}rad)`;
 const by=S.y-46,k=(by+14)/(S.y+14),bx=CX+(px-CX)*k,ga=Math.atan2(px-CX,S.y+14)*-57.3;
 cordas.innerHTML=`<path d="M${CX} -14L${bx} ${by-13}M${bx} ${by+14}L${px} ${S.y-19}" stroke="#fff" stroke-width="1.800" fill="none"/><g transform="translate(${bx} ${by}) rotate(${ga})"><path d="M0 -17V16" stroke="#4a2812" stroke-width="4" stroke-linecap="round"/><circle r="11.500" fill="#fff8ea" stroke="#4a2812" stroke-width="2.600"/><path d="M-11.500 0A11.500 11.500 0 0 1 11.500 0Z" fill="#e2432b" stroke="#4a2812" stroke-width="2.600" stroke-linejoin="round"/><path d="M-6 -4.500Q-4 -8 0 -8" stroke="#ff9c86" stroke-width="2.400" fill="none" stroke-linecap="round"/></g>`;
 let n=$('#nos');if(!n){av.insertAdjacentHTML('beforeend',`<svg id="nos" class="fundo" style="pointer-events:none"><g transform="translate(${W/2} 9)" fill="none" stroke-linecap="round"><ellipse cx="0" cy="1" rx="4" ry="2.600" fill="#5b3820"/><circle cy="-16" r="4" stroke="#33302e" stroke-width="5"/><path d="M0 -12V1" stroke="#33302e" stroke-width="5.500"/><circle cy="-16" r="4" stroke="#c4ccd0" stroke-width="2.400"/><path d="M0 -12V1" stroke="#c4ccd0" stroke-width="2.800"/></g></svg>`)}}
S.y0=0;let vy0=0,ant=0;
function passo(d){const p=toque;
 if(op==='fala'){const alvo=sai?0:1;S.vk+=((alvo-S.k)*(sai?260:210)-S.vk*(sai?16:13))*d;S.k+=S.vk*d;if(p){S.x+=(p.dx*.6-S.x)*.4;S.y0+=(Math.min(16,p.dy*.6)-S.y0)*.4;S.vx=vy0=0}else{S.vx+=(-S.x*230-S.vx*9)*d;S.x+=S.vx*d;vy0+=(-S.y0*230-vy0*9)*d;S.y0+=vy0*d}if(sai&&(sai+=d)>.12&&S.k<.04)fim();return}
 if(p){S.a+=(Math.max(-.7,Math.min(.7,p.dx/(ALTO+60)))-S.a)*.45;const y=ALTO+(p.dy>0?p.dy*.35:p.dy);S.y+=(y-S.y)*.45;S.vy=0;S.va=0}
 else{if(sai){sai+=d;S.vy-=2600*d}else S.vy+=((ALTO-S.y)*120-S.vy*11)*d;S.y+=S.vy*d;S.va+=(-S.a*(op==='papel'?26:34)-S.va*(op==='papel'?1.5:2.300))*d;S.a+=S.va*d}
 S.vf+=((-S.a*1.1-S.f)*95-S.vf*4.200)*d;S.f+=S.vf*d;if(sai&&S.y<-H-40)fim()}
function fim(){vivo=false;av.style.visibility='hidden';cordas.innerHTML=''}
function quadro(t){const d=Math.min(.034,(t-ant)/1000||0);ant=t;if(vivo&&!calmo){passo(d/2);if(vivo)passo(d/2);if(vivo)pinta()}requestAnimationFrame(quadro)}
av.onpointerdown=e=>{if(!vivo||sai)return;av.setPointerCapture(e.pointerId);toque={x:e.clientX,y:e.clientY,dx:0,dy:0};clearTimeout(some)};
av.onpointermove=e=>{if(!toque)return;const n=(e.clientX-toque.x)/E;toque.dx=n;toque.dy=(e.clientY-toque.y)/E};
av.onpointerup=av.onpointercancel=()=>{if(!toque)return;const p=toque;toque=null;if(Math.hypot(p.dx,p.dy)<7||p.dy<-34)guarda();else some=setTimeout(guarda,3500)};
const bot=(o,k,n,f)=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=f;$(o).append(b)},marca=()=>{for(const b of $('#op').children)b.setAttribute('aria-pressed',b.dataset.k===op);for(const b of $('#ms').children)b.setAttribute('aria-pressed',b.dataset.k===ms)};
OP.forEach(([k,n])=>bot('#op',k,n,()=>{op=k;marca();mostra()}));Object.entries(MS).forEach(([k,m])=>bot('#ms',k,m.n,()=>{ms=k;marca();mostra()}));
function mede(){const h=innerHeight-$('#barra').offsetHeight,w=innerWidth;E=w>600?h/852:w/393;caixa.style.width=393*E+'px';tela.style.transform=`scale(${E})`}
addEventListener('resize',mede);mede();marca();document.fonts.ready.then(()=>{mede();mostra();requestAnimationFrame(quadro)});for(const v of document.querySelectorAll('video'))v.play?.().catch(()=>{});
window.__av={S,vai:(o,m)=>{op=o;ms=m;marca();mostra()},anda:n=>{for(let i=0;i<n;i++)if(vivo)passo(1/120);if(vivo)pinta()},pega:(dx,dy)=>{toque={dx,dy,x:0,y:0}}};
}</script></body></html>'''
B='/home/claude/rev/web/node_modules/@fontsource/baloo-2/files/baloo-2-latin-600-normal.woff2'
html=html.replace('@LIL@',b('lilita.woff2')).replace('@BAL@',b(B)).replace('@ICO@',I)
open('index.html','w').write(html)
