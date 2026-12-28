import { describe, expect, it } from 'vitest';
import { CHAO, MUNDO } from '../arte/entardecer/composicao';
import { localizarPes, medirCartao, rolarAteOsPes } from './espaco-do-cartao';

const computador = { livre: { largura: 1280, altura: 604 }, topo: 56, pes: 255, escala: 2.4, densidade: 1.25 };
const celular = { livre: { largura: 375, altura: 394 }, topo: 56, pes: 430, escala: 1, densidade: 3 };

describe('espaço do cartão do minigame', () => {
  it('no computador ocupa mais da metade da altura livre', () => {
    expect(medirCartao(computador) * 98).toBeGreaterThan(computador.livre.altura / 2);
  });

  it('no celular em pé usa a largura acima da pessoa', () => {
    const cartao = medirCartao(celular);
    expect(cartao * 140).toBeGreaterThan(270);
    expect(cartao * 140).toBeLessThanOrEqual(363);
  });

  it('mantém pontos inteiros do aparelho e nunca some', () => {
    expect(medirCartao(computador) * computador.densidade).toBeCloseTo(5);
    expect(medirCartao({ ...celular, livre: { largura: 40, altura: 20 }, pes: 10 })).toBeCloseTo(1 / 3);
  });

  it('não rola além do fim do mundo', () => {
    expect(rolarAteOsPes(MUNDO.altura + 10, 40)).toBe(0);
    expect(localizarPes(300, 280)).toBe(CHAO.pessoas - rolarAteOsPes(300, 280));
  });
});
