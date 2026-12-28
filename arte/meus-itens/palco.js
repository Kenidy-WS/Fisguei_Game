// Cena de "Meus itens" e do provador da loja: um cenário pronto (imagem) e o personagem de verdade na frente. Sem o mapa atrás, desenha bem menos.
import * as THREE from 'three';
export function criarPalco(urls) {
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.5, 40), FOCO = new THREE.Vector3(0, 1.17, 0);
  cam.position.set(0, 1.55, 6.5); cam.lookAt(FOCO); cena.add(cam);
  const sol = new THREE.DirectionalLight('#fff1d8', 2.5); sol.position.set(-2.6, 4.2, 4.6); const lado = new THREE.DirectionalLight('#cfe8ff', 0.7); lado.position.set(4, 2, 2);
  cena.add(sol, lado, new THREE.HemisphereLight('#ffffff', '#d9b48a', 1.75));
  const LONGE = 12, ALTO = 2 * LONGE * Math.tan(THREE.MathUtils.degToRad(12)), mat = new THREE.MeshBasicMaterial({ toneMapped: false, depthWrite: false, fog: false });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(ALTO * 1.4, ALTO), mat); fundo.position.z = -LONGE; fundo.renderOrder = -9; cam.add(fundo);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(60,34,18,.50)'); g.addColorStop(0.55, 'rgba(60,34,18,.26)'); g.addColorStop(1, 'rgba(60,34,18,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); sombra.position.set(0.12, 0.035, -0.08); sombra.renderOrder = -8; cena.add(sombra);
  const texturas = {}; let z = 1, cy = 0.5;
  // quanto aproxima em cada aba, e a altura do que interessa (0 no alto, 1 embaixo)
  const QUADRO = { rosto: [1.85, 0.27], meio: [1.42, 0.39], corpo: [1.06, 0.50] };
  const DE = { chapeu: 'rosto', cabelo: 'rosto', pessoa: 'rosto', acessorio: 'meio' };
  return {
    usar(nome) { const t = texturas[nome] ||= new THREE.TextureLoader().load(urls[nome]); t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.needsUpdate = true; },
    /** Desenha o personagem no palco. "sobra": parte da tela que fica livre acima da folha. */
    desenhar(renderer, raiz, cat, dt, sobra = 0.485) {
      const W = innerWidth, H = innerHeight, R = H * sobra, [qz, qy] = QUADRO[DE[cat] || 'corpo'], k = 1 - Math.exp(-dt * 7); z += (qz - z) * k; cy += (qy - cy) * k;
      cam.aspect = W / R; const larga = Math.max(1, cam.aspect / 1.4); fundo.scale.setScalar(larga);
      cam.setViewOffset(W * z, R * z, (W * z - W) / 2, THREE.MathUtils.clamp(cy * R * z - R / 2, 0, R * z - R), W, H); cam.updateProjectionMatrix();
      const pai = raiz.parent, p = raiz.position.clone(); cena.add(raiz); raiz.position.set(0, 0.03, 0); raiz.updateMatrixWorld(true);
      const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = sm; renderer.render(cena, cam);
      pai.add(raiz); raiz.position.copy(p); raiz.updateMatrixWorld(true);
    },
    saltar() { z = 1; cy = 0.5; },
  };
}
