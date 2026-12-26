window.robo=(()=>{const b=document.querySelector('#btAcao');let on=false,n=0,t0=0;const ev=(t,x=200)=>b.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:x,bubbles:true}));
const seg=v=>{if(v!==on){on=v;ev(v?'pointerdown':'pointerup')}};
const o={ligado:true,burro:false,passo(){if(!o.ligado)return;n++;const F=__fisguei.fase,c=b.classList;
 if(F==='fisgada'){on=false;ev('pointerup');ev('pointerdown');on=true;return}
 if(F==='espera'){const v=__fisguei.vez;if(!v)return;if(v.artificial){const q=v.tecnica,k=performance.now()/1000;seg(q==='continuo'?true:q==='pausado'?k%2.2<1.1:k%.5<.2)}else if(o.mexe&&v.belisca<=0&&performance.now()-t0>1900){t0=performance.now();ev('pointerdown');ev('pointerup')}return}
 if(F==='briga'){if(o.burro)return seg(true);if(c.contains('praEsquerda')||c.contains('praDireita')){seg(true);ev('pointermove',c.contains('praDireita')?260:140);return}if(c.contains('toques')){seg(n%4<2);return}const s=!(c.contains('solte')||c.contains('correndo'));if(s&&!on)ev('pointermove',200);seg(s);return}
 seg(false);}};setInterval(()=>o.passo(),50);return o})();
