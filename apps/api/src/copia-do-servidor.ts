import { copyFileSync, createWriteStream, mkdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { BancoDeEventos } from './banco-de-eventos.ts';
import { ARQUIVO_DAS_PARTIDAS } from './pastas-dos-dados.ts';

export interface AcessoAoServidor {
  readonly endereco: string;
  readonly chave: string;
}

export interface CopiaRecebida {
  readonly conteudo: Readable;
  readonly codigoDeSaida: Promise<number>;
}

const ENDERECO_ACEITO = /^[A-Za-z0-9][A-Za-z0-9.-]*$/;
const INICIO_DE_UM_BANCO = 'SQLite format 3\0';
const USUARIO_DO_UBUNTU = 'ubuntu';

export function montarComandoDeAcesso({ endereco, chave }: AcessoAoServidor): readonly string[] {
  if (!ENDERECO_ACEITO.test(endereco)) throw new Error('O endereço do servidor está errado. Exemplo: 203.0.113.10');
  return ['-i', chave, '-o', 'IdentitiesOnly=yes', '-o', 'StrictHostKeyChecking=accept-new', `${USUARIO_DO_UBUNTU}@${endereco}`, 'sudo', 'pac-copiar'];
}

export async function guardarCopia({ conteudo, codigoDeSaida }: CopiaRecebida, pasta: string, agora: Date): Promise<number> {
  const copias = join(pasta, 'copias');
  const incompleta = join(copias, 'incompleta.sqlite');
  mkdirSync(copias, { recursive: true });
  try {
    await pipeline(conteudo, createWriteStream(incompleta));
    if (await codigoDeSaida !== 0 || !pareceUmBanco(incompleta)) throw new Error('O servidor não entregou as respostas. Nada foi trocado neste computador.');
    const respostas = contarRespostas(incompleta);
    const copia = join(copias, `partidas-${agora.toISOString().replace(/[:.]/g, '-')}.sqlite`);
    renameSync(incompleta, copia);
    copyFileSync(copia, join(pasta, ARQUIVO_DAS_PARTIDAS));
    return respostas;
  } finally {
    rmSync(incompleta, { force: true });
  }
}

function pareceUmBanco(arquivo: string): boolean {
  return readFileSync(arquivo).subarray(0, INICIO_DE_UM_BANCO.length).toString('latin1') === INICIO_DE_UM_BANCO;
}

function contarRespostas(arquivo: string): number {
  const banco = new BancoDeEventos(arquivo);
  try {
    return banco.contar();
  } finally {
    banco.fechar();
  }
}
