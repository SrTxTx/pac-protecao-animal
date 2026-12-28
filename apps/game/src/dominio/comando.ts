import type { Ponto } from './deslocamento';

export type Sentido = 'esquerda' | 'cima' | 'baixo' | 'direita';

export interface ComandoDoJogador {
  readonly segurando: boolean;
  readonly direcao: Ponto;
}

export const SENTIDOS: readonly Sentido[] = ['esquerda', 'cima', 'baixo', 'direita'];
export const SEM_DIRECAO: Ponto = { x: 0, y: 0 };
export const VETORES: Readonly<Record<Sentido, Ponto>> = {
  esquerda: { x: -1, y: 0 }, cima: { x: 0, y: -1 }, baixo: { x: 0, y: 1 }, direita: { x: 1, y: 0 }
};

export function lerSentido({ x, y }: Ponto): Sentido | undefined {
  if (x === 0 && y === 0) return undefined;
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? 'esquerda' : 'direita';
  return y < 0 ? 'cima' : 'baixo';
}

export function sortearComSemente(semente: number, opcoes: number): number {
  const valor = Math.sin(semente * 127.1 + 311.7) * 43758.5453;
  return Math.floor((valor - Math.floor(valor)) * opcoes);
}
