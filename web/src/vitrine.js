import * as THREE from 'three';
import { criarPeixe3D } from './peixe3d.js';
import { RUIDO } from './mundo.js';

// Palco debaixo d'água para ver peixes de perto: a ficha do álbum e o viveiro.
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

export function criarVitrine() {
  let cena = null, cam = null, tempo = 0, fundo = null, bolhas = [], peixes = [], modo = '', gx = 0, gy = 0, vx = 0, parado = 9, zoom = 1;
  function montar() {
    cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    cena.add(new THREE.HemisphereLight('#e8fbff', '#3a6a5c', 2.3)); const sol = new THREE.DirectionalLight('#fff3d2', 2.4); sol.position.set(-2, 6, 4); cena.add(sol);
    fundo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthWrite: false, depthTest: false, uniforms: { t: { value: 0 }, alto: { value: new THREE.Color('#5cc3c4') }, baixo: { value: new THREE.Color('#0f4c5c') } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `varying vec2 v; uniform float t; uniform vec3 alto, baixo; ${RUIDO}
        void main(){ vec3 c = mix(baixo, alto, smoothstep(0.05, 1.0, v.y));
          vec2 q = vec2((v.x - 0.35) / (1.45 - v.y * 0.75), 0.0); float r = ruido(vec2(q.x*7.0 + t*0.10, t*0.13))*0.6 + ruido(vec2(q.x*17.0 - t*0.15, 4.0))*0.4;
          c += vec3(0.55, 0.62, 0.5) * smoothstep(0.55, 0.95, r) * v.y * v.y * 0.5;
          c = mix(c, c*0.55, smoothstep(0.35, 0.85, length(v - vec2(0.5, 0.62))));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    fundo.frustumCulled = false; fundo.renderOrder = -5; cena.add(fundo);
    const g = new THREE.SphereGeometry(1, 10, 8), m = new THREE.MeshBasicMaterial({ color: '#dffaff', transparent: true, opacity: 0.35, depthWrite: false });
    for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(g, m); b.scale.setScalar(0.008 + Math.random() * 0.022); b.position.set((Math.random() - 0.5) * 3.4, Math.random() * 4 - 2, -1 + Math.random() * 1.4); b.v = 0.15 + Math.random() * 0.3; bolhas.push(b); cena.add(b); }
  }
  const limpar = () => { for (const p of peixes) { cena.remove(p.base); p.m.descartar(); } peixes = []; };
  const por = (p, dourado) => { const m = criarPeixe3D(p, { dourado, proprio: true }), base = new THREE.Group(); base.add(m.grupo); cena.add(base); return { p, m, base }; };
  return {
    get ativa() { return modo !== ''; },
    get modo() { return modo; },
    /** Um peixe só, para girar com o dedo. */
    peixe(p, dourado) { if (!cena) montar(); limpar(); modo = 'peixe'; gx = 0.55; gy = 0.1; vx = 0; zoom = 1; parado = 9; peixes = [por(p, dourado)]; fundo.material.uniforms.alto.value.set('#5cc3c4'); fundo.material.uniforms.baixo.value.set('#0f4c5c'); },
    /** Vários nadando: o viveiro. lista: [{ p, dourado, tam }]. */
    viveiro(lista) {
      if (!cena) montar(); limpar(); modo = 'viveiro'; gx = 0; gy = 0; vx = 0; zoom = 1; fundo.material.uniforms.alto.value.set('#7fd8c8'); fundo.material.uniforms.baixo.value.set('#14606b');
      peixes = lista.map((q, i) => { const o = por(q.p, q.dourado); o.m.grupo.scale.setScalar(q.tam); o.f = i * 2.4; o.y = 0.95 - ((i * 0.618) % 1) * 1.7; o.z = -0.3 - ((i * 0.37) % 1) * 1.9; o.r = 0.34 + ((i * 0.43) % 1) * 0.26; o.v = 0.24 + ((i * 0.71) % 1) * 0.2; return o; });
    },
    fechar() { if (cena) limpar(); modo = ''; },
    girar(dx, dy) { vx = dx * 0.6; gx += dx * 0.01; gy = THREE.MathUtils.clamp(gy + dy * 0.008, -1.1, 1.1); parado = 0; },
    aproximar(k) { zoom = THREE.MathUtils.clamp(zoom * k, 0.62, 1.35); },
    /** Desenha. "sobra": quanto da tela, de cima para baixo, fica livre da folha. */
    desenhar(renderer, dt, sobra = 0.46) {
      tempo += dt; parado += dt; const W = innerWidth, H = innerHeight;
      fundo.material.uniforms.t.value = tempo;
      for (const b of bolhas) { b.position.y += b.v * dt; b.position.x += Math.sin(tempo * 2 + b.v * 40) * dt * 0.05; if (b.position.y > 2) b.position.y = -2; }
      cam.aspect = W / H; cam.setViewOffset(W, H, 0, H * (0.5 - sobra / 2), W, H); cam.updateProjectionMatrix();
      if (modo === 'peixe') {
        if (parado > 2.5) gx += dt * 0.45; else { gx += vx * dt; vx *= Math.exp(-dt * 3); }
        const o = peixes[0]; o.base.rotation.set(gy, gx, 0, 'XYZ'); o.base.position.y = Math.sin(tempo * 1.3) * 0.03; o.m.grupo.position.x = 0.1; o.m.rabo(tempo * 5, 0.55);
        const larg = 1.62 / (2 * Math.tan(0.2618) * cam.aspect); cam.position.set(0, 0, Math.max(3.2, larg) * zoom); cam.lookAt(0, 0, 0);
      } else {
        for (const o of peixes) { const a = tempo * o.v + o.f, x = Math.sin(a) * o.r, d = Math.cos(a); o.base.position.set(x, o.y + Math.sin(tempo * 0.7 + o.f) * 0.09, o.z + Math.sin(a * 2) * 0.22); o.base.rotation.y = d > 0 ? 0 : Math.PI; const vira = THREE.MathUtils.clamp((0.35 - Math.abs(d)) / 0.35, 0, 1); o.base.rotation.y += (d > 0 ? -1 : 1) * Math.sign(x) * vira * 1.5; o.m.rabo(tempo * (5 + o.v * 6) + o.f, 0.8); }
        cam.position.set(Math.sin(gx) * 1.2, 0.15 + gy * 0.6, 5.6 * zoom); cam.lookAt(0, 0, -0.9);
      }
      renderer.render(cena, cam);
    },
  };
}
