// Cor e estampa das roupas do pescador novo. A textura traz só sombra, dobra e costura; a máscara diz o que é camisa, colete e calça.
import * as THREE from 'three';
const TIPO={listra:1,xadrez:2,flor:3};
/** Lenço de cada roupa: cor do pano (a estampa clara sai sozinha). Chave: a cor da camisa. */
const LENCO={'#2f7d8c':'#b3261f','#f3efe4':'#c4722a','#f2b441':'#2c6fa3','#f3efe4|listra|#24506b':'#c23b3b','#c23b3b|xadrez|#3a1f1a':'#e0b04a','#e9b949|xadrez|#7a4a1f':'#8a3b24','#1f8fa0|flor|#ffe08a':'#f08a3c','#3a7a4a|flor|#f7b8cf':'#c4527e','#6b4f9e':'#8fae3c','#2d3440|listra|#e9a52b':'#b3261f','#ff7f6a|flor|#fff1df':'#1f6f80','#dfe6f2|listra|#6d7fb0':'#5a6fb0','#d8322c|xadrez|#f6c52e':'#2f9a4a','#1f1d1c|flor|#e8b23a':'#1f1d1c','#7a1530|xadrez|#e8b23a':'#7a1530'};
/** Cabelo claro já reflete muito: sem isto o grisalho vira branco. */
export const corPelo=(alvo,cor)=>{alvo.set(cor);const l=alvo.r*.3+alvo.g*.59+alvo.b*.11;return alvo.multiplyScalar(1-.52*THREE.MathUtils.smoothstep(l,.03,.45))};
export function tecido(mat,mascara,mascara2,outro){
  const c=()=>({value:new THREE.Color()}),U={pecas:{value:mascara},pecas2:{value:mascara2},cPele:c(),cPelo:c(),cLenco:c(),lLenco:c(),cCamisa:c(),cCamisa2:c(),cColete:c(),cCalca:c(),lCamisa:c(),lColete:c(),lCalca:c(),estampa:{value:0}};
  mat.onBeforeCompile=(sh)=>{outro?.(sh);Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest; attribute vec3 repouso;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest = repouso;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRest; uniform sampler2D pecas,pecas2; uniform vec3 cPele,cPelo,cLenco,lLenco,cCamisa,cCamisa2,cColete,cCalca,lCamisa,lColete,lCalca; uniform float estampa;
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
 vec3 c=linha_(estampar_(cCamisa,cCamisa2,vRest),lCamisa,v)*m.r+linha_(cColete,lColete,v)*m.g+linha_(cCalca,lCalca,v)*m.b;diffuseColor.rgb=x*(1.-min(s,1.))+c*diffuse;}
 vec3 n=texture2D(pecas2,vMapUv).rgb;float z=n.r+n.g+n.b;if(z>.03){vec3 x=diffuseColor.rgb;float v=dot(x,vec3(.3333))/max(max(diffuse.r,diffuse.g),.001);n/=max(z,1.);diffuseColor.rgb=x*(1.-min(z,1.))+x*2.*cPele*n.r+x*4.*cPelo*n.g+linha_(cLenco,lLenco,v)*n.b*diffuse;}}`)
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= diffuseColor.rgb;');};
  mat.customProgramCacheKey=()=>'pescador-novo';
  /** Linha que aparece no pano: clara no escuro, escura no claro. */
  const fio=(k)=>{const l=k.r*.3+k.g*.59+k.b*.11;return l>.52?k.clone().multiplyScalar(.62):k.clone().lerp(new THREE.Color('#fbe3b4'),.62)};
  /** Pano escuro ainda reflete um pouco: sem isso as dobras somem. */
  const vive=(c)=>{const l=c.r*.3+c.g*.59+c.b*.11,f=Math.max(0,.055-l)*.75;c.r+=f;c.g+=f;c.b+=f*1.12;return c};
  return(camisa,colete,calca,pele='#d99a6c',cabelo='#3d2417')=>{U.cPele.value.set(pele);corPelo(U.cPelo.value,cabelo);U.cLenco.value.set(LENCO[camisa]||'#b3261f');vive(U.cLenco.value);U.lLenco.value.copy(U.cLenco.value.clone().lerp(new THREE.Color('#fff1d6'),.82));const[a,t,b]=camisa.split('|');U.cCamisa.value.set(a);U.cCamisa2.value.set(b||a);U.estampa.value=TIPO[t]||0;U.cColete.value.set(colete);U.cCalca.value.set(calca);for(const k of ['cCamisa','cCamisa2','cColete','cCalca'])vive(U[k].value);U.lCamisa.value.copy(t?fio(U.cCamisa.value):U.cCamisa.value.clone().lerp(new THREE.Color('#ffffff'),.35));U.lColete.value.copy(fio(U.cColete.value));U.lCalca.value.copy(fio(U.cCalca.value))};
}

/** Cabelo e barba: textura em cinza, cor na hora. teto: com chapéu, o que passaria por cima da linha dele some. */
export function pelos(mat,outro){const U={teto:{value:9},cPelo:{value:new THREE.Color()},cFita:{value:new THREE.Color('#b3261f')}};
  mat.onBeforeCompile=(sh)=>{outro?.(sh);Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest = position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest; uniform float teto; uniform vec3 cPelo,cFita;').replace('#include <map_fragment>',`if(vRest.y>teto+.10*vRest.z)discard;
#include <map_fragment>
{float v=diffuseColor.r/max(diffuse.r,.001);diffuseColor.rgb=diffuse*mix(min(v,.9)*4.*cPelo,cFita*v,smoothstep(.93,.97,v));}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= diffuseColor.rgb;')};
  mat.customProgramCacheKey=()=>'pelos-novo';return U}
/** Peças soltas da cabeça, já no lugar em relação ao osso. */
export function lerPecas(bytes){const b=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const L=(T,k)=>{const a=new T(b,o,k);o+=(k*T.BYTES_PER_ELEMENT+3)&~3;return a};
  return Object.fromEntries(H.pecas.map(({nome,nv,nt,osso})=>{const g=new THREE.BufferGeometry(),at=(k,a,i,m)=>g.setAttribute(k,new THREE.BufferAttribute(a,i,m));at('position',Float32Array.from(L(Int16Array,nv*3),(v)=>v/10000),3);g.setIndex(new THREE.BufferAttribute(L(Uint16Array,nt*3),1));at('uv',L(Uint16Array,nv*2),2,true);at('normal',L(Int8Array,nv*3),3,true);g.userData.osso=osso;return[nome,g]}))}

/** Chapéus: a parte neutra recebe a cor escolhida; o resto já vem pintado. */
export function chapeus(mat,mascara,outro){const U={pecas:{value:mascara},cor:{value:new THREE.Color()},fio:{value:new THREE.Color()}};
  mat.onBeforeCompile=(sh)=>{outro?.(sh);Object.assign(sh.uniforms,U);sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D pecas; uniform vec3 cor,fio;').replace('#include <map_fragment>',`#include <map_fragment>
{float m=texture2D(pecas,vMapUv).r;if(m>.03){vec3 x=diffuseColor.rgb;float v=dot(x,vec3(.3333))/max(max(diffuse.r,diffuse.g),.001);diffuseColor.rgb=mix(x,mix(cor*min(v,.60)*2.,fio*min(1.,v*1.12),smoothstep(.62,.78,v))*diffuse,m);}}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= diffuseColor.rgb;')};
  mat.customProgramCacheKey=()=>'chapeu-novo';return(c)=>{U.cor.value.set(c);const k=U.cor.value,l=k.r*.3+k.g*.59+k.b*.11,f=Math.max(0,.055-l)*.75;k.r+=f;k.g+=f;k.b+=f;U.fio.value.copy(l>.52?k.clone().multiplyScalar(.6):k.clone().lerp(new THREE.Color('#fff0cf'),.72))}}
/** Chapéus que deixam o topo do cabelo à vista. */
export const ABERTOS=['viseira','flores','ipe','coelho','festa'];
