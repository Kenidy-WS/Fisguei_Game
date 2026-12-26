# filma2.py arte|inicio pasta regiao hora quadros_laco quadros_entrada
import sys;sys.path.insert(0,'/home/claude/m')
from estudio import *
import os,time
modo,pasta,reg,hora,N,M=sys.argv[1:7];N=int(N);M=int(M);W,H=786,1704;D=f'/home/claude/m/tela/{pasta}';os.makedirs(D,exist_ok=True)
g=lambda d,n:open(f'{D}/{n}','wb').write(base64.b64decode(d.split(',')[1]))
BASE="""([w,h,c])=>{const F=__fisguei,P=F.pescador.raiz.position,k=window.__k=F.camera.clone();k.clearViewOffset();const [x,y,z,ax,ay,az,fov]=c;k.fov=fov;k.aspect=w/h;k.position.set(P.x+x,y,P.z+z);k.lookAt(P.x+ax,ay,P.z+az);k.updateProjectionMatrix();k.updateMatrixWorld(true);
 F.renderer.setPixelRatio(1);window.__foto=()=>{const R=F.renderer;R.setSize(w,h,false);k.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.render(F.cena,k);return R.domElement.toDataURL('image/jpeg',.94)}}"""
with sync_playwright() as p:
    b,q=cena(p,reg,hora);q.evaluate("window.__semDesenho=2");q.evaluate("for(let i=0;i<30;i++)__passo(1/24)")
    if modo=='arte':
        q.evaluate(BASE,[W,H,[-2.2,1.05,1,-10.2,2.55,-18,42]])
        q.evaluate("""()=>{const F=__fisguei,T=F.THREE,k=__k,V=(x,y,z)=>new T.Vector3(x,y,z);
          F.cena.traverse(o=>{const u=o.material?.uniforms;if(u?.poente&&u.nuvemCor){window.__ceu=u;}});
          const dir=V(0,0,-1).applyQuaternion(k.quaternion);dir.y=0;dir.normalize();const lad=V(-dir.z,0,dir.x),base=k.position.clone().addScaledVector(dir,7.2).addScaledVector(lad,.22);base.y=-.16;
          const fx=__peixe3D('dourado');F.cena.add(fx.grupo);fx.grupo.scale.setScalar(.92);
          const gota=new T.MeshLambertMaterial({color:'#ffe9d2',emissive:'#8a6a68'}),gs=[];for(let i=0;i<46;i++){const m=new T.Mesh(new T.SphereGeometry(1,10,8),gota);F.cena.add(m);gs.push([m,i%2,Math.random()*6.283,.3+Math.random()*.75,1.4+Math.random()*2.1,.010+Math.random()*.018])}
          const an=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.RingGeometry(.93,1,60),new T.MeshBasicMaterial({color:'#fff1de',transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;F.cena.add(m);an.push(m)}
          const av=[];const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.5,.5,1.05,.12);s.quadraticCurveTo(.5,.28,0,-.1);for(let i=0;i<7;i++){const g=new T.Group();for(const l of[-1,1]){const m=new T.Mesh(new T.ShapeGeometry(s,10),new T.MeshBasicMaterial({color:'#5a3f5c',side:2,fog:false}));m.scale.x=l;g.add(m)}g.scale.setScalar(.30);F.cena.add(g);av.push(g)}
          const A=.22,B=.50; // salto entre A e B do laço
          window.__anima=(t)=>{F.pescador.raiz.visible=false;const u=(t-A)/(B-A),ok=u>-.06&&u<1.06,x=(u-.5)*1.7;fx.grupo.visible=ok;if(ok){fx.rabo(t*16,1.3);const y=1.5*4*u*(1-u)-.12;fx.grupo.position.copy(base).addScaledVector(lad,x);fx.grupo.position.y=base.y+y;const inc=Math.atan2(1.5*4*(1-2*u)/1.7,1);fx.grupo.rotation.set(Math.sin(u*5)*.35,Math.atan2(-lad.z,lad.x)+.12,inc*.86,'YZX')}
            for(const [m,l,f,v,vy,r] of gs){const d=t-(l?B:A),s=d*5;m.visible=s>0&&s<.95;if(!m.visible)continue;m.position.copy(base).addScaledVector(lad,(l?0.85:-0.85)+Math.cos(f)*v*s*.8);m.position.addScaledVector(dir,Math.sin(f)*v*s*.7);m.position.y=base.y+vy*s-4.2*s*s;m.visible=m.position.y>base.y;m.scale.setScalar(r)}
            an.forEach((m,i)=>{const l=i>2,d=(t-(l?B:A))*5-(i%3)*.28,o=d/2.1;m.visible=o>0&&o<1;m.position.copy(base).addScaledVector(lad,l?0.85:-0.85);m.position.y=base.y+.03;m.scale.setScalar(.12+o*1.5);m.material.opacity=(1-o)*.75});
            av.forEach((g,i)=>{const fl=Math.abs(i-3);g.position.copy(k.position).addScaledVector(dir,22).addScaledVector(lad,-7.5+t*15*1+(i-3)*.72);g.position.y=k.position.y+5.0-fl*.36+Math.sin(t*6.283*2+i)*.05;g.quaternion.copy(k.quaternion);const w=Math.sin(t*6.283*9+i*.9);g.children.forEach((m,l)=>m.rotation.set(0,0,(l?1:-1)*w*.38))})};}""")
        print(q.evaluate("Object.fromEntries(Object.entries(window.__ceu).map(([a,b])=>[a,b.value?.getHexString?b.value.getHexString():b.value]))"))
        q.evaluate("""()=>{const u=window.__ceu;for(const [a,b] of Object.entries(u)){if(!b.value?.getHexString)continue;const h={h:0,s:0,l:0};if(/nuvem/i.test(a))continue;b.value.getHSL(h);b.value.setHSL(h.h,Math.min(1,h.s*1.35+.08),h.l*.93)}}""")
    else:
        q.evaluate(BASE,[W,H,{'lago':[11.2,1.6,6.5,.95,1.98,0,36],'pantanal':[4.5,1.6,12,.95,1.98,0,36],'jauru':[7,1.6,11,.95,1.98,0,36]}.get(reg,[9.5,1.6,8.8,.95,1.98,0,36])]);q.evaluate('__k.near=5.45;__k.updateProjectionMatrix()');q.add_script_tag(path='/home/claude/m/tela/placa.js');q.evaluate("montarPlaca()")
        q.evaluate("window.__anima=(t,n)=>{const a=__placa.ave,o=Math.max(0,Math.sin(n/N_*6.283*2));a.rotation.y=-2.15+.42*o*o*(3-2*o);a.rotation.z=Math.sin(n/6)*.012}".replace('N_',str(N)))
    t0=time.time()
    lista=range(N+24) if N>8 else ([int(v*120) for v in (.05,.3,.36,.44,.55)] if modo=='arte' else [0])
    for i in lista:
        g(q.evaluate("([t,n,s])=>{for(let i=0;i<s;i++)__passo(1/24);__anima(t,n);return __foto()}",[(i/(N if N>8 else 120))%1,i,1]),f'{i:03d}.jpg')
    if modo=='inicio':
        g(q.evaluate("([w,h])=>{__foto();return soTabua(w,h)}",[W,H]),'tabua.png')
        if M:
            q.evaluate("()=>{document.querySelector('.jogar').click();const k=__k;window.__de={p:k.position.clone(),q:k.quaternion.clone(),f:k.fov}}")
            for i in range(M):
                g(q.evaluate("""([i,m,w,h])=>{__passo(1/24);const F=__fisguei,C=F.camera,k=__k,D=__de,u=Math.min(1,(i+1)/(m-6)),e=u*u*(3-2*u);C.updateMatrixWorld();k.position.lerpVectors(D.p,C.position,e);k.quaternion.slerpQuaternions(D.q,C.quaternion,e);k.fov=D.f+(C.fov-D.f)*e;if(C.view&&C.view.enabled){const v=C.view;k.setViewOffset(w,h,v.offsetX/v.fullWidth*w*e,v.offsetY/v.fullHeight*h*e,w,h)}k.near=5.45+(C.near-5.45)*Math.min(1,i/10);k.updateProjectionMatrix();__placa.grupo.position.y-=.012+i*.004;__placa.grupo.visible=i<16;return __foto()}""",[i,M,W,H]),f'e{i:03d}.jpg')
            q.evaluate("()=>{document.querySelector('#folha .fechar')?.click();const F=__fisguei;__placa.grupo.visible=false;window.__semDesenho=false;F.renderer.setPixelRatio(2);F.renderer.setSize(393,852,false);window.dispatchEvent(new Event('resize'))}");q.wait_for_timeout(2500);q.evaluate("document.querySelector('#folha .fechar')?.click()");q.wait_for_timeout(1500);q.screenshot(path=f'{D}/jogo.png',timeout=120000)
    print(modo,reg,q.er,round(time.time()-t0));b.close()
