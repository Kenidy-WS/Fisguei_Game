// GUARDADO em 28/12, fora do jogo a pedido do Kenidy: aceno e comemoração com o punho. A versão inteira que os usava está no commit "Aceno, punho e linha do arremesso refeitos na cópia de teste" (corpo.js e liga.sh).
const PUNHO_=[[.95,.05,.25],[-.25,0,-1],1.05,1.1,.9];
  /** Gestos com o braço livre: comemorar (dois puxões de punho, de cima para baixo) e acenar (palma para a frente, balança o antebraço). */
  function gestos(t,dt){for(const [k,vivo] of [['festa',festa>0],['oi',oi>0]]){
    vai(k,vivo?1:0,dt,k==='oi'?8:10);if(S[k]<.01)continue;const a=guarda('D'),O=B.mundo('bracoD'),aberto=[.95,.8];let P,q,dobra;
    if(k==='oi'){const b=Math.sin((1.8-oi)*8.5)*ss(1.8-oi,.15,.4);P=O.clone().add(V(-.34-.15*b,.24-.02*Math.abs(b),.17));dobra=V(-1,-.75,-.1);q=B.pega('D',V(Math.cos(b*.38),-Math.sin(b*.38),.12),V(-.08,.10,-1)).q;aberto[0]=.95*(1-S.oi)+.04;aberto[1]=.8*(1-S.oi)-.15*S.oi}
    else{const u=DUR-festa,g=(x)=>ss(u,x,x+.16)*(1-ss(u,x+.24,x+.52)),b=Math.max(g(.30),g(.86)*.9),sobe=1-b;P=O.clone().add(V(-.13-.05*b,-.14+.40*sobe,.27+.05*b));dobra=V(-.8,-1,-.35);const pv=window.__punho||PUNHO_;q=B.pega('D',V(...pv[0]),V(...pv[1])).q;aberto[0]=pv[2];aberto[1]=pv[3];aberto[2]=pv[4]}
    B.alcanca('bracoD','anteD','maoD',P,dobra,TR);B.poe('maoD',q);const f=guarda('D');['braco','ante','mao'].forEach((n,i)=>B.R[n+'D'].quaternion.copy(a[i]).slerp(f[i],S[k]));B.fecha('D',...aberto)}
    festa=Math.max(0,festa-dt);oi=Math.max(0,oi-dt)}
