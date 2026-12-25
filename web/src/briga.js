// O jeito de cada peixe brigar. Cada lance pede uma resposta diferente, sempre com o mesmo botão:
// corre: solte. salta: solte na hora. cabeceia: não solte. trava: dê toques. enrosca: puxe para o lado contrário.
// dura, pausa e recolhe mexem no ritmo; lances são pesos de sorteio. Comportamento é de jogo, não referência biológica.
export const JEITOS = {
  mansa: { nome: 'Mansa', texto: 'Cansa logo, sem truques', dura: 0.8, pausa: 1.3, recolhe: 1.05, lances: { corre: 1 } },
  ligeira: { nome: 'Ligeira', texto: 'Puxões curtos, um atrás do outro', dura: 0.6, pausa: 0.6, recolhe: 1.05, lances: { corre: 1 } },
  saltadora: { nome: 'Saltadora', texto: 'Pula fora da água', dura: 0.85, pausa: 0.95, recolhe: 1, lances: { corre: 2, salta: 3 } },
  cabeceira: { nome: 'Cabeceira', texto: 'Sacode a cabeça para soltar o anzol', dura: 0.8, pausa: 0.9, recolhe: 1, lances: { corre: 2, cabeceia: 3 } },
  valente: { nome: 'Valente', texto: 'Salta e sacode a cabeça', dura: 1, pausa: 0.9, recolhe: 0.98, lances: { corre: 2, salta: 3, cabeceia: 2 } },
  fundeira: { nome: 'Fundeira', texto: 'Afunda e trava no fundo', dura: 1.25, pausa: 1.1, recolhe: 0.9, lances: { corre: 2, trava: 3 } },
  galheira: { nome: 'Galheira', texto: 'Corre para se enroscar', dura: 0.8, pausa: 0.9, recolhe: 1, lances: { corre: 2, enrosca: 3 } },
  brava: { nome: 'Brava', texto: 'Salta e corre para se enroscar', dura: 0.9, pausa: 0.9, recolhe: 0.98, lances: { corre: 2, enrosca: 3, salta: 2 } },
  bruta: { nome: 'Bruta', texto: 'Arrancadas longas, só na força', dura: 1.55, pausa: 1.2, recolhe: 0.86, lances: { corre: 4, cabeceia: 1 } },
};
const DE = {
  mansa: 'tilapia cara curimbata piavucu palmito curvina sairu mandi carazao pacuborracha baiacu carapeba',
  ligeira: 'lambari piau saua saicanga ximbure pacupeva tuvira jaraqui sardinha pampo',
  saltadora: 'piraputanga aruana matrinxa tainha piapara bicuda',
  cabeceira: 'piranha anchova cachorra corvinamar',
  valente: 'dourado',
  fundeira: 'bagre armau barbado pintado jurupensem jurupoca surubim pirarara acari linguado',
  galheira: 'traira jeju robalo garoupa',
  brava: 'blackbass tucunare',
  bruta: 'carpa pacu tambacu tambaqui xareu',
};
/** Lendários: três etapas, cada uma com um lance que manda. Entram quando o peixe chega a estas distâncias do fim. */
export const VIRADAS = [0.46, 0.72];
export const LENDARIOS = {
  koi: { nome: 'Dança da koi', texto: 'Rodeia, salta e volta a rodear', ...ritmo(0.8, 0.8, 1), etapas: [['Ela dança em volta da linha', { corre: 1 }], ['Ela subiu!', { salta: 3, corre: 1 }], ['Última volta', { corre: 2, salta: 2, cabeceia: 1 }]] },
  cachara: { nome: 'Listrada do poço', texto: 'Trava, corre e procura a galhada', ...ritmo(1.2, 1, 0.92), etapas: [['Ela colou no fundo', { trava: 3, corre: 1 }], ['Correu para a galhada', { enrosca: 3, corre: 1 }], ['Ela não se entrega', { trava: 1, enrosca: 1, cabeceia: 2 }]] },
  jau: { nome: 'Dono do poço', texto: 'Só puxa para baixo', ...ritmo(1.5, 1.05, 0.88), etapas: [['Pesado como pedra', { corre: 1 }], ['Ele desceu para o poço', { trava: 1 }], ['Uma última descida', { trava: 2, corre: 2 }]] },
  piraiba: { nome: 'Arrastadora de canoa', texto: 'Arrancadas sem fim, depois o fundo', ...ritmo(1.7, 0.95, 0.9), etapas: [['Ela leva a canoa', { corre: 1 }], ['Procurou o fundo', { trava: 2, corre: 2 }], ['Força bruta', { corre: 3, cabeceia: 2 }]] },
  pirarucu: { nome: 'Fôlego de guerreiro', texto: 'Sobe para respirar e salta', ...ritmo(1.2, 0.95, 0.92), etapas: [['Ele rema para longe', { corre: 1 }], ['Subiu para respirar!', { salta: 3, cabeceia: 1 }], ['O último sopro', { salta: 2, corre: 2, cabeceia: 2 }]] },
  mero: { nome: 'Guardião do naufrágio', texto: 'Quer voltar para a toca', ...ritmo(1.45, 1, 0.9), etapas: [['Ele procura a toca', { enrosca: 2, corre: 2 }], ['Entrou no naufrágio', { trava: 3, enrosca: 1 }], ['O gigante se debate', { cabeceia: 2, enrosca: 1, corre: 2 }]] },
};
function ritmo(dura, pausa, recolhe) { return { dura, pausa, recolhe }; }
const JEITO = Object.fromEntries(Object.entries(DE).flatMap(([j, ids]) => ids.split(' ').map((id) => [id, JEITOS[j]])));
export const jeitoDe = (p) => LENDARIOS[p.id] || JEITO[p.id] || JEITOS.mansa;

/** O que cada lance avisa antes de começar. */
export const AVISO = { corre: 'aviso', salta: 'vaiSaltar', cabeceia: 'vaiSacudir', trava: 'vaiDescer', enrosca: 'vaiEnroscar' };
/** Sorteia o próximo lance. Truque nunca vem duas vezes seguidas, para dar respiro. */
export function sortearLance(jeito, etapa, anterior) {
  const pesos = Object.entries(jeito.etapas ? jeito.etapas[etapa][1] : jeito.lances), livres = pesos.filter(([l]) => l === 'corre' || l !== anterior), lista = livres.length ? livres : [['corre', 1]];
  let r = Math.random() * lista.reduce((n, [, p]) => n + p, 0);
  for (const [l, p] of lista) if ((r -= p) <= 0) return l;
  return lista[0][0];
}
/** Começa um lance. lado: para onde o peixe foge (1 direita, -1 esquerda). */
export function abrirLance(tipo, peixe, lado, assistida) {
  const folga = assistida ? 1 : 0;
  return { tipo, lado, t: 0, certo: 0, errado: 0, segurava: true,
    dura: { salta: 1, cabeceia: 1.1 + peixe.forca * 0.7, trava: 4.6 + folga * 2, enrosca: 2.5 - peixe.forca * 0.4 + folga * 1.2 }[tipo],
    pede: { trava: 3 + Math.round(peixe.forca * 2) - folga, enrosca: 0.45 - folga * 0.15 }[tipo] || 0 };
}
/** Um instante do lance. Devolve 'venceu', 'perdeu' ou '' enquanto dura. */
export function passoDoLance(l, dt, { segurando, inclina }) {
  l.t += dt;
  const bateu = segurando && !l.segurava; l.segurava = segurando; l.bateu = bateu;
  if (l.tipo === 'trava') { if (bateu && ++l.certo >= l.pede) return 'venceu'; }
  else if (l.tipo === 'enrosca') { if (segurando && inclina === -l.lado) l.certo += dt; if (l.certo >= l.pede) return 'venceu'; }
  else if (l.t > 0.35 && segurando === (l.tipo === 'salta')) l.errado += dt; // o tempo de reagir não conta
  if (l.t < l.dura) return '';
  return l.tipo === 'trava' || l.tipo === 'enrosca' || l.errado > 0.25 ? 'perdeu' : 'venceu';
}
