import type { Cercado } from '../conteudo/esquema-da-zona';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import { areaEmPixels, emPixels } from './terreno-do-mapa';

const FILEIRAS = { colunas: 4, linhas: 3 };
const DESENCONTRO = 0.35;
const LONGE = 100000;

export function listarVagas({ x, y, colunas, linhas }: Cercado): readonly Ponto[] {
  const [passoX, passoY] = [colunas / FILEIRAS.colunas, linhas / FILEIRAS.linhas];
  return Array.from({ length: FILEIRAS.colunas * FILEIRAS.linhas }, (_, indice) => {
    const linha = Math.floor(indice / FILEIRAS.colunas);
    const desvio = linha % 2 ? DESENCONTRO : -DESENCONTRO;
    return emPixels({ x: x + ((indice % FILEIRAS.colunas) + 0.5) * passoX + desvio, y: y + (linha + 0.8) * passoY });
  });
}

export function cercar(cercado: Cercado, { largura, altura }: Terreno): Terreno {
  const { x, y, largura: dentro, altura: fundo } = areaEmPixels(cercado);
  const obstaculos = [
    { x: x - LONGE, y: -LONGE, largura: LONGE, altura: LONGE * 2 }, { x: x + dentro, y: -LONGE, largura: LONGE, altura: LONGE * 2 },
    { x: -LONGE, y: y - LONGE, largura: LONGE * 2, altura: LONGE }, { x: -LONGE, y: y + fundo, largura: LONGE * 2, altura: LONGE }
  ];
  return { largura, altura, obstaculos };
}
