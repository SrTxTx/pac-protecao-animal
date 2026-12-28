export const TEMAS = ['sinais', 'calma', 'mausTratos', 'registro', 'decisao'] as const;
export const FAIXAS_ETARIAS = ['de12a14', 'de15a17', 'adulto'] as const;
export const EVENTOS_POR_LOTE = 50;
export const TEMPO_MAXIMO_DE_DECISAO_MS = 600_000;

export type Tema = (typeof TEMAS)[number];
export type FaixaEtaria = (typeof FAIXAS_ETARIAS)[number];

export interface EventoDeAprendizagem {
  readonly id: string;
  readonly sessaoId: string;
  readonly casoId: string;
  readonly oa: number;
  readonly tema: Tema;
  readonly item: string;
  readonly acaoEscolhida: string;
  readonly correta: boolean;
  readonly tentativa: number;
  readonly tempoDecisaoMs: number;
  readonly faixa: FaixaEtaria | null;
  readonly versaoConteudo: string;
  readonly ocorridoEm: string;
}

export interface LoteDeEventos {
  readonly eventos: readonly EventoDeAprendizagem[];
}

export const FORMATO_DO_CODIGO = /^[A-Za-z][A-Za-z0-9]{0,29}$/;
