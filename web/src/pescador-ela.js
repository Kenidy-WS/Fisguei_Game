// Corpo da pescadora: o mesmo tecido, remodelado ponto a ponto. Ombro estreito, cintura, quadril, pernas e braços mais finos.
import * as THREE from 'three';
const ss=THREE.MathUtils.smoothstep,g=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const curva=(T)=>(y)=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i],t=(y-a)/(c-a),u=t*t*(3-2*t);return b+(d-b)*u}return T.at(-1)[1]};
const larg=curva([[1.00,1.0],[1.10,1.0],[1.243,.835],[1.38,.735],[1.52,.795],[1.68,.875],[1.86,.835],[1.98,.80],[2.06,.76]]),fund=curva([[1.00,.98],[1.12,1.0],[1.243,.88],[1.38,.82],[1.60,.90],[1.86,.86],[1.98,.80],[2.06,.76]]);
const perna=curva([[.0,.82],[.20,.82],[.36,.78],[.52,.76],[.70,.79],[.90,.92],[1.05,.98]]);
const EX=[[.338,1.850,-.01],[.488,1.475,-.030],[.548,1.130,.055]],EN=[[.276,1.846,-.012],[.392,1.478,-.030],[.436,1.140,.046]];
/** Tronco e pernas. */
export function tronco(x,y,z){const s=Math.sign(x)||1,a=Math.abs(x),t=ss(y,.96,1.16),eixo=y>.7?.190-.032*ss(y,.7,1.12):.20,kp=perna(y),xl=eixo*.90+(a-eixo)*kp,xt=a*larg(y);
  let zl=z*(y<.36?.90:kp*.5+.5),zt=(z+.01)*fund(y)-.01;if(z>0)zt+=.040*g(y,1.655,.085)*g(a,.150,.105)*ss(z,.05,.2)-.012*g(y,1.655,.09)*g(a,0,.05);else zt-=.030*g(y,1.06,.10)*g(a,.13,.11)*ss(-z,.05,.2);
  return[s*(xl+(xt-xl)*t),y,zl+(zt-zl)*t]}
/** Braços: afinam em volta do próprio eixo; a mão encolhe a partir do punho. */
export function braco(x,y,z){const s=Math.sign(x)||1,p=[Math.abs(x),y,z];let m=1e9,r=null;for(let i=0;i<2;i++){const A=EX[i],B=EX[i+1],d=B.map((v,k)=>v-A[k]),t=Math.min(1,Math.max(0,d.reduce((q,v,k)=>q+v*(p[k]-A[k]),0)/d.reduce((q,v)=>q+v*v,0))),c=A.map((v,k)=>v+d[k]*t),D=Math.hypot(...p.map((v,k)=>v-c[k]));if(D<m-1e-7){m=D;const n=EN[i].map((v,k)=>v+(EN[i+1][k]-v)*t),k_=i?(.72+.06*t):.75;r=p.map((v,k)=>n[k]+(v-c[k])*k_)}}return[s*r[0],r[1],r[2]]}
export const MAO_ELA=.78;
/** Aplica uma deformação às posições e gira as normais junto. org: onde fica a origem da peça no corpo. */
export function remodela(pos,nor,f,org=[0,0,0]){const P=new Float32Array(pos.length),N=new Float32Array(pos.length),e=.004;for(let i=0;i<pos.length;i+=3){const x=pos[i]+org[0],y=pos[i+1]+org[1],z=pos[i+2]+org[2],q=f(x,y,z);P[i]=q[0]-org[0];P[i+1]=q[1]-org[1];P[i+2]=q[2]-org[2];
  const a=f(x+e,y,z),b=f(x,y+e,z),c=f(x,y,z+e),A=[a[0]-q[0],a[1]-q[1],a[2]-q[2]],B=[b[0]-q[0],b[1]-q[1],b[2]-q[2]],C=[c[0]-q[0],c[1]-q[1],c[2]-q[2]],X=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],u=X(B,C),v=X(C,A),w=X(A,B),n=[0,1,2].map(k=>u[k]*nor[i]+v[k]*nor[i+1]+w[k]*nor[i+2]),l=Math.hypot(...n)||1;N[i]=n[0]/l;N[i+1]=n[1]/l;N[i+2]=n[2]/l}return[P,N]}
