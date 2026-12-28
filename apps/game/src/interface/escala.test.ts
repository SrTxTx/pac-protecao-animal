import { describe, expect, it } from 'vitest';
import { escolherEscala } from './escala';

const limites = { minima: { largura: 335, altura: 280 }, maxima: { largura: 720, altura: 520 } };

describe('escolherEscala', () => {
  it('aproxima o máximo possível sem cortar a cena mínima', () => {
    expect(escolherEscala({ largura: 1920, altura: 869 }, limites)).toBe(3);
    expect(escolherEscala({ largura: 1080, altura: 1092 }, limites)).toBe(3);
  });

  it('nunca mostra mais do que o cenário pintado', () => {
    expect(escolherEscala({ largura: 3000, altura: 500 }, limites)).toBe(5);
  });

  it('não corta os lados da cena quando a tela é estreita e alta', () => {
    const area = { largura: 469, altura: 564 };
    const escala = escolherEscala(area, limites);
    expect(area.largura / escala).toBeGreaterThanOrEqual(limites.minima.largura);
    expect(area.altura / escala).toBeLessThanOrEqual(limites.maxima.altura + 0.01);
  });

  it('usa pelo menos um ponto por pixel', () => {
    expect(escolherEscala({ largura: 200, altura: 100 }, limites)).toBe(1);
  });
});
