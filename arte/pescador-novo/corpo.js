// Pescador novo dentro do jogo (teste). Atende às mesmas chamadas do antigo, mas quem se mexe é o esqueleto.
import * as THREE from 'three';import {montar} from './boneco-jogo.js';import {criarVara} from './varas3d.js';
import malha from './modelos/novo.bin';import textura from './modelos/novo-tex.bin';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{smoothstep:ss,lerp:mix,clamp:lim}=THREE.MathUtils,E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),FR=V(0,0,1),TR=V(0,0,-1),AY=.225,AZ=-.03,H=Math.PI;
const PUNHO={roda:V(.088,0,.07),molinete:V(0,.13,.10),carretilha:V(0,.112,.062)},MAQ=['roda','molinete','molinete',null,'carretilha','carretilha','molinete'];
const PUNHO_=[[.95,.05,.25],[-.25,0,-1],1.05,1.1,.9];
export function vestirNovo(cena,velho,lam){
  const tex=new THREE.Texture(),img=new Image();img.onload=()=>{tex.image=img;tex.needsUpdate=true};img.src=URL.createObjectURL(new Blob([textura],{type:'image/jpeg'}));tex.colorSpace=THREE.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4;tex.generateMipmaps=true;
  const B=montar(malha,lam({color:'#ffffff',map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.34})),G=new THREE.Group(),raiz=velho.raiz;G.rotation.y=H/2;G.add(B.malha);raiz.add(G);B.malha.renderOrder=2;
  const some=()=>{for(const o of raiz.children)if(o!==G)o.visible=false};some();
  let vara=null,varaVe=true,qual='',tipo=null;const ponta=V();
  let fase=0,anda=0,chao=0,sent=0,gA=.9,gV=0,gP=0,rec=0,recA=0,giro=0,tA=0,L=null;
  const S={luta:0,pux:0,arr:0,I:.3,yaw:0,alt:0,ped:0,solta:0,mao:1,festa:0,mostra:0,oi:0}; // valores que nunca pulam
  const vai=(k,alvo,dt,v)=>{S[k]+=(alvo-S[k])*(1-Math.exp(-dt*v));return S[k]};
  const guarda=(l)=>['braco','ante','mao'].map(k=>B.R[k+l].quaternion.clone()),mistura=(l,a,w)=>['braco','ante','mao'].forEach((k,i)=>B.R[k+l].quaternion.slerp(a[i],w));
  /** Gestos com o braço livre: comemorar (dois puxões de punho, de cima para baixo) e acenar (palma para a frente, balança o antebraço). */
  function gestos(t,dt){for(const [k,vivo] of [['festa',festa>0],['oi',oi>0]]){
    vai(k,vivo?1:0,dt,k==='oi'?8:10);if(S[k]<.01)continue;const a=guarda('D'),O=B.mundo('bracoD'),aberto=[.95,.8];let P,q,dobra;
    if(k==='oi'){const b=Math.sin((1.8-oi)*8.5)*ss(1.8-oi,.15,.4);P=O.clone().add(V(-.34-.15*b,.24-.02*Math.abs(b),.17));dobra=V(-1,-.75,-.1);q=B.pega('D',V(Math.cos(b*.38),-Math.sin(b*.38),.12),V(-.08,.10,-1)).q;aberto[0]=.95*(1-S.oi)+.04;aberto[1]=.8*(1-S.oi)-.15*S.oi}
    else{const u=DUR-festa,g=(x)=>ss(u,x,x+.16)*(1-ss(u,x+.24,x+.52)),b=Math.max(g(.30),g(.86)*.9),sobe=1-b;P=O.clone().add(V(-.13-.05*b,-.14+.40*sobe,.27+.05*b));dobra=V(-.8,-1,-.35);const pv=window.__punho||PUNHO_;q=B.pega('D',V(...pv[0]),V(...pv[1])).q;aberto[0]=pv[2];aberto[1]=pv[3];aberto[2]=pv[4]}
    B.alcanca('bracoD','anteD','maoD',P,dobra,TR);B.poe('maoD',q);const f=guarda('D');['braco','ante','mao'].forEach((n,i)=>B.R[n+'D'].quaternion.copy(a[i]).slerp(f[i],S[k]));B.fecha('D',...aberto)}
    festa=Math.max(0,festa-dt);oi=Math.max(0,oi-dt)}
  function animar(t,balanco,curva,alvo){
    const dt=lim(t-tA,0,.1);tA=t;some();raiz.position.y=chao;raiz.updateMatrixWorld(true);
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
    const ciclo=2*H/3.6/raiz.scale.x,duty=.44,pas=ciclo*duty/2,c=Math.cos(fase),s=Math.sin(fase);
    const fu=DUR-festa,soco=festa>0?Math.max(ss(fu,.30,.46)*(1-ss(fu,.54,.82)),ss(fu,.86,1.02)*(1-ss(fu,1.10,1.38))):0;
    const lean=.07*soco+.13*an+A*mix(.20,-.33,p)+a*.16-.20*lanca-.10*mira+.10*sent+resp*.008;
    const dx=an*s*.028-S.yaw*.07,dz=A*mix(.10,-.22,p)+a*.05-.07*lanca,dy=an*(-.105+.035*Math.cos(2*fase+.5))-A*(.05+.09*p)-a*.03-.51*sent+resp*.004-.04*Math.abs(lanca)+tr*.004-.045*soco,tz=.10*w-.30*Math.max(0,lanca)+.12*Math.max(0,-lanca);
    const q=B.R.quadril;q.position.copy(B.rep('quadril')).add(V(dx,dy,dz));q.quaternion.copy(E(lean*.5*(1-sent*.8),-.14*c*an+S.yaw*.35+tz*.4,-.035*s*an));
    B.R.coluna.quaternion.copy(E(lean*.5,.10*c*an+S.yaw*.3+tz*.3,.03*s*an));B.R.peito.quaternion.copy(E(lean*.5+tr*.012,.17*c*an+S.yaw*.35+tz*.3,.025*s*an));
    B.R.cabeca.quaternion.copy(E(-lean*1.2+.06*w+.03*Math.sin(t*.9)*.6-.05*an-.10*mostra,-.12*c*an-tz*.8+S.yaw*.25+.05*Math.sin(t*.55)*(1-w),-.02*s*an));B.base0();
    // ---- pernas
    for(const l_ of['E','D']){const r=l_==='E'?1:-1,f=((fase/(2*H)+(r>0?0:.5))%1+1)%1;let z,y=AY,g=0,d=0;
      if(f<duty){const u=f/duty;z=pas*(1-2*u);g=-.22*(1-ss(u,0,.16))+.70*ss(u,.55,1);d=-.55*ss(u,.6,1)}else{const u=(f-duty)/(1-duty),e=u*u*(3-2*u);z=pas*(-1+2*e);y+=.24*Math.sin(H*u)**1.1*(1-.35*u);g=mix(.70,-.22,ss(u,0,.8));d=-.55*(1-ss(u,0,.25))}
      y+=g>0?.17*Math.sin(g):.09*Math.sin(-g);
      const px=r*mix(mix(.165,.225,A),.19,sent),pz=mix(r*.055,r*(r>0?.34:.30),A)+sent*(.50-r*.055)+(r>0?.16:-.10)*Math.min(1,Math.abs(lanca)),muda=4*w*(1-w)*.04;
      const X=mix(px,r*.150,an),Y=mix(AY+muda,y,an),Z=mix(pz,z,an),cal=(r<0?.16*(1-p)*A+.35*Math.max(0,-lanca):0)*(1-an);
      const T=V(X,Y+.17*Math.sin(cal),Z+AZ);B.alcanca('coxa'+l_,'perna'+l_,'pe'+l_,T,V(r*(.10+.25*A),0,1),FR);B.poe('pe'+l_,E(g*an+cal,r*mix(.12,.30,A),0));B.R['ponta'+l_].quaternion.copy(E(d*an-cal,0,0))}
    // ---- braços soltos: balançam ao contrário das pernas
    vai('mao',varaVe?1:0,dt,12);const m=S.mao,solto={};
    for(const l_ of['E','D']){const r=l_==='E'?1:-1,k=Math.cos(fase+(r>0?H:0))*an;B.poe('braco'+l_,E(lean*.6,-.13*c*an,0).multiply(E(-k*.48+.02-sent*.45,0,r*-.02)));B.R['ante'+l_].quaternion.copy(E(-.16-.62*an-.30*Math.max(0,k)-sent*.75,0,-r*(.06+.10*an)));B.R['mao'+l_].quaternion.copy(E(0,0,0));B.fecha(l_,.45,.25);solto[l_]=guarda(l_)}
    if(!vara||m<.01){gestos(t,dt);return}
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
    gestos(t,dt);
  }
  let festa=0,oi=0;const DUR=1.55;
  return {raiz,ponta,boneco:B,vestir(r){velho.vestir(r);some()},coberto(){},noite(v){velho.noite(v)},
    sentar(v){sent=v;velho.sentar(v)},cadeirinha:(...x)=>velho.cadeirinha(...x),
    aprumar(){for(const k of Object.values(B.R))k.quaternion.identity();B.R.quadril.position.copy(B.rep('quadril'))},
    lancar(x,y,z){gA=x;gV=y;gP=z},recolhendo(v){rec=v},andar(f,k,y){fase=f;anda=k;chao=y;velho.andar(f,k,y)},luta(v){L=v},comemora(){festa=DUR},acena(){oi=1.8},
    get aVara(){return vara?.grupo},get cabeca(){return B.R.cabeca},mostrarVara(v){varaVe=v;if(vara)vara.grupo.visible=v},
    vara(i,pin,grau=0){const q=`${i}:${pin}:${grau}`;if(q===qual)return;qual=q;if(vara){cena.remove(vara.grupo);vara.descartar()}vara=criarVara(i,pin,grau);tipo=MAQ[i];if(grau>1&&tipo==='roda')tipo='molinete';vara.grupo.visible=varaVe;cena.add(vara.grupo)},animar};
}
