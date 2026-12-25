import * as THREE from 'three';

/** Peixe 3D de cada espécie, montado a partir das cores e do formato do álbum. Nariz em +X, comprimento ~1,4. */
export function criarPeixe3D(p) {
  const a = p.arte, alto = Math.max(0.2, Math.min(0.66, a.h || 0.36)), largo = alto * (a.bigode ? 0.7 : 0.46);
  const g = new THREE.Group(), cauda = new THREE.Group();
  const mat = (cor) => new THREE.MeshLambertMaterial({ color: cor, side: THREE.DoubleSide });
  const costas = new THREE.Color(a.c), barriga = new THREE.Color(a.b), marca = new THREE.Color(a.m || a.n), cor = new THREE.Color();
  const geo = new THREE.SphereGeometry(0.5, 40, 28);
  const pos = geo.attributes.position, cores = [];
  const sorte = (x, y, z) => { const s = Math.sin(Math.round(x * 13) * 12.9 + Math.round(y * 17) * 78.2 + Math.round(z * 3) * 37.7) * 43758.5; return s - Math.floor(s); };
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const u = x * 2, v = y * 2;
    cor.copy(barriga).lerp(costas, THREE.MathUtils.smoothstep(v, -0.45, 0.35));
    const pad = a.pad || '';
    if (pad === 'barras' && Math.sin(u * 11) > 0.45 && v > -0.35) cor.lerp(marca, 0.75);
    if (pad === 'barrasfinas' && Math.sin(u * 22 + v * 3) > 0.55 && v > -0.3) cor.lerp(marca, 0.85);
    if ((pad === 'faixa' || pad === 'listra') && Math.abs(v - 0.02) < 0.16) cor.lerp(marca, 0.8);
    if ((pad === 'pintas' || pad === 'manchas') && v > -0.3 && sorte(x, y, z) > (pad === 'manchas' ? 0.66 : 0.8)) cor.lerp(marca, 0.85);
    if (pad === 'pintas3' && [-0.45, 0, 0.42].some((c) => Math.hypot(u - c, (v - 0.05) * 1.4) < 0.17)) cor.lerp(marca, 0.9);
    if (pad === 'manchaguelra' && Math.hypot(u - 0.42, v) < 0.2) cor.lerp(marca, 0.85);
    if (pad === 'escamas' && sorte(x * 1.7, y * 1.7, z) > 0.6) cor.lerp(marca, 0.3);
    cores.push(cor.r, cor.g, cor.b);
    // corpo: afina para a cauda
    const fino = u < 0 ? 1 - u * u * 0.72 : 1 - u * u * u * 0.12;
    pos.setXYZ(i, x * 1.15, y * alto * 1.15 * fino, z * largo * 1.15 * fino);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })));

  const folha = (pontos, corFolha) => {
    const s = new THREE.Shape(pontos.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.Mesh(new THREE.ShapeGeometry(s), mat(corFolha));
  };
  const h = alto * 0.55;
  cauda.position.x = -0.53;
  cauda.add(folha([[0.04, 0.035], [-0.3, h * 0.85 + 0.06], [-0.2, 0], [-0.3, -h * 0.85 - 0.06], [0.04, -0.035]], a.n));
  g.add(cauda);
  g.add(folha([[0.14, h * 0.95], [-0.04, h + 0.16], [-0.3, h * 0.6], [-0.26, h * 0.45]], a.n));
  g.add(folha([[-0.08, -h * 0.9], [-0.28, -h - 0.08], [-0.34, -h * 0.35]], a.n));
  for (const lado of [-1, 1]) {
    const nadadeira = folha([[0.14, -0.04], [-0.1, -0.17], [-0.06, -0.03]], a.n);
    nadadeira.position.z = lado * (largo * 0.56 + 0.015); nadadeira.rotation.y = lado * 0.35;
    g.add(nadadeira);
    const olho = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 8), mat('#fdfaf0'));
    olho.position.set(0.37, alto * 0.14, lado * largo * 0.36);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat('#12181c'));
    iris.position.set(0.385, alto * 0.14, lado * (largo * 0.36 + 0.034));
    g.add(olho, iris);
    if (a.bigode) {
      for (const [dx, dy] of [[0.32, -0.16], [0.16, -0.24]]) {
        const ini = new THREE.Vector3(0.52, -alto * 0.08, lado * 0.05), fim = new THREE.Vector3(0.52 - dx, dy - 0.05, lado * (0.2 + dx * 0.4));
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(ini, ini.clone().add(new THREE.Vector3(0.14, -0.02, lado * 0.14)), fim), 10, 0.011, 5), mat(a.c)));
      }
    }
  }
  if (a.bico) {
    const bico = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 8), mat(a.c));
    bico.rotation.z = -Math.PI / 2; bico.position.x = 0.7; g.add(bico);
  }
  return { grupo: g, rabo(t, força = 1) { cauda.rotation.y = Math.sin(t) * 0.55 * força; } };
}

/** Comprimento na cena: cresce com o peso, sem sumir nem tomar a tela. */
export const tamanhoNaCena = (peso) => THREE.MathUtils.clamp(0.95 + Math.log10(peso + 1) * 0.75, 1, 2.3);
