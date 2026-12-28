import numpy as np
A=np.array;OMB=A([.338,1.850,-.01]);COT=A([.488,1.475,-.030]);PUL=A([.548,1.130,.055]);n=lambda v:v/np.linalg.norm(v)
Y=n(COT-PUL);z=A([-.62,0,1.]);Z=n(z-Y*(z@Y));X=np.cross(Y,Z);MAO=A([X,Y,Z]);EM=1.2 # dorso, para o braço, polegar
loc=lambda x,y,z:PUL+(X*x-Y*y+Z*z)*EM   # y cresce para os dedos
B=[('quadril',None,[0,1.17,0]),('coluna','quadril',[0,1.32,-.02]),('peito','coluna',[0,1.58,-.03]),('cabeca','peito',[0,2.04,-.03])]
for s,q in((1,'E'),(-1,'D')): # E: lado +x (esquerda dele)
    m=lambda v:(A(v)*A([s,1,1])).tolist()
    B+=[('braco'+q,'peito',m(OMB)),('ante'+q,'braco'+q,m(COT)),('mao'+q,'ante'+q,m(PUL)),('dedoA'+q,'mao'+q,m(loc(.004,.150,0))),('dedoB'+q,'dedoA'+q,m(loc(-.006,.198,0))),('polegar'+q,'mao'+q,m(loc(-.014,.050,.066))),
        ('coxa'+q,'quadril',m([.158,1.12,-.005])),('perna'+q,'coxa'+q,m([.190,.695,.005])),('pe'+q,'perna'+q,m([.205,.225,-.030])),('ponta'+q,'pe'+q,m([.215,.060,.200]))]
nomes=[b[0] for b in B];OSSOS=[dict(nome=a,pai=nomes.index(p) if p else -1,pos=[round(float(v),5) for v in q]) for a,p,q in B]
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def pesos(V,g):
    W=np.zeros((len(V),len(nomes)));I=nomes.index;x,y,zz=V.T
    # cabeça: tudo na cabeça, pescoço divide com o peito
    k=g==1;w=ss(1.96,2.12,y)*np.where(np.hypot(x,zz+.03)<.16,1,1.);w=np.where((zz>.10)|(y>2.15),1,w);W[k,I('cabeca')]=w[k];W[k,I('peito')]=1-w[k]
    for s,q in((1,'E'),(-1,'D')):
        P=V*A([s,1,1]);k=(g==3)&(x*s>0);d1=n(COT-OMB);d2=n(PUL-COT);bi=n(d1+d2);u=(P-COT)@bi;c=ss(-.055,.055,u);w2=ss(-.030,.035,(P-PUL)@d2)
        H=np.stack([(P-PUL)@X,-(P-PUL)@Y,(P-PUL)@Z],1)/EM
        pol=ss(.060,.082,H[:,2]+.25*(H[:,1]-.07))*(H[:,1]<.215)*(H[:,1]>.02)*np.where(H[:,1]>.150,H[:,2]>.080,1)
        a=ss(.128,.168,H[:,1])*(1-pol);b=ss(.182,.212,H[:,1])*(1-pol)
        mao=c*w2;W[k,I('braco'+q)]=(1-c)[k];W[k,I('ante'+q)]=(c*(1-w2))[k];W[k,I('polegar'+q)]=(mao*pol)[k];W[k,I('dedoB'+q)]=(mao*b)[k];W[k,I('dedoA'+q)]=(mao*np.maximum(a-b,0))[k];W[k,I('mao'+q)]=(mao*(1-pol-np.maximum(a,b)*(pol<1)).clip(0))[k]
        # pernas
        k=(g==2)&(y<=1.24);lado=ss(-.045,.045,x*s);cx=ss(1.175,.975,y)*lado;j=ss(.785,.605,y);t=ss(.285,.165,y);p=ss(.165,.235,zz)*(y<.24)
        W[k,I('coxa'+q)]+=(cx*(1-j))[k];W[k,I('perna'+q)]+=(cx*j*(1-t))[k];W[k,I('pe'+q)]+=(cx*j*t*(1-p))[k];W[k,I('ponta'+q)]+=(cx*j*t*p)[k]
    k=g==2;r=np.clip(1-W.sum(1),0,1);c1=ss(1.235,1.42,y);c2=ss(1.46,1.70,y);W[k,I('quadril')]+=(r*(1-c1))[k];W[k,I('coluna')]+=(r*c1*(1-c2))[k];W[k,I('peito')]+=(r*c1*c2)[k]
    o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);return o,w
