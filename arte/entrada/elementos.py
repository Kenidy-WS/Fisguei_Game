# o render original, nítido (1179x2556), mais elementos de cena feitos em 3D com a mesma luz
from cam import *
exec(open('fim.py').read().split('import sys')[0].replace('from cam import *',''))
EXTRA=r'''(()=>{const F=window.__fisguei,{THREE:T,cena,camera:k}=F; const V=(x,y,z)=>new T.Vector3(x,y,z);
 const rc=new T.Raycaster(); const raio=(u,v)=>{rc.setFromCamera(new T.Vector2(u*2-1,1-v*2),k); return rc.ray;};
 const naAgua=(u,v)=>{const r=raio(u,v), t=(0.03-r.origin.y)/r.direction.y; return r.at(t,V(0,0,0));};
 const L=(c,o={})=>new T.MeshLambertMaterial({color:c,emissive:new T.Color(c).multiplyScalar(.22),side:T.DoubleSide,...o});
 const B=(c,o={})=>new T.MeshBasicMaterial({color:c,fog:false,side:T.DoubleSide,...o});
 const malha=(g,m,p,pai=cena)=>{const x=new T.Mesh(g,m); if(p)x.position.copy(p); x.castShadow=true; x.receiveShadow=false; pai.add(x); return x;};
 const frente=V(0,0,0); k.getWorldDirection(frente); const dir=V(k.position.x,0,k.position.z); 
 const paraCam=(p)=>Math.atan2(k.position.x-p.x,k.position.z-p.z);
 let S=5; const r=()=>(S=(S*16807)%2147483647)/2147483647;
 // 1. sol baixo, atrás da serra, com halo
 const halo=(cor,a)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);for(const [s,al] of a)g.addColorStop(s,`rgba(${cor},${al})`);x.fillStyle=g;x.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 const porSol=(u,v,d,tam,tex,ad)=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,fog:false,depthWrite:false,blending:ad?T.AdditiveBlending:T.NormalBlending}));const ray=raio(u,v);s.position.copy(ray.at(d,V(0,0,0)));s.scale.setScalar(tam*d);cena.add(s);return s;};
 porSol(.2,.232,150,.42,halo('255,214,140',[[0,.75],[.25,.38],[1,0]]),true);
 porSol(.2,.232,150,.11,halo('255,244,205',[[0,1],[.82,1],[.9,.6],[1,0]]),false);
 // 2. bando de garças ao longe
 const asa=(s)=>{const g=new T.BufferGeometry().setFromPoints([V(0,0,0),V(s*1,.42,0),V(s*.55,.02,0)]);g.computeVertexNormals();return g;};
 for(const [u,v,e] of [[.80,.212,.8],[.865,.196,.62],[.925,.218,.5]]){const p=raio(u,v).at(90,V(0,0,0)),g=new T.Group();g.position.copy(p);g.lookAt(k.position);g.scale.setScalar(.85*e);for(const s of [-1,1])malha(asa(s),B('#fffaf0'),null,g);malha(new T.SphereGeometry(.13,8,6),B('#fffaf0'),V(0,0,0),g).scale.set(1,.7,1);cena.add(g);}
 // 3. vitórias-régias com flor
 const regia=(u,v,e,flor)=>{const p=naAgua(u,v),g=new T.Group();g.position.copy(p);g.scale.setScalar(e);
   const f=malha(new T.CircleGeometry(.42,28,.35,5.75),L('#4f8f3a'),V(0,0,0),g);f.rotation.x=-1.5708;f.rotation.z=r()*6;
   const a=malha(new T.TorusGeometry(.42,.025,6,28,5.75),L('#8cc04c'),V(0,.012,0),g);a.rotation.x=-1.5708;a.rotation.z=f.rotation.z+.35;
   for(let i=0;i<7;i++){const t=i/7*6.283;const n=malha(new T.BoxGeometry(.36,.004,.008),L('#86b84a'),V(Math.cos(t)*.18,.008,Math.sin(t)*.18),g);n.rotation.y=-t;}
   if(flor){for(const [n,rr,h,c] of [[8,.13,.07,'#f7a8c4'],[6,.08,.11,'#ffd2e2']]){for(let i=0;i<n;i++){const t=i/n*6.283+rr*9;const pt=malha(new T.SphereGeometry(.07,10,8),L(c),V(Math.cos(t)*rr,h,Math.sin(t)*rr),g);pt.scale.set(.55,.28,1.25);pt.lookAt(g.position.x+Math.cos(t)*e*2,g.position.y+e*(h+.5),g.position.z+Math.sin(t)*e*2);}}malha(new T.SphereGeometry(.05,10,8),L('#ffd14a'),V(0,.13,0),g);}
   cena.add(g);};
 regia(.07,.755,.8,true); regia(.215,.79,.55,false); regia(.10,.825,.62,false); regia(.89,.835,.85,true); regia(.70,.865,.55,false); regia(.34,.875,.5,true);
 // 4. tuiuiú parado na água rasa
 {const p=naAgua(.875,.762),g=new T.Group();g.position.copy(p);g.scale.setScalar(.74);g.rotation.y=paraCam(p)-1.85;
  const bola=(c,x,y,z,sx,sy,sz)=>{const m=malha(new T.SphereGeometry(1,24,18),L(c),V(x,y,z),g);m.scale.set(sx,sy,sz);return m;};
  for(const z of [-.09,.11]){malha(new T.CylinderGeometry(.022,.026,.72,8),L('#2c2420'),V(z>0?.06:-.04,.34,z),g);}
  bola('#f8f4ea',0,.86,0,.40,.25,.22); bola('#e9e3d6',-.22,.90,.14,.30,.13,.07).rotation.z=.2; bola('#f8f4ea',-.42,.80,0,.20,.08,.10).rotation.z=.45;
  const curva=new T.CatmullRomCurve3([V(.26,.94,0),V(.40,1.08,0),V(.36,1.28,0),V(.42,1.45,0)]);
  malha(new T.TubeGeometry(curva,24,.062,12),L('#f8f4ea'),null,g); malha(new T.TubeGeometry(new T.CatmullRomCurve3(curva.getPoints(20).slice(11)),16,.068,12),L('#1d1a1c'),null,g);
  const papo=malha(new T.SphereGeometry(.085,16,12),L('#d9432f'),V(.37,1.21,0),g); papo.scale.set(1,1.15,1);
  bola('#1d1a1c',.44,1.48,0,.10,.085,.085);
  const bico=malha(new T.ConeGeometry(.045,.46,10),L('#26211f'),V(.73,1.43,0),g);bico.rotation.z=-1.72;
  for(const z of [-.075,.075]){bola('#ffffff',.47,1.50,z,.022,.022,.012);}
  for(const rr of [.3,.52]){const an=malha(new T.TorusGeometry(rr,.009,6,48),B('#ffe9d0',{transparent:true,opacity:.45}),V(0,.0,0),g);an.rotation.x=1.5708;}
  cena.add(g);}
 // 5. brilhos do sol na água
 for(let i=0;i<70;i++){const t=r(),v=.455+t*.27,u=.2+(r()-.5)*(.05+t*.17);const p=naAgua(u,v);const m=malha(new T.CircleGeometry(1,12),B('#ffe3a6',{transparent:true,opacity:(.75-t*.4)*(.5+r()*.5),depthWrite:false,blending:T.AdditiveBlending}),p);m.rotation.x=-1.5708;m.rotation.z=paraCam(p);m.scale.set((.06+r()*.16),.012+r()*.008,1);m.castShadow=false;}
 // 6. folhagem em primeiro plano, emoldurando os cantos
 const folha=(p,h,inc,c,larg)=>{const s=new T.Shape();s.moveTo(-larg,0);s.quadraticCurveTo(-larg*1.1,h*.6,inc,h);s.quadraticCurveTo(larg*1.2,h*.55,larg,0);const m=malha(new T.ShapeGeometry(s,16),L(c),p);m.rotation.y=paraCam(p);return m;};
 for(const [u0,sinal] of [[.015,1],[.985,-1]]){for(let i=0;i<9;i++){const u=u0+sinal*r()*.06,v=.955+r()*.05,p=naAgua(u,v),h=.28+r()*.45;folha(p,h,sinal*(r()-.3)*.7,['#35662a','#4c8430','#679a36','#284f22'][i%4],.028+r()*.02);
   if(i%4===1){const t=malha(new T.CylinderGeometry(.012,.012,h,6),L('#6b8f33'),V(p.x,h/2,p.z));malha(new T.CapsuleGeometry(.04,.2,6,10),L('#8a4a24'),V(p.x,h+.08,p.z));}}}
 // 7. linha da ponta da vara até a boca do peixe
 {const ponta=window.__fisguei.pescador.ponta?.clone?.()??null; const boca=window.__boca; if(ponta&&boca){const c=new T.QuadraticBezierCurve3(ponta,ponta.clone().lerp(boca,.5).add(V(0,-.12,0)),boca);malha(new T.TubeGeometry(c,40,.006,6),B('#fff6e4'),null);malha(new T.TorusGeometry(.04,.009,6,16,4.6),B('#e9e4da'),boca);}}
 return 1; })()'''
j=abrir(temaFesta=False); j.e("window.__vestir(window.__estado.roupa); window.__porEm(window.__pe()[0],window.__pe()[2],0,-1)"); j.e("window.__semDesenho=false"); j.g.wait_for_timeout(2500)
j.e(f"({SOLTAR})({json.dumps(dict(ang=-30))})")
# peixe no ar e respingo fino
j.e("""(()=>{const F=window.__fisguei,{THREE:T,cena}=F, V=(x,y,z)=>new T.Vector3(x,y,z), pe=V(...window.__pe()), a=window.__giro-30*Math.PI/180, r=V(Math.cos(a),0,-Math.sin(a)), d=V(Math.sin(a),0,Math.cos(a));
 const q=window.__peixe3D('dourado'), g=q.grupo; g.visible=true; g.scale.setScalar(1.25); g.position.copy(pe).addScaledVector(r,-1.2).addScaledVector(d,.5); g.position.y=1.55; g.rotation.set(0,a,1.12); cena.add(g); q.rabo?.(1.3,1); g.updateMatrixWorld(true);
 const bx=new T.Box3().setFromObject(g); window.__boca=V(g.position.x,bx.max.y-.06,g.position.z).addScaledVector(r,.29); window.__boca.y-=.11;
 const agua=new T.MeshBasicMaterial({color:'#fff1de',transparent:true,opacity:.85}), base=g.position.clone(); base.y=.04;
 for(let i=0;i<40;i++){const t=i*2.4, w=Math.sin(i*37.3)*.5+.5, alt=.05+(1-w)*.55*Math.abs(Math.sin(i*5.1)), rr=.08+.34*w, gota=new T.Mesh(new T.SphereGeometry(.008+.016*(1-w),8,6),agua); gota.position.set(base.x+Math.cos(t)*rr,alt,base.z+Math.sin(t)*rr); gota.scale.y=2.2; gota.rotation.set(Math.sin(t)*.5,0,-Math.cos(t)*.5); cena.add(gota);}
 for(const [rr,o] of [[.34,.7],[.6,.45],[.9,.25]]){const an=new T.Mesh(new T.TorusGeometry(rr,.009,6,64),new T.MeshBasicMaterial({color:'#ffe9d0',transparent:true,opacity:o})); an.rotation.x=1.5708; an.position.copy(base); cena.add(an);} })()""")
o=dict(ang=-30,d=11.6,alt=2.1,ay=1.4,desce=-.14,tarde=1,sol=.9,solAlt=8,lado=-.45)
j.e('window.__fisguei.renderer.setPixelRatio(3)'); foto(j,'antes',**o); j.e(EXTRA); foto(j,'arte1',**o)
from PIL import Image
print(j.er, Image.open('arte1.jpg').size); j.fim()
