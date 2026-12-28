(D)=>{const f=window.__fisguei,{cena,camera:k,THREE:T}=f; const P=new T.Vector3(); f.pescador.raiz.getWorldPosition(P); const dist=(v)=>Math.hypot(v.x-k.position.x,v.z-k.position.z), lim=dist(P)+D.alem;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0); let n=0;
 const meus=new Set(); f.pescador.raiz.traverse(o=>meus.add(o)); f.pescador.aVara?.traverse(o=>meus.add(o));
 const fora=(v)=>v.y>D.y && dist(v)<lim && !(Math.hypot(v.x-P.x,v.z-P.z)<D.doca && v.y<0.75);
 cena.traverse(o=>{ if(!o.isMesh||!o.visible||o.material?.isShaderMaterial||o.material?.uniforms||meus.has(o)||o.isLine2)return; o.updateWorldMatrix(true,false);
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m); a.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if(dist(a)<lim&&!(Math.hypot(a.x-P.x,a.z-P.z)<D.doca)){o.setMatrixAt(i,zero);n++;}} o.instanceMatrix.needsUpdate=true; return;}
  let g=o.geometry; if(!g.attributes.position||g.isInstancedBufferGeometry)return; g=g.index?g.toNonIndexed():g.clone(); const p=g.attributes.position;
  for(let i=0;i+2<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(p,i+1).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(p,i+2).applyMatrix4(o.matrixWorld); if(!D.tudo&&Math.max(a.distanceTo(b),b.distanceTo(c))>6)continue; a.add(b).add(c).divideScalar(3); if(fora(a)){for(const j of [i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));n++;}}
  p.needsUpdate=true; o.geometry=g; });
 if(D.agua){ const dir=new T.Vector3(k.position.x-P.x,0,k.position.z-P.z).normalize(), L=[]; cena.traverse(o=>{if(o.isMesh&&o.material?.uniforms?.fundo&&o.material.uniforms.prof)L.push(o);}); for(const o of L) for(const s of D.agua){const q=o.clone(); q.position.addScaledVector(dir,s); q.position.y-=0.004*s; q.renderOrder=-2; q.frustumCulled=false; o.parent.add(q);} n=L.length; }
 return [n,lim,P.toArray()];}
