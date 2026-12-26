"""Custo de desenhar cada região (tempo por quadro, chamadas, triângulos)."""
from jogo import *
for r in ('lago','jauru','pantanal','amazonia','litoral'):
    j=Jogo(estado(regiao=r,luz='dia')); j.e("window.__semDesenho=false"); j.g.wait_for_timeout(2500); a=[]
    for p in ((0,0),(6,-6),(-8,-8),(8,6)):
        j.e(f"__fisguei.olhar({p[0]},{p[1]})"); j.g.wait_for_timeout(1500); a.append((round(j.e("__fisguei.medir()")),j.e("[__fisguei.desenho.chamadas,__fisguei.desenho.triangulos]")))
    print(r,a,j.er); j.fim()
