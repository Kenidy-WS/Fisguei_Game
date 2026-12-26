import re, random, numpy as np, subprocess, sys, wave
import tinysoundfont as T
SR=44100
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nota(s): m=re.match(r'([A-G])(#|b)?(\d)',s); return N[m[1]]+{'#':1,'b':-1,None:0}[m[2]]+12*(int(m[3])+1)
def mel(t):
    out=[];b=0
    for q in t.replace('|',' ').split():
        n,d=q.split(':'); d=float(d)
        if n!='R': out.append((b,d,nota(n)))
        b+=d
    return out,b
AC={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'maj7':(0,4,7,11),'m7':(0,3,7,10),'m6':(0,3,7,9)}
def acorde(c): m=re.match(r'([A-G]#?)(.*)',c); r=nota(m[1]+'3'); return r,[r+i for i in AC[m[2]]]
class Peca:
    def __init__(s,bpm,semente=1): s.b=60/bpm; s.ev=[]; s.r=random.Random(semente)
    def toca(s,canal,t,d,n,v,solta=.96):
        j=s.r.uniform(-.009,.009); t0=max(0,t*s.b+j); v=min(1,max(.05,v*s.r.uniform(.9,1.06)))
        s.ev.append((t0,1,canal,n,v)); s.ev.append((t0+max(.05,d*s.b*solta),0,canal,n,0))
    def fim(s,canais,dur,nome,molhado=.2,sf='gu/package/GeneralUser.sf2'):
        total=int((dur*s.b+5)*SR); a=np.zeros((total,2),np.float32); r={}
        for alvo,(p,db,pan) in canais.items(): # cada instrumento sozinho, nivelado pelo papel dele
            y=T.Synth(samplerate=SR,gain=-6); f=y.sfload(sf); y.program_select(alvo,f,128 if alvo==9 else 0,p,alvo==9)
            x=np.zeros((total,2),np.float32); pos=0
            for t,liga,c,n,v in sorted([e for e in s.ev if e[2]==alvo],key=lambda e:(e[0],e[1]))+[(1e9,0,alvo,0,0)]:
                k=min(int(min(t,1e6)*SR),total)-pos
                if k>0: x[pos:pos+k]=np.frombuffer(bytes(y.generate(k)),np.float32).reshape(-1,2); pos+=k
                if t<1e8: y.noteon(c,n,int(v*127)) if liga else y.noteoff(c,n)
            q=np.sqrt((x[:total//4410*4410].reshape(-1,4410,2)**2).mean((1,2))); g=10**(db/20)/np.percentile(q[q>q.max()*.05],75); r[alvo]=round(20*np.log10(g),1)
            m_=x.mean(1)*g; a[:,0]+=m_*np.cos(pan*np.pi/2)*1.41; a[:,1]+=m_*np.sin(pan*np.pi/2)*1.41
        print(nome,'ganhos',r)
        # sala: ruido que decai, sem graves
        from scipy.signal import fftconvolve, butter, sosfilt
        g=np.random.default_rng(3); L=int(1.7*SR); ir=g.standard_normal((L,2))*np.exp(-np.arange(L)/SR*4.2)[:,None]; ir=sosfilt(butter(2,[250,4500],'band',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
        w=np.stack([fftconvolve(a[:,i],ir[:,i])[:total] for i in(0,1)],1); m=a+w*molhado
        m=sosfilt(butter(1,9000,'low',fs=SR,output='sos'),m,axis=0); m*=.7/np.abs(m).max()
        wv=wave.open(f'{nome}.wav','wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((m*32767).astype('<i2').tobytes()); wv.close()
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{nome}.wav','-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','44100','-b:a','96k',f'{nome}.mp3'],check=True)
        print(nome,round(total/SR,1),'s')
def terca(n,escala): # terça diatônica abaixo
    k=n; c=0
    while c<2: k-=1; c+= (k%12) in escala
    return k
