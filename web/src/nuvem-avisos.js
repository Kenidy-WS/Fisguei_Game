// Versão mínima obrigatória e aviso de manutenção: contrato na seção 14 de docs/NUVEM.md. Vale com ou sem conta.
// Sem internet ou sem resposta, o jogo nunca trava.
const PARTES = (v) => String(v || '').split('.').map((n) => parseInt(n, 10) || 0);
export const menorQue = (a, b) => { const x = PARTES(a), y = PARTES(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
const SOME_EM = 2 * 3600e3; // manutenção esquecida ligada some sozinha

/** rede: { pedir(funcao), mudou() } */
export function criarAvisos(rede) {
  let minima = null, quando = null, pedindo = null; // "quando" no relógio deste aparelho, já descontada a diferença para o servidor
  const semRede = () => typeof navigator !== 'undefined' && navigator.onLine === false;
  return {
    consultar() {
      return (pedindo ||= rede.pedir('situacao_do_jogo').then((r) => {
        const m = /^\d+\.\d+\.\d+$/.test(r?.versao_minima) ? r.versao_minima : null, q = Number.isFinite(r?.manutencao_em) && Number.isFinite(r?.agora) ? Date.now() + (r.manutencao_em - r.agora) : null;
        const mudou = m !== minima || (q === null) !== (quando === null) || (q !== null && Math.abs(q - quando) > 5e3);
        minima = m; quando = q; if (mudou || q !== null) rede.mudou(); return true;
      }).catch(() => false).finally(() => { pedindo = null; }));
    },
    /** A versão instalada é velha demais para continuar? */
    precisaAtualizar: (versao) => !semRede() && !!minima && menorQue(versao, minima),
    /** Minutos até a manutenção (0 = em manutenção) ou null. */
    manutencao() { if (quando === null) return null; const falta = quando - Date.now(); return falta < -SOME_EM ? null : Math.max(0, Math.ceil(falta / 60e3)); },
  };
}
