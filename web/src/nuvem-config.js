// Endereço do projeto no Supabase e a chave PUBLICÁVEL (sb_publishable_...). As duas são públicas por natureza:
// quem protege os dados são as regras do banco (supabase/migrations). NUNCA colocar aqui a chave secreta (sb_secret_ ou service_role).
// Vazio = nuvem desligada: o jogo fica como antes e nenhuma tela de conta aparece.
export const URL_NUVEM = 'https://iqjdnyvpzhzsglmohegr.supabase.co';
export const CHAVE_NUVEM = 'sb_publishable_SlOogbfQv5Ui1QXOMbp6OQ_GkCJcCqA';
// Identificador do app no Google (tipo iOS, termina em .apps.googleusercontent.com). Também é público. Vazio = sem botão do Google.
export const ID_GOOGLE = '993292420655-8661rjd87j72o6a2hjuu31lr48mb86se.apps.googleusercontent.com';
