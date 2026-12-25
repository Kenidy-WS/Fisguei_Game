import { PEIXES, REGIOES } from './peixes.js';

// A ordem é a gravada no progresso: varas novas entram no fim.
// barras: força, velocidade, sensibilidade (1 a 5).
export const VARAS = [
  { nome: 'Vara de bambu', preco: 0, cor: '#a8823c', resistencia: 1, recolhe: 1, janela: 1, amortece: 1, pesado: 1, barras: [2, 2, 3], texto: 'Equilibrada. A companheira de sempre.' },
  { nome: 'Vara de fibra', preco: 300, cor: '#8a3b24', resistencia: 1.25, recolhe: 1.08, janela: 1.1, amortece: 0.6, pesado: 1, barras: [3, 3, 3], texto: 'Enverga e amortece os puxões. A mais fácil.' },
  { nome: 'Vara de carbono', preco: 1200, cor: '#243746', resistencia: 1.75, recolhe: 1.2, janela: 0.85, amortece: 1, pesado: 1, barras: [5, 3, 2], texto: 'Força para os gigantes. Exige fisgar rápido.' },
  { nome: 'Vara de mão', preco: 150, cor: '#d9b45a', resistencia: 0.85, recolhe: 1.25, janela: 1.4, amortece: 1, pesado: 0.6, barras: [1, 3, 5], texto: 'Leve: fácil de fisgar, sofre com peixe grande.' },
  { nome: 'Vara com carretilha', preco: 700, cor: '#2f7d8c', resistencia: 0.95, recolhe: 1.55, janela: 1, amortece: 1.15, pesado: 1, barras: [3, 5, 3], texto: 'Recolhe num piscar, arrebenta se bobear.' },
];
export const ISCAS = {
  minhoca: { nome: 'Minhoca', preco: 0, pacote: 0, texto: 'Nunca acaba.' },
  massa: { nome: 'Massa', preco: 40, pacote: 5, texto: 'Atrai peixes pacíficos, comuns e incomuns.' },
  especial: { nome: 'Isca especial', preco: 120, pacote: 5, texto: 'Chama peixes raros.' },
};
/** Risco da pescaria. Um modo só: quem manda é a água e o peixe. A Pesca assistida só alivia, não tira conteúdo. */
export const RISCO = {
  mordida: 0.75, achado: 0.10, // o resto é arremesso vazio (nunca dois seguidos)
  roubo: 0.45, // dos vazios, quantos levam a isca
  escorrega: 2, // no raso, a linha escorrega estas vezes antes de arrebentar
  fundo: 1.25, // prêmio da água funda
  frouxa: [0, 3.4, 3, 2.6, 2.2], solta: 2.2, // segundos de linha frouxa, por raridade, até avisar; e do aviso até escapar
};
export const xpNecessario = (nivel) => 40 + (nivel - 1) * 30;

export const hoje = () => new Date().toLocaleDateString('sv');
const numeroDoDia = () => Math.floor(Date.parse(hoje()) / 864e5);

export const regiaoAberta = (nivel, id) => REGIOES.find((r) => r.id === id).nivel <= nivel;
export function peixeDoDia(nivel, regiao) {
  // lendário nunca: é raro demais para um dia só
  const ok = PEIXES.filter((p) => p.regiao === regiao && p.raridade < 4 && p.nivel <= Math.max(nivel, REGIOES.find((r) => r.id === regiao).nivel));
  return ok[numeroDoDia() % ok.length];
}
export function missoesDoDia(nivel) {
  const aberta = REGIOES.filter((r) => r.nivel <= nivel).at(-1);
  const alvo = peixeDoDia(nivel, aberta.id);
  return {
    dia: hoje(),
    lista: [
      { tipo: 'qualquer', texto: 'Pesque 5 peixes', total: 5, feito: 0, premio: 40, pago: false },
      { tipo: 'fundo', texto: 'Pegue 2 peixes na água funda', total: 2, feito: 0, premio: 60, pago: false },
      { tipo: 'especie', alvo: alvo.id, texto: `Pesque ${alvo.nome} (${aberta.nome})`, total: 1, feito: 0, premio: 50, pago: false },
    ],
  };
}
