import type { Progresso } from '../dominio/progresso';
import type { Binoculo } from '../interface/binoculo';
import type { Controles } from '../interface/controles';
import type { Janela } from '../interface/janela';
import type { LegendaDoSinal } from '../interface/legenda-do-sinal';
import type { QuadroDoDesafio } from '../interface/quadro-do-desafio';
import type { Painel } from '../interface/painel';

export interface ContextoDoJogo {
  readonly progresso: Progresso;
  readonly painel: Painel;
  readonly janela: Janela;
  readonly binoculo: Binoculo;
  readonly legenda: LegendaDoSinal;
  readonly quadro: QuadroDoDesafio;
  readonly controles: Controles;
  atualizarTopo(zona: string): void;
  mostrarPatinhas(quantidade: number): void;
}

export const CENA = { mundo: 'mundo', caso: 'caso' } as const;
