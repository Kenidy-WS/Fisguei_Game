"""Amostras de som feitas por código, sem ruído: só tons puros e bolhas. Uso: amostras.py PASTA. Requer numpy, scipy e ffmpeg.
Bolha de ar na água soa como um tom curto que sobe um pouco (frequência de Minnaert): é o que dá o "ploc" limpo."""
import sys,os,subprocess
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
R=44100; P=sys.argv[1]; os.makedirs(P,exist_ok=True); rnd=np.random.default_rng(7)
def T(d): return np.arange(int(R*d))/R
def baixa(x,f,o=2): return sosfilt(butter(o,f,'low',fs=R,output='sos'),x)
def bolha(f,dur,v,sobe=.25,ataque=.004):
    t=T(dur*5); fr=f*(1+sobe*t/dur); return v*np.minimum(1,t/ataque)*np.exp(-t/dur)*np.sin(2*np.pi*np.cumsum(fr)/R)
def soma(d,*xs):
    o=np.zeros(int(R*d))
    for em,x in xs: i=int(em*R); n=min(len(x),len(o)-i); o[i:i+n]+=x[:n]
    return o
def eco(x,v=.16):
    o=x.copy()
    for d,g in((.031,1),(.047,.8),(.073,.6),(.109,.4)): k=int(d*R); o[k:]+=v*g*baixa(x,1400)[:-k]
    return o
def grava(nome,x,pico=-6):
    n=int(R*.012); x=x.copy(); x[-n:]*=np.linspace(1,0,n); x=x/np.abs(x).max()*10**(pico/20); w=f'{P}/{nome}.wav'; wavfile.write(w,R,(x*32767).astype(np.int16)); subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-b:a','96k',f'{P}/{nome}.mp3'],check=True); os.remove(w)
# ----- recolher: laço de 2 s, tudo em ciclos inteiros para não dar emenda; aqui tocado 3 s -----
def laco(x,d=3): return np.tile(x,int(np.ceil(d*R/len(x))))[:int(d*R)]*np.minimum(1,np.minimum(T(d)/.15,(d-T(d))/.35))
t=T(2)
def zumbido(f=170): # engrenagem lisa: tom grave com poucos harmônicos e um balanço lento de manivela
    m=.8+.2*np.sin(2*np.pi*2.5*t); return m*(np.sin(2*np.pi*f*t)+.45*np.sin(2*np.pi*2*f*t+.6)+.2*np.sin(2*np.pi*3*f*t+1.1)+.07*np.sin(2*np.pi*5*f*t))
def toques(por_s,f,dur,v): # toquinhos redondos de catraca, de madeira macia; o anel fecha no fim do laço
    o=np.zeros(2*R+R)
    for i in range(int(2*por_s)):
        x=bolha(f*(1+.03*(i%3-1)),dur,v*(1 if i%4 else 1.25),0,.0025); k=int(i/por_s*R); o[k:k+len(x)]+=x
    o[:R]+=o[2*R:]; return o[:2*R]
RECOLHER={'recolher_A':zumbido(),'recolher_B':toques(11,430,.012,1),'recolher_C':.42*zumbido(150)+toques(9,360,.014,.8)}
# ----- peixe na água -----
def cardume(n,de,ate,dur,v,ini,fim): return [(rnd.uniform(ini,fim)**1.0,bolha(rnd.uniform(de,ate),dur*rnd.uniform(.7,1.3),v*rnd.uniform(.4,1),.35)) for _ in range(n)]
corpo=lambda f,d,v: v*np.minimum(1,T(d*5)/.012)*np.exp(-T(d*5)/d)*np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-T(d*5)/.03)))/R)
PEIXE={'peixe_A':eco(soma(.9,(0,corpo(165,.08,1)),(.05,bolha(310,.035,.5)),(.12,bolha(420,.028,.32)),(.21,bolha(560,.022,.18)))),
 'peixe_B':eco(soma(1.2,(0,corpo(150,.1,1)),(.17,corpo(185,.07,.7)),*cardume(9,260,700,.026,.36,.05,.62))),
 'peixe_C':eco(soma(.8,(0,bolha(240,.05,1)),(.09,bolha(330,.036,.6)),(.17,bolha(470,.026,.35)),(.24,bolha(640,.02,.2))))}
for k,x in RECOLHER.items(): grava(k,laco(x)); np.save(f'{P}/{k}.npy',x)
for k,x in PEIXE.items(): grava(k,x)
# medida do chiado: "planura" do espectro perto de 0 é tom limpo, perto de 1 é ruído; e quanto há acima de 2 kHz
def mede(x):
    s=np.abs(np.fft.rfft(x))**2+1e-12; f=np.fft.rfftfreq(len(x),1/R); b=(f>60)&(f<6000); return round(float(np.exp(np.log(s[b]).mean())/s[b].mean()),4),round(100*float(s[f>2000].sum()/s.sum()),2)
def antigo():
    r=rnd.uniform(-1,1,3*R); o=np.zeros_like(r); v=0
    for i in range(len(r)): v+=(r[i]-v)*.35; o[i]=v
    return sosfilt(butter(1,[450,1290],'band',fs=R,output='sos'),o)
grava('recolher_atual',antigo()*np.minimum(1,T(3)/.1))
print('recolher atual',mede(antigo()))
for k,x in {**{a:laco(b) for a,b in RECOLHER.items()},**PEIXE}.items(): print(k,mede(x))
s=subprocess.run(['ffmpeg','-v','error','-i','web/src/sons/salto1.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout; print('salto atual',mede(np.frombuffer(s,np.float32)),len(s)/4/R)
