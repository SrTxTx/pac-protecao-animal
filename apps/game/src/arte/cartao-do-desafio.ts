import type { Sentido } from '../dominio/comando';
import type { Ponto } from '../dominio/deslocamento';
import type { Pincel } from './pincel';

export const COR = {
  traco: '#120c20', papel: '#2a1f42', papelClaro: '#33264f', apagado: '#46366a', claro: '#fff3d6', moldura: '#a8683a', verde: '#6fe39a', verdeClaro: '#3f8a6b', azul: '#6fb7e0',
  agua: '#4aa3cf', aguaClara: '#a7dcf0', tigela: '#c2683d', tigelaSombra: '#984a28', vermelho: '#ff7a5c', amarelo: '#f7c65b', branco: '#ffffff'
};
export const CORES_DAS_SETAS: Readonly<Record<Sentido, string>> = { esquerda: '#6fb7e0', cima: '#f7c65b', baixo: '#ff8fa3', direita: '#6fe39a' };
export const CARTAO = { x: 34, y: 8, largura: 132, altura: 86 };
export const CENTRO = { x: CARTAO.x + CARTAO.largura / 2, y: CARTAO.y + CARTAO.altura / 2 };

const CORACAO = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const SETA_PARA_CIMA = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..'];

export function desenharCartao({ retangulo }: Pincel): void {
  const { x, y, largura, altura } = CARTAO;
  retangulo(x + 1, y, largura - 2, altura, COR.traco);
  retangulo(x, y + 1, largura, altura - 2, COR.traco);
  retangulo(x + 2, y + 2, largura - 4, altura - 4, COR.moldura);
  retangulo(x + 3, y + 3, largura - 6, altura - 6, COR.papel);
  for (let faixa = 0; faixa < 4; faixa++) retangulo(x + 3, y + 5 + faixa * 4, largura - 6, 3 - faixa * 0.7, COR.papelClaro);
}

export function desenharBarra({ retangulo }: Pincel, x: number, y: number, largura: number, altura: number, avanco: number): void {
  retangulo(x, y, largura, altura, COR.traco);
  retangulo(x + 1, y + 1, largura - 2, altura - 2, COR.apagado);
  retangulo(x + 1, y + 1, (largura - 2) * avanco, altura - 2, COR.verde);
}

export const desenharProgresso = (pincel: Pincel, avanco: number): void => desenharBarra(pincel, CARTAO.x + 10, CARTAO.y + 75, CARTAO.largura - 20, 6, avanco);

export function carimbar({ retangulo }: Pincel, desenho: readonly string[], { x, y }: Ponto, cor: string, tamanho = 1): void {
  desenho.forEach((linha, dy) => [...linha].forEach((ponto, dx) => {
    if (ponto === '#') retangulo(Math.round(x) + dx * tamanho, Math.round(y) + dy * tamanho, tamanho, tamanho, cor);
  }));
}

export function desenharCoracao(pincel: Pincel, { x, y }: Ponto, cor: string, tamanho = 1): void {
  const canto = { x: x - 3.5 * tamanho, y: y - 3 * tamanho };
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx = 0, dy = 0]) => carimbar(pincel, CORACAO, { x: canto.x + dx, y: canto.y + dy }, COR.traco, tamanho));
  carimbar(pincel, CORACAO, canto, cor, tamanho);
  pincel.retangulo(Math.round(canto.x) + tamanho, Math.round(canto.y) + tamanho, tamanho, tamanho, COR.claro);
}

export function desenharSeta(pincel: Pincel, sentido: Sentido, { x, y }: Ponto, cor: string, tamanho = 1): void {
  carimbar(pincel, girarSeta(sentido), { x: x - 3.5 * tamanho, y: y - 3.5 * tamanho }, cor, tamanho);
}

function girarSeta(sentido: Sentido): readonly string[] {
  if (sentido === 'cima') return SETA_PARA_CIMA;
  if (sentido === 'baixo') return [...SETA_PARA_CIMA].reverse();
  const deitada = SETA_PARA_CIMA.map((_, linha) => SETA_PARA_CIMA.map(original => original[linha] ?? '.').join(''));
  return sentido === 'esquerda' ? deitada : deitada.map(linha => [...linha].reverse().join(''));
}
