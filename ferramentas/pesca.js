// Mede a pescaria com jogadores de mentira: do lançamento à captura. Uso, dentro de web/:
//   npx esbuild ../ferramentas/pesca.js --bundle --format=esm --platform=node --outfile=/tmp/pesca.mjs && node /tmp/pesca.mjs
// A espera é a do jogo (isca.js). A briga é uma cópia: se mudar em main.js, mudar aqui. Robô não é gente: serve para comparar versões.
import { PEIXES, REGIOES } from '../web/src/peixes.js';
import { VARAS, RISCO, DUREZA, iscaDe } from '../web/src/regras.js';
import { jeitoDe, sortearLance, abrirLance, passoDoLance, VIRADAS } from '../web/src/briga.js';
import { abrirEspera, esperar, tocar, chanceDe, tecnicaDe, CHANCE } from '../web/src/isca.js';
const R=0.6,dt=1/60;
/** Cópia enxuta da briga de main.js. o: reage (s), erra (responder mal a um truque), distrai (soltar tarde), 0 a 1. */
function briga(p,zona,vara,o){
  const v=VARAS[vara],e=jeitoDe(p),D=DUREZA[p.regiao],aj=0;let en=1,t=.1,pr=.25,ar=0,desl=0,prox=2.4,lance=null,pl='corre',et=0,pux=0,reag=0,lado=1,fr=0,cheio=0,tf=0,seg=false,mudou=0,quer=false,bate=0,ruim=false,atr=o.reage;
  while(tf<120){tf+=dt;prox-=dt;const vig=.45+.55*en;
    if(prox<=0&&pl!=='corre'){lado=-lado;lance=abrirLance(pl,p,lado,false);ruim=Math.random()<o.erra;pl='corre';prox=lance.dura+(1.6+Math.random()*.6-p.forca*.4)*e.pausa;}
    else if(prox<=0){ar=(.6+p.forca*.8)*e.dura*vig;lado=-lado;prox=ar+(2.1+Math.random()*.7-p.forca*.5)*e.pausa;pl=sortearLance(e,et,pl);atr=o.reage*(.7+Math.random()*.6)+(Math.random()<o.distrai?.6:0);}
    // jogador
    const correndo=ar>0;let desejo;
    if(lance){desejo=lance.tipo==='salta'?ruim:lance.tipo==='trava'?(ruim?false:(bate+=dt)%.28<.14):!ruim;}
    else desejo=!correndo&&t<(quer?.8:.45);
    if(lance&&lance.tipo==='trava')seg=lance.t>o.reage&&desejo;
    else{if(desejo!==quer){quer=desejo;mudou=0;}mudou+=dt;if(mudou>=(correndo?atr:o.reage))seg=quer;}
    const inc=lance?.tipo==='enrosca'&&!ruim&&lance.t>o.reage+.25?-lance.lado:0,tr=lance?.tipo;
    if(lance){const f=passoDoLance(lance,dt,{segurando:seg,inclina:inc});if(tr==='trava'&&lance.bateu)t=Math.min(.92,t+.05);
      if(f==='venceu'){en=Math.max(0,en-.12);pr=Math.min(.99,pr+.03);t*=.55;}if(f==='perdeu'){en=Math.min(1,en+.06);t=Math.min(.66,t+.2);pr=Math.max(.08,pr-.1);}
      if(f){prox=Math.min(prox,1.5*e.pausa);lance=null;}}
    if(e.etapas&&et<2&&pr>VIRADAS[et]){et++;en=Math.min(1,en+.3);pr-=.06;pl=sortearLance(e,et,'');prox=lance?prox:1.1;}
    const preso=tr==='trava'&&!!lance,px=ar>0;ar=Math.max(0,ar-dt);reag=px?reag+dt:0;pux+=((px?1:0)-pux)*(1-Math.exp(-dt*5));
    const perdoa=zona==='raso'&&desl<RISCO.escorrega,duro=zona==='raso'?1:1+(p.raridade-1)*.25;
    en=Math.max(0,en-R*dt*(px?.135:.053)*(seg?1:.7)/(.6+p.forca*.6));
    if(seg){t+=(lance?.tipo==='salta'&&lance.t>.35?.75:lance?.tipo==='enrosca'?.15:1)*R*dt*(.18+p.forca*.2+(lance?.tipo==='salta'?.8:0)+pux*(px&&reag<.45?.35:1)*(.45+p.forca*.55)*v.amortece*vig*duro)*(1-aj)*D/v.resistencia;
      if(!preso)pr+=R*dt*(lance?.6:1)*(.23-p.forca*.08)*e.recolhe*v.recolhe*(p.forca>.5?v.pesado:1)*(1-pux)*(en<.35?1.8:1);}
    else{t-=dt*.6;if(!preso)pr-=dt*(.01+p.forca*.03+pux*vig*(.12+p.forca*.06));if(pux>.25)pr=Math.max(pr,.07);}
    if(lance)t=Math.min(t,.95);if(perdoa&&t>=1){desl++;t=.45;pr=Math.max(.06,pr-.25);}t=Math.max(0,t);
    if(seg)fr=Math.max(0,fr-dt*5);else if(!px&&pux<.4&&!preso&&lance?.tipo!=='salta')fr+=dt;
    if(pr>=1){cheio+=dt;pr=1;if(cheio>.35)return[1,tf];}
    else if(fr>RISCO.frouxa[p.raridade]+RISCO.solta)return[0,tf];else if(t>=1)return[0,tf];else if(pr<=0)return[0,tf];}
  return[0,tf];}

const JOGA = {
  atento: { sombra: 0.6, certa: 0.7, toca: 1.7, para: 0.92, tecnica: 0.75, reage: 0.28, erra: 0.08, distrai: 0.03, dorme: 0.03 },
  comum: { sombra: 0.4, certa: 0.4, toca: 1.3, para: 0.7, tecnica: 0.45, reage: 0.4, erra: 0.25, distrai: 0.15, dorme: 0.08 },
  automatico: { sombra: 0.15, certa: 0.2, toca: 0.6, para: 0.2, tecnica: 0.33, reage: 0.5, erra: 0.4, distrai: 0.3, dorme: 0.12 },
};
function lancar(j, artificial, tranquila, seq) {
  const reg = REGIOES[Math.floor(Math.random() * 5)].id, zona = Math.random() < 0.5 ? 'fundo' : 'raso', hora = Math.floor(Math.random() * 24), aqui = PEIXES.filter((p) => p.regiao === reg && (p.zona === zona || p.zona === 'ambos') && (zona === 'fundo' || p.raridade < 4));
  const boas = aqui.filter((p) => (iscaDe(p) === 'artificial') === artificial), p = (artificial && boas.length ? boas : aqui)[Math.floor(Math.random() * (artificial && boas.length ? boas : aqui).length)], isca = artificial ? 'artificial' : Math.random() < j.certa ? iscaDe(p) : 'minhoca';
  const sombra = Math.random() < j.sombra, q = Math.random(), c = seq.v >= CHANCE.vazios ? 1 : chanceDe({ sombra, cardume: false, peixes: aqui, isca, hora, tranquila }), sorte = q < c ? 'mordida' : !sombra && q < c + CHANCE.achado ? 'achado' : 'nada';
  const tec = tecnicaDe(p), e = abrirEspera({ sorte, artificial, tecnica: tec, tranquila }), faz = Math.random() < j.tecnica ? tec : ['toques', 'continuo', 'pausado'][Math.floor(Math.random() * 3)]; let prox = j.toca, anda = 0, fim = '', vaiParar = false;
  while (!fim && e.t < 40) {
    let seg = false;
    if (artificial) { seg = faz === 'continuo' || (faz === 'toques' ? e.t % 0.5 < 0.2 : e.t % 2.2 < 1.1); if (seg) anda += dt / 6.5; if (anda >= 1) { fim = e.vem && e.interesse > 0.7 ? 'mordeu' : 'vazio'; break; } }
    else if (e.t >= prox) { prox = e.t + j.toca * (0.8 + Math.random() * 0.5); if (!(e.belisca > 0 && vaiParar)) tocar(e); }
    const s = esperar(e, dt, seg); if (s === 'beliscou') vaiParar = Math.random() < j.para; if (s === 'mordeu' || s === 'vazio') fim = s;
  }
  if (e.sorte === 'achado' && fim === 'mordeu') { seq.v = 0; return { achado: 1, t: e.t }; }
  if (fim !== 'mordeu') { seq.v++; return { vazio: 1, t: e.t }; }
  seq.v = 0; if (Math.random() < j.dorme) return { mordeu: 1, dormiu: 1, t: e.t };
  const [g, tb] = briga(p, zona, 1, j); return { mordeu: 1, pegou: g, perdeu: 1 - g, t: e.t, tb };
}
const N = 6000, pc = (x, y) => `${Math.round((100 * x) / Math.max(1, y))}%`;
for (const [titulo, art, calma] of [['BOIA', false, false], ['ARTIFICIAL', true, false], ['TRANQUILA', false, true]]) {
  console.log(titulo); for (const [nome, j] of Object.entries(JOGA)) { const s = {}, seq = { v: 0 }; for (let i = 0; i < N; i++) { const r = lancar(j, art, calma, seq); for (const k in r) s[k] = (s[k] || 0) + r[k]; }
    const ciclo = (s.t + (s.tb || 0) + N * 2.5 + (s.pegou || 0) * 7) / N; console.log(' ', nome.padEnd(11), 'mordida', pc(s.mordeu, N), 'objeto', pc(s.achado || 0, N), 'vazio', pc(s.vazio || 0, N), '| espera', (s.t / N).toFixed(1), 's | não fisgou', pc(s.dormiu || 0, s.mordeu), '| briga ganha', pc(s.pegou, s.pegou + s.perdeu), '| peixes em 15 min', Math.round((900 / ciclo) * (s.pegou / N))); }
}
const J = JOGA.comum; console.log('BRIGA, jogador comum, vara de fibra'); for (const [n, r, z] of [['comum no raso', 1, 'raso'], ['comum no fundo', 1, 'fundo'], ['incomum no fundo', 2, 'fundo'], ['raro no fundo', 3, 'fundo'], ['lendário', 4, 'fundo']]) { let g = 0, k = 0; for (const p of PEIXES.filter((q) => q.raridade === r && q.zona !== (z === 'raso' ? 'fundo' : 'raso'))) for (let i = 0; i < 200; i++) { g += briga(p, z, 1, J)[0]; k++; } console.log(' ', n, pc(g, k)); }
