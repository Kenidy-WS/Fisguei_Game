// Pescador: campo de distância com material. Frente = +Z, Y para cima, altura 2.8
#include <cmath>
#include <algorithm>
#include <cstdint>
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
enum{PELE,BARBA,OLHO,BONE,TELA,EMB,LENCO,CAMISA,COLETE,BRONZE,CINTO,CALCA,REMENDO,MEIA,BOTA,SOLA,LINHA,LABIO,RELOGIO,ISCA,VIDRO,NM};
static float torsoBase(V p){ // p.x já espelhado
 float d=su(el(p,v(0,1.70f,.0f),v(.385f,.33f,.255f)),el(p,v(0,1.42f,.015f),v(.325f,.30f,.25f)),.16f);
 d=su(d,ca(p,v(.0f,1.88f,-.01f),v(.36f,1.86f,-.01f),.15f,.115f),.10f);return su(d,ca(p,v(0,1.95f,-.02f),v(0,2.05f,-.01f),.16f,.13f),.08f);}
static F frente(float x,float y,float inc){ // quadro na superfície do tronco
 V n=nor(v(x*2.1f,0,1));V p=v(x,y,.6f);V dir=v(0,0,-1);for(int i=0;i<60;i++)p=p+dir*(torsoBase(p)*.8f);float e=.004f;
 V m=nor(v(torsoBase(p+v(e,0,0))-torsoBase(p-v(e,0,0)),torsoBase(p+v(0,e,0))-torsoBase(p-v(0,e,0)),torsoBase(p+v(0,0,e))-torsoBase(p-v(0,0,e))));
 F f;f.o=p;f.z=m;f.x=nor(cr(v(0,1,0),m));f.y=cr(m,f.x);return f;}
static F FP[2],FI,FX;static bool pronto=false;
static V ME=v(.115f,0,.0f);
static const V OMB=v(.375f,1.86f,-.01f),COT=v(.60f,1.50f,-.01f),PUL=v(.765f,1.215f,.055f);
static F MAO;static void prep(){if(pronto)return;FP[0]=frente(.225f,1.735f,0);FP[1]=frente(.235f,1.475f,0);FI=frente(-.215f,1.83f,0);
 MAO.o=PUL;MAO.y=nor(PUL-COT)*-1.f;/*y local para trás do braço*/ V zf=v(.18f,0,1);MAO.z=nor(zf-MAO.y*dot(zf,MAO.y));MAO.x=cr(MAO.y,MAO.z);pronto=true;}
// costura: linha tracejada. d2 = distância à linha, s = comprimento ao longo
static inline float pesp(float d2,float s){return g(d2,0,.0030f)*ss(-.35f,.1f,sinf(s*300));}
struct S{float d;int m;float a,b;}; // a,b: marcas para a pintura
static S mapa(V P){prep();V p=v(fabsf(P.x),P.y,P.z);float lado=P.x<0?-1:1;S r={1e9f,0,0,0};auto pr=[&](float d,int m,float a=0,float b=0){if(d<r.d){r={d,m,a,b};}};
 float y=p.y;
 // ---------- cabeça
 if(y>1.75f){
  float c=su(el(p,v(0,2.44f,-.025f),v(.258f,.30f,.275f)),el(p,v(0,2.25f,.03f),v(.205f,.19f,.205f)),.10f);
  c=su(c,el(p,v(.115f,2.285f,.175f),v(.078f,.062f,.07f)),.05f);                                  // maçã do rosto
  c=su(c,ca(p,v(.02f,2.465f,.232f),v(.16f,2.468f,.182f),.035f,.028f),.045f);                         // arcada
  c=sb(c,len(p-v(.1f,2.38f,.290f))-.050f,.05f);                                               // órbita
  c=su(c,ca(p,v(0,2.42f,.235f),v(0,2.315f,.305f),.026f,.045f),.035f);c=su(c,el(p,v(0,2.30f,.318f),v(.055f,.046f,.05f)),.025f);c=su(c,el(p,v(.046f,2.29f,.288f),v(.03f,.028f,.034f)),.018f); // nariz
  c=sb(c,el(p,v(.026f,2.262f,.318f),v(.014f,.012f,.018f)),.008f);
  c=su(c,ca(p,v(0,1.98f,-.03f),v(0,2.2f,-.02f),.13f,.125f),.06f);                                 // pescoço
  {V q=p-v(.262f,2.355f,-.035f);float o=el(p,v(.290f,2.350f,-.04f),v(.036f,.080f,.056f));o=sb(o,el(p,v(.322f,2.357f,-.022f),v(.026f,.05f,.033f)),.012f);o=su(o,el(p,v(.304f,2.325f,-.045f),v(.016f,.028f,.02f)),.01f);c=su(c,o,.02f);}
  c-=.0025f*g(y,2.335f,.01f)*g(p.x,.115f,.05f)*(p.z>.15f)*-1; // bolsa do olho
  pr(c,PELE);
  // olhos e pálpebras
  V E=v(.098f,2.378f,.194f);float R=len(p-E);V ed=nor(p-E);pr(R-.072f,OLHO,ed.x*lado,ed.y);
  float sup=max(R-.0800f,-(p.y-E.y-.040f+.9f*(p.x-.098f)*(p.x-.098f)*6+.10f*(p.x-.098f)));sup=sm(sup,.06f-R,.006f);float inf=sm(max(R-.0765f,(p.y-E.y+.040f-1.6f*(p.x-.098f)*(p.x-.098f)*3)),.06f-R,.006f);
  float lp=su(sup,inf,.004f);if(lp<r.d+.002f){float dd=su(r.m==PELE?r.d:lp,lp,.022f);if(r.m!=OLHO||lp<r.d)pr(min(dd,lp),PELE,.6f);}
  pr(ca(p,v(.035f,2.392f,.262f),v(.165f,2.39f,.232f),.0001f,.0001f)-.0f+.02f,PELE);
  // sobrancelha
  {float s=ca(p,v(.036f,2.468f,.272f),v(.115f,2.502f,.252f),.021f,.024f);float s2=ca(p,v(.115f,2.502f,.252f),v(.192f,2.466f,.180f),.024f,.008f);s=su(s,s2,.014f);float f=sinf(p.x*230+p.y*130)*.0035f+sinf(p.x*120-p.y*210)*.0025f;pr(s+f,BARBA,f*160);}
  // barba
  {float a=atan2f(p.x,p.z+.03f);float lim=2.232f+.055f*ss(.05f,.13f,p.x)+.20f*ss(.17f,.235f,p.x);
   float b=su(el(p,v(0,2.185f,.055f),v(.214f,.155f,.200f)),el(p,v(0,2.11f,.115f),v(.140f,.105f,.125f)),.09f);b=su(b,c-.026f,.05f);
   float w=a*(1.f+.55f*(2.2f-y))+.10f*sinf(y*21+a*3)+.05f*ns(p*9)+.03f;float f=.0105f*sinf(w*27)+.006f*sinf(w*58+y*22)+.0025f*sinf(w*120-y*30);
   b+=f;b=sm(b,(y-lim-.018f*sinf(w*27))*.8f,.018f);b=sm(b,-(p.z+.03f-.05f*ss(2.3f,2.42f,y)),.02f);b=sm(b,-(y-1.995f-.03f*sinf(w*27)-.35f*p.x*p.x*6),.02f);
   float boca=el(p,v(0,2.196f+p.x*p.x*3.6f,.285f),v(.098f,.030f,.075f));b=sb(b,boca,.012f);pr(b,BARBA,f*90);
   // boca
   float dn=el(v(p.x,p.y-p.x*p.x*3.6f,p.z),v(0,2.202f,.244f),v(.088f,.019f,.03f));pr(dn,VIDRO,2);
   float lb=ca(v(p.x,p.y-p.x*p.x*3.6f,p.z),v(0,2.172f,.268f),v(.070f,2.174f,.244f),.0135f,.008f);pr(lb,LABIO);
   // bigode
   float t;V m0=v(.0f,2.268f,.314f),m1=v(.080f,2.256f,.298f),m2=v(.158f,2.238f,.215f);float m=su(ca(p,m0,m1,.027f,.035f,&t),ca(p,m1,m2,.035f,.012f),.02f);float ff=.0055f*sinf(p.y*190-p.x*150)+.003f*sinf(p.y*330-p.x*170+2);m=su(m,ca(p,m2,v(.186f,2.270f,.185f),.012f,.004f),.01f);pr(m+ff,BARBA,ff*140);}
  // cabelo
  {float h=su(el(p,v(0,2.43f,-.04f),v(.285f,.30f,.288f)),el(p,v(0,2.24f,-.11f),v(.225f,.14f,.19f)),.08f);float a=atan2f(p.x,-p.z);float w=a*(1.f+.35f*(2.45f-y))+.07f*sinf(y*19+a*3);float f=.013f*sinf(w*19)+.006f*sinf(w*43+y*20)+.0025f*sinf(w*95);
   h+=f;float fr=mix(-.075f,.055f,ss(2.38f,2.46f,y));h=sm(h,(p.z-fr)*.9f,.02f);h=sm(h,-(y-2.215f-.10f*ss(.0f,.22f,p.x)-.03f*sinf(w*19)),.02f);{float cor=len(v((p.y-2.35f)*.75f,(p.z+.045f),0))-.075f;if(p.x>.2f)h=sb(h,cor,.02f);}h=sm(h,y-2.62f,.02f);
   for(int i=0;i<4;i++){float an=.30f+i*.34f;V o=v(sinf(an)*.268f,2.44f-.012f*i,-cosf(an)*.285f);V e=o+v(sinf(an+.25f)*.050f,-.085f-.02f*(i%2),-cosf(an+.25f)*.05f);V e2=e+v(sinf(an)*.030f,-.004f,-cosf(an)*.03f);h=su(h,su(ca(p,o,e,.04f,.024f),ca(p,e,e2,.024f,.005f),.012f)+f*.5f,.018f);}
   pr(h,BARBA,f*70);}
  // boné
  {V C=v(0,2.545f,-.030f);float ab=.10f*(p.z);float d=el(p,C,v(.302f,.285f,.318f));float a=atan2f(p.x,p.z+.022f);float gomo=fabsf(sinf(a*3+1.5708f));float se=g(gomo,0,.035f)*ss(2.85f,2.80f,y);
   d+=.0055f*se;float base=2.543f+ab;float faixa=g(y-base,.036f,.004f);d+=.003f*faixa;d-=.004f*ss(.03f,.02f,y-base);
   bool tela=a>.98f;float cos1=pesp(gomo-.085f,y*1.2f)*.0022f;float mal=0;if(tela&&y>base+.045f&&y<2.805f){float u=a*46,vv=(y)*150;mal=max(0.f,sinf(u)*sinf(vv));d+=.0045f*mal;}d-=cos1;
   d=sm(d,-(y-base),.012f);pr(d,tela?TELA:BONE,se+faixa*.6f+(tela?mal:0),cos1*400);
   pr(el(p,v(0,2.831f,-.030f),v(.03f,.014f,.03f)),BONE,.2f);
   // aba
   float z=p.z-.215f;float ys=2.572f-.95f*p.x*p.x-.08f*z-.35f*z*z;float rad=sqrtf((p.x/.262f)*(p.x/.262f)+(max(z,0.f)/.245f)*(max(z,0.f)/.245f));float e=(rad-1)*.235f;if(z<0)e=max(fabsf(p.x)-.262f,-z-.09f);
   float ct=g(fmodf(rad*7.f+.5f,1.f),.5f,.10f)*(rad>.35f&&rad<.96f&&z>.02f);float gr=fabsf(p.y-ys)*.86f-.0125f+.0016f*ct;float ba=sm(gr,e,.014f);pr(ba,BONE,ct*.5f,rad>.965f?-1:0);
   // emblema
   float X=P.x,Y=p.y-2.690f;float em=max(d-.013f,(sqrtf(X*X/(.115f*.115f)+Y*Y/(.072f*.072f))-1)*.08f);if(p.z>0){float bo=sqrtf(X*X/(.115f*.115f)+Y*Y/(.072f*.072f));
     float fx=X+.012f,fy=Y+.002f;float corpo=(sqrtf(fx*fx/(.062f*.062f)+fy*fy/(.031f*.031f))-1)*.03f;float cau=max(fabsf(fy)-(fx-.035f)*.75f,max(.035f-fx,fx-.082f));float px=min(corpo,cau);em-=.0045f*ss(.004f,-.004f,px);em-=.004f*g(bo,.92f,.05f);pr(sm(em,.0f-1,.001f),EMB,px,bo);}}
  // lenço
  {float a=atan2f(p.x,p.z);float yy=1.985f+.05f*(-p.z)*.9f;float dob=.010f*sinf((y-yy)*95+a*3)+.006f*sinf(a*11+y*40);V q=v(p.x,(y-yy)*.95f,p.z+.01f);float R1=sqrtf(q.x*q.x+q.z*q.z);float d=sqrtf((R1-.168f)*(R1-.168f)+q.y*q.y)-.054f+dob;
   float t=(2.0f-y)/.20f;float zf=.205f+.075f*t+.012f*cosf(p.x*40)-.5f*p.x*p.x*2;float tri=max(max(fabsf(p.z-zf)-.012f,(fabsf(p.x)-.135f*(1-t))*.8f),max(y-2.0f,1.80f-y));d=su(d,tri-.006f+.004f*sinf(p.x*60+y*20),.03f);
   d=su(d,el(p,v(.0f,1.985f,.232f),v(.04f,.036f,.034f)),.012f);pr(d,LENCO,dob*60);}
 }
 // ---------- tronco
 if(y>1.0f&&y<2.2f&&p.x<.62f){
  float tb=torsoBase(p);float fol=.0065f*sinf(y*44+p.x*20+3*ns(p*5))*g(y,1.36f,.1f)+.006f*sinf(p.x*34-y*38+2*ns(p*6))*g(y,1.75f,.12f)*ss(.12f,.3f,p.x)+.004f*(ns(p*18)-.5f);
  float c=tb+fol;float carc=max(max(fabsf(P.x)-.030f,-(p.z)),-1.f);if(p.z>0){c=min(c,max(tb-.0085f,fabsf(P.x)-.030f));c-=.0018f*pesp(fabsf(P.x)-.023f,y);}c=max(c,1.2f-y);c=max(c,y-2.01f);
  // gola
  {F f;f.o=v(.085f,1.965f,.165f);f.y=nor(v(-.55f,.75f,-.35f));f.z=nor(v(.35f,.45f,.85f));f.z=nor(f.z-f.y*dot(f.z,f.y));f.x=cr(f.y,f.z);V q=loc(f,p);float go=max(bx(q,v(.075f,.062f,.014f),.012f),(q.x*.55f-q.y*.9f-.075f));go-=.0016f*pesp(r2(q.x,q.y,.066f,.053f,.01f),q.x+q.y);pr(go,CAMISA,.1f);}
  pr(c,CAMISA,fol*90);
  if(p.z>0)for(int i=0;i<5;i++){float by=1.34f+i*.125f;V q=v(P.x,y-by,0);float rr=sqrtf(q.x*q.x+q.y*q.y);if(rr<.05f){float b=max(rr-.0165f,fabsf(tb-.014f)-.006f);b+=.004f*(rr<.0075f&&rr>.002f);pr(b*.9f,EMB,9,0);}}
  // colete
  {float ab=.098f+.055f*ss(1.62f,1.95f,y)+.012f*ss(1.5f,1.3f,y);float dz=.0055f*sinf(y*36+p.x*15+4*ns(p*4))*g(y,1.36f,.08f)+.005f*sinf(p.x*26+y*30+3*ns(p*5))*g(y,1.6f,.07f);
   float cs=max(fabsf(tb-.032f)-.017f,1.265f-y);cs+=dz;float cava=el(p,v(.405f,1.80f,-.005f),v(.135f,.205f,.235f));float fr=p.z>0?ab-p.x:-1;cs=sm(cs,fr,.014f);cs=sb(cs,cava,.014f);cs=sm(cs,y-1.985f+.0f*p.x,.014f);cs=sm(cs,1.27f-y,.012f);if(y>1.7f)cs=sm(cs,p.x-.325f,.014f);
   float bor=min(min(p.z>0?fabsf(p.x-ab):9.f,fabsf(cava)),fabsf(y-1.27f));if(y>1.85f)bor=min(bor,fabsf(p.x-.325f));cs-=.0055f*ss(.020f,.013f,bor);float pt=pesp(bor-.026f,y+p.x*.7f);cs-=.002f*pt;float cost=0;if(p.z<0){cost=g(y,1.80f,.004f)+g(p.x,.0f,.004f)*(y<1.8f);cs+=.004f*cost;}
   pr(cs,COLETE,dz*80+cost*-1.5f-ss(.012f,.0f,fabsf(bor-.021f))*.35f,pt);
   // zíper
   if(p.z>0){float zz=max(max(fabsf(p.x-ab+.009f)-.0085f,fabsf(tb-.034f)-.012f),max(1.29f-y,y-1.86f));float den=sinf(y*330);zz=max(zz,-(den*.004f+.002f)*1.f);pr(zz,BRONZE,den);}
   // bolsos
   for(int i=0;i<2;i++){V q=loc(FP[i],p);float w=i?.092f:.074f,h=i?.088f:.066f;V qb=q;qb.y+=.006f;float bul=.012f*(1-cl((q.x*q.x)/(w*w)))*(1-cl((q.y*q.y)/(h*h)));float b=bx(v(qb.x,qb.y,q.z-.052f),v(w,h,.030f+bul),.014f);float e=-r2(qb.x,qb.y,w,h,.014f);float pt=pesp(e-.013f,qb.x+qb.y);b-=.0018f*pt;b+=.0035f*sinf(q.x*60+q.y*25+i)*g(q.y,-h*.5f,h*.4f)*.6f;pr(b,COLETE,.15f,pt);
     float ay=h-.012f;float ap=q.y-ay;float bico=.018f*(1-fabsf(q.x)/w);V qa=v(q.x,ap+.018f,q.z-.066f);float a=bx(qa,v(w+.007f,.034f,.026f),.012f);a=max(a,-(ap+.036f+bico)*.9f);float ea=min(-r2(q.x,ap+.018f,w+.007f,.034f,.01f),ap+.036f+bico);float p2=pesp(ea-.011f,q.x);a-=.0018f*p2;pr(a,COLETE,.35f,p2);
     float rr=len(v(q.x,ap+.022f,0));float bt=max(rr-.0125f,fabsf(q.z-.094f)-.007f);bt+=.003f*(rr<.006f);pr(bt,BRONZE);}
   // argola e alça no peito
   {V q=loc(FI,v(-p.x,p.y,p.z));}
   if(p.z>0){V q=p-v(.17f,1.875f,.0f);V o=v(.172f,1.60f,0);}
  }
  // isca artificial e mosca no peito esquerdo dele (x>0) ; alicate do outro lado
  if(P.x>0&&p.z>0){V q=loc(FP[0],P);q.y-=.115f;q.z-=.058f;float c1=cosf(-.5f),s1=sinf(-.5f);V k=v(q.x*c1-q.y*s1,q.x*s1+q.y*c1,q.z);
    float is=el(k,v(-.005f,0,.006f),v(.047f,.0165f,.0145f));is=su(is,max(el(k,v(.05f,0,.004f),v(.022f,.022f,.005f)),-1.f),.008f);pr(is,ISCA,k.x,k.y);
    float an=min(to(k,v(-.022f,-.030f,.006f),v(0,0,1),.012f,.0026f),ca(k,v(-.01f,-.016f,.006f),v(-.01f,-.03f,.006f),.0026f,.0026f));an=max(an,-(k.x+.026f)*1.f*(k.y>-.03f));pr(an,VIDRO,1);pr(ca(k,v(.028f,-.014f,.006f),v(.026f,-.036f,.008f),.0028f,.0022f),VIDRO,1);}
  if(P.x<0&&p.z>0){V q=loc(FP[0],p);q.y-=.112f;q.z-=.05f;for(int i=0;i<2;i++){V k=v(q.x-(i?.035f:-.03f),q.y,q.z);float aa=atan2f(k.y,k.x);float pl=el(k,v(0,0,.004f),v(.028f,.028f,.013f))+.006f*sinf(aa*9)+.002f*sinf(aa*23);pr(pl,ISCA,5+i,len(k));}}
 }
 // ---------- braços
 if(p.x>.25f&&y>.75f){
  float t,t2;float b=ca(p,OMB,COT,.132f,.120f,&t);V dir=nor(COT-OMB);V q=p-OMB;float al=dot(q,dir);V rad=q-dir*al;float an=atan2f(rad.z,dot(rad,nor(cr(dir,v(0,0,1)))));
  float fo=.007f*sinf(al*62+an*2+3*ns(p*6))*ss(.08f,.3f,al)+.007f*sinf(al*40-an*2.5f)*g(al,.10f,.08f)+.003f*(ns(p*20)-.5f);b+=fo;b=max(b,al-.415f);float cost=g(an,-1.6f,.03f);b+=.003f*cost;
  b+=.0035f*g(al,.045f,.006f);pr(b*.95f,CAMISA,fo*80-cost*.6f);
  float L0=al-.385f;float pu=sm(len(rad)-.142f-.005f*sinf(an*4+1)-.004f*sinf(an*9),fabsf(L0)-.052f,.022f);pu=sb(pu,len(rad)-.10f,.01f);pu+=.004f*g(L0,.012f+.006f*sinf(an*2),.005f);float pp=pesp(fabsf(L0)-.043f,an*.13f);pu-=.0016f*pp;pr(pu,CAMISA,.1f-.7f*g(L0,.012f+.006f*sinf(an*2),.007f),pp);
  // antebraço
  V d2=nor(PUL-COT);float f=ca(p,COT,mix(COT,PUL,.35f),.098f,.104f);f=su(f,ca(p,mix(COT,PUL,.35f),PUL,.104f,.060f,&t2),.05f);
  V h=loc(MAO,p);h.y=-h.y;const float EM=1.14f;h=h*(1/EM); // y cresce para os dedos
  // palma: x = espessura (dorso +), z = largura (polegar +)
  float pa=bx(v(h.x-.004f,h.y-.085f,h.z-.006f),v(.036f,.078f,.070f),.034f);pa=su(pa,el(h,v(-.010f,.075f,.055f),v(.034f,.055f,.034f)),.03f);pa=su(pa,ca(h,v(0,-.02f,0),v(0,.05f,.004f),.050f,.046f),.045f);
  float unha=0,junta=0;
  for(int i=0;i<4;i++){float z=.054f-i*.0355f;float ln=(i==0?.078f:i==1?.088f:i==2?.082f:.064f);float ra=i==3?.0185f:.0215f;V a0=v(.008f,.150f-(i==3?.012f:0)-(i==0?.004f:0),z);V a1=a0+v(-.012f,ln*.52f,(1.5f-i)*.0045f);V a2=a1+v(-.026f,ln*.40f,(1.5f-i)*.001f);V a3=a2+v(-.030f,ln*.22f,0);
   float de=su(ca(h,a0,a1,ra*1.06f,ra),su(ca(h,a1,a2,ra,ra*.95f),ca(h,a2,a3,ra*.95f,ra*.86f),.006f),.006f);de+=.0016f*(g(len(h-a1),ra,.006f)*(h.x>a1.x));pa=su(pa,de,.0075f);pa=su(pa,el(h,a0+v(.013f,-.004f,0),v(.014f,.017f,.015f)),.012f);
   V n=h-(a3+v(.012f,-.004f,0));float un=len(v(n.x*1.4f,n.y*.75f,n.z*.95f));if(un<.0145f&&h.x>a3.x+.004f)unha=1;if(len(h-a1)<ra*1.35f&&h.x>a1.x)junta=.5f;}
  {V a0=v(-.012f,.045f,.062f),a1=v(-.022f,.100f,.105f),a2=v(-.030f,.150f,.112f);float de=su(ca(h,a0,a1,.031f,.0255f),ca(h,a1,a2,.0255f,.021f),.01f);pa=su(pa,de,.018f);V n=h-(a2+v(.010f,-.002f,.008f));if(len(n)<.016f&&h.z>a2.z)unha=1;}
  f=su(f,pa*EM,.03f);pr(f,PELE,unha?2:junta);
  // relógio / pulseira
  V wv=p-(PUL-d2*.045f);float wa=dot(wv,d2);V wr=wv-d2*wa;float wl=len(wr);if(P.x>0){pr(sm(fabsf(wl-.071f)-.0085f,fabsf(wa)-.022f,.006f),CINTO,.0f);V k=v(h.x-.074f,h.y+.045f,h.z);float ds=len(v(0,k.y,k.z));pr(sm(ds-.036f,fabsf(k.x)-.014f,.006f),BRONZE);pr(max(ds-.028f,fabsf(k.x-.004f)-.0125f),RELOGIO,k.y,k.z);}
  else{float tr=.004f*sinf(atan2f(wr.z,wr.x+wr.y)*14+wa*300);pr(to(p,PUL-d2*.04f,d2,.069f,.0105f)+tr,LENCO,tr*80,5);}
 }
 // ---------- quadril, pernas
 if(y<1.42f){
  V H=v(.155f,1.13f,-.005f),J=v(.195f,.70f,.012f),T=v(.205f,.33f,-.02f);float q=su(el(p,v(0,1.16f,0),v(.318f,.17f,.245f)),ca(p,v(.09f,1.12f,-.06f),v(.12f,1.05f,-.07f),.16f,.15f),.06f);
  float l=su(ca(p,H,J,.178f,.142f),ca(p,J,T,.142f,.138f),.05f);q=su(q,l,.05f);float an=atan2f(p.x-.195f,p.z);
  float fo=.011f*sinf(y*54+an*2.2f+3*ns(p*4))*g(y,.45f,.10f)+.0085f*sinf(y*46-an*2+3*ns(p*5))*g(y,.71f,.08f)*(p.z<.06f?1.f:.55f)+.007f*sinf(y*30+p.x*34+2*ns(p*5))*g(y,1.04f,.07f)+.0035f*(ns(p*16)-.5f);
  float cs=g(an,1.62f,.02f)*(p.x>.2f);q+=fo+.0035f*cs;float cp=pesp(fabsf(an-1.62f)-.075f,y)*(p.x>.2f);q-=.0016f*cp;
  if(p.z>0&&y>.98f){float br=g(P.x,.012f-.0f*(y),.004f);q+=.004f*br;q-=.0016f*pesp(P.x-.05f+.12f*ss(1.08f,1.0f,y)*0,y);}
  // bolso da frente
  {float lin=p.x-.175f-(1.235f-y)*.55f;if(p.z>.05f&&y>1.05f&&y<1.24f)q+=.005f*g(lin,0,.005f);}
  q=max(q,y-1.26f);q=max(q,.325f-y);pr(q*.93f,CALCA,fo*70-cs*.7f,cp);
  // joelheira
  if(p.z>0){float X=p.x-.197f,Y=y-.705f;float e=-r2(X,Y,.088f,.105f,.025f);float k=max(q-.0085f,-e);float pt=pesp(e-.012f,X+Y);pr(k-.0018f*pt,REMENDO,fo*70,pt);}
  // bolso cargo
  {F f;f.o=v(.345f,.905f,.005f);f.z=nor(v(1,.10f,.06f));f.y=nor(v(-.09f,1,0));f.x=cr(f.y,f.z);V k=loc(f,p);float b=bx(v(k.x,k.y,k.z),v(.078f,.092f,.034f),.016f);float e=-r2(k.x,k.y,.078f,.092f,.016f);float pr1=g(k.x,0,.006f);b+=.004f*pr1*(k.y<.05f);float pt=pesp(e-.012f,k.x+k.y);b-=.0017f*pt;b+=.003f*sinf(k.y*55+k.x*20);pr(b,CALCA,.1f-pr1*.6f,pt);
   float a=bx(v(k.x,k.y-.082f,k.z-.006f),v(.086f,.033f,.036f),.012f);float ea=-r2(k.x,k.y-.082f,.086f,.033f,.012f);float p2=pesp(ea-.011f,k.x);pr(a-.0017f*p2,CALCA,.3f,p2);for(int s=-1;s<=1;s+=2)pr(max(len(v(k.x-s*.052f,k.y-.076f,0))-.0105f,fabsf(k.z-.043f)-.006f),BRONZE);}
  // cinto
  {float ba=su(el(p,v(0,1.16f,0),v(.318f,.19f,.245f)),el(p,v(0,1.42f,.015f),v(.325f,.30f,.25f)),.16f);float yy=y-1.243f;float c=sm(fabsf(ba-.012f)-.017f,fabsf(yy)-.036f,.008f);float pt=pesp(fabsf(yy)-.027f,atan2f(p.x,p.z)*.3f);c-=.0015f*pt;pr(c,CINTO,0,pt);
   for(float a:{.55f,1.35f,2.4f}){V d=v(sinf(a),0,cosf(a));V o=v(d.x*.30f,1.243f,d.z*.232f);F f;f.o=o;f.z=nor(v(d.x/.30f,0,d.z/.232f));f.y=v(0,1,0);f.x=cr(f.y,f.z);V k=loc(f,p);pr(bx(v(k.x,k.y,k.z-.012f),v(.0165f,.052f,.030f),.008f),CALCA,.3f);}
   if(p.z>0){V k=v(P.x,yy,p.z-.302f);float fv=max(fabsf(r2(k.x,k.y,.054f,.043f,.018f))-.0095f,fabsf(k.z)-.013f)-.003f;pr(fv,BRONZE,.3f);pr(ca(k,v(0,0,.012f),v(.05f,0,.014f),.0062f,.005f),BRONZE);}
   // bainha com faca e carretel na cintura
   if(P.x<0){V k=p-v(.335f,1.13f,.075f);float cc=bx(v(k.x*.96f+k.z*.25f,k.y,k.z*.96f-k.x*.25f),v(.024f,.105f,.036f),.018f);cc=max(cc,-(k.y+.10f)-(.03f-fabsf(k.z))*.5f);float pt=pesp(-r2(k.z,k.y,.036f,.105f,.018f)-.009f,k.y);pr(cc-.0015f*pt,CINTO,.2f,pt);pr(ca(p,v(.345f,1.23f,.07f),v(.36f,1.325f,.055f),.0185f,.022f)+.002f*sinf(y*260),SOLA,.4f);pr(el(p,v(.345f,1.232f,.07f),v(.028f,.009f,.032f)),BRONZE);}
   else{V k=p-v(.37f,1.155f,.05f);float R=sqrtf(k.y*k.y+k.z*k.z);float ab=fabsf(k.x);pr(max(R-.058f,fabsf(ab-.028f)-.006f)-.002f,SOLA,.6f);pr(max(R-.046f+.0025f*sinf(k.x*700),ab-.024f),LINHA,sinf(k.x*700));pr(max(R-.015f,ab-.04f),BRONZE);}}
  // barra dobrada e meia
  {V k=p-v(.205f,.355f,-.018f);float R=sqrtf(k.x*k.x+k.z*k.z),aa=atan2f(k.z,k.x);float b=sm(fabsf(R-.146f-.005f*sinf(aa*3+1)-.003f*sinf(aa*8))-.018f,fabsf(k.y-.012f)-.040f,.016f);float pt=pesp(k.y-.04f,aa*.14f);pr(b-.0015f*pt,CALCA,.45f,pt);
   float m=sm(fabsf(R-.112f+.0f)-.026f-.005f*fabsf(sinf(aa*17)),fabsf(k.y+.052f)-.034f,.018f);pr(m,MEIA,fabsf(sinf(aa*17)),k.y);}
  // bota
  if(y<.42f){V k=p-v(.21f,0,0);k.x-=.10f*k.z*.35f;float cano=ca(k,v(0,.17f,-.03f),v(0,.325f,-.025f),.112f,.122f);float pe=su(el(k,v(0,.125f,.135f),v(.108f,.090f,.155f)),el(k,v(0,.135f,-.035f),v(.104f,.11f,.115f)),.09f);float d=su(cano,pe,.07f);d+=.0045f*sinf(y*85+k.z*30)*g(k.z,.06f,.05f)*g(y,.20f,.05f)+.002f*(ns(p*26)-.5f);
   float gola=to(k,v(0,.325f,-.025f),v(0,1,0),.112f,.026f);d=su(d,gola,.012f);float bic=k.z-.165f+.35f*fabsf(k.x)*fabsf(k.x)*6;d-=.0055f*ss(-.004f,.004f,bic);float pt=pesp(bic+.012f,k.x)+pesp(bic+.024f,k.x);float cal=-k.z-.055f;d-=.005f*ss(-.004f,.004f,cal-.0f)*(y<.24f);pt+=pesp(cal+.012f,y)*(y<.24f);d-=.0014f*pt;
   // língua e abertura
   float lin=max(fabsf(k.x)-.034f,-(k.z));if(k.z>.03f&&y>.19f){float gg=ss(.040f,.033f,fabsf(k.x))*ss(.19f,.215f,y);d+=.008f*gg;}
   d=max(d,.052f-y);pr(d,BOTA,(k.z>.03f&&y>.2f&&fabsf(k.x)<.034f)?-.8f:ss(-.004f,.004f,bic)*.5f,pt);
   float so=su(el(v(k.x,0,k.z),v(0,0,.125f),v(.126f,1,.180f)),el(v(k.x,0,k.z),v(0,0,-.04f),v(.115f,1,.13f)),.09f);float de=.008f*(sinf(atan2f(k.x,k.z-.04f)*26)>0.2f)*(y<.036f);float s=sm(so+de,fabsf(y-.034f)-.034f,.008f);s+=.003f*g(y,.044f,.004f);pr(s,SOLA,0);pr(sm(so-.0025f,fabsf(y-.066f)-.006f,.003f),LINHA,sinf(atan2f(k.x,k.z-.04f)*90));
   for(int i=0;i<5;i++){float yy=.205f+i*.031f;float zz=.128f-.012f*i-.030f*ss(0,3,i);zz=.150f-i*.0135f-(i>1?.004f*(i-1):0);float t;V a=v(-.040f,yy,zz-.004f),b=v(.040f,yy+.024f,zz-.012f);float c=ca(k,a,b,.0068f,.0068f,&t);V a2=v(.040f,yy,zz-.004f),b2=v(-.040f,yy+.024f,zz-.012f);c=min(c,ca(k,a2,b2,.0068f,.0068f));V m=v(0,0,.010f*(1-(k.x/.04f)*(k.x/.04f)));c=min(ca(k-m,a,b,.0068f,.0068f),ca(k-m,a2,b2,.0068f,.0068f));pr(c,LINHA,sinf((k.x+k.y)*420));V o=v(fabsf(k.x)-.045f,y-yy,k.z-zz+.006f);pr(fabsf(len(v(o.x,o.y,0))-.0075f)+fabsf(o.z)*.35f-.0045f,BRONZE);}
   {V o=v(0,.352f,.082f);for(int s=-1;s<=1;s+=2){V n=nor(v(s*.45f,.5f,.75f));V q2=k-(o+v(s*.034f,-.004f,.010f));float h=dot(q2,n);V u=q2-n*h;u.x*=.72f;pr(sqrtf((len(u)-.022f)*(len(u)-.022f)+h*h)-.0062f,LINHA,.3f);pr(ca(k,o+v(0,0,.012f),o+v(s*.045f,-.075f,.040f),.0062f,.0058f),LINHA,.3f);}pr(el(k,o+v(0,0,.012f),v(.013f,.012f,.011f)),LINHA,.3f);}}
 }
 return r;}
static V normal(V p,float e){V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);return nor(a*mapa(p+a*e).d+b*mapa(p+b*e).d+c*mapa(p+c*e).d+d*mapa(p+d*e).d);}
static V hex(uint32_t h){auto f=[](float c){c/=255;return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);};return v(f(h>>16&255),f(h>>8&255),f(h&255));}
static V cor(V p,V n,S s){float a=s.a,b=s.b;V c;float px=fabsf(p.x);float man=ns(p*7)*.6f+ns(p*17)*.4f;float fino=ns(p*150);
 switch(s.m){
  case PELE:{c=hex(0xd99a6c);if(p.y>2){float bo=g(px,.125f,.055f)*g(p.y,2.295f,.045f)*(p.z>.1f),na=g(px,0,.05f)*g(p.y,2.30f,.045f)*(p.z>.27f);c=mix(c,hex(0xd2654a),cl(bo*.55f+na*.5f));c=mix(c,hex(0xc97b55),cl((px>.25f)*.45f));c=mix(c,hex(0xb0714d),.35f*g(p.y,2.335f,.02f)*g(px,.1f,.05f)*(p.z>.15f));if(a>.5f)c=mix(c,hex(0xb97a55),.45f);}else{c=mix(c,hex(0xc9714f),a==2?.0f:cl(a)*.6f);if(a==2)c=hex(0xf0c3a2);if(p.y<1.18f)c=mix(c,hex(0xcf8560),.25f);}c=c*(.93f+.14f*man);break;}
  case BARBA:{c=mix(hex(0x2a170e),hex(0x7a4a2a),cl(.42f-a*.55f+.25f*(fino-.5f)));c=mix(c,hex(0x9a6238),.18f*ss(.2f,.9f,n.y));break;}
  case OLHO:{ // a,b direção; olhar levemente para o centro
   float gx=a*(p.x<0?-1:1);/*lado*/ float ix=gx-(-.05f),iy=b-.02f;float d=sqrtf(ix*ix+iy*iy);c=hex(0xf6efe4);c=mix(c,hex(0xe6cfc0),ss(.6f,.95f,d)*.5f);if(d<.60f){float an=atan2f(iy,ix);float ir=ns(v(an*6,d*9,1));c=mix(hex(0x5a3315),hex(0xb87a34),ss(.24f,.55f,d)*(.55f+.6f*ir));c=mix(c,hex(0x2a1508),ss(.51f,.60f,d));}if(d<.30f)c=hex(0x0b0706);float hx=a-.15f,hy=b-.22f;if(hx*hx+hy*hy<.017f)c=v(1,1,1);hx=a+.14f;hy=b+.17f;if(hx*hx+hy*hy<.0035f)c=v(.8f,.8f,.8f);break;}
  case BONE:c=hex(0xd9581f)*(.90f+.2f*man);c=c*(1-.35f*cl(a));if(b>.2f)c=mix(c,hex(0xf4c58a),.8f);if(b<0)c=hex(0xa53c12);c=c*(.95f+.1f*fino);break;
  case TELA:c=hex(0xe8dcc2);c=mix(c,hex(0x6e5a44),cl(a)*.85f);if(b>.2f)c=hex(0xffffff);break;
  case EMB:if(a>8){c=hex(0xf2e3c4)*(.8f+.3f*man);break;}c=hex(0xf6ead0);if(b>.86f)c=hex(0x1d5560);if(a<0){c=mix(hex(0x1f6f78),hex(0x2f98a0),ss(-.02f,.02f,p.y-2.690f));float l=sinf(p.x*260+sinf(p.y*300));c=c*(.85f+.15f*(l>0));}if(len(v(p.x+.045f,p.y-2.696f,0))<.006f)c=hex(0xfff6df);c=c*(.93f+.12f*(sinf(p.x*700+p.y*300)>0));break;
  case LENCO:{if(b==5){c=mix(hex(0x7a3b1c),hex(0xe0b04a),.5f+.5f*(a>0));break;}c=hex(0xb3261f)*(.88f+.24f*man);float an=atan2f(px,p.z);float u=(p.y>1.965f?an*8.5f:px*42),w=p.y*42;float fu=u-floorf(u)-.5f,fw=w-floorf(w)-.5f;float d=sqrtf(fu*fu+fw*fw);if(d<.17f)c=hex(0xf7e6c6);else if(d>.27f&&d<.33f)c=mix(c,hex(0xf0cfa6),.75f);c=c*(1-.25f*cl(a));break;}
  case CAMISA:c=hex(0x1f6673);c=mix(c,hex(0x2f8590),cl(n.y*.6f+.15f));c=c*(.88f+.2f*man)*(.95f+.1f*(sinf(p.x*900)*sinf(p.y*900)>0));c=c*(1-.28f*cl(a));if(b>.2f)c=mix(c,hex(0x7fc0c4),.7f);break;
  case COLETE:c=hex(0xc2611f);c=mix(c,hex(0xdd8434),cl(n.y*.55f+.12f));c=c*(.84f+.28f*man)*(.95f+.1f*fino);c=c*(1-.32f*cl(a))*(1+.10f*cl(-a));if(b>.2f)c=mix(c,hex(0xf2c07c),.75f);break;
  case BRONZE:c=mix(hex(0x8a5a1c),hex(0xf0c65a),cl(.45f+n.y*.5f+.25f*(man-.5f)));if(a<-.1f)c=c*.45f;break;
  case CINTO:c=hex(0x4d2a18)*(.8f+.45f*man);if(b>.2f)c=hex(0xa8743f);break;
  case CALCA:c=hex(0xa98f61);c=mix(c,hex(0xc4ab7a),cl(n.y*.5f+.15f));c=c*(.84f+.26f*man)*(.95f+.1f*(sinf((p.x+p.y)*800)>0));c=mix(c,hex(0x6d5334),.45f*ss(.62f,.36f,p.y)*(.5f+man*.8f));c=c*(1-.26f*cl(a));if(b>.2f)c=mix(c,hex(0xe2cd9a),.6f);break;
  case REMENDO:c=hex(0x7d623c)*(.85f+.3f*man)*(.95f+.1f*fino);if(b>.2f)c=hex(0xdcc690);break;
  case MEIA:c=mix(hex(0x9c8c74),hex(0xf0e6cf),a);if(fabsf(b+.05f)<.009f)c=mix(hex(0x7a1c16),hex(0xc0392b),a);break;
  case BOTA:c=hex(0x6a3a1e);c=mix(c,hex(0x9a5c32),.6f*ss(.45f,.8f,man)+.25f*cl(n.y));c=c*(.9f+.2f*fino);if(a<0)c=c*.6f;c=c*(1-.15f*cl(a));if(b>.2f)c=mix(c,hex(0xe6bd84),.8f);c=mix(c,hex(0x8a7353),.45f*ss(.12f,.05f,p.y));break;
  case SOLA:c=a>.5f?hex(0x2b2f36):a>.3f?hex(0x5b3a22):hex(0x2c211b);c=c*(.85f+.35f*man);break;
  case LINHA:c=mix(hex(0xb79a6a),hex(0xf3e2b8),.5f+.5f*a);break;
  case LABIO:c=hex(0xb5604a);break;
  case RELOGIO:{float d=sqrtf(a*a+b*b);c=hex(0x15323a);if(d>.0235f)c=hex(0xf2e6c8);float an=atan2f(a,b);if(d>.017f&&d<.0225f&&cosf(an*12)>.75f)c=hex(0xf7eccf);if(d<.017f&&(fabsf(a)<.0018f&&b>0||fabsf(a-b)<.0024f&&a<0))c=hex(0xf7eccf);break;}
  case ISCA:if(a>4.5f){float an=atan2f(p.y-1.85f,px);c=a>5.5f?hex(0x3f9a3c):hex(0xe2a21f);c=mix(c,a>5.5f?hex(0xf4e04a):hex(0xd63a24),ss(.018f,.006f,b));c=c*(.8f+.4f*fino);}else{c=b>.002f?hex(0xd8291f):hex(0xf8f2e2);if(len(v(a+.036f,b-.004f,0))<.0065f)c=hex(0x101010);if(a>.034f)c=hex(0xf0a020);if(fabsf(a-.008f)<.003f||fabsf(a+.008f)<.003f)c=c*.55f;}break;
  case VIDRO:c=a>1.5f?hex(0xfbf4e6):hex(0xb9c2c8);break;
  default:c=v(.5,.5,.5);}
 return c;}
extern "C"{
void campo(float x0,float y0,float z0,float h,int nx,int ny,int nz,float*o){prep();
#pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<ny;j++){for(int i=0;i<nx;i++){int k=0;while(k<nz){float d=mapa(v(x0+i*h,y0+j*h,z0+k*h)).d;int pula=(int)(fabsf(d)/h*.35f)-3;o[((size_t)i*ny+j)*nz+k]=d;k++;for(int q=0;q<pula&&k<nz;q++,k++)o[((size_t)i*ny+j)*nz+k]=d;}}}}
// assenta pontos na superfície e devolve normal e cor
void pinta(int n,float*P,float*N,float*C,int assenta){prep();
#pragma omp parallel for schedule(dynamic,512)
 for(int i=0;i<n;i++){V p=v(P[i*3],P[i*3+1],P[i*3+2]);V nn=normal(p,.0022f);if(assenta){for(int k=0;k<3;k++){float d=mapa(p).d;d=cl(d,-.02f,.02f);p=p-nn*(d*.8f);}nn=normal(p,.0018f);}
  S s=mapa(p-nn*.0008f);V c=cor(p,nn,s);
  float ao=0,w=1,ts=0;for(int k=1;k<=5;k++){float h=.010f*k*k*.55f+.006f;ao+=w*max(0.f,h-mapa(p+nn*h).d)/h;ts+=w;w*=.8f;}ao=cl(1-1.05f*ao/ts);float cav=cl(1-max(0.f,.007f-mapa(p+nn*.007f).d)/.007f*.8f);
  float o=ao*mix(.72f,1.f,cav);if(s.m==OLHO||s.m==VIDRO)o=mix(1,o,.55f);V som=s.m==PELE?v(.62f,.38f,.32f):v(.36f,.33f,.42f);c=v(c.x*mix(som.x,1,o),c.y*mix(som.y,1,o),c.z*mix(som.z,1,o));
  P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;N[i*3]=nn.x;N[i*3+1]=nn.y;N[i*3+2]=nn.z;C[i*3]=c.x;C[i*3+1]=c.y;C[i*3+2]=c.z;}}
}
