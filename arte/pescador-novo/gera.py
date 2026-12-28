# gera.py saida: corpo com ossos (rosto limpo, corpo, braços) + peças da cabeça (cabelos, barbas, boné), com texturas neutras
import sys,json,struct,time,cv2,xatlas,fast_simplification as fs,numba as nb,ossos
from malha import *
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
out=sys.argv[1];I=ctypes.c_int;L.grupo.argtypes=[I]*6;L.material.argtypes=[I,fp,np.ctypeslib.ndpointer(np.uint8,flags='C')]
CAB=['curto','longo','chanel','rabo','coque','trancas','black','raspado','blackchapeu'];BAR=['cheia','curta','cavanhaque','bigode']
def limpa(F,n,m=150):
    k,c=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False);q=np.bincount(c[F[:,0]],minlength=k);return F[q[c[F[:,0]]]>m]
class Peca:
    def __init__(s,nome,g,som,b,c,h,lo,hi,alvo,olho=0,peso=1.,corte=None,ch=0,mi=150,fe=0):
        s.nome,s.g=nome,(g,som,b,c,ch,fe);s.peso=peso;L.grupo(*s.g);P,F=malha(h,lo,hi);F=limpa(F,len(P),mi)
        if corte is not None: F=F[~corte(P[F].mean(1))]
        if olho:
            S,G=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=alvo*3,agg=3);cen=S[G].mean(1);x,y,z=np.abs(cen[:,0]),cen[:,1],cen[:,2]
            ro=(x<.185)&(y>2.315)&(y<2.44)&(z>.12)|(x<.125)&(y>2.135)&(y<2.235)&(z>.15);r2=(x<.205)&(y>2.292)&(y<2.462)&(z>.10)|(x<.145)&(y>2.115)&(y<2.255)&(z>.13)
            def sub(m,al):
                g=G[m];u,i=np.unique(g,return_inverse=True);i=i.reshape(-1,3);return fs.simplify(S[u].astype('f4'),i.astype('i4'),target_count=al,agg=7) if al<m.sum() else (S[u],i)
            a=sub(r2,int(r2.sum()*.75));b=sub(~ro,alvo-int(r2.sum()*.75));S=np.r_[np.array(a[0]),np.array(b[0])];G=np.r_[np.array(a[1]),np.array(b[1])+len(a[0])]
        else: S,G=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=alvo,agg=4)
        s.V,s.N,_=pinta(np.array(S,'f4'));s.F=np.array(G);print(s.nome,len(s.F),flush=True)
@nb.njit
def rast(U,ix,V,pos,msk,R,dono,g):
    for a,b,c in ix:
        x0,y0=U[a]*R;x1,y1=U[b]*R;x2,y2=U[c]*R;D=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        if abs(D)<1e-9: continue
        for j in range(max(0,int(min(y0,y1,y2)-1.5)),min(R,int(max(y0,y1,y2)+2.5))):
            for i in range(max(0,int(min(x0,x1,x2)-1.5)),min(R,int(max(x0,x1,x2)+2.5))):
                px=i+.5;py=j+.5;u=((y1-y2)*(px-x2)+(x2-x1)*(py-y2))/D;v=((y2-y0)*(px-x2)+(x0-x2)*(py-y2))/D;w=1-u-v
                dn=u>=0 and v>=0 and w>=0
                if dn or (u>-.6 and v>-.6 and w>-.6 and msk[j,i]==0):
                    if not dn:
                        u=max(u,0);v=max(v,0);w=max(w,0);s=u+v+w;u/=s;v/=s;w/=s
                    pos[j,i]=u*V[a]+v*V[b]+w*V[c];msk[j,i]=2 if dn else 1;dono[j,i]=g
def assa(ps,T,q=86,gray=False):
    A=xatlas.Atlas()
    for k,p in enumerate(ps):A.add_mesh((p.V*p.peso).astype('f4'),p.F.astype('u4'))
    po=xatlas.PackOptions();po.resolution=T;po.padding=3;po.bilinear=True;A.generate(pack_options=po);assert A.atlas_count==1,A.atlas_count
    R=T*2;pos=np.zeros((R,R,3),'f4');msk=np.zeros((R,R),'u1');dono=np.zeros((R,R),'u1')
    for k,p in enumerate(ps):
        mp,p.ix,p.uv=A[k];p.v=p.V[mp];p.n=p.N[mp];rast(p.uv.astype('f8'),p.ix.astype('i8'),p.v.astype('f8'),pos,msk,R,dono,k+1)
    C=np.zeros((R,R,3),'f4');M=np.zeros((R,R,6),'f4')
    for k,p in enumerate(ps):
        q_=(msk>0)&(dono==k+1);L.grupo(*p.g);PP=np.ascontiguousarray(pos[q_],np.float32);m=np.zeros(len(PP),'u1');L.material(len(PP),PP,m);M[q_]=m[:,None]==np.arange(1,7);C[q_]=pinta(PP)[2]
    i=(msk>0).astype('f4');W=cv2.resize(i,(T,T),interpolation=cv2.INTER_AREA);red=lambda a:cv2.resize(a,(T,T),interpolation=cv2.INTER_AREA)/np.maximum(W,1e-4)[...,None]
    C=red(C);M=np.dstack([red(M[...,:3]),red(M[...,3:])]);C=np.where(C<=.0031308,C*12.92,1.055*np.clip(C,1e-6,1)**(1/2.4)-.055);im=(np.clip(C,0,1)*255+.5).astype('u1');fal=(W<.02).astype('u1');im=cv2.inpaint(im,fal,3,cv2.INPAINT_TELEA)
    im=im[...,::-1] if not gray else cv2.cvtColor(im,cv2.COLOR_RGB2GRAY);jpg=cv2.imencode('.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,q])[1].tobytes()
    ms=(M.clip(0,1)*15+.5).astype('u1')*17;fm=fal.copy();k3=np.ones((3,3),'u1')
    for _ in range(4):
        d=np.dstack([cv2.dilate(ms[...,a:a+3]*(1-fm)[...,None],k3) for a in(0,3)]);ms=np.where(fm[...,None]>0,d,ms);fm=(ms.max(-1)==0).astype('u1')&fm
    png=lambda a:cv2.imencode('.png',a[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,9])[1].tobytes();return jpg,png(ms[...,:3]),png(ms[...,3:])
def grava(nome,H,partes):
    c=json.dumps(H).encode();c+=b' '*(-len(c)%4);S=struct.pack('<I',len(c))+c
    for a in partes:S+=a.tobytes();S+=b'\0'*(-len(S)%4)
    open(nome,'wb').write(S);print(nome,len(S)//1024,'KB',flush=True)
q16=lambda P:(P*10000).round().astype('<i2');uv16=lambda U:(U.clip(0,1)*65535).round().astype('<u2');n8=lambda N:(N.clip(-1,1)*127).round().astype('i1')
if __name__=='__main__':
    so=sys.argv[2:] # nomes para gerar só o que mudou
    if not so or 'corpo' in so:
        ps=[Peca('rosto',1,17,0,0,.0045,(-.40,1.92,-.38),(.40,2.80,.45),9500,1,1.9),Peca('corpo',16,21,0,0,.0065,(-.60,-.01,-.42),(.60,2.25,.60),13800),Peca('bracos',32,32,0,0,.0055,(-.80,.70,-.30),(.80,2.10,.40),7400),Peca('rostoela',1,17,0,0,.0045,(-.40,1.92,-.38),(.40,2.80,.45),11500,1,2.2,fe=1)]
        jpg,m1,m2=assa(ps,1152);n=np.cumsum([0]+[len(p.v) for p in ps]);V=np.concatenate([p.v for p in ps]);X=np.concatenate([p.ix+n[k] for k,p in enumerate(ps)]);g=np.concatenate([np.full(len(p.v),k+1) for k,p in enumerate(ps)]);o,w=ossos.pesos(V,np.where(g==4,1,g))
        w=np.floor(w*255).astype(int);w[:,0]+=255-w.sum(1);grava(out+'-corpo.bin',dict(nv=len(V),nt=len(X),ossos=ossos.OSSOS,mao=ossos.MAO.tolist(),compacto=1,partes=[[p.nome,len(p.v),len(p.ix)] for p in ps]),(q16(V),X.astype('<u2'),uv16(np.concatenate([p.uv for p in ps])),n8(np.concatenate([p.n for p in ps])),w.astype('u1'),o.astype('u1')))
        for nm,b in((".jpg",jpg),("-pecas.png",m1),("-pecas2.png",m2)):open(out+'-corpo'+nm,'wb').write(b);print(nm,len(b)//1024,'KB')
    CE=np.array(ossos.OSSOS[3]['pos'],'f4')
    def solta(nome,ps,T,gray,q=86,masc=False):
        jpg,m1,_=assa(ps,T,q,gray)
        if masc: open(f'{out}-{nome}-pecas.png','wb').write(m1);print('mascara',len(m1)//1024,'KB')
        H=dict(pecas=[dict(nome=p.nome,nv=len(p.v),nt=len(p.ix),osso=getattr(p,'osso','cabeca')) for p in ps]);A=[]
        for p in ps:A+=[q16(p.v-np.array(next(o['pos'] for o in ossos.OSSOS if o['nome']==getattr(p,'osso','cabeca')),'f4')),p.ix.astype('<u2'),uv16(p.uv),n8(p.n)]
        grava(f'{out}-{nome}.bin',H,A);open(f'{out}-{nome}.jpg','wb').write(jpg);print(len(jpg)//1024,'KB textura')
    if not so or 'pelos' in so:
        al=[3000,3200,2900,3000,2900,3400,3400,1100,2400];ps=[Peca('cabelo-'+n,8,9,0,k,.0055,(-.46,1.70,-.62),(.46,2.95,.45),al[k],peso=.8 if n in('raspado',) else 1.) for k,n in enumerate(CAB)]
        ps+=[Peca('barba-'+n,4,5,k,0,.0045,(-.34,1.88,-.10),(.34,2.52,.42),[2800,2600,1500,800][k]) for k,n in enumerate(BAR)];solta('pelos',ps,1024,True,82)
    CH=[('bone',3600),('viseira',1900),('palha',2600),('bandana',1700),('pescador',2700),('gorro',2700),('flores',3600),('pantaneiro',2600),('capitao',2800),('folha',2800),('natal',2200),('junina',3500),('festa',1900),('carnaval',2900),('coelho',2100),('helice',2300),('bruxa',2600),('ipe',3600),('pas',400)]
    if not so or 'chapeus' in so:
        AC=[Peca('acess-'+n,2,m,0,0,h,lo,hi,t,ch=20+k,peso=w,mi=30) for k,(n,m,h,lo,hi,t,w) in enumerate([('oculos',3,.004,(-.34,2.28,-.14),(.34,2.47,.34),1100,1.3),('polarizado',3,.004,(-.34,2.28,-.14),(.34,2.47,.34),1000,1.3),('colar',18,.004,(-.20,1.52,-.06),(.20,2.02,.42),1300,1.),('mochila',18,.0055,(-.42,1.24,-.60),(.42,2.10,.32),2600,1.05),('remo',18,.005,(-.46,.82,-.50),(.56,2.46,.40),1100,.9)])]
        for p in AC[2:]:p.osso='peito'
        solta('chapeus',[Peca('chapeu-'+n,2,3,0,0,.0045 if n=='bone' else .0055,(-.64,2.28,-.68),(.64,3.30,.68),t,ch=k,peso={'pas':.8,'bone':2.1,'capitao':1.1}.get(n,1.),mi=40) for k,(n,t) in enumerate(CH)]+AC,1024,False,84,True)
