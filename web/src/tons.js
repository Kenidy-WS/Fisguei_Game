// Cor e luz de cada mapa, por horário: tom próprio para sombra e luz, contraste, lampião. Aprovado pelo Kenidy em 27/12.
// A correção de cor roda dentro dos materiais, sem passada extra. O renderer só manda um número comum a todos os materiais
// (`toneMappingExposure`): aqui ele é o número da linha da tabela, e 0 é a cor original. Trocar de horário não compila nada.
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
/** Força da sombra pintada nas peças (copas, telhado, tábuas, pé das coisas no chão). Mapa fora da lista fica como era. */
export const SOMBRA = { jauru: 0.65, amazonia: 1 };

const nomes = Object.keys(TONS);
/** Linha da tabela para a situação, ou null. `n` é o número que vai para o renderer. */
export function tomDe(regiao, periodo, clima) {
  const nome = [`${regiao}_${periodo}_${clima}`, `${regiao}_${periodo}`].find((k) => TONS[k]);
  return nome ? { ...TONS[nome], n: nomes.indexOf(nome) + 1 } : null;
}

{
  const f = (v) => v.toFixed(4), L = nomes.map((k) => TONS[k]), k = (q, v) => 1 + (v - 1) * q.forca, N = L.length;
  const v3 = (c) => `vec3[${N}](${L.map((q) => `vec3(${q[c].map((x) => f(k(q, x))).join(',')})`).join(',')})`;
  const mais = `vec4[${N}](${L.map((q) => `vec4(${[k(q, q.con), k(q, q.sat), q.sobe * q.forca, q.verde * q.forca * 2].map(f).join(',')})`).join(',')})`;
  const C = THREE.ShaderChunk, onde = C.tonemapping_pars_fragment.indexOf('vec3 NeutralToneMapping');
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.slice(0, onde) + C.tonemapping_pars_fragment.slice(onde).replace('color *= toneMappingExposure;', '').replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
const vec3 TOM_S[${N}] = ${v3('s')}; const vec3 TOM_L[${N}] = ${v3('l')}; const vec4 TOM_M[${N}] = ${mais};
vec3 CustomToneMapping( vec3 color ) {
  color = NeutralToneMapping(color); int n = int(toneMappingExposure + 0.5); if (n == 0) return color;
  n -= 1; vec4 m = TOM_M[n]; vec3 c = sqrt(clamp(color, 0.0, 1.0)), P = vec3(0.30, 0.59, 0.11); float l = dot(c, P);
  c *= mix(TOM_S[n], TOM_L[n], smoothstep(0.15, 0.75, l));
  c = mix(c, c*vec3(0.80, 1.04, 0.92), clamp((min(c.r, c.g) - c.b)*2.2, 0.0, 1.0)*smoothstep(-0.10, 0.06, c.g - c.r)*m.w);
  c = (c - 0.42)*m.x + 0.42 + m.z; c = clamp(mix(vec3(dot(c, P)), c, m.y), 0.0, 1.0); return c*c;
}`);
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
