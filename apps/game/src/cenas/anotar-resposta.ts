import { buscarCaso } from '../conteudo/biblioteca';
import type { RespostaJulgada } from '../dominio/estatisticas-da-partida';
import type { Resposta } from '../dominio/relatorio';
import type { ContextoDoJogo } from './contexto';

export function anotarResposta({ som, progresso, estatisticas }: ContextoDoJogo, resposta: Resposta, julgada: RespostaJulgada): void {
  som.tocar(julgada.acertou ? 'certo' : 'repensar');
  estatisticas.registrar({ ...resposta, oa: buscarCaso(resposta.casoId).oa, jaRespondida: progresso.jaRespondeu(resposta) }, julgada);
  progresso.registrarResposta(resposta, julgada.acertou);
}
