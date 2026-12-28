import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

export interface ArquivoDoPainel {
  readonly tipo: string;
  readonly conteudo: Buffer;
}

const TIPOS: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'
};

export async function lerArquivoDoPainel(pasta: string, caminho: string): Promise<ArquivoDoPainel | undefined> {
  const arquivo = normalize(join(pasta, caminho === '/' ? 'index.html' : caminho));
  const tipo = TIPOS[extname(arquivo)];
  if (!tipo || !arquivo.startsWith(normalize(pasta) + sep)) return undefined;
  try {
    return { tipo, conteudo: await readFile(arquivo) };
  } catch {
    return undefined;
  }
}
