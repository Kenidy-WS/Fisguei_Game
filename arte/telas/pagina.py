import base64,re
f=lambda n:base64.b64encode(open(f'/home/claude/rev/web/node_modules/@fontsource/{n}','rb').read()).decode()
logo=open('site/logo.svg').read()
def tabua(w,h,seed,face='#ddab6b',lado='#6d4526',fundo='#33200f'):
    import random;r=random.Random(seed)
    def borda(m=0):
        p=[(m+4,m+7),(w*.22,m+3),(w*.55,m+6),(w*.83,m+2.5),(w-m-5,m+6),(w-m-1,h*.34),(w-m-6,h*.52),(w-m-2,h*.75),(w-m-7,h-m-6),(w*.7,h-m-3),(w*.38,h-m-6),(m+8,h-m-3),(m+2,h*.68),(m+7,h*.46),(m+1,h*.28)]
        return 'M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in p)+'Z'
    v=''
    for i in range(9):
        y=h*(.14+.09*i);a=r.uniform(-3,3);x0=r.uniform(8,w*.2);x1=w-r.uniform(8,w*.22)
        v+=f'<path d="M{x0:.0f} {y:.1f}C{w*.3:.0f} {y+a:.1f} {w*.6:.0f} {y-a:.1f} {x1:.0f} {y+a*.6:.1f}" stroke="#a8713a" stroke-width="{r.uniform(.8,1.8):.1f}" opacity="{r.uniform(.35,.75):.2f}" fill="none"/>'
    v+=f'<ellipse cx="{w*.86:.0f}" cy="{h*.33:.0f}" rx="9" ry="4.500" fill="none" stroke="#a8713a" stroke-width="1.600" opacity=".8"/><ellipse cx="{w*.86:.0f}" cy="{h*.33:.0f}" rx="4" ry="2" fill="#8a5a2e" opacity=".8"/>'
    pregos=''.join(f'<circle cx="{x}" cy="{y}" r="3.600" fill="#3b2a20"/><circle cx="{x-1}" cy="{y-1.2}" r="1.200" fill="#c9b7a4"/>' for x,y in[(17,18),(17,h-19),(w-18,18),(w-18,h-19)])
    return f'<g transform="translate(0 8)"><path d="{borda()}" fill="{fundo}" stroke="{fundo}" stroke-width="5" stroke-linejoin="round"/></g><path d="{borda()}" fill="{lado}" stroke="{lado}" stroke-width="5" stroke-linejoin="round"/><path d="{borda(3.5)}" fill="{face}" stroke="{face}" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.500L{w*.22:.0f} 6 {w*.55:.0f} 9 {w*.83:.0f} 5.500 {w-9} 9" fill="none" stroke="#f6d49c" stroke-width="2.200" stroke-linecap="round" opacity=".9"/>{v}{pregos}'
anzol='<g transform="translate(38 21) scale(.66)" color="#4b2a15"><path d="M39.500 14V42C39.500 64 6.500 64 6.500 42V33C6.500 27 8 22 11.500 16 14.500 21 15.600 25 15.800 29.500L24.500 40 15 37.200V42C15 53 32.500 53 32.500 42V14z" fill="currentColor"/><circle cx="36" cy="8.500" r="4.800" fill="none" stroke="currentColor" stroke-width="4.400"/><path d="M41 7C50 1 60 6 58.500 16c-1.500 8-10 10-9 19 .8 7 8 8 7 18" fill="none" stroke="currentColor" stroke-width="3.800" stroke-linecap="round"/></g>'
nome='<text x="172" y="57" text-anchor="middle" font-family="Lilita" font-size="45" letter-spacing=".5" fill="#f6d49c" opacity=".8" transform="translate(0 2)">Pescar</text><text x="172" y="57" text-anchor="middle" font-family="Lilita" font-size="45" letter-spacing=".5" fill="#4b2a15">Pescar</text>'
def corda(x,y):return f'<g transform="translate({x} {y})">'+''.join(f'<path d="M-15 {i*6}q15 6 30 0" stroke="#6b4a26" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-15 {i*6-.6}q15 6 30 0" stroke="#e3c894" stroke-width="4.600" fill="none" stroke-linecap="round"/>' for i in range(3))+'</g>'
placa=f'<svg viewBox="-6 -4 312 104" aria-hidden="true">{tabua(300,82,4)}{anzol}{nome}</svg>'
poste=lambda x:f'<g transform="translate({x} 0)"><path d="M-14 -20H14V190H-14z" fill="#4a2812"/><path d="M-14 -20H-5V190H-14z" fill="#6a3c1d"/><path d="M8 -20H14V190H8z" fill="#33190a"/><ellipse cx="0" cy="-20" rx="16.500" ry="6" fill="#cbb9a2"/><path d="M-16.500 -20v7a16.500 6 0 0 0 33 0v-7a16.500 6 0 0 1-33 0z" fill="#a8947c"/></g>'
marco=f'<svg viewBox="-6 -34 312 190" aria-hidden="true">{poste(58)}{poste(242)}<g>{tabua(300,82,9)}{anzol}{nome}</g>{corda(58,-1)}{corda(242,-1)}</svg>'
som='<svg viewBox="0 0 100 104" aria-hidden="true"><path d="M47 3c18-2 35 5 43 20 9 14 9 33 2 48-8 16-24 26-42 26-17 0-34-7-42-22C0 60 2 41 9 27 17 13 31 5 47 3z" transform="translate(0 6)" fill="#3d2413"/><path d="M47 3c18-2 35 5 43 20 9 14 9 33 2 48-8 16-24 26-42 26-17 0-34-7-42-22C0 60 2 41 9 27 17 13 31 5 47 3z" fill="#6d4526"/><path d="M47 3c18-2 35 5 43 20 9 14 9 33 2 48-8 16-24 26-42 26-17 0-34-7-42-22C0 60 2 41 9 27 17 13 31 5 47 3z" transform="translate(6.500 6.500) scale(.87)" fill="#ddab6b"/><g transform="translate(22 21) scale(.875)" color="#4b2a15"><path d="M6 24h11l15-13v42L17 40H6z" fill="currentColor"/><path d="M41 23c5 5 5 13 0 18M49 15c10 10 10 24 0 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></g></svg>'
barra='<div class="carga"><b class="frase" aria-live="polite"></b><div class="corda" role="progressbar" aria-label="Carregando"><i></i><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2v12" stroke="#ffc93d" stroke-width="5" stroke-linecap="round"/><path d="M5 27a15 15 0 0 1 30 0z" fill="#e8473f"/><path d="M5 27a15 15 0 0 0 30 0z" fill="#fdf3dc"/><circle cx="20" cy="27" r="15" fill="none" stroke="#4a2812" stroke-width="2.600"/><path d="M10 22a11 11 0 0 1 6-6" stroke="#fff" stroke-width="2.600" stroke-linecap="round" fill="none" opacity=".85"/></svg></div></div>'
vid=lambda n:f'<video class="{n}" src="{n}.mp4" poster="{n}.jpg" muted loop playsinline autoplay preload="auto"></video>'
onda='<div class="onda"><svg viewBox="0 0 800 150" preserveAspectRatio="none"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset=".36" stop-color="#4fb7ae" stop-opacity=".55"/><stop offset="1" stop-color="#4fb7ae" stop-opacity="0"/></linearGradient><linearGradient id="gB" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="150"><stop offset=".42" stop-color="#a5efdd"/><stop offset="1" stop-color="#a5efdd" stop-opacity="0"/></linearGradient></defs><path d="M0 150V22q50-22 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v128z" fill="url(#gA)"/></svg><svg viewBox="0 0 800 150" preserveAspectRatio="none"><path d="M0 150V34q50-20 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v116z" fill="url(#gB)"/><path d="M0 34q50-20 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0" fill="none" stroke="#fbfff5" stroke-width="5"/></svg></div>'
html=f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Fisguei: telas de início</title>
<meta name="claude:search" content="Protótipo em movimento das telas de carregamento e de início do jogo de pesca Fisguei. O carregamento é um pôr do sol no rio com um peixe saltando; depois aparece o pescador no mapa e na hora escolhidos, e a placa de madeira Pescar leva a câmera até o jogo.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{{font-family:Lilita;src:url(data:font/woff2;base64,{f("lilita-one/files/lilita-one-latin-400-normal.woff2")})}}
@font-face{{font-family:Baloo;font-weight:600;src:url(data:font/woff2;base64,{f("baloo-2/files/baloo-2-latin-600-normal.woff2")})}}
:root{{color-scheme:dark;--bg:#2a170b;--ink:#fbe9c6}}
*{{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}}
body{{margin:0;background:var(--bg);color:var(--ink);font:600 16px/1.4 Baloo,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px 12px 18px;min-height:100dvh;justify-content:center;overflow-x:clip}}
button{{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}}button:focus-visible{{outline:3px solid #ffc93d;outline-offset:3px;border-radius:12px}}
.tela{{position:relative;width:max(min(100%,calc((100dvh - 96px)*.4613)),min(100%,270px));aspect-ratio:393/852;container-type:size;overflow:hidden;border-radius:min(34px,8vw);background:#123f47;box-shadow:0 0 0 5px #150a04,0 18px 50px rgba(0,0,0,.5);isolation:isolate}}
.tela video{{position:absolute;left:0;top:0;width:100%;height:100cqh;object-fit:cover;pointer-events:none}}
.logo{{position:absolute;z-index:5;left:50%;top:9.800cqh;width:82cqw;margin-left:-41cqw;transition:transform 1.3s cubic-bezier(.4,.05,.2,1),opacity .4s;pointer-events:none}}.logo svg{{display:block;width:100%;overflow:visible;filter:drop-shadow(0 1cqw 1.600cqw rgba(30,12,4,.35))}}
.carga{{pointer-events:none;position:absolute;z-index:5;left:11cqw;right:11cqw;bottom:6.500cqh;text-align:center;transition:opacity .35s}}
.carga b{{display:flex;align-items:flex-end;justify-content:center;min-height:12cqw;text-wrap:balance;font:400 5.500cqw/1.12 Lilita;color:#fff8e8;-webkit-text-stroke:1.500cqw #4a2510;paint-order:stroke fill;margin-bottom:6.200cqw}}
.corda{{position:relative;height:5cqw;border-radius:9cqw;background:#2a1508;box-shadow:inset 0 1cqw 0 #170a03,0 0 0 1.100cqw #8a5a2e,0 0 0 1.900cqw #3d2110,0 2.600cqw 0 .6cqw rgba(30,14,5,.55);--p:0}}
.corda i{{position:absolute;left:0;top:.7cqw;bottom:.7cqw;width:max(5cqw,calc(var(--p)*1%));border-radius:9cqw;background:repeating-linear-gradient(115deg,#f0d8a4 0 1.900cqw,#b98a4c 1.900cqw 2.500cqw);box-shadow:inset 0 -.8cqw 0 rgba(90,50,15,.35)}}
.corda svg{{position:absolute;width:11cqw;left:calc(2.500cqw + (100% - 5cqw)*var(--p)/100);top:50%;margin:-7.400cqw 0 0 -5.500cqw;animation:bo 1.5s ease-in-out infinite}}@keyframes bo{{0%,100%{{transform:rotate(-9deg)}}50%{{transform:translateY(-.8cqw) rotate(9deg)}}}}
/* a arte do pôr do sol se dissolve na cena ao vivo; a placa leva a câmera até o mapa */
.jogo{{position:absolute;inset:0;transform:scale(1);transition:transform 1.800s cubic-bezier(.2,.6,.2,1)}}.carregando .jogo{{transform:scale(1.070)}}
.arte{{opacity:0;transform:scale(1.060);transition:opacity 1.100s ease-in-out,transform 1.400s ease-in}}.carregando .arte{{opacity:1;transform:none}}.tela:not(.carregando) .arte{{pointer-events:none}}
.entrada,.mapa{{opacity:0;transition:opacity .18s}}.entrando .entrada{{opacity:1}}.mapa{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .45s}}.jogando .mapa{{opacity:1}}
.pescar{{position:absolute;left:10.180cqw;top:81.920cqh;width:79.390cqw;height:11.030cqh}}.pescar img{{display:block;width:100%;height:100%;transition:transform .12s,filter .12s}}.pescar:active img{{transform:translateY(.7cqw) scale(.988);filter:brightness(.82)}}.carregando .pescar{{visibility:hidden;transform:scale(1.070)}}.pescar{{transition:transform 1.800s cubic-bezier(.2,.6,.2,1)}}.entrando .pescar{{visibility:hidden}}
.zera,.zera *{{transition:none!important}}.tela:not(.carregando) .carga{{opacity:0}}
.entrando .logo{{transform:translateY(-38cqh);transition:transform .7s cubic-bezier(.6,0,.9,.4)}}
nav{{display:flex;gap:7px;width:min(100%,430px)}}nav button{{flex:1;min-height:48px;border-radius:13px;background:#4a2a14;color:#f1d9ae;font:400 15px/1.1 Lilita;padding:5px 6px}}nav button[aria-pressed=true]{{background:#ddab6b;color:#3b200e}}
[hidden]{{display:none!important}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style></head><body>
<main class="tela carregando" id="um"><div class="jogo"><video class="inicio" muted loop playsinline preload="auto"></video><video class="entrada" muted playsinline preload="auto"></video><img class="mapa" alt="Jogo aberto no mapa"></div><button class="pescar" aria-label="Pescar"><img alt=""></button><video class="arte" src="arte.mp4" poster="arte.jpg" muted loop playsinline autoplay preload="auto"></video><div class="logo">{logo}</div>{barra}</main>
<nav aria-label="Onde e quando você parou"><button data-r="lago" aria-pressed="false">Lago, de dia</button><button data-r="jauru" aria-pressed="true">Jauru, à tarde</button><button data-r="pantanal" aria-pressed="false">Pantanal, à noite</button></nav>
<script>{{
const $=(q)=>document.querySelector(q),t=$('#um'),c=$('.corda'),fr=$('.frase'),espera=(ms)=>new Promise(r=>setTimeout(r,ms));let vez=0,n=Math.random()*9|0;
const FRASES=['O pintado sai para caçar à noite','Lambari nada em cardume, perto da margem','O dourado gosta de água corrente','Sombra na água: tem peixe por perto','Na piracema, o peixe sobe o rio para desovar','O pirarucu sobe à tona para respirar','O tucunaré caça durante o dia','Pise leve: o peixe sente a vibração na margem','Galhada na água é abrigo de peixe'];
let onde='jauru';const ini_=$('.inicio'),ent=$('.entrada');
async function tocar(){{
  const m=++vez;fr.textContent=FRASES[n++%FRASES.length];
  t.classList.add('zera','carregando');t.classList.remove('entrando','jogando');c.style.setProperty('--p',0);
  if(ini_.dataset.r!==onde){{ini_.dataset.r=onde;ini_.poster=onde+'.jpg';ini_.src=onde+'.mp4';ent.src=onde+'-entrada.mp4';$('.pescar img').src='tabua-'+onde+'.webp';$('.mapa').src=onde+'-mapa.jpg';}}
  ent.pause();ent.currentTime=0;void t.offsetWidth;t.classList.remove('zera');[ini_,$('.arte')].forEach(v=>v.play().catch(()=>{{}}));
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===onde));
  const ini=performance.now(),dura=4600,anda=(p)=>p<.35?p*1.25:p<.6?.4375+(p-.35)*.45:.55+(p-.6)*1.125; // andar desigual, como um carregamento de verdade
  await new Promise(r=>{{const f=(a)=>{{if(m!==vez)return;const p=Math.min(1,Math.max(0,(a-ini)/dura));c.style.setProperty('--p',anda(p)*100);c.setAttribute('aria-valuenow',Math.round(anda(p)*100));p<1?requestAnimationFrame(f):r();}};requestAnimationFrame(f);}});
  await espera(250);if(m===vez)t.classList.remove('carregando');
}}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{{onde=b.dataset.r;tocar();}});
$('.pescar').onclick=async()=>{{if(t.classList.contains('entrando'))return;const m=vez;await espera(130);if(m!==vez)return;t.classList.add('entrando');ent.play().catch(()=>{{}});await espera(1950);if(m===vez)t.classList.add('jogando');}};
tocar();
}}</script></body></html>'''
open('site/index.html','w').write(html);print(len(html))
