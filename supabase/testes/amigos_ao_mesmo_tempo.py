#!/usr/bin/env python3
"""Amigos com muita gente ao mesmo tempo. Num banco só com base.sql e as migrações (PGHOST/PGPORT/PGUSER/PGDATABASE)."""
import threading, psycopg2
def roda(k, sql, *a):
    c = psycopg2.connect('')
    with c, c.cursor() as q:
        if k: q.execute("select set_config('request.jwt.claim.sub', %s, true)", (uid(k),)); q.execute('set local role authenticated')
        q.execute(sql, a); r = q.fetchall() if q.description else None
    c.close(); return r
uid = lambda k: f'00000000-0000-0000-0000-{k:012d}'
def juntos(lista):
    erros, sai = [], [None] * len(lista); b = threading.Barrier(len(lista))
    def f(i, a):
        try: b.wait(); sai[i] = roda(*a)[0][0]
        except Exception as e: erros.append(repr(e))
    t = [threading.Thread(target=f, args=(i, a)) for i, a in enumerate(lista)]; [x.start() for x in t]; [x.join() for x in t]; assert not erros, erros[:2]; return sai
N = 40
for k in range(1, 101): roda(0, 'insert into auth.users values (%s)', uid(k))
r = juntos([(1, 'select public.meus_amigos()')] * 20); assert len({x['codigo'] for x in r}) == 1; print('ok  vinte primeiras chamadas juntas: um código só')
cod = {k: roda(k, 'select public.meus_amigos()')[0][0]['codigo'] for k in range(1, 101)}; assert len(set(cod.values())) == 100
P = 'select public.pedir_amizade(%s)'
for v in range(10):
    a, b = 2 * v + 1, 2 * v + 2; r = juntos([(a, P, cod[b]), (b, P, cod[a])]); assert all(x['ok'] for x in r), r; assert roda(0, 'select count(*), bool_and(aceita) from public.amizades where %s in (de, para)', uid(a))[0] == (1, True)
print('ok  pedidos cruzados no mesmo instante: uma amizade, dez vezes')
r = juntos([(k, P, cod[100]) for k in range(30, 30 + N)]); assert sum(x['ok'] for x in r) == 30 and all(x.get('erro') == 'cheio' for x in r if not x['ok']); print(f'ok  {N} pedidos juntos: entram 30')
