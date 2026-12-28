import { buscarZona, listarCasosDaZona, listarTodosOsCasos } from '../conteudo/biblioteca';
import type { Caso } from '../conteudo/esquemas';
import { indicarProximaZona } from '../conteudo/proximo-caso';
import { criarFicha, criarTelaDoSelo } from '../interface/telas';
import { TEXTOS } from '../textos';
import { CENA } from './contexto';
import type { ContextoDoJogo, NomeDaCenaDoJogo } from './contexto';

export async function mostrarConclusao({ janela, progresso, som }: ContextoDoJogo, caso: Caso): Promise<NomeDaCenaDoJogo> {
  progresso.completar(caso.id);
  const ganhouSelo = progresso.completouTodos(listarCasosDaZona(caso.zonaId));
  const terminouTudo = progresso.completouTodos(listarTodosOsCasos());
  som.tocar('ficha');
  await janela.abrir(criarFicha(caso), ganhouSelo ? TEXTOS.continuar : TEXTOS.voltarAoMapa);
  if (ganhouSelo) som.tocar('selo');
  if (ganhouSelo) await janela.abrir(criarTelaDoSelo(buscarZona(caso.zonaId).nome, indicarProximaZona(progresso)), terminouTudo ? TEXTOS.continuar : TEXTOS.voltarAoMapa);
  return terminouTudo ? CENA.final : CENA.mundo;
}
