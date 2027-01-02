import { fileURLToPath } from 'node:url';

export const ARQUIVO_DAS_PARTIDAS = 'partidas.sqlite';
export const PASTA_DESTE_COMPUTADOR = process.env.PASTA_DOS_DADOS ?? fileURLToPath(new URL('../dados', import.meta.url));
export const PASTA_BAIXADA_DO_SERVIDOR = fileURLToPath(new URL('../dados/servidor', import.meta.url));
