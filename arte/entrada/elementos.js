((o)=>{const F=window.__fisguei,{THREE:T,cena,camera:k}=F; const V=(x,y,z)=>new T.Vector3(x,y,z);
 const rc=new T.Raycaster(); const raio=(u,v)=>{rc.setFromCamera(new T.Vector2(u*2-1,1-v*2),k); return rc.ray;};
 const naAgua=(u,v)=>{const r=raio(u,v), t=(0.03-r.origin.y)/r.direction.y; return r.at(t,V(0,0,0));};
 const L=(c,o={})=>new T.MeshLambertMaterial({color:c,emissive:new T.Color(c).multiplyScalar(.22),side:T.DoubleSide,...o});
 const B=(c,o={})=>new T.MeshBasicMaterial({color:c,fog:false,side:T.DoubleSide,...o});
 const malha=(g,m,p,pai=cena)=>{const x=new T.Mesh(g,m); if(p)x.position.copy(p); x.castShadow=true; x.receiveShadow=false; pai.add(x); return x;};
 const frente=V(0,0,0); k.getWorldDirection(frente); const dir=V(k.position.x,0,k.position.z); 
 const paraCam=(p)=>Math.atan2(k.position.x-p.x,k.position.z-p.z);
 let S=5; const r=()=>(S=(S*16807)%2147483647)/2147483647;
 const asa=(s)=>{const g=new T.BufferGeometry().setFromPoints([V(0,0,0),V(s*1,.42,0),V(s*.55,.02,0)]);g.computeVertexNormals();return g;};
 const regia=(u,v,e,flor)=>{const p=naAgua(u,v),g=new T.Group();g.position.copy(p);g.scale.setScalar(e);
   const f=malha(new T.CircleGeometry(.42,28,.35,5.75),L('#4f8f3a'),V(0,0,0),g);f.rotation.x=-1.5708;f.rotation.z=r()*6;
   const a=malha(new T.TorusGeometry(.42,.025,6,28,5.75),L('#8cc04c'),V(0,.012,0),g);a.rotation.x=-1.5708;a.rotation.z=f.rotation.z+.35;
   for(let i=0;i<7;i++){const t=i/7*6.283;const n=malha(new T.BoxGeometry(.36,.004,.008),L('#86b84a'),V(Math.cos(t)*.18,.008,Math.sin(t)*.18),g);n.rotation.y=-t;}
   if(flor){for(const [n,rr,h,c] of [[8,.13,.07,'#f7a8c4'],[6,.08,.11,'#ffd2e2']]){for(let i=0;i<n;i++){const t=i/n*6.283+rr*9;const pt=malha(new T.SphereGeometry(.07,10,8),L(c),V(Math.cos(t)*rr,h,Math.sin(t)*rr),g);pt.scale.set(.55,.28,1.25);pt.lookAt(g.position.x+Math.cos(t)*e*2,g.position.y+e*(h+.5),g.position.z+Math.sin(t)*e*2);}}malha(new T.SphereGeometry(.05,10,8),L('#ffd14a'),V(0,.13,0),g);}
   cena.add(g);};

 // bando de garças
 for(const [u,v,e] of o.aves){ const p=raio(u,v).at(30,V(0,0,0)),g=new T.Group();g.position.copy(p);g.lookAt(k.position);g.scale.setScalar(.34*e);for(const s of [-1,1])malha(asa(s),B('#fffaf0'),null,g);malha(new T.SphereGeometry(.13,8,6),B('#fffaf0'),V(0,0,0),g).scale.set(1,.7,1);cena.add(g);}
 for(const [u,v,e,f] of o.regias) regia(u,v,e,f);
 // dourado fisgado: a linha sai da ponta da vara e termina na boca dele
 { const [u,v,alt,esc]=o.peixe, base=naAgua(u,v), q=window.__peixe3D('dourado'), g=q.grupo; g.visible=true; g.scale.setScalar(esc); g.position.copy(base); g.position.y=alt; g.rotation.set(0,paraCam(base),1.0); cena.add(g); q.rabo?.(1.3,1); g.updateMatrixWorld(true);
   // boca: o vértice mais adiantado no rumo da cabeça
   const rumo=V(1,0,0).applyQuaternion(g.quaternion).normalize(), p=V(0,0,0); let boca=null, m=-1e9;
   g.traverse(x=>{ if(!x.isMesh||!x.visible)return; const a=x.geometry.attributes.position; for(let i=0;i<a.count;i++){ p.fromBufferAttribute(a,i).applyMatrix4(x.matrixWorld); const d=p.dot(rumo); if(d>m){m=d; boca=p.clone();} } });
   boca.addScaledVector(rumo,-.02*esc);
   const t=window.__tralha, i0=t.linha.geometry.attributes.instanceStart, ponta=V(i0.getX(0),i0.getY(0),i0.getZ(0));
   t.linha.visible=t.linhaAtras.visible=t.chicote.visible=t.boia.visible=false;
   const meio=ponta.clone().lerp(boca,.5); meio.y-=.05;
   const curva=new T.QuadraticBezierCurve3(ponta,meio,boca);
   const fio=malha(new T.TubeGeometry(curva,60,.0055,6),B('#fbfdff',{transparent:true,opacity:.9}),null); fio.castShadow=false;
   const agua=B('#f4fdff',{transparent:true,opacity:.9}); const pe=V(base.x,0.03,base.z);
   for(let i=0;i<46;i++){const a=i*2.4, w=Math.sin(i*37.3)*.5+.5, h=.03+(1-w)*.3*Math.abs(Math.sin(i*5.1))*esc*1.5, rr=(.05+.24*w)*esc*1.4; const gt=malha(new T.SphereGeometry((.007+.012*(1-w))*esc*1.5,8,6),agua,V(pe.x+Math.cos(a)*rr,h,pe.z+Math.sin(a)*rr)); gt.scale.y=2.2; gt.castShadow=false;}
   for(const [rr,op] of [[.3,.8],[.52,.5],[.78,.28]]){const an=malha(new T.TorusGeometry(rr*esc*1.4,.008,6,64),B('#ffffff',{transparent:true,opacity:op}),pe); an.rotation.x=1.5708; an.castShadow=false;}
   return {boca:boca.clone().project(k).toArray(), ponta:ponta.clone().project(k).toArray()}; }
 })