import type { Progresso } from '../dominio/progresso';
import { TEXTOS } from '../textos';
import { TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import type { Janela } from './janela';
import { criarCatalogo } from './telas';

export function abrirCatalogo(janela: Janela, progresso: Progresso, rotuloDeSaida: string = TEXTOS.fechar): Promise<void> {
  const catalogo = criarCatalogo(progresso, (ficha, origem) => janela.sobrepor(ficha, TEXTOS_DOS_MORADORES.voltarAoCatalogo, origem));
  return janela.abrir(catalogo, rotuloDeSaida);
}
