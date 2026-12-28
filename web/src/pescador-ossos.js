// Pescador com ossos. Frente +Z, Y para cima, direita dele = -X.
import * as THREE from 'three';import {tronco,braco,remodela,MAO_ELA} from './pescador-ela.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lim=THREE.MathUtils.clamp;
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4();
/** bytes: malha com ossos. mat: material pronto. Tudo é calculado no espaço do próprio boneco, então a escala e o giro de fora não importam. */
export function montar(bytes,mat){
  const b=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const L=(T,k)=>{const a=new T(b,o,k);o+=(k*T.BYTES_PER_ELEMENT+3)&~3;return a};
  const g=new THREE.BufferGeometry(),N=H.nv,at=(k,a,i,norma)=>g.setAttribute(k,new THREE.BufferAttribute(a,i,norma));
  at('position',Float32Array.from(L(Int16Array,N*3),(v)=>v/10000),3);g.setIndex(new THREE.BufferAttribute(L(Uint16Array,H.nt*3),1));at('uv',L(Uint16Array,N*2),2,true);at('normal',L(Int8Array,N*3),3,true);at('skinWeight',L(Uint8Array,N*4),4,true);at('skinIndex',L(Uint8Array,N*4),4);
  const pos0=g.attributes.position.array,nor0=Float32Array.from(g.attributes.normal.array,(v)=>v/127),ix0=g.index.array,pv={},pi={};let a_=0,b_=0;for(const[n,nv,nt]of H.partes){pv[n]=[a_,a_+nv];pi[n]=[b_,b_+nt*3];a_+=nv;b_+=nt*3}
  const junta=(l)=>{const r=new Uint16Array(l.reduce((q,n)=>q+pi[n][1]-pi[n][0],0));let k=0;for(const n of l){r.set(ix0.subarray(...pi[n]),k);k+=pi[n][1]-pi[n][0]}return new THREE.BufferAttribute(r,1)};
  g.setAttribute('repouso',g.attributes.position);g.setIndex(junta(['rosto','corpo','bracos']));let gEla=null;
  const O=H.ossos.map(x=>{const k=new THREE.Bone();k.name=x.nome;k.userData.r=V(...x.pos);return k});H.ossos.forEach((x,i)=>{if(x.pai>=0){O[x.pai].add(O[i]);O[i].position.copy(O[i].userData.r).sub(O[x.pai].userData.r)}else O[i].position.copy(O[i].userData.r)});
  const M=new THREE.SkinnedMesh(g,mat);M.add(O[0]);M.updateMatrixWorld(true);M.bind(new THREE.Skeleton(O));M.castShadow=M.receiveShadow=true;M.frustumCulled=false;
  const deleR=O.map(k=>k.userData.r.clone()),delaR=O.map(k=>{const r=k.userData.r,n=k.name.slice(0,-1);if(k.name==='cabeca')return r.clone();return V(...(['braco','ante','mao','dedoA','dedoB','polegar'].includes(n)?braco:tronco)(r.x,r.y,r.z))});
  let maoK=1,ela=null;
  /** Troca o corpo: malha, ossos e tamanho da mão. */
  const forma=(v)=>{if(v===ela)return;ela=v;maoK=v?MAO_ELA:1;if(v&&!gEla){gEla=new THREE.BufferGeometry();const P=pos0.slice(),N=nor0.slice();for(const[n,f]of[['corpo',tronco],['bracos',braco]]){const[a,b]=pv[n],[p,m]=remodela(pos0.subarray(a*3,b*3),nor0.subarray(a*3,b*3),f);P.set(p,a*3);N.set(m,a*3)}for(const k of['uv','skinWeight','skinIndex','repouso'])gEla.setAttribute(k,g.attributes[k]);gEla.setAttribute('position',new THREE.BufferAttribute(P,3));gEla.setAttribute('normal',new THREE.BufferAttribute(N,3));gEla.setIndex(junta(['rostoela','corpo','bracos']))}
    M.geometry=v?gEla:g;(v?delaR:deleR).forEach((r,i)=>{const k=O[i];k.userData.r=r;k.quaternion.identity();k.position.copy(r);if(k.parent?.isBone)k.position.sub((v?delaR:deleR)[O.indexOf(k.parent)]);M.skeleton.boneInverses[i].makeTranslation(-r.x,-r.y,-r.z)});M.updateMatrixWorld(true)};
  const R=Object.fromEntries(O.map(k=>[k.name,k])),rep=(k)=>R[k].userData.r,inv=new THREE.Matrix4(),iq=new THREE.Quaternion(),
  /** Chamar no começo de cada quadro. */ base0=()=>{M.updateWorldMatrix(true,true);inv.copy(M.matrixWorld).invert();M.getWorldQuaternion(iq).invert()},mundo=(k)=>R[k].getWorldPosition(V()).applyMatrix4(inv);
  /** Orientação no mundo, convertida para dentro do osso pai. */
  const poe=(k,q)=>{R[k].parent.getWorldQuaternion(q1).premultiply(iq).invert();R[k].quaternion.copy(q1).multiply(q);R[k].updateMatrixWorld(true)};
  const base=(z,ref)=>{const Z=z.clone().normalize(),X=ref.clone().cross(Z).normalize();return new THREE.Quaternion().setFromRotationMatrix(m1.makeBasis(X,Z.clone().cross(X),Z))};
  /** Dois ossos até um alvo (ombro-cotovelo-punho, quadril-joelho-tornozelo). dobra: para onde o meio aponta. */
  const alcanca=(a,b,c,alvo,dobra,dobraRep)=>{const A=mundo(a),d=alvo.clone().sub(A),l1=rep(b).distanceTo(rep(a)),l2=rep(c).distanceTo(rep(b)),D=lim(d.length(),.05,(l1+l2)*.997);d.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=dobra.clone().addScaledVector(d,-dobra.dot(d)).normalize();const B=A.clone().addScaledVector(d,x).addScaledVector(p,h),C=A.clone().addScaledVector(d,D);
    const r1=rep(b).clone().sub(rep(a)),r2=rep(c).clone().sub(rep(b));const ref=(v)=>dobraRep.clone();
    const n0=r1.clone().cross(dobraRep).normalize(),n1=B.clone().sub(A).cross(p).normalize();
    poe(a,base(B.clone().sub(A),n1).multiply(base(r1,n0).invert()));const n0b=r2.clone().cross(dobraRep).normalize(),n1b=C.clone().sub(B).cross(p).normalize();poe(b,base(C.clone().sub(B),n1b).multiply(base(r2,n0b).invert()));return C};
  const MX=H.mao.map(v=>V(...v)),EM=1.2; // dorso, para o braço, polegar
  /** Quadro da mão fechada em torno de um eixo: polegar no sentido do eixo, dorso para fora. */
  const pega=(l,eixo,dorso)=>{const s=l==='E'?1:-1,E=(v)=>V(v.x*s,v.y,v.z),X0=E(MX[0]),Y0=E(MX[1]),Z0=E(MX[2]);const Z=eixo.clone().normalize(),X=dorso.clone().addScaledVector(Z,-dorso.dot(Z)).normalize(),Y=Z.clone().cross(X).multiplyScalar(s);
    if(s<0){X0.negate();} const Xt=s<0?X.clone().negate():X;const q=new THREE.Quaternion().setFromRotationMatrix(m1.makeBasis(Xt,Y,Z)).multiply(q2.setFromRotationMatrix(m2.makeBasis(X0,Y0,Z0)).invert());
    return{q,punho:(centro,palma=.052)=>centro.clone().addScaledVector(X,palma*EM*maoK).addScaledVector(Y,.128*EM*maoK)}};
  const fecha=(l,k,pol=k,kA=k)=>{const s=l==='E'?1:-1,ez=V(MX[2].x*s,MX[2].y,MX[2].z),ey=V(MX[1].x*s,MX[1].y,MX[1].z);R['dedoA'+l].quaternion.setFromAxisAngle(ez,-s*kA*1.35);R['dedoB'+l].quaternion.setFromAxisAngle(ez,-s*k*1.55);R['polegar'+l].quaternion.setFromAxisAngle(ey,-s*pol*.75).multiply(q1.setFromAxisAngle(ez,-s*pol*.45))};
  return{forma,get ela(){return!!ela},malha:M,base0,paraDentro:(v)=>v.applyMatrix4(inv),R,rep,mundo,poe,alcanca,pega,fecha,tri:H.nt};
}
