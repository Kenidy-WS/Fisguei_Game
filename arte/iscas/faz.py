import subprocess,sys,numpy as np
from PIL import Image
NM=['minhoca','massa','fruta','stick','popper','sapo','especial'];T=int(sys.argv[1]);q=[int(k) for k in sys.argv[2].split(',')] if len(sys.argv)>2 else range(7)
for k in q:
    subprocess.run(['./isca',str(k),str(T),'t.rgba'],check=True);Image.fromarray(np.fromfile('t.rgba','u1').reshape(T,T,4)).save('t.png');im=Image.open('t.png');im=im.crop(im.getchannel('A').point(lambda a:255*(a>8)).getbbox());f=.96*T/max(im.size);im=im.resize((round(im.width*f),round(im.height*f)),3);g=Image.new('RGBA',(T,T),(0,0,0,0));g.paste(im,((T-im.width)//2,(T-im.height)//2));g.save(NM[k]+'.png')
G=Image.new('RGB',(4*(T+8),2*(T+8)),'#f3e2c0')
for k,n in enumerate(NM):
    im=Image.open(n+'.png').resize((T,T));G.paste(im,(k%4*(T+8),k//4*(T+8)),im)
    m=im.resize((58,58),1);G.paste(m,(3*(T+8)+(k%4)*70+20,(T+8)+40+k//4*80),m)
G.save('folha.png')
