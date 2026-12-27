// Mesma lista e mesma regra de nome_vetado (supabase/migrations/0005_amigos.sql). Mudou lá, mude aqui.
const SOLTAS = 'cu cus puta putas puto putos putinha putaria porra bosta merda pica fdp pqp vsf vtnc tnc krl penis vagina rapist cunt whore shit'.split(' '), PARTES = 'caralh buceta boceta bucetuda cuzao cuzinho arrombad foder fodase fodid punhet siririca xoxota xereca piroca viado boiola sapatao vagabund retardad filhadaputa filhodaputa vaisefoder tomarnocu estupr pedofil nazis hitler fuck bitch nigger faggot'.split(' ');
const DE = 'áàâãäéèêëíìîïóòôõöúùûüçñ013457@$!', PARA = 'aaaaaeeeeiiiiooooouuuucnoieastasi';
/** Nome que não pode: só a palavra inteira para as curtas (Araputanga passa), em qualquer parte para as demais. */
export function nomeVetado(nome) {
  const t = [...String(nome).toLowerCase()].map((c) => { const i = DE.indexOf(c); return i < 0 ? c : PARA[i]; }).join('');
  const palavras = [...t.split(/[^a-z]+/), t.replace(/[^a-z]/g, '')];
  return palavras.flatMap((q) => [q.replace(/(.)\1{2,}/g, '$1$1'), q.replace(/(.)\1+/g, '$1')]).some((q) => SOLTAS.includes(q) || PARTES.some((p) => q.includes(p)));
}
