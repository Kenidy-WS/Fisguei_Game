// O jeito de cada peixe brigar. A regra é uma só: anel cheio, peixe pego; linha cheia, arrebenta.
// Puxar é segurar o botão; soltar alivia a linha. Peixe comum só corre. Os outros têm no máximo dois truques:
// salta: solte. trava: toques rápidos. enrosca: arraste para o lado indicado.
// dura, pausa e recolhe mexem no ritmo; lances são pesos de sorteio. Comportamento é de jogo, não referência biológica.
export const JEITOS = {
  mansa: { nome: 'Calma', texto: 'Cansa rápido', dura: 0.8, pausa: 1.3, recolhe: 1.05, lances: { corre: 1 } },
  ligeira: { nome: 'Rápida', texto: 'Puxões curtos e frequentes', dura: 0.6, pausa: 0.75, recolhe: 1.05, lances: { corre: 1 } },
  saltadora: { nome: 'Saltadora', texto: 'Salta para fora da água', dura: 0.85, pausa: 1, recolhe: 1, lances: { corre: 2, salta: 2 } },
  fundeira: { nome: 'De fundo', texto: 'Trava no fundo do rio', dura: 1.2, pausa: 1.15, recolhe: 0.92, lances: { corre: 2, trava: 2 } },
  galheira: { nome: 'De galhada', texto: 'Tenta enroscar a linha', dura: 0.8, pausa: 1, recolhe: 1, lances: { corre: 2, enrosca: 2 } },
  brava: { nome: 'Agressiva', texto: 'Salta e tenta enroscar a linha', dura: 0.9, pausa: 1, recolhe: 0.98, lances: { corre: 3, enrosca: 2, salta: 2 } },
  bruta: { nome: 'Forte', texto: 'Arrancadas longas', dura: 1.5, pausa: 1.2, recolhe: 0.88, lances: { corre: 1 } },
};
const DE = {
  mansa: 'tilapia cara curimbata piavucu palmito curvina sairu mandi carazao pacuborracha baiacu carapeba bagre armau acari matrinxa',
  ligeira: 'lambari piau saua saicanga ximbure pacupeva tuvira jaraqui sardinha pampo piranha tainha',
  saltadora: 'piraputanga aruana piapara bicuda dourado cachorra anchova',
  fundeira: 'barbado pintado jurupensem jurupoca surubim pirarara linguado corvinamar',
  galheira: 'traira jeju robalo garoupa',
  brava: 'blackbass tucunare',
  bruta: 'carpa pacu tambacu tambaqui xareu',
};
/** Lendários: três etapas, cada uma com um lance que manda. Entram quando o peixe chega a estas distâncias do fim. */
export const VIRADAS = [0.46, 0.72];
export const LENDARIOS = {
  koi: { nome: 'Lendária', texto: 'Corre, salta e volta a correr', ...ritmo(0.8, 0.8, 1), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ela salta', { salta: 3, corre: 1 }], ['Etapa final', { corre: 2, salta: 2 }]] },
  cachara: { nome: 'Lendária', texto: 'Trava no fundo e tenta enroscar a linha', ...ritmo(1.2, 1, 0.92), etapas: [['Etapa 1 de 3', { trava: 2, corre: 1 }], ['Etapa 2: rumo à galhada', { enrosca: 3, corre: 1 }], ['Etapa final', { trava: 1, enrosca: 1, corre: 1 }]] },
  jau: { nome: 'Lendária', texto: 'Trava no fundo várias vezes', ...ritmo(1.5, 1.05, 0.88), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ele desce', { trava: 2, corre: 1 }], ['Etapa final', { trava: 2, corre: 2 }]] },
  piraiba: { nome: 'Lendária', texto: 'Arrancadas longas e travadas no fundo', ...ritmo(1.7, 0.95, 0.9), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ela desce', { trava: 2, corre: 2 }], ['Etapa final', { corre: 1 }]] },
  pirarucu: { nome: 'Lendária', texto: 'Sobe para respirar e salta', ...ritmo(1.2, 0.95, 0.92), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ele sobe', { salta: 2, corre: 1 }], ['Etapa final', { salta: 2, corre: 2 }]] },
  mero: { nome: 'Lendária', texto: 'Tenta voltar para a toca', ...ritmo(1.45, 1, 0.9), etapas: [['Etapa 1 de 3', { enrosca: 2, corre: 2 }], ['Etapa 2: ele entra na toca', { trava: 3, corre: 1 }], ['Etapa final', { enrosca: 1, corre: 2 }]] },
};
function ritmo(dura, pausa, recolhe) { return { dura, pausa, recolhe }; }
const JEITO = Object.fromEntries(Object.entries(DE).flatMap(([j, ids]) => ids.split(' ').map((id) => [id, JEITOS[j]])));
export const jeitoDe = (p) => LENDARIOS[p.id] || JEITO[p.id] || JEITOS.mansa;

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
    dura: { salta: 1.1, trava: 5 + folga * 2, enrosca: 3 - peixe.forca * 0.4 + folga * 1.2 }[tipo],
    pede: { trava: 3 + Math.round(peixe.forca) - folga, enrosca: 0.45 - folga * 0.15 }[tipo] || 0 };
}
/** Um instante do lance. Devolve 'venceu', 'perdeu' ou '' enquanto dura. */
export function passoDoLance(l, dt, { segurando, inclina }) {
  l.t += dt;
  const bateu = segurando && !l.segurava; l.segurava = segurando; l.bateu = bateu;
  if (l.tipo === 'trava') { if (bateu && ++l.certo >= l.pede) return 'venceu'; }
  else if (l.tipo === 'enrosca') { if (segurando && inclina === -l.lado) l.certo += dt; if (l.certo >= l.pede) return 'venceu'; }
  else if (l.t > 0.45 && segurando) l.errado += dt; // o tempo de reagir não conta
  if (l.t < l.dura) return '';
  return l.tipo === 'trava' || l.tipo === 'enrosca' || l.errado > 0.25 ? 'perdeu' : 'venceu';
}
