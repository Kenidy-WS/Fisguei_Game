import sys,io,time,cv2,xatlas,fast_simplification as fs
from malha import *;from glb import grava
Z=2.5;alvo=int(sys.argv[1]);T=int(sys.argv[2]);out=sys.argv[3]
L.grupo.argtypes=[ctypes.c_int]
def limpa(F,n):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    k,c=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False);q=np.bincount(c[F[:,0]],minlength=k);return F[q[c[F[:,0]]]>150]
def parte(g,h,lo,hi,alvo,olho):
    L.grupo(g);P,F=malha(h,lo,hi);F=limpa(F,len(P));E=P.copy()
    # olhos esticados para fora: a redução gasta mais triângulos ali
    def z(P): return 1+olho*np.exp(-(((np.abs(P[:,0])-.10)/.075)**2+((P[:,1]-2.38)/.055)**2))*(P[:,2]>.1)
    if olho: # reduz em duas zonas: rosto fino e resto
        S,G=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=alvo*3,agg=3);cen=S[G].mean(1);ro=(np.abs(cen[:,0])<.185)&(cen[:,1]>2.315)&(cen[:,1]<2.44)&(cen[:,2]>.12)
        import scipy.spatial as sp
        # fora do rosto reduz; dentro mantém metade. a costura fica presa porque é borda das duas partes
        def sub(m,al):
            g=G[m];u,i=np.unique(g,return_inverse=True);return fs.simplify(S[u].astype('f4'),i.reshape(-1,3).astype('i4'),target_count=al,agg=7) if al<m.sum() else (S[u],i.reshape(-1,3))
        ro2=(np.abs(cen[:,0])<.205)&(cen[:,1]>2.292)&(cen[:,1]<2.462)&(cen[:,2]>.10);a=sub(ro2,int(ro2.sum()));b=sub(~ro,alvo-int(ro2.sum()));print('rosto',ro.sum(),flush=True)
        Sa,Ga=map(np.array,a);Sb,Gb=map(np.array,b);print(len(Ga),len(Gb))
        S=np.r_[Sa,Sb];G=np.r_[Ga,Gb+len(Sa)];fix=None
    else: S,G=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=alvo,agg=4);fix=None
    S=np.array(S,'f4');Q,N,_=pinta(S)
    if fix is not None: Q[fix]=S[fix]
    return Q,N,np.array(G)
A1=parte(1,.0045,(-.40,1.92,-.38),(.40,2.90,.58),int(alvo*.42),1);A2=parte(2,.0065,(-.60,-.01,-.42),(.60,2.25,.60),int(alvo*.38),0);A3=parte(3,.0055,(-.80,.70,-.30),(.80,2.10,.40),int(alvo*.20),0);L.grupo(0)
S=np.r_[A1[0],A2[0],A3[0]];N=np.r_[A1[1],A2[1],A3[1]];n1,n2=len(A1[0]),len(A1[0])+len(A2[0]);G=np.r_[A1[2],A2[2]+n1,A3[2]+n2];SE=S.copy();SE[:n1]=S[:n1]*1.75+np.array([0,5,0]);SE[n2:,2]+=3
t=time.time()
mp,ix,uv=xatlas.parametrize(SE.astype('f4'),G.astype('u4'));print('tri',len(ix),'vert',len(mp),'uv',round(time.time()-t),'s',flush=True)
A=xatlas.Atlas();A.add_mesh(SE.astype('f4'),G.astype('u4'));po=xatlas.PackOptions();po.resolution=T;po.padding=3;po.bilinear=True;A.generate(pack_options=po);mp,ix,uv=A[0]
if A.atlas_count>1: print('atlas',A.atlas_count)
V=S[mp];VN=N[mp]
# assa a textura: cada ponto da imagem pergunta a cor direto à escultura
SS=2;R=T*SS;pos=np.zeros((R,R,3),'f4');msk=np.zeros((R,R),'u1')
import numba as nb
@nb.njit
def rast(U,ix,V,pos,msk,R,dono,gv):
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
                    pos[j,i]=u*V[a]+v*V[b]+w*V[c];msk[j,i]=2 if dn else 1;dono[j,i]=gv[a]
dono=np.zeros((R,R),'u1');rast(uv.astype('f8'),ix.astype('i8'),V.astype('f8'),pos,msk,R,dono,np.where(mp<n1,1,np.where(mp<n2,2,3)).astype('u1'))
i=msk>0;C=np.zeros((R,R,3),'f4')
MA=np.zeros((R,R,3),'f4');L.material.argtypes=[ctypes.c_int,fp,np.ctypeslib.ndpointer(np.uint8,flags='C')]
for g in (1,2,3):
    q=i&(dono==g);L.grupo(g);PP=np.ascontiguousarray(pos[q],np.float32);mm=np.zeros(len(PP),'u1');L.material(len(PP),PP,mm);MA[q]=(mm[:,None]==np.array([1,2,3])).astype('f4');C[q]=pinta(pos[q])[2]
L.grupo(0)
W=cv2.resize(i.astype('f4'),(T,T),interpolation=cv2.INTER_AREA);C=cv2.resize(C,(T,T),interpolation=cv2.INTER_AREA)/np.maximum(W,1e-4)[...,None]
MA=cv2.resize(MA,(T,T),interpolation=cv2.INTER_AREA)/np.maximum(W,1e-4)[...,None]
srgb=np.where(C<=.0031308,C*12.92,1.055*np.clip(C,1e-6,1)**(1/2.4)-.055);im=(np.clip(srgb,0,1)*255+.5).astype('u1')
# sangra a borda
fal=(W<.02).astype('u1');im=cv2.inpaint(im,cv2.dilate(fal,None)*0+fal,3,cv2.INPAINT_TELEA) if T<=1024 else im
ms=(MA.clip(0,1)*15+.5).astype('u1')*17;fm=(W<.02).astype('u1');k3=np.ones((3,3),'u1')
for _ in range(4):
    d=cv2.dilate(ms*(1-fm)[...,None],k3);ms=np.where(fm[...,None]>0,d,ms);fm=(ms.max(-1)==0).astype('u1')&fm
open(out+'-pecas.png','wb').write(cv2.imencode('.png',ms[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,9])[1].tobytes())
jpg=cv2.imencode('.jpg',im[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,86])[1].tobytes()
cv2.imwrite(out+'.png',im[...,::-1]);grava(out+'.glb',V,VN,ix,UV=uv,img=jpg)
print(out,'tri',len(ix),'vert',len(V),'textura KB',len(jpg)//1024,'malha KB (compacta)',(len(V)*(6+3+4)+len(ix)*6)//1024)

import ossos;si,sw=ossos.pesos(V,np.where(mp<n1,1,np.where(mp<n2,2,3)));import json,struct
cab=json.dumps(dict(nv=len(V),nt=len(ix),ossos=ossos.OSSOS,mao=ossos.MAO.tolist())).encode();cab+=b' '*(-len(cab)%4)
open(out+'.bin','wb').write(struct.pack('<I',len(cab))+cab+V.astype('<f4').tobytes()+VN.astype('<f4').tobytes()+uv.astype('<f4').tobytes()+sw.astype('<f4').tobytes()+si.astype('<u2').tobytes()+ix.astype('<u4').tobytes());open(out+'.jpg','wb').write(jpg)
