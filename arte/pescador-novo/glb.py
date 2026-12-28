import json,struct,numpy as np
def grava(nome,P,N,F,C=None,UV=None,img=None):
    b=b'';vw=[];ac=[]
    def ad(x,alvo,tipo,ct,mm=False,norm=False):
        nonlocal b
        x=np.ascontiguousarray(x);vw.append(dict(buffer=0,byteOffset=len(b),byteLength=x.nbytes,target=alvo));d=dict(bufferView=len(vw)-1,componentType=ct,count=len(x) if tipo!='SCALAR' else x.size,type=tipo)
        if mm:d.update(min=x.min(0).tolist(),max=x.max(0).tolist())
        if norm:d['normalized']=True
        ac.append(d);b+=x.tobytes();b+=b'\0'*(-len(b)%4);return len(ac)-1
    at=dict(POSITION=ad(P.astype('f4'),34962,'VEC3',5126,True),NORMAL=ad(N.astype('f4'),34962,'VEC3',5126))
    if C is not None: at['COLOR_0']=ad((np.clip(np.c_[C,np.ones(len(C))],0,1)*65535).astype('u2'),34962,'VEC4',5123,norm=True)
    if UV is not None: at['TEXCOORD_0']=ad(UV.astype('f4'),34962,'VEC2',5126)
    i=ad(F.astype('u4').ravel(),34963,'SCALAR',5125);mat=dict(pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.8));j=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=at,indices=i,material=0)])],materials=[mat],accessors=ac,bufferViews=vw)
    if img is not None:
        vw.append(dict(buffer=0,byteOffset=len(b),byteLength=len(img)));b+=img;b+=b'\0'*(-len(b)%4);j.update(images=[dict(bufferView=len(vw)-1,mimeType='image/jpeg')],textures=[dict(source=0)]);mat['pbrMetallicRoughness']['baseColorTexture']=dict(index=0)
    j['buffers']=[dict(byteLength=len(b))];s=json.dumps(j).encode();s+=b' '*(-len(s)%4);open(nome,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(b))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(b),b'BIN\0')+b)
