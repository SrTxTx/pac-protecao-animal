import type { FaixaEtaria, Tema } from './evento-de-aprendizagem.ts';

export const MINIMO_DE_PARTIDAS_POR_GRUPO = 5;

export type OrigemDosDados = 'partidas' | 'exemplo';
export type GrupoDeIdade = FaixaEtaria | 'naoInformada';

export interface AcertoDePrimeira {
  readonly partidas: number;
  readonly respostas: number;
  readonly acertosDePrimeira: number;
}

export interface IndicadorDoTema extends AcertoDePrimeira {
  readonly tema: Tema;
}

export interface IndicadorDoCaso extends AcertoDePrimeira {
  readonly casoId: string;
  readonly tempoMedianoMs: number;
}

export interface IndicadorDaIdade extends AcertoDePrimeira {
  readonly faixa: GrupoDeIdade;
}

export interface ErroFrequente {
  readonly casoId: string;
  readonly tema: Tema;
  readonly item: string;
  readonly acaoEscolhida: string;
  readonly partidas: number;
  readonly partidasQueResponderam: number;
}

export interface UltimoCaso {
  readonly casoId: string;
  readonly partidas: number;
}

export interface Indicadores {
  readonly origem: OrigemDosDados;
  readonly partidas: number;
  readonly partidasQueFaltam: number;
  readonly geral: AcertoDePrimeira | null;
  readonly porTema: readonly IndicadorDoTema[];
  readonly porCaso: readonly IndicadorDoCaso[];
  readonly porIdade: readonly IndicadorDaIdade[];
  readonly errosFrequentes: readonly ErroFrequente[];
  readonly ultimosCasos: readonly UltimoCaso[];
}
