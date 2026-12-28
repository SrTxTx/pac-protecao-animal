import type { EventoDeAprendizagem, FaixaEtaria } from '../../../../packages/shared/src/evento-de-aprendizagem';
import { gerarCodigoAleatorio } from './codigo-aleatorio';
import { identificarResposta } from './relatorio';
import type { Resposta } from './relatorio';

export interface RespostaJulgada {
  readonly escolha: string;
  readonly acertou: boolean;
  readonly tempoMs: number;
}

export interface OrigemDaResposta extends Resposta {
  readonly oa: number;
  readonly jaRespondida: boolean;
}

const TEMPO_MAXIMO_MS = 600_000;

export class EstatisticasDaPartida {
  faixa: FaixaEtaria | null = null;
  private sessaoId = gerarCodigoAleatorio();
  private readonly tentativas = new Map<string, number>();

  constructor(private readonly versaoConteudo: string, private readonly aoRegistrar: (evento: EventoDeAprendizagem) => void) {}

  registrar({ oa, tema, casoId, item, jaRespondida }: OrigemDaResposta, { escolha, acertou, tempoMs }: RespostaJulgada): void {
    this.aoRegistrar({
      id: gerarCodigoAleatorio(),
      sessaoId: this.sessaoId,
      casoId, oa, tema, item,
      acaoEscolhida: escolha,
      correta: acertou,
      tentativa: this.contarTentativa({ tema, casoId, item }, jaRespondida),
      tempoDecisaoMs: Math.min(TEMPO_MAXIMO_MS, Math.max(0, Math.round(tempoMs))),
      faixa: this.faixa,
      versaoConteudo: this.versaoConteudo,
      ocorridoEm: new Date().toISOString()
    });
  }

  comecarOutraPartida(): void {
    this.sessaoId = gerarCodigoAleatorio();
    this.tentativas.clear();
  }

  private contarTentativa(resposta: Resposta, jaRespondida: boolean): number {
    const chave = identificarResposta(resposta);
    const tentativa = (this.tentativas.get(chave) ?? Number(jaRespondida)) + 1;
    this.tentativas.set(chave, tentativa);
    return tentativa;
  }
}
