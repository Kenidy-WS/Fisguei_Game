import * as THREE from 'three';import {carregar} from './boneco.js';import {criarVara} from '/home/claude/fisguei_game/web/src/varas3d.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep,mix=THREE.MathUtils.lerp,lim=THREE.MathUtils.clamp,E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NeutralToneMapping;
const S=new THREE.Scene();S.background=new THREE.Color('#bfe0ea');S.fog=new THREE.Fog('#bfe0ea',14,34);S.add(new THREE.HemisphereLight('#e8f4ff','#b7a27c',2.1));const k=new THREE.DirectionalLight('#ffeccf',2.8);k.position.set(4,7,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-3,right:3,top:4,bottom:-3,near:1,far:20});k.shadow.normalBias=.02;S.add(k,k.target);
const tab=(()=>{const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');for(let i=0;i<8;i++){const b=150+((i*37)%30);x.fillStyle=`rgb(${b+18},${b-22},${b-62})`;x.fillRect(0,i*64,512,64);x.strokeStyle='rgba(70,40,20,.18)';for(let j=0;j<7;j++){x.beginPath();x.moveTo(0,i*64+6+j*8);x.bezierCurveTo(150,i*64+10+j*8,300,i*64+j*8,512,i*64+7+j*8);x.stroke()}x.fillStyle='rgba(50,28,14,.8)';x.fillRect(0,i*64,512,4)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const pier=new THREE.Mesh(new THREE.BoxGeometry(4,.2,24),new THREE.MeshStandardMaterial({map:tab,roughness:.9}));tab.repeat.set(1,6);pier.position.set(0,-.1,-10.6);pier.receiveShadow=true;S.add(pier);
const ag=new THREE.Mesh(new THREE.PlaneGeometry(80,80,90,90),new THREE.MeshStandardMaterial({color:'#4f9d9a',roughness:.25,flatShading:true}));ag.rotation.x=-Math.PI/2;ag.position.y=-.55;S.add(ag);const agp=ag.geometry.attributes.position;
const linha=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*24),3)),new THREE.LineBasicMaterial({color:'#ffffff'}));linha.frustumCulled=false;S.add(linha);
const esp=new THREE.Mesh(new THREE.TorusGeometry(.35,.03,6,24),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.7}));esp.rotation.x=Math.PI/2;S.add(esp);
let B,vara;const FR=V(0,0,1),TR=V(0,0,-1),ponta=V();
const reto=(l)=>l==='E'?1:-1;
/** Perna: planta do pé no alvo, com giro do calcanhar. */
function perna(l,x,y,z,giro,abre,ponta_=0){const s=reto(l);const t=V(x,y,z+B.malha.position.z);B.alcanca('coxa'+l,'perna'+l,'pe'+l,t,V(s*(.10+abre*.8),0,1),FR.clone());B.poe('pe'+l,E(giro,s*abre,0));B.R['ponta'+l].quaternion.copy(E(ponta_,0,0))}
function corpo(dx,dy,dz,q,qc,qp,qh){const h=B.R.quadril;h.position.copy(B.rep('quadril')).add(V(dx,dy,dz));h.quaternion.copy(q);B.R.coluna.quaternion.copy(qc);B.R.peito.quaternion.copy(qp);B.R.cabeca.quaternion.copy(qh);h.updateMatrixWorld(true)}
const AY=.225,AZ=-.03;
function andar(t){const w=t*Math.PI*2/1.02,pas=.40;B.malha.position.set(0,0,-3.6+t*(pas*2/.58/1.02));vara.grupo.visible=linha.visible=esp.visible=false;
  const c=Math.cos(w),s=Math.sin(w);corpo(s*.028,-.045+.022*Math.cos(2*w+.5),0,E(.045,-.13*c,-.035*s),E(.02,.10*c,.03*s),E(-.01,.16*c,.025*s),E(-.03+.02*Math.cos(2*w),-.12*c,-.02*s));
  for(const l of['E','D']){const f=((w/(Math.PI*2)+(l==='E'?0:.5))%1+1)%1;let z,y=AY,g=0,p=0;if(f<.58){const u=f/.58;z=pas*(1-2*u);g=-.30*(1-ss(u,0,.14))+.62*ss(u,.66,1);p=-.55*ss(u,.70,1)}else{const u=(f-.58)/.42,e=u*u*(3-2*u);z=pas*(-1+2*e);y+=.135*Math.sin(Math.PI*u)**1.2*(1-.25*u);g=mix(.62,-.30,ss(u,0,.85));p=-.55*(1-ss(u,0,.25))}
    y+=g>0?.20*Math.sin(g)*.85:.09*Math.sin(-g);if(g>0)z+=.05*g;perna(l,reto(l)*.150,y,z+AZ,g,.10,p);
    // braço contrário à perna, cotovelo dobra mais na frente
    const a=Math.cos(w+(l==='E'?Math.PI:0)),q=reto(l),fr=a*.40-.02;B.poe('braco'+l,E(0,-.13*c,0).multiply(E(-fr,0,q*-.02)));B.R['ante'+l].quaternion.copy(E(-.26-.26*Math.max(0,a)-.06*a,0,-q*.10));B.R['mao'+l].quaternion.copy(E(-.08*Math.sin(w+(l==='E'?Math.PI:0)-.5),0,0));B.fecha(l,.48,.25)}
  return B.malha.position.z}
let giro=0,tA=0;
/** Briga: o peixe leva (corpo cede), ele puxa para trás (a vara enverga), depois baixa recolhendo. */
function briga(t){vara.grupo.visible=linha.visible=esp.visible=true;const dt=lim(t-tA,0,.1);tA=t;B.malha.position.set(0,0,.62);
  const T=2.6,f=(t%T)/T,puxa=ss(f,.10,.46)*(1-ss(f,.58,.95)),solta=ss(f,.58,.72)*(1-ss(f,.90,1)),n=Math.floor(t/T);
  const tr=(Math.sin(t*23)+Math.sin(t*31+1))*.5,forca=.35+.65*puxa,arr=Math.exp(-(((f-.30)/.10)**2)); // arrancada do peixe no meio da puxada
  const lado=Math.sin(t*.85)*.75,yaw=lado*.16;
  const pes={E:[.225,.34],D:[-.235,-.30]};
  const lean=mix(.24,-.30,puxa)+arr*.07,bx=-lado*.05,bz=mix(.10,-.22,puxa)+arr*.03,by=-.085-.085*puxa-.02*arr+tr*.003;
  corpo(bx,by,bz,E(lean*.55+.02,yaw*.5+.10,lado*.03),E(lean*.55,yaw*.4,lado*.03),E(lean*.55+tr*.006*forca,yaw*.5,lado*.02),E(-lean*1.15+.10,yaw*.9+.02,-lado*.05));
  perna('E',pes.E[0],AY,pes.E[1]+AZ,0,.22);const cal=.16*(1-puxa);perna('D',pes.D[0],AY+.17*Math.sin(cal),pes.D[1]+AZ,cal,.40,-cal);
  // vara: cabo apoiado na barriga, sobe quando ele puxa
  const ang=mix(.34,1.10,puxa)-arr*.10+tr*.012*forca,vy=yaw*1.6+lado*.10;
  const cabo=B.R.coluna.localToWorld(V(-.03,.0,.335)),dir=V(Math.sin(vy)*Math.cos(ang),Math.sin(ang),Math.cos(vy)*Math.cos(ang)).normalize();
  const alvo=V(lado*2.6,-.5,7.2+.5*Math.sin(t*1.3)-puxa*.5),dirL=V(-1,0,0).applyQuaternion(E(0,vy,0));const curva=lim(.40+.55*puxa+arr*.22+tr*.02,0,1.15);
  vara.posar(cabo,dir,alvo.clone().sub(cabo).normalize(),curva,dirL,ponta);
  giro-=dt*(3+9.5*solta)*(1-.75*puxa);vara.girar(giro);vara.grupo.updateMatrixWorld(true);
  const maq=vara.grupo.children.at(-1);
  // mão esquerda abraça o cabo; a direita segue o punho da manivela
  const baixo=dir.clone().cross(dirL).normalize();if(baixo.y>0)baixo.negate();
  const pe=B.pega('E',dir,baixo.clone().multiplyScalar(.80).add(V(.75,0,0)).add(dir.clone().multiplyScalar(0)));
  const cE=cabo.clone().addScaledVector(dir,.56),pun=pe.punho(cE);B.alcanca('braco'+'E','anteE','maoE',pun,V(.75,-.85,-.35),TR.clone());B.poe('maoE',pe.q);B.fecha('E',1,.9);
  const man=maq.children.at(-1),pega=man.localToWorld(V(0,.13,.10)),eixo=V(0,0,1).transformDirection(man.matrixWorld);
  const pd=B.pega('D',V(0,1,0).addScaledVector(dir,.35).addScaledVector(eixo,-.55),V(-.75,.35,.35));const pu=pd.punho(pega,.050);B.alcanca('bracoD','anteD','maoD',pu,V(-.9,-.75,-.45),TR.clone());B.poe('maoD',pd.q);B.fecha('D',.92,.8);
  const L=linha.geometry.attributes.position;for(let i=0;i<24;i++){const u=i/23,p=ponta.clone().lerp(alvo,u);p.y-=Math.sin(Math.PI*u)*.10*(1-curva*.8);L.setXYZ(i,p.x,p.y,p.z)}L.needsUpdate=true;esp.position.copy(alvo).setY(-.5);esp.scale.setScalar(.7+((t*1.7)%1)*1.4);esp.material.opacity=.8*(1-((t*1.7)%1));}
window.cena=(modo,t,w,h,az,d,cy,fov,alt=.12,cx=0)=>{for(let i=0;i<agp.count;i++){const x=agp.getX(i),y=agp.getY(i);agp.setZ(i,Math.sin(x*1.1+t*1.4)*.05+Math.sin(y*1.5-t*1.1+x*.4)*.05)}agp.needsUpdate=true;
  let zc=.62;if(modo==='anda')zc=andar(t);else briga(t);if(modo==='anda'){}
  k.position.set(4,7,zc+5);k.target.position.set(0,1,zc);R.setSize(w,h,false);const c=new THREE.PerspectiveCamera(fov,w/h,.1,80);c.position.set(cx+Math.sin(az)*d,cy+alt*d,zc+Math.cos(az)*d);c.lookAt(cx,cy,zc+(modo==='anda'?0:.35));R.render(S,c);return R.domElement.toDataURL('image/jpeg',.92)};
window.medeB=()=>["anteE","anteD","maoE","maoD","pernaE","pernaD","peE","peD"].map(n=>B.mundo(n).toArray());
window.reinicia=()=>{giro=0;tA=0};
(async()=>{B=await carregar('leve37.bin','leve37.jpg');S.add(B.malha);vara=criarVara(2);S.add(vara.grupo);window.ok=1})();
