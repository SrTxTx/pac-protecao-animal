import { APARENCIAS, localizarPartes } from '../arte/animal-sinais';
import type { Sentimento, Sinal } from '../conteudo/esquemas';
import { PainelDeObservacao } from '../interface/painel-de-observacao';
import type { ContextoDoJogo } from './contexto';

export function observarSinal({ binoculo, painel, legenda }: ContextoDoJogo, sinal: Sinal, aoResponder: (sentimento: Sentimento, tempoMs: number) => boolean): Promise<void> {
  legenda.esconder();
  return new Promise(resolver => {
    let inicio = performance.now();
    const encerrar = (): void => {
      binoculo.fechar();
      resolver();
    };
    const observacao = new PainelDeObservacao(sinal, {
      aoVoltar: encerrar,
      aoResponder(sentimento) {
        const acertou = aoResponder(sentimento, performance.now() - inicio);
        inicio = performance.now();
        if (acertou) encerrar();
        return acertou;
      }
    });
    painel.ocupar(observacao.elemento);
    binoculo.abrir(localizarPartes(APARENCIAS[sinal.id].pose), parte => observacao.revelar(parte));
  });
}
