import sys
from base import *
W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (393,852)
falsa=open(RAIZ+'/web/teste/conta-falsa.js').read()
with sync_playwright() as p:
    for n,(r,h) in enumerate([x.split('@') for x in sys.argv[1].split(',')]):
        login=r=='login';r='lago' if login else r
        b,q=novo(p,f'2027-08-04T{h}:00-04:00',dpr=1);q.set_viewport_size({'width':W,'height':H})
        if login:q.add_init_script(falsa+";window.fisgueiContaTeste=contaFalsa({});")
        q.add_init_script("if(!localStorage['fisguei-v1'])localStorage['fisguei-v1']=JSON.stringify(%s)"%('{}' if login else "{nome:'Kenidy',nivel:12,total:40,licao:9,regiao:'%s'}"%r))
        q.goto(PAGINA);q.wait_for_timeout(900);q.screenshot(path=f'i{n}a.png',timeout=90000)
        q.wait_for_function("!document.querySelector('#abertura').classList.contains('carregando')",timeout=60000);q.wait_for_timeout(350);q.screenshot(path=f'i{n}b.png',timeout=90000);q.wait_for_timeout(3000);q.screenshot(path=f'i{n}c.png',timeout=90000)
        if not login:
            q.click('.naPlaca');q.wait_for_timeout(700);q.screenshot(path=f'i{n}d.png',timeout=90000);q.wait_for_timeout(5000);q.screenshot(path=f'i{n}e.png',timeout=90000)
        print(r,h,q.er,q.evaluate("[document.querySelector('.arte')?.currentTime,__fisguei.camera.near]"),flush=True);b.close()
