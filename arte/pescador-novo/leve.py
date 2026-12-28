import sys,io,time,cv2,xatlas,fast_simplification as fs
from malha import *;from glb import grava
Z=2.5;alvo=int(sys.argv[1]);T=int(sys.argv[2]);out=sys.argv[3]
P,F=malha(.0065);L.campo  # malha base
# descarta casquinhas internas pequenas
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
n=len(P);k,c=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False);q=np.bincount(c[F[:,0]],minlength=k);F=F[q[c[F[:,0]]]>120]
# cabeça e mãos recebem mais triângulos: aumenta antes de reduzir
E=P.copy();
def peso(P):
    y=P[:,1];return np.where((y>1.98)&(P[:,2]>-.05),1.7,np.where(y>1.98,1.25,1.))
w=peso(P);E=np.array(P);E[:,1]=np.where(P[:,1]>1.98,1.98+(P[:,1]-1.98)*Z,P[:,1]);m=P[:,1]>1.98;E[m,0]*=1+(Z-1)*np.clip((P[m,1]-1.98)/.08,0,1);E[m,2]*=1+(Z-1)*np.clip((P[m,1]-1.98)/.08,0,1)
S,G=fs.simplify(E.astype('f4'),F.astype('i4'),target_count=alvo,agg=4);S=np.array(S)
m=S[:,1]>1.98;y=1.98+(S[:,1]-1.98)/Z;kf=1+(Z-1)*np.clip((y-1.98)/.08,0,1);SE=S.copy();S[m,1]=y[m];S[m,0]/=kf[m];S[m,2]/=kf[m]
S,N,_=pinta(S);t=time.time()
mp,ix,uv=xatlas.parametrize(SE.astype('f4'),G.astype('u4'));print('tri',len(ix),'vert',len(mp),'uv',round(time.time()-t),'s',flush=True)
A=xatlas.Atlas();A.add_mesh(SE.astype('f4'),G.astype('u4'));po=xatlas.PackOptions();po.resolution=T;po.padding=3;po.bilinear=True;A.generate(pack_options=po);mp,ix,uv=A[0]
if A.atlas_count>1: print('atlas',A.atlas_count)
V=S[mp];VN=N[mp]
# assa a textura: cada ponto da imagem pergunta a cor direto à escultura
SS=2;R=T*SS;pos=np.zeros((R,R,3),'f4');msk=np.zeros((R,R),'u1')
import numba as nb
@nb.njit
def rast(U,ix,V,pos,msk,R):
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
                    pos[j,i]=u*V[a]+v*V[b]+w*V[c];msk[j,i]=2 if dn else 1
rast(uv.astype('f8'),ix.astype('i8'),V.astype('f8'),pos,msk,R)
i=msk>0;C=np.zeros((R,R,3),'f4');_,_,cc=pinta(pos[i]);C[i]=cc
W=cv2.resize(i.astype('f4'),(T,T),interpolation=cv2.INTER_AREA);C=cv2.resize(C,(T,T),interpolation=cv2.INTER_AREA)/np.maximum(W,1e-4)[...,None]
srgb=np.where(C<=.0031308,C*12.92,1.055*np.clip(C,1e-6,1)**(1/2.4)-.055);im=(np.clip(srgb,0,1)*255+.5).astype('u1')
# sangra a borda
fal=(W<.02).astype('u1');im=cv2.inpaint(im,cv2.dilate(fal,None)*0+fal,3,cv2.INPAINT_TELEA) if T<=1024 else im
jpg=cv2.imencode('.jpg',im[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,84])[1].tobytes()
cv2.imwrite(out+'.png',im[...,::-1]);grava(out+'.glb',V,VN,ix,UV=uv,img=jpg)
print(out,'tri',len(ix),'vert',len(V),'textura KB',len(jpg)//1024,'malha KB (compacta)',(len(V)*(6+3+4)+len(ix)*6)//1024)
