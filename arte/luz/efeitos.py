import re
D='/tmp/fisguei-proto/src/'
def sub(s,a,b,n=1):
    assert a in s,a[:80]; return s.replace(a,b,n)
m=open(D+'mundo.js').read()
# força: 0 hoje, .5 suave, 1 marcada
m=sub(m,"export const bruma","const FX = window.__fx || 0;\nexport const bruma") if "const FX" not in m else m
# FX precisa existir antes: põe no topo após imports
m=m.replace("const FX = window.__fx || 0;\n","",1)
i=m.rindex("\nimport ");j=m.index("\n",i+1);m=m[:j]+"\nconst FX = window.__fx || 0;"+m[j:]
# sombra pintada: dentro e embaixo da árvore toda; frestas entre as bolas da copa
m=sub(m,"    if (tom) g.deleteAttribute('tom');","""    if (FX) { const P_ = g.attributes.position, L = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      if (tom && inteiro && inteiro[3] > 0.5) { const [cx, cy, cz, R] = inteiro; for (let i = 0; i < n; i++) { const x = P_.getX(i) - cx, y = P_.getY(i) - cy, z = P_.getZ(i) - cz, fora = Math.hypot(x, y, z) / R, sobe = y / R; const k = 1 + FX * ((0.34 + 0.66 * L(0.38, 1.0, fora)) * (0.52 + 0.66 * L(-0.45, 0.8, sobe)) - 1), q = 1 - k; c[i * 3] *= k; c[i * 3 + 1] *= 1 - q * 0.86; c[i * 3 + 2] *= 1 - q * 0.45; } }
      else if (!tom && !festivo) { g.computeBoundingBox(); const b = g.boundingBox, H = b.max.y - b.min.y; for (let i = 0; i < n; i++) { const y = P_.getY(i), ny = nm.getY(i); let k = ny < -0.3 ? 0.55 : ny < 0.35 ? 0.72 + 0.28 * L(b.min.y, b.min.y + Math.max(0.12, H * 0.8), y) : 1.04; k = 1 + FX * (k - 1); const q = 1 - k; c[i * 3] *= k; c[i * 3 + 1] *= 1 - q * 0.92; c[i * 3 + 2] *= 1 - q * 0.7; } } }
    if (tom) g.deleteAttribute('tom');""")
# contato no chão
m=sub(m,"  terreno.setAttribute('trilha', new THREE.BufferAttribute(terra, 1));","""  terreno.setAttribute('trilha', new THREE.BufferAttribute(terra, 1));
  { const oc = new Float32Array(p.count).fill(1); if (FX) { const marca = (cx, cz, R, f) => { const i0 = xs.findIndex((x) => x > cx - R), j0 = zs.findIndex((z) => z > cz - R); if (i0 < 0 || j0 < 0) return; for (let j = j0; j < zs.length && zs[j] < cz + R; j++) for (let i = i0; i < LX && xs[i] < cx + R; i++) { const d = Math.hypot(xs[i] - cx, zs[j] - cz) / R; if (d < 1) { const u = 1 - d * d; oc[j * LX + i] *= 1 - f * FX * u * u; } } };
      for (const [x, z, r] of solidos) marca(x, z, r * 2 + 0.55, 0.55); for (const [x, , z, r] of altos) if (r > 0.5) marca(x, z, r * 1.25, 0.34); }
    terreno.setAttribute('oc', new THREE.BufferAttribute(oc, 1)); }""")
m=sub(m,"attribute float d, trilha; varying float vd, vt;","attribute float d, trilha, oc; varying float vd, vt, vo;")
m=sub(m,"vd = d; vt = trilha;","vd = d; vt = trilha; vo = oc;")
m=sub(m,"'#include <common>\\nvarying float vd, vt; varying vec2 vxz;","'#include <common>\\nvarying float vd, vt, vo; varying vec2 vxz;")
m=sub(m,"smoothstep(0.25, 0.75, nuvem(vxz*0.16 + 5.0)));`","smoothstep(0.25, 0.75, nuvem(vxz*0.16 + 5.0))); diffuseColor.rgb *= mix(vec3(0.42, 0.50, 0.66), vec3(1.0), vo);`")
# reflexo do lampião
m=sub(m,"c += vec3(1.0,.62,.25)*(q_*.10","c += (1.0 + ${(FX*1.6).toFixed(2)})*vec3(1.0,.62,.25)*(q_*.10")
m=sub(m,"u.ceu.value.lerp(z, 0.6); u.zenite.value.lerp(z, 0.6); }","u.ceu.value.lerp(z, 0.6); u.zenite.value.lerp(z, 0.6); if (FX && id === 'amazonia') { u.ceu.value.lerp(new THREE.Color('#d3e6e2'), 0.8*FX); u.zenite.value.lerp(new THREE.Color('#9cc4c6'), 0.8*FX); u.meio.value.lerp(new THREE.Color('#6d5a36'), 0.6*FX); u.fundo.value.lerp(new THREE.Color('#2b4440'), 0.7*FX); } }")
open(D+'mundo.js','w').write(m)

a=open(D+'main.js').read()
a=sub(a,"const renderer = new THREE.WebGLRenderer(","""const FX = window.__fx || 0, TOM = window.__tom || 'dia';
/* correção de cor dentro do material: sombra/luz com tom próprio, contraste, saturação */
const TONS = {
  tarde:    { s: [0.90, 0.93, 1.22], l: [1.05, 1.00, 0.93], con: 1.12, sat: 1.06, sobe: 0.0, verde: 0.22 },
  noite:    { s: [0.74, 0.88, 1.24], l: [1.05, 1.00, 0.96], con: 1.14, sat: 1.04, sobe: -0.012, verde: 0.0 },
  amazonia: { s: [0.92, 1.0, 1.14], l: [1.10, 1.02, 0.92], con: 1.14, sat: 0.96, sobe: 0.055, verde: 0.0 },
}[TOM];
if (FX && TONS) { const f = (v) => v.toFixed(4), v3 = (v) => `vec3(${v.map((x) => f(1 + (x - 1) * FX)).join(',')})`, k = (x) => f(1 + (x - 1) * FX);
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = sqrt(clamp(NeutralToneMapping(color), 0.0, 1.0)); float l = dot(c, vec3(0.30, 0.59, 0.11));
    c = mix(c*${v3(TONS.s)}, c*${v3(TONS.l)}, smoothstep(0.15, 0.75, l));
    float am = clamp((min(c.r, c.g) - c.b)*2.2, 0.0, 1.0)*smoothstep(-0.10, 0.06, c.g - c.r); c = mix(c, c*vec3(0.80, 1.04, 0.92), am*${f(TONS.verde * FX * 2)});
    c = (c - 0.42)*${k(TONS.con)} + 0.42 + ${f(TONS.sobe * FX)}; l = dot(c, vec3(0.30, 0.59, 0.11)); c = mix(vec3(l), c, ${k(TONS.sat)});
    c = clamp(c, 0.0, 1.0); return c*c; }`); }
const renderer = new THREE.WebGLRenderer(""")
a=sub(a,"renderer.toneMapping = THREE.NeutralToneMapping;","renderer.toneMapping = FX && TONS ? THREE.CustomToneMapping : THREE.NeutralToneMapping;")
a=sub(a,"  hemi.color.set(L[0]);","""  if (FX) { const mix_ = (i, hex) => { L[i] = '#' + new THREE.Color(L[i]).lerp(new THREE.Color(hex), FX).getHexString(); }, n = (i, v) => { L[i] += (v - L[i]) * FX; };
    if (TOM === 'tarde') { mix_(0, '#b9c6f4'); mix_(1, '#7d7a66'); n(2, 1.6); mix_(3, '#ffb066'); n(4, 3.7); mix_(6, '#fff0e2'); }
    if (TOM === 'noite') { mix_(0, '#7f9fe8'); mix_(1, '#26335c'); n(2, 1.5); mix_(3, '#a9c4ff'); n(4, 1.75); lampiao.intensity = 8.5 + 5 * FX; lampiao.distance = 9 + 4 * FX; lampiao.decay = 1.5 - 0.65 * FX; lampiao.color.set('#ffb75a'); }
    if (TOM === 'amazonia') { mix_(0, '#dcefff'); mix_(1, '#8a7a4c'); n(2, 2.3); mix_(3, '#ffe6bd'); n(4, 4.3); } }
  hemi.color.set(L[0]);""")
a+="""
if (FX && TOM === 'noite') { // facho e halo do lampião: três malhas simples
  const u = { t: { value: 0 } }, mat = (frag, vert) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: u, vertexShader: vert, fragmentShader: frag });
  const f = FX.toFixed(2), V_ = 'varying vec3 n_, v_; varying float h_; void main(){ vec4 q = modelViewMatrix*vec4(position,1.0); n_ = normalize(normalMatrix*normal); v_ = normalize(-q.xyz); h_ = uv.y; gl_Position = projectionMatrix*q; }';
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 1.25, 1.42, 40, 1, true), mat(`varying vec3 n_, v_; varying float h_; void main(){ float b = abs(dot(normalize(n_), normalize(v_))); float a = pow(b, 1.8)*pow(h_, 1.5)*0.34*${f}; gl_FragColor = vec4(vec3(1.0,0.66,0.28)*a, 1.0); }`, V_)); cone.position.y = -0.74;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), mat(`varying vec2 p_; void main(){ float d = length(p_)*2.0; float a = (exp(-d*d*9.0)*0.42 + exp(-d*3.4)*0.20)*smoothstep(1.0, 0.7, d)*${f}; gl_FragColor = vec4(vec3(1.0,0.70,0.34)*a, 1.0); }`, 'varying vec2 p_; void main(){ p_ = uv - 0.5; vec4 q = modelViewMatrix*vec4(0.0,0.0,0.0,1.0); q.xy += position.xy; q.z += 0.5; gl_Position = projectionMatrix*q; }')); halo.frustumCulled = false;
  g.add(cone, halo); g.renderOrder = 4; cena.add(g); const pos_ = () => g.position.copy(mundo.lampiao); pos_(); window.__facho = pos_;
}
"""
open(D+'main.js','w').write(a)
a=open(D+'main.js').read()+"\nwindow.__zera = () => { tempo = 100; };\n"
open(D+'main.js','w').write(a)
