from base import *
with sync_playwright() as p:
    b,q=novo(p,'2027-08-04T10:30:00-04:00',dpr=1);q.goto(PAGINA);q.wait_for_timeout(1500)
    q.evaluate("()=>{const e=JSON.parse(localStorage['fisguei-v1']);Object.assign(e,{nome:'Kenidy',nivel:12,total:40,licao:9,regiao:'jauru'});localStorage['fisguei-v1']=JSON.stringify(e)}")
    q.reload();q.wait_for_timeout(4000);q.evaluate("document.querySelector('.naPlaca').click()");q.wait_for_timeout(5000);q.evaluate("document.querySelector('#janela').hidden=true;__pega('dourado')")
    for i in range(40):
        q.wait_for_timeout(1500)
        if q.evaluate("[...document.querySelectorAll('#premio button')].some(x=>/foto/i.test(x.innerText+x.getAttribute('aria-label')))&&!document.querySelector('#premio').hidden"):break
    q.screenshot(path='z2.png',timeout=90000)
    q.evaluate("[...document.querySelectorAll('#premio button')].find(x=>/foto/i.test(x.innerText+x.getAttribute('aria-label')))?.click()");q.wait_for_timeout(5000)
    s=q.evaluate("document.querySelector('#foto img')?.src||''");print(i,len(s),q.er)
    if s:open('z3.jpg','wb').write(base64.b64decode(s.split(',')[1]))
    b.close()
