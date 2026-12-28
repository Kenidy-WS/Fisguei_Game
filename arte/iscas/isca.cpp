// Iscas esculpidas por campo de distância e fotografadas com luz de estúdio. Uso: ./isca <n> <tam> saida.rgba
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
using namespace std;struct V{float x,y,z;};
static V v(float a,float b,float c){return{a,b,c};}static V operator+(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V operator-(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}static V operator*(V a,float k){return v(a.x*k,a.y*k,a.z*k);}static V operator*(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static float len(V a){return sqrtf(dot(a,a));}static V nor(V a){return a*(1/max(1e-9f,len(a)));}
static float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}static float mix(float a,float b,float t){return a+(b-a)*t;}static V mix(V a,V b,float t){return a+(b-a)*t;}static float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}static float g(float x,float c,float w){x=(x-c)/w;return expf(-x*x);}
static float su(float a,float b,float k){float h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}static float sb(float a,float b,float k){return -su(-a,b,k);}static float sm(float a,float b,float k){return -su(-a,-b,k);}
static float el(V p,V c,V r){p=p-c;float a=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),b=len(v(p.x/r.x/r.x,p.y/r.y/r.y,p.z/r.z/r.z));return b<1e-6f?-min(r.x,min(r.y,r.z)):a*(a-1)/b;}
static float ca(V p,V a,V b,float r1,float r2,float*T=0){V d=b-a;float t=cl(dot(p-a,d)/dot(d,d));if(T)*T=t;return len(p-a-d*t)-mix(r1,r2,t);}
static float to(V p,V c,V n,float R,float r){p=p-c;float h=dot(p,n);float q=len(p-n*h)-R;return sqrtf(q*q+h*h)-r;}
static float hs(int a,int b,int c){unsigned h=a*374761393u+b*668265263u+c*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
static float ns(V p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float x=p.x-i,y=p.y-j,z=p.z-k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);auto L=[&](int a,int b){return mix(hs(i,j+a,k+b),hs(i+1,j+a,k+b),x);};return mix(mix(L(0,0),L(1,0),y),mix(L(0,1),L(1,1),y),z);}
static V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}static V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}static V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
static V hex(unsigned h){auto f=[](float c){c/=255;return powf(c,2.2f);};return v(f(h>>16&255),f(h>>8&255),f(h&255));}
enum{METAL=1,VERME,MASSA,FOLHA,FRUTA,GALHO,CORPO,OLHO,BOCA,ANEL,SAPO,PENA,VIDRO,OURO,ROLHA,ROTULO,CORDA,ESTRELA,PATA};
struct H{float d;int m;V q;float a;};
static int N;struct Pt{V p;float r,s;};static vector<Pt> VM;
static float perf(const float(*P)[2],int n,float x){if(x<=P[0][0])return P[0][1];for(int i=1;i<n;i++)if(x<=P[i][0]){float t=(x-P[i-1][0])/(P[i][0]-P[i-1][0]);auto G=[&](int j){return P[max(0,min(n-1,j))][1];};float a=G(i-2),b=G(i-1),c=G(i),d=G(i+1);return b+.5f*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));}return P[n-1][1];}
static void prep(){V K[]={v(-.98f,.30f,.05f),v(-.80f,.02f,.10f),v(-.50f,-.10f,.18f),v(-.20f,.20f,.16f),v(.06f,.42f,.02f),v(.34f,.22f,-.12f),v(.44f,-.16f,.02f),v(.62f,-.44f,.16f),v(.90f,-.34f,.10f),v(1.02f,-.06f,.02f)};int n=10;float s=0;V u=K[0];for(int i=0;i<n-1;i++)for(int j=0;j<12;j++){float t=j/12.f;auto G=[&](int k){return K[max(0,min(n-1,k))];};V a=G(i-1),b=G(i),c=G(i+1),d=G(i+2);V p=b+((c-a)+((a*2-b*5+c*4-d)+((b-c)*3+d-a)*t)*t)*(.5f*t);s+=len(p-u);u=p;VM.push_back({p,0,s});}for(auto&q:VM){float k=q.s/s;q.r=.125f*powf(cl(k/.10f),.45f)*powf(cl((1-k)/.22f),.5f)+.012f+.012f*g(k,.30f,.05f);}}
static float gancho(V q,float e){ // anzol: haste para cima, curva para a esquerda, farpa
 float d=ca(q,v(0,1,0)*e,v(0,0,0),.055f*e,.055f*e);V b=q-v(-.30f,0,0)*e;float r=sqrtf(b.x*b.x+b.y*b.y);if(b.y<0)d=min(d,sqrtf((r-.30f*e)*(r-.30f*e)+q.z*q.z)-.055f*e);d=min(d,ca(q,v(-.60f,0,0)*e,v(-.62f,.34f,0)*e,.055f*e,.008f*e));d=min(d,ca(q,v(-.61f,.22f,0)*e,v(-.47f,.10f,0)*e,.030f*e,.006f*e));return min(d,to(q,v(0,1.09f,0)*e,v(0,0,1),.10f*e,.035f*e));}
static float garra(V q,float e){float d=1e9;d=to(q,v(0,.09f,0)*e,v(1,0,0),.075f*e,.024f*e);q.y+=.0f;d=min(d,ca(q,v(0,0,0),v(0,-.42f,0)*e,.034f*e,.034f*e));for(int i=0;i<3;i++){V b=ry(q,i*2.0944f+.45f);V c=b-v(.17f,-.42f,0)*e;float r=sqrtf(c.x*c.x+c.y*c.y);if(c.y<0)d=min(d,sqrtf((r-.17f*e)*(r-.17f*e)+b.z*b.z)-.030f*e);d=min(d,ca(b,v(.34f,-.42f,0)*e,v(.355f,-.20f,0)*e,.030f*e,.005f*e));}return d;}
static void pr(H&h,float d,int m,V q,float a=0){if(d<h.d)h={d,m,q,a};}
static float folha(V p,V a,V b,V n,float w,V&uv){V d=b-a;float L=len(d);d=d*(1/L);V s=nor(v(d.y*n.z-d.z*n.y,d.z*n.x-d.x*n.z,d.x*n.y-d.y*n.x));V q=p-a;float u=dot(q,d)/L,t=dot(q,s),h=dot(q,n);float k=cl(u),W=w*powf(max(0.f,sinf(3.1416f*powf(k,.78f))),.85f);h-=.16f*L*sinf(k*3.1f)*.5f-.9f*t*t/w*.6f-.012f*fabsf(sinf((k*9-fabsf(t)/w*1.6f)*3.1416f))*ss(0,.03f,fabsf(t));uv=v(k,t/w,0);float e=max(fabsf(t)-W,max(-u,u-1)*L);return sm(fabsf(h)-.016f,e,.02f)*.7f;}
static H mapa(V p){H h={1e9,0,p,0};
 if(N==0){pr(h,gancho(rz(p-v(.16f,-.42f,-.02f),.10f),1.12f),METAL,p);int b=0;float m=1e9,S=0;for(size_t i=0;i+1<VM.size();i++){float t;float d=ca(p,VM[i].p,VM[i+1].p,VM[i].r,VM[i+1].r,&t);if(d<m){m=d;b=i;S=mix(VM[i].s,VM[i+1].s,t);}}m+=.0075f*cosf(S*62);pr(h,m*.8f,VERME,p,S);(void)b;}
 if(N==1){V C[4]={v(-.42f,-.26f,.05f),v(.40f,-.28f,.10f),v(-.02f,.34f,-.02f),v(.02f,-.42f,.50f)};float R[4]={.41f,.39f,.42f,.24f};for(int i=0;i<4;i++){V q=p-C[i];float d=len(q);if(d-R[i]>.15f){pr(h,d-R[i]-.05f,MASSA,q,i);continue;}float b=.060f*(ns(q*3.2f+v(i*7,0,0))-.5f)+.014f*(ns(q*15+v(i*7,3,0))-.5f);float f=ns(q*8+v(0,i*5,9));{float r1=ns(q*4.5f+v(i*3,8,1));b+=.030f*g(r1,.5f,.022f)*ss(.45f,.62f,f);}pr(h,(d-R[i]+b)*.75f,MASSA,q,i);}
  V uv;float f=folha(p,v(-1.02f,-.50f,-.05f),v(1.0f,-.60f,.12f),nor(v(.05f,.86f,.50f)),.52f,uv);pr(h,f,FOLHA,uv);}
 if(N==2){V C[2]={v(-.34f,-.34f,.12f),v(.40f,-.18f,-.08f)};float R[2]={.46f,.42f};for(int i=0;i<2;i++){V q=rz(p-C[i],i?-.25f:.12f);float a=atan2f(q.x,q.z);float r=len(v(q.x,q.y*1.06f,q.z));float w=sqrtf(q.x*q.x+q.z*q.z);float d=r-R[i]-.018f*cosf(a*3+i)*ss(0,.3f,w);d+=.13f*g(w,0,.12f)*(q.y>0)+.03f*g(w,0,.05f)*(q.y<0);pr(h,d*.8f,FRUTA,q,i);}
  V T=v(.16f,.86f,-.10f);auto cur=[&](V a,V m,V b){float d=1e9;V u=a;for(int i=1;i<=10;i++){float t=i/10.f;V w=mix(mix(a,m,t),mix(m,b,t),t);d=min(d,ca(p,u,w,.032f,.030f));u=w;}return d;};float s=min(cur(v(-.30f,.02f,.12f),v(-.22f,.60f,.05f),T),cur(v(.33f,.14f,-.08f),v(.40f,.60f,-.10f),T));s=su(s,ca(p,T,v(.10f,1.0f,-.12f),.050f,.062f),.05f);pr(h,s*.9f,GALHO,p);
  V uv;pr(h,folha(p,v(.17f,.84f,-.08f),v(1.02f,.62f,.16f),nor(v(-.10f,.62f,.78f)),.25f,uv),FOLHA,uv);pr(h,folha(p,v(.13f,.84f,-.08f),v(-.62f,.88f,.14f),nor(v(.05f,.55f,.83f)),.20f,uv),FOLHA,uv);}
 if(N==3||N==4){bool S=N==3;static const float A[][2]={{-1.0f,.03f},{-.92f,.085f},{-.70f,.160f},{-.35f,.235f},{0,.275f},{.35f,.285f},{.62f,.255f},{.82f,.190f},{.95f,.105f},{1.0f,.03f}},B[][2]={{-.86f,.05f},{-.78f,.12f},{-.50f,.205f},{-.12f,.310f},{.25f,.400f},{.55f,.450f},{.70f,.455f},{.76f,.440f}};
  float x0=S?-1.f:-.86f,x1=S?1.f:.76f,X=cl(p.x,x0,x1),r=S?perf(A,10,X):perf(B,8,X);V q=v(p.x,p.y,p.z*1.12f);float w=sqrtf(q.y*q.y+q.z*q.z),d=(w-r)*.86f,ex=max(p.x-x1,x0-p.x);if(ex>0)d=sqrtf(ex*ex+max(0.f,w-r)*max(0.f,w-r));
  float at=atan2f(q.y,fabsf(q.z));float az=S?.0f:.0f;(void)az;if(d<.03f&&p.x<(S?.56f:.40f)){float u=p.x*(S?11.f:9.f),t=at*(S?3.6f:4.4f);float fi=floorf(t);u+=.5f*(((int)fi)&1);float fu=u-floorf(u)-.5f,ft=t-fi-.5f;d+=.0030f*ss(.30f,.52f,sqrtf(fu*fu+ft*ft))*ss(1.35f,1.0f,fabsf(at));}
  if(S){float gu=fabsf(p.x-.60f-.16f*q.y*q.y/(r*r+1e-4f));d+=.010f*g(gu,0,.020f);}
  else{float c=len(v((p.x-.99f)*.92f,p.y,p.z*1.12f))-.41f;d=sb(d,c,.03f);d+=.008f*g(p.x-.34f+.18f*q.y*q.y/(r*r),0,.020f);}
  bool dentro=!S&&p.x>.52f&&w<r-.035f;pr(h,d*.85f,dentro?BOCA:CORPO,v(p.x,q.y/max(r,.03f),at),S);
  V E=S?v(.755f,.055f,.165f):v(.47f,.12f,.385f);float rr=S?.068f:.095f;V z=v(p.x,p.y,fabsf(p.z));V n=nor(v(S?.25f:.10f,.20f,1));V ze=z-E;float hh=dot(ze,n),rad=len(ze-n*hh);float o=sqrtf(max(0.f,rad-rr)*max(0.f,rad-rr)+hh*hh)-.018f;o=min(o,el(z,E,v(rr*.96f,rr*.96f,rr*.55f)));V nx=nor(v(n.z,0,-n.x)),ny=v(0,1,0);pr(h,o*.9f,OLHO,v(dot(ze,nx)/rr,dot(ze,ny)/rr,rad/rr));
  pr(h,to(p,S?v(1.055f,.0f,0):v(.60f,-.50f,0),S?v(0,0,1):v(0,0,1),.055f,.017f),METAL,p);
  if(S){pr(h,garra(p-v(.28f,-.40f,0),.80f),METAL,p);pr(h,garra(p-v(-.42f,-.35f,0),.80f),METAL,p);pr(h,garra(rz(p-v(-1.09f,-.02f,0),-.42f),.62f),METAL,p);}
  else{pr(h,garra(p-v(.10f,-.50f,0),.92f),METAL,p);float rab=1e9;int im=0;for(int i=0;i<13;i++){float a=(i-6)*.105f,zz=((i*7)%5-2)*.05f;V b=v(-.84f,0,0),m=v(-1.05f,.10f*sinf(a)+a*.18f,zz),c=v(-1.30f-.05f*((i*5)%3),a*.62f-.05f,zz*2.2f);float d1=min(ca(p,b,m,.022f,.030f),ca(p,m,c,.030f,.007f));if(d1<rab){rab=d1;im=i;}}pr(h,rab,PENA,p,im%3);pr(h,to(p,v(-.85f,0,0),v(1,0,0),.052f,.022f),METAL,p);}}
 if(N==5){V q=v(fabsf(p.x),p.y,p.z);float d=el(q,v(0,-.04f,-.10f),v(.46f,.30f,.58f));d=su(d,el(q,v(0,.04f,.36f),v(.40f,.235f,.36f)),.14f);d=su(d,el(q,v(.235f,.255f,.36f),v(.165f,.165f,.17f)),.07f);d=su(d,ca(q,v(.20f,.215f,.18f),v(.25f,.17f,-.36f),.035f,.02f),.05f);
  float bo=el(q,v(0,.0f,.72f),v(.40f,.018f+.05f*q.x,.20f));d=sb(d,bo-.004f,.012f);d=su(d,ca(q,v(.33f,-.10f,-.42f),v(.74f,.02f,-.02f),.155f,.105f),.07f);d=su(d,ca(q,v(.74f,.02f,-.02f),v(.60f,-.17f,-.44f),.098f,.060f),.03f);d=su(d,ca(q,v(.60f,-.18f,-.44f),v(.84f,-.25f,-.14f),.055f,.045f),.03f);
  d=su(d,ca(q,v(.31f,-.10f,.28f),v(.52f,-.17f,.38f),.085f,.055f),.05f);d=su(d,ca(q,v(.52f,-.17f,.38f),v(.55f,-.26f,.60f),.050f,.042f),.03f);
  if(d<.03f)d+=.010f*(ns(p*11)-.5f)-.006f*ss(.80f,.92f,ns(p*9+v(4,4,4)))*(q.y>.02f);pr(h,d*.85f,SAPO,q,0);
  float dd=1e9;for(int i=-1;i<=1;i++){V a=v(.84f,-.25f,-.14f),b=v(.84f+.10f*i+.05f,-.29f,.11f-.06f*abs(i));dd=min(dd,min(ca(q,a,b,.034f,.020f),len(q-b)-.042f));a=v(.55f,-.26f,.60f);b=v(.55f+.10f*i,-.29f,.80f-.05f*abs(i));dd=min(dd,min(ca(q,a,b,.028f,.018f),len(q-b)-.036f));}pr(h,dd,PATA,q);
  V E=v(.262f,.285f,.415f),n=nor(v(.52f,.22f,.80f)),ze=q-E;float hh=dot(ze,n),rad=len(ze-n*hh),rr=.115f;pr(h,(len(q-v(.245f,.275f,.385f))-.142f),OLHO,v(dot(ze,nor(v(n.z,0,-n.x)))/rr,(ze.y-n.y*hh)/rr,rad/rr),1);
  pr(h,to(p,v(0,.02f,.765f),v(1,0,0),.060f,.017f),METAL,p);}
 if(N==6){float w=sqrtf(p.x*p.x+p.z*p.z);auto pote=[&](float o){float d=sm(w-.50f-o,fabsf(p.y+.24f)-.54f-o,.16f);d=su(d,sm(w-.33f-o,fabsf(p.y-.36f)-.16f-o,.03f),.14f);return d;};float d=pote(0);d=su(d,to(p,v(0,.50f,0),v(0,1,0),.335f,.040f),.03f);
  float at=atan2f(p.x,p.z);bool rot=p.z>0&&fabsf(at)<.62f&&fabsf(p.y+.26f)<.30f;float bri=sm(fabsf(at)*.5f-.33f,fabsf(p.y+.26f)-.31f,.05f);float lb=max(w-.522f,-(w-.49f));lb=sm(lb,bri,.02f);if(p.z<0)lb=9;(void)rot;pr(h,d*.9f,VIDRO,p);pr(h,lb*.7f,ROTULO,v(at*.52f,p.y+.26f,0));
  pr(h,(sm(w-.30f+.02f*p.y+.010f*(ns(p*14)-.5f),fabsf(p.y-.68f)-.17f,.05f))*.8f,ROLHA,p);pr(h,to(p,v(0,.30f,0),v(0,1,0),.350f,.030f)+.006f*sinf(at*40+p.y*60),CORDA,p);pr(h,to(p,v(0,.355f,0),v(0,1,0),.345f,.028f)+.006f*sinf(at*40+p.y*60),CORDA,p);
  V e=p-v(.66f,.62f,.30f);auto estr=[&](V e,float R){float a=atan2f(e.x,e.y),r=sqrtf(e.x*e.x+e.y*e.y);float m=fabsf(fmodf(a+6.2832f+.7854f,1.5708f)-.7854f);float lim=R*.26f/(sinf(m)+.26f*cosf(m));return sm(fabsf(e.z)-.030f*(1-.5f*r/R),(r-lim)*.45f,.02f);};pr(h,estr(e,.30f),ESTRELA,p);pr(h,estr(p-v(-.70f,.30f,.30f),.20f),ESTRELA,p);pr(h,estr(p-v(.74f,-.10f,.34f),.14f),ESTRELA,p);}
 return h;}
static V nrm(V p,float e){V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);return nor(a*mapa(p+a*e).d+b*mapa(p+b*e).d+c*mapa(p+c*e).d+d*mapa(p+d*e).d);}
static V tinta(H&h,V p,V n,float&gl,float&po){gl=.25f;po=24;V q=h.q;float m=.5f+.45f*(ns(p*4)*.6f+ns(p*11)*.4f-.5f);V c=hex(0xffffff);
 switch(h.m){case METAL:c=hex(0x9aa7ad);gl=1.1f;po=50;break;
 case VERME:{c=mix(hex(0xe8786a),hex(0xf59c8a),ss(-.2f,.9f,n.y+.35f*(m-.5f)));float k=h.a/VM.back().s;c=mix(c,hex(0xffc0ab),.8f*g(k,.30f,.055f));c=c*(.92f+.08f*cosf(h.a*62+3.14f));c=mix(c,hex(0x93342f),.25f*ss(.12f,0,k)+.15f*ss(.85f,1,k));gl=.55f;po=40;break;}
 case MASSA:{c=mix(hex(0xf3c463),hex(0xffe19b),m);float f=ns(q*8+v(0,h.a*5,9));{float r1=ns(q*4.5f+v(h.a*3,8,1));c=mix(c,hex(0xd99a45),.6f*g(r1,.5f,.022f)*ss(.45f,.62f,f));}if(ns(q*20+v(h.a,2,1))>.86f)c=mix(c,hex(0xf6a821),.45f);gl=.10f;break;}
 case FOLHA:{c=mix(hex(0x5fae3f),hex(0x8fd050),cl(.25f+.8f*m));float t=fabsf(q.y);c=mix(c,hex(0xd2ee8a),.85f*g(t,0,.045f));c=mix(c,hex(0x4a9636),.35f*ss(.5f,1,t));c=mix(c,hex(0xa7cf63),.35f*ss(.75f,1,fabsf(cosf((q.x*9-t*1.6f)*3.1416f))));gl=.28f;break;}
 case FRUTA:{c=mix(hex(0xdf3a30),hex(0xf4553d),ss(-.6f,.8f,q.y*2+m-.5f));c=mix(c,hex(0xf08a35),.55f*ss(.18f,.36f,q.y)*(.5f+m));if(ns(q*17)>.86f)c=mix(c,hex(0xffc27a),.6f);gl=.9f;po=60;break;}
 case GALHO:c=mix(hex(0x8a5a30),hex(0x93a640),ss(.95f,.1f,p.y)*.6f);break;
 case CORPO:{float x=q.x,y=q.y+.10f*(m-.5f);if(h.a>.5f){c=mix(hex(0xfff6de),hex(0xf7c94f),ss(-.62f,-.12f,y));c=mix(c,hex(0x36ab80),ss(-.05f,.30f,y));c=mix(c,hex(0x237a62),ss(.45f,.85f,y));for(int i=0;i<6;i++){float e=len(v((x-.42f+.19f*i)*7.5f,(y-.26f)*2.7f,0));c=mix(c,hex(0x1a5a4a),ss(.62f,.40f,e));}float cab=ss(.585f,.615f,x-.16f*q.y*q.y);c=mix(c,mix(hex(0xf0c9a8),hex(0xe8463a),ss(-.75f,-.2f,y)),cab);}
  else{c=mix(hex(0xfff4d2),hex(0xffc93f),ss(-.75f,-.25f,y));c=mix(c,hex(0xff9a2e),ss(.0f,.40f,y));c=mix(c,hex(0xd9602a),ss(.55f,.92f,y));float l=ss(.35f,.60f,sinf(x*17+1.2f*y+.6f))*ss(-.15f,.25f,y)*ss(-.80f,-.6f,x);if(x<.26f)c=mix(c,hex(0xb5481c),.75f*l);c=mix(c,hex(0xf6eedb),ss(.700f,.715f,x));}
  gl=.85f;po=70;break;}
 case BOCA:c=hex(0xd23a30);gl=.35f;break;
 case OLHO:{float r=q.z;if(h.a>.5f){c=hex(0xf4c93c);c=mix(c,hex(0xd98a1e),ss(.5f,1,r));float e=len(v(q.x*1.0f,q.y*1.55f,0));c=mix(hex(0x14110d),c,ss(.60f,.66f,e));}else{c=mix(hex(0xffe48a),hex(0xe8a62e),ss(.55f,.95f,r));c=mix(hex(0x120f0c),c,ss(.50f,.57f,r));if(r>1.02f)c=hex(0x231a14);}float k=len(v(q.x+.30f,q.y-.36f,0));c=mix(hex(0xffffff)*1.3f,c,ss(.17f,.24f,k));gl=1;po=90;break;}
 case SAPO:{float y=p.y+.05f*(m-.5f);c=mix(hex(0xf8f3b4),hex(0xa4d84f),ss(-.22f,-.06f,y));c=mix(c,hex(0x66b83c),ss(.0f,.22f,y)*(.6f+.6f*m));float e=ns(p*6.5f+v(3,1,7));c=mix(c,hex(0x3f8f34),.80f*ss(.66f,.74f,e)*ss(-.04f,.06f,y));float f=q.x-mix(.20f,.25f,cl((.18f-q.z)/.7f));c=mix(c,hex(0xe6e676),.9f*ss(.045f,.02f,fabsf(f))*ss(.10f,.16f,p.y)*(q.z<.20f)*ss(-.44f,-.34f,q.z));gl=.65f;po=50;break;}
 case PATA:c=mix(hex(0xa4d84f),hex(0xffc74a),ss(.52f,.62f,q.x+(q.z>.3f?.2f:0)));gl=.5f;break;
 case PENA:c=h.a<.5f?hex(0xd8392b):h.a<1.5f?hex(0xf8efdb):hex(0xf2a834);gl=.2f;break;
 case VIDRO:{float w=atan2f(p.x,p.z);V z=p*7;float b=1e9,id=0;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float U=w*3.4f,Y=p.y*7;int a=floorf(U)+i,e=floorf(Y)+j;float X=a+.5f+.5f*(hs(a,e,1)-.5f),T=e+.5f+.5f*(hs(a,e,2)-.5f);float d=sqrtf((U-X)*(U-X)+(Y-T)*(Y-T));if(d<b){b=d;id=hs(a,e,3);}}(void)z;c=mix(hex(0xffe98a),hex(0xffbe3a),ss(.18f,.66f,b));c=mix(c,hex(0xfff3c4),.8f*ss(.22f,.05f,b));c=c*(1.10f+.2f*id);float topo=ss(.12f,.20f,p.y);c=mix(c,hex(0xcfe6df),topo*.9f);gl=1.2f;po=90;break;}
 case ROTULO:{c=hex(0xf4e6c4);float x=q.x,y=q.y;float bx=max(fabsf(x)-.285f,fabsf(y)-.255f);if(fabsf(bx)<.012f)c=hex(0x8a5a30);float cx=x+.03f,e=(cx*cx)/(.165f*.165f)+(y*y)/(.095f*.095f);bool px=e<1||(x>.10f&&x<.225f&&fabsf(y)<(x-.075f)*.85f);if(px)c=hex(0xc2521e);if(len(v(x+.115f,y-.022f,0))<.020f)c=hex(0xf4e6c4);if(fabsf(len(v(x+.02f,y,0))-.085f)<.009f&&x>-.06f&&x<.0f+.066f&&e<1&&x>.02f)c=hex(0xf4e6c4);gl=.08f;break;}
 case ROLHA:{c=mix(hex(0xcf9558),hex(0xe6b97c),m);if(ns(p*16)>.72f)c=hex(0xb07a45);gl=.05f;break;}
 case CORDA:c=mix(hex(0x9b6f3c),hex(0xe0bd84),.5f+.5f*sinf(atan2f(p.x,p.z)*40+p.y*60));gl=.05f;break;
 case ESTRELA:c=hex(0xffcf3a);gl=.9f;break;}
 return c;}
static int TOM=1;
int main(int c,char**a){if(getenv("TOM"))TOM=atoi(getenv("TOM"));N=atoi(a[1]);int T=atoi(a[2]),AA=3,W=T*AA;prep();static const float Y[7]={-.12f,.0f,.10f,.42f,.74f,-.60f,.28f},X[7]={-.12f,-.42f,-.14f,-.22f,-.14f,-.62f,-.26f},Z[7]={.0f,0,0,-.42f,-.16f,.0f,.10f},E[7]={1.18f,1.14f,1.16f,1.42f,1.40f,1.25f,1.12f},CY[7]={.02f,-.04f,.12f,-.14f,-.12f,-.02f,.02f},CX[7]={0,0,.10f,0,-.16f,0,0};
 float yw=Y[N],pt=X[N],rl=Z[N];auto cam=[&](V p){return ry(rx(rz(p,rl),pt),yw);}; // câmera -> objeto
 V L=nor(cam(v(-.55f,.85f,.75f))),L2=nor(cam(v(.9f,.15f,.35f))),R=nor(cam(v(.5f,.6f,-.9f))),up=cam(v(0,1,0)),f=cam(v(0,0,-1)),eye=f*-1.f;vector<float> I(W*W*4);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<W;j++)for(int i=0;i<W;i++){V o=cam(v(((i+.5f)/W*2-1)*E[N]+CX[N],(1-(j+.5f)/W*2)*E[N]+CY[N],3));float t=0;H h;bool ok=false;for(int k=0;k<220&&t<6;k++){h=mapa(o+f*t);if(h.d<.0007f){ok=true;break;}t+=max(h.d*.85f,.0005f);}float*q=&I[(j*W+i)*4];if(!ok){q[3]=0;continue;}V p=o+f*t,n=nrm(p,.0016f);float gl,po;V col=tinta(h,p,n,gl,po);
  float ao=0,s=1;for(int k=1;k<=6;k++){float e=.035f*k*k*.45f+.01f;ao+=max(0.f,e-mapa(p+n*e).d)/(1+k*.35f);}ao=cl(1-ao*1.5f,.25f,1);float som=1;for(float u=.02f;u<2.2f;){float d=mapa(p+n*.006f+L*u).d;som=min(som,9*d/u);if(som<.01f)break;u+=cl(d,.012f,.14f);}som=cl(som);som=som*som*(3-2*som);
  float nl=max(0.f,dot(n,L)),n2=max(0.f,dot(n,L2)),ce=.5f+.5f*dot(n,up),fr=powf(1-cl(dot(n,eye)),3);(void)n2;V r;
  float w=cl(dot(n,L)*.5f+.5f),lz;V hv=nor(L+eye);float sp=powf(max(0.f,dot(n,hv)),po);
  if(TOM==1){ // macio: luz que dá a volta, sombra clara e colorida
   lz=mix(.60f,1.06f,ss(.18f,.92f,w))*mix(.86f,1.f,som)*mix(h.m==MASSA?.55f:.78f,1.f,ao);
   V sb_=v(.93f,.86f,.90f),cl_=v(1.03f,1.0f,.95f);r=col*mix(sb_,cl_,ss(.55f,1.f,lz))*lz*1.12f+v(1,.98f,.92f)*(ss(.35f,.75f,sp)*gl*.26f)+col*(fr*.22f*ce);
   if(h.m==METAL)r=mix(hex(0x7488a0),hex(0xe3edf2),ss(-.35f,.75f,dot(n,up)*.7f+dot(n,L)*.5f))*mix(.88f,1.f,ao);
  }else{ // ilustrado: dois tons com passagem curta e contorno da própria cor
   float k=ss(.50f,.60f,w*mix(.80f,1.f,som));V esc=col*v(.70f,.62f,.68f);r=mix(esc,col*1.06f,k)*mix(.90f,1.f,ss(.45f,.75f,ao))+v(1,1,.95f)*(ss(.45f,.60f,sp)*min(gl,.8f)*.42f);
   if(h.m==METAL)r=mix(hex(0x71869a),hex(0xd3e0e8),k)+v(1,1,1)*(ss(.5f,.6f,sp)*.2f);float bo=ss(.36f,.22f,dot(n,eye));r=mix(r,col*v(.30f,.22f,.22f)+v(.02f,.01f,.008f),bo*.85f);}
  if(h.m==ESTRELA)r=mix(hex(0xff9f14),hex(0xffd43c),ss(.35f,.8f,w));
  (void)s;auto tm=[](float x){return powf(cl(x<.8f?x:.8f+.2f*(1-expf(-(x-.8f)*5))),1/2.2f);};q[0]=tm(r.x);q[1]=tm(r.y);q[2]=tm(r.z);q[3]=1;}
 vector<unsigned char> O(T*T*4);for(int j=0;j<T;j++)for(int i=0;i<T;i++){float s[4]={0,0,0,0};for(int y=0;y<AA;y++)for(int x=0;x<AA;x++){float*q=&I[((j*AA+y)*W+i*AA+x)*4];for(int k=0;k<3;k++)s[k]+=q[k]*q[3];s[3]+=q[3];}for(int k=0;k<3;k++)O[(j*T+i)*4+k]=s[3]>0?cl(s[k]/s[3])*255+.5f:0;O[(j*T+i)*4+3]=s[3]/(AA*AA)*255+.5f;}
 FILE*F=fopen(a[3],"wb");fwrite(O.data(),1,O.size(),F);fclose(F);}
