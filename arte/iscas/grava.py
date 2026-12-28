import base64,io,json,numpy as np
from PIL import Image,ImageFilter
NM=['minhoca','massa','fruta','stick','popper','sapo','especial'];A={};B={}
for n in NM:
    im=Image.open(n+'.png');c=im.resize((192,192),3);f=io.BytesIO();c.save(f,'WEBP',quality=84,method=6);A[n]=f.getvalue()
    a=np.asarray(im.resize((160,160),3)).astype('f4')/255;L=(a[...,:3]@[.35,.5,.15]);al=a[...,3];lo,hi=np.percentile(L[al>.5],[4,96]);L=np.clip((L-lo)/(hi-lo),0,1)
    L=np.asarray(Image.fromarray((L*255).astype('u1')).filter(ImageFilter.UnsharpMask(3,140,2))).astype('f4')/255
    e=np.asarray(im.getchannel('A').resize((160,160),3).filter(ImageFilter.MinFilter(7))).astype('f4')/255;borda=np.clip(al-e,0,1)
    m=np.clip(np.maximum((1.0-L)*1.05+.10,borda*.92),0,1)*al
    o=np.zeros((160,160,4),'u1');o[...,:3]=(75,42,21);o[...,3]=m*255;f=io.BytesIO();Image.fromarray(o).save(f,'WEBP',quality=82,method=6);B[n]=f.getvalue()
print({n:(len(A[n]),len(B[n])) for n in NM},sum(map(len,A.values())),sum(map(len,B.values())))
u=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
json.dump([{n:u(A[n]) for n in NM},{n:u(B[n]) for n in NM}],open('iscas.json','w'))
