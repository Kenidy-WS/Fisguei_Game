# mesma cena do jogo, com acabamento rico só para imagem parada: veios na madeira, folha salpicada, trama no tecido,
# areia granulada, sombra nítida, sombra de contato (a partir da profundidade) e superamostragem
from cam import *
import io, numpy as np, cv2, sys
TEXTURA=r'''(()=>{const F=window.__fisguei,{cena,renderer:R,THREE}=F; const feitos=new Set();
 const RUIDO=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float rn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 varying vec3 vDet;`;
 const COR=`{vec3 c=diffuseColor.rgb; vec3 p=vDet; float k=1.;
   float verde=step(c.r*1.02,c.g)*step(c.b,c.g); float madeira=step(c.g*1.25,c.r)*step(c.b,c.g)*step(c.r,.55); float areia=step(.35,c.r)*step(.25,c.g)*step(c.b,c.g*.8)*step(c.g,c.r)*(1.-madeira);
   if(verde>.5){ k=.68+.42*rn(p*17.)+.26*rn(p*41.); c=mix(c,c*vec3(1.25,1.15,.7),smoothstep(.55,.9,rn(p*5.))); }
   else if(madeira>.5){ float v=rn(vec3(p.x*26.,p.y*3.,p.z*26.)); float veio=rn(vec3(p.x*60.,p.y*5.,p.z*60.)); k=.70+.40*v+.34*veio-.30*smoothstep(.72,.8,rn(p*vec3(9.,2.,9.))); }
   else if(areia>.5){ k=.82+.2*rn(p*28.)+.2*rn(p*75.); }
   else { float tr=sin((p.x+p.y+p.z)*190.)*sin((p.x-p.y+p.z)*190.); k=.90+.10*rn(p*9.)+.10*rn(p*60.)+.07*tr; }
   diffuseColor.rgb=c*k; }`;
 cena.traverse(o=>{ if(!o.isMesh) return; for(const m of [o.material].flat()){ if(feitos.has(m)||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial)||m.transparent) continue; feitos.add(m);
   const era=m.onBeforeCompile, chave=m.customProgramCacheKey?.bind(m);
   m.onBeforeCompile=(s,r)=>{ era?.call(m,s,r); s.vertexShader='varying vec3 vDet;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     { vec4 q=vec4(transformed,1.); \n#ifdef USE_INSTANCING\n q=instanceMatrix*q;\n#endif\n vDet=(modelMatrix*q).xyz; }`);
     s.fragmentShader=RUIDO+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+COR); };
   m.customProgramCacheKey=()=>'rico'+(chave?chave():'')+(era?era.toString().length:''); m.needsUpdate=true; } });
 cena.traverse(l=>{ if(l.isDirectionalLight && l.castShadow){ l.shadow.mapSize.set(4096,4096); l.shadow.map?.dispose(); l.shadow.map=null; const c=l.shadow.camera; c.left=c.bottom=-13; c.right=c.top=13; c.updateProjectionMatrix(); l.shadow.radius=2; } });
 return feitos.size; })()'''
PROF=r'''(()=>{const F=window.__fisguei,{cena,renderer:R,camera:k,THREE}=F; const u=window.__uP??={value:0}; u.value=1;
 cena.traverse(o=>{ if(!o.material) return; for(const m of [o.material].flat()){ if(m.userData.prof) continue; m.userData.prof=1; if(m.isShaderMaterial) continue;
   const era=m.onBeforeCompile, chave=m.customProgramCacheKey.bind(m), k0=chave()+String(era).length;
   m.onBeforeCompile=(s,r)=>{ era?.call(m,s,r); s.uniforms.uProf=u; s.fragmentShader='uniform float uProf;\n'+s.fragmentShader.replace(/}\s*$/,`if(uProf>.5){ float n=${k.near.toFixed(3)}, f=${k.far.toFixed(1)}; float d=2.*n*f/(f+n-(gl_FragCoord.z*2.-1.)*(f-n)); float t=floor(clamp(d/60.,0.,1.)*65535.); gl_FragColor=vec4(floor(t/256.)/255.,mod(t,256.)/255.,${m.transparent?'1.':'0.'},1.); }\n}`); };
   m.customProgramCacheKey=()=>'p'+k0; m.needsUpdate=true; } });
 const fora=[]; cena.traverse(o=>{ if(o.visible && (o.isPoints||o.isSprite||o.isLine)) {fora.push(o); o.visible=false;} });
 const troca=[]; const marca=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.,1.,1.,1.);}'});
 cena.traverse(o=>{ if(o.isMesh && [o.material].flat().some(m=>m.isShaderMaterial)){ troca.push([o,o.material]); o.material=marca; } });
 const bg=cena.background; cena.background=new THREE.Color('#ffffff'); R.render(cena,k); troca.forEach(([o,m])=>o.material=m); const png=R.domElement.toDataURL('image/png');
 cena.background=bg; u.value=0; fora.forEach(o=>o.visible=true); return png; })()'''
def le(u): return np.array(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
from PIL import Image
def acaba(cor_jpg, prof, saida):
    im=cv2.imread(cor_jpg).astype(np.float32); d=(prof[...,0].astype(np.float32)*256+prof[...,1])/65535*60
    inv=1/np.maximum(d,1)  # perto = maior
    oc=np.zeros_like(d)
    for s,p in ((5,.5),(16,.35),(48,.25)):
        dif=cv2.GaussianBlur(inv,(0,0),s)-inv; oc+=p*np.clip(dif/(inv*.05+1e-4),0,1)
    agua=cv2.dilate((prof[...,2]>128).astype(np.float32),np.ones((15,15),np.float32)); oc*=(d<40)*(1-agua); sombra=1-np.clip(oc,0,1)[...,None]*.55
    im=im*sombra+(1-sombra)*np.array((60,30,40),np.float32)*.5
    borda=cv2.GaussianBlur(np.clip((inv-cv2.GaussianBlur(inv,(0,0),4))/(inv*.04+1e-4),0,1)*(d<30)*(1-agua),(0,0),1)[...,None]
    im+=borda*np.array((20,55,90),np.float32)*.55   # luz quente nas quinas
    im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2.2),-.35,0)  # nitidez
    t=np.clip(im/255,0,1); t=t+.22*(t*t*(3-2*t)-t)  # contraste
    cv2.imwrite(saida,cv2.resize((t*255).astype(np.uint8),(786,1704),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,86])
