import subprocess,sys,numpy as np
from PIL import Image
H,AA=int(sys.argv[1]),sys.argv[2]
for n in sys.argv[3]:
    subprocess.run(['./cenario',n,str(H),AA,'t.rgb'],check=True);Image.fromarray(np.fromfile('t.rgb','u1').reshape(H,H*7//5,3)).save(f'cena{n}.png')
