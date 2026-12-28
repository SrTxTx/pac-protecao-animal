import type { Ponto } from './deslocamento';

export interface MembroArticulado {
  readonly superior: number;
  readonly inferior: number;
  readonly dobra: 1 | -1;
}

export function dobrarArticulacao(raiz: Ponto, ponta: Ponto, { superior, inferior, dobra }: MembroArticulado): Ponto {
  const distancia = Math.max(Math.abs(superior - inferior), Math.hypot(ponta.x - raiz.x, ponta.y - raiz.y), 0.001);
  const direcao = { x: (ponta.x - raiz.x) / distancia, y: (ponta.y - raiz.y) / distancia };
  const avanco = Math.min(superior, (superior ** 2 - inferior ** 2 + distancia ** 2) / (2 * distancia));
  const altura = Math.sqrt(Math.max(0, superior ** 2 - avanco ** 2)) * dobra;
  return { x: raiz.x + direcao.x * avanco - direcao.y * altura, y: raiz.y + direcao.y * avanco + direcao.x * altura };
}
