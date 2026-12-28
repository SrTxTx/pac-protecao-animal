import type { EstatisticasDaPartida } from '../dominio/estatisticas-da-partida';
import type { Progresso } from '../dominio/progresso';
import type { Binoculo } from '../interface/binoculo';
import type { Controles } from '../interface/controles';
import type { EnvioDeEstatisticas } from '../interface/envio-de-estatisticas';
import type { FaixaDaArea } from '../interface/faixa-da-area';
import type { GuardaDaPartida } from '../interface/guarda-da-partida';
import type { GuardaDasPreferencias } from '../interface/guarda-das-preferencias';
import type { Janela } from '../interface/janela';
import type { LegendaDoSinal } from '../interface/legenda-do-sinal';
import type { LembreteDoObjetivo } from '../interface/lembrete-do-objetivo';
import type { PontosDaCena } from '../interface/pontos-da-cena';
import type { QuadroDoDesafio } from '../interface/quadro-do-desafio';
import type { Palco } from '../interface/palco';
import type { Painel } from '../interface/painel';
import type { SomDoJogo } from '../som/som-do-jogo';

export interface ContextoDoJogo {
  readonly progresso: Progresso;
  readonly guarda: GuardaDaPartida;
  readonly preferencias: GuardaDasPreferencias;
  readonly estatisticas: EstatisticasDaPartida;
  readonly envio: EnvioDeEstatisticas;
  readonly som: SomDoJogo;
  readonly painel: Painel;
  readonly palco: Palco;
  readonly janela: Janela;
  readonly faixa: FaixaDaArea;
  readonly lembrete: LembreteDoObjetivo;
  readonly binoculo: Binoculo;
  readonly pontos: PontosDaCena;
  readonly legenda: LegendaDoSinal;
  readonly quadro: QuadroDoDesafio;
  readonly controles: Controles;
  atualizarTopo(zona: string): void;
  mostrarPatinhas(quantidade: number): void;
}

export const CENA = { mundo: 'mundo', caso: 'caso', decisao: 'decisao', risco: 'risco', carinho: 'carinho', final: 'final' } as const;
export type NomeDaCenaDoJogo = (typeof CENA)[keyof typeof CENA];
