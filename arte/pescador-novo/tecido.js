// Cor e estampa das roupas do pescador novo. A textura traz só sombra, dobra e costura; a máscara diz o que é camisa, colete e calça.
import * as THREE from 'three';
const TIPO={listra:1,xadrez:2,flor:3};
export function tecido(mat,mascara,outro){
  const c=()=>({value:new THREE.Color()}),U={pecas:{value:mascara},cCamisa:c(),cCamisa2:c(),cColete:c(),cCalca:c(),lCamisa:c(),lColete:c(),lCalca:c(),estampa:{value:0}};
  mat.onBeforeCompile=(sh)=>{outro?.(sh);Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest = position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRest; uniform sampler2D pecas; uniform vec3 cCamisa,cCamisa2,cColete,cCalca,lCamisa,lColete,lCalca; uniform float estampa;
float faixa_(float x,float l){float w=fwidth(x)+1e-4;x=abs(fract(x)-.5);return 1.-smoothstep(l-w,l+w,x);}
float acaso_(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
// x em volta, y ao longo: no tronco pela altura, na manga pelo braço
vec2 pano_(vec3 p){float s=sign(p.x);vec3 q=vec3(abs(p.x),p.yz);if(q.x<.27)return vec2(atan(p.x,p.z)*.30,p.y);
  vec3 o=vec3(.338,1.85,-.01),d=normalize(vec3(.15,-.375,-.02));q-=o;float t=dot(q,d);vec3 r=q-d*t;return vec2(atan(r.z,dot(r,normalize(vec3(-.375,-.15,0.))))*.115*s,-t);}
vec3 estampar_(vec3 a,vec3 b,vec3 p){vec2 u=pano_(p);
  if(estampa<.5){float k=max(faixa_(u.x*18.,.10),faixa_(u.y*18.,.10));return a*(1.-.16*k);}
  if(estampa<1.5){float k=faixa_(u.y*11.,.235),f=faixa_(u.y*11.+.5,.035);return mix(mix(a,b,k),b,f*.55);}
  if(estampa<2.5){float h=faixa_(u.y*9.,.25),v=faixa_(u.x*9.,.25),f=max(faixa_(u.x*9.+.5,.03),faixa_(u.y*9.+.5,.03));vec3 c=mix(a,b,(h+v)*.46);c=mix(c,mix(a,vec3(1.,.95,.84),.75),f*.55*(1.-h*v));float t=step(.5,fract((u.x+u.y)*260.));return c*(.96+.07*t);}
  vec3 c=a;for(int i=0;i<2;i++){vec2 g=u*vec2(7.6,7.6)+float(i)*vec2(.5,.5),n=floor(g);float r1=acaso_(n+float(i)*17.),r2=acaso_(n.yx+3.+float(i)*9.);vec2 q=fract(g)-.5-(vec2(r1,r2)-.5)*.22;float an=atan(q.y,q.x)+r1*6.283,d=length(q),w=fwidth(d)+.012;
    if(i==1){float fo=1.-smoothstep(.20-w,.20+w,d/(.45+.55*pow(abs(cos(an)),1.5)));c=mix(c,min(a*1.75+vec3(.022,.030,.018),vec3(1.)),fo*.85);continue;}
    float raio=.36*(.62+.38*pow(abs(cos(an*2.5)),.65))*(.86+.26*r2),k=1.-smoothstep(raio-w,raio+w,d);vec3 pe=mix(b,b*b*.8+a*.12,smoothstep(.30,.04,d)*.75);pe=mix(pe,b*.72+.02,.35*smoothstep(.12,.0,abs(fract(an*.7958)-.5))*step(.08,d));c=mix(c,pe,k);c=mix(c,vec3(.98,.80,.30),1.-smoothstep(.052-w,.052+w,d));}
  return c;}
vec3 linha_(vec3 fundo,vec3 fio,float v){return mix(fundo*min(v,.55)*2.,fio*min(1.,v*1.12),smoothstep(.62,.78,v));}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
{vec3 m=texture2D(pecas,vMapUv).rgb;float s=m.r+m.g+m.b;if(s>.03){vec3 x=diffuseColor.rgb;float v=dot(x,vec3(.3333))/max(max(diffuse.r,diffuse.g),.001);m/=max(s,1.);
 vec3 c=linha_(estampar_(cCamisa,cCamisa2,vRest),lCamisa,v)*m.r+linha_(cColete,lColete,v)*m.g+linha_(cCalca,lCalca,v)*m.b;diffuseColor.rgb=x*(1.-min(s,1.))+c*diffuse;}}`)
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= diffuseColor.rgb;');};
  mat.customProgramCacheKey=()=>'pescador-novo';
  /** Linha que aparece no pano: clara no escuro, escura no claro. */
  const fio=(k)=>{const l=k.r*.3+k.g*.59+k.b*.11;return l>.52?k.clone().multiplyScalar(.62):k.clone().lerp(new THREE.Color('#fbe3b4'),.62)};
  /** Pano escuro ainda reflete um pouco: sem isso as dobras somem. */
  const vive=(c)=>{const l=c.r*.3+c.g*.59+c.b*.11,f=Math.max(0,.055-l)*.75;c.r+=f;c.g+=f;c.b+=f*1.12;return c};
  return(camisa,colete,calca)=>{const[a,t,b]=camisa.split('|');U.cCamisa.value.set(a);U.cCamisa2.value.set(b||a);U.estampa.value=TIPO[t]||0;U.cColete.value.set(colete);U.cCalca.value.set(calca);for(const k of ['cCamisa','cCamisa2','cColete','cCalca'])vive(U[k].value);U.lCamisa.value.copy(t?fio(U.cCamisa.value):U.cCamisa.value.clone().lerp(new THREE.Color('#ffffff'),.35));U.lColete.value.copy(fio(U.cColete.value));U.lCalca.value.copy(fio(U.cCalca.value))};
}
