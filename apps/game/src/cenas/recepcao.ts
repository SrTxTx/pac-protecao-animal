import { buscarZona } from '../conteudo/biblioteca';
import { criarAvisoDeRecomeco, criarTelaDeAbertura } from '../interface/telas';
import { mostrarOpcoes } from '../interface/telas-de-pausa';
import { resumirPartida, TEXTOS } from '../textos';
import type { ContextoDoJogo } from './contexto';

export type ComoComecou = 'seguiu' | 'recomecou';

export async function receberJogador(contexto: ContextoDoJogo): Promise<ComoComecou> {
  const { janela, preferencias } = contexto;
  const escolha = await mostrarAbertura(contexto);
  if (escolha === TEXTOS.opcoes) await mostrarOpcoes(janela, preferencias);
  else if (escolha !== TEXTOS.comecarDeNovo) return 'seguiu';
  else if (await confirmarRecomeco(contexto)) return 'recomecou';
  return receberJogador(contexto);
}

function mostrarAbertura({ guarda, janela, progresso }: ContextoDoJogo): Promise<string> {
  if (!progresso.apresentacaoVista) return janela.escolher(criarTelaDeAbertura(guarda.disponivel), [TEXTOS.comecar, TEXTOS.opcoes]);
  const resumo = resumirPartida(buscarZona(progresso.zonaAtual).nome, progresso.contarCompletas(), progresso.contarResgatados());
  return janela.escolher(criarTelaDeAbertura(guarda.disponivel, resumo), [TEXTOS.continuar, TEXTOS.comecarDeNovo, TEXTOS.opcoes]);
}

async function confirmarRecomeco({ guarda, janela, progresso }: ContextoDoJogo): Promise<boolean> {
  const escolha = await janela.escolher(criarAvisoDeRecomeco(), [TEXTOS.manterPartida, TEXTOS.apagarPartida]);
  if (escolha !== TEXTOS.apagarPartida) return false;
  progresso.recomecar();
  guarda.guardar();
  return true;
}
