export const TAMANHOS_DO_TEXTO = ['normal', 'grande', 'enorme'] as const;
export const VELOCIDADES_DO_TEXTO = ['devagar', 'normal', 'naHora'] as const;
export const MOVIMENTOS = ['aparelho', 'reduzido'] as const;
export const SONS = ['ligado', 'semMusica', 'desligado'] as const;
export const ENVIO_DAS_ESTATISTICAS = ['enviar', 'naoEnviar'] as const;

export type TamanhoDoTexto = (typeof TAMANHOS_DO_TEXTO)[number];
export type VelocidadeDoTexto = (typeof VELOCIDADES_DO_TEXTO)[number];
export type Movimento = (typeof MOVIMENTOS)[number];
export type Som = (typeof SONS)[number];
export type EnvioDasEstatisticas = (typeof ENVIO_DAS_ESTATISTICAS)[number];

export interface Preferencias {
  readonly tamanhoDoTexto: TamanhoDoTexto;
  readonly velocidadeDoTexto: VelocidadeDoTexto;
  readonly movimento: Movimento;
  readonly som: Som;
  readonly estatisticas: EnvioDasEstatisticas;
}

export const PREFERENCIAS_INICIAIS: Preferencias = { tamanhoDoTexto: 'normal', velocidadeDoTexto: 'normal', movimento: 'aparelho', som: 'ligado', estatisticas: 'enviar' };
export const ESCALA_DO_TEXTO: Readonly<Record<TamanhoDoTexto, number>> = { normal: 1, grande: 1.2, enorme: 1.4 };
export const LETRAS_POR_SEGUNDO: Readonly<Record<VelocidadeDoTexto, number>> = { devagar: 24, normal: 60, naHora: Infinity };

export function contarLetrasEscritas(decorridoMs: number, letrasPorSegundo: number, total: number): number {
  if (letrasPorSegundo === Infinity) return total;
  return Math.min(total, Math.floor((decorridoMs / 1000) * letrasPorSegundo));
}
