"""Segunda rodada de amostras: gravações reais CC0, suavizadas. Uso: gravados.py PASTA_DOS_PACOTES SAIDA
Os pacotes vêm de `npm pack game-sound-effects` (em x/) e `npm pack sfx-brain-kit` (em y_sfx-brain-kit/)."""
import subprocess,sys,os,numpy as np
from scipy.signal import butter,sosfiltfilt
R=44100; B,S=sys.argv[1:3]; O=B+'/x/package/public/sounds/opengameart/'; K=B+'/y_sfx-brain-kit/package/audio/'; JOGO=os.path.dirname(os.path.abspath(__file__))+'/../../web/src/sons/'
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def b(x,f): return sosfiltfilt(butter(2,f,'low',fs=R,output='sos'),x)
def corta(x):
    a=np.abs(x); i=np.argmax(a>a.max()*.03); j=len(x)-np.argmax(a[::-1]>a.max()*.01); x=x[max(0,i-200):j].copy(); n=min(900,len(x)//6); x[-n:]*=np.linspace(1,0,n); x[:60]*=np.linspace(0,1,60); return x
def g(n,x,pico=-5):
    x=x/np.abs(x).max()*10**(pico/20); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','96k',f'{S}/{n}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
rnd=np.random.default_rng(3)
def ritmo(golpes,ps,d,var=.12):
    o=np.zeros(int(R*(d+.4))); t=0; k=0
    while t<d:
        x=golpes[k%len(golpes)]*(1-rnd.random()*.25)*(1 if k%5 else 1.2); i=int(t*R); x=x[:len(o)-i]; o[i:i+len(x)]+=x; t+=1/ps*(1+(rnd.random()-.5)*var); k+=1
    e=np.arange(len(o))/R; return o*np.minimum(1,np.minimum(e/.2,(e[-1]-e)/.4))
def golpes(x,dur=.07,n=6):
    e=np.convolve(np.abs(x),np.ones(200)/200,'same'); r=[]
    for _ in range(n):
        i=int(np.argmax(e))
        if e[i]<=0: break
        s=max(0,i-250); q=x[s:s+int(dur*R)].copy(); q*=np.exp(-np.arange(len(q))/(dur*R*.35)); r.append(q/np.abs(q).max()); e[max(0,i-int(.09*R)):i+int(.09*R)]=0
    return r
def junta(*l):
    o=np.zeros(max(int(t*R)+len(x) for t,x,_ in l))
    for t,x,v in l: i=int(t*R); o[i:i+len(x)]+=v*x/np.abs(x).max()
    return o
e=np.arange(3*R)/R
g('recolher_D',ritmo([b(q,1800) for q in golpes(le(K+'mechanical/mechanical-ratchet-light.wav'))],10,3))
g('recolher_E',ritmo([b(q,2200) for q in golpes(le(O+'clock_tick-1.mp3'))],7,3))
g('recolher_F',ritmo([b(corta(le(JOGO+'clique1.mp3')),1500)],6,3))
g('recolher_G',b(le(O+'water_flow-3.mp3')[R:4*R],700)*np.minimum(1,np.minimum(e/.4,(3-e)/.5)))
s4,b5=corta(le(O+'splash-4.mp3')),corta(le(O+'bubbles-5.mp3'))
g('peixe_D',s4); g('peixe_E',junta((0,s4,1),(.14,b5,.45))); g('peixe_F',b5); g('peixe_G',corta(b(le(O+'splash-3.mp3')[:int(1.1*R)],1400)))
