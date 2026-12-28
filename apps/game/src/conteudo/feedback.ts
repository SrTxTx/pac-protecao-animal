import type { ResultadoDaAcao } from '../dominio/cuidado-a-distancia';
import { TEXTOS } from '../textos';
import { buscarAcao, buscarPerfil, buscarSinal } from './biblioteca';

export function explicarAcao(resultado: ResultadoDaAcao, acaoId: string, sinalAnterior: string, comportamento: string): string {
  const { mensagem } = buscarAcao(acaoId);
  const explicacoes: Readonly<Record<ResultadoDaAcao, string>> = {
    acertou: mensagem,
    insegura: buscarPerfil(comportamento).mensagens[acaoId] ?? mensagem,
    ajudouPouco: `${TEXTOS.ajudouPouco} ${buscarSinal(sinalAnterior).dica}`,
    semObservar: TEXTOS.semObservar,
    longeDemais: TEXTOS.longeDemais,
    pertoDemais: TEXTOS.pertoDemais,
    repetiu: TEXTOS.repetiu
  };
  return explicacoes[resultado];
}
