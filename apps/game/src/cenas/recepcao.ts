import { buscarZona } from '../conteudo/biblioteca';
import { criarEscolhaDeEstatisticas } from '../interface/escolha-de-estatisticas';
import { criarAvisoDeRecomeco, criarTelaDeAbertura } from '../interface/telas';
import { mostrarOpcoes } from '../interface/telas-de-pausa';
import { resumirPartida, TEXTOS } from '../textos';
import type { ContextoDoJogo } from './contexto';

export type ComoComecou = 'seguiu' | 'recomecou';

export async function receberJogador(contexto: ContextoDoJogo): Promise<ComoComecou> {
  const { janela, preferencias, envio } = contexto;
  const escolha = await mostrarAbertura(contexto);
  if (escolha === TEXTOS.opcoes) await mostrarOpcoes(janela, preferencias, envio.configurado);
  else if (escolha !== TEXTOS.comecarDeNovo) return 'seguiu';
  else if (await confirmarRecomeco(contexto)) return 'recomecou';
  return receberJogador(contexto);
}

function mostrarAbertura({ guarda, janela, progresso, preferencias, estatisticas, envio }: ContextoDoJogo): Promise<string> {
  const avisos = { guardaPartida: guarda.disponivel, escolhaDeEstatisticas: envio.configurado ? criarEscolhaDeEstatisticas(preferencias, estatisticas) : undefined };
  if (!progresso.apresentacaoVista) return janela.escolher(criarTelaDeAbertura(avisos), [TEXTOS.comecar, TEXTOS.opcoes]);
  const resumo = resumirPartida(buscarZona(progresso.zonaAtual).nome, progresso.contarCompletas(), progresso.contarResgatados());
  return janela.escolher(criarTelaDeAbertura({ ...avisos, resumo }), [TEXTOS.continuar, TEXTOS.comecarDeNovo, TEXTOS.opcoes]);
}

async function confirmarRecomeco({ guarda, janela, progresso, estatisticas }: ContextoDoJogo): Promise<boolean> {
  const escolha = await janela.escolher(criarAvisoDeRecomeco(), [TEXTOS.manterPartida, TEXTOS.apagarPartida]);
  if (escolha !== TEXTOS.apagarPartida) return false;
  progresso.recomecar();
  estatisticas.comecarOutraPartida();
  guarda.guardar();
  return true;
}
