import type { Ponto } from '../../dominio/deslocamento';

export interface PincelDaCena {
  pintar(x: number, y: number, largura: number, altura: number, cor: string, opacidade?: number): void;
}

export interface MarcosDaCena {
  readonly animal: Ponto;
  readonly boca: Ponto;
  readonly peito: Ponto;
  readonly chao: number;
  readonly esquerda: number;
  readonly direita: number;
}

export interface Arco {
  readonly centro: Ponto;
  readonly raio: Ponto;
  readonly direcao: number;
  readonly abertura: number;
}

export type Tracos = readonly string[];

const DISTANCIA_ENTRE_PONTOS = 1.8;
const SOMBRA = { cor: '#2a1a2e', forca: 0.5 };

export function pintarArco(pincel: PincelDaCena, arco: Arco, { cor, opacidade, grossura = 2 }: { readonly cor: string; readonly opacidade: number; readonly grossura?: number }): void {
  const pontos = espalharPontos(arco);
  pontos.forEach(({ x, y }) => pincel.pintar(x, y + 1, grossura + 1, grossura + 1, SOMBRA.cor, opacidade * SOMBRA.forca));
  pontos.forEach(({ x, y }) => pincel.pintar(x, y, grossura, grossura, cor, opacidade));
}

function espalharPontos({ centro, raio, direcao, abertura }: Arco): readonly Ponto[] {
  const quantidade = Math.max(4, Math.ceil((Math.max(raio.x, raio.y) * abertura * 2) / DISTANCIA_ENTRE_PONTOS));
  return Array.from({ length: quantidade + 1 }, (_, ponto) => {
    const angulo = direcao - abertura + (abertura * 2 * ponto) / quantidade;
    return { x: Math.round(centro.x + Math.cos(angulo) * raio.x), y: Math.round(centro.y + Math.sin(angulo) * raio.y) };
  });
}

export function pintarTracos(pincel: PincelDaCena, tracos: Tracos, { x, y }: Ponto, cores: Readonly<Record<string, string>>, { opacidade = 1, escala = 1 } = {}): void {
  tracos.forEach((linha, dy) => [...linha].forEach((traco, dx) => {
    const cor = cores[traco];
    if (cor) pincel.pintar(Math.round(x) + dx * escala, Math.round(y) + dy * escala, escala, escala, cor, opacidade);
  }));
}

export const espelhar = (tracos: Tracos): Tracos => tracos.map(linha => [...linha].reverse().join(''));
