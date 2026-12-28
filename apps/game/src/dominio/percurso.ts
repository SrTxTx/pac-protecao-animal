import { distanciaEntre } from './deslocamento';
import type { Ponto } from './deslocamento';

export interface PontoDoPercurso {
  readonly lugar: Ponto;
  readonly direcao: Ponto;
}

const PARADO: Ponto = { x: 0, y: 0 };

export function medirPercurso(caminho: readonly Ponto[]): number {
  return caminho.slice(1).reduce((total, ponto, indice) => total + distanciaEntre(caminho[indice] ?? ponto, ponto), 0);
}

export function localizarNoPercurso(caminho: readonly Ponto[], percorrido: number): PontoDoPercurso {
  let resto = Math.max(0, percorrido);
  for (const [indice, fim] of caminho.slice(1).entries()) {
    const inicio = caminho[indice] ?? fim;
    const trecho = distanciaEntre(inicio, fim);
    if (resto < trecho) {
      const avanco = resto / trecho;
      return { lugar: { x: inicio.x + (fim.x - inicio.x) * avanco, y: inicio.y + (fim.y - inicio.y) * avanco }, direcao: apontar(inicio, fim) };
    }
    resto -= trecho;
  }
  return { lugar: caminho.at(-1) ?? PARADO, direcao: PARADO };
}

function apontar(inicio: Ponto, fim: Ponto): Ponto {
  const [x, y] = [fim.x - inicio.x, fim.y - inicio.y];
  return Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) };
}
