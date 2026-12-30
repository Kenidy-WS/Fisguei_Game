// O pescador do jogo (28/12): malha com esqueleto, esculpida em arte/pescador-novo. As chamadas são as mesmas do anterior.
import * as THREE from 'three';
import { montar } from './pescador-ossos.js';
import { tronco, remodela } from './pescador-ela.js';
import { tecido, pelos, lerPecas, corPelo, chapeus, ABERTOS } from './pescador-tecido.js';
import { criarVara } from './varas3d.js';
import { COR_CHAPEU, acessoriosDe } from './roupas.js';
import malha from './modelos/corpo.bin';
import textura from './modelos/corpo-cor.bin';
import pecas from './modelos/corpo-pecas.bin';
import pecas2 from './modelos/corpo-pecas2.bin';
import bPelos from './modelos/cabelos.bin';
import tPelos from './modelos/cabelos-cor.bin';
import bCh from './modelos/chapeus.bin';
import tCh from './modelos/chapeus-cor.bin';
import mCh from './modelos/chapeus-pecas.bin';

/** Contorno claro do céu, igual ao do cenário: solta o pescador do fundo. */
const contorno = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '{ float b_ = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6); outgoingLight += (diffuseColor.rgb*0.8 + 0.06) * vec3(1.0, 0.95, 0.82) * b_ * 0.42; }\n#include <opaque_fragment>'); };
const comLuz = (m) => { m.onBeforeCompile = contorno; m.customProgramCacheKey = () => 'pescador'; return m; };
const lam = (o) => comLuz(new THREE.MeshLambertMaterial(typeof o === 'string' ? { color: o } : o));

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{smoothstep:ss,lerp:mix,clamp:lim}=THREE.MathUtils,E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),FR=V(0,0,1),TR=V(0,0,-1),AY=.225,AZ=-.03,H=Math.PI;
const PUNHO={roda:V(.088,0,.07),molinete:V(0,.13,.10),carretilha:V(0,.112,.062)},MAQ=['roda','molinete','molinete',null,'carretilha','carretilha','molinete'];
/** Pescador e pescadora: um esqueleto só, roupa e pele pintadas na hora, cabelo, barba, chapéu e acessório em peças. Ver arte/pescador-novo. */
export function criarPescador(cena){
  const raiz=new THREE.Group();cena.add(raiz);
  const m=(pai,geo,mat,p,esc,rot)=>{const o=new THREE.Mesh(geo,mat);o.position.copy(p);if(esc)o.scale.copy(esc);if(rot)o.rotation.set(...rot);o.castShadow=true;pai.add(o);return o};
  // cadeirinha de praia: baixa, de lona listrada e braço de madeira
  const cadeira = new THREE.Group(); let sentado = 0, montada = 0, cobertoV = false; cadeira.visible = false; cena.add(cadeira); // fica no cenário: ele levanta e ela continua lá
  { const ma = lam('#c08a55'), cil_ = (a, b, r = 0.026) => { const d = b.clone().sub(a), o = m(cadeira, new THREE.CylinderGeometry(r, r, d.length(), 8), ma, a.clone().addScaledVector(d, 0.5)); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    for (const s of [-0.42, 0.42]) { cil_(V(0.42, 0, s), V(-0.36, 0.44, s)); cil_(V(-0.4, 0, s), V(0.4, 0.42, s)); cil_(V(-0.3, 0.38, s), V(-0.62, 1.2, s)); cil_(V(-0.44, 0.72, s), V(0.3, 0.7, s), 0.036); cil_(V(0.26, 0.38, s), V(0.28, 0.7, s)); }
    cil_(V(0.4, 0.42, -0.44), V(0.4, 0.42, 0.44)); cil_(V(-0.62, 1.2, -0.44), V(-0.62, 1.2, 0.44));
    for (let i = 0; i < 7; i++) { const c_ = lam(i % 2 ? '#fbf3e2' : '#2f8fa0'), z = -0.35 + i * 0.116; m(cadeira, new THREE.BoxGeometry(0.76, 0.02, 0.116), c_, V(0.03, 0.39, z), null, [0, 0, 0.05]); m(cadeira, new THREE.BoxGeometry(0.02, 0.86, 0.116), c_, V(-0.46, 0.8, z), null, [0, 0, 0.37]); } }
  const vulto = new THREE.MeshBasicMaterial({ color: '#fff0c4', depthFunc: THREE.GreaterDepth, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, opacity: 0.55, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }), vultos = [];
  let altura=.3;
  const abre=(b,type)=>{const t=new THREE.Texture(),i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=URL.createObjectURL(new Blob([b],{type}));t.flipY=false;t.anisotropy=4;return t},tex=abre(textura,'image/webp');tex.colorSpace=THREE.SRGBColorSpace;
  const mat=lam({color:'#ffffff',map:tex,emissive:'#ffffff',emissiveIntensity:.34}),veste=tecido(mat,abre(pecas,'image/webp'),abre(pecas2,'image/webp'),mat.onBeforeCompile);
  const corT=(b)=>{const t=abre(b,'image/webp');t.colorSpace=THREE.SRGBColorSpace;return t},mPelo=lam({color:'#ffffff',map:corT(tPelos),emissive:'#ffffff',emissiveIntensity:.34}),UP=pelos(mPelo,mPelo.onBeforeCompile),mBone=lam({color:'#ffffff',map:corT(tCh),emissive:'#ffffff',emissiveIntensity:.34}),corCh=chapeus(mBone,abre(mCh,'image/webp'),mBone.onBeforeCompile),PC={...lerPecas(bPelos),...lerPecas(bCh)},postas={};
  const B=montar(malha,mat),G=new THREE.Group();G.rotation.y=H/2;G.add(B.malha);raiz.add(G);B.malha.renderOrder=2;
  const doPeito={};/** Peça presa ao tronco, no corpo dela, é remodelada uma vez e guardada. */
  const feitio=(n)=>{const g=PC[n];if(!g||!B.ela||g.userData.osso!=='peito')return g;if(!doPeito[n]){const q=doPeito[n]=g.clone();q.userData={...g.userData};const[p,m]=remodela(g.attributes.position.array,Float32Array.from(g.attributes.normal.array,(x)=>x/127),tronco,[0,1.58,-.03]);q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('normal',new THREE.BufferAttribute(m,3))}return doPeito[n]};
  /** Põe ou tira uma peça da cabeça. */
  const poe=(onde,nome,m,sombra=true)=>{if(postas[onde]){postas[onde].removeFromParent();postas[onde]=null}if(nome&&PC[nome]){const o=new THREE.Mesh(feitio(nome),m);o.castShadow=sombra;o.receiveShadow=true;o.renderOrder=2;o.userData.nova=true;B.R[PC[nome].userData.osso||'cabeca'].add(o);postas[onde]=o;return o}};
  // silhueta do corpo e das peças, só onde algo o esconde
  const sombraDele=new THREE.SkinnedMesh(B.malha.geometry,vulto);sombraDele.bind(B.malha.skeleton,B.malha.bindMatrix);sombraDele.frustumCulled=false;const vultoDe=(o,v)=>{v.renderOrder=1;v.visible=cobertoV;v.castShadow=false;v.raycast=()=>{};o.add(v);vultos.push(v)};
  const fazerVultos=()=>{for(const v of vultos)v.removeFromParent();vultos.length=0;sombraDele.geometry=B.malha.geometry;vultoDe(G,sombraDele);for(const o of Object.values(postas))if(o)vultoDe(o,new THREE.Mesh(o.geometry,vulto))};
  // lanterna no cinto, só à noite
  const cil=(r1,r2,h)=>new THREE.CylinderGeometry(r1,r2,h,16),escuro=lam('#22303a');
  const lanterna = new THREE.Group(), vidro = new THREE.MeshBasicMaterial({ color: '#ffe9a6' });
  m(lanterna, cil(0.075, 0.085, 0.05), escuro, V(0, -0.1, 0)); m(lanterna, cil(0.06, 0.065, 0.13), vidro, V(0, -0.01, 0));
  m(lanterna, new THREE.ConeGeometry(0.09, 0.07, 16), escuro, V(0, 0.09, 0)); m(lanterna, new THREE.TorusGeometry(0.045, 0.01, 6, 16), escuro, V(0, 0.14, 0));
  lanterna.position.set(.33, -.10, .06); lanterna.visible = false; B.R.quadril.add(lanterna);
  let vara=null,varaVe=true,qual='',tipo=null;const ponta=V();
  let F=0;/* 1: jeito dela */let fase=0,anda=0,chao=0,sent=0,gA=.9,gV=0,gP=0,rec=0,recA=0,giro=0,tA=0,L=null;
  const S={luta:0,pux:0,arr:0,I:.3,yaw:0,alt:0,ped:0,solta:0,mao:1,mostra:0}; // valores que nunca pulam
  const vai=(k,alvo,dt,v)=>{S[k]+=(alvo-S[k])*(1-Math.exp(-dt*v));return S[k]};
  const guarda=(l)=>['braco','ante','mao'].map(k=>B.R[k+l].quaternion.clone()),mistura=(l,a,w)=>['braco','ante','mao'].forEach((k,i)=>B.R[k+l].quaternion.slerp(a[i],w));
  function animar(t,balanco,curva,alvo){
    const dt=lim(t-tA,0,.1);tA=t;raiz.position.y=chao;raiz.updateMatrixWorld(true);
    // ---- o que o peixe e o jogador estão fazendo
    const l=L,brig=l?1:0;vai('luta',brig,dt,brig?7:4);if(l)vai('I',lim(.10+.50*l.forca+.45*l.tam,.12,1),dt,3);
    const corre=l?l.puxada:0,segura=l&&l.segurando&&corre<.4;let pT=.12,sT=0;
    if(segura){S.ped=(S.ped+dt/(2.0+.7*S.I))%1;const f=S.ped;pT=ss(f,.05,.42)*(1-ss(f,.56,.93));sT=ss(f,.54,.68)*(1-ss(f,.90,1))}else S.ped=.02;
    vai('pux',l?pT:0,dt,8);vai('solta',sT,dt,10);vai('arr',corre,dt,9);
    const A=S.luta*mix(.30,1,S.I),w=S.luta,p=S.pux,a=S.arr*A,tr=(Math.sin(t*23)+Math.sin(t*31+1))*.5*w*(.25+S.arr)*S.I;
    const al=B.malha.worldToLocal(alvo.clone());vai('yaw',w>.02||gP>.02?lim(Math.atan2(al.x,al.z),-.75,.75)*w:0,dt,6);
    const lanca=(gA-.9)*gP,mira=Math.max(0,-balanco)*(1-w),mostra=vai('mostra',!l&&balanco<0&&balanco>-.32&&curva>.24?1:0,dt,5);
    const resp=Math.sin(t*1.8),pe_=1-sent,an=anda*pe_;
    // ---- passo: quem anda depressa trota
    const ciclo=2*H/3.1/raiz.scale.x,duty=.44,pas=ciclo*duty/2,c=Math.cos(fase),s=Math.sin(fase);
    const lean=.13*an+A*mix(.20,-.33,p)+a*.16-.20*lanca-.10*mira+.10*sent+resp*.008;
    const dx=an*s*(.028+.016*F)-S.yaw*.07,dz=A*mix(.10,-.22,p)+a*.05-.07*lanca,dy=an*(-.105+.035*Math.cos(2*fase+.5))-A*(.05+.09*p)-a*.03-.51*sent+resp*.004-.04*Math.abs(lanca)+tr*.004,tz=.10*w-.30*Math.max(0,lanca)+.12*Math.max(0,-lanca);
    const q=B.R.quadril;q.position.copy(B.rep('quadril')).add(V(dx,dy,dz));q.quaternion.copy(E(lean*.5*(1-sent*.8),-.14*c*an+S.yaw*.35+tz*.4,-(.035+.040*F)*s*an-.035*F*(1-an)*(1-w)*(1-sent)));
    B.R.coluna.quaternion.copy(E(lean*.5,.10*c*an+S.yaw*.3+tz*.3,.03*s*an+(.035*s*an+.03*F*0)*F+.03*F*(1-an)*(1-w)*(1-sent)));B.R.peito.quaternion.copy(E(lean*.5+tr*.012,.17*c*an+S.yaw*.35+tz*.3,.025*s*an));
    B.R.cabeca.quaternion.copy(E(-lean*1.2+.06*w+.03*Math.sin(t*.9)*.6-.05*an-.10*mostra,-.12*c*an-tz*.8+S.yaw*.25+.05*Math.sin(t*.55)*(1-w),-.02*s*an));B.base0();
    // ---- pernas
    for(const l_ of['E','D']){const r=l_==='E'?1:-1,f=((fase/(2*H)+(r>0?0:.5))%1+1)%1;let z,y=AY,g=0,d=0;
      if(f<duty){const u=f/duty;z=pas*(1-2*u);g=-.22*(1-ss(u,0,.16))+.70*ss(u,.55,1);d=-.55*ss(u,.6,1)}else{const u=(f-duty)/(1-duty),e=u*u*(3-2*u);z=pas*(-1+2*e);y+=.24*Math.sin(H*u)**1.1*(1-.35*u);g=mix(.70,-.22,ss(u,0,.8));d=-.55*(1-ss(u,0,.25))}
      y+=g>0?.17*Math.sin(g):.09*Math.sin(-g);
      const px=r*mix(mix(.165-.022*F,.225,A),.19-.03*F,sent),pz=mix(r*.055,r*(r>0?.34:.30),A)+sent*(.50-r*.055)+(r>0?.16:-.10)*Math.min(1,Math.abs(lanca)),muda=4*w*(1-w)*.04;
      const X=mix(px,r*(.150-.045*F),an),Y=mix(AY+muda,y,an),Z=mix(pz,z,an),cal=(r<0?.16*(1-p)*A+.35*Math.max(0,-lanca):0)*(1-an);
      const T=V(X,Y+.17*Math.sin(cal),Z+AZ);B.alcanca('coxa'+l_,'perna'+l_,'pe'+l_,T,V(r*(.10+.25*A),0,1),FR);B.poe('pe'+l_,E(g*an+cal,r*mix(.12,.30,A),0));B.R['ponta'+l_].quaternion.copy(E(d*an-cal,0,0))}
    // ---- braços soltos: balançam ao contrário das pernas
    vai('mao',varaVe?1:0,dt,12);const m=S.mao,solto={};
    for(const l_ of['E','D']){const r=l_==='E'?1:-1,k=Math.cos(fase+(r>0?H:0))*an;B.poe('braco'+l_,E(lean*.6,-.13*c*an,0).multiply(E(-k*.48+.02-sent*.45,0,r*-.02)));B.R['ante'+l_].quaternion.copy(E(-.16-.62*an-.30*Math.max(0,k)-sent*.75,0,-r*(.06+.10*an)));B.R['mao'+l_].quaternion.copy(E(0,0,0));B.fecha(l_,.45,.25);solto[l_]=guarda(l_)}
    if(postas.pas)postas.pas.rotation.y=t*(3+9*an);
    if(!vara||m<.01)return
    // ---- vara: parada, na briga, no arremesso
    const eixo=(ang,y)=>V(Math.sin(y)*Math.cos(ang),Math.sin(ang),Math.cos(y)*Math.cos(ang));
    const dir=V(.50,1.25+balanco*-.2,1).normalize();if(balanco<0)dir.lerp(V(-.34,1,.10),-balanco).normalize();
    if(an>.01)dir.lerp(V(.25,1.35,.55).normalize(),an).normalize();
    if(w>.001){const K=mix(.30,1,S.I),ang=mix(mix(.66,.34,K),mix(.92,1.12,K),p)-.20*S.arr*K+tr*.02;dir.lerp(eixo(ang,S.yaw*1.05),w).normalize()}
    if(gP>.001){const e=eixo(gA,0);e.x-=.22*Math.max(0,gA-1.1)/1.35;dir.lerp(e.normalize(),gP).normalize()}
    const sobe=ss(gA,1.0,2.2)*gP,cabo=B.paraDentro(B.R.coluna.localToWorld(V(-.05,.02,.335))).lerp(V(-.36,1.52+dy,.40),sobe),M=B.malha.matrixWorld,esc=raiz.scale.x;
    const cW=cabo.clone().applyMatrix4(M),dW=dir.clone().transformDirection(M),lW=V(-1,0,0).applyQuaternion(E(0,Math.atan2(dir.x,Math.max(.2,dir.z)),0)).transformDirection(M);
    const puxa=alvo.clone().sub(cW).normalize();let verga=curva*(1+.10*p*A);if(gP>0){const e=eixo(gA+(gV>0?1.57:-1.57),0).transformDirection(M);e.y+=.4;puxa.lerp(e,gP).normalize();verga=verga*(1-gP)+Math.abs(gV)*1.15*gP}
    vara.posar(cW,dW,puxa,verga,lW,ponta);
    recA+=(rec-recA)*.2;giro-=dt*recA*(w>.3?3.5+9*S.solta:11);vara.girar(giro);vara.grupo.updateMatrixWorld(true);
    const lado=B.paraDentro(lW.clone().add(V().setFromMatrixPosition(M))).normalize(),baixo=dir.clone().cross(V(-1,0,0).applyQuaternion(E(0,Math.atan2(dir.x,Math.max(.2,dir.z)),0))).normalize();if(baixo.y>0&&dir.z>0)baixo.negate();
    const pe=B.pega('E',dir,baixo.clone().multiplyScalar(.8).add(V(.75,0,0))),cE=cabo.clone().addScaledVector(dir,.56/esc);
    B.alcanca('bracoE','anteE','maoE',pe.punho(cE),V(.75,-.85,-.35),TR);B.poe('maoE',pe.q);B.fecha('E',1,.9);if(m<.99)mistura('E',solto.E,1-m);
    let pD,eD,dorso=V(-.75,.35,.35);
    if(tipo){const man=vara.grupo.children.at(-1).children.at(-1);pD=B.paraDentro(man.localToWorld(PUNHO[tipo].clone()));const e=V(0,0,1).transformDirection(man.matrixWorld).applyQuaternion(B.malha.getWorldQuaternion(new THREE.Quaternion()).invert());eD=V(0,1,0).addScaledVector(dir,.35).addScaledVector(e,-.55)}else{pD=cabo.clone().addScaledVector(dir,.16/esc);eD=dir.clone();dorso=V(-1,-.3,.2)}
    if(sobe>.01||gP>.4){const c2=cabo.clone().addScaledVector(dir,.14/esc);const k=Math.max(sobe,ss(gP,.4,.9));pD.lerp(c2,k);eD.lerp(dir,k).normalize();dorso.lerp(V(-1,-.2,.1),k)}
    const pd=B.pega('D',eD,dorso);B.alcanca('bracoD','anteD','maoD',pd.punho(pD,.05),V(-.9,-.75,-.45),TR);B.poe('maoD',pd.q);B.fecha('D',.95,.85);
    const larga=Math.max(an*(1-w),1-m);if(larga>.01)mistura('D',solto.D,larga);
  }
  // sentado na cadeirinha, a mochila sai das costas e fica pendurada atrás do encosto
  let naCadeira = null;
  const pendurar = (v) => {
    const nasCostas = postas.mochila; if (nasCostas) nasCostas.visible = !v;
    if (naCadeira) naCadeira.visible = v && !!nasCostas;
    if (!v || !nasCostas || naCadeira?.geometry === nasCostas.geometry) return;
    naCadeira?.removeFromParent(); naCadeira = new THREE.Mesh(nasCostas.geometry, mBone); naCadeira.castShadow = true;
    const g = nasCostas.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), t = g.boundingBox.getSize(V()), e = 1 / 1.22;
    naCadeira.scale.setScalar(e); naCadeira.rotation.y = H / 2; // as alças ficam viradas para o encosto
    naCadeira.position.set(-0.6 - t.z * e * 0.5 - c.z * e, 1.27 - t.y * e * 0.5 - c.y * e, c.x * e);
    cadeira.add(naCadeira);
  };
  return {raiz,ponta,boneco:B,vestir(r){const ela=r.corpo==='ela',usa=acessoriosDe(r);B.forma(ela);F=ela?1:0;veste(r.camisa,r.colete,r.calca,r.pele,r.corCabelo);corPelo(UP.cPelo.value,r.corCabelo);const tem=r.chapeu!=='nenhum',cha=tem&&!ABERTOS.includes(r.chapeu),bl=r.cabelo==='black';UP.teto.value=cha&&!bl?.512:9;poe('cabelo','cabelo-'+r.cabelo+(cha&&bl?'chapeu':''),mPelo,!cha);poe('barba',ela||r.barba==='nenhuma'?null:'barba-'+(usa.includes('bigode')?'bigode':r.barba||'cheia'),mPelo);corCh(r.corChapeu?.[0]==='#'?r.corChapeu:COR_CHAPEU[r.chapeu]||'#e9663c');const ch=poe('chapeu',tem?'chapeu-'+r.chapeu:null,mBone);if(ch&&bl&&!cha){if(r.chapeu==='festa'||r.chapeu==='coelho')ch.position.y=.085;else{const e=1.17;ch.scale.set(e,1,e);ch.position.z=.004}}
      poe('pas',r.chapeu==='helice'?'chapeu-pas':null,mBone);for(const a of['oculos','polarizado','colar','mochila','remo'])poe(a,usa.includes(a)||a==='polarizado'&&r.polarizado&&!usa.includes('oculos')?'acess-'+a:null,mBone);fazerVultos()},
    /** Atrás de árvore ou telhado, aparece só a silhueta dele por cima. */
    coberto(v){if(v===cobertoV)return;cobertoV=v;for(const o of vultos)o.visible=v},noite(v){lanterna.visible=v;for(const m of[mat,mPelo,mBone]){m.emissiveIntensity=v?.2:.34;m.color.set(v?'#e6e0da':'#ffffff')}},
    sentar(v){sent=sentado=v},
    /** aberta: existe no cenário. junto: ele está no lugar dela, então ela acompanha a direção dele. nova: acabou de mudar de lugar. */
    cadeirinha(aberta, junto, nova, dt) {
      if (nova) montada = 0; montada += ((aberta ? 1 : 0) - montada) * (1 - Math.exp(-dt * (aberta ? 8 : 14))); cadeira.visible = montada > 0.03;
      pendurar(aberta && junto && sentado > 0.45);
      const k = montada * 1.22 * raiz.scale.x; cadeira.scale.set(k, k * (0.4 + 0.6 * montada), k);
      if (junto) { const a = raiz.rotation.y, r = -0.62 * (1 - sentado) * raiz.scale.x; cadeira.rotation.y = a; cadeira.position.set(raiz.position.x + Math.cos(a) * r, altura, raiz.position.z - Math.sin(a) * r); }
    },
    /** Foto de roupa: braços caídos, mãos soltas. Chamado depois de aprumar(). */
    relaxar(){for(const l of['E','D'])B.fecha(l,.35,.2)},
    aprumar(){pendurar(false);for(const k of Object.values(B.R))k.quaternion.identity();B.R.quadril.position.copy(B.rep('quadril'))},
    lancar(x,y,z){gA=x;gV=y;gP=z},recolhendo(v){rec=v},andar(f,k,y){fase=f;anda=k;chao=altura=y},luta(v){L=v},
    get aVara(){return vara?.grupo},get cabeca(){return B.R.cabeca},mostrarVara(v){varaVe=v;if(vara)vara.grupo.visible=v},
    vara(i,pin,grau=0){const q=`${i}:${pin}:${grau}`;if(q===qual)return;qual=q;if(vara){cena.remove(vara.grupo);vara.descartar()}vara=criarVara(i,pin,grau);tipo=MAQ[i];if(grau>1&&tipo==='roda')tipo='molinete';vara.grupo.visible=varaVe;cena.add(vara.grupo)},animar};
}
