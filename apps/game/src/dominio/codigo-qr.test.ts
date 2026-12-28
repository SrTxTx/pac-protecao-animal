import { describe, expect, it } from 'vitest';
import { gerarCodigoQr } from './codigo-qr';
import { calcularCorrecao } from './correcao-de-erros';

const HELLO_WORLD = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
const desenhar = (texto: string): readonly string[] => gerarCodigoQr(texto).map(linha => linha.map(escuro => (escuro ? '#' : '.')).join(''));

describe('QR Code', () => {
  it('calcula os números de correção do exemplo publicado na norma', () => {
    expect(calcularCorrecao(HELLO_WORLD, 10)).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  });

  it('desenha o mesmo código conferido com outra biblioteca', () => {
    expect(desenhar('a')).toMatchInlineSnapshot(`
      [
        "#######.....#.#######",
        "#.....#.###.#.#.....#",
        "#.###.#...##..#.###.#",
        "#.###.#..#..#.#.###.#",
        "#.###.#.#.#.#.#.###.#",
        "#.....#..##.#.#.....#",
        "#######.#.#.#.#######",
        "...........##........",
        "#.#.#.#..#.#....#..#.",
        ".##..#.####...#...##.",
        "...#.##.#...#...#...#",
        "#.......##....#...#..",
        "#....##.#...#.#.#.#.#",
        "........#..#.#.#.#.##",
        "#######....#.###.####",
        "#.....#..#.###.###...",
        "#.###.#.#..#.###.##.#",
        "#.###.#.......#...##.",
        "#.###.#.#...#...#...#",
        "#.....#..##...#...##.",
        "#######.##..#.#.#.###",
      ]
    `);
  });

  it.each([[14, 21], [15, 25], [42, 29], [62, 33], [84, 37], [106, 41]])('um texto de %i bytes cabe em %i quadradinhos de lado', (tamanho, lado) => {
    expect(gerarCodigoQr('x'.repeat(tamanho))).toHaveLength(lado);
  });

  it('recusa um texto que não cabe', () => {
    expect(() => gerarCodigoQr('x'.repeat(107))).toThrow('longo demais');
  });
});
