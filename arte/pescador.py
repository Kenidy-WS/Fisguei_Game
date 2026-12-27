"""Escultura do pescador: superfícies contínuas (campos de distância) convertidas em malha.
Uso: python3 arte/pescador.py   ->  web/src/modelos/pescador.bin
Dependências: numpy, scikit-image, fast-simplification.
Coordenadas: +X é a frente, Y para cima. Cada peça pertence a um grupo que o jogo anima."""
import json, struct, os
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

V = lambda *a: np.array(a, float)
L = lambda p: np.sqrt((p * p).sum(-1))
def elip(p, c, r):
    r = np.array(r, float); q = (p - c) / r; k = L(q); return (k - 1) * k / np.maximum(L(q / r), 1e-6)
def cone(p, a, b, ra, rb):
    ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return L(p - a - t[..., None] * ab) - (ra + (rb - ra) * t)
def caixa(p, c, h, r, rot=None):
    q = p - c
    if rot is not None: q = q @ rot
    q = np.abs(q) - (np.array(h, float) - r); return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def toro(p, c, eixo, R, r, esc=(1, 1)):
    e = eixo / np.linalg.norm(eixo); q = p - c; h = q @ e; u = np.cross(e, V(0.3, 0.2, 0.9)); u /= np.linalg.norm(u); w = np.cross(e, u)
    return np.sqrt((np.sqrt((q @ u / esc[0]) ** 2 + (q @ w / esc[1]) ** 2) - R) ** 2 + h * h) - r
def arco(p, c, eixo, ini, R, r, a0, a1):
    """Trecho de anel em volta de um eixo: dedo fechado."""
    e = eixo / np.linalg.norm(eixo); u = ini - (ini @ e) * e; u /= np.linalg.norm(u); w = np.cross(e, u); q = p - c
    ang = np.clip(np.arctan2(q @ w, q @ u), a0, a1); alvo = c + R * (np.cos(ang)[..., None] * u + np.sin(ang)[..., None] * w)
    return L(p - alvo) - r
def su(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ss(a, b, k): return -su(-a, b, k)      # a menos b
def si(a, b, k): return -su(-a, -b, k)     # interseção
U = np.minimum
def rot(ax, ay, az):
    cx, sx, cy, sy, cz, sz = np.cos(ax), np.sin(ax), np.cos(ay), np.sin(ay), np.cos(az), np.sin(az)
    return V([1, 0, 0], [0, cx, -sx], [0, sx, cx]) @ V([cy, 0, sy], [0, 1, 0], [-sy, 0, cy]) @ V([cz, -sz, 0], [sz, cz, 0], [0, 0, 1])

# ---------- pernas (espaço da raiz) ----------
def perna(s):
    z = s * 0.2
    def calca(p):
        d = su(cone(p, V(-0.02, 1.0, s * 0.16), V(0.035, 0.72, z), 0.185, 0.155), cone(p, V(0.035, 0.72, z), V(-0.02, 0.44, z), 0.155, 0.15), 0.06)
        y = p[..., 1]; lado = p[..., 0] * 6 + p[..., 2] * 9 * s
        d += 0.011 * np.sin(y * 52 + lado) * np.exp(-((y - 0.5) / 0.1) ** 2) + 0.007 * np.sin(y * 44 - lado * 1.4) * np.exp(-((y - 0.76) / 0.09) ** 2)
        d = su(d, caixa(p, V(0.02, 0.76, s * 0.355), (0.085, 0.1, 0.03), 0.025), 0.02)
        d = su(d, caixa(p, V(0.02, 0.845, s * 0.365), (0.093, 0.028, 0.034), 0.02), 0.012)
        return np.maximum(d, 0.4 - y)
    def bota(p):
        cano = cone(p, V(-0.03, 0.2, z), V(-0.035, 0.43, z), 0.15, 0.158)
        pe = su(elip(p, V(0.17, 0.155, z), (0.185, 0.115, 0.14)), elip(p, V(-0.03, 0.17, z), (0.17, 0.13, 0.14)), 0.1)
        d = su(cano, pe, 0.09) + 0.006 * np.sin(p[..., 1] * 60) * np.exp(-((p[..., 1] - 0.3) / 0.05) ** 2)
        d = su(d, toro(p, V(-0.035, 0.44, z), V(0, 1, 0), 0.155, 0.026), 0.015)
        d = su(d, caixa(p, V(0.29, 0.13, z), (0.075, 0.055, 0.115), 0.05), 0.02)
        return np.maximum(d, 0.075 - p[..., 1])
    sola = lambda p: np.maximum(su(elip(p, V(0.17, 0.06, z), (0.215, 0.09, 0.165)), elip(p, V(-0.04, 0.06, z), (0.19, 0.09, 0.155)), 0.12), np.abs(p[..., 1] - 0.045) - 0.042)
    def cadarco(p):
        d = 9 * np.ones(p.shape[:-1])
        for i, (x, y) in enumerate([(0.2, 0.262), (0.145, 0.3), (0.125, 0.35)]):
            d = U(d, cone(p, V(x, y, z - 0.055), V(x + 0.004, y + 0.012, z + 0.055), 0.014, 0.014))
        return U(d, U(toro(p, V(0.13, 0.375, z - 0.04), V(1, 0.3, 0.4), 0.032, 0.011), toro(p, V(0.13, 0.375, z + 0.04), V(1, 0.3, -0.4), 0.032, 0.011)))
    b = [(-0.3, 0.45), (0.0, 1.12), (z - 0.27, z + 0.27)]
    return [('calca', calca, b, 0.0125, 900), ('bota', bota, b, 0.0115, 900), ('sola', sola, b, 0.0115, 300), ('fita', cadarco, b, 0.0075, 420)]
quadril = lambda p: su(elip(p, V(-0.02, 1.0, 0), (0.29, 0.17, 0.35)), elip(p, V(-0.08, 0.95, 0), (0.24, 0.17, 0.31)), 0.08)

# ---------- tronco (origem na cintura) ----------
def corpo(p):
    d = su(elip(p, V(0.02, 0.16, 0), (0.33, 0.3, 0.38)), elip(p, V(0.0, 0.5, 0), (0.3, 0.32, 0.37)), 0.16)
    d = su(d, cone(p, V(0, 0.64, -0.27), V(0, 0.64, 0.27), 0.15, 0.15), 0.1)
    return su(d, cone(p, V(0, 0.72, 0), V(0, 0.84, 0), 0.17, 0.14), 0.08)
def camisa(p):
    y, z = p[..., 1], p[..., 2]
    d = corpo(p) + 0.007 * np.sin(y * 40 + z * 13) * np.exp(-((y - 0.12) / 0.1) ** 2)
    d = np.minimum(d, np.maximum(np.abs(z) - 0.035, np.abs(corpo(p) - 0.004) - 0.012) + np.where(p[..., 0] > 0, 0, 1))      # vista dos botões
    for s in (-1, 1):  # gola
        d = su(d, caixa(p, V(0.135, 0.79, s * 0.105), (0.1, 0.028, 0.075), 0.022, rot(s * 0.5, s * 0.55, -0.62)), 0.012)
    d = su(d, toro(p, V(-0.01, 0.8, 0), V(-0.15, 1, 0), 0.15, 0.036), 0.02)
    return np.maximum(np.maximum(d, -0.02 - y), y - 0.86)
botoes = lambda p: np.min([elip(p, V(x, y, 0), (0.02, 0.026, 0.026)) for x, y in ((0.35, 0.1), (0.345, 0.25), (0.33, 0.4), (0.3, 0.55))], 0)
def colete(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    casca = np.maximum(corpo(p) - 0.046, -(corpo(p) - 0.006))
    abre = 0.1 + 0.05 * np.clip((y - 0.45) / 0.3, 0, 1) - 0.02 * np.clip((0.3 - y) / 0.3, 0, 1)
    d = np.maximum(casca, np.where(x > 0, abre - np.abs(z), -1))
    for s in (-1, 1): d = ss(d, elip(p, V(0, 0.63, s * 0.45), (0.185, 0.2, 0.17)), 0.02)          # cavas
    d = np.maximum(np.maximum(d, 0.03 - y), y - 0.76 + 0.25 * np.clip(x, 0, 1))
    for s in (-1, 1):
        r = rot(0, -s * 0.72, 0)
        for (cx, cy, cz, w, h) in ((0.275, 0.2, 0.265, 0.095, 0.085), (0.29, 0.47, 0.245, 0.075, 0.062)):
            d = su(d, caixa(p, V(cx, cy, s * cz), (0.034, h, w), 0.024, r), 0.014)
            d = su(d, caixa(p, V(cx + 0.012, cy + h - 0.012, s * (cz + 0.006)), (0.04, 0.026, w + 0.01), 0.018, r), 0.006)
    return d
presilhas = lambda p: np.min([elip(p, V(0.325, y, s * z), (0.018, 0.02, 0.02)) for s in (-1, 1) for y, z in ((0.262, 0.285), (0.513, 0.265))], 0)
cinto = lambda p: np.maximum(np.abs(elip(p, V(0.0, 0.0, 0), (0.335, 0.6, 0.385))) - 0.03, np.abs(p[..., 1]) - 0.047)
fivela = lambda p: np.maximum(caixa(p, V(0.35, 0, 0), (0.028, 0.055, 0.07), 0.016), -caixa(p, V(0.37, 0, 0), (0.03, 0.028, 0.04), 0.01))
pescoco = lambda p: cone(p, V(-0.01, 0.74, 0), V(0.0, 1.0, 0), 0.115, 0.105)

# ---------- braços: seguram a vara ----------
VARA_A, VARA_D = V(0.55, 0.3, 0.22), V(1.0, 1.25, -0.52) / np.linalg.norm(V(1.0, 1.25, -0.52))
def braco(ombro, cotovelo, t, s):
    m = VARA_A + VARA_D * t                                   # a mão fecha em volta da vara
    pulso = m - (m - cotovelo) / np.linalg.norm(m - cotovelo) * 0.13
    def manga(p):
        d = su(cone(p, ombro, cotovelo, 0.15, 0.118), elip(p, ombro, (0.16, 0.155, 0.15)), 0.05)
        q = (p - ombro) @ ((cotovelo - ombro) / np.linalg.norm(cotovelo - ombro))
        d += 0.009 * np.sin(q * 48 + p[..., 0] * 9) * np.exp(-((q - 0.27) / 0.12) ** 2)
        e = (pulso - cotovelo); e /= np.linalg.norm(e)
        return su(su(d, cone(p, cotovelo, cotovelo + e * 0.09, 0.115, 0.112), 0.05), toro(p, cotovelo + e * 0.1, e, 0.098, 0.032), 0.012)
    def mao(p):
        d = cone(p, cotovelo, pulso, 0.092, 0.066)
        lado = m - pulso; lado /= np.linalg.norm(lado)
        d = su(d, elip(p, m - lado * 0.045, (0.075, 0.078, 0.07)), 0.05)
        for i in range(4):
            c = m + VARA_D * (0.066 - i * 0.043)
            d = su(d, arco(p, c, VARA_D, -lado, 0.058, 0.026 - 0.002 * abs(i - 1), 0.0, 4.1), 0.012)
        return su(d, arco(p, m + VARA_D * 0.1, VARA_D, -lado, 0.055, 0.027, -2.3, 0.2), 0.016)
    lo = np.minimum(np.minimum(ombro, cotovelo), m) - 0.22; hi = np.maximum(np.maximum(ombro, cotovelo), m) + 0.22
    b = list(zip(lo, hi)); return [('camisa', manga, b, 0.0115, 800), ('pele', mao, b, 0.0095, 2100)]

# ---------- braços soltos: sem a vara, caídos ao lado do corpo ----------
def solto(s):
    """Ombro, cotovelo um pouco para trás e para fora, mão junto da coxa com os dedos levemente curvados."""
    ombro, cotovelo, pulso = V(0, 0.63, s * 0.4), V(-0.025, 0.31, s * 0.505), V(0.04, 0.035, s * 0.525)
    mao_c = pulso + V(0.02, -0.075, 0)
    def manga(p):
        d = su(cone(p, ombro, cotovelo, 0.142, 0.112), elip(p, ombro, (0.15, 0.15, 0.14)), 0.05)
        q = (p - ombro) @ ((cotovelo - ombro) / np.linalg.norm(cotovelo - ombro))
        d += 0.008 * np.sin(q * 48 + p[..., 0] * 9) * np.exp(-((q - 0.27) / 0.11) ** 2)
        e = pulso - cotovelo; e /= np.linalg.norm(e)
        return su(su(d, cone(p, cotovelo, cotovelo + e * 0.085, 0.11, 0.105), 0.05), toro(p, cotovelo + e * 0.095, e, 0.09, 0.03), 0.012)
    def mao(p):
        d = su(cone(p, cotovelo, pulso, 0.085, 0.058), elip(p, mao_c, (0.075, 0.09, 0.05)), 0.045)      # palma virada para a coxa
        for i in range(4):                                                                               # dedos
            x = 0.052 - i * 0.035; a = mao_c + V(x, -0.055, 0); b = a + V(0.008, -0.05 + 0.006 * abs(i - 1), -s * 0.008); c = b + V(0.0, -0.028, -s * 0.026)
            d = su(d, U(cone(p, a, b, 0.021, 0.019), cone(p, b, c, 0.019, 0.016)), 0.014)
        a = mao_c + V(0.06, 0.02, -s * 0.012); b = a + V(0.035, -0.055, -s * 0.014)
        return su(d, cone(p, a, b, 0.029, 0.021), 0.02)                                                  # polegar
    lo = np.minimum(np.minimum(ombro, cotovelo), mao_c) - 0.22; hi = np.maximum(np.maximum(ombro, cotovelo), mao_c) + 0.22
    b = list(zip(lo, hi)); return [('camisa', manga, b, 0.0115, 800), ('pele', mao, b, 0.0075, 2000)]

# ---------- cabeça ----------
def rosto(p):
    """Rosto de desenho: cabeça redonda, bochechas cheias, queixo macio, nariz de botão e orelhas com dobra."""
    d = su(elip(p, V(-0.01, 0.07, 0), (0.43, 0.42, 0.425)), elip(p, V(0.06, -0.13, 0), (0.36, 0.285, 0.345)), 0.2)
    d = su(d, elip(p, V(0.2, -0.33, 0), (0.12, 0.07, 0.12)), 0.14)                               # queixo
    for s in (-1, 1):
        d = su(d, elip(p, V(0.262, -0.135, s * 0.222), (0.115, 0.098, 0.115)), 0.11)                # bochecha
        d = ss(d, elip(p, V(0.47, 0.035, s * 0.155), (0.05, 0.085, 0.09)), 0.06)                    # cova do olho, rasa
        o = ss(elip(p, V(-0.02, -0.02, s * 0.45), (0.088, 0.115, 0.055)), elip(p, V(0.014, -0.012, s * 0.505), (0.05, 0.074, 0.036)), 0.025)
        o = su(o, elip(p, V(-0.005, -0.03, s * 0.478), (0.022, 0.035, 0.018)), 0.015); d = su(d, o, 0.03)
    return su(d, elip(p, V(0.462, -0.065, 0), (0.062, 0.054, 0.066)), 0.03)                       # nariz
def cor_rosto(p):
    c = np.ones(p.shape)
    for s in (-1, 1):
        c = c * (1 - np.exp(-(L((p - V(0.34, -0.135, s * 0.25)) / V(0.2, 0.075, 0.085)) ** 2))[:, None] * V(0.0, 0.24, 0.22))    # rosado
        c = c * (1 - np.exp(-(L((p - V(0.012, -0.012, s * 0.48)) / V(0.05, 0.06, 0.04)) ** 2))[:, None] * V(0.06, 0.26, 0.28))
        c = c * (1 - np.exp(-(L((p - V(0.42, 0.075, s * 0.15)) / V(0.1, 0.03, 0.08)) ** 2))[:, None] * V(0.04, 0.12, 0.13))   # pálpebra
    return c * (1 - np.exp(-(L((p - V(0.51, -0.065, 0)) / 0.07) ** 2))[:, None] * V(0.0, 0.13, 0.13))
def sorriso(p):
    """Boca de quem acabou de fisgar: linha que sobe nos cantos, com covinha."""
    z = p[..., 2]; y = -0.212 + 2.7 * z * z
    d = np.sqrt(((p[..., 1] - y) / np.sqrt(1 + (5 * z) ** 2)) ** 2 + np.maximum(np.abs(z) - 0.128, 0) ** 2) - (0.0185 - 0.055 * np.abs(z))
    for s in (-1, 1): d = U(d, cone(p, V(0.37, -0.172, s * 0.132), V(0.36, -0.142, s * 0.146), 0.0095, 0.006))
    return np.maximum(np.maximum(d, np.abs(rosto(p)) - 0.012), 0.2 - p[..., 0])
def cabelo(p):
    d = elip(p, V(-0.045, 0.07, 0), (0.455, 0.455, 0.462))
    corte = p[..., 0] - 0.0 - 0.6 * np.clip(p[..., 1] - 0.1, 0, 1) - 0.08 * np.clip(-p[..., 1], 0, 1)
    d = si(d, corte, 0.05)
    for s in (-1, 1): d = su(d, cone(p, V(0.06, 0.12, s * 0.415), V(0.09, -0.02, s * 0.405), 0.055, 0.03), 0.04)
    for i in range(9):                                                                           # mechas cheias na nuca
        t = i / 8 * np.pi; q = V(-np.sin(t) * 0.4 - 0.03, -0.1, np.cos(t) * 0.4)
        d = su(d, cone(p, q, q + V(-0.05 * np.sin(t), -0.15 - 0.03 * (i % 2), 0.015 * (-1) ** i), 0.115, 0.034), 0.045)
    for s in (-1, 1): d = su(d, cone(p, V(0.17, 0.2, s * 0.345), V(0.262, 0.06, s * 0.352), 0.068, 0.024), 0.06)   # mecha ao lado da testa
    return d
def topete(p):
    """Cabelo por cima, para quando ele está sem chapéu."""
    d = elip(p, V(-0.05, 0.2, 0), (0.45, 0.31, 0.465))
    for i, (x, z, a) in enumerate([(0.3, -0.22, 0.5), (0.36, -0.08, 0.3), (0.38, 0.07, 0.1), (0.31, 0.21, -0.2), (0.2, 0.33, -0.4), (0.12, -0.34, 0.6)]):
        d = su(d, cone(p, V(x - 0.18, 0.42, z * 0.85), V(x + 0.05, 0.27 + 0.03 * (i % 2), z + a * 0.06), 0.13, 0.035), 0.045)
    d = su(d, cone(p, V(-0.12, 0.47, 0), V(-0.2, 0.6, 0.03), 0.09, 0.02), 0.05)
    return d + 0.007 * np.sin(p[..., 2] * 22 + p[..., 0] * 8)
sobrancelhas = lambda p: np.min([np.maximum(su(cone(p, V(0.425, 0.172, s * 0.08), V(0.41, 0.198, s * 0.165), 0.017, 0.025), cone(p, V(0.41, 0.198, s * 0.165), V(0.35, 0.168, s * 0.25), 0.025, 0.012), 0.03), np.abs(rosto(p)) - 0.034) for s in (-1, 1)], 0)
def bone(p):
    r = rot(0, 0, 0.14); q = (p - V(-0.02, 0.205, 0)) @ r; x, y, z = q[..., 0], q[..., 1], q[..., 2]
    d = np.maximum(elip(q, V(0, -0.02, 0), (0.515, 0.43, 0.52)), -elip(q, V(0, -0.05, 0), (0.485, 0.4, 0.49)))
    ang = np.arctan2(z, x); d += 0.012 * np.exp(-((((ang + np.pi / 6) % (np.pi / 3)) - np.pi / 6) / 0.035) ** 2)      # gomos costurados
    d = np.maximum(d, -0.03 - y)
    d = su(d, toro(q, V(0, -0.005, 0), V(0, 1, 0), 0.5, 0.022), 0.012)
    d = np.maximum(d, -np.maximum(np.maximum(elip(q, V(-0.5, 0.0, 0), (0.2, 0.13, 0.16)), -0.03 - y), x))                  # abertura de trás
    curva = y + 0.055 + 0.42 * z * z + 0.12 * np.clip(x - 0.45, 0, 1)
    aba = np.maximum(np.sqrt(((x - 0.36) / 0.42) ** 2 + (z / 0.385) ** 2) * 0.4 - 0.4, 0) + 0
    aba = np.sqrt(np.maximum(np.sqrt(((x - 0.36) / 0.42) ** 2 + (z / 0.385) ** 2) - 1, 0) ** 2 * 0.16 + curva ** 2) - 0.022
    return su(d, np.maximum(aba, 0.3 - x), 0.03)
def bone_det(p):
    r = rot(0, 0, 0.14); q = (p - V(-0.02, 0.205, 0)) @ r
    b = elip(q, V(0, 0.415, 0), (0.05, 0.028, 0.05))
    f = si(elip(q, V(0.47, 0.17, 0.02), (0.1, 0.068, 0.115)), np.abs(elip(q, V(0, -0.02, 0), (0.515, 0.43, 0.52))) - 0.017, 0.01)   # peixinho bordado
    c = np.maximum(np.maximum(np.abs(q[..., 2] + 0.125) - 0.045, np.abs(q[..., 1] - 0.17) - 0.02 - (np.abs(q[..., 2] + 0.09)) * 0.75), np.abs(elip(q, V(0, -0.02, 0), (0.515, 0.43, 0.52))) - 0.017)
    return U(b, U(f, np.where(q[..., 0] > 0, c, 9)))

AFINA = V(0.96, 1, 0.9)
fino = lambda f: (lambda p: f(p / AFINA) * 0.92)      # tronco menos quadrado
GRUPOS = {
    'perna0': perna(-1), 'perna1': perna(1),
    'raiz': [('calca', quadril, [(-0.4, 0.35), (0.72, 1.2), (-0.45, 0.45)], 0.015, 420)],
    'tronco': [
        ('camisa', fino(camisa), [(-0.45, 0.5), (-0.05, 0.92), (-0.5, 0.5)], 0.013, 1500),
        ('fita', fino(botoes), [(0.25, 0.42), (0.05, 0.6), (-0.05, 0.05)], 0.0075, 260),
        ('colete', fino(colete), [(-0.45, 0.5), (-0.02, 0.84), (-0.52, 0.52)], 0.0105, 3000),
        ('ouro', fino(presilhas), [(0.28, 0.37), (0.22, 0.56), (-0.33, 0.33)], 0.0075, 200),
        ('cinto', fino(cinto), [(-0.45, 0.45), (-0.08, 0.08), (-0.48, 0.48)], 0.0125, 500),
        ('ouro', fino(fivela), [(0.28, 0.42), (-0.09, 0.09), (-0.1, 0.1)], 0.0085, 260),
        ('pele', pescoco, [(-0.2, 0.2), (0.6, 1.12), (-0.2, 0.2)], 0.016, 160),
        *braco(V(0, 0.63, 0.4), V(0.18, 0.31, 0.52), 0.08, 1)],
    'aceno': braco(V(0, 0.63, -0.4), V(0.34, 0.34, -0.42), 0.46, -1),
    'soltoD': solto(1), 'soltoE': solto(-1),
    'cabeca': [
        ('pele', rosto, [(-0.55, 0.65), (-0.5, 0.6), (-0.62, 0.62)], 0.0105, 4600),
        ('barba', cabelo, [(-0.65, 0.5), (-0.45, 0.65), (-0.62, 0.62)], 0.0115, 2700),
        ('barba', sobrancelhas, [(0.24, 0.52), (0.08, 0.28), (-0.31, 0.31)], 0.005, 700),
        ('boca', sorriso, [(0.25, 0.5), (-0.27, -0.1), (-0.19, 0.19)], 0.0045, 480)],
    'topete': [('barba', topete, [(-0.65, 0.6), (-0.15, 0.72), (-0.6, 0.6)], 0.0115, 2300)],
    'bone': [('palha', bone, [(-0.65, 0.95), (-0.12, 0.72), (-0.62, 0.62)], 0.011, 2600), ('fita', bone_det, [(-0.2, 0.65), (0.1, 0.7), (-0.25, 0.2)], 0.0075, 520)],
}

def malhar(f, b, passo, alvo):
    ex = [np.arange(a - passo * 2, c + passo * 3, passo) for a, c in b]
    g = np.stack(np.meshgrid(*ex, indexing='ij'), -1); campo = np.empty(g.shape[:3], np.float32)
    for i in range(g.shape[0]): campo[i] = f(g[i])
    v, t, _, _ = marching_cubes(campo, 0.0, spacing=(passo,) * 3); v += [e[0] for e in ex]
    if len(t) > alvo: v, t = fast_simplification.simplify(v.astype(np.float32), t[:, ::-1].astype(np.int32), 1 - alvo / len(t)); t = t[:, ::-1]
    v = np.asarray(v, float); e = 0.004
    n = np.stack([f(v + np.eye(3)[k] * e) - f(v - np.eye(3)[k] * e) for k in range(3)], -1); n /= np.maximum(L(n), 1e-6)[:, None]
    fc = v[t]; gn = np.cross(fc[:, 1] - fc[:, 0], fc[:, 2] - fc[:, 0]); inv = (gn * n[t].mean(1)).sum(-1) < 0
    t = t.copy(); t[inv] = t[inv][:, ::-1]
    return v, n, t

def main():
    aqui = os.path.dirname(os.path.abspath(__file__)); saida = os.path.join(aqui, '..', 'web', 'src', 'modelos'); os.makedirs(saida, exist_ok=True)
    cab, corpo_, pos, total = [], [], 0, 0
    for nome, pecas in GRUPOS.items():
        campos = [f for _, f, *_ in pecas]
        if nome in ('aceno', 'soltoD', 'soltoE'): campos = campos + [corpo]
        if nome == 'tronco': campos = campos + [quadril_t]
        for mat, f, b, passo, alvo in pecas:
            v, n, t = malhar(f, b, passo, alvo)
            ao = np.ones(len(v))
            for h, peso in ((0.03, 0.5), (0.08, 0.55), (0.17, 0.45)):
                d = np.min([c(v + n * h) for c in campos], 0); ao -= peso * np.clip((h - d) / h, 0, 1)
            ao = np.clip(0.5 + 0.56 * np.clip(ao, 0, 1), 0, 1)
            c = ao[:, None] ** (V(0.22, 0.5, 0.55) if mat == 'pele' else V(0.85, 1.0, 1.0))      # sombra quente, não cinza
            if f is rosto: c = c * cor_rosto(v)
            bv = np.round(v * 12000).astype('<i2').tobytes(); bn = np.round(n * 127).astype('i1').tobytes(); bc = np.round(np.clip(c, 0, 1) * 255).astype('u1').tobytes(); bi = t.astype('<u2').tobytes()
            bloco = b''.join(x + b'\0' * (-len(x) % 4) for x in (bv, bn, bc, bi))
            cab.append([nome, mat, len(v), len(t) * 3, pos]); corpo_.append(bloco); pos += len(bloco); total += len(t)
            print(f'{nome:8} {mat:8} {len(v):6} vértices {len(t):6} faces')
    j = json.dumps(cab).encode(); j += b' ' * (-(len(j) + 4) % 4)
    arq = os.path.join(saida, 'pescador.bin'); open(arq, 'wb').write(struct.pack('<I', len(j)) + j + b''.join(corpo_)); print(total, 'faces,', os.path.getsize(arq) // 1024, 'KB')
quadril_t = lambda p: quadril(p + V(0, 1.08, 0))
if __name__ == '__main__': main()
