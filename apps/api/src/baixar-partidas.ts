import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { guardarCopia, montarComandoDeAcesso } from './copia-do-servidor.ts';
import type { AcessoAoServidor, CopiaRecebida } from './copia-do-servidor.ts';
import { PASTA_BAIXADA_DO_SERVIDOR } from './pastas-dos-dados.ts';

const COMO_USAR = 'Use assim: npm --prefix apps/api run baixar -- 203.0.113.10 C:/caminho/da/chave.key';

function lerAcesso([endereco, arquivoDaChave]: readonly string[]): AcessoAoServidor {
  if (!endereco || !arquivoDaChave) throw new Error(COMO_USAR);
  const chave = resolve(process.env.INIT_CWD ?? '.', arquivoDaChave);
  if (!existsSync(chave)) throw new Error(`A chave não foi encontrada em ${chave}`);
  return { endereco, chave };
}

function pedirCopia(acesso: AcessoAoServidor): CopiaRecebida {
  const ssh = spawn('ssh', montarComandoDeAcesso(acesso), { stdio: ['inherit', 'pipe', 'inherit'] });
  const codigoDeSaida = new Promise<number>(resolver => {
    ssh.once('error', () => resolver(1));
    ssh.once('close', codigo => resolver(codigo ?? 1));
  });
  return { conteudo: ssh.stdout, codigoDeSaida };
}

try {
  const respostas = await guardarCopia(pedirCopia(lerAcesso(process.argv.slice(2))), PASTA_BAIXADA_DO_SERVIDOR, new Date());
  console.log(`Pronto: ${respostas} respostas guardadas em ${PASTA_BAIXADA_DO_SERVIDOR}`);
} catch (erro) {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
}
