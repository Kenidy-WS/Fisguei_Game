// Se o aparelho não acompanhar, desenha com um pouco menos de pontos em vez de engasgar.
// Depois de um tempo fluido, a nitidez volta um degrau por vez.
const PESADO = 0.0215, FLUIDO = 0.0185; // segundos por quadro: abaixo de 46 q/s desce; acima de 54 conta para subir
const ESPERA = 12, ESPERA_MAXIMA = 96, RECAIDA = 6; // em janelas de 150 quadros (2,5 s a 60 q/s)

export function criarNitidez(degraus) {
  let nivel = 0, baixouDe = 0, travado30 = false, boas = 0, espera = ESPERA, desdeQueSubiu = Infinity;
  return {
    get nivel() { return nivel; },
    get valor() { return degraus[nivel]; },
    /** Uma janela de quadros. `podeSubir`: fora de ação e desenhando de verdade. Devolve 'desce', 'sobe', 'fixo30' ou null. */
    avaliar(media, podeSubir) {
      desdeQueSubiu++;
      // baixar não adiantou e ficou cravado em 30: é economia de energia ou calor, a nitidez fica inteira
      if (baixouDe && media > baixouDe * 0.93 && media > 0.030 && media < 0.037) { baixouDe = 0; boas = 0; nivel = 0; travado30 = true; return 'fixo30'; }
      baixouDe = 0;
      if (travado30 && media < PESADO) travado30 = false; // voltou a passar de 30
      if (media > PESADO) {
        boas = 0;
        if (travado30 || nivel >= degraus.length - 1) return null;
        if (desdeQueSubiu <= RECAIDA) espera = Math.min(espera * 2, ESPERA_MAXIMA); // subiu cedo demais: espera o dobro
        desdeQueSubiu = Infinity; baixouDe = media; nivel++;
        return 'desce';
      }
      if (media >= FLUIDO || !nivel) { boas = 0; return null; }
      if (!podeSubir || ++boas < espera) return null;
      boas = 0; desdeQueSubiu = 0; nivel--;
      return 'sobe';
    },
  };
}
