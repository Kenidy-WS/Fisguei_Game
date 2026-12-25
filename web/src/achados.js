import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BOCA } from './peixe3d.js';
import { oficina, retrato } from './varas3d.js';

/** O que mais vem no anzol. peso: chance relativa. */
export const ACHADOS = [
  { id: 'galho', nome: 'Galho', peso: 22, moedas: 3, texto: 'Um galho levado pela correnteza.' },
  { id: 'lata', nome: 'Lata velha', peso: 20, moedas: 6, texto: 'Menos lixo no rio.' },
  { id: 'bota', nome: 'Bota perdida', peso: 18, moedas: 8, texto: 'Alguém perdeu esta bota no rio.' },
  { id: 'garrafa', nome: 'Garrafa com bilhete', peso: 14, moedas: 10, texto: 'Traz uma pista de outro pescador.' },
  { id: 'chave', nome: 'Chave antiga', peso: 10, moedas: 25, texto: 'Não se sabe que porta ela abre.' },
  { id: 'lamparina', nome: 'Lamparina', peso: 8, moedas: 30, texto: 'Usada em pescarias noturnas.' },
  { id: 'relogio', nome: 'Relógio de bolso', peso: 5, moedas: 60, texto: 'Antigo e ainda valioso.' },
  { id: 'bau', nome: 'Bauzinho', peso: 3, moedas: 150, texto: 'Um pequeno baú cheio de moedas.' },
];
export const PREMIO_ACHADOS = 500;
export function sortearAchado() {
  let r = Math.random() * ACHADOS.reduce((s, a) => s + a.peso, 0);
  return ACHADOS.find((a) => (r -= a.peso) <= 0) || ACHADOS[0];
}

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), Q = Math.PI / 2;
const cil = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), cx = (x, y, z, r = 0.03) => new RoundedBoxGeometry(x, y, z, 3, r);
const torno = (p) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 26), aro = (r, t) => new THREE.TorusGeometry(r, t, 8, 24);
/** Peças penduradas pela origem, para baixo. */
const FORMAS = {
  galho(p) {
    p(cil(0.045, 0.065, 0.85, 9), '#7d5a3a', V(0, -0.4), [0, 0, 0.12]); p(cil(0.025, 0.04, 0.42, 8), '#8a6542', V(0.17, -0.36), [0, 0, -0.85]); p(cil(0.02, 0.032, 0.32, 8), '#8a6542', V(-0.15, -0.55), [0, 0, 0.95]);
    for (const [x, y, r] of [[0.33, -0.2, 0.5], [0.27, -0.33, -0.6], [-0.27, -0.44, 2.4]]) p(new THREE.SphereGeometry(1, 12, 8), '#6fa544', V(x, y, 0.02), [0, 0.5, r], V(0.11, 0.045, 0.016));
  },
  lata(p) {
    p(cil(0.2, 0.2, 0.46, 26), '#b7bfc2', V(0, -0.36)); p(cil(0.204, 0.204, 0.26, 26), '#c4472f', V(0, -0.37)); p(cil(0.206, 0.206, 0.05, 26), '#f1dfb0', V(0, -0.37));
    for (const y of [-0.13, -0.59]) p(aro(0.2, 0.014), '#8d979b', V(0, y), [Q, 0, 0]); p(cil(0.188, 0.188, 0.012, 24), '#4d575b', V(0, -0.135));
    p(cil(0.19, 0.19, 0.012, 24), '#cdd4d6', V(0.12, -0.02), [0, 0, 1.05]); for (const [a, y] of [[0.6, -0.52], [2.6, -0.2], [4.2, -0.5]]) p(new THREE.SphereGeometry(1, 10, 8), '#8f5a35', V(Math.cos(a) * 0.195, y, Math.sin(a) * 0.195), [0, -a, 0], V(0.014, 0.05, 0.07));
  },
  bota(p) {
    p(torno([[0.15, 0], [0.165, 0.04], [0.15, 0.2], [0.14, 0.42], [0.155, 0.5]]), '#7a4a2a', V(0, -0.55)); p(aro(0.155, 0.024), '#5b351d', V(0, -0.06), [Q, 0, 0]); p(cil(0.14, 0.14, 0.01), '#2c1a10', V(0, -0.075));
    p(new THREE.SphereGeometry(1, 20, 14), '#7a4a2a', V(0.13, -0.6), null, V(0.29, 0.125, 0.155)); p(new THREE.SphereGeometry(1, 16, 12), '#6a3f23', V(0.29, -0.6), null, V(0.14, 0.11, 0.14)); p(cx(0.56, 0.055, 0.3, 0.025), '#33231a', V(0.11, -0.71)); p(cx(0.17, 0.07, 0.27, 0.02), '#33231a', V(-0.08, -0.755));
    for (let k = 0; k < 4; k++) p(cil(0.012, 0.012, 0.17, 6), '#e6d3a4', V(0.135 + k * 0.012, -0.2 - k * 0.075), [Q + (k % 2 ? 0.25 : -0.25), 0, 0]);
  },
  garrafa(p) {
    p(torno([[0, 0], [0.15, 0], [0.165, 0.03], [0.165, 0.32], [0.13, 0.42], [0.058, 0.5], [0.055, 0.62], [0.07, 0.625], [0.07, 0.66]]), '#5fae8c', V(0, -0.74)); p(cil(0.05, 0.045, 0.12, 14), '#c99a62', V(0, -0.06));
    p(cx(0.22, 0.24, 0.345, 0.01), '#f6e8c4', V(0, -0.54)); p(cx(0.226, 0.03, 0.35, 0.005), '#b8443a', V(0, -0.54)); for (let k = 0; k < 2; k++) p(cx(0.14, 0.012, 0.352, 0.004), '#8a7150', V(0, -0.47 - k * 0.13));
    p(new THREE.SphereGeometry(1, 10, 8), '#c9f0dc', V(-0.09, -0.34, 0.1), [0, 0, 0.1], V(0.014, 0.08, 0.02));
  },
  chave(p) {
    p(aro(0.13, 0.036), '#d2a03a', V(0, -0.16)); p(aro(0.055, 0.02), '#a87a24', V(0, -0.16)); p(cil(0.034, 0.034, 0.52, 14), '#d2a03a', V(0, -0.54)); for (const y of [-0.3, -0.34, -0.7]) p(cil(0.05, 0.05, 0.022, 14), '#a87a24', V(0, y));
    p(cx(0.16, 0.055, 0.05, 0.012), '#d2a03a', V(0.09, -0.76)); p(cx(0.12, 0.05, 0.05, 0.012), '#d2a03a', V(0.075, -0.67)); p(cx(0.05, 0.09, 0.05, 0.012), '#d2a03a', V(0.15, -0.73));
  },
  lamparina(p) {
    p(aro(0.15, 0.013), '#7a828a', V(0, -0.15)); p(torno([[0, 0], [0.05, 0], [0.09, -0.07], [0.17, -0.1], [0.17, -0.12], [0, -0.12]]), '#b5502f', V(0, -0.2)); p(torno([[0.11, 0], [0.145, 0.09], [0.145, 0.15], [0.1, 0.25]]), '#ffe39a', V(0, -0.58)); p(new THREE.SphereGeometry(1, 12, 10), '#ff9a3c', V(0, -0.47), null, V(0.045, 0.085, 0.045));
    p(torno([[0, 0], [0.18, 0], [0.19, 0.04], [0.17, 0.12], [0.11, 0.16], [0, 0.16]]), '#b5502f', V(0, -0.74)); p(cil(0.03, 0.03, 0.07, 10), '#7a828a', V(0.17, -0.62), [0, 0, Q]); for (const a of [0, 1.57, 3.14, 4.71]) p(cil(0.009, 0.009, 0.28, 6), '#7a828a', V(Math.cos(a) * 0.16, -0.45, Math.sin(a) * 0.16));
  },
  relogio(p) {
    for (let k = 0; k < 6; k++) p(aro(0.03, 0.01), '#e0b040', V(0, -0.03 - k * 0.042), [0, k % 2 ? Q : 0, 0]); p(cil(0.03, 0.03, 0.05, 12), '#e0b040', V(0, -0.3)); p(cil(0.215, 0.215, 0.075, 34), '#e0b040', V(0, -0.53), [Q, 0, 0]);
    for (const z of [0.036, -0.036]) p(aro(0.2, 0.022), '#c18f28', V(0, -0.53, z)); p(cil(0.182, 0.182, 0.084, 30), '#fbf4e0', V(0, -0.53), [Q, 0, 0]); for (let k = 0; k < 12; k++) p(cx(0.012, k % 3 ? 0.022 : 0.042, 0.092, 0.003), '#4a3320', V(Math.sin(k * 0.5236) * 0.148, -0.53 + Math.cos(k * 0.5236) * 0.148), [0, 0, -k * 0.5236]);
    p(cx(0.016, 0.1, 0.1, 0.004), '#2b2016', V(-0.03, -0.49), [0, 0, 0.75]); p(cx(0.012, 0.135, 0.1, 0.004), '#2b2016', V(0.03, -0.47), [0, 0, -0.45]);
  },
  bau(p) {
    p(aro(0.05, 0.014), '#e0b040', V(0, -0.05)); p(cx(0.54, 0.26, 0.36, 0.03), '#8f5c31', V(0, -0.5)); p(new THREE.CylinderGeometry(0.18, 0.18, 0.54, 22, 1, false, 0, Math.PI), '#a56d3c', V(0, -0.37), [0, 0, Q]);
    for (const x of [-0.2, 0.2]) { p(cx(0.055, 0.275, 0.375, 0.01), '#e0b040', V(x, -0.5)); p(new THREE.CylinderGeometry(0.188, 0.188, 0.055, 22, 1, false, 0, Math.PI), '#e0b040', V(x, -0.37), [0, 0, Q]); } p(cx(0.55, 0.035, 0.37, 0.01), '#6d4422', V(0, -0.375)); p(cx(0.11, 0.13, 0.03, 0.015), '#f0c65a', V(0, -0.42, 0.185)); p(cil(0.018, 0.018, 0.036, 10), '#4a2e1c', V(0, -0.42, 0.19), [Q, 0, 0]);
  },
};
function modelar(id) {
  const { poe, malha } = oficina(); FORMAS[id](poe);
  return malha(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: '#6a6a6a', side: THREE.DoubleSide }));
}
/** Mesma forma de uso do peixe 3D: pendurado pela "boca". */
export function criarAchado(id) {
  const g = new THREE.Group(), m = modelar(id); m.rotation.z = -Q; m.position.copy(BOCA); g.add(m);
  return { grupo: g, rabo() {}, descartar() { m.geometry.dispose(); m.material.dispose(); } };
}
export const fotoAchado = (renderer, id) => retrato(renderer, `achado:${id}`, () => { const m = modelar(id); m.position.set(0, 0.4, 0); m.rotation.y = -0.45; return m; }, 100, 100, 0.52);
