import ctypes,numpy as np,sys,time
from skimage.measure import marching_cubes
L=ctypes.CDLL('./p.so');f=ctypes.c_float;fp=np.ctypeslib.ndpointer(np.float32,flags='C')
L.campo.argtypes=[f]*4+[ctypes.c_int]*3+[fp];L.pinta.argtypes=[ctypes.c_int,fp,fp,fp,ctypes.c_int]
def malha(h,lo=(-1.12,-.01,-.42),hi=(1.12,2.86,.60)):
    n=[int((b-a)/h)+1 for a,b in zip(lo,hi)];o=np.zeros(n,np.float32);t=time.time();L.campo(*lo,h,*n,o);v,F,_,_=marching_cubes(o,0);P=(v*h+np.array(lo)).astype(np.float32)
    print('grade',n,'faces',len(F),round(time.time()-t,1),'s',flush=True);return P,F.copy()
def pinta(P,a=1):
    P=np.ascontiguousarray(P,np.float32).copy();N=np.zeros_like(P);C=np.zeros_like(P);L.pinta(len(P),P,N,C,a);return P,N,C
