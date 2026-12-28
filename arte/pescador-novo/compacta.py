# compacta.py entrada.bin saida.bin: posição em 16 bits, normal, peso e osso em 8, textura em 16
import sys,struct,json,numpy as np
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);o=4+n;N,T=H['nv'],H['nt']
def L(t,k):
    global o
    a=np.frombuffer(b,t,k,o);o+=a.nbytes;return a
P=L('<f4',N*3);Nn=L('<f4',N*3);U=L('<f4',N*2);W=L('<f4',N*4).reshape(-1,4);I=L('<u2',N*4);X=L('<u4',T*3);assert N<65536 and I.max()<256
w=np.floor(W*255).astype(int);w[:,0]+=255-w.sum(1);assert w.min()>=0 and w.max()<=255
H['compacto']=1;c=json.dumps(H).encode();c+=b' '*(-len(c)%4);S=struct.pack('<I',len(c))+c
for a in ((P*10000).round().astype('<i2'),X.astype('<u2'),(U.clip(0,1)*65535).round().astype('<u2'),(Nn.clip(-1,1)*127).round().astype('i1'),w.astype('u1'),I.astype('u1')):
    S+=a.tobytes();S+=b'\0'*(-len(S)%4)
open(sys.argv[2],'wb').write(S);print('malha',len(b)//1024,'KB ->',len(S)//1024,'KB')
