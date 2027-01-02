// Cofre das fotos: o que já foi desenhado fica no aparelho, e a tela abre pronta na próxima vez.
// Muda a versão do jogo, o cofre esvazia (o desenho pode ter mudado). Sem cofre, tudo é desenhado como antes.
const NOME = 'fisguei-fotos', LOJA = 'fotos', MAXIMO = 500;
let base = null;
const pedido = (r) => new Promise((ok, erro) => { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
/** Traz para "destino" o que estiver guardado. Devolve quantas vieram; nunca lança erro. */
export async function abrirCofre(versao, destino) {
  try {
    const r = indexedDB.open(NOME, 1); r.onupgradeneeded = () => r.result.createObjectStore(LOJA);
    base = await pedido(r);
    const loja = () => base.transaction(LOJA, 'readwrite').objectStore(LOJA);
    const dona = await pedido(loja().get('#versao'));
    const chaves = await pedido(loja().getAllKeys());
    if (dona !== versao || chaves.length > MAXIMO) { await pedido(loja().clear()); await pedido(loja().put(versao, '#versao')); return 0; }
    const l = loja(), [ks, vs] = await Promise.all([pedido(l.getAllKeys()), pedido(l.getAll())]);
    let n = 0; ks.forEach((k, i) => { if (k !== '#versao' && !destino[k]) { destino[k] = vs[i]; n++; } });
    return n;
  } catch { return 0; }
}
export function guardarFoto(chave, url) {
  try { base?.transaction(LOJA, 'readwrite').objectStore(LOJA).put(url, chave); } catch { /* aparelho cheio ou sem cofre */ }
}
