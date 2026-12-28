// Cena de "Meus itens" e do provador da loja (28/12): o quarto do rancho gravado como imagem (arte/meus-itens) e o personagem de verdade na frente.
// Enquanto ela está aberta, o mapa não é desenhado.
import * as THREE from 'three';
import QUARTO from './img/quarto.jpg';

/** Quanto aproxima em cada aba e a altura do que interessa (0 no alto, 1 embaixo). */
const QUADRO = { corpo: [1.06, 0.50], meio: [1.5, 0.47], rosto: [1.95, 0.37] };
const PORTE = 0.84; // o personagem com folga em cima, sem encostar na borda do iPhone
const DA_ABA = { barba: 'rosto', chapeu: 'rosto', pessoa: 'rosto', acessorio: 'meio' };
const LONGE = 12, ABERTURA = 24, FORMATO = 1.4; // a mesma câmera com que o quarto foi gravado

export function criarPalco() {
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(ABERTURA, 1, 0.5, 40);
  cam.position.set(0, 1.55, 6.5); cam.lookAt(0, 1.17, 0); cena.add(cam);
  const sol = new THREE.DirectionalLight('#fff1d8', 2.5), lado = new THREE.DirectionalLight('#cfe8ff', 0.7); sol.position.set(-2.6, 4.2, 4.6); lado.position.set(4, 2, 2);
  cena.add(sol, lado, new THREE.HemisphereLight('#ffffff', '#d9b48a', 1.75));
  const alto = 2 * LONGE * Math.tan(THREE.MathUtils.degToRad(ABERTURA / 2)), foto = new THREE.TextureLoader().load(QUARTO); foto.colorSpace = THREE.SRGBColorSpace;
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(alto * FORMATO, alto), new THREE.MeshBasicMaterial({ map: foto, toneMapped: false, depthWrite: false, fog: false }));
  fundo.position.z = -LONGE; fundo.renderOrder = -9; cam.add(fundo);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(60,34,18,.50)'); g.addColorStop(0.55, 'rgba(60,34,18,.26)'); g.addColorStop(1, 'rgba(60,34,18,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
  sombra.position.set(0.12, 0.035, -0.08); sombra.renderOrder = -8; cena.add(sombra);
  let z = 1, y = 0.5; const era = new THREE.Vector3();
  /** Traz o personagem (e a vara, se ela aparece) para o palco, faz o que foi pedido e devolve ao mapa. */
  const comEle = (pescador, fn) => {
    const { raiz } = pescador, escala = raiz.scale.x, vara = pescador.aVara?.visible ? pescador.aVara : null, pai = raiz.parent; era.copy(raiz.position);
    const d = new THREE.Vector3(0, 0.03, 0).sub(era); raiz.position.add(d); raiz.scale.setScalar(escala * PORTE); cena.add(raiz); if (vara) { vara.position.add(d); cena.add(vara); }
    try { fn(); } finally { raiz.position.copy(era); raiz.scale.setScalar(escala); pai.add(raiz); if (vara) { vara.position.sub(d); pai.add(vara); } raiz.updateMatrixWorld(true); }
  };
  return {
    entrar() { [z, y] = QUADRO.corpo; },
    /** Compila e carrega antes, para a primeira abertura não engasgar. */
    aquecer(renderer, pescador) { renderer.initTexture(foto); comEle(pescador, () => renderer.compile(cena, cam)); },
    /** sobra: parte da tela que fica livre acima da folha. */
    desenhar(renderer, pescador, aba, dt, sobra = 0.485) {
      const W = innerWidth, H = innerHeight, R = H * sobra, [qz, qy] = QUADRO[DA_ABA[aba] || 'corpo'], k = 1 - Math.exp(-dt * 7);
      z += (qz - z) * k; y += (qy - y) * k; cam.aspect = W / R; fundo.scale.setScalar(Math.max(1, cam.aspect / FORMATO));
      cam.setViewOffset(W * z, R * z, (W * z - W) / 2, THREE.MathUtils.clamp(y * R * z - R / 2, 0, R * z - R), W, H);
      comEle(pescador, () => renderer.render(cena, cam));
    },
  };
}
