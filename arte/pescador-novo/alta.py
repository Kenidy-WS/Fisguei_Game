import sys;from malha import *;from glb import grava
P,F=malha(float(sys.argv[1]) if len(sys.argv)>1 else .008);P,N,C=pinta(P);grava('alta.glb',P,N,F,C)
