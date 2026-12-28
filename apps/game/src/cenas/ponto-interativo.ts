import type { Ponto } from '../dominio/deslocamento';

export interface PontoInterativo {
  readonly posicao: Ponto;
  readonly dica: string;
  interagir(): void;
}
