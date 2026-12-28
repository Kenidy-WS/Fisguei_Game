import sys;P=sys.argv[1]+'/src/mundo.js';s=open(P).read()
def t(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:90]; s=s.replace(a,b,n)
t("FAIXA = 15;","ALEM = [16.4, 18.4, 21, 24.5, 29, 34.5, 41, 49], RECUOS = [...Array.from({ length: 15 }, (_, i) => i + 1), ...ALEM], FAIXA = RECUOS.length; // além da mata, o chão continua até os morros, com malha cada vez mais larga")
t("...Array.from({ length: FAIXA }, (_, i) => ini - FAIXA + i)","...RECUOS.map((q) => ini - q).reverse()")
t("...Array.from({ length: FAIXA }, (_, i) => ini + n * 0.25 + 1 + i)","...RECUOS.map((q) => ini + n * 0.25 + q)")
t("  const terreno = grade_(0);","""  // fora da borda antiga, a margem segue reta: o rio continua até sumir
  const BX = larg / 2 + 15, BZ0 = meioZ - comp / 2 - 15, BZ1 = meioZ + comp / 2 + 15, prende = THREE.MathUtils.clamp;
  const longeDe = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - BX), Math.max(0, BZ0 - z, z - BZ1)), dFora = (x, z) => { const qx = Math.max(0, Math.abs(x) - BX), qz = Math.max(0, BZ0 - z, z - BZ1), dobra = (q) => 0.034 * q * q; return mapa.d(prende(x + (qx > 0 ? 0 : dobra(qz)), -BX, BX), prende(z + (qz > 0 ? 0 : dobra(qx)), BZ0, BZ1)); }; // e faz a curva, para sumir atrás da mata
  const colina = (x, z, d) => { const q = longeDe(x, z); return q <= 0 || d > -2 ? 0 : THREE.MathUtils.smoothstep(q, 1, 32) * THREE.MathUtils.smoothstep(-d, 2, 9) * (id === 'litoral' ? 0.5 : 1) * (1.5 + 1.1 * Math.sin(x * 0.11 + 1.7) + 0.9 * Math.sin(z * 0.13 + x * 0.05)); };
  const terreno = grade_(0);""")
t("const x = p.getX(i), z = p.getZ(i), d = mapa.d(x, z);\n    dist[i] = d;","const x = p.getX(i), z = p.getZ(i), d = dFora(x, z);\n    dist[i] = d;")
t("NIVEL_AGUA * (1 + d / 0.4) : 0);","NIVEL_AGUA * (1 + d / 0.4) : colina(x, z, d));")
t("(c) => dist[c] < -4 && terra[c] > 1.6,","(c) => dist[c] < -4 && terra[c] > 1.6 && longeDe(p.getX(c), p.getZ(c)) <= 0,")
t("(v < ini ? v - l[0] : v > ini + n * 0.25 ? FAIXA + n + (v - ini - n * 0.25) :","(v < ini ? FAIXA - fora_(ini - v) : v > ini + n * 0.25 ? FAIXA + n + fora_(v - ini - n * 0.25) :")
t("    dist(x, z) { const f","    dist(x, z) { const fora_ = (q) => { const k = RECUOS.findIndex((r) => r >= q); return k < 0 ? FAIXA : k + 1; }, f")
t("\n  if (festa) { festivo = true;","""
  // fecho: carreiras de copas cheias até o chão, cada vez maiores, sobre as colinas. Só entra na tela com a câmera baixa.
  { let sorte = 977; const r_ = (a = 0, b = 1) => a + (b - a) * ((sorte = (sorte * 16807) % 2147483647) / 2147483647), mar = id === 'litoral';
    for (const [q, passo, tam] of [[-3.2, 3.3, 0.95], [2.5, 3.9, 1.25], [9, 5.2, 1.7], [16, 6.6, 2.1]]) {
      const x0 = -BX - q, x1 = BX + q, z0 = BZ0 - q, z1 = BZ1 + q, L = [];
      for (let x = x0; x < x1; x += passo) L.push([x, z0], [x, z1]); for (let z = z0; z < z1; z += passo) L.push([x0, z], [x1, z]);
      for (const [x, z] of L) {
        const a = x + r_(-1, 1) * passo * 0.3, b = z + r_(-1, 1) * passo * 0.3, d = dFora(a, b), s = tam * r_(0.8, 1.25); if (d > (mar ? -2.5 : -1.5) - s || Math.hypot(a, b) > 73 - 1.8 * s) continue; // os morros do horizonte ficam a 75
        const c = r_() < 0.05 ? MATO[3] : MATO[Math.floor(r_(0, 2.99))], y = colina(a, b, d); inteiro = [a, y + 1.2 * s, b, 1.6 * s];
        add(cil(0.13 * s, 0.21 * s, 1.7 * s, 5), '#7d5232', V(a, y + 0.45 * s, b));
        add(G.longe[r_() > 0.5 ? 1 : 0], c, V(a, y + 1.25 * s, b), E(0, r_(0, 40), 0), V(1.75 * s, 1.35 * s * r_(0.85, 1.25), 1.75 * s));
      } }
    inteiro = null; quieta = false; }

  if (festa) { festivo = true;""")
open(P,'w').write(s)
