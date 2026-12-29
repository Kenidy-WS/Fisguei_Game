// O que sai da água ou do chão: uma grade de alturas tirada das próprias peças do mapa, montada uma vez por região.
// Serve para a linha passar por cima das coisas e para a isca contornar, em vez de atravessar.
const P = 0.25, ALTO = 1.5, BAIXO = 0.06;

export function mapearObstaculos(grupo, ext) {
  const x0 = -ext.x, z0 = ext.z0, nx = Math.ceil((ext.x * 2) / P) + 1, nz = Math.ceil((ext.z1 - ext.z0) / P) + 1, h = new Float32Array(nx * nz);
  const marcar = (x, y, z) => { if (y < BAIXO || y > ALTO) return; const i = Math.round((x - x0) / P), j = Math.round((z - z0) / P); if (i >= 0 && j >= 0 && i < nx && j < nz && y > h[j * nx + i]) h[j * nx + i] = y; };
  grupo.updateMatrixWorld(true);
  grupo.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.material?.vertexColors) return; // água, chão e lampiões ficam de fora
    const p = o.geometry.attributes.position, idx = o.geometry.index, folha = o.geometry.attributes.folha, M = o.matrixWorld.elements, n = idx ? idx.count : p.count;
    const v = new Float32Array(9);
    for (let t = 0; t + 2 < n; t += 3) {
      let folhas = 0;
      for (let k = 0; k < 3; k++) { const a = idx ? idx.getX(t + k) : t + k, x = p.getX(a), y = p.getY(a), z = p.getZ(a); if (folha && folha.getX(a) > 0.5) folhas++;
        v[k * 3] = M[0] * x + M[4] * y + M[8] * z + M[12]; v[k * 3 + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; v[k * 3 + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; }
      if (folhas === 3 || (v[1] < BAIXO && v[4] < BAIXO && v[7] < BAIXO) || (v[1] > ALTO && v[4] > ALTO && v[7] > ALTO)) continue;
      const q = Math.min(10, Math.max(1, Math.ceil(Math.max(Math.hypot(v[3] - v[0], v[5] - v[2]), Math.hypot(v[6] - v[0], v[8] - v[2])) / P)));
      for (let i = 0; i <= q; i++) for (let j = 0; j <= q - i; j++) { const a = i / q, b = j / q, c = 1 - a - b; marcar(v[0] * c + v[3] * a + v[6] * b, v[1] * c + v[4] * a + v[7] * b, v[2] * c + v[5] * a + v[8] * b); }
    }
  });
  return (x, z) => { const i = Math.round((x - x0) / P), j = Math.round((z - z0) / P); return i >= 0 && j >= 0 && i < nx && j < nz ? h[j * nx + i] : 0; };
}

// O que flutua ou está assentado na água, pelo contorno: barco (casco oco na grade), pedra e vitória-régia (rasa demais para a grade).
export const pegadas = (lista) => (x, z, sohMacico = false) => lista.some(([a, b, r, folha]) => !(sohMacico && folha) && (a - x) ** 2 + (b - z) ** 2 < r * r);

/** Caminho na água de "de" até "para" dando a volta no que estiver no meio (A* numa grade de 30 cm). null: não há volta curta. */
export function rodear(livre, de, para) {
  const P = 0.3, reta = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12); for (let i = 1; i <= n; i++) if (!livre(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false; return true; };
  const ini = [de.x, de.z], fim = [para.x, para.z], D = Math.hypot(fim[0] - ini[0], fim[1] - ini[1]);
  if (reta(ini, fim)) return [fim];
  const chave = (i, j) => `${i},${j}`, abertos = [[0, 0, 0, D / P]], custo = new Map([[chave(0, 0), 0]]), veio = new Map(), limite = D * 1.7 + 2;
  for (let voltas = 0; abertos.length && voltas < 2500; voltas++) {
    let m = 0; for (let k = 1; k < abertos.length; k++) if (abertos[k][3] < abertos[m][3]) m = k;
    const [i, j, g] = abertos.splice(m, 1)[0], x = ini[0] + i * P, z = ini[1] + j * P;
    if (Math.hypot(fim[0] - x, fim[1] - z) < P * 1.5) {
      const pts = [fim]; for (let c = chave(i, j); veio.has(c); c = veio.get(c)) { const [a, b] = c.split(',').map(Number); pts.unshift([ini[0] + a * P, ini[1] + b * P]); }
      const liso = []; let p = ini; for (let k = 0; k < pts.length;) { let u = pts.length - 1; while (u > k && !reta(p, pts[u])) u--; p = pts[u]; liso.push(p); k = u + 1; }
      return liso;
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue;
      const u = i + a, v = j + b, c = chave(u, v), novo = g + Math.hypot(a, b), falta = Math.hypot(fim[0] - ini[0] - u * P, fim[1] - ini[1] - v * P) / P;
      if ((novo + falta) * P > limite || (custo.get(c) ?? Infinity) <= novo || !livre(ini[0] + u * P, ini[1] + v * P)) continue;
      custo.set(c, novo); veio.set(c, chave(i, j)); abertos.push([u, v, novo, novo + falta]);
    }
  }
  return null;
}
