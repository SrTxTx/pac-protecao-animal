import { describe, expect, it } from 'vitest';
import { escolherComportamento, escolherSaudacao, sortearPermanencia } from './comportamento-do-animal';
import type { Comportamento, EspecieNoMapa, JeitoDoAnimal } from './comportamento-do-animal';

const SORTEIOS = Array.from({ length: 200 }, (_, indice) => indice / 200);

function contar(jeito: JeitoDoAnimal, especie: EspecieNoMapa, procurado: Comportamento): number {
  return SORTEIOS.filter(sorteio => escolherComportamento(jeito, especie, sorteio) === procurado).length;
}

describe('comportamento do animal parado', () => {
  it('faz o gato se lamber mais e correr menos do que o cão', () => {
    expect(contar('sociavel', 'Gato', 'cuidandoDeSi')).toBeGreaterThan(contar('sociavel', 'Cão', 'cuidandoDeSi'));
    expect(contar('sociavel', 'Gato', 'correrAToa')).toBeLessThan(contar('sociavel', 'Cão', 'correrAToa'));
  });

  it('mantém quem é quieto no lugar e quem é dorminhoco deitado', () => {
    expect(contar('quieto', 'Cão', 'passear')).toBe(0);
    expect(contar('dorminhoco', 'Gato', 'deitado')).toBeGreaterThan(150);
  });

  it('não repete o mesmo gesto duas vezes seguidas', () => {
    SORTEIOS.forEach(sorteio => expect(escolherComportamento('timido', 'Cão', sorteio, 'olhando')).not.toBe('olhando'));
  });

  it('só convida ou cumprimenta com posturas amistosas', () => {
    SORTEIOS.forEach(sorteio => expect(['alegre', 'convidando', 'sentado', 'emPe']).toContain(escolherSaudacao('Cão', sorteio)));
  });

  it('dá a cada animal um tempo diferente na mesma postura', () => {
    expect(sortearPermanencia('sentado', 0.9)).toBeGreaterThan(sortearPermanencia('sentado', 0.1));
  });
});
