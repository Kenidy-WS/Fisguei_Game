# acabamento de desenho sobre o render: traço fino, luz morna e grão de papel (as cores do jogo ficam)
import cv2, numpy as np, sys
for n in sys.argv[1:]:
    im=cv2.imread(n+'.jpg'); h,w=im.shape[:2]
    f=cv2.bilateralFilter(cv2.bilateralFilter(im,7,30,5),7,30,5)
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); e=cv2.Canny(g,30,80); e=cv2.GaussianBlur(e,(3,3),.8).astype(np.float32)/255
    e=np.clip(e*1.2,0,.62)[...,None]; out=f.astype(np.float32)*(1-e)+np.array((32,30,58),np.float32)*e
    hsv=cv2.cvtColor(out.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*1.07,0,255)
    out=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    rng=np.random.default_rng(3); out+=cv2.resize(rng.normal(0,6,(h//2,w//2)).astype(np.float32),(w,h))[...,None]
    cv2.imwrite(n+'_d.jpg',np.clip(out,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,84])
