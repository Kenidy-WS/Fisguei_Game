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
