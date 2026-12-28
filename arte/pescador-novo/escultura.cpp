#include <cstdlib>
// Pescador: campo de distância com material. Frente = +Z, Y para cima, altura 2.8
#include <cmath>
#include <algorithm>
#include <cstdint>
#include <vector>
using std::min;using std::max;
struct V{float x,y,z;};
static inline V v(float a,float b,float c){return{a,b,c};}
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline float len(V a){return sqrtf(dot(a,a));}static inline V nor(V a){return a*(1/max(len(a),1e-9f));}
static inline V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}static inline float mix(float a,float b,float t){return a+(b-a)*t;}static inline V mix(V a,V b,float t){return a+(b-a)*t;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline float su(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k);return mix(b,a,h)-k*h*(1-h);}static inline float sm(float a,float b,float k){return -su(-a,-b,k);} // sm: interseção suave
static inline float sb(float a,float b,float k){return -su(-a,b,k);} // a menos b
static inline float el(V p,V c,V r){V q=p-c;V a=v(q.x/r.x,q.y/r.y,q.z/r.z),b=v(a.x/r.x,a.y/r.y,a.z/r.z);float k=len(a);return (k-1)*k/max(len(b),1e-5f);}
static inline float ca(V p,V a,V b,float ra,float rb,float*tt=0){V d=b-a,q=p-a;float t=cl(dot(q,d)/dot(d,d));if(tt)*tt=t;return len(q-d*t)-mix(ra,rb,t);}
struct F{V o,x,y,z;}; // quadro local
static inline V loc(const F&f,V p){V q=p-f.o;return v(dot(q,f.x),dot(q,f.y),dot(q,f.z));}
static inline float bx(V q,V h,float r){V a=v(fabsf(q.x)-h.x+r,fabsf(q.y)-h.y+r,fabsf(q.z)-h.z+r);return len(v(max(a.x,0.f),max(a.y,0.f),max(a.z,0.f)))+min(max(a.x,max(a.y,a.z)),0.f)-r;}
static inline float r2(float x,float y,float w,float h,float r){float a=fabsf(x)-w+r,b=fabsf(y)-h+r;return sqrtf(max(a,0.f)*max(a,0.f)+max(b,0.f)*max(b,0.f))+min(max(a,b),0.f)-r;}
static inline float to(V p,V c,V n,float R,float r){V q=p-c;float h=dot(q,n);V u=q-n*h;float d=len(u)-R;return sqrtf(d*d+h*h)-r;}
static inline float hs(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*3u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffff)/65535.f;}
static float ns(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);float x=p.x-X,y=p.y-Y,z=p.z-Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 float a=mix(mix(hs(X,Y,Z),hs(X+1,Y,Z),x),mix(hs(X,Y+1,Z),hs(X+1,Y+1,Z),x),y),b=mix(mix(hs(X,Y,Z+1),hs(X+1,Y,Z+1),x),mix(hs(X,Y+1,Z+1),hs(X+1,Y+1,Z+1),x),y);return mix(a,b,z);}
static inline float g(float x,float c,float w){x=(x-c)/w;return expf(-x*x);}
enum{PELE,BARBA,OLHO,BONE,TELA,EMB,LENCO,CAMISA,COLETE,BRONZE,CINTO,CALCA,REMENDO,MEIA,BOTA,SOLA,LINHA,LABIO,RELOGIO,ISCA,VIDRO,CHN,CHC,NM};
static float torsoBase(V p){ // p.x já espelhado
 float d=su(el(p,v(0,1.70f,.0f),v(.348f,.32f,.245f)),el(p,v(0,1.44f,.022f),v(.318f,.29f,.255f)),.14f);
 d=su(d,ca(p,v(.0f,1.88f,-.01f),v(.330f,1.862f,-.01f),.145f,.108f),.10f);return su(d,ca(p,v(0,1.95f,-.02f),v(0,2.05f,-.01f),.16f,.13f),.08f);}
static F frente(float x,float y,float inc){ // quadro na superfície do tronco
 V n=nor(v(x*2.1f,0,1));V p=v(x,y,.6f);V dir=v(0,0,-1);for(int i=0;i<60;i++)p=p+dir*(torsoBase(p)*.8f);float e=.004f;
 V m=nor(v(torsoBase(p+v(e,0,0))-torsoBase(p-v(e,0,0)),torsoBase(p+v(0,e,0))-torsoBase(p-v(0,e,0)),torsoBase(p+v(0,0,e))-torsoBase(p-v(0,0,e))));
 F f;f.o=p;f.z=m;f.x=nor(cr(v(0,1,0),m));f.y=cr(m,f.x);return f;}
static float pernaBase(V p){V H=v(.158f,1.12f,-.005f),J=v(.190f,.70f,.012f),T=v(.200f,.33f,-.02f);float q=su(el(p,v(0,1.14f,-.004f),v(.342f,.175f,.255f)),ca(p,v(.09f,1.12f,-.06f),v(.12f,1.05f,-.08f),.16f,.155f),.06f);float l=su(ca(p,H,J,.182f,.140f),ca(p,J,T,.140f,.134f),.05f);return su(q,l,.05f);}
template<class T> static F acha(T f,V o,V d){V p=o;for(int i=0;i<90;i++)p=p+d*(f(p)*.7f);float e=.006f;V m=nor(v(f(p+v(e,0,0))-f(p-v(e,0,0)),f(p+v(0,e,0))-f(p-v(0,e,0)),f(p+v(0,0,e))-f(p-v(0,0,e))));F r;r.o=p;r.z=m;r.x=nor(cr(v(0,1,0),m));r.y=cr(m,r.x);return r;}
static float cintura(V p){return su(el(p,v(0,1.15f,0),v(.338f,.19f,.250f)),el(p,v(0,1.44f,.022f),v(.318f,.29f,.255f)),.11f);}
static F FC,FT,FD,FM,FA;
static F FP[2],FI,FX;static bool pronto=false;
static V ME=v(.115f,0,.0f);
static const V OMB=v(.338f,1.850f,-.01f),COT=v(.488f,1.475f,-.030f),PUL=v(.548f,1.130f,.055f);
static F MAO;static void prep(){if(pronto)return;FP[0]=frente(.205f,1.735f,0);FP[1]=frente(.212f,1.478f,0);FI=frente(-.215f,1.83f,0);FC=acha(pernaBase,v(.190f,.865f,.6f),v(0,0,-1));FT=acha(pernaBase,v(.150f,1.075f,-.6f),v(0,0,1));FD=acha(torsoBase,v(0,1.52f,-.7f),v(0,0,1));
 {V d=nor(COT-OMB),e1=nor(cr(d,v(0,0,1)));auto fr=[&](float al,float an,float r){V z=e1*cosf(an)+v(0,0,1)*sinf(an);F f;f.o=OMB+d*al+z*r;f.z=z;f.y=d*-1.f;f.x=cr(f.y,f.z);return f;};FM=fr(.150f,2.45f,.118f);FA=fr(.245f,1.75f,.114f);}
 MAO.o=PUL;MAO.y=nor(PUL-COT)*-1.f;/*y local para trás do braço*/ V zf=v(-.62f,0,1);MAO.z=nor(zf-MAO.y*dot(zf,MAO.y));MAO.x=cr(MAO.y,MAO.z);pronto=true;}
// costura: linha tracejada. d2 = distância à linha, s = comprimento ao longo
static inline float pesp(float d2,float s){return g(d2,0,.0030f)*ss(-.35f,.1f,sinf(s*300));}
struct S{float d;int m;float a,b;};
static int GR=63,EB=0,EC=0,EH=0,FE=0; // partes ligadas: 1 rosto, 2 boné, 4 barba, 8 cabelo, 16 corpo, 32 braços. EB e EC: estilo de barba e de cabelo
struct M{V p[6];float r[6];V n[6];V c;float R;float tom,ch;};
static std::vector<M> BA,BI,CA,SO;static std::vector<M> SF,BB[4],MB[4],HB[9];static bool mp=false;
static float PONTA=.93f;static float hh(int i){return hs(i,i*7+3,11);}
static void mecha(std::vector<M>&L,V a,V b,V c,V eixo,float larg,float ch,float tom,float raiz=.45f){M m;m.tom=tom;m.ch=ch;V o=v(0,0,0);for(int i=0;i<6;i++){float t=i/5.f;V q=mix(mix(a,b,t),mix(b,c,t),t);m.p[i]=q;float pf=t<.38f?mix(raiz,1.f,ss(0,.38f,t)):1-PONTA*powf((t-.38f)/.62f,PONTA<.8f?3.f:1.7f);m.r[i]=larg*pf;V n=q-eixo;n.y*=.35f;m.n[i]=nor(n);o=o+q;}m.c=o*(1/6.f);m.R=0;for(int i=0;i<6;i++)m.R=max(m.R,len(m.p[i]-m.c)+m.r[i]);L.push_back(m);}
static float dm(const M&m,V p,float&tom){float b=1e9f,T=0,la=0;for(int i=0;i<5;i++){V d=m.p[i+1]-m.p[i],q=p-m.p[i];float t=cl(dot(q,d)/dot(d,d));V u=q-d*t;V n=nor(mix(m.n[i],m.n[i+1],t));V dd=nor(d);n=nor(n-dd*dot(n,dd));V l=cr(n,dd);float un=dot(u,n),ul=dot(u,l),ut=dot(u,dd);float r=mix(m.r[i],m.r[i+1],t);float e=(sqrtf(ul*ul+(un/m.ch)*(un/m.ch)+ut*ut)-r)*m.ch;if(e<b){b=e;T=(i+t)/5;la=ul/max(r,.004f);}}
 float su_=cosf(la*7.5f)*.0019f*(1-T*.6f)*(fabsf(la)<1.1f);tom=m.tom+(T-.5f)*.35f-su_*150+.35f*ss(.5f,1.f,fabsf(la));return b-su_;}
static float feixe(const std::vector<M>&L,V p,float&tom,float corte){float b=corte;tom=0;for(const M&m:L){float q=len(p-m.c)-m.R;if(q>b+.01f)continue;float t;float d=dm(m,p,t);if(d<b){tom=t;}b=su(b,d,.0012f);}return b;}
static V casca(float a,float y){ // superfície da barba: contorno por altura
 static const float Y[8]={1.955f,2.00f,2.06f,2.13f,2.21f,2.30f,2.40f,2.50f},X[8]={.070f,.138f,.188f,.218f,.236f,.242f,.244f,.244f},Z[8]={.125f,.170f,.206f,.226f,.232f,.225f,.215f,.21f};int i=0;while(i<6&&y>Y[i+1])i++;float t=cl((y-Y[i])/(Y[i+1]-Y[i]));t=t*t*(3-2*t)*.5f+t*.5f;return v(sinf(a)*mix(X[i],X[i+1],t),y,.035f+cosf(a)*mix(Z[i],Z[i+1],t)*(cosf(a)>0?1.f:.6f));}
static float linha(float a){return a<.42f?2.150f:mix(2.150f,2.240f,ss(.42f,.62f,a))+.235f*ss(.80f,1.42f,a);}
static float hlin(float f){if(EC==1||(EC>=3&&EC<=5))return mix(2.618f-.060f*ss(.12f,.95f,f)-.060f*ss(.55f,1.10f,f),2.440f,ss(1.00f,1.32f,f))-.215f*ss(1.72f,2.15f,f);return mix(mix(2.600f,2.505f,ss(.55f,1.05f,f)),2.440f,ss(1.02f,1.30f,f))-.215f*ss(1.72f,2.15f,f);} // altura da raiz: testa, têmpora, orelha, nuca
static float cabelo(V p,float&tom){ // estilo EC
 if(EC==1){float am=.021f*ss(2.42f,2.16f,p.y),ph=p.y*25.f+p.z*3.f;p.x+=am*sinf(ph)*ss(.0f,.09f,p.x);p.z+=am*.8f*cosf(ph+p.x*5.f);} // ondas
 float y=p.y,f=atan2f(p.x,p.z+.027f),h=hlin(f);tom=.35f;auto cas=[&](float o){return el(p,v(0,2.44f,-.027f),v(.248f+o,.302f+o,.272f+o));};
 float d=1e9f;auto corte=[&](float q,float yy,float k){return sm(q,yy-y,k);};
 auto pux=[&](){float an=atan2f(p.x,y-2.47f);float gr=.0026f*sinf(an*30+2*sinf(p.z*9))+.002f*sinf(an*71);tom=.15f-gr*110;return corte(cas(.024f)+gr,h-.006f,.016f);}; // penteado para trás
 if(EC==0)d=corte(cas(.014f),h+.004f,.014f);
 else if(EC==1){d=corte(cas(.024f),h,.016f);float a=el(p,v(0,2.24f,-.105f),v(.238f,.36f,.160f));a=sm(a,1.915f-y,.05f);a=sm(a,p.z-.0f,.03f);d=su(d,a,.04f);float gr=sinf(p.z*70+p.x*22);d+=.0022f*gr*ss(2.40f,2.50f,y);d+=.009f*g(p.x,0,.006f)*(p.z>-.12f);tom=.2f-.25f*gr;}
 else if(EC==2){d=corte(cas(.018f),h,.014f);float a=el(p,v(0,2.33f,-.055f),v(.288f,.27f,.262f));a=sm(a,2.125f-y,.015f);a=sm(a,p.z-.045f,.02f);a=sb(a,el(p,v(0,2.20f,.06f),v(.21f,.22f,.19f)),.02f);d=su(d,a,.03f);d=su(d,sm(el(p,v(.268f,2.32f,-.040f),v(.050f,.150f,.088f)),2.13f-y,.015f),.03f);}
 else if(EC==3){d=pux();float to_=to(p,v(0,2.480f,-.318f),nor(v(0,.25f,-1)),.034f,.020f);if(to_<d){d=to_;tom=-9;}}
 else if(EC==4){d=pux();V q=p-v(0,2.490f,-.372f);float R=len(q),an=atan2f(q.x,q.y);float b=el(q,v(0,0,0),v(.112f,.106f,.092f))+.0065f*sinf(an*3+R*0+(q.z+.09f)*62)+.002f*sinf(an*3+(q.z)*160);if(b<d){d=su(d,b,.004f);tom=.1f-.35f*sinf(an*3+(q.z+.09f)*62);}float to_=to(p,v(0,2.485f,-.290f),v(0,0,1),.072f,.018f);if(to_<d){d=to_;tom=-9;}}
 else if(EC==5){float an=atan2f(p.x,p.z+.10f);float gr=.0042f*sinf(y*95+p.z*20)+.002f*sinf(y*210);tom=.15f-gr*70;d=corte(cas(.022f)+gr,h-.006f,.016f);d+=.010f*g(p.x,0,.006f)*(p.z<.2f||1); // risca no meio
  for(int i=0;i<8;i++){float k=i/7.f;V c=v(.268f+.030f*k,2.350f-.066f*i,-.030f+.180f*ss(0,.8f,k));for(int s=-1;s<=1;s+=2){V q=p-c-v(s*.010f,s*.016f,s*.016f);float ca_=.80f,sa=.60f*s;q=v(q.x,q.y*ca_-q.z*sa,q.z*ca_+q.y*sa);float b=el(q,v(0,0,0),v(.040f-.010f*k,.046f-.008f*k,.029f-.006f*k))+.0016f*sinf(q.z*330);if(b<d){d=b;tom=.05f+.5f*s*.5f-.1f*sinf(q.z*330);}}}
  float to_=to(p,v(.300f,1.862f,.150f),v(0,1,0),.020f,.015f);if(to_<d){d=to_;tom=-9;}}
 else if(EC==6||EC==8){V q=p-v(0,2.525f,-.060f);float R=el(q,v(0,0,0),v(.372f,.335f,.352f));V n=nor(q);float c1=fabsf(sinf(n.x*17+2*ns(n*6))*sinf(n.y*17+2*ns(n*6+v(5,0,0)))*sinf(n.z*17+2*ns(n*6+v(0,7,0))));float c2=fabsf(sinf(n.x*37+3)*sinf(n.y*37+1)*sinf(n.z*37));d=R-.030f*powf(c1,.6f)-.010f*powf(c2,.6f)+.012f;tom=.75f-1.1f*powf(c1,.5f)-.35f*powf(c2,.5f);
  float ros=el(p,v(0,2.36f,.27f),v(.222f,.245f,.30f));d=sb(d,ros,.03f);d=sm(d,2.20f-y+.35f*max(0.f,p.z+.05f),.03f);if(EC==8){float R2=sqrtf(p.x*p.x+(p.z+.03f)*(p.z+.03f));d=sm(d,y-(2.560f+.10f*p.z-1.0f*max(0.f,R2-.285f)),.045f);}float ore=len(v((y-2.345f)*.8f,p.z+.035f,0))-.070f;if(p.x>.2f)d=sb(d,ore,.03f);}
 else {d=corte(cas(.0085f),h+.002f,.010f);d+=.0010f*(ns(p*260)-.5f);tom=.55f+.5f*(ns(p*200)-.5f);}
 float t2;float m=feixe(HB[EC],p,t2,.05f);if(m<d){d=m;tom=t2;}
 if(p.x>.2f&&(EC==0||EC==1||EC==3||EC==4||EC==5||EC==7)){float cor=len(v((y-2.350f)*.72f,p.z+.042f,0))-.066f;d=sb(d,cor,.012f);}
 return d;}
static void faz(){if(mp)return;mp=true;V ex=v(0,2.2f,.02f);int id=1;
 // barba: de baixo para cima, cada fileira cobre a raiz da anterior
 static const float AZ[4][7]={{0,.34f,.70f,1.06f,1.38f,-1,-1},{.17f,.52f,.88f,1.22f,1.50f,-1,-1},{0,.36f,.70f,1.04f,1.36f,-1,-1},{.18f,.50f,.78f,1.06f,1.32f,1.54f,-1}};
 for(int f=0;f<4;f++)for(int i=0;i<7;i++){id++;float a=AZ[f][i];if(a<0)break;float top=linha(a),k=f/3.f;float y0=mix(2.095f+.13f*ss(.6f,1.5f,a),top+.004f,k);float L=(.185f-.03f*ss(.9f,1.5f,a))*(.88f+.26f*hh(id));float mn=1.945f+.075f*ss(.25f,1.2f,a)+.05f*ss(1.1f,1.55f,a);float y1=max(y0-L,mn+.03f*hh(id+9));
   V A=casca(a,y0),B=casca(a*.97f+.05f*(hh(id+3)-.5f),mix(y0,y1,.5f)),C=casca(a*.80f+.07f*(hh(id+5)-.5f),y1);V na=nor(A-ex),nb=nor(B-ex),nc=nor(C-ex);A=A+na*(-.012f*(f==3)+.003f);B=B+nb*(.014f+.008f*k);C=C+nc*(.010f+.016f*hh(id+7));if(a<.01f){A.x=0;B.x=.012f;C.x=.004f;}
   mecha(BA,A,B,C,ex,.053f+.009f*hh(id+1)-.012f*ss(1.1f,1.5f,a),.52f,(hh(id+2)-.5f)*.7f+.16f*k-.1f,f==3?.28f:.6f);}
 // bigode: leque do nariz para fora
 {V e2=v(0,2.27f,.12f);for(int i=0;i<6;i++){float k=i/5.f;V A=v(.004f+.007f*k,2.270f-.030f*k,.316f-.006f*k),B=v(.080f-.020f*k,2.272f-.040f*k,.306f-.004f*k),C=v(.186f-.078f*k,2.262f-.052f*k+.012f*(1-k),.198f+.055f*k);B=B+nor(B-e2)*(.006f*(i%2));mecha(BI,A,B,C,e2,.0205f-.002f*k,.80f,(i%2?.22f:-.16f)-.12f*k,.62f);}}
 // sobrancelha
 {V e3=v(0,2.40f,.05f);for(int i=0;i<5;i++){float k=i/5.f;V A=v(.036f+.100f*k,2.474f+.018f*sinf(k*2.6f)-.006f*k,.262f-.055f*k*k),C=A+v(.054f,.010f-.036f*k,-.016f-.038f*k),B=mix(A,C,.5f)+v(-.004f,.008f,.006f);mecha(SO,A,B,C,e3,.0142f-.004f*k,.62f,(hh(i+90)-.5f)*.3f-.15f,.8f);}}
 // cabelo: sai debaixo do boné e assenta na nuca
 {V e4=v(0,2.42f,-.03f);for(int f=0;f<3;f++)for(int i=0;i<7;i++){id++;float an=1.50f+(i+(f==1?.5f:0))*.275f;if(an>3.25f)continue;float cx=sinf(an),cz=cosf(an);float at=ss(1.75f,2.25f,an);float y0=2.40f+.065f*f,y1=mix(2.435f,2.225f+.045f*f,at)+.055f*(hh(id)-.5f);y0=max(y0,y1+.10f);float r0=.259f+.005f*f,ab=.010f+.030f*hh(id+6)*at,gi=.16f*(hh(id+4)-.35f);V A=v(cx*r0,y0,-.03f+cz*(r0+.012f)),B=v(sinf(an+gi*.3f)*(r0+.014f),mix(y0,y1,.5f),-.03f+cosf(an+gi*.3f)*(r0+.022f)),C=v(sinf(an+gi)*(r0-.012f+ab),y1,-.03f+cosf(an+gi)*(r0+.002f+ab));if(an>3.12f)A.x=B.x=0;mecha(CA,A,B,C,e4,.058f+.008f*hh(id+8),.5f,(hh(id+2)-.5f)*.5f+.05f*f,.8f);}}
 {V e3=v(0,2.38f,.05f);for(int i=0;i<4;i++){float k=i/4.f;V A=v(.046f+.074f*k,2.452f+.015f*sinf(k*2.5f)-.004f*k,.2430f-.034f*k*k),C=A+v(.046f,.008f-.030f*k,-.012f-.030f*k),B=mix(A,C,.5f)+v(-.003f,.007f,.004f);mecha(SF,A,B,C,e3,.0086f-.0028f*k,.55f,-.1f,.75f);}}
 BB[0]=BA;MB[0]=BI;
 // barba curta: rente, mechas miúdas
 for(int f=0;f<5;f++)for(int i=0;i<9;i++){id++;float a=(i+(f%2)*.5f)*.182f;if(a>1.56f)continue;float k=f/4.f,top=linha(a),y0=mix(2.085f+.15f*ss(.5f,1.5f,a),top+.002f,k),y1=max(y0-.085f*(.85f+.3f*hh(id)),2.032f+.10f*ss(.3f,1.4f,a));V e=v(.945f,1,.955f);auto pe=[&](float aa,float y,float o){V q=casca(aa,y);q=v(q.x*e.x,q.y,.035f+(q.z-.035f)*e.z);return q+nor(q-ex)*o;};V A=pe(a,y0,f==4?-.006f:.004f),B=pe(a*.98f,mix(y0,y1,.5f),.009f+.004f*k),C=pe(a*.92f+.05f*(hh(id+5)-.5f),y1,.006f+.006f*hh(id+7));if(a<.01f)A.x=B.x=C.x=0;mecha(BB[1],A,B,C,ex,.030f+.004f*hh(id+1),.50f,(hh(id+2)-.5f)*.6f,.6f);}
 // cavanhaque: contorna a boca e fecha em ponta no queixo
 for(int f=0;f<3;f++)for(int i=0;i<4;i++){id++;float a=(i+(f%2)*.5f)*.17f,k=f/2.f;if(a>.60f)continue;float y0=mix(2.085f,2.150f,k),y1=mix(1.930f,2.000f,k)+.05f*a+.02f*hh(id);V A=casca(a,y0),B=casca(a*.85f,mix(y0,y1,.5f)),C=casca(a*.45f,max(y1,1.96f));C.y=y1;A=A+nor(A-ex)*-.010f;B=B+nor(B-ex)*.006f;C.z+=.012f;if(a<.01f)A.x=B.x=C.x=0;mecha(BB[2],A,B,C,ex,.034f,.6f,(hh(id+2)-.5f)*.6f,.6f);}
 for(int i=0;i<3;i++){id++;V A=v(.118f+.010f*i,2.236f-.012f*i,.236f-.012f*i),B=v(.122f+.006f*i,2.170f,.226f-.010f*i),C=v(.082f-.010f*i,2.092f-.010f*i,.226f);mecha(BB[2],A,B,C,ex,.021f,.7f,(hh(id)-.5f)*.5f,.6f);}
 for(const M&m:BI){M q=m;for(float&r:q.r)r*=.80f;q.R=m.R;MB[1].push_back(q);for(float&r:q.r)r*=1.05f;MB[2].push_back(q);}
 // só bigode: farto, com as pontas viradas para cima
 {V e2=v(0,2.27f,.12f);for(int i=0;i<7;i++){float k=i/6.f;V A=v(.003f+.008f*k,2.272f-.034f*k,.318f-.006f*k),B=v(.105f-.030f*k,2.232f-.022f*k,.308f-.004f*k),C=v(.212f-.075f*k,2.292f-.062f*k,.190f+.062f*k);mecha(MB[3],A,B,C,e2,.0235f-.002f*k,.85f,(i%2?.2f:-.16f)-.1f*k,.6f);}}
 // ---- cabelos
 V eh=v(0,2.40f,-.03f);auto sup=[&](float f,float y,float o){float rr=sqrtf(max(0.f,1-(y-2.44f)*(y-2.44f)/(.302f*.302f)));return v(sinf(f)*(.248f*rr+o),y,-.027f+cosf(f)*(.272f*rr+o));};
 auto hl=[&](float f){return hlin(f);};
 // 0 curto: camadas penteadas para baixo e topete aberto
 for(int f=0;f<4;f++)for(int i=0;i<10;i++){id++;float an=.42f+(i+(f%2)*.5f)*.30f;if(an>3.2f)continue;float y0=2.44f+.085f*f,h1=hl(an);y0=max(y0,h1+.09f);if(y0>2.725f)continue;float y1=max(h1-.012f-.03f*hh(id),y0-.20f),gi=.14f*(hh(id+4)-.35f);V A=sup(an,min(y0,2.735f),.010f+.004f*f),B=sup(an+gi*.4f,mix(y0,y1,.5f),.030f+.004f*f),C=sup(an+gi,y1,.018f+.022f*hh(id+6));if(an>3.1f)A.x=B.x=0;mecha(HB[0],A,B,C,eh,.055f+.008f*hh(id+8),.5f,(hh(id+2)-.5f)*.55f,.75f);}
 for(int i=0;i<5;i++){id++;float x=.015f+.045f*i;V A=v(x*.7f,2.725f-.006f*i,-.02f),B=v(x+.03f,2.800f-.022f*i,.135f-.012f*i),C=v(x+.075f,2.690f-.034f*i,.262f-.040f*i);mecha(HB[0],A,B,C,v(0,2.5f,0),.050f-.003f*i,.62f,(hh(id)-.5f)*.5f,.7f);}
 for(int i=0;i<4;i++){id++;float x=.02f+.06f*i;V A=v(x*.6f,2.740f-.010f*i,-.13f),B=v(x+.02f,2.790f-.020f*i,-.02f),C=v(x+.06f,2.755f-.034f*i,.10f);mecha(HB[0],A,B,C,v(0,2.5f,0),.050f,.6f,(hh(id)-.5f)*.5f,.7f);}
 // 1 longo: risca no meio, emoldura o rosto e desce até o ombro
 PONTA=.50f;auto onda=[&](float am,float fa){M&m=HB[1].back();m.R+=am;for(int j=2;j<6;j++){float q=am*sinf(j*1.75f+fa);V l=nor(cr(m.n[j],v(0,1,0)));m.p[j]=m.p[j]+l*q;}};
 for(int f=0;f<2;f++)for(int i=0;i<7;i++){id++;float an=1.52f+(i+(f%2)*.5f)*.262f;if(an>3.2f)continue;float y1=1.885f+.030f*f+.07f*ss(2.1f,1.5f,an)+.018f*hh(id);V A=sup(an,2.66f-.05f*(1-f),.010f),B=sup(an,2.36f,.052f+.008f*f),C=v(sinf(an+.04f)*(.222f+.010f*f),y1,-.05f+cosf(an+.04f)*(.205f+.018f*f));if(an>3.1f)A.x=B.x=C.x=0;mecha(HB[1],A,B,C,eh,.074f,.44f,(hh(id+2)-.5f)*.35f,.8f);if(an<3.1f)onda(.020f,f*1.5f+i*.4f);}
 for(int i=0;i<4;i++){id++;float k=i/3.f;V A=v(.006f,2.738f-.006f*i,.120f-.075f*i),B=v(.278f+.010f*k,2.690f-.012f*k,.110f-.110f*k),C=v(.258f+.006f*k,2.400f,-.070f-.040f*k);mecha(HB[1],A,B,C,eh,.056f,.40f,(hh(id)-.5f)*.35f,.6f);}
 for(int i=0;i<4;i++){id++;float k=i/3.f;V A=v(.236f,2.480f-.02f*i,-.085f-.035f*i),B=v(.292f-.016f*k,2.200f,-.100f-.050f*k),C=v(.246f-.020f*k,1.905f-.020f*k,-.030f-.085f*k);mecha(HB[1],A,B,C,eh,.062f,.60f,(hh(id)-.5f)*.35f,.6f);}
 {id++;mecha(HB[1],v(.150f,2.640f,.150f),v(.292f,2.500f,.130f),v(.236f,2.205f,.110f),eh,.026f,.55f,.1f,.5f);}
 PONTA=.93f;
 // 2 chanel: franja e corte reto na altura do queixo
 for(int f=0;f<2;f++)for(int i=0;i<10;i++){id++;float an=1.18f+(i+(f%2)*.5f)*.205f;if(an>3.2f)continue;float y1=2.115f+.018f*hh(id)+.012f*f;V A=sup(an,2.67f-.05f*(1-f),.012f),B=sup(an,2.42f,.066f+.008f*f),C=v(sinf(an-.03f)*(.262f+.006f*f),y1,-.035f+cosf(an-.03f)*(.262f+.006f*f));if(an>3.1f)A.x=B.x=C.x=0;PONTA=.60f;mecha(HB[2],A,B,C,eh,.060f,.5f,(hh(id+2)-.5f)*.45f,.75f);}
 for(int i=0;i<6;i++){id++;float an=i*.215f;V A=sup(an,2.725f,.004f),B=sup(an,2.625f,.050f),C=sup(an+.04f,2.478f-.010f*i,.022f);if(i==0)A.x=B.x=C.x=0;PONTA=.60f;mecha(HB[2],A,B,C,eh,.042f,.6f,(hh(id)-.5f)*.5f,.7f);}PONTA=.93f;
 // 3 rabo de cavalo
 for(int i=0;i<6;i++){id++;float k=i/5.f;V A=v(.004f+.028f*k,2.485f-.012f*(i%3),-.315f),B=v(.018f+.075f*k,2.420f-.02f*(i%2),-.520f+.05f*k),C=v(.014f+.050f*k,2.000f+.07f*k+.03f*hh(id),-.405f-.03f*k);PONTA=.62f;mecha(HB[3],A,B,C,v(0,2.3f,-.36f),.050f,.7f,(hh(id)-.5f)*.45f,.55f);PONTA=.93f;}
 id+=3;
 // 5 tranças: pontas
 {id++;for(int i=0;i<3;i++)mecha(HB[5],v(.300f+.006f*i,1.852f,.150f),v(.306f+.010f*i,1.810f,.160f+.01f*i),v(.296f+.012f*i,1.755f,.158f),v(.2f,1.8f,.05f),.022f,.8f,(hh(id+i)-.5f)*.5f,.8f);}
} // a,b: marcas para a pintura
static float peixe(float x,float y,float*de=0){ // corpo arqueado, cabeça à esquerda e para cima; <0 dentro
 float c=cosf(.30f),s=sinf(.30f);float X=x*c-y*s,Y=x*s+y*c;Y+=3.6f*X*X-.007f;float u=(X+.060f)/.105f; // 0 focinho, 1 pedúnculo
 float h=u<0?0:.0285f*powf(cl(u*1.9f),.55f)*(1-.80f*ss(.42f,1.f,u))+.0f;float corpo=max(fabsf(Y-.001f)-h,max(-.060f-X,X-.050f));
 float bo=max(max(fabsf(Y+.004f-(X+.06f)*.10f)-(-.034f-X)*.16f,X+.036f),-.075f-X);corpo=max(corpo,-bo); // boca aberta
 float cz=X-.044f;float cau=max(max(fabsf(Y)-.006f-cz*.95f,-cz),cz-.032f+(.022f-fabsf(Y))*.55f);
 float dor=max(max(-(Y-.008f),Y-h-.0125f*ss(-.045f,-.015f,X)*(1-.55f*ss(-.01f,.045f,X))),max(-.040f-X,X-.040f));
 float ven=max(max(Y+.008f,-Y-h-.013f*ss(.034f,.012f,X)),max(.004f-X,X-.036f)),pei=max(max(Y+.008f,-Y-h-.012f),max(-.022f-X,X+.004f));
 float nad=min(min(dor,ven),min(cau,pei));if(de){de[0]=X;de[1]=Y;de[2]=corpo>0?1:0;de[3]=h;}return min(corpo,nad);}
static float escudo(float x,float y){x=fabsf(x);float d=max(max(y-.070f-.012f*(1-x/.12f),x-.116f+.10f*fabsf(y-.012f)),x*.50f-y*.87f-.086f);return d;}
#include "chapeus.h"
static S mapa(V P){prep();faz();const bool corp=GR&16,brac=GR&32;V p=v(fabsf(P.x),P.y,P.z);float lado=P.x<0?-1:1;S r={1e9f,0,0,0};auto pr=[&](float d,int m,float a=0,float b=0){if(d<r.d){r={d,m,a,b};}};
 float y=p.y;
 auto bolso=[&](V k,float w,float h,float e,int mat,int bot){if(fabsf(k.x)>w+.05f||fabsf(k.y)>h+.08f||k.z>.14f||k.z<-.05f)return;
  float bul=.011f*cl(1-k.x*k.x/(w*w))*cl(1-(k.y+.2f*h)*(k.y+.2f*h)/(h*h));float bz=r2(k.x,k.y,w,h,.013f);
  float fo=bx(v(k.x,k.y,k.z-e*.2f),v(w,h,e*.55f),.010f);fo+=.0030f*g(k.z,e*.42f,.0035f);          // fole lateral
  float fr=bx(v(k.x,k.y,k.z-e*.55f),v(w-.004f,h-.004f,e*.55f+bul),.011f);float ax=fabsf(k.x),pg=w*.24f;fr-=.0042f*ss(pg+.003f,pg-.003f,ax);fr+=.0030f*g(ax,pg+.004f,.0025f); // prega
  float e1=-bz,cs1=pesp(e1-.011f,k.x+k.y)+pesp(e1-.019f,k.x+k.y)*.0f+pesp(ax-pg+.007f,k.y)*(e1>.02f&&h>.06f);fr-=.0015f*cs1;float b=su(fo,fr,.004f);b+=.0022f*sinf(k.x*70+k.y*33)*g(k.y,-h*.6f,h*.4f);
  pr(b,mat,.10f+.9f*g(ax,pg+.004f,.003f)+.8f*g(k.z,e*.42f,.004f)*(e1<.006f),cs1);
  float hf=h*.44f,ap=k.y-(h-hf*.35f);float bico=.020f*(1-ax/w);float ef=min(w+.007f-ax,min(ap+hf+bico-.010f,hf*.5f-ap));V qa=v(k.x,ap+hf*.25f,k.z-e*1.02f);float a=max(bx(qa,v(w+.007f,hf*.95f,.012f+bul*.8f),.007f),-ef);a-=.0030f*ss(.0075f,.0045f,ef);float c2=pesp(ef-.012f,k.x+k.y)*1.f;a-=.0014f*c2;pr(a,mat,.0f-ss(.0085f,.004f,ef)*.5f,c2);
  auto botao=[&](float bxx){V m=v(k.x-bxx,ap+hf+bico-.030f,k.z-e*1.02f-.016f-bul*.8f);float rr=sqrtf(m.x*m.x+m.y*m.y);float bt=sm(rr-.0115f,fabsf(m.z)-.0065f,.003f);bt-=.0022f*g(rr,.0095f,.002f);bt+=.003f*(rr<.0045f);pr(bt,BRONZE,rr<.0045f?-.3f:0);};
  if(bot==1)botao(0);if(bot==2)botao(k.x>0?w*.62f:-w*.62f);
  if(bot==3){V m=v(k.x,k.y,k.z-e*1.02f-.014f-bul);pr(sm(sm(ax-.0125f,fabsf(m.y-h*.02f)-h*.62f,.004f),fabsf(m.z)-.0065f,.003f),CINTO,0,pesp(ax-.009f,k.y));float fv=max(fabsf(r2(m.x,m.y+h*.10f,.019f,.015f,.005f))-.0035f,fabsf(m.z-.005f)-.0065f);pr(fv,BRONZE);}
// etiqueta
 };
 // ---------- cabeça
 if((GR&2)&&EH){pr(.05f,CHC,0,0);chapeu(P,EH,pr);}
 if(y>1.70f&&(GR&31)){
  float c=9,bocA=9,bocT=0;if(GR&1){if(!FE){c=su(el(p,v(0,2.44f,-.025f),v(.248f,.30f,.270f)),el(p,v(0,2.245f,.028f),v(.206f,.190f,.205f)),.10f);
  c=su(c,el(p,v(.112f,2.292f,.172f),v(.068f,.052f,.056f)),.055f);                                  // maçã do rosto
  c=su(c,ca(p,v(.02f,2.465f,.232f),v(.135f,2.462f,.188f),.034f,.018f),.05f);                         // arcada
  c=sb(c,len(p-v(.098f,2.38f,.285f))-(.043f),.05f);                                               // órbita
  c=su(c,ca(p,v(0,2.42f,.232f),v(0,2.322f,.285f),.021f,.033f),.035f);c=su(c,el(p,v(0,2.303f,.300f),v(.041f,.035f,.040f)),.020f);c=su(c,el(p,v(.034f,2.294f,.278f),v(.022f,.021f,.026f)),.012f); // nariz
  c=sb(c,el(p,v(.018f,2.268f,.302f),v(.010f,.009f,.014f)),.008f);
  c=su(c,el(p,v(0,2.088f,.142f),v(.100f,.062f,.078f)),.07f);c=su(c,el(p,v(0,2.190f,.158f),v(.120f,.070f,.088f)),.06f); // queixo e volta da boca
  {float dy=p.x*p.x*4.8f;V q=v(p.x,y-dy,p.z);c=sb(c,el(q,v(0,2.190f,.29f),v(.090f,.0215f,.062f)),.006f);c-=.004f*g(y,2.140f,.012f)*g(p.x,0,.05f)*(p.z>.1f)*-1;c+=.004f*g(p.x,.108f,.010f)*g(y,2.225f,.030f)*(p.z>.1f);}
}else{
  c=su(el(p,v(0,2.44f,-.025f),v(.248f,.30f,.270f)),el(p,v(0,2.300f,.028f),v(.200f,.170f,.200f)),.10f);
  c=su(c,el(p,v(0,2.180f,.078f),v(.128f,.108f,.128f)),.10f);          // afina até o queixo
  c=su(c,el(p,v(0,2.090f,.150f),v(.046f,.036f,.046f)),.06f);          // queixo
  c=su(c,el(p,v(.104f,2.300f,.150f),v(.064f,.054f,.066f)),.06f);      // maçã
  c=su(c,el(p,v(0,2.188f,.156f),v(.088f,.050f,.068f)),.05f);          // volta da boca
  c=sb(c,len(p-v(.094f,2.374f,.286f))-.036f,.07f);                    // órbita
  c=su(c,ca(p,v(0,2.392f,.216f),v(0,2.312f,.254f),.0085f,.0145f),.040f);
  c=su(c,el(p,v(0,2.299f,.259f),v(.0205f,.0165f,.0210f)),.018f);      // ponta
  c=su(c,el(p,v(.0165f,2.294f,.244f),v(.0110f,.0105f,.0150f)),.016f); // asa
  c=sb(c,el(p,v(.0085f,2.2815f,.257f),v(.0048f,.0048f,.0070f)),.005f);
  if(p.z>.1f){ // boca: relevo da própria pele, sorriso fechado
   static const int BO=getenv("BOCA")?atoi(getenv("BOCA")):0;static const float PB[3][4]={{.066f,.0085f,.0145f,.0190f},{.073f,.0150f,.0135f,.0180f},{.058f,.0095f,.0165f,.0225f}}; // largura, canto, lábio de cima, de baixo
   const float*q=PB[BO];const float W=q[0];float x=p.x,tt=fabsf(x)/W,t=min(1.f,tt),e=1-t*t,t2=min(tt,1.10f);
   float ym=2.1965f+q[1]*t2*t2-.0022f*g(x,0,.014f),dy=y-ym;                                    // linha entre os lábios
   float hs=q[2]*powf(e,.62f)*(1+.10f*g(x,.018f,.013f)-.17f*g(x,0,.009f)),hi=q[3]*powf(e,.60f);
   // relevo largo e macio: volume dos lábios, sem sulco fino
   float larg=ss(1.35f,.45f,tt);c-=(.0050f*g(dy,.0075f,.0100f)+.0068f*g(dy,-.0100f,.0125f))*larg;c+=.0016f*g(dy,0,.0042f)*larg;
   c+=.0022f*g(y,2.152f,.013f)*g(x,0,.036f)+.0012f*g(x,0,.008f)*g(y,2.236f,.014f);
   if(tt<1){if(dy>=0&&dy<hs){bocA=-1;bocT=1.3f;}else if(dy<0&&-dy<hi){bocA=-1;bocT=1.0f-.25f*g(-dy/max(hi,.001f),.48f,.22f)*(1-.8f*t);}}
   if(fabsf(dy)<.0023f*(1-.50f*t*t)&&tt<1.10f){bocA=-1;bocT=2;}}
  }
  c=su(c,ca(p,v(0,1.98f,-.03f),v(0,2.2f,-.02f),FE?.098f:.13f,FE?.098f:.125f),.06f);                                 // pescoço
  {V q=p-v(.272f,2.350f,-.040f);float ci=.978f,si=.208f;q=v(q.x,q.y*ci+q.z*si,q.z*ci-q.y*si);q.x-=-.30f*(q.z+.0f);float yy=q.y+.004f,zz=q.z*(1+.0f)+.0f;float ry=.060f,rz=.040f*(1+.18f*cl(yy/.06f,-1,1));float e=sqrtf(yy*yy/(ry*ry)+zz*zz/(rz*rz));float R=(e-1)*.042f;
   float pl=sm(fabsf(q.x-.004f)-.0085f,R,.008f);float bo=sqrtf((R+.006f)*(R+.006f)+(q.x-.013f)*(q.x-.013f))-.0085f;if(yy<-.030f)bo+=(-.030f-yy)*.5f;float an2=sqrtf((e-.56f)*(e-.56f)*.0013f+(q.x-.010f)*(q.x-.010f))-.0052f+(zz>.012f?(zz-.012f)*.8f:0);
   float o=su(su(pl,bo,.008f),an2,.007f);o=su(o,el(q,v(.008f,-.048f,.006f),v(.012f,.018f,.016f)),.010f);o=sb(o,el(q,v(.018f,-.006f,.006f),v(.016f,.018f,.013f)),.008f);o=su(o,el(q,v(.008f,-.008f,.030f),v(.012f,.013f,.009f)),.008f);c=su(c,o,.012f);}
  if(!FE)c-=.0025f*g(y,2.335f,.01f)*g(p.x,.115f,.05f)*(p.z>.15f)*-1; // bolsa do olho
  pr(c,PELE);
  // olhos e pálpebras
  V E=v(FE?.0900f:.094f,FE?2.370f:2.380f,FE?.178f:.198f);const float EO=FE?.80f:.84f;V dE=(p-E)*(1/EO);float R=len(dE);V ed=nor(dE);S o={(R-.0740f)*EO,OLHO,ed.x*lado,ed.y};if(o.d<r.d)r=o;
  {float X=dE.x/.07f,X2=X*X,X4=X2*X2;float ysup=(FE?.0345f:.043f)-.012f*X2-.012f*X4+(FE?.0040f:-.004f)*X,yinf=(FE?-.0275f:-.032f)+.010f*X2+.012f*X4+(FE?.0050f*X:0);float cs=ysup-dE.y,ci=dE.y-yinf;
   float sup=sm(sm(R-.0835f,cs*.9f,.006f),.066f-R,.004f)*EO,inf=sm(sm(R-.0795f,ci*.9f,.006f),.066f-R,.004f)*EO;float lp=min(sup,inf);float un=su(c,lp,.026f);bool fc=false;un=max(un,-max(R-.0920f,max(-cs,-ci)*.9f)*EO);
   if(FE){V q=v(X,dE.y,dE.z);for(int i=0;i<3;i++){float xx=.050f+.0085f*i,XX=xx/.07f,yy=.0345f-.012f*XX*XX-.012f*XX*XX*XX*XX+.004f*XX;V A=v(xx,yy,sqrtf(max(0.f,.0835f*.0835f-xx*xx-yy*yy))-.003f),B_=A+v(.013f+.002f*i,.0135f-.0015f*i,-.003f-.003f*i);float d=ca(dE,A,B_,.0056f,.0016f)*EO;if(d<un){un=d;fc=true;}}}float fio=fc||(cs>-.006f&&cs<(FE?.0080f+.0060f*ss(-.2f,1.f,X):.0075f)&&R<.092f&&R>.070f&&p.z>.2f)?3.f:0.f;r={un,PELE,fio,0};if(o.d<r.d)r=o;}
  if(FE){pr(to(p,v(.283f,2.262f,-.036f),v(1,0,.35f),.0215f,.0052f),BRONZE);}
  // sobrancelha
  if(!FE){float t;float s=feixe(SO,p,t,.05f);if(s<.05f)pr(s,BARBA,t);}
  else if(r.m==PELE&&r.a<2.5f){if(bocA<0){r.m=LABIO;r.a=bocT;}
   if(p.z>.05f){float k=(p.x-.044f)/.092f,kc=cl(k),yc=2.4650f+.0100f*sinf(kc*2.75f)-.0060f*kc,th=.0078f*(1-.72f*kc*kc)*(.80f+.20f*ss(0,.15f,kc)),dx=(k-kc)*.092f,q=sqrtf(dx*dx+(y-yc)*(y-yc))-th;if(q<0){r.d-=.0022f*ss(0,-.004f,q);r.m=BARBA;r.a=.25f+.18f*sinf(p.x*900+p.y*500);}}}
  {float dy=p.x*p.x*4.8f;V q=v(p.x,p.y-dy,p.z);if(!FE&&p.z>.1f){pr(el(q,v(0,2.190f,.236f-1.2f*p.x*p.x),FE?v(.066f,.020f,.020f):v(.092f,.034f,.020f)),VIDRO,3);
   pr(sm(el(q,v(0,2.2015f,.2405f-1.45f*p.x*p.x),v(FE?.058f:.082f,FE?.0110f:.0130f,.016f)),2.1905f-q.y,.003f),VIDRO,2);
   V l=v(FE?q.x*1.30f:q.x,q.y,q.z+1.5f*p.x*p.x);pr(ca(l,v(0,2.1655f,.2535f),v(.074f,2.173f,.2490f),FE?.0128f:.0108f,FE?.0050f:.0050f),LABIO,(float)FE);pr(ca(l,v(0,2.2125f,.2535f),v(.078f,2.200f,.2470f),FE?.0098f:.0062f,FE?.0050f:.0040f),LABIO,(float)FE);}}
  }
  // barba
  if((GR&4)&&y<2.62f&&p.z>-.20f){float a=atan2f(p.x,max(p.z-.035f,-.2f)),dy=p.x*p.x*4.8f;V q=v(p.x,p.y-dy,p.z);float mi=.045f;
   if(EB<2){float e=EB?.955f:1.f;V k=v(p.x/e,p.y,.035f+(p.z-.035f)/e);mi=su(el(k,v(0,2.165f,.070f),v(.216f,.150f,.182f)),el(k,v(0,2.075f+.03f*EB,.120f),v(.150f,.095f-.02f*EB,.105f)),.07f)*e;mi=sm(mi,y-linha(a)+mix(-.045f,.030f,ss(.36f,.62f,a)),.015f);mi=sm(mi,.045f-p.z,.02f);}
   if(EB==2)mi=min(.045f,sm(el(p,v(0,2.085f,.170f),v(.095f,.080f,.082f)),y-2.150f,.01f));
   if(p.z>.12f)mi=sb(mi,el(q,v(0,2.188f,.31f),v(.086f,.026f,.10f)),.006f);pr(mi,BARBA,.55f);
   float t;float b=feixe(BB[EB],p,t,.05f);if(p.z>.1f)b=sb(b,el(q,v(0,2.186f,.31f),v(.088f,.027f,.10f)),.005f);if(b<.05f)pr(b,BARBA,t);
   b=feixe(MB[EB],p,t,.05f);if(b<.05f)pr(b,BARBA,t);}
  // cabelo
  if((GR&8)){float t;float h=cabelo(p,t);pr(h,BARBA,t);}
  if((GR&2)&&!EH){
  // boné
  {V C=v(0,2.545f,-.030f);float ab=.10f*(p.z);float d=el(p,C,v(.288f,.280f,.310f));float a=atan2f(p.x,p.z+.022f);float gomo=fabsf(sinf(a*3+1.5708f));float se=g(gomo,0,.035f)*ss(2.85f,2.80f,y);
   d+=.0055f*se;float base=2.543f+ab;float faixa=g(y-base,.036f,.004f);d+=.003f*faixa;d-=.004f*ss(.03f,.02f,y-base);
   bool tela=a>.98f;float cos1=pesp(gomo-.085f,y*1.2f)*.0022f;float mal=0;if(tela&&y>base+.045f&&y<2.805f){float u=a*46,vv=(y)*150;mal=max(0.f,sinf(u)*sinf(vv));d+=.0045f*mal;}d-=cos1;
   d=sm(d,-(y-base),.012f);pr(d,tela?TELA:BONE,se+faixa*.6f+(tela?mal:0),cos1*400);
   pr(el(p,v(0,2.831f,-.030f),v(.03f,.014f,.03f)),BONE,.2f);
   // aba
   float z=p.z-.215f;float ys=2.572f-.95f*p.x*p.x-.08f*z-.35f*z*z;float rad=sqrtf((p.x/.262f)*(p.x/.262f)+(max(z,0.f)/.245f)*(max(z,0.f)/.245f));float e=(rad-1)*.235f;if(z<0)e=max(fabsf(p.x)-.262f,-z-.09f);
   float ct=g(fmodf(rad*7.f+.5f,1.f),.5f,.10f)*(rad>.35f&&rad<.96f&&z>.02f);float gr=fabsf(p.y-ys)*.86f-.0125f+.0016f*ct;float ba=sm(gr,e,.014f);pr(ba,BONE,ct*.5f,rad>.965f?-1:0);
   // emblema
   float X=P.x,Y=p.y-2.692f;if(p.z>0){float es=escudo(X,Y);float em=max(d-.009f,es);float px=peixe((X+.002f)/1.22f,(Y-.004f)/1.22f);em-=.0055f*g(es,-.007f,.0045f)+.0025f*g(es,-.018f,.0025f);em-=.0065f*ss(.003f,-.004f,px);pr(em*.9f,EMB,px,es);}}}
  if(corp){
  // lenço
  {float a=atan2f(p.x,p.z);float yy=1.985f+.05f*(-p.z)*.9f;float dob=.010f*sinf((y-yy)*95+a*3)+.006f*sinf(a*11+y*40);V q=v(p.x,(y-yy)*.95f,p.z+.01f);float R1=sqrtf(q.x*q.x+q.z*q.z);float d=sqrtf((R1-.168f)*(R1-.168f)+q.y*q.y)-.054f+dob;
   float t=(2.0f-y)/.20f;float zf=.205f+.075f*t+.012f*cosf(p.x*40)-.5f*p.x*p.x*2;float tri=max(max(fabsf(p.z-zf)-.012f,(fabsf(p.x)-.135f*(1-t))*.8f),max(y-2.0f,1.80f-y));d=su(d,tri-.006f+.004f*sinf(p.x*60+y*20),.03f);
   d=su(d,el(p,v(.0f,1.985f,.232f),v(.04f,.036f,.034f)),.012f);pr(d,LENCO,dob*60);}}
 }
 if(!(GR&48))return r;
 // ---------- tronco
 if(corp&&y>1.0f&&y<2.2f&&p.x<.62f){
  float tb=torsoBase(p);float fol=.0065f*sinf(y*44+p.x*20+3*ns(p*5))*g(y,1.36f,.1f)+.006f*sinf(p.x*34-y*38+2*ns(p*6))*g(y,1.75f,.12f)*ss(.12f,.3f,p.x)+.004f*(ns(p*18)-.5f);
  float c=tb+fol;float carc=max(max(fabsf(P.x)-.030f,-(p.z)),-1.f);if(p.z>0){c=min(c,max(tb-.0085f,fabsf(P.x)-.030f));c-=.0018f*pesp(fabsf(P.x)-.023f,y);}c=max(c,1.2f-y);c=max(c,y-2.01f);
  // gola
  {F f;f.o=v(.085f,1.965f,.165f);f.y=nor(v(-.55f,.75f,-.35f));f.z=nor(v(.35f,.45f,.85f));f.z=nor(f.z-f.y*dot(f.z,f.y));f.x=cr(f.y,f.z);V q=loc(f,p);float go=max(bx(q,v(.075f,.062f,.014f),.012f),(q.x*.55f-q.y*.9f-.075f));go-=.0016f*pesp(r2(q.x,q.y,.066f,.053f,.01f),q.x+q.y);pr(go,CAMISA,.1f);}
  pr(c,CAMISA,fol*90);
  if(p.z>0)for(int i=0;i<5;i++){float by=1.34f+i*.125f;V q=v(P.x,y-by,0);float rr=sqrtf(q.x*q.x+q.y*q.y);if(rr<.05f){float b=max(rr-.0165f,fabsf(tb-.014f)-.006f);b+=.004f*(rr<.0075f&&rr>.002f);pr(b*.9f,EMB,9,0);}}
  // colete
  {float ab=.098f+.055f*ss(1.62f,1.95f,y)+.012f*ss(1.5f,1.3f,y);float dz=.0055f*sinf(y*36+p.x*15+4*ns(p*4))*g(y,1.36f,.08f)+.005f*sinf(p.x*26+y*30+3*ns(p*5))*g(y,1.6f,.07f);
   float cs=max(fabsf(tb-.032f)-.017f,1.265f-y);cs+=dz;float cava=el(p,v(.378f,1.80f,-.005f),v(.130f,.200f,.235f));float fr=p.z>-.004f?mix(.150f,ab,ss(0,.10f,p.z))-p.x:-1;cs=sm(cs,fr,.014f);cs=sb(cs,cava,.014f);float gol=sqrtf(p.x*p.x*1.05f+(p.z+.030f)*(p.z+.030f))-.176f;if(y>1.80f&&p.z<.12f)cs=sb(cs,gol,.012f);cs=sm(cs,1.27f-y,.012f);if(y>1.7f)cs=sm(cs,p.x-.298f,.014f);
   float bor=min(min(p.z>.02f?fabsf(p.x-ab):9.f,fabsf(cava)),fabsf(y-1.27f));if(y>1.85f)bor=min(bor,min(fabsf(p.x-.298f),p.z<.10f?fabsf(gol):9.f));if(y>1.90f&&p.z>-.06f&&p.z<.06f){float so=g(p.z,.012f,.0035f);cs+=.004f*so;cs-=.0016f*pesp(p.z-.024f,p.x);}cs-=.0055f*ss(.020f,.013f,bor);float pt=pesp(bor-.026f,y+p.x*.7f);cs-=.002f*pt;{float py=1.848f+.05f*(p.x-.2f);if(p.z>0){float sg=g(y,py,.0035f);cs+=.004f*sg;pt+=pesp(y-py+.011f,p.x);cs-=.0018f*pesp(y-py+.011f,p.x);dz-=sg*.012f;}
     float lx=p.z>0?p.x-.305f-.03f*sinf((y-1.27f)*4):9;if(y<1.60f){float sg=g(lx,0,.0035f);cs+=.004f*sg;pt+=pesp(fabsf(lx)-.010f,y);dz-=sg*.012f;}float b2=pesp(y-1.27f-.040f,atan2f(p.x,p.z)*.33f);pt+=b2;}
   float cost=0;if(p.z<0){cost=g(y,1.80f,.004f)+g(p.x,.0f,.004f)*(y<1.8f);cs+=.004f*cost;}
   pr(cs,COLETE,dz*80+cost*-1.5f-ss(.012f,.0f,fabsf(bor-.021f))*.35f,pt);
   // zíper
   if(p.z>0){float zz=max(max(fabsf(p.x-ab+.009f)-.0085f,fabsf(tb-.034f)-.012f),max(1.29f-y,y-1.86f));float den=sinf(y*330);zz=max(zz,-(den*.004f+.002f)*1.f);pr(zz,BRONZE,den);}
   // bolsos
   for(int i=0;i<2;i++){V q=loc(FP[i],p);q.z-=.046f;bolso(q,i?.086f:.070f,i?.084f:.064f,i?.034f:.026f,COLETE,i?2:1);}
   if(p.z<-.08f){float ym=1.700f+.020f*cosf(p.x*9);float pl=sm(sm(fabsf(tb-.054f)-.008f,ym-y,.006f),y-1.835f,.02f);pl=sm(pl,p.x-.262f+.35f*(1.80f-y),.012f);float c1=pesp(y-ym-.013f,p.x);pr(pl-.0015f*c1,COLETE,-.25f,c1);}
   // porta-ferramentas: fita com passadores
   if(p.z>0&&p.x>ab+.03f&&p.x<.315f){float yy=y-1.612f;float pas=fabsf(sinf((p.x-.135f)*100));float f=max(fabsf(tb-.049f-.0075f*pas)-.0045f,fabsf(yy)-.0135f);pr(f,CINTO,0,pesp(fabsf(yy)-.0095f,p.x)*(pas>.35f));}
   // argola e alça no peito
   {V q=loc(FI,v(-p.x,p.y,p.z));}
   if(P.x<0&&p.z>0){V q=loc(FP[0],p);q.y-=.112f;q.z-=.050f;pr(bx(q,v(.056f,.028f,.007f),.006f)+.004f*sinf(q.x*170)*sinf(q.y*190+q.x*60),MEIA,.65f+.35f*sinf(q.x*170)*sinf(q.y*190+q.x*60),1);}
   // argola com alicate pendurado
   if(P.x>0&&p.z>0){static F fa=frente(.272f,1.655f,0);V q=loc(fa,p);q.z-=.056f;pr(to(q,v(0,-.004f,.004f),v(0,0,1),.013f,.0032f),BRONZE);pr(bx(v(q.x,q.y-.016f,q.z),v(.010f,.012f,.006f),.004f),CINTO,0);}
  }
  // isca artificial e mosca no peito esquerdo dele (x>0) ; alicate do outro lado
  if(P.x>0&&p.z>0){V q=loc(FP[0],P);q.y-=.115f;q.z-=.058f;float c1=cosf(-.5f),s1=sinf(-.5f);V k=v(q.x*c1-q.y*s1,q.x*s1+q.y*c1,q.z);
    float is=el(k,v(-.005f,0,.006f),v(.047f,.0165f,.0145f));is=su(is,max(el(k,v(.05f,0,.004f),v(.022f,.022f,.005f)),-1.f),.008f);pr(is,ISCA,k.x,k.y);
    float an=min(to(k,v(-.022f,-.030f,.006f),v(0,0,1),.012f,.0026f),ca(k,v(-.01f,-.016f,.006f),v(-.01f,-.03f,.006f),.0026f,.0026f));an=max(an,-(k.x+.026f)*1.f*(k.y>-.03f));pr(an,VIDRO,1);pr(ca(k,v(.028f,-.014f,.006f),v(.026f,-.036f,.008f),.0028f,.0022f),VIDRO,1);}
  if(P.x<0&&p.z>0){V q=loc(FP[0],p);q.y-=.112f;q.z-=.05f;for(int i=0;i<2;i++){V k=v(q.x-(i?.035f:-.03f),q.y,q.z);float aa=atan2f(k.y,k.x);float pl=el(k,v(0,0,.004f),v(.028f,.028f,.013f))+.006f*sinf(aa*9)+.002f*sinf(aa*23);pr(pl,ISCA,5+i,len(k));}}
 }
 // ---------- braços
 if(brac&&p.x>.18f&&y>.70f){
  float t,t2;float b=ca(p,OMB,COT,.126f,.108f,&t);V dir=nor(COT-OMB);V q=p-OMB;float al=dot(q,dir);V rad=q-dir*al;float an=atan2f(rad.z,dot(rad,nor(cr(dir,v(0,0,1)))));
  float fo=.007f*sinf(al*62+an*2+3*ns(p*6))*ss(.08f,.3f,al)+.007f*sinf(al*40-an*2.5f)*g(al,.10f,.08f)+.003f*(ns(p*20)-.5f);b+=fo;b=max(b,al-.345f);float cost=g(an,-1.6f,.03f);b+=.003f*cost;
  b+=.0035f*g(al,.045f,.006f);pr(b*.95f,CAMISA,fo*80-cost*.6f);
  float L0=al-.312f;float pu=sm(len(rad)-.121f-.005f*sinf(an*4+1)-.004f*sinf(an*9),fabsf(L0)-.052f,.022f);pu=sb(pu,len(rad)-.090f,.01f);pu+=.004f*g(L0,.012f+.006f*sinf(an*2),.005f);float pp=pesp(fabsf(L0)-.043f,an*.13f);pu-=.0016f*pp;pr(pu,CAMISA,.1f-.7f*g(L0,.012f+.006f*sinf(an*2),.007f),pp);
  {V k=loc(FA,p);float tb2=max(bx(v(k.x,k.y,k.z-.008f),v(.0165f,.062f,.007f),.005f),-(k.y+.062f-fabsf(k.x)*.8f)*.8f);float e2=-r2(k.x,k.y,.0165f,.062f,.004f);float c1=pesp(e2-.0055f,k.y);pr(tb2-.0012f*c1,CAMISA,-.3f,c1);V m=v(k.x,k.y+.040f,k.z-.017f);float rr=sqrtf(m.x*m.x+m.y*m.y);pr(max(rr-.0098f,fabsf(m.z)-.0045f)+.003f*(rr<.004f),EMB,9);}
  if(P.x>0){V k=loc(FM,p);bolso(k,.048f,.052f,.012f,CAMISA,1);}
  // antebraço
  V d2=nor(PUL-COT);V dx=cr(d2,v(0,0,1));dx=nor(dx);V mm=mix(COT,PUL,.30f)+dx*-.008f+v(0,0,.006f);float f=su(ca(p,COT,mm,.080f,.084f),ca(p,mm,PUL,.084f,.058f,&t2),.07f);f=su(f,ca(p,mix(OMB,COT,.55f),COT,.088f,.080f),.04f);f=su(f,el(p,COT+v(.0f,.0f,-.030f),v(.062f,.065f,.05f)),.04f);
  V h=loc(MAO,p);h.y=-h.y;const float EM=1.20f;h=h*(1/EM); // y cresce para os dedos
  // palma: x = espessura (dorso +), z = largura (polegar +)
  float pa=bx(v(h.x-.004f,h.y-.085f,h.z-.006f),v(.036f,.078f,.070f),.034f);pa=su(pa,el(h,v(-.010f,.075f,.055f),v(.034f,.055f,.034f)),.03f);pa=su(pa,ca(h,v(0,-.02f,0),v(0,.05f,.004f),.050f,.046f),.045f);
  float unha=0,junta=0;
  for(int i=0;i<4;i++){float z=.054f-i*.0355f;float ln=(i==0?.078f:i==1?.088f:i==2?.082f:.064f);float ra=i==3?.0185f:.0215f;V a0=v(.008f,.150f-(i==3?.012f:0)-(i==0?.004f:0),z);V a1=a0+v(-.012f,ln*.52f,(1.5f-i)*.0045f);V a2=a1+v(-.017f,ln*.42f,(1.5f-i)*.001f);V a3=a2+v(-.018f,ln*.24f,0);
   float de=su(ca(h,a0,a1,ra*1.06f,ra),su(ca(h,a1,a2,ra,ra*.95f),ca(h,a2,a3,ra*.95f,ra*.86f),.006f),.006f);de+=.0016f*(g(len(h-a1),ra,.006f)*(h.x>a1.x));pa=su(pa,de,.0075f);pa=su(pa,el(h,a0+v(.013f,-.004f,0),v(.014f,.017f,.015f)),.012f);
   V n=h-(a3+v(.012f,-.004f,0));float un=len(v(n.x*1.4f,n.y*.75f,n.z*.95f));if(un<.0145f&&h.x>a3.x+.004f)unha=1;if(len(h-a1)<ra*1.35f&&h.x>a1.x)junta=.5f;}
  {V a0=v(-.012f,.045f,.062f),a1=v(-.022f,.100f,.105f),a2=v(-.030f,.150f,.112f);float de=su(ca(h,a0,a1,.031f,.0255f),ca(h,a1,a2,.0255f,.021f),.01f);pa=su(pa,de,.018f);V n=h-(a2+v(.010f,-.002f,.008f));if(len(n)<.016f&&h.z>a2.z)unha=1;}
  f=su(f,pa*EM,.03f);pr(f,PELE,unha?2:junta);
  // relógio / pulseira
  V wv=p-(PUL-d2*.045f);float wa=dot(wv,d2);V wr=wv-d2*wa;float wl=len(wr);if(P.x>0){pr(sm(fabsf(wl-.069f)-.0085f,fabsf(wa)-.022f,.006f),CINTO,.0f);V k=v(h.x-.074f,h.y+.045f,h.z);float ds=len(v(0,k.y,k.z));pr(sm(ds-.036f,fabsf(k.x)-.014f,.006f),BRONZE);pr(max(ds-.028f,fabsf(k.x-.004f)-.0125f),RELOGIO,k.y,k.z);}
  else{float tr=.004f*sinf(atan2f(wr.z,wr.x+wr.y)*14+wa*300);pr(to(p,PUL-d2*.04f,d2,.069f,.0105f)+tr,LENCO,tr*80,5);}
 }
 // ---------- quadril, pernas
 if(corp&&y<1.42f){
  float q=pernaBase(p);float an=atan2f(p.x-.195f,p.z);
  float fo=.011f*sinf(y*54+an*2.2f+3*ns(p*4))*g(y,.45f,.10f)+.0085f*sinf(y*46-an*2+3*ns(p*5))*g(y,.71f,.08f)*(p.z<.06f?1.f:.55f)+.007f*sinf(y*30+p.x*34+2*ns(p*5))*g(y,1.04f,.07f)+.0035f*(ns(p*16)-.5f);
  float cs=g(an,1.62f,.02f)*(p.x>.2f);q+=fo+.0035f*cs;float cp=pesp(fabsf(an-1.62f)-.075f,y)*(p.x>.2f);q-=.0016f*cp;
  if(p.z>0&&y>.98f){float br=g(P.x,.012f-.0f*(y),.004f);q+=.004f*br;q-=.0016f*pesp(P.x-.05f+.12f*ss(1.08f,1.0f,y)*0,y);}
  // bolso da frente
  {float lin=p.x-.175f-(1.235f-y)*.55f;if(p.z>.05f&&y>1.05f&&y<1.24f)q+=.005f*g(lin,0,.005f);}
  if(p.z>-.02f){float ar=.012f*cosf((p.x-.19f)*9);for(float yy:{.735f,.625f}){float l=y-yy-ar*(yy>.7f?1:-1);q+=.0035f*g(l,0,.0035f);float c1=pesp(l-(yy>.7f?.010f:-.010f),p.x);cp+=c1;q-=.0014f*c1;}} // recortes do joelho
  q=max(q,y-1.26f);q=max(q,.325f-y);pr(q*.93f,CALCA,fo*70-cs*.7f,cp);
  if(y>.55f&&p.z>.02f){bolso(loc(FC,p),.066f,.072f,.024f,CALCA,1);}
  if(y>.85f&&p.z<0){V k=loc(FT,p);float bz=max(r2(k.x,k.y,.070f,.070f,.012f),(-k.y-.045f)*.8f+fabsf(k.x)*.45f-.0f*1);float b=max(bz,fabsf(k.z)-.011f);float c1=pesp(-bz-.010f,k.x+k.y)+pesp(-bz-.018f,k.x+k.y);b-=.0014f*c1;pr(b,CALCA,.0f,c1);V m=v(k.x,k.y-.045f,k.z-.012f);pr(max(len(v(m.x,m.y,0))-.010f,fabsf(m.z)-.005f),BRONZE);}
  // bolso cargo
  {F f;f.o=v(.336f,.885f,-.012f);f.z=nor(v(1,.10f,.02f));f.y=nor(v(-.10f,1,0));f.x=cr(f.y,f.z);V k=loc(f,p);bolso(k,.080f,.094f,.030f,CALCA,3);}
  // cinto
  {float ba=cintura(p);float yy=y-1.243f;float c=sm(fabsf(ba-.012f)-.017f,fabsf(yy)-.036f,.008f);float pt=pesp(fabsf(yy)-.027f,atan2f(p.x,p.z)*.3f);c-=.0015f*pt;pr(c,CINTO,0,pt);
   for(float a:{.55f,1.35f,2.4f}){V d=v(sinf(a),0,cosf(a));V o=v(d.x*.292f,1.243f,d.z*.232f);F f;f.o=o;f.z=nor(v(d.x/.30f,0,d.z/.232f));f.y=v(0,1,0);f.x=cr(f.y,f.z);V k=loc(f,p);pr(bx(v(k.x,k.y,k.z-.012f),v(.0165f,.052f,.030f),.008f),CALCA,.3f);}
   if(p.z>0){V k=v(P.x,yy,p.z-.302f);float fv=max(fabsf(r2(k.x,k.y,.054f,.043f,.018f))-.0095f,fabsf(k.z)-.013f)-.003f;pr(fv,BRONZE,.3f);pr(ca(k,v(0,0,.012f),v(.05f,0,.014f),.0062f,.005f),BRONZE);}
   // bainha com faca e carretel na cintura
   if(P.x<0){V k=p-v(.335f,1.13f,.075f);float cc=bx(v(k.x*.96f+k.z*.25f,k.y,k.z*.96f-k.x*.25f),v(.024f,.105f,.036f),.018f);cc=max(cc,-(k.y+.10f)-(.03f-fabsf(k.z))*.5f);float pt=pesp(-r2(k.z,k.y,.036f,.105f,.018f)-.009f,k.y);pr(cc-.0015f*pt,CINTO,.2f,pt);pr(ca(p,v(.345f,1.23f,.07f),v(.36f,1.325f,.055f),.0185f,.022f)+.002f*sinf(y*260),SOLA,.4f);pr(el(p,v(.345f,1.232f,.07f),v(.028f,.009f,.032f)),BRONZE);}
   else{V k=p-v(.37f,1.155f,.05f);float R=sqrtf(k.y*k.y+k.z*k.z);float ab=fabsf(k.x);pr(max(R-.058f,fabsf(ab-.028f)-.006f)-.002f,SOLA,.6f);pr(max(R-.046f+.0025f*sinf(k.x*700),ab-.024f),LINHA,sinf(k.x*700));pr(max(R-.015f,ab-.04f),BRONZE);}}
  // barra dobrada e meia
  {V k=p-v(.205f,.355f,-.018f);float R=sqrtf(k.x*k.x+k.z*k.z),aa=atan2f(k.z,k.x);float b=sm(fabsf(R-.146f-.005f*sinf(aa*3+1)-.003f*sinf(aa*8))-.018f,fabsf(k.y-.012f)-.040f,.016f);float pt=pesp(k.y-.04f,aa*.14f);pr(b-.0015f*pt,CALCA,.45f,pt);
   float m=sm(fabsf(R-.112f+.0f)-.026f-.005f*fabsf(sinf(aa*17)),fabsf(k.y+.052f)-.034f,.018f);pr(m,MEIA,fabsf(sinf(aa*17)),k.y);}
  // bota
  if(y<.42f){V k=p-v(.21f,0,0);k.x-=.10f*k.z*.35f;float cano=ca(k,v(0,.17f,-.035f),v(0,.325f,-.030f),.108f,.118f);float pe=su(el(k,v(.004f,.118f,.165f),v(.106f,.078f,.165f)),el(k,v(0,.135f,-.040f),v(.100f,.112f,.112f)),.10f);pe=su(pe,el(k,v(.006f,.128f,.225f),v(.094f,.076f,.096f)),.04f);float d=su(cano,pe,.055f);d=su(d,ca(k,v(0,.170f,.095f),v(0,.300f,.035f),.060f,.056f),.05f);
   d+=.0075f*sinf(y*70+k.z*34+fabsf(k.x)*8)*g(k.z,.075f,.05f)*g(y,.19f,.05f)+.0045f*sinf(y*62-k.z*20)*g(y,.255f,.035f)*(k.z<.05f)+.002f*(ns(p*26)-.5f);
   float gola=to(k,v(0,.322f,-.030f),v(0,1,0),.108f,.024f)+.0045f*fabsf(sinf(atan2f(k.x,k.z+.03f)*9));d=su(d,gola,.010f);
   float bic=k.z-.190f+1.3f*k.x*k.x;float cal=-k.z-.030f-.55f*(y-.06f);                        // biqueira e contraforte
   float pan=max(fabsf(k.x)-.040f-.0f,-1.f);float gas=(k.z>.0f)?min(fabsf(k.x)-.040f,.098f-fabsf(k.x)+.25f*(y-.2f)):-1;gas=min(gas,y-.165f-.25f*fabsf(k.x));gas=min(gas,-bic-.016f);
   d-=.0085f*ss(-.004f,.004f,bic)+.0075f*ss(-.004f,.004f,cal)*(y<.255f)+.0060f*ss(-.003f,.003f,gas);d+=.0045f*(g(bic,-.004f,.004f)+g(cal,-.004f,.004f)*(y<.25f)+g(gas,-.003f,.003f)*(k.z>.0f&&y>.17f));
   float sul=g(bic,-.004f,.005f)+g(cal,-.004f,.005f)*(y<.25f)+g(gas,-.003f,.004f)*(k.z>.0f&&y>.17f);
   float pt=pesp(bic-.010f,k.x)+pesp(bic-.018f,k.x)+(pesp(cal-.010f,y)+pesp(cal-.018f,y))*(y<.24f)+pesp(gas-.009f,y+k.z);d-=.0014f*pt;
   {V m=k-v(0,.345f,-.150f);float al=max(fabsf(len(v(0,m.y,m.z))-.020f)-.0045f,fabsf(k.x)-.013f);pr(al,CINTO,0);} // puxador
   // língua e abertura
   float lin=max(fabsf(k.x)-.034f,-(k.z));if(k.z>.03f&&y>.19f){float gg=ss(.040f,.033f,fabsf(k.x))*ss(.19f,.215f,y);d+=.008f*gg;}
   d=max(d,.052f-y);pr(d,BOTA,(k.z>.03f&&y>.2f&&fabsf(k.x)<.034f)?-.8f:cl(sul)*2.2f-.35f*ss(-.004f,.004f,max(bic,cal)),pt);
   float so=su(el(v(k.x,0,k.z),v(.004f,0,.160f),v(.124f,1,.188f)),el(v(k.x,0,k.z),v(0,0,-.045f),v(.112f,1,.125f)),.09f);float de=.008f*(sinf(atan2f(k.x,k.z-.04f)*26)>0.2f)*(y<.036f);float arco=ss(.020f,.0f,y)*(k.z>-.005f&&k.z<.055f?1.f:0.f);float s=sm(so+de-.004f,fabsf(y-.034f)-.034f,.007f);s=max(s,-max(y-.020f,fabsf(k.z-.025f)-.030f));s+=.004f*g(y,.050f,.003f);s+=.003f*g(y,.044f,.004f);pr(s,SOLA,0);pr(sm(so-.0025f,fabsf(y-.066f)-.006f,.003f),LINHA,sinf(atan2f(k.x,k.z-.04f)*90));
   for(int i=0;i<5;i++){float yy=.205f+i*.031f;float zz=.128f-.012f*i-.030f*ss(0,3,i);zz=.166f-i*.0185f-(i>2?.002f*(i-2):0);float t;V a=v(-.040f,yy,zz-.004f),b=v(.040f,yy+.024f,zz-.012f);float c=ca(k,a,b,.0068f,.0068f,&t);V a2=v(.040f,yy,zz-.004f),b2=v(-.040f,yy+.024f,zz-.012f);c=min(c,ca(k,a2,b2,.0068f,.0068f));V m=v(0,0,.010f*(1-(k.x/.04f)*(k.x/.04f)));c=min(ca(k-m,a,b,.0068f,.0068f),ca(k-m,a2,b2,.0068f,.0068f));pr(c,LINHA,sinf((k.x+k.y)*420));V o=v(fabsf(k.x)-.045f,y-yy,k.z-zz+.006f);pr(fabsf(len(v(o.x,o.y,0))-.0075f)+fabsf(o.z)*.35f-.0045f,BRONZE);}
   {V o=v(0,.352f,.082f);for(int s=-1;s<=1;s+=2){V n=nor(v(s*.45f,.5f,.75f));V q2=k-(o+v(s*.034f,-.004f,.010f));float h=dot(q2,n);V u=q2-n*h;u.x*=.72f;pr(sqrtf((len(u)-.022f)*(len(u)-.022f)+h*h)-.0062f,LINHA,.3f);pr(ca(k,o+v(0,0,.012f),o+v(s*.045f,-.075f,.040f),.0062f,.0058f),LINHA,.3f);}pr(el(k,o+v(0,0,.012f),v(.013f,.012f,.011f)),LINHA,.3f);}}
 }
 return r;}
static V normal(V p,float e){V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);return nor(a*mapa(p+a*e).d+b*mapa(p+b*e).d+c*mapa(p+c*e).d+d*mapa(p+d*e).d);}
static V hex(uint32_t h){auto f=[](float c){c/=255;return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);};return v(f(h>>16&255),f(h>>8&255),f(h&255));}
static V cor(V p,V n,S s){float a=s.a,b=s.b;V c;float px=fabsf(p.x);float man=ns(p*7)*.6f+ns(p*17)*.4f;float fino=ns(p*150);
 switch(s.m){
  case PELE:{c=hex(0xd99a6c);if(p.y>2){if(FE)c=mix(c,hex(0xe0705c),.10f*g(px,.128f,.045f)*g(p.y,2.300f,.038f)*(p.z>.1f));float bo=g(px,.125f,.055f)*g(p.y,2.295f,.045f)*(p.z>.1f),na=g(px,0,.05f)*g(p.y,2.30f,.045f)*(p.z>.27f);c=mix(c,hex(0xd2654a),cl(bo*(FE?.34f:.42f)+na*(FE?.14f:.38f)));c=mix(c,hex(0xc97b55),cl((px>.25f)*.45f));c=mix(c,hex(0xb0714d),(FE?.06f:.35f)*g(p.y,2.335f,.02f)*g(px,.1f,.05f)*(p.z>.15f));if(a>2.5f)c=hex(0x3a2015);}else{c=mix(c,hex(0xc9714f),a==2?.0f:cl(a)*.6f);if(a==2)c=hex(0xf0c3a2);if(p.y<1.18f)c=mix(c,hex(0xcf8560),.25f);}c=c*(.93f+.14f*man);{V b=hex(0xd99a6c);c=v(min(1.f,c.x/b.x*.5f),min(1.f,c.y/b.y*.5f),min(1.f,c.z/b.z*.5f));}break;}
  case BARBA:{if(a<-5){c=v(1,1,1);break;}float k=.25f*mix(2.7f,.62f,cl(.40f+a*.80f))*(1+.35f*ss(.15f,.9f,n.y)*(1-cl(a)))*(.95f+.1f*fino);k=min(k,.90f);c=v(k,k,k);break;}
  case OLHO:{ // a,b direção; olhar levemente para o centro
   float gx=a*(p.x<0?-1:1);/*lado*/ float ix=gx-(-.05f),iy=b-.02f;float d=sqrtf(ix*ix+iy*iy);c=hex(0xf6efe4);c=mix(c,hex(0xe6cfc0),ss(.6f,.95f,d)*.5f);if(d<.60f){float an=atan2f(iy,ix);float ir=ns(v(an*6,d*9,1));c=mix(hex(0x5a3315),hex(0xb87a34),ss(.24f,.55f,d)*(.55f+.6f*ir));c=mix(c,hex(0x2a1508),ss(.51f,.60f,d));}if(d<.30f)c=hex(0x0b0706);float hx=a-.15f,hy=b-.22f;if(hx*hx+hy*hy<.017f)c=v(1,1,1);hx=a+.14f;hy=b+.17f;if(hx*hx+hy*hy<.0035f)c=v(.8f,.8f,.8f);break;}
  case BONE:{float k=.47f*(1+.18f*cl(n.y*.5f+.2f))*(.92f+.16f*man)*(.95f+.1f*fino)*(1-.35f*cl(a));if(b>.2f)k=.95f;if(b<0)k*=.72f;c=v(k,k,k);break;}
  case CHN:{float k=.47f*(1+.18f*cl(n.y*.5f+.2f))*(.90f+.18f*man)*(.95f+.1f*fino)*(1-.42f*cl(a))*(1+.2f*cl(-a));if(b>.2f)k=.95f;c=v(k,k,k);break;}
  case CHC:{int i=(int)(b+.5f);c=hex(PAL[i]);if(a<-.9f)c=mix(c,hex(0xf0d9a8),.8f);else c=c*(1-.50f*cl(a))*(1+.30f*cl(-a));c=c*(.92f+.14f*man)*(1+.12f*cl(n.y));if(i==OURO||i==PRATA)c=c*(.86f+.34f*ss(.55f,.95f,ns(p*70)));break;}
  case TELA:c=hex(0xe8dcc2);c=mix(c,hex(0x6e5a44),cl(a)*.85f);if(b>.2f)c=hex(0xffffff);break;
  case EMB:if(a>8){c=hex(0xf2e3c4)*(.8f+.3f*man);break;}{float X=p.x,Y=p.y-2.692f;float q[4];float px=peixe((X+.002f)/1.22f,(Y-.004f)/1.22f,q);c=mix(hex(0xe9a42c),hex(0xffe08a),ss(-.07f,.07f,Y));
    float on=Y+.046f-.006f*sinf(X*75);if(on<0){c=mix(hex(0x1d6b73),hex(0x3aa0a0),.5f+.5f*sinf(on*420));}if(fabsf(on)<.0028f)c=hex(0xfff3cf);
    if(px<.0042f)c=hex(0x3b2212);if(px<0){float yy=q[1];c=mix(hex(0xffd65a),hex(0x9a6a14),ss(-.006f,.018f,yy));c=mix(c,hex(0xfff2c4),ss(-.004f,-.018f,yy));float es=sinf((q[0]+yy)*520)*sinf((q[0]-yy)*520);if(q[0]>-.030f)c=c*(.90f+.16f*(es>0));if(q[2]>.5f){c=mix(hex(0xd8541c),hex(0xf08a2c),.5f+.5f*sinf(q[0]*900));}
      if(fabsf(q[0]+.030f+q[1]*q[1]*14)<.0016f&&q[2]<.5f)c=hex(0x5a3412);float ol=sqrtf((q[0]+.044f)*(q[0]+.044f)+(yy-.0075f)*(yy-.0075f));if(ol<.0052f)c=hex(0xfff8e6);if(ol<.0032f)c=hex(0x120a06);}
    if(b>-.0215f)c=hex(0x5a3218);if(b>-.0145f)c=mix(hex(0xb87a1e),hex(0xffd568),.5f+.5f*sinf((X+Y)*560));if(b>-.0025f)c=hex(0x5a3218);}
   break;
  case LENCO:{if(b==5){c=mix(hex(0x7a3b1c),hex(0xe0b04a),.5f+.5f*(a>0));break;}float k=.47f*(.88f+.24f*man);float an=atan2f(px,p.z);float u=(p.y>1.965f?an*8.5f:px*42),w=p.y*42;float fu=u-floorf(u)-.5f,fw=w-floorf(w)-.5f;float d=sqrtf(fu*fu+fw*fw);if(d<.21f)k=1.f;else if(d>.27f&&d<.33f)k=.86f;k*=1-.25f*cl(a);c=v(k,k,k);break;}
  case CAMISA:{float k=.47f*(1+.24f*cl(n.y*.6f+.15f))*(.90f+.18f*man)*(.95f+.1f*(sinf(p.x*900)*sinf(p.y*900)>0))*(1-.30f*cl(a));if(b>.2f)k=.95f;c=v(k,k,k);break;}
  case COLETE:{float k=.47f*(1+.26f*cl(n.y*.55f+.12f))*(.86f+.24f*man)*(.95f+.1f*fino)*(1-.36f*cl(a))*(1+.10f*cl(-a));if(b>.2f)k=.95f;c=v(k,k,k);break;}
  case BRONZE:c=mix(hex(0x8a5a1c),hex(0xf0c65a),cl(.45f+n.y*.5f+.25f*(man-.5f)));if(a<-.1f)c=c*.45f;break;
  case CINTO:c=hex(0x4d2a18)*(.8f+.45f*man);if(b>.2f)c=hex(0xa8743f);break;
  case CALCA:{float k=.47f*(1+.22f*cl(n.y*.5f+.15f))*(.86f+.22f*man)*(.95f+.1f*(sinf((p.x+p.y)*800)>0))*(1-.30f*cl(a));k*=1-.24f*ss(.62f,.36f,p.y)*(.5f+man*.8f);if(b>.2f)k=.95f;c=v(k,k,k);break;}
  case REMENDO:c=hex(0x7d623c)*(.85f+.3f*man)*(.95f+.1f*fino);if(b>.2f)c=hex(0xdcc690);break;
  case MEIA:c=mix(hex(0x9c8c74),hex(0xf0e6cf),a);if(fabsf(b+.05f)<.009f)c=mix(hex(0x7a1c16),hex(0xc0392b),a);break;
  case BOTA:c=hex(0x6a3a1e);c=mix(c,hex(0x9a5c32),.6f*ss(.45f,.8f,man)+.25f*cl(n.y));c=c*(.9f+.2f*fino);if(a<-.7f)c=c*.6f;c=c*(1-.36f*cl(a*.6f))*(1-.22f*cl(-a*1.5f)*(a>-.7f));if(b>.2f)c=mix(c,hex(0xe6bd84),.8f);c=mix(c,hex(0x8a7353),.45f*ss(.12f,.05f,p.y));break;
  case SOLA:c=a>.5f?hex(0x2b2f36):a>.3f?hex(0x5b3a22):hex(0x2c211b);c=c*(.85f+.35f*man);break;
  case LINHA:c=mix(hex(0xb79a6a),hex(0xf3e2b8),.5f+.5f*a);break;
  case LABIO:{V b=hex(0xd99a6c);if(a>1.5f)c=hex(0x6e2a26);else if(a>1.001f)c=hex(0xb8504a);else if(a>.5f)c=mix(hex(0xc95f56),hex(0xe08c7c),cl((1-a)*4));else c=hex(0xc27a5a);c=v(c.x/b.x*.5f,c.y/b.y*.5f,c.z/b.z*.5f);break;}
  case RELOGIO:{float d=sqrtf(a*a+b*b);c=hex(0x15323a);if(d>.0235f)c=hex(0xf2e6c8);float an=atan2f(a,b);if(d>.017f&&d<.0225f&&cosf(an*12)>.75f)c=hex(0xf7eccf);if(d<.017f&&(fabsf(a)<.0018f&&b>0||fabsf(a-b)<.0024f&&a<0))c=hex(0xf7eccf);break;}
  case ISCA:if(a>4.5f){float an=atan2f(p.y-1.85f,px);c=a>5.5f?hex(0x3f9a3c):hex(0xe2a21f);c=mix(c,a>5.5f?hex(0xf4e04a):hex(0xd63a24),ss(.018f,.006f,b));c=c*(.8f+.4f*fino);}else{c=b>.002f?hex(0xd8291f):hex(0xf8f2e2);if(len(v(a+.036f,b-.004f,0))<.0065f)c=hex(0x101010);if(a>.034f)c=hex(0xf0a020);if(fabsf(a-.008f)<.003f||fabsf(a+.008f)<.003f)c=c*.55f;}break;
  case VIDRO:if(a>2.5f){c=hex(0x4a1712);break;}c=a>1.5f?hex(0xfbf4e6):hex(0xb9c2c8);break;
  default:c=v(.5,.5,.5);}
 return c;}
extern "C"{
void material(int n,const float*P,unsigned char*M){prep();faz();
#pragma omp parallel for schedule(dynamic,512)
 for(int i=0;i<n;i++){V p=v(P[i*3],P[i*3+1],P[i*3+2]);for(int k=0;k<2;k++){V q=normal(p,.0022f);p=p-q*(cl(mapa(p).d,-.02f,.02f)*.8f);}S s=mapa(p-normal(p,.0018f)*.0008f);M[i]=s.m==CAMISA?1:s.m==COLETE?2:s.m==CALCA?3:(s.m==PELE&&s.a<2.5f)||s.m==LABIO?4:s.m==BARBA?5:s.m==LENCO&&s.b!=5?6:s.m==BONE||s.m==CHN?1:0;}}
static int GS=63;void grupo(int g,int sombra,int b,int c,int h,int f){GR=g;GS=sombra;EB=b;EC=c;EH=h;FE=f;}
void campo(float x0,float y0,float z0,float h,int nx,int ny,int nz,float*o){prep();faz();
#pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<ny;j++){for(int i=0;i<nx;i++){int k=0;while(k<nz){float d=mapa(v(x0+i*h,y0+j*h,z0+k*h)).d;int pula=(int)(fabsf(d)/h*.35f)-3;o[((size_t)i*ny+j)*nz+k]=d;k++;for(int q=0;q<pula&&k<nz;q++,k++)o[((size_t)i*ny+j)*nz+k]=d;}}}}
// assenta pontos na superfície e devolve normal e cor
void pinta(int n,float*P,float*N,float*C,int assenta){prep();faz();const int g0=GR;
std::vector<S> SS_(n);
#pragma omp parallel for schedule(dynamic,512)
 for(int i=0;i<n;i++){V p=v(P[i*3],P[i*3+1],P[i*3+2]);V nn=normal(p,.0022f);if(assenta){for(int k=0;k<3;k++){float d=cl(mapa(p).d,-.02f,.02f);p=p-nn*(d*.8f);}nn=normal(p,.0018f);}SS_[i]=mapa(p-nn*.0008f);P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;N[i*3]=nn.x;N[i*3+1]=nn.y;N[i*3+2]=nn.z;}
 GR=GS;
#pragma omp parallel for schedule(dynamic,512)
 for(int i=0;i<n;i++){V p=v(P[i*3],P[i*3+1],P[i*3+2]),nn=v(N[i*3],N[i*3+1],N[i*3+2]);S s=SS_[i];V c=cor(p,nn,s);
  float ao=0,w=1,ts=0;for(int k=1;k<=5;k++){float h=.010f*k*k*.55f+.006f;ao+=w*max(0.f,h-mapa(p+nn*h).d)/h;ts+=w;w*=.8f;}ao=cl(1-1.05f*ao/ts);float cav=cl(1-max(0.f,.007f-mapa(p+nn*.007f).d)/.007f*.8f);
  float o=ao*mix(.72f,1.f,cav);if(s.m==OLHO||s.m==VIDRO)o=mix(1,o,.55f);V som=s.m==PELE?v(.66f,.42f,.36f):v(.36f,.33f,.42f);c=v(c.x*mix(som.x,1,o),c.y*mix(som.y,1,o),c.z*mix(som.z,1,o));C[i*3]=c.x;C[i*3+1]=c.y;C[i*3+2]=c.z;}
 GR=g0;}
}
