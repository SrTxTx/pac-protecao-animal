export interface Ponto {
  readonly x: number;
  readonly y: number;
}

export interface Retangulo extends Ponto {
  readonly largura: number;
  readonly altura: number;
}

export interface Terreno {
  readonly largura: number;
  readonly altura: number;
  readonly obstaculos: readonly Retangulo[];
}

const CORPO = { largura: 20, altura: 12 };

export function mover(posicao: Ponto, direcao: Ponto, distancia: number, terreno: Terreno): Ponto {
  const norma = Math.hypot(direcao.x, direcao.y);
  if (norma === 0) return posicao;
  const aposEixoX = tentar(posicao, { x: posicao.x + (direcao.x / norma) * distancia, y: posicao.y }, terreno);
  return tentar(aposEixoX, { x: aposEixoX.x, y: aposEixoX.y + (direcao.y / norma) * distancia }, terreno);
}

export function distanciaEntre(a: Ponto, b: Ponto): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function estaLivre(ponto: Ponto, terreno: Terreno): boolean {
  const corpo = corpoEm(ponto);
  const dentro = corpo.x >= 0 && corpo.y >= 0 && corpo.x + corpo.largura <= terreno.largura && corpo.y + corpo.altura <= terreno.altura;
  return dentro && !terreno.obstaculos.some(obstaculo => sobrepoe(corpo, obstaculo));
}

function tentar(atual: Ponto, destino: Ponto, terreno: Terreno): Ponto {
  return estaLivre(destino, terreno) ? destino : atual;
}

function corpoEm({ x, y }: Ponto): Retangulo {
  return { x: x - CORPO.largura / 2, y: y - CORPO.altura, ...CORPO };
}

function sobrepoe(a: Retangulo, b: Retangulo): boolean {
  return a.x < b.x + b.largura && a.x + a.largura > b.x && a.y < b.y + b.altura && a.y + a.altura > b.y;
}
