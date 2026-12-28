// Cenário de "Meus itens", esculpido por campo de distância e fotografadas com luz de estúdio. Uso: ./cenario <0 quarto|1 varanda> <altura> <aa> saida.rgb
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

static float bx(V p,V c,V h,float r=.015f){p=p-c;V q=v(fabsf(p.x)-h.x+r,fabsf(p.y)-h.y+r,fabsf(p.z)-h.z+r);return len(v(max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)))+min(max(q.x,max(q.y,q.z)),0.f)-r;}
static float cy(V p,V c,float R,float h,float r=.012f){p=p-c;return sm(sqrtf(p.x*p.x+p.z*p.z)-R,fabsf(p.y)-h,r);}
enum{TABUA=1,PISO,TAPETE,VIGA,VISTA,PALHA,FITA,COLETE,CAMISA,METAL,BARRIL,ARO,VARA,CABO,CARRETEL,CAIXA,CAIXA2,BOTA,SOLA,PEIXE,PLACA_,VASO,FOLHA,POTE,ROLHA,REDE,CORDA,LAMPADA,BOIA,BOIA2,TOCO,AGUA,LONA,ESPELHO,QUADRO,PELO,NARIZ,COLEIRA,FOTO,PINO,CANECA,MANTA,FLAMULA,LIVRO,MADEIRA};
struct H{float d;int m;V q;float a;};static int N;
static void pr(H&h,float d,int m,V q,float a=0){if(d<h.d)h={d,m,q,a};}
static bool longe(H&h,float d){return d>h.d||d>.35f&&(h.d=min(h.d,d),h.m=h.d==d?0:h.m,true);}
#define GRUPO(c,r) {float D=len(p-(c))-(r);if(D>.30f){if(D<h.d)h={D,0,p,0};}else{
#define FIM }}
static void vara(H&h,V p,V a,V b,int cor){float t;float d=ca(p,a,b,.026f,.009f,&t);pr(h,d,VARA,v(t,0,0),cor);V u=nor(b-a);pr(h,ca(p,a-u*.05f,a+u*.42f,.036f,.031f),CABO,p);V c=a+u*.50f+v(0,0,.09f);pr(h,to(p,c,v(1,0,0),.055f,.022f),CARRETEL,p);pr(h,el(p,c,v(.055f,.05f,.05f)),METAL,p);for(int i=1;i<5;i++){V q=a+(b-a)*(.36f+.15f*i)+v(0,0,.035f);pr(h,to(p,q,u,.026f-.003f*i,.005f),METAL,p);}}
static void chapeu(H&h,V q){float w=sqrtf(q.x*q.x+q.y*q.y);float d=sm(fabsf(q.z-.018f*cosf(atan2f(q.y,q.x)*2)-.10f*w*w)-.012f,w-.31f+.008f*sinf(atan2f(q.y,q.x)*30),.02f);d=su(d,sm(el(q,v(0,0,.02f),v(.155f,.165f,.19f)),-q.z,.02f),.04f);pr(h,d*.8f,PALHA,q);pr(h,to(q,v(0,0,.045f),v(0,0,1),.158f,.024f),FITA,q);}
static void balde(H&h,V p,V c){float y=p.y-c.y,R=.17f+.05f*y/.36f;V q=p-c;float w=sqrtf(q.x*q.x+q.z*q.z);float d=max(max(fabsf(w-R)-.012f,-y),y-.36f);d=min(d,cy(p,c+v(0,.02f,0),.17f,.02f));pr(h,d*.8f,CAIXA2,q);pr(h,to(p,c+v(0,.36f,0),v(0,1,0),.222f,.018f),ARO,p,2);pr(h,to(p,c+v(0,.37f,0),nor(v(0,.35f,1)),.225f,.010f)+(p.y<c.y+.37f?.2f:0),METAL,p);}
static void caixa(H&h,V p,V c,float g_){V q=ry(p-c,g_);pr(h,bx(q,v(0,.13f,0),v(.30f,.13f,.17f),.03f),CAIXA,q);pr(h,bx(q,v(0,.29f,0),v(.31f,.045f,.18f),.03f),CAIXA2,q,1);pr(h,ca(q,v(-.10f,.40f,0),v(.10f,.40f,0),.020f,.020f),CABO,q);pr(h,min(ca(q,v(-.10f,.40f,0),v(-.12f,.32f,0),.014f,.014f),ca(q,v(.10f,.40f,0),v(.12f,.32f,0),.014f,.014f)),METAL,q);pr(h,bx(q,v(0,.23f,.18f),v(.035f,.045f,.014f),.008f),METAL,q);}
static void pesDaBota(H&h,V p,V c,float g_){V q=ry(p-c,g_);float d=su(ca(q,v(0,.12f,-.03f),v(0,.34f,-.05f),.088f,.098f),el(q,v(0,.09f,.09f),v(.085f,.080f,.155f)),.06f);d=sb(d,ca(q,v(0,.36f,-.05f),v(0,.50f,-.05f),.078f,.078f),.02f);d=sm(d,.03f-q.y,.01f);pr(h,d*.85f,BOTA,q);pr(h,(sm(el(q,v(0,.02f,.05f),v(.098f,.06f,.205f)),fabsf(q.y-.02f)-.022f,.01f))*.8f,SOLA,q);pr(h,to(q,v(0,.345f,-.05f),v(0,1,0),.094f,.013f),SOLA,q,1);}
static void barril(H&h,V p,V c,float H_=.62f){V q=p-c;float y=q.y-H_*.5f,k=y/(H_*.5f);float w=sqrtf(q.x*q.x+q.z*q.z),R=.235f-.040f*k*k;float an=atan2f(q.x,q.z);float d=sm(w-R+.005f*ss(.90f,1,fabsf(cosf(an*7))),fabsf(y)-H_*.5f,.015f);d=sb(d,cy(q,v(0,H_,0),.165f,.07f),.012f);pr(h,d*.85f,BARRIL,v(an,q.y,0));for(float t:{-.62f,.62f})pr(h,sm(w-R-.012f,fabsf(k-t)-.075f,.008f)*.8f,ARO,p,1);}
static float pano(V q,float larg,float alt){float pr_=.012f*sinf(q.x*26+q.y*3)*ss(alt,-alt,q.y)+.008f*sinf(q.x*13+1);return bx(v(q.x*(1+.10f*q.y/alt),q.y,q.z+pr_),v(0,0,0),v(larg,alt,.045f),.04f);}
static void cachorro(H&h,V p,V c,float g_){V q=ry(p-c,g_); // vira-lata caramelo, enrolado, dormindo. Focinho para +x+z
 float d=el(q,v(-.06f,.135f,-.05f),v(.30f,.145f,.20f));d=su(d,el(q,v(-.25f,.135f,.03f),v(.155f,.140f,.165f)),.08f);d=su(d,el(q,v(.15f,.135f,-.03f),v(.155f,.130f,.150f)),.07f);
 d=su(d,ca(q,v(.12f,.16f,.02f),v(.20f,.17f,.13f),.095f,.085f),.05f);d=su(d,el(q,v(.215f,.165f,.17f),v(.112f,.100f,.105f)),.03f);d=su(d,ca(q,v(.225f,.135f,.23f),v(.255f,.105f,.315f),.062f,.046f),.035f);
 for(float s:{-1.f,1.f}){V o=q-v(.215f,.165f,.17f)-v(s*.092f,.055f,-.015f);d=su(d,el(rz(o,s*.45f),v(s*.012f,-.045f,.01f),v(.022f,.068f,.050f)),.018f);}
 d=su(d,ca(q,v(.02f,.05f,.14f),v(.20f,.040f,.27f),.048f,.040f),.03f);d=su(d,ca(q,v(-.20f,.05f,.17f),v(-.02f,.042f,.235f),.052f,.044f),.03f);
 {V a=v(-.40f,.09f,.0f),b=v(-.34f,.055f,.20f),e=v(-.14f,.045f,.30f);d=su(d,min(ca(q,a,b,.050f,.044f),ca(q,b,e,.044f,.022f)),.03f);}
 if(d<.05f)d+=.0035f*sinf(q.x*60+4*sinf(q.z*30))*ss(.0f,.2f,q.y);pr(h,d*.85f,PELO,q);pr(h,el(q,v(.262f,.128f,.358f),v(.024f,.018f,.016f)),NARIZ,q);pr(h,to(q,v(.150f,.140f,.070f),nor(v(.62f,.18f,.75f)),.094f,.015f),COLEIRA,q);}
static void foto(H&h,V p,V c,float g_,int k){V q=rz(p-c,g_);pr(h,bx(q,v(0,0,0),v(.115f,.140f,.010f),.006f),FOTO,q,k);pr(h,len(q-v(0,.115f,.018f))-.016f,PINO,q,k);}
static void puca(H&h,V p,V a,V b){pr(h,ca(p,a,b,.022f,.018f),CABO,p);V u=nor(b-a),c=b+u*.20f;V n=nor(v(0,.12f,1));pr(h,to(p,c,n,.19f,.013f),METAL,p);V q=p-c;float hh=dot(q,n),r=len(q-n*hh);V w=q-n*hh;float pr_=.075f*(1-(r/.19f)*(r/.19f));float d=max(fabsf(hh+pr_)-.004f,r-.19f);float gx=fabsf(fmodf(w.x*.8f+w.y*.8f+5,.034f)-.017f),gy=fabsf(fmodf(w.x*.8f-w.y*.8f+5,.034f)-.017f);d=max(d,min(gx,gy)-.0035f);pr(h,d*.5f,REDE,p);}
static H quarto(V p){H h={1e9,0,p,0};
 // parede de tábuas deitadas e chão
 {float y=p.y/.30f,f=y-floorf(y)-.5f;float d=p.z+2.2f+.012f*ss(.455f,.49f,fabsf(f))-.004f*ss(0,.4f,fabsf(f));bool jan=fabsf(p.x+1.18f)<.40f&&fabsf(p.y-1.72f)<.46f;pr(h,jan?p.z+2.55f:d,jan?VISTA:TABUA,p,floorf(y));if(jan&&p.z<-2.18f)pr(h,max(-1.f,min(min(.40f-fabsf(p.x+1.18f),.46f-fabsf(p.y-1.72f)),1.f))+.02f,VIGA,p,3);
  float x=p.x/.34f,g_=x-floorf(x)-.5f;pr(h,p.y+.010f*ss(.46f,.49f,fabsf(g_)),PISO,p,floorf(x));}
 pr(h,bx(p,v(0,.10f,-2.17f),v(6,.10f,.045f)),VIGA,p,1);pr(h,bx(p,v(0,3.02f,-2.05f),v(6,.11f,.16f)),VIGA,p,2);
 for(float X:{-2.02f,2.05f})pr(h,bx(p,v(X,1.5f,-2.12f),v(.095f,1.6f,.10f)),VIGA,p,4);
 {float w=sqrtf(p.x*p.x+p.z*p.z);pr(h,sm(w-1.02f-.012f*sinf(atan2f(p.x,p.z)*70)*(w>1.f),fabsf(p.y-.012f)-.018f-.004f*sinf(w*75),.01f),TAPETE,v(w,0,0));}
 GRUPO(v(-1.18f,1.72f,-2.15f),.75f) float d=1e9;V q=p-v(-1.18f,1.72f,-2.15f);d=max(bx(q,v(0,0,0),v(.485f,.545f,.055f)),-bx(q,v(0,0,0),v(.385f,.445f,.2f),.01f));pr(h,d,VIGA,p,5);pr(h,min(bx(q,v(0,0,-.03f),v(.020f,.45f,.020f),.006f),bx(q,v(0,.04f,-.03f),v(.39f,.020f,.020f),.006f)),VIGA,p,5);pr(h,bx(q,v(0,-.56f,.07f),v(.56f,.030f,.13f)),VIGA,p,6);
  for(float s:{-1.f,1.f}){V c=q-v(s*.42f,.02f,.085f);float k=.5f+.5f*ss(-.5f,.45f,c.y);pr(h,(bx(v(c.x-s*.05f*(1-k),c.y,c.z+.018f*sinf(c.x*75)),v(0,0,0),v(.10f+.03f*(1-k),.50f,.018f),.015f))*.6f,LONA,c);}pr(h,ca(q,v(-.62f,.56f,.09f),v(.62f,.56f,.09f),.018f,.018f),VIGA,p,6);
  pr(h,min(len(q-v(-.63f,.56f,.09f)),len(q-v(.63f,.56f,.09f)))-.035f,VIGA,p,6);
  V z=q-v(.27f,-.53f,.09f);pr(h,cy(z,v(0,.075f,0),.062f+.18f*(z.y-.075f)*.5f,.075f),VASO,z);float fo=1e9;for(int i=0;i<9;i++){float a=i*2.4f,r=.05f+.012f*(i%3);V b=v(sinf(a)*r*2.0f,.24f+.05f*(i%4),cosf(a)*r*1.1f);fo=min(fo,min(ca(z,v(0,.14f,0),b,.007f,.006f),el(z,b,v(.042f,.030f,.030f))));}pr(h,fo*.8f,FOLHA,z);
  z=q-v(-.26f,-.53f,.09f);pr(h,cy(z,v(0,.08f,0),.062f,.08f,.03f),POTE,z);pr(h,cy(z,v(0,.18f,0),.040f,.028f),ROLHA,z); FIM
 GRUPO(v(-1.28f,.35f,-1.75f),.80f) pr(h,bx(p,v(-1.28f,.40f,-1.80f),v(.46f,.035f,.22f)),VIGA,p,7);for(float s:{-1.f,1.f})pr(h,bx(p,v(-1.28f+s*.36f,.19f,-1.80f),v(.045f,.19f,.17f)),VIGA,p,7);caixa(h,p,v(-1.13f,.435f,-1.80f),.22f);pesDaBota(h,p,v(-1.50f,0,-1.40f),.25f);pesDaBota(h,p,v(-1.28f,0,-1.46f),-.10f); FIM
 // cabideiro
 GRUPO(v(1.26f,1.60f,-2.05f),.95f) pr(h,bx(p,v(1.26f,2.12f,-2.15f),v(.62f,.060f,.030f)),VIGA,p,7);for(int i=0;i<3;i++){V a=v(.84f+.42f*i,2.11f,-2.12f);pr(h,min(ca(p,a,a+v(0,-.02f,.12f),.020f,.018f),len(p-a-v(0,-.015f,.13f))-.030f),VIGA,p,6);}
  chapeu(h,rz(p-v(.90f,1.94f,-1.99f),.12f));V q=p-v(1.24f,1.60f,-2.00f);float d=pano(q,.24f,.40f);d=sb(d,ca(q,v(0,.42f,.05f),v(0,.16f,.06f),.075f,.012f),.02f);for(float s:{-1.f,1.f})d=su(d,ca(q,v(s*.20f,.30f,0),v(s*.33f,.06f,.02f),.075f,.080f),.06f);pr(h,d*.7f,CAMISA,q);
  q=p-v(1.60f,1.62f,-2.02f);d=pano(q,.20f,.38f);d=sb(d,ca(q,v(0,.42f,.05f),v(0,.02f,.08f),.09f,.03f),.02f);for(float s:{-1.f,1.f})d=su(d,bx(q,v(s*.105f,-.18f,.055f),v(.062f,.070f,.020f),.015f),.02f);pr(h,d*.7f,COLETE,q); FIM
 GRUPO(v(1.30f,.60f,-1.72f),1.35f) barril(h,p,v(1.24f,0,-1.72f));pr(h,cy(p,v(1.24f,.72f,-1.72f),.075f,.10f,.03f),POTE,p-v(1.24f,.64f,-1.72f));pr(h,cy(p,v(1.24f,.85f,-1.72f),.050f,.034f),ROLHA,p);balde(h,p,v(1.40f,0,-1.28f)); FIM
 GRUPO(v(1.30f,2.44f,-2.10f),.85f) for(float X:{.92f,1.62f})pr(h,bx(p,v(X,2.42f,-2.13f),v(.030f,.16f,.05f)),VIGA,p,6);vara(h,p,v(.70f,2.36f,-2.05f),v(1.98f,2.37f,-2.05f),0);vara(h,p,v(.72f,2.50f,-2.05f),v(1.98f,2.51f,-2.05f),2); FIM
 // placa com o peixe, no alto
 GRUPO(v(.0f,2.62f,-2.12f),.62f) V q=p-v(0,2.60f,-2.14f);pr(h,sm(el(q,v(0,0,0),v(.46f,.20f,.3f)),fabsf(q.z)-.030f,.02f),PLACA_,q);q=q-v(0,0,.07f);float d=el(q,v(-.03f,0,0),v(.30f,.105f,.055f));d=su(d,ca(q,v(.22f,0,0),v(.30f,0,0),.035f,.025f),.05f);for(float s:{-1.f,1.f})d=su(d,ca(v(q.x,q.y,q.z*1.6f),v(.29f,0,0),v(.39f,s*.095f,0),.022f,.020f),.02f);d=su(d,ca(v(q.x,q.y,q.z*1.6f),v(-.08f,.09f,0),v(.07f,.135f,0),.030f,.012f),.03f);pr(h,d*.8f,PEIXE,q); FIM
 // fotos na parede, flâmula e corda
 GRUPO(v(-.44f,1.86f,-2.17f),.40f) foto(h,p,v(-.50f,2.04f,-2.165f),.10f,0);foto(h,p,v(-.40f,1.70f,-2.165f),-.09f,1); FIM
 GRUPO(v(.44f,2.10f,-2.17f),.36f) V q=rz(p-v(.42f,2.10f,-2.165f),.06f);float y=q.y+.05f;float d=max(max(fabsf(q.z-.010f*sinf(q.x*22))-.008f,q.y-.19f),fabsf(q.x)-.62f*(q.y+.26f)*.62f);pr(h,d*.7f,FLAMULA,q);pr(h,ca(q,v(-.21f,.19f,.012f),v(.21f,.19f,.012f),.014f,.014f),VIGA,p,6);(void)y; FIM
 GRUPO(v(.86f,1.22f,-2.10f),.30f) V q=p-v(.80f,1.22f,-2.09f);float d=1e9;for(int i=0;i<4;i++)d=min(d,to(q,v(.006f*i,-.012f*i,.030f*(i%2)),nor(v(.05f*i-.07f,.04f,1)),.135f+.010f*(i%3),.017f));d=min(d,ca(q,v(.02f,.13f,.03f),v(.0f,-.15f,.05f),.021f,.021f));pr(h,d+.003f*sinf(atan2f(q.y,q.x)*60),CORDA,q,1);pr(h,ca(q,v(0,.15f,-.08f),v(0,.16f,.06f),.018f,.022f),VIGA,p,6); FIM
 // caixote com puçá e manta; cachorro; caneca e livros
 GRUPO(v(1.62f,.75f,-1.95f),1.0f) puca(h,p,v(1.62f,.10f,-1.85f),v(1.70f,1.02f,-2.02f)); FIM
 GRUPO(v(-.98f,.17f,-.72f),.52f) cachorro(h,p,v(-.98f,.0f,-.74f),.25f); FIM
 GRUPO(v(-1.62f,.52f,-1.80f),.25f) for(int i=0;i<3;i++)pr(h,bx(ry(p-v(-1.60f,.458f+.050f*i,-1.80f),.15f*(i-1)),v(0,0,0),v(.095f-.006f*i,.022f,.125f),.010f),LIVRO,p,i);V z=p-v(-1.60f,.645f,-1.80f);float w=sqrtf(z.x*z.x+z.z*z.z);float d=max(max(fabsf(w-.045f)-.007f,fabsf(z.y)-.055f),-1.f);d=min(d,cy(z,v(0,-.045f,0),.045f,.012f));pr(h,d*.8f,CANECA,z);pr(h,max(to(z,v(.055f,0,0),v(0,0,1),.030f,.009f),.045f-w),CANECA,z); FIM
 // lampião pendurado
 GRUPO(v(-.74f,2.62f,-1.70f),.40f) V q=p-v(-.72f,2.52f,-1.75f);pr(h,ca(q,v(0,.16f,0),v(0,.6f,0),.008f,.008f),METAL,p);pr(h,cy(q,v(0,.11f,0),.075f,.018f,.02f),ARO,p,1);pr(h,cy(q,v(0,-.12f,0),.080f,.022f,.02f),ARO,p,1);pr(h,el(q,v(0,-.005f,0),v(.068f,.098f,.068f)),LAMPADA,p); FIM
 return h;}
static H varanda(V p){H h={1e9,0,p,0};
 if(p.z<-2.6f||p.z<1e9f){float f=p.z+3.6f;pr(h,f,VISTA,p,1);}
 {float x=p.x/.34f,g_=x-floorf(x)-.5f;float d=p.y+.010f*ss(.46f,.49f,fabsf(g_));d=max(d,-(p.z+2.05f));pr(h,d,PISO,p,floorf(x));}
 {float w=sqrtf(p.x*p.x+p.z*p.z);pr(h,sm(w-1.02f-.012f*sinf(atan2f(p.x,p.z)*70)*(w>1.f),fabsf(p.y-.012f)-.018f-.004f*sinf(w*75),.01f),TAPETE,v(w,0,0));}
 pr(h,bx(p,v(0,.90f,-1.95f),v(6,.045f,.075f)),VIGA,p,6);pr(h,bx(p,v(0,.42f,-1.95f),v(6,.035f,.030f)),VIGA,p,6);{float X=p.x-cl(roundf((p.x-.45f)/.9f),-6,6)*.9f-.45f;pr(h,cy(v(X,p.y,p.z),v(0,.52f,-1.95f),.062f,.54f),TOCO,v(X,p.y,p.z));pr(h,cy(v(X,p.y,p.z),v(0,1.075f,-1.95f),.076f,.030f),ARO,p,2);}
 for(float X:{-1.50f,1.50f})pr(h,bx(p,v(X,1.5f,-1.90f),v(.085f,1.6f,.085f)),VIGA,p,4);pr(h,bx(p,v(0,3.00f,-1.88f),v(6,.10f,.12f)),VIGA,p,2);
 // varal de luzes
 {float x=cl(p.x,-2.4f,2.4f),s=fabsf(fmodf(x+2.6f,1.3f)/1.3f-.5f)*2;float y=2.60f+.22f*s*s;float d=len(v(0,p.y-y,p.z+1.80f))-.010f;pr(h,d*.7f,CORDA,p);float X=roundf(p.x/.325f)*.325f;if(fabsf(X)<2.3f){float s2=fabsf(fmodf(X+2.6f,1.3f)/1.3f-.5f)*2,Y=2.60f+.22f*s2*s2;pr(h,el(p,v(X,Y-.085f,-1.80f),v(.038f,.050f,.038f)),LAMPADA,p);pr(h,cy(p,v(X,Y-.03f,-1.80f),.020f,.022f),ARO,p,1);}}
 GRUPO(v(-1.24f,.35f,-1.45f),.85f) barril(h,p,v(-1.20f,0,-1.52f),.58f);caixa(h,p,v(-1.17f,.585f,-1.52f),.25f);pesDaBota(h,p,v(-1.30f,0,-1.06f),.25f);pesDaBota(h,p,v(-1.08f,0,-1.10f),-.12f); FIM
 GRUPO(v(1.24f,1.05f,-1.62f),1.35f) barril(h,p,v(1.14f,0,-1.52f));vara(h,p,v(1.06f,.52f,-1.52f),v(.86f,2.45f,-1.78f),0);vara(h,p,v(1.18f,.52f,-1.54f),v(1.08f,2.50f,-1.76f),1);balde(h,p,v(1.30f,0,-1.02f)); FIM
 GRUPO(v(1.42f,1.70f,-1.72f),.6f) chapeu(h,rz(p-v(1.42f,1.72f,-1.70f),.15f)); FIM
 GRUPO(v(-1.42f,1.75f,-1.72f),.55f) V q=p-v(-1.42f,1.72f,-1.70f);pr(h,to(q,v(0,0,0),v(0,0,1),.20f,.050f),BOIA,q);pr(h,to(q,v(0,0,0),v(0,0,1),.20f,.054f)+.012f*ss(.2f,.5f,fabsf(sinf(atan2f(q.y,q.x)*2))),BOIA2,q); FIM
 return h;}
static H mapa(V p){return N?varanda(p):quarto(p);}
static V nrm(V p,float e){V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);return nor(a*mapa(p+a*e).d+b*mapa(p+b*e).d+c*mapa(p+c*e).d+d*mapa(p+d*e).d);}
static float veio(V p,float id,bool vert){V q=vert?v(p.x*9+id*3,p.z*1.1f+id*7,p.y):v(p.y*11+id*3,p.x*.9f+id*7,p.z);float n=ns(q)*.55f+ns(q*2.6f)*.45f;return .5f+.5f*sinf(n*17);}
static V paisagem(float x,float y){ // vista pintada: céu, morros, mata, rio e barranco. x,y em unidades da cena
 V c=mix(hex(0xd8f1f0),hex(0x7cc7ea),ss(1.4f,3.0f,y));float nu=ns(v(x*1.2f,y*3.4f,2))*.6f+ns(v(x*3,y*7,5))*.4f;c=mix(c,hex(0xffffff),.85f*ss(.55f,.66f,nu)*ss(1.75f,2.1f,y));
 float m1=1.72f+.16f*sinf(x*1.3f+.6f)+.07f*sinf(x*3.1f),m2=1.58f+.10f*sinf(x*1.9f+2)+.05f*sinf(x*4.7f);c=mix(c,hex(0xa9d3c4),ss(.012f,-.012f,y-m1));c=mix(c,hex(0x8cc49a),ss(.012f,-.012f,y-m2));
 float cp=1.44f+.10f*fabsf(sinf(x*3.3f+.4f))+.06f*fabsf(sinf(x*7.7f+1))+.03f*fabsf(sinf(x*17));V mt=mix(hex(0x4f9e46),hex(0x86c653),ss(.35f,.75f,ns(v(x*7,y*9,1)))*ss(1.2f,1.5f,y));c=mix(c,mt,ss(.012f,-.012f,y-cp));
 float mar=1.20f+.02f*sinf(x*2);c=mix(c,hex(0xf0d79c),ss(.01f,-.01f,y-mar));V ag=mix(hex(0x8fdcd6),hex(0x3da3b5),ss(1.17f,.55f,y));float on=ns(v(x*3.5f+y*2,y*26,3));ag=mix(ag,hex(0xd9f6ee),.55f*ss(.68f,.80f,on));c=mix(c,ag,ss(.01f,-.01f,y-mar+.045f));return c;}
static V tinta(H&h,V p,V n,float&gl,float&luz){gl=.10f;luz=0;V q=h.q;float m=.5f+.5f*(ns(p*5)-.5f);V c=hex(0xffffff);
 switch(h.m){
 case TABUA:{float id=h.a;c=mix(hex(0xc98d52),hex(0xdba765),hs(id,3,1));c=mix(c,c*v(.86f,.80f,.74f),.55f*ss(.55f,1,veio(p,id,false)));float ju=fabsf(fmodf(p.x+20+hs(id,1,1)*2.4f,2.4f)-1.2f);if(ju<.006f)c=c*.62f;for(float s:{-.05f,.05f})if(len(v(ju*(1)-.05f+s*0,fmodf(p.y,.30f)-.15f-s*1.4f,0))<.010f)c=c*.62f;break;}
 case PISO:{float id=h.a;c=mix(hex(0xb87a45),hex(0xcd935a),hs(id,5,2));c=mix(c,c*v(.86f,.80f,.74f),.5f*ss(.55f,1,veio(p,id,true)));float ju=fabsf(fmodf(p.z+20+hs(id,2,1)*2.f,2.f)-1.f);if(ju<.007f)c=c*.62f;break;}
 case VIGA:{int k=h.a;c=k==5?hex(0xf3e3c0):k==6?hex(0xa8683a):k==7?hex(0x9c6238):hex(0x8c5730);if(k!=5)c=mix(c,c*v(.84f,.78f,.72f),.55f*ss(.5f,1,veio(k==4||k==5?v(p.y,p.x,p.z):p,k*3+2,false)));break;}
 case TAPETE:{float w=q.x;c=w<.30f?hex(0xf7ead0):w<.42f?hex(0xf08a3c):w<.50f?hex(0xf7ead0):w<.76f?hex(0x3d9c9a):w<.84f?hex(0xf7ead0):w<.94f?hex(0xf08a3c):hex(0xf7ead0);c=c*(.93f+.07f*sinf(w*75));break;}
 case VISTA:{if(h.a>.5f)c=paisagem(p.x*.92f,p.y*.92f+.10f);else c=paisagem((p.x+1.18f)*1.1f,(p.y-1.72f)*1.35f+1.72f);luz=1;break;}
 case PALHA:{float w=sqrtf(q.x*q.x+q.y*q.y),a=atan2f(q.y,q.x);c=mix(hex(0xe9c878),hex(0xf8e2a2),.5f+.5f*sinf(w*150)*sinf(a*44+w*30));break;}
 case FITA:c=hex(0xd8452f);break;
 case CAMISA:c=hex(0x2f9a98);if(fabsf(q.x)<.008f&&q.y<.16f)c=c*.8f;for(int i=0;i<4;i++)if(len(v(q.x-.022f,q.y+.24f-.12f*i,0))<.013f)c=hex(0xf7ead0);break;
 case COLETE:c=hex(0xf07f33);if(fabsf(fabsf(q.x)-.105f)<.056f&&fabsf(fabsf(q.y+.18f)-.060f)<.005f&&sinf(q.x*170)>-.2f)c=hex(0xffd9a8);break;
 case METAL:c=hex(0xc3d0d8);gl=.5f;break;
 case BARRIL:c=mix(hex(0xb9753e),hex(0xd0914f),hs(floorf(q.x*7/3.1416f+.5f),1,1));c=mix(c,c*.84f,.5f*ss(.5f,1,veio(v(q.y,q.x*3,0),3,false)));break;
 case ARO:c=h.a>1.5f?hex(0xf7ecd6):hex(0x6d7f8c);gl=.25f;break;
 case VARA:{static const unsigned K[3]={0x2d6f8f,0xd8452f,0x3f8f4c};c=hex(K[(int)h.a]);if(fmodf(q.x*13,1.f)<.14f)c=hex(0xf7d488);gl=.4f;break;}
 case CABO:c=mix(hex(0xc48a52),hex(0xdca56a),m);break;case CARRETEL:c=hex(0xf2b13c);gl=.4f;break;
 case CAIXA:c=hex(0x2f8fc0);gl=.2f;break;case CAIXA2:c=h.a>.5f?hex(0xf6b93c):hex(0xe0533a);gl=.2f;break;
 case BOTA:c=mix(hex(0x9c5f34),hex(0xb87442),ss(.05f,.35f,q.y));for(int i=0;i<4;i++)if(fabsf(q.y-.17f-.045f*i)<.008f&&fabsf(q.x)<.045f&&q.z>0)c=hex(0xf7e7c2);break;
 case SOLA:c=h.a>.5f?hex(0xd9a26a):hex(0xf1e4c8);break;
 case PLACA_:{float e=(q.x*q.x)/(.40f*.40f)+(q.y*q.y)/(.155f*.155f);c=e<1?hex(0xe4b873):hex(0x8c5730);break;}
 case PEIXE:c=mix(hex(0xfff0bb),hex(0xf5b22e),ss(-.07f,.04f,q.y));c=mix(c,hex(0xe0752a),.8f*ss(.24f,.36f,q.x));if(len(v(q.x+.235f,q.y-.022f,0))<.018f)c=hex(0x2a1a10);if(q.x<.2f&&q.x>-.16f&&sinf(q.x*70)*sinf(q.y*70)>.75f)c=c*.88f;gl=.35f;break;
 case VASO:c=hex(0xdb7446);break;case FOLHA:c=mix(hex(0x55a845),hex(0x9bd75a),m);break;case POTE:c=q.y<.11f?mix(hex(0xffc84a),hex(0xffe590),ns(p*60)):hex(0xdff1ee);gl=.6f;break;case ROLHA:c=hex(0xd9a56c);break;
 case CORDA:c=h.a>.5f?mix(hex(0xd9b377),hex(0xf0d6a0),.5f+.5f*sinf(atan2f(q.y,q.x)*60)):hex(0x5c4632);break;
 case PELO:{c=mix(hex(0xd98d45),hex(0xeeb06a),ss(-.2f,.5f,m-.2f+q.y));float fo=len(v((q.x-.245f)*1.0f,(q.y-.10f),(q.z-.30f)*1.0f));c=mix(c,hex(0xfbe9cc),ss(.085f,.060f,fo));c=mix(c,hex(0xfbe9cc),ss(.075f,.05f,q.y)*ss(.17f,.22f,q.z));for(float s:{-1.f,1.f}){V O=rz(q-v(.215f+s*.092f,.220f,.155f),s*.45f);float k=len(v((O.x-s*.012f)/.034f,(O.y+.045f)/.076f,O.z/.060f));c=mix(c,hex(0xb8702f),.85f*ss(1.15f,.95f,k));}for(float s:{-1.f,1.f}){V o=q-v(.215f+s*.045f,.190f,.262f);float e=fabsf(sqrtf(o.x*o.x+(o.y-.014f)*(o.y-.014f))-.022f);if(e<.0055f&&o.y<.004f&&q.z>.22f)c=hex(0x4a2a18);}break;}
 case NARIZ:c=hex(0x4a2f28);gl=.5f;break;case COLEIRA:c=hex(0xe0463a);gl=.2f;break;
 case FOTO:{bool im=fabsf(q.x)<.092f&&q.y>-.080f&&q.y<.112f;c=hex(0xfdf6e6);if(im){float x=q.x*8,y=(q.y-.01f)*8;c=mix(hex(0x5fbdc4),hex(0xc9ecf0),ss(-.2f,.6f,y));if(y<.05f+.08f*sinf(x*5))c=mix(hex(0x5cae4c),c,ss(-.12f,-.16f,y));if(h.a<.5f){float e=(x*x)/(.42f*.42f)+(y+.28f)*(y+.28f)/(.15f*.15f);bool ra=x>.32f&&x<.62f&&fabsf(y+.28f)<(x-.28f)*.6f;if(e<1||ra)c=hex(0xf3a63a);if(len(v(x+.26f,y+.24f,0))<.035f)c=hex(0x2a1a10);}else{float e=len(v(x,(y-.10f),0));if(e<.17f)c=hex(0xe9a873);if(e<.20f&&y>.14f)c=hex(0xe8623a);if(fabsf(x)<.27f-.1f*(y+.3f)&&y<-.08f)c=hex(0x2f9a98);if(fabsf(x)<.10f&&y<-.08f)c=hex(0xf07f33);}}break;}
 case PINO:c=h.a<.5f?hex(0xe0463a):hex(0x2f9a98);gl=.4f;break;case CANECA:c=q.y>.040f&&sqrtf(q.x*q.x+q.z*q.z)<.04f?hex(0x6b4128):fabsf(q.y-.01f)<.012f?hex(0xe0533a):hex(0xf7efe0);gl=.3f;break;
 case LIVRO:{static const unsigned K[3]={0x2f8a86,0xe0533a,0xf2b13c};c=hex(K[(int)h.a]);break;}
 case REDE:c=hex(0x4d9a63);break;
 case FLAMULA:{c=hex(0x2f8a86);if(q.y>.145f)c=hex(0xf7ead0);float x=q.x*1.f,y=q.y-.055f;float e=(x+.012f)*(x+.012f)/(.075f*.075f)+y*y/(.040f*.040f);if(e<1||(x>.045f&&x<.105f&&fabsf(y)<(x-.035f)*.72f))c=hex(0xf7ead0);if(len(v(x+.050f,y-.010f,0))<.009f)c=hex(0x2f8a86);break;}case LAMPADA:c=hex(0xffe9a3);luz=1;break;case LONA:c=mix(hex(0xe25a41),hex(0xf07a58),.5f);if(fabsf(q.y+.43f)<.018f)c=hex(0xf7ead0);break;
 case BOIA:c=hex(0xf7efe0);gl=.2f;break;case BOIA2:c=hex(0xe0533a);gl=.2f;break;
 case TOCO:c=mix(hex(0xa1693c),hex(0xba8050),.5f+.5f*sinf(atan2f(q.x,q.z+1.95f)*9));break;}
 return c;}
int main(int c,char**a){N=atoi(a[1]);int HH=atoi(a[2]),AA=atoi(a[3]),WW=HH*7/5;int W=WW*AA,Hh=HH*AA;
 // mesma câmera da cena do jogo: abertura vertical de 24 graus
 V eye=v(0,1.55f,6.5f),alvo=v(0,1.17f,0),f=nor(alvo-eye),r=nor(v(-f.z,0,f.x)),u=v(r.y*f.z-r.z*f.y,r.z*f.x-r.x*f.z,r.x*f.y-r.y*f.x);float k=tanf(12*3.14159f/180);
 V L=nor(N?v(-.55f,.95f,.55f):v(-.60f,.85f,.75f));vector<float> I(W*Hh*3);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<Hh;j++)for(int i=0;i<W;i++){V d=nor(f+r*(((i+.5f)/W*2-1)*k*1.4f)+u*((1-(j+.5f)/Hh*2)*k));float t=3.8f;H h;for(int s=0;s<160&&t<16;s++){h=mapa(eye+d*t);if(h.d<.0009f*t*.3f)break;t+=max(h.d*.9f,.0008f);}
  V p=eye+d*t,n=nrm(p,.0025f);float gl,lu;V col=tinta(h,p,n,gl,lu),R=col;
  if(lu<.5f){float ao=0;for(int s=1;s<=4;s++){float e=.045f*s*s*.5f+.012f;H b=mapa(p+n*e);if(b.m)ao+=max(0.f,e-b.d)/(1+s*.35f);}ao=cl(1-ao*1.15f,.35f,1);float som=1;for(float s=.03f;s<2.4f;){H e=mapa(p+n*.01f+L*s);float q=e.d;if(e.m)som=min(som,7*q/s);if(som<.02f)break;s+=cl(q,.03f,.22f);}som=cl(som);som=som*som*(3-2*som);
   float w=cl(dot(n,L)*.5f+.5f),lz=mix(.62f,1.05f,ss(.18f,.92f,w))*mix(.80f,1.f,som)*mix(.72f,1.f,ao);V hv=nor(L-d);float sp=powf(max(0.f,dot(n,hv)),36.f);R=col*mix(v(.92f,.86f,.92f),v(1.04f,1.0f,.94f),ss(.5f,1.f,lz))*lz*1.08f+v(1,.98f,.92f)*(ss(.35f,.75f,sp)*gl*.35f);
   if(!N&&h.m!=PELO){V o=p-L*(p.y>0?0:0);float zz=p.z+p.y*.62f,xx=p.x+p.y*.30f;float a=(xx+.95f)*.90f-.28f*(zz+.65f),b=zz+.62f;float jx=ss(.36f,.31f,fabsf(a))*ss(.012f,.028f,fabsf(a)),jz=ss(.42f,.36f,fabsf(b))*ss(.012f,.028f,fabsf(b));if(h.m==PISO||h.m==TAPETE)R=R*(1+.20f*jx*jz)+v(.05f,.035f,.01f)*(jx*jz);(void)o;}
   // luz mais aberta no meio, para o personagem saltar
   float cx=p.x*.62f,cy_=(p.y-1.25f)*.55f;R=R*mix(N?.90f:.80f,1.10f,expf(-(cx*cx+cy_*cy_)));}
  else if(h.m==LAMPADA)R=col*1.1f;
  float*o=&I[(j*W+i)*3];auto tm=[](float x){return powf(cl(x<.8f?x:.8f+.2f*(1-expf(-(x-.8f)*5))),1/2.2f);};o[0]=tm(R.x);o[1]=tm(R.y);o[2]=tm(R.z);}
 vector<unsigned char>O(WW*HH*3);for(int j=0;j<HH;j++)for(int i=0;i<WW;i++)for(int q=0;q<3;q++){float s=0;for(int y=0;y<AA;y++)for(int x=0;x<AA;x++)s+=I[((j*AA+y)*W+i*AA+x)*3+q];O[(j*WW+i)*3+q]=s/(AA*AA)*255+.5f;}
 FILE*F=fopen(a[4],"wb");fwrite(O.data(),1,O.size(),F);fclose(F);}
