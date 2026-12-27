// A tabela especies do banco é igual a web/src/peixes.js? Sai com erro se não for.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const fonte = readFileSync(new URL('../../web/src/peixes.js', import.meta.url), 'utf8');
const { PEIXES } = await import('data:text/javascript;base64,' + Buffer.from(fonte).toString('base64'));
const jogo = PEIXES.map((p) => [p.id, [p.regiao, ...(p.tambem || [])].join(','), p.min, p.max].join('|')).sort();
const banco = execFileSync('psql', ['-qtAc', "select id || '|' || array_to_string(regioes, ',') || '|' || min || '|' || max from public.especies"]).toString().trim().split('\n')
  .map((l) => { const [i, r, a, b] = l.split('|'); return [i, r, +a, +b].join('|'); }).sort();
if (JSON.stringify(jogo) !== JSON.stringify(banco)) { console.log('FALHOU: especies no banco diferente de peixes.js', jogo.filter((x) => !banco.includes(x))); process.exit(1); }
console.log(`ok especies: ${jogo.length} iguais a peixes.js`);
