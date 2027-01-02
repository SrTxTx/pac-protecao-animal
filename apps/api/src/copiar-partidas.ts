import { createReadStream, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { BancoDeEventos } from './banco-de-eventos.ts';
import { ARQUIVO_DAS_PARTIDAS, PASTA_DESTE_COMPUTADOR } from './pastas-dos-dados.ts';

const pastaDaCopia = mkdtempSync(join(tmpdir(), 'pac-'));
const copia = join(pastaDaCopia, ARQUIVO_DAS_PARTIDAS);
const banco = new BancoDeEventos(join(PASTA_DESTE_COMPUTADOR, ARQUIVO_DAS_PARTIDAS));
try {
  banco.copiarPara(copia);
  await pipeline(createReadStream(copia), process.stdout);
} finally {
  banco.fechar();
  rmSync(pastaDaCopia, { recursive: true, force: true });
}
