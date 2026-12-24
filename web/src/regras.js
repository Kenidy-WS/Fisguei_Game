import { PEIXES, REGIOES } from './peixes.js';

export const VARAS = [
  { nome: 'Vara de bambu', preco: 0, cor: '#a8823c', resistencia: 1, recolhe: 1, texto: 'A companheira de sempre.' },
  { nome: 'Vara de fibra', preco: 300, cor: '#8a3b24', resistencia: 1.3, recolhe: 1.12, texto: 'Aguenta mais e recolhe melhor.' },
  { nome: 'Vara de carbono', preco: 1200, cor: '#243746', resistencia: 1.7, recolhe: 1.28, texto: 'Para os gigantes do fundo.' },
];
export const ISCAS = {
  minhoca: { nome: 'Minhoca', preco: 0, pacote: 0, texto: 'Nunca acaba.' },
  massa: { nome: 'Massa', preco: 40, pacote: 5, texto: 'Atrai peixes pacíficos, comuns e incomuns.' },
  especial: { nome: 'Isca especial', preco: 120, pacote: 5, texto: 'Chama peixes raros.' },
};
export const xpNecessario = (nivel) => 40 + (nivel - 1) * 30;

export const hoje = () => new Date().toLocaleDateString('sv');
const numeroDoDia = () => Math.floor(Date.parse(hoje()) / 864e5);

export const regiaoAberta = (nivel, id) => REGIOES.find((r) => r.id === id).nivel <= nivel;
export function peixeDoDia(nivel, regiao) {
  const ok = PEIXES.filter((p) => p.regiao === regiao && p.nivel <= Math.max(nivel, REGIOES.find((r) => r.id === regiao).nivel));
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
