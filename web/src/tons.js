// Cor e luz de cada mapa, por horário: tom próprio para sombra e luz, contraste, lampião. Aprovado pelo Kenidy em 27/12.
// A correção de cor roda dentro dos materiais, sem passada extra. Trocar de horário só muda quatro valores: nada é compilado.
import { iluminar } from './luzes.js';
import * as THREE from 'three';

/* s/l: cor da sombra e da luz; con: contraste; sat: saturação; sobe: clareia o escuro; verde: separa grama de terra; forca: quanto aplica.
   luz: [céu, chão, força geral, sol, força do sol, tom da água]; lamp: [força, alcance, queda]; facho; reflexo do lampião; agua: [céu, alto, meio, fundo]. */
const NOITE = { s: [0.74, 0.88, 1.24], l: [1.05, 1.00, 0.96], con: 1.14, sat: 1.04, sobe: -0.012, verde: 0, forca: 1, luz: ['#7f9fe8', '#26335c', 1.5, '#a9c4ff', 1.75, null], lamp: [13.5, 13, 0.85], facho: 1, reflexo: 2.6 };
const TARDE = { s: [0.90, 0.93, 1.22], l: [1.05, 1.00, 0.93], con: 1.12, sat: 1.06, sobe: 0, verde: 0.22, forca: 0.5, luz: ['#b9c6f4', '#7d7a66', 1.6, '#ffb066', 3.7, '#fff0e2'] };
const TONS = {
  jauru_tarde: TARDE,
  jauru_noite: NOITE,
  amazonia_dia_chuva: { s: [0.92, 1.0, 1.14], l: [1.10, 1.02, 0.92], con: 1.14, sat: 0.96, sobe: 0.055, verde: 0, forca: 1, luz: ['#dcefff', '#8a7a4c', 2.3, '#ffe6bd', 4.3, null], agua: ['#d3e6e2', '#9cc4c6', '#6d5a36', '#2b4440'] },
};
const DIA = { s: [0.90, 0.97, 1.14], l: [1.03, 1.00, 0.97], con: 1.10, sat: 1.04, sobe: 0, verde: 0, forca: 1, luz: ['#cfe2ff', '#86835a', 1.7, '#ffe9c4', 3.05, null] };
Object.assign(TONS, {
  jauru_dia: DIA,
  lago_dia: { ...DIA, s: [0.88, 1.0, 1.12] },
  lago_tarde: { ...TARDE, forca: 0.6, s: [0.94, 0.90, 1.24], luz: ['#c3bdf2', '#7d7566', 1.6, '#ffae78', 3.6, '#ffeae4'] },
  lago_noite: { ...NOITE, s: [0.80, 0.93, 1.10], sat: 0.90 },
  pantanal_dia: { ...DIA, s: [0.94, 0.95, 1.10], l: [1.05, 1.01, 0.93], luz: ['#d6e2f4', '#8f8350', 1.7, '#ffe3ae', 3.15, null] },
  pantanal_tarde: { ...TARDE, forca: 0.7, s: [0.98, 0.88, 1.18], l: [1.07, 0.99, 0.92], luz: ['#cdbcec', '#84705e', 1.55, '#ffa45c', 3.9, '#ffe9dc'] },
  pantanal_noite: { ...NOITE, s: [0.82, 0.86, 1.22] },
  litoral_dia: { ...DIA, s: [0.84, 0.98, 1.16], l: [1.02, 1.00, 0.98], luz: ['#c8e4ff', '#a0946e', 1.7, '#fff0d2', 3.1, null] },
  litoral_tarde: { ...TARDE, forca: 0.7, verde: 0, s: [0.92, 0.90, 1.20], luz: ['#c6b8f0', '#8a7468', 1.55, '#ffa66a', 3.7, '#ffe6da'] },
  litoral_noite: { ...NOITE, s: [0.80, 0.98, 1.04], sat: 0.84, sobe: 0.0 },
  amazonia_dia: { ...TONS.amazonia_dia_chuva, sobe: 0.03, luz: ['#d6ecff', '#857a4c', 1.95, '#ffe4b4', 3.3, null] },
  amazonia_tarde: { ...TARDE, forca: 1, s: [1.0, 0.95, 1.08], l: [1.07, 1.01, 0.93], con: 1.12, sat: 0.98, sobe: 0.06, verde: 0, luz: ['#d2cdf0', '#8a7050', 2.1, '#ffb36c', 4.2, '#fff0e2'], agua: ['#e0b9a4', '#8f9db4', '#7a5836', '#3a3c40'] },
  amazonia_noite: { ...NOITE, s: [0.80, 0.95, 1.14], sobe: 0.035, luz: ['#8fb0ea', '#33446a', 2.0, '#b4ccff', 2.1, '#a9bdf0'], agua: ['#6f92c8', '#3b5c98', '#3f4a50', '#1d3440'] },
});
/** Força da sombra pintada nas peças (copas, telhado, tábuas, pé das coisas no chão). */
export const SOMBRA = { jauru: 0.65, amazonia: 1, lago: 0.8, pantanal: 0.8, litoral: 0.8 };

/** Linha da tabela para a situação, ou null. */
export const tomDe = (regiao, periodo, clima) => TONS[`${regiao}_${periodo}_${clima}`] || TONS[`${regiao}_${periodo}`] || null;

// os mesmos quatro valores servem a todos os materiais
const U = { tomS: { value: new THREE.Vector3(1, 1, 1) }, tomL: { value: new THREE.Vector3(1, 1, 1) }, tomM: { value: new THREE.Vector4(0, 1, 0, 0) } }; // tomM.x = 0: cor original
/** Aplica a correção de cor de uma linha da tabela; null volta à cor original. */
export function pintar(T) {
  if (!T) { U.tomM.value.set(0, 1, 0, 0); return; }
  const k = (v) => 1 + (v - 1) * T.forca; U.tomS.value.set(...T.s.map(k)); U.tomL.value.set(...T.l.map(k)); U.tomM.value.set(k(T.con), k(T.sat), 0.42 - 0.42 * k(T.con) + T.sobe * T.forca, T.verde * T.forca * 2);
}
{
  const C = THREE.ShaderChunk; C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
uniform vec3 tomS, tomL; uniform vec4 tomM;
vec3 CustomToneMapping( vec3 color ) {
  color = NeutralToneMapping(color); if (tomM.x == 0.0) return color;
  vec3 c = sqrt(max(color, 0.0)); const vec3 P = vec3(0.30, 0.59, 0.11);
  c *= mix(tomS, tomL, smoothstep(0.15, 0.75, dot(c, P)));
  if (tomM.w > 0.0) c *= mix(vec3(1.0), vec3(0.80, 1.04, 0.92), clamp((min(c.r, c.g) - c.b)*2.2, 0.0, 1.0)*smoothstep(-0.10, 0.06, c.g - c.r)*tomM.w);
  c = c*tomM.x + tomM.z; c = clamp(mix(vec3(dot(c, P)), c, tomM.y), 0.0, 1.0); return c*c;
}`);
  // cor final para a tela: mesma curva (diferença menor que um nível em 255), com raiz no lugar de potência. Paga boa parte da correção acima.
  const de = /vec4 sRGBTransferOETF\( in vec4 value \) \{[\s\S]*?\n\}/; if (!de.test(C.colorspace_pars_fragment)) console.warn('curva de cor do three mudou');
  C.colorspace_pars_fragment = C.colorspace_pars_fragment.replace(de, `vec4 sRGBTransferOETF( in vec4 value ) {
  vec3 x = max(value.rgb, 0.0), a = sqrt(x), b = sqrt(a), d = sqrt(b);
  return vec4(mix(0.662002687*a + 0.684122060*b - 0.323583601*d - 0.0225411470*x, x*12.92, step(x, vec3(0.0031308))), value.a);
}`);
  // todo material recebe os valores acima ao compilar, tenha ou não um ajuste próprio. toString: a chave de cache do three usa o texto da função.
  const com = (fn) => { const f = function (sh, r) { Object.assign(sh.uniforms, U); fn.call(this, sh, r); iluminar(sh); }; f.toString = () => fn.toString(); return f; }, padrao = com(() => {});
  Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', { configurable: true, get() { return this._aoCompilar || padrao; }, set(fn) { Object.defineProperty(this, '_aoCompilar', { value: com(fn), writable: true, configurable: true }); } });
}

/** Facho e halo do lampião: duas malhas simples, montadas uma vez. */
export function criarFacho() {
  const mat = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader, fragmentShader });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 1.25, 1.42, 40, 1, true), mat(
    'varying vec3 n_, v_; varying float h_; void main(){ vec4 q = modelViewMatrix*vec4(position,1.0); n_ = normalize(normalMatrix*normal); v_ = normalize(-q.xyz); h_ = uv.y; gl_Position = projectionMatrix*q; }',
    'varying vec3 n_, v_; varying float h_; void main(){ float a = pow(abs(dot(normalize(n_), normalize(v_))), 1.8)*pow(h_, 1.5)*0.34; gl_FragColor = vec4(vec3(1.0,0.66,0.28)*a, 1.0); }'));
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), mat(
    'varying vec2 p_; void main(){ p_ = uv - 0.5; vec4 q = modelViewMatrix*vec4(0.0,0.0,0.0,1.0); q.xy += position.xy; q.z += 0.5; gl_Position = projectionMatrix*q; }',
    'varying vec2 p_; void main(){ float d = length(p_)*2.0, a = (exp(-d*d*9.0)*0.42 + exp(-d*3.4)*0.20)*smoothstep(1.0, 0.7, d); gl_FragColor = vec4(vec3(1.0,0.70,0.34)*a, 1.0); }'));
  cone.position.y = -0.74; halo.frustumCulled = false; cone.renderOrder = halo.renderOrder = 4;
  const g = new THREE.Group(); g.add(cone, halo); g.visible = false; return g;
}
