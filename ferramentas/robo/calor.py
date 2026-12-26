"""Quanto a placa de vídeo trabalha em cada situação: desenhos por segundo e animações de tela ligadas. Sem desenhar de verdade."""
from jogo import *
j=Jogo(estado(regiao='lago',nivel=16,luz='dia'))
j.e("(()=>{const P=WebGL2RenderingContext.prototype;window.d=0;let t=0;const c=P.clear;P.clear=function(...a){const n=performance.now();if(n-t>9){d++;t=n}return c.apply(this,a)};for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[k]=()=>{}})()")
j.e("window.__semDesenho=false")
def mede(nome,s=3): j.e("window.d=0"); j.g.wait_for_timeout(s*1000); print(nome.ljust(26),round(j.e("d")/s),'por segundo | animações:',j.e("document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.target?.offsetParent!==null).map(a=>a.animationName+'@'+(a.effect.target.id||a.effect.target.className?.baseVal||a.effect.target.className||a.effect.target.tagName))"))
mede('pescando ou andando'); j.e("[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^Álbum/.test(b.textContent)).click()"); j.g.wait_for_timeout(3000); mede('álbum aberto'); j.e("document.querySelector('.fechar').click()"); j.g.wait_for_timeout(1200); mede('fechou o álbum')
j.e("__fisguei.lancar(5,-2)"); j.g.wait_for_timeout(2500); print(j.e("__fisguei.fase")); j.e("document.querySelector('#nivelAnel').click()"); j.g.wait_for_timeout(1500); mede('pescaria em pausa'); j.e("document.querySelector('.fechar')?.click()"); j.g.wait_for_timeout(26000); mede('largado há 25 s'); print(j.er); j.fim()
